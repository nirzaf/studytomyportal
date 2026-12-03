"""Behavioral tests for src/routers/ai/quiz.py."""

from asyncio import CancelledError
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import HTTPException

from src.routers.ai import quiz as qz
from src.services.ai.llm import AINotConfiguredError
from src.services.ai.schemas.quiz import GenerateQuizRequest

pytestmark = pytest.mark.asyncio


def _result(value):
    scalars = MagicMock()
    scalars.first.return_value = value
    res = MagicMock()
    res.scalars.return_value = scalars
    return res


def _db_returning(*values):
    db = AsyncMock()
    db.execute.side_effect = [_result(v) for v in values]
    return db


def _org(id=5):
    return SimpleNamespace(id=id, org_uuid="org_x")


def _user(id=1):
    return SimpleNamespace(id=id)


def _http_req():
    return MagicMock()


@pytest.fixture(autouse=True)
def _allow_rbac():
    with patch.object(qz, "check_resource_access", new=AsyncMock()), \
         patch.object(qz, "require_org_create_permission", new=AsyncMock()):
        yield


_QUIZ = {"quizId": "quiz_1", "questions": [{"question_id": "q1", "question": "?", "type": "multiple_choice", "answers": []}]}


async def test_empty_prompt_400():
    with pytest.raises(HTTPException) as exc:
        await qz.api_generate_quiz(GenerateQuizRequest(org_id=5, prompt=" "), _http_req(), _user(), _db_returning(_org()))
    assert exc.value.status_code == 400


async def test_org_not_found_404():
    with pytest.raises(HTTPException) as exc:
        await qz.api_generate_quiz(GenerateQuizRequest(org_id=5, prompt="p"), _http_req(), _user(), _db_returning(None))
    assert exc.value.status_code == 404


async def test_non_member_403():
    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=False)):
        with pytest.raises(HTTPException) as exc:
            await qz.api_generate_quiz(GenerateQuizRequest(org_id=5, prompt="p"), _http_req(), _user(), _db_returning(_org()))
    assert exc.value.status_code == 403


async def test_happy_path_no_activity():
    body = GenerateQuizRequest(org_id=5, prompt="make a quiz")
    record = SimpleNamespace(ai_generation_uuid="aigen_1")
    db = _db_returning(_org(), _org())

    async def generate_after_releasing_connection(**_kwargs):
        db.rollback.assert_awaited_once()
        return _QUIZ, "s1"

    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(qz, "enforce_ai_rate_limit"), \
         patch.object(qz, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(qz, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(qz, "generate_quiz", new=generate_after_releasing_connection), \
         patch.object(qz, "record_generation", new=AsyncMock(return_value=record)):
        resp = await qz.api_generate_quiz(body, _http_req(), _user(), db)
    assert resp.session_uuid == "s1"
    assert resp.quiz["quizId"] == "quiz_1"
    assert resp.ai_generation_uuid == "aigen_1"
    assert (resp.generated_question_count, resp.requested_question_count) == (1, 5)


async def test_happy_path_with_activity_grounding():
    body = GenerateQuizRequest(org_id=5, prompt="p", activity_uuid="act_1")
    activity = SimpleNamespace(content={"type": "doc"}, id=9, course_id=3)
    course = SimpleNamespace(id=3, org_id=5, course_uuid="course_1")
    record = SimpleNamespace(ai_generation_uuid="aigen_2")
    rec = AsyncMock(return_value=record)
    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(qz, "enforce_ai_rate_limit"), \
         patch.object(qz, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(qz, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(qz, "generate_quiz", new=AsyncMock(return_value=(_QUIZ, "s1"))), \
         patch.object(qz, "record_generation", new=rec):
        await qz.api_generate_quiz(body, _http_req(), _user(), _db_returning(_org(), activity, course, _org(), activity, course))
    assert rec.await_args.kwargs["activity_id"] == 9


async def test_activity_grounding_denied_by_rbac():
    # Grounding on an activity the user has no author rights on must be blocked
    # (check_resource_access raises 403) before any credits are spent.
    body = GenerateQuizRequest(org_id=5, prompt="p", activity_uuid="act_1")
    activity = SimpleNamespace(content={"type": "doc"}, id=9, course_id=3)
    course = SimpleNamespace(id=3, org_id=5, course_uuid="course_1")
    reserve = AsyncMock()
    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(qz, "check_resource_access",
                      new=AsyncMock(side_effect=HTTPException(status_code=403, detail="denied"))), \
         patch.object(qz, "reserve_ai_credit", new=reserve):
        with pytest.raises(HTTPException) as exc:
            await qz.api_generate_quiz(body, _http_req(), _user(), _db_returning(_org(), activity, course))
    assert exc.value.status_code == 403
    reserve.assert_not_called()


async def test_activity_missing_is_404_not_ungated():
    """An activity uuid that doesn't resolve must not skip both gates."""
    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(qz, "_load_activity_content", new=AsyncMock(return_value=(None, None, None))), \
         patch.object(qz, "reserve_ai_credit", new=AsyncMock()) as reserve:
        with pytest.raises(HTTPException) as exc:
            await qz.api_generate_quiz(GenerateQuizRequest(org_id=5, prompt="p", activity_uuid="act_missing"), MagicMock(), _user(), _db_returning(_org()))
    assert exc.value.status_code == 404
    reserve.assert_not_awaited()


async def test_empty_quiz_refunds_and_502():
    body = GenerateQuizRequest(org_id=5, prompt="p")
    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(qz, "enforce_ai_rate_limit"), \
         patch.object(qz, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(qz, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(qz, "generate_quiz", new=AsyncMock(return_value=({"quizId": "q", "questions": []}, "s1"))), \
         patch.object(qz, "refund_ai_credit") as refund:
        with pytest.raises(HTTPException) as exc:
            await qz.api_generate_quiz(body, _http_req(), _user(), _db_returning(_org()))
    assert exc.value.status_code == 502
    refund.assert_called_once()


async def test_not_configured_refunds_and_403():
    body = GenerateQuizRequest(org_id=5, prompt="p")
    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(qz, "enforce_ai_rate_limit"), \
         patch.object(qz, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(qz, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(qz, "generate_quiz", new=AsyncMock(side_effect=AINotConfiguredError("no key"))), \
         patch.object(qz, "refund_ai_credit") as refund:
        with pytest.raises(HTTPException) as exc:
            await qz.api_generate_quiz(body, _http_req(), _user(), _db_returning(_org()))
    assert exc.value.status_code == 403
    refund.assert_called_once()


async def test_generation_error_refunds_and_502():
    body = GenerateQuizRequest(org_id=5, prompt="p")
    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(qz, "enforce_ai_rate_limit"), \
         patch.object(qz, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(qz, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(qz, "generate_quiz", new=AsyncMock(side_effect=RuntimeError("boom"))), \
         patch.object(qz, "refund_ai_credit") as refund:
        with pytest.raises(HTTPException) as exc:
            await qz.api_generate_quiz(body, _http_req(), _user(), _db_returning(_org()))
    assert exc.value.status_code == 502
    refund.assert_called_once()


async def test_history_and_delete():
    row = SimpleNamespace(ai_generation_uuid="aigen_1", session_uuid="s1", prompt="p", result=_QUIZ, creation_date="d", activity_id=None)
    with patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(qz, "list_generations", new=AsyncMock(return_value=[row])):
        items = await qz.api_list_quiz_history(_http_req(), 5, 30, 0, _user(), _db_returning(_org()))
    assert items[0].quiz["quizId"] == "quiz_1"

    with patch.object(qz, "delete_generation", new=AsyncMock(return_value=True)):
        assert (await qz.api_delete_quiz_history("aigen_1", _user(), AsyncMock()))["detail"] == "deleted"
    with patch.object(qz, "delete_generation", new=AsyncMock(return_value=False)):
        with pytest.raises(HTTPException) as exc:
            await qz.api_delete_quiz_history("x", _user(), AsyncMock())
    assert exc.value.status_code == 404


@pytest.fixture(autouse=True)
def _skip_org_mfa_policy():
    """No-op the org two-factor policy for this module.

    These tests drive the router with a hand-rolled session whose `execute`
    returns a fixed, ordered list of results. The policy check issues its own
    queries, which would consume entries from that list and desynchronise every
    subsequent lookup. The policy itself is covered directly in
    src/tests/security/test_mfa_org_policy.py.
    """
    with patch.object(qz, "enforce_org_mfa", new=AsyncMock(return_value=None)):
        yield


async def test_quiz_rechecks_source_before_recording_and_refunds_if_it_changed():
    body = GenerateQuizRequest(org_id=5, prompt="p", activity_uuid="act_1")
    course = SimpleNamespace(id=3, org_id=5, course_uuid="course_1")
    original = SimpleNamespace(content={"text": "Before"}, id=9, course_id=3)
    modified = SimpleNamespace(content={"text": "After"}, id=9, course_id=3)
    db = _db_returning(_org(), original, course, _org(), modified, course)
    with (
        patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)),
        patch.object(qz, "enforce_ai_rate_limit"),
        patch.object(qz, "reserve_ai_credit", new=AsyncMock()),
        patch.object(qz, "resolve_model_for_org", new=AsyncMock(return_value="m")),
        patch.object(qz, "generate_quiz", new=AsyncMock(return_value=(_QUIZ, "s1"))),
        patch.object(qz, "record_generation", new=AsyncMock()) as record,
        patch.object(qz, "refund_ai_credit") as refund,
        pytest.raises(HTTPException) as failure,
    ):
        await qz.api_generate_quiz(body, _http_req(), _user(), db)
    assert failure.value.status_code == 409
    refund.assert_called_once_with(5, qz.QUIZ_CREDIT_COST)
    record.assert_not_awaited()


@pytest.mark.parametrize("org_match, lesson_match", [(False, True), (True, False)])
async def test_refinement_drafts_are_scoped_to_org_and_lesson(db, org, activity, admin_user, org_match, lesson_match):
    db.add(qz.AIGeneration(
        org_id=org.id, activity_id=activity.id, kind=qz.AIGenerationKind.QUIZ,
        user_id=admin_user.id, session_uuid="fixture-session", prompt="original",
        result={"questions": [{"question": "Original question?", "question_id": "editor-only",
                               "response_type": "single", "answers": [{"answer": "Original answer", "correct": True}]}]},
    ))
    await db.flush()

    history = await qz._refine_history("fixture-session", org.id, admin_user.id, activity.id, db)
    assert history[0] == {"role": "user", "content": "original"}
    assert "Original answer" in history[1]["content"]
    assert "editor-only" not in history[1]["content"]
    with pytest.raises(HTTPException) as failure:
        await qz._refine_history(
            "fixture-session", org.id if org_match else org.id + 1, admin_user.id,
            activity.id if lesson_match else None, db,
        )
    assert failure.value.status_code == 404


async def test_cancelled_quiz_provider_refunds_without_saving_a_draft():
    body = GenerateQuizRequest(org_id=5, prompt="p")
    with (
        patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)),
        patch.object(qz, "enforce_ai_rate_limit"),
        patch.object(qz, "reserve_ai_credit", new=AsyncMock()),
        patch.object(qz, "resolve_model_for_org", new=AsyncMock(return_value="m")),
        patch.object(qz, "generate_quiz", new=AsyncMock(side_effect=CancelledError)),
        patch.object(qz, "record_generation", new=AsyncMock()) as record,
        patch.object(qz, "refund_ai_credit") as refund,
        pytest.raises(CancelledError),
    ):
        await qz.api_generate_quiz(body, _http_req(), _user(), _db_returning(_org()))
    refund.assert_called_once_with(5, qz.QUIZ_CREDIT_COST)
    record.assert_not_awaited()


async def test_revoked_authority_blocks_saving_a_generated_draft():
    body = GenerateQuizRequest(org_id=5, prompt="p")
    with (
        patch.object(qz, "is_org_member", new=AsyncMock(side_effect=[True, False])),
        patch.object(qz, "enforce_ai_rate_limit"),
        patch.object(qz, "reserve_ai_credit", new=AsyncMock()),
        patch.object(qz, "resolve_model_for_org", new=AsyncMock(return_value="m")),
        patch.object(qz, "generate_quiz", new=AsyncMock(return_value=(_QUIZ, "s1"))),
        patch.object(qz, "record_generation", new=AsyncMock()) as record,
        patch.object(qz, "refund_ai_credit") as refund,
        pytest.raises(HTTPException) as failure,
    ):
        await qz.api_generate_quiz(body, _http_req(), _user(), _db_returning(_org(), _org()))
    assert failure.value.status_code == 403
    refund.assert_called_once_with(5, qz.QUIZ_CREDIT_COST)
    record.assert_not_awaited()


async def test_quiz_history_withholds_drafts_when_lesson_access_is_lost():
    def draft(name, activity_id):
        return SimpleNamespace(
            ai_generation_uuid=name, session_uuid=name, prompt=name,
            result=_QUIZ, creation_date="date", activity_id=activity_id,
        )

    activity_query = MagicMock()
    activity_query.all.return_value = [(1, "course_retained"), (2, "course_revoked")]
    db = AsyncMock()
    db.execute.side_effect = [_result(_org()), activity_query]
    rows = [draft("visible", 1), draft("revoked", 2), draft("missing", 3), draft("standalone", None)]

    async def authorize(_request, _db, _actor, course_uuid, action):
        assert action is qz.AccessAction.UPDATE
        if course_uuid == "course_revoked":
            raise HTTPException(status_code=403, detail="Permission revoked")

    with (
        patch.object(qz, "is_org_member", new=AsyncMock(return_value=True)),
        patch.object(qz, "list_generations", new=AsyncMock(return_value=rows)),
        patch.object(qz, "check_resource_access", new=authorize),
    ):
        result = await qz.api_list_quiz_history(_http_req(), 5, 30, 0, _user(), db)

    assert [item.ai_generation_uuid for item in result] == ["visible", "standalone"]
