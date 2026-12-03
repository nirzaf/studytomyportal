"""AI assignment generation endpoints.

Generates a preview assignment plan (assignment + graded tasks) grounded on a
course's content. Saves draft history for refinement. The frontend previews
and edits the plan before saving it via the existing /assignments endpoints.
"""

import asyncio
import json
import logging

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.core.events.database import get_db_session
from src.db.ai.generations import AIGeneration, AIGenerationKind, AIGenerationRead
from src.db.courses.activities import Activity
from src.db.courses.courses import Course
from src.db.organizations import Organization
from src.db.users import PublicUser
from src.security.auth import get_authenticated_user, resolve_acting_user_id
from src.security.features_utils.usage import refund_ai_credit, reserve_ai_credit
from src.security.org_auth import is_org_member, enforce_org_mfa
from src.security.rbac import check_resource_access, AccessAction
from src.services.ai.assignment_gen import AssignmentGroundingUnavailable, generate_assignment_plan
from src.services.ai.generations import (
    delete_generation,
    list_generations,
    record_generation,
)
from src.services.ai.llm import AINotConfiguredError, resolve_model_for_org
from src.services.ai.schemas.assignment import (
    AIAssignmentHistoryItem,
    GenerateAssignmentRequest,
    GenerateAssignmentResponse,
)
from src.services.security.rate_limiting import enforce_ai_rate_limit

logger = logging.getLogger(__name__)

router = APIRouter()

ASSIGNMENT_CREDIT_COST = 3


async def _authorize_org(org_id: int, user: PublicUser, db_session: AsyncSession) -> Organization:
    org = (
        await db_session.execute(select(Organization).where(Organization.id == org_id))
    ).scalars().first()
    if not org or org.id is None:
        raise HTTPException(status_code=404, detail="Organization not found")
    if not await is_org_member(user.id, org.id, db_session):
        raise HTTPException(status_code=403, detail="User is not a member of this organization")
    # Org-wide two-factor policy, applied after the membership gate.
    await enforce_org_mfa(user.id, org.id, db_session)
    return org


async def _authorize_course(
    request: Request, db_session: AsyncSession, current_user: PublicUser, org_id: int, course_uuid: str,
    *, reuse_request_cache: bool = True,
) -> int:
    course = (
        await db_session.execute(
            select(Course).where(Course.course_uuid == course_uuid)
        )
    ).scalars().first()
    if not course or course.id is None or course.org_id != org_id:
        raise HTTPException(status_code=404, detail="Course not found")

    await check_resource_access(
        request, db_session, current_user, course.course_uuid, AccessAction.UPDATE,
        reuse_request_cache=reuse_request_cache,
    )
    return course.id


async def _source_revisions(db_session: AsyncSession, org_id: int, course_id: int):
    return (await db_session.execute(
        select(Activity.id, Activity.current_version, Activity.update_date)
        .where(Activity.org_id == org_id, Activity.course_id == course_id)
        .order_by(Activity.id)
    )).all()


async def _refine_history(
    db_session: AsyncSession, session_uuid: str, org_id: int, course_id: int, user_id: int,
) -> list[dict[str, str]]:
    drafts = (await db_session.execute(
        select(AIGeneration.prompt, AIGeneration.result)
        .where(
            AIGeneration.session_uuid == session_uuid,
            AIGeneration.org_id == org_id,
            AIGeneration.course_id == course_id,
            AIGeneration.user_id == user_id,
            AIGeneration.kind == AIGenerationKind.ASSIGNMENT,
        )
        .order_by(AIGeneration.id.desc())
        .limit(3)
    )).all()
    history = []
    for prompt, draft in reversed(drafts):
        if isinstance(draft, dict) and draft.get("tasks"):
            history.extend((
                {"role": "user", "content": prompt},
                {"role": "model", "content": json.dumps(draft, ensure_ascii=False, separators=(",", ":"))},
            ))
    if not history:
        raise HTTPException(status_code=404, detail="Session not found")
    return history


@router.post(
    "/assignments/generate",
    response_model=GenerateAssignmentResponse,
    summary="Generate an assignment plan from course content",
    responses={
        200: {"description": "Assignment plan generated.", "model": GenerateAssignmentResponse},
        403: {"description": "Not an org member, AI disabled, or insufficient credits"},
        404: {"description": "Organization or course not found"},
    },
)
async def api_generate_assignment(
    body: GenerateAssignmentRequest,
    request: Request,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> GenerateAssignmentResponse:
    if not (body.prompt or "").strip():
        raise HTTPException(status_code=400, detail="A prompt is required")

    org_id = body.org_id
    user_id = resolve_acting_user_id(current_user)
    await _authorize_org(org_id, current_user, db_session)
    course_id = await _authorize_course(request, db_session, current_user, org_id, body.course_uuid)
    history = None
    if body.session_uuid:
        history = await _refine_history(db_session, body.session_uuid, org_id, course_id, user_id)
    revisions = await _source_revisions(db_session, org_id, course_id)
    enforce_ai_rate_limit(user_id, org_id)
    await reserve_ai_credit(org_id, db_session, amount=ASSIGNMENT_CREDIT_COST)

    try:
        model_name = await resolve_model_for_org(org_id, db_session, purpose="planning")
        plan, session_uuid = await generate_assignment_plan(
            org_id=org_id,
            course_id=course_id,
            prompt=body.prompt,
            model_name=model_name,
            db_session=db_session,
            num_tasks=body.num_tasks,
            allowed_task_types=body.allowed_task_types,
            session_uuid=body.session_uuid,
            history=history,
        )
    except asyncio.CancelledError:
        refund_ai_credit(org_id, ASSIGNMENT_CREDIT_COST)
        raise
    except AssignmentGroundingUnavailable as e:
        refund_ai_credit(org_id, ASSIGNMENT_CREDIT_COST)
        raise HTTPException(status_code=422, detail=str(e)) from None
    except AINotConfiguredError as e:
        refund_ai_credit(org_id, ASSIGNMENT_CREDIT_COST)
        raise HTTPException(status_code=403, detail=str(e))
    except Exception:
        refund_ai_credit(org_id, ASSIGNMENT_CREDIT_COST)
        logger.exception("Assignment generation failed")
        raise HTTPException(status_code=502, detail="Assignment generation failed. Please try again.")

    if not plan.tasks:
        refund_ai_credit(org_id, ASSIGNMENT_CREDIT_COST)
        raise HTTPException(status_code=502, detail="The model returned no tasks. Try rephrasing.")

    try:
        await _authorize_org(org_id, current_user, db_session)
        current_course_id = await _authorize_course(
            request, db_session, current_user, org_id, body.course_uuid, reuse_request_cache=False,
        )
        if current_course_id != course_id or await _source_revisions(db_session, org_id, course_id) != revisions:
            raise HTTPException(status_code=409, detail="Course activities changed. Please try again.")
        record = await record_generation(
            db_session,
            kind=AIGenerationKind.ASSIGNMENT,
            org_id=org_id,
            user_id=user_id,
            prompt=body.prompt.strip(),
            result=plan.model_dump(),
            session_uuid=session_uuid,
            course_id=course_id,
        )
    except (HTTPException, asyncio.CancelledError):
        refund_ai_credit(org_id, ASSIGNMENT_CREDIT_COST)
        raise
    except Exception:
        # Persisting the history record failed after the credits were reserved;
        # refund so a DB hiccup doesn't silently charge the org for nothing.
        refund_ai_credit(org_id, ASSIGNMENT_CREDIT_COST)
        logger.exception("Failed to record assignment generation")
        raise HTTPException(status_code=502, detail="Assignment generation failed. Please try again.")

    return GenerateAssignmentResponse(
        ai_generation_uuid=record.ai_generation_uuid,
        session_uuid=session_uuid,
        plan=plan,
    )


@router.get(
    "/assignments/history",
    response_model=list[AIAssignmentHistoryItem],
    summary="List AI assignment generation history",
)
async def api_list_assignment_history(
    request: Request,
    org_id: int,
    limit: int = 30,
    offset: int = 0,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
    *,
    course_uuid: str | None = None,
) -> list[AIAssignmentHistoryItem]:
    await _authorize_org(org_id, current_user, db_session)
    course_id = None
    if course_uuid is not None:
        course_id = await _authorize_course(request, db_session, current_user, org_id, course_uuid)
    rows = await list_generations(
        db_session,
        org_id=org_id,
        user_id=resolve_acting_user_id(current_user),
        kind=AIGenerationKind.ASSIGNMENT,
        limit=limit,
        offset=offset,
        course_id=course_id,
    )
    if course_id is None:
        editable_course_ids = await _editable_history_courses(request, db_session, current_user, org_id, rows)
    else:
        editable_course_ids = {course_id}
    return [
        AIAssignmentHistoryItem(
            ai_generation_uuid=row.ai_generation_uuid,
            session_uuid=row.session_uuid,
            prompt=row.prompt,
            plan=row.result or {},
            creation_date=row.creation_date,
        )
        for row in rows if row.course_id in editable_course_ids
    ]


async def _editable_history_courses(
    request: Request, db_session: AsyncSession, current_user: PublicUser, org_id: int,
    rows: list[AIGenerationRead],
) -> set[int]:
    course_ids = {row.course_id for row in rows if row.course_id is not None}
    if not course_ids:
        return set()
    courses = (await db_session.execute(
        select(Course.id, Course.course_uuid).where(Course.org_id == org_id, Course.id.in_(course_ids))
    )).all()
    editable_course_ids = set()
    for course_id, course_uuid in courses:
        try:
            await check_resource_access(request, db_session, current_user, course_uuid, AccessAction.UPDATE)
        except HTTPException as exc:
            if exc.status_code not in {403, 404}:
                raise
        else:
            editable_course_ids.add(course_id)
    return editable_course_ids


@router.delete(
    "/assignments/history/{ai_generation_uuid}",
    summary="Delete an AI assignment generation from history",
)
async def api_delete_assignment_history(
    ai_generation_uuid: str,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> dict:
    deleted = await delete_generation(
        db_session, ai_generation_uuid=ai_generation_uuid, user_id=resolve_acting_user_id(current_user)
    )
    if not deleted:
        raise HTTPException(status_code=404, detail="Generation not found")
    return {"detail": "deleted"}
