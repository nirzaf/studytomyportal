"""AI quiz generation endpoints (in-editor `blockQuiz`).

Non-streaming, structured-output generation so the returned quiz is always
schema-valid and safe to insert into the editor. Same guard/credit ordering as
the other AI routers.
"""

import asyncio
import logging

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.core.events.database import get_db_session
from src.db.ai.generations import AIGeneration, AIGenerationKind
from src.db.courses.activities import Activity
from src.db.courses.courses import Course
from src.db.organizations import Organization
from src.db.users import PublicUser
from src.security.auth import get_authenticated_user, resolve_acting_user_id
from src.security.features_utils.usage import refund_ai_credit, reserve_ai_credit
from src.security.org_auth import is_org_member, enforce_org_mfa, require_org_create_permission
from src.security.rbac import check_resource_access, AccessAction
from src.services.ai.base import chat_session_belongs_to_user
from src.services.ai.generations import (
    delete_generation,
    list_generations,
    record_generation,
)
from src.services.ai.llm import AINotConfiguredError, resolve_model_for_org
from src.services.ai.quiz import MAX_QUESTIONS, compact_quiz_turn, generate_quiz
from src.services.ai.schemas.quiz import (
    AIQuizHistoryItem,
    GenerateQuizRequest,
    GenerateQuizResponse,
)
from src.services.security.rate_limiting import enforce_ai_rate_limit

logger = logging.getLogger(__name__)

router = APIRouter()

QUIZ_CREDIT_COST = 2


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


async def _load_activity_content(
    activity_uuid: str, org_id: int, db_session: AsyncSession
) -> tuple[dict | None, int | None, str | None]:
    """Return (content, activity_id, course_uuid) for an activity, verifying it
    is in the org. course_uuid is used by the caller to enforce content-author
    rights before the (possibly restricted) content grounds the prompt."""
    activity = (
        await db_session.execute(
            select(Activity).where(Activity.activity_uuid == activity_uuid, Activity.org_id == org_id)
        )
    ).scalars().first()
    if not activity:
        return None, None, None
    course = (
        await db_session.execute(
            select(Course).where(Course.id == activity.course_id)
        )
    ).scalars().first()
    if not course or course.org_id != org_id:
        # Don't leak cross-org content into the prompt.
        return None, None, None
    return (activity.content or None), activity.id, course.course_uuid


async def _author_activity(
    activity_uuid: str | None, org_id: int, current_user: PublicUser, request: Request, db_session: AsyncSession,
    *, reuse_request_cache: bool = True,
) -> tuple[dict | None, int | None, str | None]:
    if not activity_uuid:
        await require_org_create_permission(current_user, org_id, db_session, "courses")
        return None, None, None

    content, activity_id, course_uuid = await _load_activity_content(activity_uuid, org_id, db_session)
    if not course_uuid:
        raise HTTPException(status_code=404, detail="Activity not found")
    await check_resource_access(
        request, db_session, current_user, course_uuid, AccessAction.UPDATE,
        reuse_request_cache=reuse_request_cache,
    )
    return content, activity_id, course_uuid


async def _refine_history(
    session_uuid: str, org_id: int, user_id: int, activity_id: int | None, db_session: AsyncSession,
) -> list[dict[str, str]]:
    drafts = (await db_session.execute(
        select(AIGeneration.prompt, AIGeneration.result)
        .where(
            AIGeneration.session_uuid == session_uuid,
            AIGeneration.org_id == org_id,
            AIGeneration.user_id == user_id,
            AIGeneration.kind == AIGenerationKind.QUIZ,
            AIGeneration.activity_id == activity_id,
        )
        .order_by(AIGeneration.id.desc())
        .limit(3)
    )).all()
    if not drafts:
        raise HTTPException(status_code=404, detail="Session not found")

    history = []
    for prompt, draft in reversed(drafts):
        try:
            turn = compact_quiz_turn(draft)
        except (KeyError, TypeError):
            continue
        history.extend(({"role": "user", "content": prompt}, {"role": "model", "content": turn}))
    if not history:
        raise HTTPException(status_code=404, detail="Session not found")
    return history


@router.post(
    "/quiz/generate",
    response_model=GenerateQuizResponse,
    summary="Generate a quiz for the editor",
    responses={
        200: {"description": "Quiz generated.", "model": GenerateQuizResponse},
        403: {"description": "Not an org member, AI disabled, or insufficient credits"},
        404: {"description": "Organization not found"},
    },
)
async def api_generate_quiz(
    body: GenerateQuizRequest,
    request: Request,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> GenerateQuizResponse:
    if not (body.prompt or "").strip():
        raise HTTPException(status_code=400, detail="A prompt is required")

    org = await _authorize_org(body.org_id, current_user, db_session)
    assert org.id is not None
    org_id = org.id
    user_id = current_user.id
    source = await _author_activity(body.activity_uuid, org_id, current_user, request, db_session)
    activity_content, activity_id, _ = source

    history = []
    if body.session_uuid:
        if not chat_session_belongs_to_user(body.session_uuid, resolve_acting_user_id(current_user)):
            raise HTTPException(status_code=404, detail="Session not found")
        history = await _refine_history(body.session_uuid, org_id, user_id, activity_id, db_session)

    enforce_ai_rate_limit(user_id, org_id)
    await reserve_ai_credit(org_id, db_session, amount=QUIZ_CREDIT_COST)
    requested_count = max(1, min(body.num_questions, MAX_QUESTIONS))
    try:
        model_name = await resolve_model_for_org(org_id, db_session, purpose="planning")
        await db_session.rollback()
        block_quiz, session_uuid = await generate_quiz(
            prompt=body.prompt,
            model_name=model_name,
            activity_content=activity_content,
            num_questions=requested_count,
            difficulty=body.difficulty,
            session_uuid=body.session_uuid,
            history=history,
        )
    except asyncio.CancelledError:
        refund_ai_credit(org_id, QUIZ_CREDIT_COST)
        raise
    except AINotConfiguredError as e:
        refund_ai_credit(org_id, QUIZ_CREDIT_COST)
        raise HTTPException(status_code=403, detail=str(e))
    except Exception:
        refund_ai_credit(org_id, QUIZ_CREDIT_COST)
        logger.exception("Quiz generation failed")
        raise HTTPException(status_code=502, detail="Quiz generation failed. Please try again.")

    if not block_quiz.get("questions"):
        refund_ai_credit(org_id, QUIZ_CREDIT_COST)
        raise HTTPException(status_code=502, detail="The model returned no questions. Try rephrasing.")

    try:
        await _authorize_org(org_id, current_user, db_session)
        current_source = await _author_activity(
            body.activity_uuid, org_id, current_user, request, db_session, reuse_request_cache=False,
        )
        if current_source != source:
            raise HTTPException(status_code=409, detail="The lesson changed while generating. Try again.")
    except (HTTPException, asyncio.CancelledError):
        refund_ai_credit(org_id, QUIZ_CREDIT_COST)
        raise
    except Exception:
        refund_ai_credit(org_id, QUIZ_CREDIT_COST)
        logger.exception("Failed to recheck quiz generation permissions")
        raise HTTPException(status_code=502, detail="Quiz generation failed. Please try again.")

    try:
        record = await record_generation(
            db_session,
            kind=AIGenerationKind.QUIZ,
            org_id=org_id,
            user_id=user_id,
            prompt=body.prompt.strip(),
            result=block_quiz,
            session_uuid=session_uuid,
            activity_id=activity_id,
        )
    except Exception:
        # Refund the reserved credits if persisting the history record fails.
        refund_ai_credit(org_id, QUIZ_CREDIT_COST)
        logger.exception("Failed to record quiz generation")
        raise HTTPException(status_code=502, detail="Quiz generation failed. Please try again.")

    return GenerateQuizResponse(
        ai_generation_uuid=record.ai_generation_uuid,
        session_uuid=session_uuid,
        quiz=block_quiz,
        requested_question_count=requested_count,
        generated_question_count=len(block_quiz["questions"]),
    )


@router.get(
    "/quiz/history",
    response_model=list[AIQuizHistoryItem],
    summary="List AI quiz generation history",
)
async def api_list_quiz_history(
    request: Request,
    org_id: int,
    limit: int = 30,
    offset: int = 0,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> list[AIQuizHistoryItem]:
    await _authorize_org(org_id, current_user, db_session)
    rows = await list_generations(
        db_session,
        org_id=org_id,
        user_id=current_user.id,
        kind=AIGenerationKind.QUIZ,
        limit=limit,
        offset=offset,
    )
    # A saved draft can contain excerpts from its lesson. Check current
    # author rights before returning any lesson-bound prompt or answer key.
    activity_ids = {row.activity_id for row in rows if row.activity_id is not None}
    activity_courses = {}
    if activity_ids:
        activity_courses = dict((await db_session.execute(
            select(Activity.id, Course.course_uuid)
            .join(Course, Course.id == Activity.course_id)
            .where(Activity.id.in_(activity_ids), Course.org_id == org_id, Activity.org_id == org_id)
        )).all())
    allowed_courses = set()
    for course_uuid in set(activity_courses.values()):
        try:
            await check_resource_access(request, db_session, current_user, course_uuid, AccessAction.UPDATE)
        except HTTPException as exc:
            if exc.status_code not in (403, 404):
                raise
        else:
            allowed_courses.add(course_uuid)

    return [
        AIQuizHistoryItem(
            ai_generation_uuid=r.ai_generation_uuid,
            session_uuid=r.session_uuid,
            prompt=r.prompt,
            quiz=r.result or {},
            creation_date=r.creation_date,
        )
        for r in rows
        if r.activity_id is None or activity_courses.get(r.activity_id) in allowed_courses
    ]


@router.delete(
    "/quiz/history/{ai_generation_uuid}",
    summary="Delete an AI quiz generation from history",
)
async def api_delete_quiz_history(
    ai_generation_uuid: str,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> dict:
    deleted = await delete_generation(
        db_session, ai_generation_uuid=ai_generation_uuid, user_id=current_user.id
    )
    if not deleted:
        raise HTTPException(status_code=404, detail="Generation not found")
    return {"detail": "deleted"}
