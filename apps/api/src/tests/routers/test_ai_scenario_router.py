"""Behavioral tests for src/routers/ai/scenario.py."""

from itertools import chain, repeat
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import HTTPException

from src.routers.ai import scenario as sc
from src.services.ai.llm import AINotConfiguredError
from src.services.ai.schemas.scenario import GenerateScenarioRequest

pytestmark = pytest.mark.asyncio


def _result(value):
    scalars = MagicMock()
    scalars.first.return_value = value
    res = MagicMock()
    res.scalars.return_value = scalars
    return res


def _db_returning(*values):
    db = AsyncMock()
    results = [_result(v) for v in values]
    db.execute.side_effect = chain(results, repeat(results[-1]))
    return db


def _org(id=5):
    return SimpleNamespace(id=id, org_uuid="org_x")


def _user(id=1):
    return SimpleNamespace(id=id)


@pytest.fixture(autouse=True)
def _authoring_gate_passes():
    """These tests cover the endpoint mechanics; the authoring-rights gate
    added on top of org membership is exercised in the security suite."""
    with patch.object(sc, "require_org_create_permission", new=AsyncMock()):
        yield


_BLOCK = {
    "title": "T",
    "currentScenarioId": "1",
    "scenarios": [{"id": "1", "text": "hi", "imageUrl": "", "options": []}],
}


async def test_empty_prompt_400():
    with pytest.raises(HTTPException) as exc:
        await sc.api_generate_scenario(SimpleNamespace(), GenerateScenarioRequest(org_id=5, prompt=" "), _user(), _db_returning(_org()))
    assert exc.value.status_code == 400


async def test_non_member_403():
    with patch.object(sc, "is_org_member", new=AsyncMock(return_value=False)):
        with pytest.raises(HTTPException) as exc:
            await sc.api_generate_scenario(SimpleNamespace(), GenerateScenarioRequest(org_id=5, prompt="p"), _user(), _db_returning(_org()))
    assert exc.value.status_code == 403


async def test_happy_path():
    body = GenerateScenarioRequest(org_id=5, prompt="make a scenario")
    record = SimpleNamespace(ai_generation_uuid="aigen_1")
    db = _db_returning(_org())

    async def generate_after_release(**_kwargs):
        db.rollback.assert_awaited_once()
        return _BLOCK, "s1"

    with patch.object(sc, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(sc, "enforce_ai_rate_limit"), \
         patch.object(sc, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(sc, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(sc, "generate_scenario", new=AsyncMock(side_effect=generate_after_release)) as generate, \
         patch.object(sc, "save_scenario_history") as save_history, \
         patch.object(sc, "record_generation", new=AsyncMock(return_value=record)):
        resp = await sc.api_generate_scenario(SimpleNamespace(), body, _user(), db)
    assert resp.session_uuid == "s1"
    assert resp.scenario["currentScenarioId"] == "1"
    assert resp.ai_generation_uuid == "aigen_1"
    db.rollback.assert_awaited_once()
    assert generate.await_args.kwargs["persist_history"] is False
    save_history.assert_called_once_with(
        "s1", "make a scenario", _BLOCK, user_id=1, org_id=5
    )


async def test_changed_activity_source_refunds_without_recording():
    old_activity = SimpleNamespace(id=11, course_id=22, content={"lesson": "old"})
    changed_activity = SimpleNamespace(id=11, course_id=22, content={"lesson": "updated"})
    course = SimpleNamespace(id=22, org_id=5, course_uuid="course_1")
    db = _db_returning(_org(), old_activity, course, _org(), changed_activity, course)
    body = GenerateScenarioRequest(org_id=5, prompt="make a scenario", activity_uuid="act_1")
    record = AsyncMock()
    with patch.object(sc, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(sc, "enforce_org_mfa", new=AsyncMock()), \
         patch.object(sc, "check_resource_access", new=AsyncMock()), \
         patch.object(sc, "enforce_ai_rate_limit"), \
         patch.object(sc, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(sc, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(sc, "generate_scenario", new=AsyncMock(return_value=(_BLOCK, "s1"))), \
         patch.object(sc, "save_scenario_history") as save_history, \
         patch.object(sc, "record_generation", new=record), \
         patch.object(sc, "refund_ai_credit") as refund:
        with pytest.raises(HTTPException) as exc:
            await sc.api_generate_scenario(SimpleNamespace(), body, _user(), db)
    assert exc.value.status_code == 409
    save_history.assert_not_called()
    record.assert_not_awaited()
    refund.assert_called_once_with(5, sc.SCENARIO_CREDIT_COST)
    db.rollback.assert_awaited_once()


async def test_empty_scenarios_refunds_502():
    body = GenerateScenarioRequest(org_id=5, prompt="p")
    empty = {"title": "T", "currentScenarioId": "", "scenarios": []}
    with patch.object(sc, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(sc, "enforce_ai_rate_limit"), \
         patch.object(sc, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(sc, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(sc, "generate_scenario", new=AsyncMock(return_value=(empty, "s1"))), \
         patch.object(sc, "refund_ai_credit") as refund:
        with pytest.raises(HTTPException) as exc:
            await sc.api_generate_scenario(SimpleNamespace(), body, _user(), _db_returning(_org()))
    assert exc.value.status_code == 502
    refund.assert_called_once()


async def test_not_configured_refunds_403():
    body = GenerateScenarioRequest(org_id=5, prompt="p")
    with patch.object(sc, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(sc, "enforce_ai_rate_limit"), \
         patch.object(sc, "reserve_ai_credit", new=AsyncMock()), \
         patch.object(sc, "resolve_model_for_org", new=AsyncMock(return_value="m")), \
         patch.object(sc, "generate_scenario", new=AsyncMock(side_effect=AINotConfiguredError("no key"))), \
         patch.object(sc, "refund_ai_credit") as refund:
        with pytest.raises(HTTPException) as exc:
            await sc.api_generate_scenario(SimpleNamespace(), body, _user(), _db_returning(_org()))
    assert exc.value.status_code == 403
    refund.assert_called_once()


async def test_history_and_delete():
    row = SimpleNamespace(ai_generation_uuid="aigen_1", session_uuid="s1", prompt="p", result=_BLOCK, creation_date="d")
    with patch.object(sc, "is_org_member", new=AsyncMock(return_value=True)), \
         patch.object(sc, "list_generations", new=AsyncMock(return_value=[row])):
        items = await sc.api_list_scenario_history(5, 30, 0, _user(), _db_returning(_org()))
    assert items[0].scenario["title"] == "T"

    with patch.object(sc, "delete_generation", new=AsyncMock(return_value=True)):
        assert (await sc.api_delete_scenario_history("aigen_1", _user(), AsyncMock()))["detail"] == "deleted"
    with patch.object(sc, "delete_generation", new=AsyncMock(return_value=False)):
        with pytest.raises(HTTPException) as exc:
            await sc.api_delete_scenario_history("x", _user(), AsyncMock())
    assert exc.value.status_code == 404
