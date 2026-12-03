"""Persist a server-timed window for an exact learner attempt and release."""

from datetime import datetime, timedelta

from pydantic import AwareDatetime, BaseModel, TypeAdapter, ValidationError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.assignments import Assignment, AssignmentUserSubmission
from src.db.studytomy.education import StudyCourseRelease
from src.db.studytomy.governance import StudyBusinessEvent
from src.services.studytomy.assignment_adapter import native_round_uuid
from src.services.studytomy.business_events import append_business_event
from src.services.studytomy.errors import studytomy_http_error
from src.services.studytomy.exam_paper_contract import EXAM_ACTIVITY_METADATA, ExamDuration

EXAM_STARTED_ACTION = "studytomy.exam.attempt_started"
EXAM_DEADLINE_ADJUSTED_ACTION = "studytomy.exam.deadline_adjusted"
_DURATION = TypeAdapter(ExamDuration | None)


class ExamWindow(BaseModel):
    effective_from: AwareDatetime
    effective_to: AwareDatetime


def timed_exam_duration(activity: dict) -> int | None:
    metadata = activity.get("extra_metadata") or {}
    if EXAM_ACTIVITY_METADATA not in metadata:
        return None
    seal = metadata[EXAM_ACTIVITY_METADATA]
    try:
        if not isinstance(seal, dict):
            raise ValueError("The retained paper requires a valid seal.")
        return _DURATION.validate_python(seal.get("duration_minutes"))
    except ValueError as error:
        raise studytomy_http_error(409, "MANAGED_EXAM_UNAVAILABLE", "The exam timing could not be verified.") from error


async def _exam_start_event(
    db: AsyncSession, org_id: int, attempt: AssignmentUserSubmission,
) -> StudyBusinessEvent | None:
    round_uuid = native_round_uuid(org_id, attempt.assignmentusersubmission_uuid, attempt.attempt_number)
    return await db.scalar(select(StudyBusinessEvent).where(
        StudyBusinessEvent.org_id == org_id, StudyBusinessEvent.action == EXAM_STARTED_ACTION,
        StudyBusinessEvent.resource_kind == "assignment_round", StudyBusinessEvent.resource_uuid == round_uuid,
        StudyBusinessEvent.dedupe_key == f"exam_attempt_started:{round_uuid}",
    ))


def _exam_window(event: StudyBusinessEvent, release: StudyCourseRelease, attempt: AssignmentUserSubmission) -> ExamWindow:
    state = event.after_state or {}
    if (
        event.actor_user_id != attempt.user_id or event.policy_refs != [release.assessment_policy_id]
        or state.get("assessment_release_uuid") != release.uuid
        or state.get("assessment_release_sha256") != release.snapshot_sha256
    ):
        raise studytomy_http_error(409, "MANAGED_ASSESSMENT_RELEASE_CONFLICT", "Your exam was started on a different release.")
    try:
        return ExamWindow.model_validate(state)
    except ValidationError as error:
        raise studytomy_http_error(409, "MANAGED_EXAM_UNAVAILABLE", "The exam timing could not be verified.") from error


async def exam_attempt_window(
    db: AsyncSession, release: StudyCourseRelease, attempt: AssignmentUserSubmission,
) -> ExamWindow | None:
    event = await _exam_start_event(db, release.org_id, attempt)
    return _exam_window(event, release, attempt) if event is not None else None


async def started_exam_scope(
    db: AsyncSession, assignment: Assignment, attempt: AssignmentUserSubmission,
) -> tuple[StudyCourseRelease, ExamWindow, datetime | None] | None:
    """Resolve the ordinary due date and start window from the issued exam."""
    from src.services.courses.activities.assignments import _assignment_deadline
    from src.services.studytomy.grading import release_assignment_scope

    event = await _exam_start_event(db, assignment.org_id, attempt)
    if event is None:
        return None
    release = await db.scalar(select(StudyCourseRelease).where(
        StudyCourseRelease.org_id == assignment.org_id,
        StudyCourseRelease.uuid == (event.after_state or {}).get("assessment_release_uuid"),
    ))
    if release is None:
        raise studytomy_http_error(409, "MANAGED_EXAM_UNAVAILABLE", "The exam release could not be verified.")
    window = _exam_window(event, release, attempt)
    try:
        retained, _, _ = release_assignment_scope(assignment, release)
    except (KeyError, TypeError, ValueError) as error:
        raise studytomy_http_error(409, "MANAGED_EXAM_UNAVAILABLE", "The exam release could not be verified.") from error
    return release, window, _assignment_deadline(retained)


async def record_exam_attempt_start(
    db: AsyncSession, release: StudyCourseRelease, attempt: AssignmentUserSubmission, now: datetime, duration: int,
) -> None:
    round_uuid = native_round_uuid(release.org_id, attempt.assignmentusersubmission_uuid, attempt.attempt_number)
    await append_business_event(
        db, org_id=release.org_id, actor_user_id=attempt.user_id, action=EXAM_STARTED_ACTION,
        reason_code="EXAM_ATTEMPT_STARTED", resource_kind="assignment_round", resource_uuid=round_uuid,
        dedupe_key=f"exam_attempt_started:{round_uuid}", policy_refs=[release.assessment_policy_id],
        after_state={
            "assessment_release_uuid": release.uuid, "assessment_release_sha256": release.snapshot_sha256,
            "effective_from": now.isoformat(), "effective_to": (now + timedelta(minutes=duration)).isoformat(),
        },
    )
