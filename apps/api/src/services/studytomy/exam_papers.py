"""Assemble reviewed curriculum questions into an unpublished native assignment."""

from collections import defaultdict
from collections.abc import AsyncIterator
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Literal
from uuid import uuid4

from fastapi import HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.activities import Activity
from src.db.courses.assignments import Assignment, AssignmentTask, GradingTypeEnum, SolutionRevealEnum
from src.db.courses.courses import Course
from src.db.organizations import Organization
from src.db.studytomy.adaptive import StudyConcept, StudyCurriculumRevision
from src.db.studytomy.education import StudyCourseRelease
from src.db.studytomy.governance import StudyBusinessEvent, StudyPolicyBody, StudyPolicyKey, StudyPolicyVersion
from src.db.users import PublicUser
from src.services.studytomy.adaptive_access import authorize_adaptive_course_editor
from src.services.studytomy.adaptive_curriculum import Code
from src.services.studytomy.adaptive_curriculum_review import CurriculumPublish, _require_exact_policy_approval
from src.services.studytomy.business_events import append_business_event
from src.services.studytomy.errors import studytomy_http_error
from src.services.studytomy.exam_paper_contract import (
    EXAM_ACTIVITY_METADATA,
    EXAM_ASSEMBLED_ACTION,
    Digest,
    ExamBankApproval,
    ExamBlueprint,
    ExamDuration,
    ExamKind,
    ExamPaperItem,
    ExamPaperSeal,
    exam_assignment_digest,
    exam_bank_approvals,
    exam_blueprints,
    exam_question_contents,
    exam_source_digest,
)
from src.services.studytomy.idempotency import canonical_request_hash, claim_idempotency, complete_idempotency
from src.services.studytomy.learners import _current_policies
from src.services.studytomy.managed_assessments import scheduled_assignment_activities, standalone_assessment
from src.services.studytomy.policies import lock_organization
from src.services.studytomy.prerequisites import ResourceUUID

_POLICIES = (StudyPolicyKey.D_02, StudyPolicyKey.D_08, StudyPolicyKey.D_16)
_BUILD_OPERATION = "studytomy.exam.assemble"


class ExamDraftSelection(BaseModel):
    model_config = ConfigDict(extra="forbid")

    assignment_uuid: ResourceUUID
    blueprint_key: Code


class AssembleExamPaper(ExamDraftSelection):
    expected_digest: Digest


class NativeExamReference(BaseModel):
    assignment_uuid: str
    title: str


class ExamBankCandidate(BaseModel):
    task_uuid: str
    assignment_title: str
    title: str
    kind: ExamKind
    digest: Digest


class ExamBuilderOptions(BaseModel):
    blueprints: list[ExamBlueprint]
    drafts: list[NativeExamReference]
    bank_items: list[ExamBankCandidate]


class ExamQuestionView(BaseModel):
    title: str
    prompt: str
    concept: str
    kind: ExamKind
    marks: int
    choices: list[str] = Field(default_factory=list)
    key: list[str]
    response_type: Literal["single", "multiple"] | None = Field(default=None, exclude_if=lambda value: value is None)
    unit: str | None = Field(default=None, exclude_if=lambda value: value is None)
    tolerance: float | None = Field(default=None, exclude_if=lambda value: value is None)


class ExamSectionView(BaseModel):
    title: str
    questions: list[ExamQuestionView] = Field(default_factory=list)


class ExamPaperPreview(BaseModel):
    title: str
    curriculum_uuid: str
    due_at: datetime
    duration_minutes: ExamDuration | None = Field(default=None, exclude_if=lambda value: value is None)
    total_marks: int
    sections: list[ExamSectionView]
    digest: Digest


class ExamPaperReceipt(BaseModel):
    assignment_uuid: str
    activity_uuid: str
    title: str
    status: Literal["draft"] = "draft"
    total_marks: int
    question_count: int


@dataclass(frozen=True)
class _PlannedQuestion:
    source: ExamBankApproval
    task: AssignmentTask
    contents: dict
    section: int
    marks: int


@dataclass(frozen=True)
class _PaperPlan:
    assignment: Assignment
    activity: Activity
    blueprint: ExamBlueprint
    curriculum: StudyCurriculumRevision
    policy_ids: list[int]
    questions: list[_PlannedQuestion]
    preview: ExamPaperPreview


def _review_required() -> HTTPException:
    return studytomy_http_error(
        409, "EXAM_PAPER_REVIEW_REQUIRED",
        "The paper, its approved blueprint or a source question changed. Open the paper builder to review the affected draft.",
    )


async def _managed_author(request: Request, db: AsyncSession, org: Organization, actor: PublicUser, course_uuid: str) -> Course:
    course = await authorize_adaptive_course_editor(request, db, org, actor, course_uuid)
    if not course.studytomy_managed or course.public or course.published or course.open_to_contributors:
        raise HTTPException(404, "Exam paper workspace not found.")
    return course


def _private_assignments(course: Course):
    return (
        select(Assignment, Activity)
        .join(Activity, Activity.id == Assignment.activity_id)
        .where(
            Assignment.org_id == course.org_id, Assignment.course_id == course.id,
            Assignment.published.is_(False),
            Activity.org_id == course.org_id, Activity.course_id == course.id, Activity.published.is_(False),
            Activity.activity_sub_type == "SUBTYPE_ASSIGNMENT_ANY",
        )
    )


def _has_paper_seal(metadata: dict | None) -> bool:
    return EXAM_ACTIVITY_METADATA in (metadata or {})


async def _released_bank_assignments(
    db: AsyncSession, org_id: int, course_uuid: str, assignment_ids: set[int],
) -> set[int]:
    """An assignment released to a learner cannot be put back in the private bank."""
    if not assignment_ids:
        return set()
    releases = await db.stream(select(StudyCourseRelease.snapshot).where(
        StudyCourseRelease.org_id == org_id, StudyCourseRelease.course_uuid == course_uuid,
    ).execution_options(yield_per=8))
    exposed: set[int] = set()
    try:
        async for snapshot in releases.scalars():
            published_activities = {
                row["id"] for row in snapshot.get("activities", []) if row.get("published")
            }
            exposed.update(
                row["id"] for row in snapshot.get("assignments", [])
                if row["id"] in assignment_ids
                and (row.get("published") or row["activity_id"] in published_activities)
            )
            if exposed == assignment_ids:
                break
    finally:
        await releases.close()
    return exposed


async def _bank_tasks(db: AsyncSession, course: Course, approvals: dict[str, ExamBankApproval] | None = None):
    private_assignments = _private_assignments(course).with_only_columns(Assignment.id)
    query = (
        select(AssignmentTask, Assignment.title, Activity.extra_metadata)
        .join(Assignment, Assignment.id == AssignmentTask.assignment_id)
        .join(Activity, Activity.id == Assignment.activity_id)
        .where(AssignmentTask.org_id == course.org_id, AssignmentTask.course_id == course.id,
               AssignmentTask.activity_id == Assignment.activity_id, Assignment.id.in_(private_assignments))
        .order_by(AssignmentTask.assignment_task_uuid)
        .execution_options(populate_existing=True)
    )
    query = query.limit(500) if approvals is None else query.where(AssignmentTask.assignment_task_uuid.in_(approvals))
    rows = [(task, title) for task, title, metadata in (await db.exec(query)).all()
            if not _has_paper_seal(metadata)]
    exposed = await _released_bank_assignments(db, course.org_id, course.course_uuid,
                                               {task.assignment_id for task, _ in rows})
    return [(task, title) for task, title in rows if task.assignment_id not in exposed]


async def reviewed_exam_questions(
    db: AsyncSession, course: Course, curriculum_uuid: str, approvals: dict[str, ExamBankApproval],
) -> AsyncIterator[tuple[AssignmentTask, dict, ExamBankApproval]]:
    for task, _ in await _bank_tasks(db, course, approvals):
        approval = approvals[task.assignment_task_uuid]
        snapshot = task.model_dump(mode="json")
        if approval.curriculum_uuid != curriculum_uuid or exam_source_digest(snapshot) != approval.digest:
            continue
        contents = exam_question_contents(snapshot)
        if contents is not None:
            yield task, contents, approval


async def exam_builder_options(request: Request, db: AsyncSession, org: Organization, actor: PublicUser,
                               course_uuid: str) -> ExamBuilderOptions:
    course = await _managed_author(request, db, org, actor, course_uuid)
    drafts = (await db.exec(_private_assignments(course).where(
        ~select(AssignmentTask.id).where(AssignmentTask.assignment_id == Assignment.id).exists(),
    ).order_by(Assignment.title, Assignment.id).limit(200))).all()
    blueprints: list[ExamBlueprint] = []
    try:
        (assessment,) = await _current_policies(db, org, (StudyPolicyKey.D_08,), datetime.now(UTC))
        blueprints = list(exam_blueprints(StudyPolicyBody.model_validate(assessment.body), course_uuid).values())
    except HTTPException as error:
        if error.status_code != 409:
            raise
    except ValueError as error:
        raise _review_required() from error
    candidates = []
    for task, assignment_title in await _bank_tasks(db, course):
        snapshot = task.model_dump(mode="json")
        if exam_question_contents(snapshot) is None:
            continue
        candidates.append(ExamBankCandidate(task_uuid=task.assignment_task_uuid, title=task.title,
                                          assignment_title=assignment_title, kind=snapshot["assignment_type"],
                                          digest=exam_source_digest(snapshot)))
    return ExamBuilderOptions(
        blueprints=blueprints,
        drafts=[NativeExamReference(assignment_uuid=row.assignment_uuid, title=row.title) for row, activity in drafts
                if not _has_paper_seal(activity.extra_metadata)],
        bank_items=candidates,
    )


def _verify_curriculum_rights(policies: list[StudyPolicyVersion], curriculum: StudyCurriculumRevision) -> None:
    body = StudyPolicyBody.model_validate(next(policy.body for policy in policies
                                               if policy.policy_key == StudyPolicyKey.D_16.value))
    approvals = body.specified_value("review_approvals")
    references = approvals.get("adaptive_curriculum_reviews") if isinstance(approvals, dict) else None
    for entry in references if isinstance(references, list) else []:
        if not isinstance(entry, dict) or entry.get("revision_uuid") != curriculum.uuid:
            continue
        try:
            selection = CurriculumPublish(expected_version=curriculum.version, expected_digest=curriculum.content_digest,
                                          review_evidence=entry.get("evidence_reference"))
            _require_exact_policy_approval(policies, curriculum, selection)
            return
        except (ValidationError, HTTPException):
            continue
    raise _review_required()


def _question_view(task: dict, contents: dict, concept: str, marks: int) -> ExamQuestionView:
    from src.services.courses.activities.quiz_modes import resolve_response_type

    quiz = contents.get("questions")
    if quiz:
        prompt = quiz[0]["questionText"]
        choices = [option["text"] for option in quiz[0]["options"]]
        key = [option["text"] for option in quiz[0]["options"] if option["assigned_right_answer"]]
    else:
        prompt = contents.get("prompt") or contents.get("question") or task["description"] or task["title"]
        choices = []
        key = contents.get("correct_answers") or [
            f"{contents['correct_value']:g}" + (f" {contents['unit']}" if contents.get("unit") else ""),
        ]
    return ExamQuestionView(
        title=task["title"], prompt=prompt, concept=concept, kind=task["assignment_type"],
        choices=choices, key=key, marks=marks,
        response_type=resolve_response_type(quiz[0]) if quiz else None,
        unit=contents.get("unit"), tolerance=contents.get("tolerance") if task["assignment_type"] == "NUMBER_ANSWER" else None,
    )


async def _plan_paper(db: AsyncSession, org: Organization, course: Course, selection: ExamDraftSelection,
                      *, lock: bool = False) -> _PaperPlan:
    draft = _private_assignments(course).where(Assignment.assignment_uuid == selection.assignment_uuid)
    if lock:
        draft = draft.with_for_update(of=(Assignment, Activity)).execution_options(populate_existing=True)
    resolved = (await db.exec(draft)).one_or_none()
    if resolved is None:
        raise HTTPException(404, "Private assignment draft not found.")
    assignment, activity = resolved
    if (_has_paper_seal(activity.extra_metadata) or await db.scalar(
        select(AssignmentTask.id).where(AssignmentTask.assignment_id == assignment.id).limit(1),
    )):
        raise studytomy_http_error(409, "EXAM_DRAFT_NOT_EMPTY", "Choose an empty unpublished assignment.")

    now = datetime.now(UTC)
    policies = await _current_policies(db, org, _POLICIES, now)
    _, assessment, rights = policies
    try:
        blueprint = exam_blueprints(StudyPolicyBody.model_validate(assessment.body), course.course_uuid).get(selection.blueprint_key)
        bank = exam_bank_approvals(StudyPolicyBody.model_validate(rights.body), course.course_uuid)
    except ValueError as error:
        raise _review_required() from error
    if blueprint is None or blueprint.due_at <= now:
        raise studytomy_http_error(409, "EXAM_BLUEPRINT_UNAVAILABLE", "Choose a current approved blueprint with a future deadline.")
    curriculum = (await db.exec(select(StudyCurriculumRevision).where(
        StudyCurriculumRevision.org_id == org.id, StudyCurriculumRevision.owner_course_uuid == course.course_uuid,
        StudyCurriculumRevision.uuid == blueprint.curriculum_uuid, StudyCurriculumRevision.status == "published",
    ))).one_or_none()
    if curriculum is None or not curriculum.content_digest:
        raise _review_required()
    _verify_curriculum_rights(policies, curriculum)
    required = {slot.concept_uuid for section in blueprint.sections for slot in section.slots}
    concepts = dict((await db.exec(select(StudyConcept.uuid, StudyConcept.title).where(
        StudyConcept.org_id == org.id, StudyConcept.curriculum_revision_id == curriculum.id,
        StudyConcept.uuid.in_(required), StudyConcept.archived.is_(False),
    ))).all())
    if concepts.keys() != required:
        raise _review_required()

    pools = defaultdict(list)
    async for task, contents, approval in reviewed_exam_questions(db, course, curriculum.uuid, bank):
        if task.assignment_id == assignment.id or approval.concept_uuid not in concepts:
            continue
        pools[(approval.concept_uuid, task.assignment_type, approval.difficulty)].append((task, contents, approval))

    sections = []
    questions: list[_PlannedQuestion] = []
    prompts: set[str] = set()
    for index, section in enumerate(blueprint.sections):
        preview = ExamSectionView(title=section.title)
        for slot in section.slots:
            pool = pools[(slot.concept_uuid, slot.kind, slot.difficulty)]
            added = 0
            while pool and added < slot.count:
                task, contents, approval = pool.pop(0)
                view = _question_view(task.model_dump(mode="json"), contents, concepts[slot.concept_uuid], slot.marks)
                prompt = " ".join(view.prompt.casefold().split())
                if prompt in prompts:
                    continue
                prompts.add(prompt)
                questions.append(_PlannedQuestion(approval, task, contents, index, slot.marks))
                preview.questions.append(view)
                added += 1
            if added < slot.count:
                raise studytomy_http_error(
                    409, "EXAM_BANK_COVERAGE_INCOMPLETE",
                    f"Section {section.title} needs more reviewed questions for {concepts[slot.concept_uuid]}.",
                )
        sections.append(preview)
    policy_ids = [policy.id for policy in policies]
    digest = canonical_request_hash({
        "assignment_uuid": assignment.assignment_uuid, "activity_uuid": activity.activity_uuid,
        "blueprint": blueprint.model_dump(mode="json"), "curriculum_digest": curriculum.content_digest,
        "policies": policy_ids,
        "sources": [question.source.model_dump(mode="json") for question in questions],
    })
    return _PaperPlan(assignment, activity, blueprint, curriculum, policy_ids, questions, ExamPaperPreview(
        title=blueprint.title, curriculum_uuid=curriculum.uuid, due_at=blueprint.due_at,
        duration_minutes=blueprint.duration_minutes,
        total_marks=sum(question.marks for question in questions), sections=sections, digest=digest,
    ))


async def preview_exam_paper(request: Request, db: AsyncSession, org: Organization, actor: PublicUser,
                             course_uuid: str, selection: ExamDraftSelection) -> ExamPaperPreview:
    course = await _managed_author(request, db, org, actor, course_uuid)
    return (await _plan_paper(db, org, course, selection)).preview


async def assemble_exam_paper(request: Request, db: AsyncSession, org: Organization, actor: PublicUser,
                              course_uuid: str, command: AssembleExamPaper, idempotency_key: str) -> ExamPaperReceipt:
    await lock_organization(db, org.id)
    course = await _managed_author(request, db, org, actor, course_uuid)
    replay = await claim_idempotency(
        db, org_id=org.id, actor_user_id=actor.id, operation=_BUILD_OPERATION, idempotency_key=idempotency_key,
        request_payload={"course_uuid": course_uuid, **command.model_dump(mode="json")},
    )
    if replay is not None:
        return ExamPaperReceipt.model_validate(replay.response_projection)
    plan = await _plan_paper(db, org, course, command, lock=True)
    if plan.preview.digest != command.expected_digest:
        raise _review_required()
    assignment, activity, blueprint = plan.assignment, plan.activity, plan.blueprint
    now = datetime.now(UTC).isoformat()
    assignment.title = blueprint.title
    assignment.due_date = blueprint.due_at.astimezone(UTC).isoformat()
    assignment.grading_type = GradingTypeEnum.NUMERIC
    assignment.auto_grading = True
    assignment.ungraded = False
    assignment.pass_threshold_percentage = blueprint.pass_percentage
    assignment.allow_retries = blueprint.max_attempts > 1
    assignment.max_retries = blueprint.max_attempts
    assignment.show_correct_answers = blueprint.show_correct_answers
    assignment.solution = assignment.solution_file = None
    assignment.solution_reveal = SolutionRevealEnum.NEVER
    assignment.update_date = now
    tasks = []
    items = []
    for order, question in enumerate(plan.questions):
        task = AssignmentTask(
            assignment_task_uuid=f"assignmenttask_{uuid4()}", org_id=org.id, course_id=course.id,
            chapter_id=assignment.chapter_id, activity_id=assignment.activity_id, assignment_id=assignment.id,
            title=question.task.title, description=question.task.description, hint="", contents=question.contents,
            assignment_type=question.task.assignment_type, max_grade_value=question.marks, order=order,
            creation_date=now, update_date=now,
        )
        tasks.append(task)
        items.append(ExamPaperItem(section=question.section, task_uuid=task.assignment_task_uuid, source=question.source))
    seal = ExamPaperSeal(
        version=1, blueprint_key=blueprint.key, blueprint_digest=canonical_request_hash(blueprint),
        curriculum_uuid=plan.curriculum.uuid, curriculum_digest=plan.curriculum.content_digest,
        assignment_uuid=assignment.assignment_uuid, items=items,
        assignment_digest=exam_assignment_digest(assignment.model_dump(mode="json"), [task.model_dump(mode="json") for task in tasks]),
        duration_minutes=blueprint.duration_minutes,
    )
    activity.extra_metadata = {**(activity.extra_metadata or {}), EXAM_ACTIVITY_METADATA: seal.model_dump(mode="json")}
    activity.update_date = now
    db.add_all([assignment, activity, *tasks])
    await append_business_event(
        db, org_id=org.id, actor_user_id=actor.id, action=EXAM_ASSEMBLED_ACTION,
        reason_code="EXAM_PAPER_ASSEMBLED", resource_kind="assignment", resource_uuid=assignment.assignment_uuid,
        after_state={"evidence_sha256": canonical_request_hash(seal), "maximum_points": plan.preview.total_marks},
        policy_refs=plan.policy_ids, dedupe_key=f"studytomy:exam-paper:{org.id}:{assignment.assignment_uuid}",
    )
    receipt = ExamPaperReceipt(
        assignment_uuid=assignment.assignment_uuid, activity_uuid=activity.activity_uuid,
        title=assignment.title, total_marks=plan.preview.total_marks, question_count=len(tasks),
    )
    await complete_idempotency(
        db, org_id=org.id, actor_user_id=actor.id, operation=_BUILD_OPERATION, idempotency_key=idempotency_key,
        resource_kind="assignment", resource_uuid=assignment.assignment_uuid, response_status=201,
        response_projection=receipt.model_dump(mode="json"),
    )
    await db.commit()
    return receipt


async def review_exam_papers(
    db: AsyncSession, org: Organization, snapshot: dict, *, reviewer_user_id: int | None = None,
) -> list[ExamPaperPreview]:
    """Verify the exact published paper and current approvals at review and release."""
    activities = {row["id"]: row for row in snapshot.get("activities", []) if "id" in row}
    assignments = {
        row["assignment_uuid"]: row for row in snapshot.get("assignments", [])
        if "assignment_uuid" in row and "activity_id" in row
        and (row.get("published") or activities.get(row["activity_id"], {}).get("published"))
    }
    marks = {
        row["id"]: row["extra_metadata"][EXAM_ACTIVITY_METADATA]
        for row in activities.values() if row.get("published") and _has_paper_seal(row.get("extra_metadata"))
    }
    events = {}
    if assignments:
        events = {event.resource_uuid: event for event in (await db.exec(select(StudyBusinessEvent).where(
            StudyBusinessEvent.org_id == org.id, StudyBusinessEvent.action == EXAM_ASSEMBLED_ACTION,
            StudyBusinessEvent.resource_kind == "assignment", StudyBusinessEvent.resource_uuid.in_(assignments),
        ))).all()}
    if not marks and not events:
        return []
    if set(marks) != {assignments[uuid]["activity_id"] for uuid in events}:
        raise _review_required()
    if reviewer_user_id is not None and any(event.actor_user_id == reviewer_user_id for event in events.values()):
        raise studytomy_http_error(403, "INDEPENDENT_REVIEW_REQUIRED", "An independent educator must approve the exam paper.")

    course_uuid = snapshot["course"]["course_uuid"]
    now = datetime.now(UTC)
    policies = await _current_policies(db, org, (*_POLICIES, StudyPolicyKey.D_09), now)
    try:
        _, assessment, rights, progression = (StudyPolicyBody.model_validate(policy.body) for policy in policies)
        blueprints = exam_blueprints(assessment, course_uuid)
        bank = exam_bank_approvals(rights, course_uuid)
        scheduled = scheduled_assignment_activities(progression, course_uuid)
        seals = {uuid: ExamPaperSeal.model_validate(marks[assignments[uuid]["activity_id"]]) for uuid in events}
    except (ValueError, KeyError) as error:
        raise _review_required() from error

    binding = snapshot.get("curriculum_binding")
    if not isinstance(binding, dict):
        raise _review_required()
    curriculum = (await db.exec(select(StudyCurriculumRevision).where(
        StudyCurriculumRevision.org_id == org.id, StudyCurriculumRevision.owner_course_uuid == course_uuid,
        StudyCurriculumRevision.uuid == binding.get("curriculum_revision_uuid"), StudyCurriculumRevision.status == "published",
    ))).one_or_none()
    if curriculum is None or curriculum.content_digest != binding.get("content_digest"):
        raise _review_required()
    _verify_curriculum_rights(policies, curriculum)
    concepts = dict((await db.exec(select(StudyConcept.uuid, StudyConcept.title).where(
        StudyConcept.org_id == org.id, StudyConcept.curriculum_revision_id == curriculum.id,
        StudyConcept.uuid.in_({item.source.concept_uuid for seal in seals.values() for item in seal.items}),
        StudyConcept.archived.is_(False),
    ))).all())
    tasks = {row["assignment_task_uuid"]: row for row in snapshot.get("assignment_tasks", [])}
    by_assignment = {row["id"]: row for row in snapshot.get("assignments", [])}
    source_uuids = {item.source.task_uuid for seal in seals.values() for item in seal.items}
    exposed = await _released_bank_assignments(db, org.id, course_uuid,
                                               {tasks[uuid]["assignment_id"] for uuid in source_uuids & tasks.keys()})
    previews = []
    for uuid in sorted(seals):
        seal = seals[uuid]
        assignment = assignments[uuid]
        activity = activities[assignment["activity_id"]]
        blueprint = blueprints.get(seal.blueprint_key)
        target = standalone_assessment(snapshot, activity["activity_uuid"])
        if (
            seal.assignment_uuid != uuid or (events[uuid].after_state or {}).get("evidence_sha256") != canonical_request_hash(seal)
            or seal.curriculum_uuid != curriculum.uuid or seal.curriculum_digest != curriculum.content_digest
            or blueprint is None or seal.blueprint_digest != canonical_request_hash(blueprint)
            or seal.duration_minutes != blueprint.duration_minutes
            or activity["activity_uuid"] not in scheduled or target is None
            or exam_assignment_digest(assignment, target[2]) != seal.assignment_digest
        ):
            raise _review_required()
        sections = [ExamSectionView(title=section.title) for section in blueprint.sections]
        for item in seal.items:
            source = tasks.get(item.source.task_uuid)
            source_assignment = by_assignment.get(source["assignment_id"]) if source else None
            source_activity = activities.get(source_assignment["activity_id"]) if source_assignment else None
            question = tasks.get(item.task_uuid)
            if (
                source is None or source_assignment is None or source_activity is None
                or source_assignment.get("published") is not False or source_activity.get("published") is not False
                or source_assignment["id"] in exposed or _has_paper_seal(source_activity.get("extra_metadata"))
                or item.source != bank.get(item.source.task_uuid) or exam_source_digest(source) != item.source.digest
                or item.source.concept_uuid not in concepts or question is None or item.section >= len(sections)
            ):
                raise _review_required()
            sections[item.section].questions.append(_question_view(
                question, question["contents"], concepts[item.source.concept_uuid], question["max_grade_value"],
            ))
        previews.append(ExamPaperPreview(
            title=blueprint.title, curriculum_uuid=curriculum.uuid, due_at=blueprint.due_at,
            duration_minutes=blueprint.duration_minutes,
            sections=sections, digest=seal.assignment_digest,
            total_marks=sum(row["max_grade_value"] for row in target[2]),
        ))
    return previews
