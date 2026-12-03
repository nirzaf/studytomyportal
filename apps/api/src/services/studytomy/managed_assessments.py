"""Retained standalone assessments and their browser-safe quiz contract."""

from typing import Annotated, Any

from fastapi import HTTPException
from pydantic import Field, TypeAdapter

from src.db.studytomy.governance import StudyPolicyBody
from src.services.courses.activities.quiz_modes import RESPONSE_TYPE_SINGLE, resolve_response_type
from src.services.studytomy.errors import studytomy_http_error
from src.services.studytomy.prerequisites import ResourceUUID

_SCHEDULED_ACTIVITIES = TypeAdapter(dict[ResourceUUID, Annotated[list[ResourceUUID], Field(max_length=500)]])
_SUPPORTED_TASKS = {"NUMBER_ANSWER", "SHORT_ANSWER", "QUIZ", "FILE_SUBMISSION"}

type RetainedAssignment = tuple[dict[str, Any], dict[str, Any], list[dict[str, Any]]]


def scheduled_assignment_activities(policy: StudyPolicyBody, course_uuid: str) -> set[str]:
    schedule = policy.specified_value("release_schedule")
    if not isinstance(schedule, dict) or "ungated_assignment_activities" not in schedule:
        return set()
    entries = _SCHEDULED_ACTIVITIES.validate_python(schedule["ungated_assignment_activities"]).get(course_uuid, [])
    if len(set(entries)) != len(entries):
        raise ValueError("Assessment activities must be unique.")
    return set(entries)


def retained_assignment(snapshot: dict, activity_uuid: str) -> RetainedAssignment | None:
    if snapshot.get("schema") != "course_content_evidence_v4":
        return None
    activities = [
        row for row in snapshot.get("activities", [])
        if isinstance(row, dict) and row.get("activity_uuid") == activity_uuid
        and type(row.get("id")) is int
        and row.get("activity_sub_type") == "SUBTYPE_ASSIGNMENT_ANY" and row.get("published") is True
    ]
    if len(activities) != 1:
        return None
    activity = activities[0]
    assignments = [
        row for row in snapshot.get("assignments", [])
        if isinstance(row, dict) and row.get("activity_id") == activity["id"]
        and type(row.get("id")) is int
    ]
    if len(assignments) != 1:
        return None
    assignment = assignments[0]
    tasks = [
        row for row in snapshot.get("assignment_tasks", [])
        if isinstance(row, dict) and row.get("assignment_id") == assignment["id"]
    ]
    tasks.sort(key=lambda row: (row.get("order") is None, row.get("order") or 0, row.get("id") or 0))
    return activity, assignment, tasks


def standalone_assessment(snapshot: dict, activity_uuid: str) -> RetainedAssignment | None:
    target = retained_assignment(snapshot, activity_uuid)
    course = snapshot.get("course")
    if target is None or not isinstance(course, dict) or course.get("drip_settings") is not None:
        return None
    activity, assignment, tasks = target
    if (
        activity.get("activity_type") != "TYPE_ASSIGNMENT"
        or activity.get("lock_type") not in ("public", "authenticated")
        or assignment.get("published") is not True
        or not isinstance(assignment.get("title"), str)
        or not assignment["title"].strip()
        or not tasks
    ):
        return None
    parents = [
        row[0] for row in snapshot.get("activity_order", [])
        if isinstance(row, list) and len(row) == 3 and row[1] == activity["id"]
    ]
    if len(parents) != 1 or parents[0] != assignment.get("chapter_id"):
        return None
    if not any(
        isinstance(row, list) and len(row) == 2 and row[0] == parents[0]
        for row in snapshot.get("chapter_order", [])
    ) or not any(
        isinstance(row, dict) and row.get("id") == parents[0]
        and row.get("lock_type") in ("public", "authenticated") and row.get("drip_rule") is None
        for row in snapshot.get("chapters", [])
    ):
        return None
    for task in tasks:
        if task.get("assignment_type") not in _SUPPORTED_TASKS or task.get("reference_file"):
            return None
        if task["assignment_type"] == "QUIZ" and not managed_quiz_questions(task.get("contents")):
            return None
    return target


def validate_release_assignment_schedule(policy: StudyPolicyBody, snapshot: dict) -> None:
    invalid = studytomy_http_error(
        409, "RELEASE_ASSIGNMENT_SCHEDULE_INVALID",
        "Scheduled assessments need published assignments, accessible chapters and supported questions.",
    )
    try:
        scheduled = scheduled_assignment_activities(policy, snapshot["course"]["course_uuid"])
    except (KeyError, ValueError) as error:
        raise invalid from error
    if any(standalone_assessment(snapshot, activity_uuid) is None for activity_uuid in scheduled):
        raise invalid


def managed_quiz_questions(contents: Any, *, show_answers: bool = False) -> list[dict[str, Any]]:
    if not isinstance(contents, dict) or not isinstance(contents.get("questions"), list):
        return []
    questions = []
    question_ids: set[str] = set()
    for question in contents["questions"]:
        if not isinstance(question, dict) or not isinstance(question.get("options"), list):
            return []
        qid, prompt = question.get("questionUUID"), question.get("questionText")
        if not isinstance(qid, str) or not qid or qid in question_ids or not isinstance(prompt, str) or not prompt.strip():
            return []
        question_ids.add(qid)
        options = []
        option_ids: set[str] = set()
        correct = 0
        for option in question["options"]:
            if not isinstance(option, dict):
                return []
            oid, text, key = option.get("optionUUID"), option.get("text"), option.get("assigned_right_answer")
            if (
                not isinstance(oid, str) or not oid or oid in option_ids
                or not isinstance(text, str) or not text.strip()
                or type(key) is not bool or option.get("type", "text") != "text" or option.get("fileID")
            ):
                return []
            option_ids.add(oid)
            correct += key
            projected = {"optionUUID": oid, "text": text}
            if show_answers:
                projected["assigned_right_answer"] = key
            options.append(projected)
        mode = resolve_response_type(question)
        if len(options) < 2 or correct == 0 or (mode == RESPONSE_TYPE_SINGLE and correct != 1):
            return []
        questions.append({"questionUUID": qid, "questionText": prompt, "response_type": mode, "options": options})
    return questions


def validate_managed_quiz_submission(contents: Any, payload: dict[str, Any]) -> dict[str, Any]:
    bad_answer = HTTPException(422, "Choose valid options for every question before saving.")
    questions = managed_quiz_questions(contents)
    submissions = payload.get("submissions")
    if not questions or set(payload) != {"submissions"} or not isinstance(submissions, list):
        raise bad_answer
    choices = {question["questionUUID"]: {option["optionUUID"] for option in question["options"]} for question in questions}
    if len(submissions) > sum(map(len, choices.values())):
        raise bad_answer
    seen: set[tuple[str, str]] = set()
    selected: dict[str, set[str]] = {qid: set() for qid in choices}
    for response in submissions:
        if not isinstance(response, dict) or set(response) != {"questionUUID", "optionUUID", "answer"}:
            raise bad_answer
        qid, oid, answer = response["questionUUID"], response["optionUUID"], response["answer"]
        if (
            not isinstance(qid, str) or not isinstance(oid, str) or oid not in choices.get(qid, ())
            or type(answer) is not bool or (qid, oid) in seen
        ):
            raise bad_answer
        seen.add((qid, oid))
        if answer:
            selected[qid].add(oid)
    if any(
        not selected[question["questionUUID"]]
        or (question["response_type"] == RESPONSE_TYPE_SINGLE and len(selected[question["questionUUID"]]) != 1)
        for question in questions
    ):
        raise bad_answer
    return {"submissions": [
        {"questionUUID": question["questionUUID"], "optionUUID": option["optionUUID"], "answer": True}
        for question in questions for option in question["options"]
        if option["optionUUID"] in selected[question["questionUUID"]]
    ]}
