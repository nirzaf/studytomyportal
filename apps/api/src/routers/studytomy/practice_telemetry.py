"""FastAPI routes for unified Practice Ground telemetry and mastery reads."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy import select
from sqlmodel import col
from sqlmodel.ext.asyncio.session import AsyncSession

from src.core.events.database import get_db_session
from src.db.studytomy.family import StudyLearnerProfile
from src.db.users import AnonymousUser, APITokenUser, PublicUser
from src.routers.studytomy.dependencies import Session, SessionUser, resolve_organization
from src.security.api_token_utils import require_non_api_token_user
from src.security.auth import get_current_user
from src.security.studytomy_access import (
    StudytomyCapabilityName,
    evaluate_studytomy_staff_access,
)
from src.services.studytomy.authority import (
    GUARDIAN_STUDY_PATH_SCOPE,
    has_active_guardian_scope,
)
from src.services.studytomy.practice_telemetry import (
    MAX_BATCH_SIZE,
    SCHEMA_VERSION,
    GuestClaimRequest,
    GuestClaimResponse,
    GuestSessionRequest,
    GuestSessionResponse,
    PracticeBatchIngestRequest,
    PracticeBatchIngestResponse,
    PracticeHistoryResponse,
    StudentMasterySummary,
    claim_guest_practice,
    get_student_mastery_summary,
    get_student_practice_history,
    ingest_practice_batch,
    issue_guest_session_token,
    verify_guest_session_token,
)

router = APIRouter()

OptionalLearner = Annotated[
    PublicUser | AnonymousUser | APITokenUser, Depends(get_current_user)
]


async def _authorize_learner_view(
    db_session: AsyncSession,
    org_uuid: str,
    learner_user_id: int,
    current_user: PublicUser,
) -> None:
    if int(current_user.id) == int(learner_user_id):
        return
    organization = await resolve_organization(org_uuid, db_session)
    staff_decision = await evaluate_studytomy_staff_access(
        db_session,
        current_user,
        organization,
        StudytomyCapabilityName.LEARNER_DOSSIER_READ,
        target_resource_uuid=str(learner_user_id),
        target_scope_kind="learner",
        subject_user_id=learner_user_id,
    )
    if staff_decision.allowed:
        return
    profile = (
        await db_session.execute(
            select(StudyLearnerProfile).where(
                col(StudyLearnerProfile.org_id) == organization.id,
                col(StudyLearnerProfile.user_id) == learner_user_id,
            )
        )
    ).scalars().first()
    if profile is not None and await has_active_guardian_scope(
        db_session,
        organization,
        profile,
        int(current_user.id),
        GUARDIAN_STUDY_PATH_SCOPE,
    ):
        return
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You are not authorized to view this learner's practice telemetry.",
    )


@router.post(
    "/guest-session",
    response_model=GuestSessionResponse,
    operation_id="api_issue_practice_guest_session",
)
async def issue_guest_session(
    current_user: OptionalLearner,
    payload: GuestSessionRequest | None = None,
) -> GuestSessionResponse:
    await require_non_api_token_user(current_user)
    if payload is not None and payload.schema_version != SCHEMA_VERSION:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"schemaVersion must be {SCHEMA_VERSION}.",
        )
    try:
        return issue_guest_session_token(
            payload.guest_session_id if payload else None
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc


@router.post(
    "/events:batch",
    response_model=PracticeBatchIngestResponse,
    operation_id="api_ingest_practice_events_batch",
)
async def ingest_events_batch(
    payload: PracticeBatchIngestRequest,
    db_session: Annotated[AsyncSession, Depends(get_db_session)],
    current_user: OptionalLearner,
    x_practice_guest_token: Annotated[
        str | None, Header(alias="X-Practice-Guest-Token")
    ] = None,
) -> PracticeBatchIngestResponse:
    await require_non_api_token_user(current_user)
    if payload.schema_version != SCHEMA_VERSION:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"schemaVersion must be {SCHEMA_VERSION}.",
        )
    if len(payload.events) < 1 or len(payload.events) > MAX_BATCH_SIZE:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"events must contain between 1 and {MAX_BATCH_SIZE} items.",
        )

    authenticated_user_id = (
        None if isinstance(current_user, AnonymousUser) else int(current_user.id)
    )
    verified_guest_id = verify_guest_session_token(x_practice_guest_token)
    if authenticated_user_id is None and verified_guest_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication or a valid X-Practice-Guest-Token is required.",
        )

    return await ingest_practice_batch(
        db_session,
        payload,
        authenticated_user_id=authenticated_user_id,
        verified_guest_id=verified_guest_id,
    )


@router.post(
    "/claim-guest",
    response_model=GuestClaimResponse,
    operation_id="api_claim_guest_practice",
)
async def claim_guest(
    payload: GuestClaimRequest,
    db_session: Session,
    current_user: SessionUser,
) -> GuestClaimResponse:
    if payload.schema_version != SCHEMA_VERSION:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"schemaVersion must be {SCHEMA_VERSION}.",
        )
    try:
        return await claim_guest_practice(
            db_session,
            user_id=int(current_user.id),
            guest_session_id=payload.guest_session_id,
            guest_token=payload.guest_token,
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc


@router.get(
    "/me/summary",
    response_model=StudentMasterySummary,
    operation_id="api_get_my_practice_summary",
)
async def get_my_summary(
    db_session: Session,
    current_user: SessionUser,
) -> StudentMasterySummary:
    return await get_student_mastery_summary(db_session, int(current_user.id))


@router.get(
    "/me/history",
    response_model=PracticeHistoryResponse,
    operation_id="api_get_my_practice_history",
)
async def get_my_history(
    db_session: Session,
    current_user: SessionUser,
    game_id: str | None = Query(default=None, alias="gameId"),
    objective_id: str | None = Query(default=None, alias="objectiveId"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> PracticeHistoryResponse:
    return await get_student_practice_history(
        db_session,
        int(current_user.id),
        game_id=game_id,
        objective_id=objective_id,
        limit=limit,
        offset=offset,
    )


@router.get(
    "/orgs/{org_uuid}/learners/{learner_user_id}/summary",
    response_model=StudentMasterySummary,
    operation_id="api_get_learner_practice_summary",
)
async def get_learner_summary(
    org_uuid: str,
    learner_user_id: int,
    db_session: Session,
    current_user: SessionUser,
) -> StudentMasterySummary:
    await _authorize_learner_view(
        db_session, org_uuid, learner_user_id, current_user
    )
    return await get_student_mastery_summary(db_session, learner_user_id)


@router.get(
    "/orgs/{org_uuid}/learners/{learner_user_id}/history",
    response_model=PracticeHistoryResponse,
    operation_id="api_get_learner_practice_history",
)
async def get_learner_history(
    org_uuid: str,
    learner_user_id: int,
    db_session: Session,
    current_user: SessionUser,
    game_id: str | None = Query(default=None, alias="gameId"),
    objective_id: str | None = Query(default=None, alias="objectiveId"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> PracticeHistoryResponse:
    await _authorize_learner_view(
        db_session, org_uuid, learner_user_id, current_user
    )
    return await get_student_practice_history(
        db_session,
        learner_user_id,
        game_id=game_id,
        objective_id=objective_id,
        limit=limit,
        offset=offset,
    )
