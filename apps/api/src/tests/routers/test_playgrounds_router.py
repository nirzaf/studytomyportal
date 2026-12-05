"""Router tests for src/routers/playgrounds/*.py."""

import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from src.core.events.database import get_db_session
from src.db.courses.courses import Course
from src.db.playground_reactions import PlaygroundReactionSummary, ReactionUser
from src.db.playgrounds import Playground, PlaygroundRead
from src.db.users import APITokenUser
from src.services.playgrounds.adaptive_widget_contract import AdaptiveWidgetValidationError
from src.routers.playgrounds.playgrounds import router as playgrounds_router
from src.routers.playgrounds.playgrounds_generator import router as playgrounds_generator_router
from src.routers.playgrounds.playgrounds_generator import (
    _get_course_context,
    event_generator as playground_event_generator,
    get_org_ai_model as get_playground_org_ai_model,
)
from src.security.auth import get_current_user
from src.security.features_utils.dependencies import require_playgrounds_feature
from src.services.ai.llm.tiers import model_for_tier


async def _single_chunk_stream():
    yield "chunk"


async def _failing_stream():
    yield "chunk"
    raise RuntimeError("boom")


async def _invalid_adaptive_stream():
    raise AdaptiveWidgetValidationError("missing a required variant")
    yield "unreachable"


@pytest.fixture
def app(db, admin_user):
    app = FastAPI()
    app.include_router(playgrounds_router, prefix="/api/v1/playgrounds")
    app.include_router(playgrounds_generator_router, prefix="/api/v1/playgrounds")
    app.dependency_overrides[get_db_session] = lambda: db
    app.dependency_overrides[get_current_user] = lambda: admin_user
    app.dependency_overrides[require_playgrounds_feature] = lambda: True
    yield app
    app.dependency_overrides.clear()


@pytest.fixture
async def client(app):
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c


def _mock_playground(**overrides) -> PlaygroundRead:
    data = {
        "id": 1,
        "org_id": 1,
        "org_uuid": "org_test",
        "org_slug": "test-org",
        "name": "Playground",
        "description": "Desc",
        "thumbnail_image": "",
        "access_type": "authenticated",
        "published": False,
        "course_uuid": None,
        "html_content": "<div></div>",
        "playground_uuid": "playground_test",
        "course_id": None,
        "created_by": 1,
        "author_username": "admin",
        "author_first_name": "Admin",
        "author_last_name": "User",
        "author_user_uuid": "user_admin",
        "author_avatar_image": "",
        "creation_date": "2024-01-01",
        "update_date": "2024-01-01",
    }
    data.update(overrides)
    return PlaygroundRead(**data)


def _mock_reaction_summary() -> PlaygroundReactionSummary:
    return PlaygroundReactionSummary(
        emoji="👍",
        count=1,
        users=[
            ReactionUser(
                id=1,
                user_uuid="user_admin",
                username="admin",
                first_name="Admin",
                last_name="User",
                avatar_image="",
            )
        ],
        has_reacted=True,
    )


class TestPlaygroundsRouter:
    @pytest.fixture(autouse=True)
    def _bypass_ai_rate_limit(self):
        with patch("src.services.security.rate_limiting.enforce_ai_rate_limit"):
            yield

    @pytest.mark.asyncio
    async def test_playground_generator_helpers_and_error_paths(
        self, client, db, org, other_org, admin_user, mock_request
    ):
        board = Playground(
            id=2,
            org_id=org.id,
            name="Playground",
            description="Desc",
            thumbnail_image="",
            access_type="authenticated",
            published=False,
            course_uuid=None,
            html_content="<div>seed</div>",
            playground_uuid="playground_test",
            course_id=None,
            created_by=admin_user.id,
            creation_date="2024-01-01",
            update_date="2024-01-01",
        )
        db.add(board)
        await db.commit()

        orphan_playground = Playground(
            id=3,
            org_id=999,
            name="Orphan",
            description="Desc",
            thumbnail_image="",
            access_type="authenticated",
            published=False,
            course_uuid=None,
            html_content="",
            playground_uuid="playground_orphan",
            course_id=None,
            created_by=admin_user.id,
            creation_date="2024-01-01",
            update_date="2024-01-01",
        )
        db.add(orphan_playground)
        await db.commit()

        events = []
        async for item in playground_event_generator(_failing_stream(), "session-error"):
            events.append(item)
        assert json.loads(events[0].removeprefix("data: ").strip()) == {
            "type": "chunk",
            "content": "chunk",
        }
        assert json.loads(events[-1].removeprefix("data: ").strip()) == {
            "type": "error",
            "message": "An internal error occurred.",
        }

        adaptive_events = [
            item
            async for item in playground_event_generator(
                _invalid_adaptive_stream(), "session-adaptive-error"
            )
        ]
        assert json.loads(adaptive_events[-1].removeprefix("data: ").strip()) == {
            "type": "error",
            "message": "The generated widget did not meet the level and skill adaptation checks. Try again or turn adaptation off.",
        }

        with patch(
            "src.services.ai.llm.tiers.get_org_plan",
            new_callable=AsyncMock,
            return_value="pro",
        ), patch(
            "src.services.ai.llm.tiers.plan_meets_requirement",
            return_value=True,
        ):
            assert await get_playground_org_ai_model(org.id, db) == model_for_tier("fast")

        with patch(
            "src.services.ai.llm.tiers.get_org_plan",
            new_callable=AsyncMock,
            side_effect=RuntimeError("boom"),
        ):
            assert await get_playground_org_ai_model(org.id, db) == model_for_tier("fast")

        with patch(
            "src.services.ai.llm.tiers.get_org_plan",
            new_callable=AsyncMock,
            return_value="basic",
        ), patch(
            "src.services.ai.llm.tiers.plan_meets_requirement",
            return_value=False,
        ):
            assert await get_playground_org_ai_model(org.id, db) == model_for_tier("fast")

        course = Course(
            id=10,
            name="Course",
            description="Desc",
            public=True,
            published=True,
            open_to_contributors=False,
            org_id=org.id,
            course_uuid="course_test",
            creation_date="2024-01-01",
            update_date="2024-01-01",
        )
        db.add(course)
        await db.commit()

        assert await _get_course_context(mock_request, admin_user, None, org.id, db, "Prompt") == (None, None)
        assert await _get_course_context(mock_request, admin_user, "missing-course", org.id, db, "Prompt") == (None, None)
        other_org_course = Course(
            id=11,
            name="Other",
            description="Desc",
            public=True,
            published=True,
            open_to_contributors=False,
            org_id=other_org.id,
            course_uuid="course_other",
            creation_date="2024-01-01",
            update_date="2024-01-01",
        )
        db.add(other_org_course)
        await db.commit()
        assert await _get_course_context(mock_request, admin_user, "course_other", org.id, db, "Prompt") == (None, None)

        with patch(
            "src.services.ai.rag.query_service.query_course_rag",
            new_callable=AsyncMock,
            return_value={"context": "rag-context"},
        ):
            assert await _get_course_context(mock_request, admin_user, "course_test", org.id, db, "Prompt") == (
                "rag-context",
                course.id,
            )

        with patch(
            "src.services.ai.rag.query_service.query_course_rag",
            new_callable=AsyncMock,
            side_effect=RuntimeError("rag boom"),
        ):
            assert await _get_course_context(mock_request, admin_user, "course_test", org.id, db, "Prompt") == (
                None,
                course.id,
            )

        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=None,
        ):
            response = await client.get("/api/v1/playgrounds/generate/session/missing")
        assert response.status_code == 404

        with patch(
            "src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": False, "action_update_own": False}},
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/start",
                json={
                    "playground_uuid": "missing",
                    "prompt": "Build it",
                    "context": {
                        "playground_name": "Playground",
                        "playground_description": "Desc",
                    },
                },
            )
        assert response.status_code == 404

        with patch(
            "src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": False, "action_update_own": False}},
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/start",
                json={
                    "playground_uuid": "playground_orphan",
                    "prompt": "Build it",
                    "context": {
                        "playground_name": "Playground",
                        "playground_description": "Desc",
                    },
                },
            )
        assert response.status_code == 404

        with patch(
            "src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {}},
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/start",
                json={
                    "playground_uuid": "playground_test",
                    "prompt": "Build it",
                    "context": {
                        "playground_name": "Playground",
                        "playground_description": "Desc",
                    },
                },
            )
        assert response.status_code == 403

        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=SimpleNamespace(
                session_uuid="session1",
                iteration_count=3,
                max_iterations=3,
                current_html="<div></div>",
                playground_uuid="playground_test",
                context=SimpleNamespace(course_uuid=None),
                message_history=[],
            ),
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session1",
                    "playground_uuid": "playground_test",
                    "message": "Refine it",
                },
            )
        assert response.status_code == 400

        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=SimpleNamespace(
                session_uuid="session1",
                iteration_count=0,
                max_iterations=3,
                current_html="<div></div>",
                playground_uuid="different",
                context=SimpleNamespace(course_uuid=None),
                message_history=[],
            ),
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session1",
                    "playground_uuid": "playground_test",
                    "message": "Refine it",
                },
            )
        assert response.status_code == 400

        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=SimpleNamespace(
                session_uuid="session1",
                iteration_count=0,
                max_iterations=3,
                current_html="<div></div>",
                playground_uuid="playground_test",
                context=SimpleNamespace(course_uuid=None),
                message_history=[],
            ),
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": False, "action_update_own": False}},
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session1",
                    "playground_uuid": "playground_test",
                    "message": "Refine it",
                },
            )
        assert response.status_code == 403

        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=SimpleNamespace(
                session_uuid="session1",
                iteration_count=0,
                max_iterations=3,
                current_html="<div></div>",
                playground_uuid="playground_missing",
                context=SimpleNamespace(course_uuid=None),
                message_history=[],
            ),
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session1",
                    "playground_uuid": "playground_missing",
                    "message": "Refine it",
                },
            )
        assert response.status_code == 404

        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=SimpleNamespace(
                session_uuid="session1",
                iteration_count=0,
                max_iterations=3,
                current_html="<div></div>",
                playground_uuid="playground_orphan",
                context=SimpleNamespace(course_uuid=None),
                message_history=[],
            ),
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session1",
                    "playground_uuid": "playground_orphan",
                    "message": "Refine it",
                },
            )
        assert response.status_code == 404

    async def test_playground_crud_and_reaction_endpoints(self, client):
        with patch(
            "src.routers.playgrounds.playgrounds.create_playground",
            new_callable=AsyncMock,
            return_value=_mock_playground(),
        ):
            response = await client.post(
                "/api/v1/playgrounds/?org_id=1",
                json={"name": "Playground", "description": "Desc"},
            )
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.list_org_playgrounds",
            new_callable=AsyncMock,
            return_value=[_mock_playground()],
        ):
            response = await client.get("/api/v1/playgrounds/org/1")
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.get_playground",
            new_callable=AsyncMock,
            return_value=_mock_playground(),
        ):
            response = await client.get("/api/v1/playgrounds/playground_test")
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.update_playground",
            new_callable=AsyncMock,
            return_value=_mock_playground(name="Updated"),
        ):
            response = await client.put(
                "/api/v1/playgrounds/playground_test",
                json={"name": "Updated"},
            )
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.delete_playground",
            new_callable=AsyncMock,
            return_value={"deleted": True},
        ):
            response = await client.delete("/api/v1/playgrounds/playground_test")
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.duplicate_playground",
            new_callable=AsyncMock,
            return_value=_mock_playground(playground_uuid="playground_copy"),
        ):
            response = await client.post("/api/v1/playgrounds/playground_test/duplicate")
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.update_playground_thumbnail",
            new_callable=AsyncMock,
            return_value=_mock_playground(thumbnail_image="thumb.png"),
        ):
            response = await client.post(
                "/api/v1/playgrounds/playground_test/thumbnail",
                files={"thumbnail": ("t.png", b"img", "image/png")},
            )
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.add_usergroup_to_playground",
            new_callable=AsyncMock,
            return_value={"ok": True},
        ):
            response = await client.post(
                "/api/v1/playgrounds/playground_test/usergroups/usergroup_test"
            )
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.remove_usergroup_from_playground",
            new_callable=AsyncMock,
            return_value={"ok": True},
        ):
            response = await client.delete(
                "/api/v1/playgrounds/playground_test/usergroups/usergroup_test"
            )
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.get_playground_usergroups",
            new_callable=AsyncMock,
            return_value=[{"usergroup_uuid": "usergroup_test"}],
        ):
            response = await client.get("/api/v1/playgrounds/playground_test/usergroups")
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.get_playground_reactions",
            new_callable=AsyncMock,
            return_value=[_mock_reaction_summary()],
        ):
            response = await client.get("/api/v1/playgrounds/playground_test/reactions")
        assert response.status_code == 200

        with patch(
            "src.routers.playgrounds.playgrounds.toggle_playground_reaction",
            new_callable=AsyncMock,
            return_value={"emoji": "👍", "has_reacted": True},
        ):
            response = await client.post(
                "/api/v1/playgrounds/playground_test/reactions",
                json={"emoji": "👍"},
            )
        assert response.status_code == 200

    async def test_playground_generator_endpoints(self, client, db, org, admin_user):
        db_close = AsyncMock(wraps=db.close)
        db.close = db_close

        async def start_stream():
            assert db_close.await_count == 1
            yield "chunk"

        async def iterate_stream():
            assert db_close.await_count == 2
            yield "chunk"

        playground = Playground(
            id=1,
            org_id=org.id,
            name="Playground",
            description="Desc",
            thumbnail_image="",
            access_type="authenticated",
            published=False,
            course_uuid=None,
            html_content="<div>seed</div>",
            playground_uuid="playground_test",
            course_id=None,
            created_by=admin_user.id,
            creation_date="2024-01-01",
            update_date="2024-01-01",
        )
        db.add(playground)
        await db.commit()

        fake_session = SimpleNamespace(
            session_uuid="session1",
            iteration_count=0,
            max_iterations=3,
            current_html="<div></div>",
            context=SimpleNamespace(course_uuid=None),
            message_history=[],
        )

        with patch("src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": True}},
        ), patch(
            "src.routers.playgrounds.playgrounds_generator._get_course_context",
            return_value=(None, None),
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.create_playground_session",
            return_value=fake_session,
        ) as create_session, patch(
            "src.routers.playgrounds.playgrounds_generator.generate_playground_stream",
            return_value=start_stream(),
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/start",
                json={
                    "playground_uuid": "playground_test",
                    "prompt": "Build it",
                    "context": {
                        "playground_name": "Playground",
                        "playground_description": "Desc",
                        "learner_adaptation": {
                            "enabled": True,
                            "levels": ["Foundation", "Extension"],
                            "target_skills": ["Calculate mean"],
                        },
                    },
                },
            )
        assert response.status_code == 200
        assert "text/event-stream" in response.headers["content-type"]
        db_close.assert_awaited_once()
        adaptation = create_session.call_args.kwargs["context"].learner_adaptation
        assert adaptation.enabled is True
        assert adaptation.levels == ["Foundation", "Extension"]
        assert adaptation.target_skills == ["Calculate mean"]

        iterate_session = SimpleNamespace(
            session_uuid="session1",
            owner_user_id=admin_user.id,
            iteration_count=0,
            max_iterations=3,
            current_html="<div></div>",
            playground_uuid="playground_test",
            context=SimpleNamespace(course_uuid=None),
            message_history=[],
        )
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=iterate_session,
        ), patch("src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": True}},
        ), patch(
            "src.routers.playgrounds.playgrounds_generator._get_course_context",
            return_value=(None, None),
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.generate_playground_stream",
            return_value=iterate_stream(),
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session1",
                    "playground_uuid": "playground_test",
                    "message": "Refine it",
                },
            )
        assert response.status_code == 200
        assert "text/event-stream" in response.headers["content-type"]
        assert db_close.await_count == 2

        response_session = SimpleNamespace(
            session_uuid="session1",
            owner_user_id=admin_user.id,
            iteration_count=1,
            max_iterations=3,
            current_html="<div>done</div>",
            playground_uuid="playground_test",
            message_history=[SimpleNamespace(role="user", content="Build it")],
        )
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=response_session,
        ):
            response = await client.get("/api/v1/playgrounds/generate/session/session1")
        assert response.status_code == 200
        assert response.json()["session_uuid"] == "session1"

    async def test_playground_generator_rejects_cross_org_api_token(
        self, app, client, db, org, admin_user
    ):
        """Lines 112 & 212: an API token bound to a different org must not be
        able to drive (and bill) generation against this org's playground."""
        playground = Playground(
            id=80,
            org_id=org.id,
            name="Playground",
            description="Desc",
            thumbnail_image="",
            access_type="authenticated",
            published=False,
            course_uuid=None,
            html_content="<div>seed</div>",
            playground_uuid="playground_token_scope",
            course_id=None,
            created_by=admin_user.id,
            creation_date="2024-01-01",
            update_date="2024-01-01",
        )
        db.add(playground)
        await db.commit()

        # API token scoped to a *different* org than the playground's org.
        token_user = APITokenUser(
            id=0,
            org_id=org.id + 999,
            created_by_user_id=admin_user.id,
        )
        app.dependency_overrides[get_current_user] = lambda: token_user

        # Line 112: /generate/start rejects the cross-org token with 403.
        with patch(
            "src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/start",
                json={
                    "playground_uuid": "playground_token_scope",
                    "prompt": "Build it",
                    "context": {
                        "playground_name": "Playground",
                        "playground_description": "Desc",
                    },
                },
            )
        assert response.status_code == 403

        # Line 212: /generate/iterate rejects the same cross-org token with 403.
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=SimpleNamespace(
                session_uuid="session1",
                iteration_count=0,
                max_iterations=3,
                current_html="<div></div>",
                playground_uuid="playground_token_scope",
                context=SimpleNamespace(course_uuid=None),
                message_history=[],
            ),
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session1",
                    "playground_uuid": "playground_token_scope",
                    "message": "Refine it",
                },
            )
        assert response.status_code == 403

    async def test_playground_generator_session_state_authz_branches(
        self, client, db, org, admin_user
    ):
        """get_session_state guards: line 292 (playground not found -> 404),
        line 303 (caller lacks edit rights -> 403)."""
        playground = Playground(
            id=81,
            org_id=org.id,
            name="Playground",
            description="Desc",
            thumbnail_image="",
            access_type="authenticated",
            published=False,
            course_uuid=None,
            html_content="<div>seed</div>",
            playground_uuid="playground_state_authz",
            course_id=None,
            created_by=admin_user.id,
            creation_date="2024-01-01",
            update_date="2024-01-01",
        )
        db.add(playground)
        await db.commit()

        # Line 292: session references a playground that no longer exists -> 404.
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=SimpleNamespace(
                session_uuid="session1",
                iteration_count=1,
                max_iterations=3,
                current_html="<div></div>",
                playground_uuid="playground_state_missing",
                message_history=[],
            ),
        ):
            response = await client.get(
                "/api/v1/playgrounds/generate/session/session1"
            )
        assert response.status_code == 404

        # Line 303: playground exists but the caller has no edit rights -> 403.
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=SimpleNamespace(
                session_uuid="session1",
                iteration_count=1,
                max_iterations=3,
                current_html="<div></div>",
                playground_uuid="playground_state_authz",
                message_history=[],
            ),
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": False, "action_update_own": False}},
        ):
            response = await client.get(
                "/api/v1/playgrounds/generate/session/session1"
            )
        assert response.status_code == 403

    async def test_playground_generator_session_belongs_to_its_creator(
        self, client, db, org, admin_user
    ):
        """Another editor of the same playground can't read or continue a
        generation session they didn't start (it holds their prompts)."""
        db.add(Playground(
            id=81, org_id=org.id, name="Playground", description="Desc",
            thumbnail_image="", access_type="authenticated", published=False,
            course_uuid=None, html_content="<div></div>",
            playground_uuid="playground_session_owner", course_id=None,
            created_by=admin_user.id, creation_date="2024-01-01", update_date="2024-01-01",
        ))
        await db.commit()
        session = SimpleNamespace(
            session_uuid="session_other",
            iteration_count=0,
            max_iterations=3,
            current_html="<div></div>",
            playground_uuid="playground_session_owner",
            context=SimpleNamespace(course_uuid=None),
            message_history=[],
        )
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=session,
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session_owner",
            return_value=admin_user.id + 1,
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": True}},
        ):
            state = await client.get("/api/v1/playgrounds/generate/session/session_other")
            iterate = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session_other",
                    "playground_uuid": "playground_session_owner",
                    "message": "Refine it",
                },
            )
        assert state.status_code == 404
        assert iterate.status_code == 404

        # Fail closed when neither embedded owner nor Redis owner key exists,
        # and ensure zero AI credits are reserved.
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=session,
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session_owner",
            return_value=None,
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.reserve_ai_credit",
            new_callable=AsyncMock,
        ) as credit_mock, patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": True}},
        ):
            missing_owner_state = await client.get(
                "/api/v1/playgrounds/generate/session/session_other"
            )
            missing_owner_iterate = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session_other",
                    "playground_uuid": "playground_session_owner",
                    "message": "Refine it",
                },
            )
        assert missing_owner_state.status_code == 404
        assert missing_owner_iterate.status_code == 404
        credit_mock.assert_not_awaited()

    async def test_playground_generator_rejects_missing_session(self, client):
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=None,
        ):
            response = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "missing",
                    "playground_uuid": "playground_test",
                    "message": "Refine it",
                },
            )

        assert response.status_code == 404

    async def test_playground_generator_defaults_persists_and_iterates_learner_adaptation(
        self, client, db, org, admin_user
    ):
        playground = Playground(
            id=82,
            org_id=org.id,
            name="Adaptation Playground",
            description="Desc",
            thumbnail_image="",
            access_type="authenticated",
            published=False,
            course_uuid=None,
            html_content="<div>seed</div>",
            playground_uuid="playground_adapt",
            course_id=None,
            created_by=admin_user.id,
            creation_date="2024-01-01",
            update_date="2024-01-01",
        )
        db.add(playground)
        await db.commit()

        session_holder: dict = {}

        def _capture_session(**kwargs):
            sess = SimpleNamespace(
                session_uuid="session_adapt",
                playground_uuid=kwargs["playground_uuid"],
                iteration_count=0,
                max_iterations=10,
                current_html="<div>seed</div>",
                context=kwargs["context"],
                message_history=[],
            )
            session_holder["session"] = sess
            return sess

        # 1. Legacy API clients omitting learner_adaptation keep the old non-adaptive behavior.
        with patch("src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": True}},
        ), patch(
            "src.routers.playgrounds.playgrounds_generator._get_course_context",
            return_value=(None, None),
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.create_playground_session",
            side_effect=_capture_session,
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.generate_playground_stream",
            return_value=_single_chunk_stream(),
        ):
            start_resp = await client.post(
                "/api/v1/playgrounds/generate/start",
                json={
                    "playground_uuid": "playground_adapt",
                    "prompt": "Build an interactive fractions lab",
                    "context": {
                        "playground_name": "Adaptation Playground",
                        "playground_description": "Desc",
                    },
                },
            )
        assert start_resp.status_code == 200
        assert session_holder["session"].context.learner_adaptation.enabled is False
        playground = await db.get(Playground, 82)
        assert playground is not None
        assert playground.learner_adaptation == {
            "enabled": False,
            "levels": [],
            "target_skills": [],
        }

        # 2. Iterate with alias fields (level_labels / focus_skills) -> sanitizes, updates session & DB
        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=session_holder["session"],
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session_owner",
            return_value=admin_user.id,
        ), patch("src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": True}},
        ), patch(
            "src.routers.playgrounds.playgrounds_generator._get_course_context",
            return_value=(None, None),
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.generate_playground_stream",
            return_value=_single_chunk_stream(),
        ):
            iter_resp = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session_adapt",
                    "playground_uuid": "playground_adapt",
                    "message": "Update levels",
                    "learner_adaptation": {
                        "enabled": True,
                        "level_labels": ["  Support ", "", "Mastery", "support"],
                        "focus_skills": [" Equivalent fractions ", "  "],
                    },
                },
            )
        assert iter_resp.status_code == 200
        assert session_holder["session"].context.learner_adaptation.levels == ["Support", "Mastery"]
        assert session_holder["session"].context.learner_adaptation.target_skills == [
            "Equivalent fractions"
        ]
        playground = await db.get(Playground, 82)
        assert playground is not None
        assert playground.learner_adaptation == {
            "enabled": True,
            "levels": ["Support", "Mastery"],
            "target_skills": ["Equivalent fractions"],
        }

        # 3. In a governed organization, generator metadata mutation atomically withdraws published=True (T-04)
        from src.db.studytomy.family import StudyLearnerProfile

        db.add(
            StudyLearnerProfile(
                learner_uuid="learner_pg_gen_withdraw",
                org_id=org.id,
                user_id=admin_user.id,
                created_by_user_id=admin_user.id,
                status="active",
                control_mode="dependent",
            )
        )
        playground.published = True
        db.add(playground)
        await db.commit()

        with patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session",
            return_value=session_holder["session"],
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.get_playground_session_owner",
            return_value=admin_user.id,
        ), patch("src.routers.playgrounds.playgrounds_generator.reserve_ai_credit"), patch(
            "src.routers.playgrounds.playgrounds_generator.get_org_ai_model",
            return_value="gemini-test",
        ), patch(
            "src.services.playgrounds.playgrounds._get_user_rights",
            return_value={"playgrounds": {"action_update": True}},
        ), patch(
            "src.routers.playgrounds.playgrounds_generator._get_course_context",
            return_value=(None, None),
        ), patch(
            "src.routers.playgrounds.playgrounds_generator.generate_playground_stream",
            return_value=_single_chunk_stream(),
        ):
            withdraw_resp = await client.post(
                "/api/v1/playgrounds/generate/iterate",
                json={
                    "session_uuid": "session_adapt",
                    "playground_uuid": "playground_adapt",
                    "message": "Change adaptation settings",
                    "learner_adaptation": {
                        "enabled": True,
                        "level_labels": ["Foundation", "Extension"],
                        "focus_skills": ["Linear graphs"],
                    },
                },
            )
        assert withdraw_resp.status_code == 200
        playground = await db.get(Playground, 82)
        assert playground is not None
        assert playground.published is False
