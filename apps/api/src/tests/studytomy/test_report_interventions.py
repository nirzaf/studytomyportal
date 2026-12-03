from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock
from uuid import uuid4

import pytest
from fastapi import HTTPException

from src.db.studytomy.governance import StudyBusinessEvent
from src.services.studytomy import access_policy, adaptive_reports
from src.services.studytomy.adaptive_reports import (
    _STUDY_ACTION_ACKNOWLEDGED,
    _acknowledged_study_actions,
    ConceptObservation,
    ReportDraftRead,
    ReportNextStep,
    ReportSummary,
    _intervention_suggestions,
    _study_action_completion_key,
)


def _concept(title, **evidence):
    return ConceptObservation(concept_uuid=f"concept_{uuid4()}", title=title, **evidence)


def test_interventions_use_period_evidence_and_preserve_saved_actions():
    empty = _concept("No recorded activity")
    correct = _concept("Independent success", independent_correct=2, missing_independent_evidence=False)
    pending = _concept("Assessment running", supported_practice=2, pending=1)
    practice = _concept("Supported practice", supported_practice=2)
    unverified = _concept("Unverified responses", unknown=1)
    incorrect = _concept("Mixed evidence", independent_correct=1, independent_incorrect=1, missing_independent_evidence=False)
    saved = _concept("Already addressed", independent_incorrect=4, missing_independent_evidence=False)
    draft = ReportDraftRead.model_construct(
        status="draft",
        summary=ReportSummary(
            native_completions=0,
            concepts=[empty, correct, pending, practice, unverified, incorrect, saved],
        ),
        next_steps=[ReportNextStep(concept_uuid=saved.concept_uuid, action="An existing educator action.")],
    )
    suggestions = _intervention_suggestions(draft)
    assert [(item.concept_uuid, item.reason) for item in suggestions] == [
        (incorrect.concept_uuid, "independent_error"),
        (practice.concept_uuid, "independence_unverified"),
        (unverified.concept_uuid, "independence_unverified"),
    ]
    assert _intervention_suggestions(draft.model_copy(update={"status": "approved"})) == []


def test_interventions_fit_the_remaining_report_capacity():
    suggestions = [_concept(str(index), independent_incorrect=index + 1) for index in range(5)]
    saved = [_concept(f"Saved {index}") for index in range(4)]
    draft = ReportDraftRead.model_construct(
        status="draft",
        summary=ReportSummary(native_completions=0, concepts=suggestions + saved),
        next_steps=[ReportNextStep(concept_uuid=item.concept_uuid, action="Review the concept.") for item in saved],
    )
    assert [item.concept_uuid for item in _intervention_suggestions(draft)] == [suggestions[-1].concept_uuid]


async def test_action_progress_reads_only_the_exact_report_and_learner(db, org, regular_user, admin_user):
    report = SimpleNamespace(org_id=org.id, id=1)
    older = SimpleNamespace(org_id=org.id, id=2)
    done, old_action, other_actor, unrelated_event = [f"concept_{uuid4()}" for _ in range(4)]
    db.add_all([
        StudyBusinessEvent(
            org_id=org.id, actor_user_id=user, action=action,
            resource_uuid=f"report_{uuid4()}", dedupe_key=_study_action_completion_key(row, concept),
        )
        for row, concept, user, action in (
            (report, done, regular_user.id, _STUDY_ACTION_ACKNOWLEDGED),
            (older, old_action, regular_user.id, _STUDY_ACTION_ACKNOWLEDGED),
            (report, other_actor, admin_user.id, _STUDY_ACTION_ACKNOWLEDGED),
            (report, unrelated_event, regular_user.id, "studytomy.course.completion_recorded"),
        )
    ])
    await db.flush()
    assert await _acknowledged_study_actions(
        db, report, regular_user.id, [done, old_action, other_actor, unrelated_event],
    ) == {done}


@pytest.mark.parametrize("source_available", [True, False])
async def test_reviewed_action_reuses_lesson_index_and_checks_source(monkeypatch, source_available):
    concept = f"concept_{uuid4()}"
    activity = f"activity_{uuid4()}"
    release = SimpleNamespace(uuid=f"course_release_{uuid4()}")
    curriculum = SimpleNamespace(id=1)
    course = SimpleNamespace(course_uuid=f"course_{uuid4()}", studytomy_managed=True)
    row = SimpleNamespace(next_steps=[
        ReportNextStep(concept_uuid=concept, action="Review the concept.").model_dump(),
    ])
    index = access_policy.ManagedLessonIndex(
        requires_first_use=False,
        lessons=[access_policy.ManagedLessonSummary(
            activity_uuid=activity, name="Practice", position=1, format="text", available=True,
            media_type=None, unavailable_reason=None,
        )],
    )
    db = SimpleNamespace(execute=AsyncMock(return_value=SimpleNamespace(scalars=lambda: [release])))
    monkeypatch.setattr(adaptive_reports, "resolve_release_curriculum_binding", AsyncMock(
        return_value=(curriculum, {activity: {"concept_uuids": [concept]}}),
    ))
    index_read = AsyncMock(side_effect=AssertionError("Authorized lesson index was already read"))
    monkeypatch.setattr(access_policy, "list_managed_text_lessons", index_read)
    source = AsyncMock(
        return_value=SimpleNamespace(concept_uuids=(concept,)),
        side_effect=None if source_available else HTTPException(404),
    )
    monkeypatch.setattr(adaptive_reports, "resolve_managed_release_lesson_source", source)
    org, actor, profile, now = SimpleNamespace(id=1), object(), SimpleNamespace(id=1), datetime.now(UTC)

    links = await adaptive_reports._report_lesson_links(
        db, org, actor, row, profile, curriculum, course, now,
        release_uuid=release.uuid, lesson_index=index,
    )

    index_read.assert_not_awaited()
    source.assert_awaited_once_with(db, org, actor, course.course_uuid, release.uuid, activity, now)
    assert list(links) == ([concept] if source_available else [])
    if source_available:
        assert links[concept].activity_uuid == activity


async def test_learner_study_actions_preserve_published_educator_order(monkeypatch):
    first = _concept("First concept in curriculum")
    prerequisite = _concept("Concept selected to study first")
    ordered = [
        ReportNextStep(concept_uuid=prerequisite.concept_uuid, action="Review the prerequisite."),
        ReportNextStep(concept_uuid=first.concept_uuid, action="Practise the related concept."),
    ]
    row = SimpleNamespace(
        uuid=f"report_{uuid4()}", version=2,
        summary=ReportSummary(native_completions=0, concepts=[first, prerequisite]).model_dump(),
        next_steps=[step.model_dump() for step in ordered],
    )
    monkeypatch.setattr(adaptive_reports, "_current_reviewed_study_report", AsyncMock(return_value=(row, object())))
    monkeypatch.setattr(adaptive_reports, "_report_lesson_links", AsyncMock(return_value={}))
    monkeypatch.setattr(adaptive_reports, "_acknowledged_study_actions", AsyncMock(
        return_value={prerequisite.concept_uuid},
    ))

    projected = await adaptive_reports.read_reviewed_study_steps(
        object(), object(), object(), SimpleNamespace(user_id=1), object(),
        f"course_{uuid4()}", f"release_{uuid4()}", datetime.now(UTC),
    )
    assert [step.concept_uuid for step in projected] == [step.concept_uuid for step in ordered]
    assert [step.action for step in projected] == [step.action for step in ordered]
    assert [step.acknowledged for step in projected] == [True, False]
