"""Policy-bound exam blueprints, reviewed bank entries and assembly evidence."""

from math import isfinite
from typing import Annotated, Any, Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, TypeAdapter, model_validator

from src.db.studytomy.governance import StudyPolicyBody
from src.services.courses.activities.quiz_modes import resolve_grading_mode
from src.services.studytomy.adaptive_curriculum import Code, Label, Reference
from src.services.studytomy.idempotency import canonical_request_hash
from src.services.studytomy.managed_assessments import managed_quiz_questions
from src.services.studytomy.prerequisites import ResourceUUID

EXAM_ACTIVITY_METADATA = "studytomy_exam_paper"
EXAM_ASSEMBLED_ACTION = "studytomy.exam.paper_assembled"
Digest = Annotated[str, Field(pattern=r"^[0-9a-f]{64}$")]
ExamKind = Literal["QUIZ", "NUMBER_ANSWER", "SHORT_ANSWER"]
Difficulty = Annotated[int, Field(strict=True, ge=1, le=5)]
Marks = Annotated[int, Field(strict=True, ge=1, le=1000)]
ExamDuration = Annotated[int, Field(strict=True, ge=1, le=480)]


class ExamSlot(BaseModel):
    model_config = ConfigDict(extra="forbid")

    concept_uuid: ResourceUUID
    kind: ExamKind
    difficulty: Difficulty
    count: Annotated[int, Field(strict=True, ge=1, le=100)]
    marks: Marks


class ExamSection(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: Label
    slots: Annotated[list[ExamSlot], Field(min_length=1, max_length=20)]


class ExamBlueprint(BaseModel):
    model_config = ConfigDict(extra="forbid")

    key: Code
    title: Label
    curriculum_uuid: ResourceUUID
    sections: Annotated[list[ExamSection], Field(min_length=1, max_length=12)]
    due_at: AwareDatetime
    duration_minutes: ExamDuration | None = Field(default=None, exclude_if=lambda value: value is None)
    pass_percentage: Annotated[float, Field(strict=True, ge=0, le=100)]
    max_attempts: Annotated[int, Field(strict=True, ge=1, le=20)]
    show_correct_answers: Annotated[bool, Field(strict=True)]

    @model_validator(mode="after")
    def validate_paper(self):
        if sum(slot.count for section in self.sections for slot in section.slots) > 100:
            raise ValueError("An exam paper can contain at most 100 questions.")
        if self.max_attempts > 1 and self.show_correct_answers:
            raise ValueError("Retakable exam papers must keep keys private.")
        return self


class ExamBankApproval(BaseModel):
    model_config = ConfigDict(extra="forbid")

    task_uuid: ResourceUUID
    digest: Digest
    curriculum_uuid: ResourceUUID
    concept_uuid: ResourceUUID
    difficulty: Difficulty
    rights_reference: Reference
    evidence_reference: Reference


class ExamPaperItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    section: Annotated[int, Field(ge=0, le=11)]
    task_uuid: ResourceUUID
    source: ExamBankApproval


class ExamPaperSeal(BaseModel):
    model_config = ConfigDict(extra="forbid")

    version: Literal[1]
    blueprint_key: Code
    blueprint_digest: Digest
    curriculum_uuid: ResourceUUID
    curriculum_digest: Digest
    assignment_uuid: ResourceUUID
    assignment_digest: Digest
    duration_minutes: ExamDuration | None = Field(default=None, exclude_if=lambda value: value is None)
    items: Annotated[list[ExamPaperItem], Field(min_length=1, max_length=100)]


_BLUEPRINTS = TypeAdapter(Annotated[list[ExamBlueprint], Field(max_length=50)])
_BANK = TypeAdapter(Annotated[list[ExamBankApproval], Field(max_length=1000)])
_TASK_CONTENT = ("prompt", "question", "instructions", "unit", "units", "explanation")
_ASSIGNMENT_SETTINGS = (
    "assignment_uuid", "activity_id", "course_id", "chapter_id", "title", "description",
    "due_date", "grading_type", "auto_grading", "anti_copy_paste", "show_correct_answers",
    "allow_retries", "max_retries", "pass_threshold_percentage", "ungraded",
    "solution", "solution_file", "solution_reveal",
)
_TASK_SETTINGS = ("assignment_task_uuid", "order", "title", "description", "hint",
                  "reference_file", "assignment_type", "max_grade_value", "contents")


def _course_entries(area: object, field: str, course_uuid: str) -> list:
    if not isinstance(area, dict) or field not in area:
        return []
    courses = area[field]
    if not isinstance(courses, dict):
        raise ValueError("Exam policy requires entries by course.")
    return courses.get(course_uuid, [])


def exam_blueprints(body: StudyPolicyBody, course_uuid: str) -> dict[str, ExamBlueprint]:
    entries = _BLUEPRINTS.validate_python(_course_entries(
        body.specified_value("marking_method"), "exam_blueprints_by_course", course_uuid,
    ))
    by_key = {entry.key: entry for entry in entries}
    if len(by_key) != len(entries):
        raise ValueError("Exam blueprint keys must be unique.")
    return by_key


def exam_bank_approvals(body: StudyPolicyBody, course_uuid: str) -> dict[str, ExamBankApproval]:
    entries = _BANK.validate_python(_course_entries(
        body.specified_value("review_approvals"), "exam_questions_by_course", course_uuid,
    ))
    if len({entry.task_uuid for entry in entries}) != len(entries):
        raise ValueError("Exam bank task approvals must be unique.")
    rights = body.specified_value("content_rights")
    allowed = rights.get("exam_question_rights") if isinstance(rights, dict) else None
    return {entry.task_uuid: entry for entry in entries
            if isinstance(allowed, list) and entry.rights_reference in allowed}


def exam_source_digest(task: dict) -> str:
    # Marks and order belong to the destination blueprint.
    return canonical_request_hash({key: task.get(key) for key in (
        "assignment_task_uuid", "assignment_id", "activity_id", "org_id", "course_id",
        "title", "description", "reference_file", "assignment_type", "contents",
    )})


def exam_assignment_digest(assignment: dict, tasks: list[dict]) -> str:
    return canonical_request_hash({
        "assignment": {key: assignment.get(key) for key in _ASSIGNMENT_SETTINGS},
        "tasks": sorted(
            ({key: task.get(key) for key in _TASK_SETTINGS} for task in tasks),
            key=lambda row: row["assignment_task_uuid"],
        ),
    })


def _finite_number(value: object) -> float | None:
    if type(value) not in (str, int, float):
        return None
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return None
    return number if isfinite(number) else None


def exam_question_contents(task: dict) -> dict[str, Any] | None:
    """Copy only the native question and marking fields used in a managed paper."""
    raw = task.get("contents")
    if task.get("reference_file") or not isinstance(raw, dict):
        return None
    kind = task.get("assignment_type")
    safe = {key: raw[key] for key in _TASK_CONTENT if isinstance(raw.get(key), str)}
    if kind == "QUIZ":
        questions = managed_quiz_questions(raw, show_answers=True)
        if len(questions) != 1:
            return None
        return {**safe, "questions": questions, "grading_mode": resolve_grading_mode(raw)}
    if kind == "NUMBER_ANSWER":
        value = _finite_number(raw.get("correct_value"))
        tolerance = _finite_number(raw.get("tolerance", 0))
        if value is None or tolerance is None or tolerance < 0:
            return None
        return {**safe, "correct_value": value, "tolerance": tolerance}
    if kind == "SHORT_ANSWER":
        keys = raw.get("correct_answers")
        mode = raw.get("match_mode") or "case_insensitive"
        if (
            not isinstance(keys, list) or not keys or any(not isinstance(key, str) or not key.strip() for key in keys)
            or mode not in ("exact", "case_insensitive")
        ):
            return None
        return {**safe, "correct_answers": keys, "match_mode": mode}
    return None
