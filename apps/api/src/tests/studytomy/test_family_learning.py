"""Default-deny projection and notification tests for guardian learning steps."""

from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException

from src.db.studytomy.operations import StudyOutboxTemplate
from src.services.studytomy import family_learning, report_notifications
from src.services.studytomy.adaptive_reports import _guardian_study_step_projection
from src.services.studytomy.authority import GUARDIAN_STUDY_PATH_SCOPE
from src.services.studytomy.worker import DeliveryAuthorization

_CONCEPT = "concept_12345678-1234-4234-8234-123456789abc"
_REPORT = "report_12345678-1234-4234-8234-123456789abc"
_RELEASE = "course_release_12345678-1234-4234-8234-123456789abc"
_ACTIVITY = "activity_12345678-1234-4234-8234-123456789abc"
_SUMMARY = {
    "native_completions": 0,
    "concepts": [
        {
            "concept_uuid": _CONCEPT,
            "title": "Equivalent fractions",
            "independent_correct": 4,
            "independent_incorrect": 1,
            "supported_practice": 2,
        }
    ],
}
_NEXT_STEPS = [
    {
        "concept_uuid": _CONCEPT,
        "action": "Compare two equivalent fractions.",
        "target": {"release_uuid": _RELEASE, "activity_uuid": _ACTIVITY},
    }
]


def test_guardian_projection_excludes_lesson_target_and_unmatched_concepts():
    result = _guardian_study_step_projection(
        _SUMMARY,
        _NEXT_STEPS
        + [{"concept_uuid": "concept_aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", "action": "Hidden."}],
    )

    assert result == [("Equivalent fractions", "Compare two equivalent fractions.")]


def test_guardian_projection_fails_closed_on_invalid_report_data():
    assert _guardian_study_step_projection(_SUMMARY, [{"action": "Missing concept."}]) == []


class _Rows:
    def __init__(self, rows):
        self.rows = rows

    def all(self):
        return self.rows


class _Scalar:
    def __init__(self, value):
        self.value = value

    def scalar_one_or_none(self):
        return self.value


def _family_fixture():
    now = datetime.now(UTC)
    profile = SimpleNamespace(
        id=10,
        org_id=1,
        user_id=20,
        control_mode="dependent",
    )
    relationship = SimpleNamespace(relationship_uuid="rel_guardian_fixture")
    recipient = SimpleNamespace(grant_version=3)
    report = SimpleNamespace(
        id=30,
        uuid=_REPORT,
        version=2,
        period_from=now,
        period_to=now,
        created_at=now,
        status="published",
        next_steps=_NEXT_STEPS,
        summary=_SUMMARY,
    )
    curriculum = SimpleNamespace(uuid="curriculum_fixture")
    course = SimpleNamespace(name="Maths: Fractions")
    guardian = SimpleNamespace(email="guardian@example.test", email_verified=False)
    learner = SimpleNamespace(first_name="Rani")
    org = SimpleNamespace(id=1, org_uuid="org_fixture")
    actor = SimpleNamespace(id=40)
    db = SimpleNamespace(
        execute=AsyncMock(return_value=_Rows([(recipient, report, profile, relationship, curriculum)])),
        get=AsyncMock(side_effect=[guardian, learner]),
    )
    return db, org, actor, profile, relationship, recipient, report, curriculum, course


@pytest.mark.parametrize("scope_allowed", [False, True])
async def test_guardian_list_requires_exact_relationship_study_path_scope(monkeypatch, scope_allowed):
    db, org, actor, profile, relationship, recipient, report, curriculum, course = _family_fixture()
    monkeypatch.setattr(
        family_learning,
        "_published_report_context",
        AsyncMock(return_value=(profile, curriculum, course)),
    )
    scope_check = AsyncMock(return_value=scope_allowed)
    monkeypatch.setattr(family_learning, "has_active_guardian_scope", scope_check)
    monkeypatch.setattr(family_learning, "_approved_email", AsyncMock(return_value=False))

    page = await family_learning.list_my_guardian_study_paths(
        db, org, actor, offset=0, limit=10
    )

    assert scope_check.await_args.args[3:5] == (actor.id, GUARDIAN_STUDY_PATH_SCOPE)
    assert scope_check.await_args.kwargs["relationship_binding"] == (
        relationship.relationship_uuid,
        recipient.grant_version,
    )
    if not scope_allowed:
        assert page.items == []
        return

    assert len(page.items) == 1
    item = page.items[0].model_dump(mode="json")
    assert item["learner_first_name"] == "Rani"
    assert item["course_title"] == "Maths: Fractions"
    assert item["steps"] == [
        {"concept_title": "Equivalent fractions", "action": "Compare two equivalent fractions."}
    ]
    assert item["can_request_email"] is False
    assert item["email_status"] == "not_available"
    assert not {"summary", "commentary", "target", "scores", "sources"}.intersection(item)


async def test_guardian_email_requires_study_path_scope_before_outbox(monkeypatch):
    profile = SimpleNamespace(control_mode="dependent")
    report = SimpleNamespace(
        id=30,
        uuid=_REPORT,
        version=2,
        status="published",
        next_steps=_NEXT_STEPS,
        summary=_SUMMARY,
    )
    relationship = SimpleNamespace(relationship_uuid="rel_guardian_fixture")
    recipient = SimpleNamespace(id=31, relationship_id=32, grant_version=3)
    org = SimpleNamespace(id=1)
    actor = SimpleNamespace(id=40)
    db = SimpleNamespace(
        execute=AsyncMock(return_value=_Scalar(recipient)),
        get=AsyncMock(return_value=relationship),
        commit=AsyncMock(),
    )
    monkeypatch.setattr(report_notifications, "lock_organization", AsyncMock())
    monkeypatch.setattr(
        report_notifications,
        "_latest_report",
        AsyncMock(return_value=(report, "learner_fixture", "curriculum_fixture")),
    )
    monkeypatch.setattr(
        report_notifications,
        "_published_report_context",
        AsyncMock(return_value=(profile, SimpleNamespace(), SimpleNamespace())),
    )
    scope_check = AsyncMock(side_effect=[True, False])
    monkeypatch.setattr(report_notifications, "has_active_guardian_scope", scope_check)
    approved_email = AsyncMock(return_value=True)
    monkeypatch.setattr(report_notifications, "_approved_email", approved_email)
    enqueue = AsyncMock()
    monkeypatch.setattr(report_notifications, "enqueue_delivery", enqueue)

    with pytest.raises(HTTPException) as denied:
        await report_notifications.request_guardian_study_path_email(
            db, org, actor, _REPORT, expected_version=2
        )

    assert denied.value.status_code == 404
    assert scope_check.await_args_list[1].args[4] == GUARDIAN_STUDY_PATH_SCOPE
    approved_email.assert_not_awaited()
    db.execute.assert_awaited_once()
    enqueue.assert_not_awaited()
    db.commit.assert_not_awaited()


async def test_guardian_email_content_contains_only_generic_sign_in_link(monkeypatch):
    org = SimpleNamespace(id=1, slug="school")
    row = SimpleNamespace(uuid=_REPORT, version=2)
    user = SimpleNamespace(email="guardian@example.test", first_name="Guardian")
    record = SimpleNamespace(template_key=StudyOutboxTemplate.GUARDIAN_WELCOME.value)
    authorization = DeliveryAuthorization(True, True, True, True, 2)
    monkeypatch.setattr(
        report_notifications,
        "_dispatch_context",
        AsyncMock(return_value=(org, row, user)),
    )
    monkeypatch.setattr(
        report_notifications,
        "get_org_signup_base_url",
        AsyncMock(return_value="https://school.example"),
    )
    from unittest.mock import Mock

    sender = Mock(return_value={"id": "provider-accepted-1"})
    monkeypatch.setattr(report_notifications, "send_email", sender)

    receipt = await report_notifications.send_report_delivery(
        SimpleNamespace(), record, authorization, "fixture-provider-key"
    )

    assert receipt.accepted is True
    assert receipt.message_reference == "provider-accepted-1"
    args = sender.call_args.args
    assert args[0] == user.email
    assert args[1] == "A family study path is ready"
    assert "https://school.example/account/family" in args[2]
    assert "Guardian" not in args[2] and _REPORT not in args[2]
    assert "Equivalent fractions" not in args[2]
    assert sender.call_args.kwargs == {
        "single_attempt": True,
        "provider_idempotency_key": "fixture-provider-key",
    }
