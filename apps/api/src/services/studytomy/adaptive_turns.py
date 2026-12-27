"""Durable tutor turns with a single dispatch per logical operation."""

from datetime import UTC, datetime, timedelta
from typing import Annotated, Literal
from uuid import UUID

from fastapi import HTTPException, Request
from httpx import TransportError
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, ValidationError
from pydantic_ai.exceptions import ModelAPIError
from redis.exceptions import RedisError
from sqlalchemy import func, or_, select, update
from sqlmodel.ext.asyncio.session import AsyncSession

from config.config import get_learnhouse_config
from src.db.organizations import Organization
from src.db.studytomy.adaptive_guidance import StudyTutorSession, StudyTutorTurn
from src.db.studytomy.family import StudyLearnerProfile
from src.db.studytomy.governance import StudyBusinessEvent, StudyPolicyKey
from src.db.users import PublicUser
from src.security.features_utils.usage import check_ai_credits, reserve_ai_credit
from src.security.studytomy_access import StudytomyCapabilityName, authorize_studytomy_staff_action
from src.services.ai.llm import AINotConfiguredError
from src.services.ai.llm.provider import build_model
from src.services.studytomy.adaptive_diagnostics import _policy_body
from src.services.studytomy.adaptive_guidance import (
    GuidanceContext,
    GuidanceProviderMaterials,
    TutorSessionRead,
    _read as _read_session,
    load_guidance_context,
)
from src.services.studytomy.adaptive_teaching import (
    TeachingResult,
    apply_reviewed_hint,
    generate_teaching,
    reviewed_explanation,
)
from src.services.studytomy.business_events import append_business_event
from src.services.studytomy.errors import (
    POLICY_NOT_APPROVED,
    STALE_VERSION,
    studytomy_http_error,
)
from src.services.studytomy.idempotency import canonical_request_hash
from src.services.studytomy.learners import _current_policies
from src.services.studytomy.policies import _as_utc, lock_organization

TurnState = Literal[
    "running", "completed", "failed", "reconciliation_required", "cancelled"
]
_DISPATCH_WINDOW = timedelta(minutes=2)


class TutorTurnCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    operation_uuid: UUID
    expected_version: Annotated[int, Field(strict=True, ge=1)]
    action: Literal["explain", "hint", "check_understanding", "deepen_topic"]
    message: Annotated[str, Field(min_length=1, max_length=500)] | None = None


class TutorTurnRead(BaseModel):
    operation_uuid: UUID
    state: TurnState
    session_version: int
    result: TeachingResult | None = None


class TutorSessionResume(BaseModel):
    session: TutorSessionRead
    latest_turn: TutorTurnRead | None = None


FeedbackIssue = Literal["inaccurate", "unclear", "unsafe"]


class TutorFeedbackCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    turn_uuid: UUID
    issue_code: FeedbackIssue
    note: (
        Annotated[
            str,
            StringConstraints(
                strip_whitespace=True,
                min_length=1,
                max_length=300,
                pattern=r"^[^\x00-\x1f\x7f]+$",
            ),
        ]
        | None
    ) = None


class TutorFeedbackReceipt(BaseModel):
    turn_uuid: UUID
    issue_code: FeedbackIssue
    received_at: datetime


class _TurnLimits(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    max_turns_per_day: Annotated[int, Field(ge=1, le=1000)]


class _TurnRetention(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    result_hours: Annotated[int, Field(ge=1, le=720)]
    feedback_notes: bool = False
    feedback_review: bool = False


class _ProviderApproval(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    enabled: Literal[True]
    provider: Annotated[str, Field(min_length=1, max_length=32)]
    model: Annotated[str, Field(min_length=1, max_length=120)]
    base_url: Annotated[str, Field(min_length=1, max_length=300)] | None = None


class _ProviderSupervision(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    mode: Literal["independent"]


def _guidance_rules(body, area: str):
    value = body.specified_value(area)
    return value.get("adaptive_guidance") if isinstance(value, dict) else None


async def _turn_policy(
    db: AsyncSession,
    org: Organization,
    now: datetime,
    *,
    release_bound: bool,
    use_provider: bool = True,
):
    policies = await _current_policies(
        db, org, (StudyPolicyKey.D_10, StudyPolicyKey.D_13), now
    )
    d10 = _policy_body(policies, StudyPolicyKey.D_10)
    d13 = _policy_body(policies, StudyPolicyKey.D_13)
    try:
        limits = _TurnLimits.model_validate(_guidance_rules(d10, "usage_limits"))
        retention = _TurnRetention.model_validate(_guidance_rules(d13, "retention"))
    except ValidationError as error:
        raise studytomy_http_error(
            409,
            POLICY_NOT_APPROVED,
            "Reviewed guidance limits and retention are required.",
        ) from error
    model = None
    review = _guidance_rules(d10, "review") if use_provider else None
    if review is not None:
        try:
            approval = _ProviderApproval.model_validate(review)
            _ProviderSupervision.model_validate(_guidance_rules(d10, "supervision"))
            GuidanceProviderMaterials.model_validate(_guidance_rules(d10, "materials"))
        except ValidationError as error:
            raise studytomy_http_error(
                409,
                POLICY_NOT_APPROVED,
                "Provider guidance requires approved independent use and release-bound material.",
            ) from error
        if not release_bound:
            raise studytomy_http_error(
                409, POLICY_NOT_APPROVED, "Open guidance from the reviewed release."
            )
        config = get_learnhouse_config().ai_config
        if config.provider != approval.provider or config.base_url != approval.base_url:
            raise HTTPException(503, "The approved guidance provider is unavailable.")
        model = approval.model
    return limits.max_turns_per_day, timedelta(hours=retention.result_hours), model


async def _guidance_turns_used(db: AsyncSession, org_id: int, learner_id: int, now: datetime) -> int:
    return (await db.execute(
        select(func.count(StudyTutorTurn.id))
        .join(StudyTutorSession, StudyTutorSession.id == StudyTutorTurn.session_id)
        .where(
            StudyTutorTurn.org_id == org_id,
            StudyTutorSession.org_id == org_id,
            StudyTutorSession.learner_profile_id == learner_id,
            StudyTutorTurn.created_at >= now - timedelta(days=1),
        )
    )).scalar_one()


async def read_guidance_allowance(
    db: AsyncSession, org: Organization, learner_id: int, now: datetime,
    *, release_bound: bool, use_provider: bool,
) -> tuple[int | None, Literal["available", "reviewed_only", "unavailable", "exhausted"]]:
    try:
        limit, _, model = await _turn_policy(
            db, org, now, release_bound=release_bound, use_provider=use_provider
        )
    except HTTPException:
        return None, "unavailable"
    remaining = max(0, limit - await _guidance_turns_used(db, org.id, learner_id, now))
    if remaining == 0:
        return 0, "exhausted"
    if model is None:
        return remaining, "reviewed_only"
    try:
        await check_ai_credits(org.id, db)
        build_model(model)
    except (HTTPException, AINotConfiguredError, RedisError, ImportError, ValueError):
        return remaining, "unavailable"
    return remaining, "available"


async def _maintain_turns(
    db: AsyncSession, org_id: int, learner_id: int, now: datetime
) -> None:
    sessions = select(StudyTutorSession.id).where(
        StudyTutorSession.org_id == org_id,
        StudyTutorSession.learner_profile_id == learner_id,
    )
    rows = (StudyTutorTurn.org_id == org_id, StudyTutorTurn.session_id.in_(sessions))
    await db.execute(
        update(StudyTutorTurn)
        .where(
            *rows,
            StudyTutorTurn.state == "running",
            StudyTutorTurn.created_at <= now - _DISPATCH_WINDOW,
        )
        .values(state="reconciliation_required", finished_at=now)
    )
    await db.execute(
        update(StudyTutorTurn)
        .where(
            *rows,
            *_expired_content(now),
        )
        .values(result=None, feedback_note=None)
    )


def _expired_content(now: datetime):
    return (
        StudyTutorTurn.result_expires_at <= now,
        or_(StudyTutorTurn.result.is_not(None), StudyTutorTurn.feedback_note.is_not(None)),
    )


async def expire_tutor_content_batch(
    db: AsyncSession, now: datetime, *, limit: int
) -> int:
    """Erase expired text by its recorded deadline, including dormant sessions."""
    candidates = (
        select(StudyTutorTurn.id)
        .where(*_expired_content(now))
        .order_by(StudyTutorTurn.result_expires_at, StudyTutorTurn.id)
        .limit(limit)
        .with_for_update(skip_locked=True)
    )
    result = await db.execute(
        update(StudyTutorTurn)
        .where(StudyTutorTurn.id.in_(candidates))
        .values(result=None, feedback_note=None)
        .returning(StudyTutorTurn.id)
        .execution_options(synchronize_session=False)
    )
    return len(result.scalars().all())


async def _find_turn(
    db: AsyncSession, org_id: int, session_id: int, operation_uuid: UUID
):
    return (
        await db.execute(
            select(StudyTutorTurn)
            .where(
                StudyTutorTurn.org_id == org_id,
                StudyTutorTurn.session_id == session_id,
                StudyTutorTurn.operation_uuid == str(operation_uuid),
            )
            .with_for_update()
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()


def _syllabus_context_digest(context: GuidanceContext) -> str | None:
    return (
        canonical_request_hash([citation.model_dump(mode="json") for citation in context.syllabus_citations])
        if context.syllabus_citations else None
    )


def _read(turn: StudyTutorTurn, context: GuidanceContext | None = None) -> TutorTurnRead:
    version = turn.requested_version + int(turn.state == "completed")
    result = turn.result
    evidence = result.get("_syllabus_context_digest") if result is not None else None
    if evidence is not None and (context is None or evidence != _syllabus_context_digest(context)):
        result = None
    return TutorTurnRead(
        operation_uuid=turn.operation_uuid,
        state=turn.state,
        session_version=version,
        result=TeachingResult.model_validate(result)
        if result is not None
        and _as_utc(turn.result_expires_at) > datetime.now(UTC)
        else None,
    )


def _complete(
    session: StudyTutorSession,
    turn: StudyTutorTurn,
    result: TeachingResult,
    now: datetime,
    *,
    syllabus_digest: str | None = None,
):
    turn.state = "completed"
    turn.finished_at = now
    turn.result = result.model_dump(mode="json")
    if syllabus_digest is not None:
        turn.result["_syllabus_context_digest"] = syllabus_digest
    session.step += 1
    session.version += 1


async def read_tutor_turn(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    session_uuid: str,
    operation_uuid: UUID,
) -> TutorTurnRead:
    session, context = await load_guidance_context(request, db, org, actor, session_uuid)
    await _maintain_turns(db, org.id, session.learner_profile_id, datetime.now(UTC))
    turn = await _find_turn(db, org.id, session.id, operation_uuid)
    if turn is None:
        raise HTTPException(404, "Guidance turn not found.")
    response = _read(turn, context)
    await db.commit()
    return response


async def resume_tutor_session(
    request: Request, db: AsyncSession, org: Organization, actor: PublicUser, session_uuid: str,
) -> TutorSessionResume:
    session, context = await load_guidance_context(request, db, org, actor, session_uuid)
    now = datetime.now(UTC)
    await _turn_policy(db, org, now, release_bound=bool(session.source_binding_digest), use_provider=False)
    await _maintain_turns(db, org.id, session.learner_profile_id, now)
    latest = await db.scalar(select(StudyTutorTurn).where(
        StudyTutorTurn.org_id == org.id,
        StudyTutorTurn.session_id == session.id,
    ).order_by(StudyTutorTurn.created_at.desc(), StudyTutorTurn.id.desc()).limit(1))
    response = TutorSessionResume(session=_read_session(session), latest_turn=_read(latest, context) if latest is not None else None)
    await db.commit()
    return response


async def create_tutor_turn(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    session_uuid: str,
    body: TutorTurnCreate,
) -> TutorTurnRead:
    session, context = await load_guidance_context(
        request, db, org, actor, session_uuid
    )
    now = datetime.now(UTC)
    await _maintain_turns(db, org.id, session.learner_profile_id, now)
    digest = canonical_request_hash(body.model_dump(mode="json"))
    turn = await _find_turn(db, org.id, session.id, body.operation_uuid)
    if turn is not None:
        if turn.request_digest != digest:
            raise studytomy_http_error(
                409,
                "IDEMPOTENCY_CONFLICT",
                "The operation already has a different request.",
            )
        response = _read(turn, context)
        await db.commit()
        return response
    if session.version != body.expected_version:
        raise studytomy_http_error(409, STALE_VERSION, "Reload the guidance session.")
    running = (
        await db.execute(
            select(StudyTutorTurn.id)
            .where(
                StudyTutorTurn.org_id == org.id,
                StudyTutorTurn.session_id == session.id,
                StudyTutorTurn.state == "running",
            )
            .limit(1)
        )
    ).scalar_one_or_none()
    if running is not None:
        raise studytomy_http_error(
            409, "GUIDANCE_TURN_RUNNING", "Recover the current guidance turn first."
        )
    limit, retention, model = await _turn_policy(
        db,
        org,
        now,
        release_bound=bool(session.source_binding_digest),
        use_provider=body.action != "hint" and not context.practice_linked,
    )
    if body.action == "deepen_topic" and (not context.deepening_allowed or model is None or body.message is not None):
        raise studytomy_http_error(
            409, POLICY_NOT_APPROVED, "Further explanation requires an approved lesson and guidance policy.",
        )
    used = await _guidance_turns_used(db, org.id, session.learner_profile_id, now)
    if used >= limit:
        raise HTTPException(429, "The approved daily guidance limit has been reached.")
    turn = StudyTutorTurn(
        org_id=org.id,
        session_id=session.id,
        operation_uuid=str(body.operation_uuid),
        action=body.action,
        request_digest=digest,
        requested_version=body.expected_version,
        state="running",
        result_expires_at=now + retention,
        created_at=now,
    )
    db.add(turn)
    if body.action == "hint" or context.practice_linked or model is None:
        if body.action == "hint":
            result = await apply_reviewed_hint(request, db, org, actor, session_uuid)
        elif context.practice_linked:
            raise HTTPException(409, "Use the reviewed hint for supported practice.")
        else:
            result = reviewed_explanation(context)
        _complete(session, turn, result, now)
        response = _read(turn)
        await db.commit()
        return response

    org_id, session_id = org.id, session.id
    await db.commit()  # The durable marker precedes cross-store or provider calls.
    try:
        # This reviewed tutor uses its own daily turn limit, so it does not
        # get the learner identity from the standard AI rate limiter.
        from src.services.security.rate_limiting import ai_acting_user

        with ai_acting_user.set((actor.id, org_id)):
            credit_used = await reserve_ai_credit(org_id, db)
    except HTTPException as error:
        if error.status_code not in (403, 404, 429):
            return await _mark_uncertain(db, org_id, session_id, body.operation_uuid)
        # A known quota or feature denial leaves no provider call to reconcile.
        return await _finish(
            request, db, org, actor, session_uuid, session_id, body.operation_uuid, None
        )
    except TimeoutError, ConnectionError, RedisError:
        await db.rollback()
        return await _mark_uncertain(db, org_id, session_id, body.operation_uuid)

    turn = await _find_turn(db, org_id, session_id, body.operation_uuid)
    if turn.state != "running":
        response = _read(turn)
        await db.commit()
        return response
    turn.credit_used = credit_used
    await db.commit()

    try:
        current, context = await load_guidance_context(
            request, db, org, actor, session_uuid
        )
        if current.version != body.expected_version:
            raise HTTPException(409, "The guidance session changed.")
        _, _, current_model = await _turn_policy(
            db, org, datetime.now(UTC), release_bound=bool(current.source_binding_digest)
        )
    except HTTPException:
        await db.rollback()
        return await _mark_uncertain(db, org_id, session_id, body.operation_uuid)
    if current_model != model:
        return await _mark_uncertain(db, org_id, session_id, body.operation_uuid)
    await db.commit()

    try:
        result = await generate_teaching(context, action=body.action, model_name=model)
    except TimeoutError, ConnectionError, TransportError, ModelAPIError:
        return await _mark_uncertain(db, org_id, session_id, body.operation_uuid)
    syllabus_digest = _syllabus_context_digest(context) if body.action == "deepen_topic" and not result.fallback_used else None
    return await _finish(
        request, db, org, actor, session_uuid, session_id, body.operation_uuid, result, syllabus_digest=syllabus_digest,
    )


async def _mark_uncertain(
    db: AsyncSession, org_id: int, session_id: int, operation_uuid: UUID
):
    turn = await _find_turn(db, org_id, session_id, operation_uuid)
    if turn.state == "running":
        turn.state = "reconciliation_required"
        turn.finished_at = datetime.now(UTC)
    response = _read(turn)
    await db.commit()
    return response


async def _finish(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    session_uuid: str,
    session_id: int,
    operation_uuid: UUID,
    result: TeachingResult | None,
    *,
    syllabus_digest: str | None = None,
):
    org_id = org.id
    try:
        session, context = await load_guidance_context(
            request, db, org, actor, session_uuid
        )
    except HTTPException:
        await db.rollback()
        return await _mark_uncertain(db, org_id, session_id, operation_uuid)
    turn = await _find_turn(db, org_id, session_id, operation_uuid)
    now = datetime.now(UTC)
    if turn.state == "running":
        if (
            session.version != turn.requested_version
            or _as_utc(turn.created_at) <= now - _DISPATCH_WINDOW
            or _as_utc(turn.result_expires_at) <= now
            or (syllabus_digest is not None and syllabus_digest != _syllabus_context_digest(context))
        ):
            turn.state = "reconciliation_required"
            turn.finished_at = now
        elif result is None:
            turn.state = "failed"
            turn.finished_at = now
        else:
            _complete(session, turn, result, now, syllabus_digest=syllabus_digest)
    response = _read(turn, context)
    await db.commit()
    return response


async def submit_tutor_feedback(
    request: Request,
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    session_uuid: str,
    body: TutorFeedbackCreate,
) -> TutorFeedbackReceipt:
    session, _ = await load_guidance_context(request, db, org, actor, session_uuid)
    now = datetime.now(UTC)
    turn = await _find_turn(db, org.id, session.id, body.turn_uuid)
    if turn is None or turn.state != "completed":
        raise HTTPException(404, "Guidance turn not found.")
    if _as_utc(turn.result_expires_at) <= now:
        if turn.result is not None or turn.feedback_note is not None:
            turn.result = None
            turn.feedback_note = None
            await db.commit()
        raise HTTPException(404, "Guidance turn not found.")
    if turn.result is None:
        raise HTTPException(404, "Guidance turn not found.")
    if body.note is not None:
        policies = await _current_policies(db, org, (StudyPolicyKey.D_13,), now)
        rule = _guidance_rules(_policy_body(policies, StudyPolicyKey.D_13), "retention")
        if not isinstance(rule, dict) or rule.get("feedback_notes") is not True:
            raise studytomy_http_error(
                409, POLICY_NOT_APPROVED, "Feedback notes are unavailable."
            )
    if turn.feedback_at is None:
        turn.feedback_issue = body.issue_code
        turn.feedback_note = body.note
        turn.feedback_at = now
    elif (turn.feedback_issue, turn.feedback_note) != (body.issue_code, body.note):
        raise studytomy_http_error(
            409, "IDEMPOTENCY_CONFLICT", "Feedback was already recorded for this turn."
        )
    receipt = TutorFeedbackReceipt(
        turn_uuid=body.turn_uuid,
        issue_code=body.issue_code,
        received_at=_as_utc(turn.feedback_at),
    )
    await db.commit()
    return receipt


class TutorFeedbackReviewCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    turn_uuid: UUID
    session_uuid: Annotated[str, StringConstraints(min_length=1, max_length=64)]
    disposition: Literal["confirmed", "dismissed", "escalated"]
    evidence_reference: Annotated[
        str, StringConstraints(pattern=r"^[A-Za-z0-9][-A-Za-z0-9_.:/]{0,119}$")
    ]


class TutorFeedbackReviewRead(TutorFeedbackReceipt):
    session_uuid: str
    disposition: Literal["confirmed", "dismissed", "escalated"] | None = None
    review_reference: str | None = None


_FEEDBACK_REVIEWED = "studytomy.guidance.feedback_reviewed"


async def review_tutor_feedback(
    db: AsyncSession,
    org: Organization,
    actor: PublicUser,
    learner_uuid: str,
    course_uuid: str,
    *,
    review: TutorFeedbackReviewCreate | None = None,
    offset: int = 0,
) -> list[TutorFeedbackReviewRead]:
    if review is not None:
        await lock_organization(db, org.id)
    denied = HTTPException(404, "Tutor feedback review not found.")
    now = datetime.now(UTC)
    learner = await db.scalar(select(StudyLearnerProfile).where(
        StudyLearnerProfile.org_id == org.id,
        StudyLearnerProfile.learner_uuid == learner_uuid,
    ))
    if learner is None or learner.user_id == actor.id:
        raise denied
    for scope, resource in (("course", course_uuid), ("learner", learner_uuid)):
        await authorize_studytomy_staff_action(
            db, actor, org, StudytomyCapabilityName.ASSESSMENT_MODERATION,
            target_scope_kind=scope, target_resource_uuid=resource,
            subject_user_id=learner.user_id, hide_existence_on_denial=True, now=now,
        )
    policies = await _current_policies(db, org, (StudyPolicyKey.D_10, StudyPolicyKey.D_13), now)
    retention = _guidance_rules(_policy_body(policies, StudyPolicyKey.D_13), "retention")
    if not isinstance(retention, dict) or retention.get("feedback_review") is not True:
        raise denied
    turn, session = StudyTutorTurn, StudyTutorSession
    event = StudyBusinessEvent
    query = (
        select(turn.id, session.uuid, turn.operation_uuid, turn.feedback_issue, turn.feedback_at, event)
        .join(session, (session.id == turn.session_id) & (session.org_id == turn.org_id))
        .outerjoin(event, (
            (event.org_id == turn.org_id) & (event.action == _FEEDBACK_REVIEWED)
            & (event.resource_uuid == session.uuid) & (event.operation_uuid == turn.operation_uuid)
        ))
        .where(
            turn.org_id == org.id, session.learner_profile_id == learner.id,
            session.course_uuid == course_uuid, turn.feedback_at.is_not(None),
            turn.result_expires_at > now,
        )
    )
    if review is not None:
        query = query.where(session.uuid == review.session_uuid, turn.operation_uuid == str(review.turn_uuid))
    rows = (await db.execute(query.order_by(turn.id.desc()).offset(offset).limit(20))).all()
    if review is not None and len(rows) != 1:
        raise denied
    result = []
    for turn_id, session_uuid, operation, issue, received_at, existing in rows:
        if review is not None:
            reason = review.disposition.upper()
            if existing is not None and (
                existing.reason != reason
                or existing.after_state.get("evidence_reference") != review.evidence_reference
            ):
                raise studytomy_http_error(409, "IDEMPOTENCY_CONFLICT", "Tutor feedback was already reviewed.")
            if existing is None:
                existing = await append_business_event(
                    db, org_id=org.id, actor_user_id=actor.id,
                    actor_capacity="assessment_moderator", action=_FEEDBACK_REVIEWED,
                    reason_code=reason, resource_kind="tutor_feedback", resource_uuid=session_uuid,
                    operation_uuid=operation, policy_refs=[int(policy.id) for policy in policies],
                    after_state={"evidence_reference": review.evidence_reference},
                    dedupe_key=f"tutor_feedback_review:{org.id}:{turn_id}",
                )
        result.append(TutorFeedbackReviewRead(
            turn_uuid=operation, session_uuid=session_uuid, issue_code=issue, received_at=_as_utc(received_at),
            disposition=existing.reason.lower() if existing else None,
            review_reference=existing.event_uuid if existing else None,
        ))
    if review is not None:
        await db.commit()
    return result
