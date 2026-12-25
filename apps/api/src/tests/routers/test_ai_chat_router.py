"""Behavioral tests for src/routers/ai/ai.py.

Covers:
- The two non-streaming endpoints that `return await <service>(...)` (lines 58, 83).
- The editor_chat_event_generator refund-in-finally path (lines 303, 408-421).

External I/O is fully mocked. Handler functions are called directly with an
AsyncMock db_session and a fake current_user. No network, no app spin-up.
"""

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from src.routers.ai import ai as ai_router
from src.services.ai.schemas.ai import (
    SendActivityAIChatMessage,
    StartActivityAIChatSession,
)


@pytest.mark.parametrize(("route", "prepare", "events"), [
    ("api_ai_start_activity_chat_session_stream", "ai_start_activity_chat_session_stream", "activity_chat_event_generator"),
    ("api_ai_send_activity_chat_message_stream", "ai_send_activity_chat_message_stream", "activity_chat_event_generator"),
    ("api_editor_ai_start_chat_session_stream", "editor_ai_start_chat_session_stream", "editor_chat_event_generator"),
    ("api_editor_ai_send_message_stream", "editor_ai_send_message_stream", "editor_chat_event_generator"),
])
async def test_chat_releases_request_session_before_body(monkeypatch, route, prepare, events):
    db = AsyncMock()
    prepared = {
        "chat_session": {"aichat_uuid": "synthetic-chat", "message_history": []},
        "activity": SimpleNamespace(activity_uuid="synthetic-activity"),
        "course": SimpleNamespace(org_id=1, course_uuid="synthetic-course"),
        "user_message": "synthetic", "ai_friendly_text": "", "message": "", "system_prompt": "",
        "ai_model": "synthetic-model",
    }
    prepare_context = AsyncMock(return_value=prepared)
    monkeypatch.setattr(ai_router, prepare, prepare_context)

    async def stream(*_args, **_kwargs):
        db.close.assert_awaited_once()
        yield "data: synthetic\n\n"

    monkeypatch.setattr(ai_router, events, stream)
    response = await getattr(ai_router, route)(object(), object(), SimpleNamespace(id=9), db)
    prepare_context.assert_awaited_once()
    assert response.media_type == "text/event-stream"
    assert [chunk async for chunk in response.body_iterator] == ["data: synthetic\n\n"]


# ---------------------------------------------------------------------------
# Non-streaming endpoints: return await <service>(...)  (lines 58, 83)
# ---------------------------------------------------------------------------


class TestNonStreamingEndpoints:
    async def test_start_activity_chat_session_returns_awaited_result(self):
        request = MagicMock()
        db_session = AsyncMock()
        current_user = MagicMock()
        chat_obj = StartActivityAIChatSession(activity_uuid="act_1", message="hi")

        sentinel = object()
        with patch.object(
            ai_router,
            "ai_start_activity_chat_session",
            new_callable=AsyncMock,
            return_value=sentinel,
        ) as svc:
            result = await ai_router.api_ai_start_activity_chat_session(
                request, chat_obj, current_user, db_session
            )

        assert result is sentinel
        svc.assert_awaited_once_with(request, chat_obj, current_user, db_session)

    async def test_send_activity_chat_message_returns_awaited_result(self):
        request = MagicMock()
        db_session = AsyncMock()
        current_user = MagicMock()
        chat_obj = SendActivityAIChatMessage(
            aichat_uuid="chat_1", activity_uuid="act_1", message="hi"
        )

        sentinel = object()
        with patch.object(
            ai_router,
            "ai_send_activity_chat_message",
            new_callable=AsyncMock,
            return_value=sentinel,
        ) as svc:
            result = await ai_router.api_ai_send_activity_chat_message(
                request, chat_obj, current_user, db_session
            )

        assert result is sentinel
        svc.assert_awaited_once_with(request, chat_obj, current_user, db_session)


# ---------------------------------------------------------------------------
# editor_chat_event_generator refund-in-finally  (lines 303, 408-421)
# ---------------------------------------------------------------------------


async def _drain(gen):
    return [chunk async for chunk in gen]


async def test_activity_chat_sends_lesson_sources_before_the_answer():
    import json

    async def provider():
        yield "See page 4."

    sources = [{"source_type": "lesson", "title": "Motion"}, {"source_type": "pdf", "locator": {"page": 4}}]
    with patch.object(ai_router, "save_message_to_history"), patch.object(
        ai_router, "track_ai_message", new_callable=AsyncMock,
    ), patch.object(
        ai_router, "generate_follow_up_suggestions", new_callable=AsyncMock, return_value=[],
    ):
        events = await _drain(ai_router.activity_chat_event_generator(
            provider(), "chat_1", "act_1", "question", "lesson", "model", sources=sources,
        ))

    kinds = [json.loads(event.removeprefix("data: "))["type"] for event in events]
    assert kinds == ["start", "sources", "chunk", "done"]
    assert json.loads(events[1].removeprefix("data: "))["sources"] == sources


def test_activity_chat_sources_never_raise():
    assert ai_router._activity_chat_sources({}) == [{
        "course_uuid": None, "course_name": None, "activity_uuid": None, "activity_name": None,
        "title": None, "source_type": "lesson", "context_limited": False,
    }]
    with patch.object(ai_router, "lesson_sources", side_effect=RuntimeError("bad lesson")):
        assert ai_router._activity_chat_sources({"ai_friendly_text": "x"}) is None


async def test_activity_chat_reports_unconfigured_text_provider_and_refunds():
    async def missing_provider():
        raise ai_router.AINotConfiguredError("provider configuration details")
        yield  # pragma: no cover

    with patch("src.security.features_utils.usage.refund_ai_credit") as refund:
        events = await _drain(ai_router.activity_chat_event_generator(
            missing_provider(), "chat_1", "act_1", "question", "lesson", "model", org_id=3,
        ))

    assert "a text AI provider is not configured" in events[-1]
    assert "provider configuration details" not in events[-1]
    refund.assert_called_once_with(3, 1)


class TestEditorChatEventGeneratorRefund:
    async def test_refund_called_when_stream_raises(self):
        """Upstream stream raises -> error event emitted and refund issued."""

        async def failing_stream():
            if False:
                yield ""  # pragma: no cover - make this an async generator
            raise RuntimeError("model exploded")

        with patch.object(
            ai_router, "refund_ai_credit"
        ) as refund, patch.object(
            ai_router, "save_message_to_history"
        ), patch.object(
            ai_router,
            "generate_follow_up_suggestions",
            new_callable=AsyncMock,
            return_value=[],
        ):
            events = await _drain(
                ai_router.editor_chat_event_generator(
                    failing_stream(),
                    aichat_uuid="chat_1",
                    activity_uuid="act_1",
                    user_message="hi",
                    ai_friendly_text="ctx",
                    ai_model="gemini-2.5-flash",
                    org_id=42,
                )
            )

        # error event emitted (lines 412-415)
        assert any('"type": "error"' in e for e in events)
        # refund issued in finally (line 417-419)
        refund.assert_called_once_with(42, 1)

    async def test_refund_called_on_empty_response(self):
        """Stream produces nothing -> refund because full_response is empty."""

        async def empty_stream():
            if False:
                yield ""  # pragma: no cover
            return

        with patch.object(
            ai_router, "refund_ai_credit"
        ) as refund, patch.object(
            ai_router, "save_message_to_history"
        ), patch.object(
            ai_router,
            "generate_follow_up_suggestions",
            new_callable=AsyncMock,
            return_value=[],
        ):
            await _drain(
                ai_router.editor_chat_event_generator(
                    empty_stream(),
                    aichat_uuid="chat_1",
                    activity_uuid="act_1",
                    user_message="hi",
                    ai_friendly_text="ctx",
                    ai_model="gemini-2.5-flash",
                    org_id=7,
                )
            )

        refund.assert_called_once_with(7, 1)

    async def test_no_refund_on_successful_nonempty_stream(self):
        """Stream produced content and succeeded -> no refund."""

        async def good_stream():
            yield "Hello "
            yield "world"

        with patch.object(
            ai_router, "refund_ai_credit"
        ) as refund, patch.object(
            ai_router, "save_message_to_history"
        ), patch.object(
            ai_router,
            "generate_follow_up_suggestions",
            new_callable=AsyncMock,
            return_value=[],
        ):
            events = await _drain(
                ai_router.editor_chat_event_generator(
                    good_stream(),
                    aichat_uuid="chat_1",
                    activity_uuid="act_1",
                    user_message="hi",
                    ai_friendly_text="ctx",
                    ai_model="gemini-2.5-flash",
                    org_id=99,
                )
            )

        refund.assert_not_called()
        assert any('"type": "done"' in e for e in events)

    async def test_cancelled_error_refunds_and_reraises(self):
        """CancelledError path (lines 407-411) refunds then re-raises."""
        import asyncio

        async def cancelling_stream():
            if False:
                yield ""  # pragma: no cover
            raise asyncio.CancelledError()

        with patch.object(
            ai_router, "refund_ai_credit"
        ) as refund, patch.object(
            ai_router, "save_message_to_history"
        ), patch.object(
            ai_router,
            "generate_follow_up_suggestions",
            new_callable=AsyncMock,
            return_value=[],
        ):
            with pytest.raises(asyncio.CancelledError):
                await _drain(
                    ai_router.editor_chat_event_generator(
                        cancelling_stream(),
                        aichat_uuid="chat_1",
                        activity_uuid="act_1",
                        user_message="hi",
                        ai_friendly_text="ctx",
                        ai_model="gemini-2.5-flash",
                        org_id=5,
                    )
                )

        refund.assert_called_once_with(5, 1)

    async def test_no_refund_when_org_id_none(self):
        """org_id None -> finally block must not attempt refund (line 417 guard)."""

        async def failing_stream():
            if False:
                yield ""  # pragma: no cover
            raise RuntimeError("boom")

        with patch.object(
            ai_router, "refund_ai_credit"
        ) as refund, patch.object(
            ai_router, "save_message_to_history"
        ), patch.object(
            ai_router,
            "generate_follow_up_suggestions",
            new_callable=AsyncMock,
            return_value=[],
        ):
            await _drain(
                ai_router.editor_chat_event_generator(
                    failing_stream(),
                    aichat_uuid="chat_1",
                    activity_uuid="act_1",
                    user_message="hi",
                    ai_friendly_text="ctx",
                    ai_model="gemini-2.5-flash",
                    org_id=None,
                )
            )

        refund.assert_not_called()

    async def test_refund_failure_swallowed(self):
        """A failing refund (lines 420-421) must not break the generator."""

        async def failing_stream():
            if False:
                yield ""  # pragma: no cover
            raise RuntimeError("boom")

        with patch.object(
            ai_router,
            "refund_ai_credit",
            side_effect=RuntimeError("refund down"),
        ), patch.object(
            ai_router, "save_message_to_history"
        ), patch.object(
            ai_router,
            "generate_follow_up_suggestions",
            new_callable=AsyncMock,
            return_value=[],
        ):
            # should not raise despite refund failing
            events = await _drain(
                ai_router.editor_chat_event_generator(
                    failing_stream(),
                    aichat_uuid="chat_1",
                    activity_uuid="act_1",
                    user_message="hi",
                    ai_friendly_text="ctx",
                    ai_model="gemini-2.5-flash",
                    org_id=11,
                )
            )

        assert any('"type": "error"' in e for e in events)


async def test_activity_disconnect_after_chunk_saves_once_and_closes_provider(monkeypatch):
    from starlette.requests import ClientDisconnect

    ended = AsyncMock()
    history = MagicMock()
    monkeypatch.setattr(ai_router, "save_message_to_history", history)

    async def provider():
        try:
            yield "Partial explanation"
            pytest.fail("Read another chunk after disconnect")
        finally:
            await ended()

    async def send(message):
        if b'"type": "chunk"' in message.get("body", b""):
            raise OSError("client disconnected")

    frames = ai_router.activity_chat_event_generator(provider(), "chat", "activity", "why", "", "model", 3)
    with patch("src.security.features_utils.usage.refund_ai_credit") as refund:
        response = ai_router.ActivityChatStream(frames, org_id=3)
        with pytest.raises(ClientDisconnect):
            await response({"type": "http", "asgi": {"spec_version": "2.4"}}, AsyncMock(), send)
    ended.assert_awaited_once()
    history.assert_called_once()
    assert history.call_args.args[2] == "Partial explanation"
    refund.assert_not_called()


async def test_activity_disconnect_before_body_refunds_once(monkeypatch):
    from starlette.requests import ClientDisconnect

    history = MagicMock()
    monkeypatch.setattr(ai_router, "save_message_to_history", history)

    async def provider():
        pytest.fail("Provider started after disconnect")
        yield

    async def send(message):
        raise OSError("client disconnected")

    frames = ai_router.activity_chat_event_generator(provider(), "chat", "activity", "why", "", "model", 3)
    with patch("src.security.features_utils.usage.refund_ai_credit") as refund:
        response = ai_router.ActivityChatStream(frames, org_id=3)
        with pytest.raises(ClientDisconnect):
            await response({"type": "http", "asgi": {"spec_version": "2.4"}}, AsyncMock(), send)
    refund.assert_called_once_with(3, 1)
    history.assert_not_called()


async def test_activity_disconnect_after_done_keeps_one_completed_turn(monkeypatch):
    from starlette.requests import ClientDisconnect

    history = MagicMock()
    monkeypatch.setattr(ai_router, "save_message_to_history", history)
    monkeypatch.setattr(ai_router, "track_ai_message", AsyncMock())

    async def provider():
        yield "Complete explanation"

    async def send(message):
        if b'"type": "done"' in message.get("body", b""):
            assert history.call_count == 1
            raise OSError("client disconnected")

    frames = ai_router.activity_chat_event_generator(provider(), "chat", "activity", "why", "", "model", 3)
    with patch("src.security.features_utils.usage.refund_ai_credit") as refund:
        response = ai_router.ActivityChatStream(frames, org_id=3)
        with pytest.raises(ClientDisconnect):
            await response({"type": "http", "asgi": {"spec_version": "2.4"}}, AsyncMock(), send)
    history.assert_called_once()
    refund.assert_not_called()


async def test_legacy_activity_disconnect_closes_provider_in_original_task(monkeypatch):
    import asyncio
    from anyio import Event, sleep_forever

    emitted = Event()
    tasks = []
    history = MagicMock()
    monkeypatch.setattr(ai_router, "save_message_to_history", history)

    async def provider():
        tasks.append(asyncio.current_task())
        try:
            yield "Partial explanation"
        finally:
            await asyncio.sleep(0)
            tasks.append(asyncio.current_task())

    async def send(message):
        if b'"type": "chunk"' in message.get("body", b""):
            emitted.set()
            await sleep_forever()

    async def receive():
        await emitted.wait()
        return {"type": "http.disconnect"}

    frames = ai_router.activity_chat_event_generator(provider(), "chat", "activity", "why", "", "model", 3)
    with patch("src.security.features_utils.usage.refund_ai_credit") as refund:
        await ai_router.ActivityChatStream(frames, org_id=3)(
            {"type": "http", "asgi": {"spec_version": "2.3"}}, receive, send
        )
    assert len(tasks) == 2 and tasks[0] is tasks[1]
    history.assert_called_once()
    refund.assert_not_called()
