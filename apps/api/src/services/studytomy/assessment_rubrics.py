"""Reviewed criterion scoring for retained, manually marked tasks."""

from datetime import UTC, datetime
from typing import Annotated

from fastapi import HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, model_validator
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.assignments import Assignment, AssignmentTaskSubmission, AssignmentUserSubmission
from src.db.courses.courses import Course
from src.db.organizations import Organization
from src.db.studytomy.education import StudyCourseRelease
from src.db.studytomy.governance import StudyBusinessEvent, StudyPolicyBody, StudyPolicyKey, StudyPolicyVersion
from src.db.users import PublicUser
from src.security.rbac import AccessAction, check_resource_access
from src.services.studytomy.adaptive_curriculum import Code, Label
from src.services.studytomy.assignment_adapter import native_round_uuid
from src.services.studytomy.errors import studytomy_http_error
from src.services.studytomy.grading import resolve_submission_assessment_scope
from src.services.studytomy.idempotency import canonical_request_hash
from src.services.studytomy.learners import _current_policies
from src.services.studytomy.prerequisites import ResourceUUID

TASK_MARKED_ACTION = "studytomy.assessment.task_marked"
RubricPoints = Annotated[int, Field(strict=True, ge=0, le=10_000)]
RubricScores = Annotated[dict[Code, RubricPoints], Field(min_length=1, max_length=20)]


class RubricCriterion(BaseModel):
    model_config = ConfigDict(extra="forbid")

    key: Code
    label: Label
    maximum_points: Annotated[int, Field(strict=True, ge=1, le=10_000)]


class AssessmentRubric(BaseModel):
    model_config = ConfigDict(extra="forbid")

    task_uuid: ResourceUUID
    criteria: Annotated[list[RubricCriterion], Field(min_length=1, max_length=20)]

    @model_validator(mode="after")
    def distinct_criteria(self):
        if len({criterion.key for criterion in self.criteria}) != len(self.criteria):
            raise ValueError("Rubric criteria must be unique.")
        return self

    def ordered_points(self, scores: RubricScores) -> list[int]:
        criteria = {criterion.key: criterion.maximum_points for criterion in self.criteria}
        if scores.keys() != criteria.keys() or any(points > criteria[key] for key, points in scores.items()):
            raise HTTPException(422, "Score each rubric criterion within its approved range.")
        return [scores[criterion.key] for criterion in self.criteria]


class RubricTaskRead(BaseModel):
    task_uuid: str
    submission_uuid: str
    title: str
    criteria: list[RubricCriterion]
    scores: dict[str, int] | None = None
    feedback: str = ""


class LearnerRubricRead(BaseModel):
    criteria: list[RubricCriterion]
    scores: dict[str, int] | None = None


class RubricReview(BaseModel):
    task_uuid: str
    title: str
    criteria: list[RubricCriterion]


class CourseRubricBinding(BaseModel):
    assessment_policy_id: int
    tasks: list[RubricReview]


_RUBRICS = TypeAdapter(Annotated[list[AssessmentRubric], Field(max_length=200)])


def _rubrics(body: StudyPolicyBody, course_uuid: str) -> dict[str, AssessmentRubric]:
    method = body.specified_value("marking_method")
    if not isinstance(method, dict) or "rubrics_by_course" not in method:
        return {}
    configurations = method["rubrics_by_course"]
    if not isinstance(configurations, dict):
        raise ValueError("Rubrics must be configured by course.")
    entries = _RUBRICS.validate_python(configurations.get(course_uuid, []))
    by_task = {entry.task_uuid: entry for entry in entries}
    if len(entries) != len(by_task):
        raise ValueError("Each task requires one rubric.")
    return by_task


def validate_release_rubrics(body: StudyPolicyBody, snapshot: dict) -> list[RubricReview]:
    invalid = studytomy_http_error(
        409, "RELEASE_RUBRIC_INVALID", "Review the rubric criteria and match their total to the published manual task.",
    )
    try:
        rubrics = _rubrics(body, snapshot["course"]["course_uuid"])
    except (KeyError, ValueError) as error:
        raise invalid from error
    if not rubrics:
        return []
    activities = {row["id"] for row in snapshot.get("activities", []) if row.get("published") and "id" in row}
    manual_assignments = {
        row["id"] for row in snapshot.get("assignments", [])
        if row.get("published") and row.get("activity_id") in activities
        and row.get("auto_grading") is False and not row.get("ungraded")
    }
    possible_tasks = {
        row["assignment_task_uuid"]: row for row in snapshot.get("assignment_tasks", [])
        if row.get("assignment_id") in manual_assignments
    }
    result = []
    for uuid, rubric in rubrics.items():
        task = possible_tasks.get(uuid)
        if task is None or task["max_grade_value"] != sum(entry.maximum_points for entry in rubric.criteria):
            raise invalid
        result.append(RubricReview(task_uuid=uuid, title=task["title"], criteria=rubric.criteria))
    return result


async def current_rubric_binding(db: AsyncSession, course: Course, snapshot: dict) -> CourseRubricBinding | None:
    org = await db.get(Organization, course.org_id)
    if org is None:
        return None
    try:
        (policy,) = await _current_policies(db, org, (StudyPolicyKey.D_08,), datetime.now(UTC))
    except HTTPException as error:
        if error.status_code != 409:
            raise
        return None
    tasks = validate_release_rubrics(StudyPolicyBody.model_validate(policy.body), snapshot)
    return CourseRubricBinding(assessment_policy_id=policy.id, tasks=tasks) if tasks else None


async def retained_rubrics(
    db: AsyncSession, org_id: int, release_uuid: str | None,
) -> dict[str, AssessmentRubric]:
    if release_uuid is None:
        return {}
    release = await db.scalar(select(StudyCourseRelease).where(
        StudyCourseRelease.org_id == org_id, StudyCourseRelease.uuid == release_uuid,
    ))
    if release is None:
        raise HTTPException(409, "The reviewed assessment release is unavailable.")
    return await rubrics_for_release(db, release)


async def rubrics_for_release(db: AsyncSession, release: StudyCourseRelease) -> dict[str, AssessmentRubric]:
    policy = await db.get(StudyPolicyVersion, release.assessment_policy_id)
    if policy is None or policy.org_id != release.org_id or policy.policy_key != StudyPolicyKey.D_08.value:
        raise HTTPException(409, "The reviewed assessment policy is unavailable.")
    try:
        rubrics = _rubrics(StudyPolicyBody.model_validate(policy.body), release.course_uuid)
        if rubrics:
            binding = CourseRubricBinding.model_validate(release.snapshot.get("rubric_binding"))
            bound_rubrics = {task.task_uuid: AssessmentRubric(task_uuid=task.task_uuid, criteria=task.criteria) for task in binding.tasks}
            if binding.assessment_policy_id != policy.id or bound_rubrics != rubrics:
                raise ValueError("The retained rubric binding changed.")
        return rubrics
    except ValueError as error:
        raise HTTPException(409, "The reviewed assessment rubric is unavailable.") from error


async def recorded_rubric_mark(
    db: AsyncSession, org_id: int, attempt: AssignmentUserSubmission,
    rubric: AssessmentRubric, task_submission_uuid: str,
    *, through_event_id: int | None = None,
) -> tuple[int, dict[str, int]] | None:
    round_uuid = native_round_uuid(org_id, attempt.assignmentusersubmission_uuid, attempt.attempt_number)
    query = select(StudyBusinessEvent).where(
        StudyBusinessEvent.org_id == org_id, StudyBusinessEvent.action == TASK_MARKED_ACTION,
        StudyBusinessEvent.resource_kind == "assignment_task_submission",
        StudyBusinessEvent.resource_uuid == task_submission_uuid, StudyBusinessEvent.operation_uuid == round_uuid,
    )
    if through_event_id is not None:
        query = query.where(StudyBusinessEvent.id <= through_event_id)
    event = await db.scalar(query.order_by(StudyBusinessEvent.id.desc()).limit(1))
    if event is None or event.id is None:
        return None
    state = event.after_state or {}
    points = state.get("rubric_points")
    if (state.get("evidence_sha256") != canonical_request_hash(rubric)
            or not isinstance(points, list) or len(points) != len(rubric.criteria)):
        return None
    paired = list(zip(rubric.criteria, points, strict=True))
    if any(type(value) is not int or not 0 <= value <= criterion.maximum_points for criterion, value in paired):
        return None
    if sum(points) != state.get("score_points"):
        return None
    return event.id, {criterion.key: value for criterion, value in paired}


async def read_rubric_tasks(
    request: Request, db: AsyncSession, org: Organization, actor: PublicUser,
    course_uuid: str, assignment_uuid: str, submission_uuid: str,
) -> list[RubricTaskRead]:
    row = (await db.exec(select(Course, Assignment, AssignmentUserSubmission)
                        .join(Assignment, Assignment.course_id == Course.id)
                        .join(AssignmentUserSubmission, AssignmentUserSubmission.assignment_id == Assignment.id)
                        .where(
                            Course.org_id == org.id, Course.course_uuid == course_uuid,
                            Course.studytomy_managed.is_(True), Assignment.org_id == org.id,
                            Assignment.assignment_uuid == assignment_uuid,
                            AssignmentUserSubmission.assignmentusersubmission_uuid == submission_uuid,
                            AssignmentUserSubmission.submission_status.in_(("SUBMITTED", "GRADED")),
                        ))).one_or_none()
    if row is None:
        raise HTTPException(404, "Assignment submission not found.")
    await check_resource_access(request, db, actor, course_uuid, AccessAction.UPDATE)
    _, assignment, attempt = row
    _, tasks, _, release_uuid, _ = await resolve_submission_assessment_scope(db, assignment, attempt, [])
    rubrics = await retained_rubrics(db, org.id, release_uuid)
    matching = [task for task in tasks if task.assignment_task_uuid in rubrics]
    if not matching:
        return []
    rows = {entry.assignment_task_id: entry for entry in (await db.exec(select(AssignmentTaskSubmission).where(
        AssignmentTaskSubmission.user_id == attempt.user_id,
        AssignmentTaskSubmission.assignment_task_id.in_({task.id for task in matching}),
    ))).all()}
    results = []
    for task in matching:
        response = rows.get(task.id)
        if response is None:
            continue
        rubric = rubrics[task.assignment_task_uuid]
        mark = await recorded_rubric_mark(db, org.id, attempt, rubric, response.assignment_task_submission_uuid)
        results.append(RubricTaskRead(
            task_uuid=rubric.task_uuid, submission_uuid=response.assignment_task_submission_uuid,
            title=task.title, criteria=rubric.criteria, scores=mark[1] if mark else None,
            feedback=response.task_submission_grade_feedback or "",
        ))
    return results
