"""Quiz refinement uses its saved scope and releases the request connection."""

from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from sqlalchemy import select

from src.db.ai.generations import AIGeneration
from src.db.organizations import Organization
from src.routers.ai import quiz as quiz_router
from src.services.ai import quiz as quiz_service
from src.services.ai.schemas.quiz import GenerateQuizRequest, GeneratedQuiz, GenQuizAnswer, GenQuizQuestion


@pytest.mark.studytomy_postgres
async def test_quiz_refinement_reads_saved_drafts_without_holding_provider_connection(
    postgres_session_factory, postgres_test_rows, monkeypatch,
):
    pool = postgres_session_factory.kw["bind"].pool
    org_id = postgres_test_rows.org_id
    actor = SimpleNamespace(id=postgres_test_rows.user_id)
    monkeypatch.setattr(quiz_router, "is_org_member", AsyncMock(return_value=True))
    monkeypatch.setattr(quiz_router, "enforce_org_mfa", AsyncMock())
    monkeypatch.setattr(quiz_router, "require_org_create_permission", AsyncMock())
    monkeypatch.setattr(quiz_router, "reserve_ai_credit", AsyncMock())
    monkeypatch.setattr(quiz_router, "enforce_ai_rate_limit", lambda *_args: None)
    monkeypatch.setattr(quiz_router, "chat_session_belongs_to_user", lambda *_args: True)
    observations = []
    requests = []

    async def model(org_id, db, **_kwargs):
        await db.execute(select(Organization.id).where(Organization.id == org_id))
        observations.append(pool.checkedout())
        return "synthetic-model"

    async def generate(**kwargs):
        observations.append(pool.checkedout())
        requests.append(kwargs)
        return GeneratedQuiz(questions=[GenQuizQuestion(
            question="Which measurement increased?",
            answers=[
                GenQuizAnswer(answer="Height", correct=True),
                GenQuizAnswer(answer="Width", correct=False),
                GenQuizAnswer(answer="Depth", correct=False),
            ],
        )])

    monkeypatch.setattr(quiz_router, "resolve_model_for_org", model)
    monkeypatch.setattr(quiz_service, "generate", generate)
    async with postgres_session_factory() as db:
        original = await quiz_router.api_generate_quiz(
            GenerateQuizRequest(org_id=org_id, prompt="Measure a plant", num_questions=1),
            SimpleNamespace(), actor, db,
        )
    async with postgres_session_factory() as db:
        refined = await quiz_router.api_generate_quiz(
            GenerateQuizRequest(
                org_id=org_id, prompt="Make the answer options simpler", num_questions=1,
                difficulty="easy", session_uuid=original.session_uuid,
            ),
            SimpleNamespace(), actor, db,
        )
        stored = (await db.execute(select(AIGeneration).where(AIGeneration.org_id == org_id))).scalars().all()
        assert len(stored) == 2

    assert refined.session_uuid == original.session_uuid
    assert refined.generated_question_count == 1
    assert observations == [1, 0, 1, 0]
    assert requests[0]["history"] == []
    assert requests[1]["history"][0] == {"role": "user", "content": "Measure a plant"}
    draft = requests[1]["history"][1]["content"]
    assert '"answer":"Height","correct":true' in draft
    assert "answer_id" not in draft and "question_id" not in draft
    assert "Difficulty: easy" in requests[1]["user_prompt"]
