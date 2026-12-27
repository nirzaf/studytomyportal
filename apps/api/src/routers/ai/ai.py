import json
import logging
from uuid import UUID

from anyio import CancelScope
from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import StreamingResponse
from sqlmodel.ext.asyncio.session import AsyncSession

from src.services.ai.ai import (
    track_ai_message,
    ai_send_activity_chat_message,
    ai_start_activity_chat_session,
    ai_start_activity_chat_session_stream,
    ai_send_activity_chat_message_stream,
)
from src.services.ai.editor import (
    editor_ai_start_chat_session_stream,
    editor_ai_send_message_stream,
)
from src.services.ai.base import ask_ai_stream, save_message_to_history, generate_follow_up_suggestions
from src.services.ai.lesson_context import lesson_sources
from src.services.ai.llm import AINotConfiguredError
from src.services.ai.llm.errors import ai_error_message, log_ai_failure
from src.services.ai.learning_generation import start_learning_surface
from src.services.ai.learning_actions import apply_learning_action
from src.services.ai.learning_practice import get_learning_availability, recover_learning_surface
from src.services.ai.study_cards import StudyCardRequest, StudyCardResponse, create_study_card
from src.services.ai.schemas.ai import (
    ActivityAIChatSessionResponse,
    SendActivityAIChatMessage,
    StartActivityAIChatSession,
)
from src.services.ai.schemas.editor import (
    CONTENT_START_MARKER,
    CONTENT_END_MARKER,
    StartEditorAIChatSession,
    SendEditorAIChatMessage,
)
from src.services.ai.schemas.learning_surface import ActionRequest, LearningAvailability, LearningSurface, StartLearningSurface
from src.core.events.database import get_db_session
from src.db.users import PublicUser
from src.security.auth import get_authenticated_user, resolve_acting_user_id

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/stream/start/learning_surface")
async def api_start_learning_surface(
    request: Request,
    start: StartLearningSurface,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> StreamingResponse:
    surface = await start_learning_surface(request, db_session, current_user, start)
    event = {"type": "learning_surface", "surface": surface.model_dump(mode="json")}
    # The response contains the prepared surface only; it does not use the
    # request session while the client consumes the event.
    await db_session.close()
    return StreamingResponse(
        iter([f"data: {json.dumps(event)}\n\n"]),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


@router.get("/activity/{activity_uuid}/learning_surface", response_model=LearningAvailability)
async def api_learning_availability(
    request: Request,
    response: Response,
    activity_uuid: str,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> LearningAvailability:
    response.headers["Cache-Control"] = "no-store"
    return await get_learning_availability(request, db_session, current_user, activity_uuid)


@router.get("/activity/{activity_uuid}/learning_surface/{surface_id}", response_model=LearningSurface)
async def api_recover_learning_surface(
    request: Request,
    response: Response,
    activity_uuid: str,
    surface_id: UUID,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> LearningSurface:
    response.headers["Cache-Control"] = "no-store"
    return await recover_learning_surface(request, db_session, current_user, activity_uuid, surface_id)


@router.post("/activity/{activity_uuid}/learning_surface/actions", response_model=LearningSurface)
async def api_apply_learning_action(
    request: Request,
    response: Response,
    activity_uuid: str,
    operation: ActionRequest,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> LearningSurface:
    response.headers["Cache-Control"] = "no-store"
    return await apply_learning_action(request, db_session, current_user, activity_uuid, operation)


@router.post(
    "/activity/study_card",
    response_model=StudyCardResponse,
    summary="Create a lesson study card",
    description=(
        "Ask about a lesson and get one interactive study card chosen by the configured text model: "
        "an explanation, worked steps, a practice quiz or a native explorer, with the lesson sentences "
        "it relied on. Uses the same access, rate limit and credit rules as lesson Ask AI. Nothing is stored."
    ),
    responses={
        200: {"description": "Study card created.", "model": StudyCardResponse},
        401: {"description": "Authentication required"},
        403: {"description": "User lacks permission or AI feature disabled for this organization"},
        404: {"description": "Activity or organization not found"},
        429: {"description": "Rate limit or AI provider quota reached"},
        502: {"description": "The AI provider could not create the card"},
        503: {"description": "No text AI provider is configured"},
    },
)
async def api_ai_create_study_card(
    request: Request,
    response: Response,
    body: StudyCardRequest,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
) -> StudyCardResponse:
    response.headers["Cache-Control"] = "no-store"
    return await create_study_card(request, body, current_user, db_session)


@router.post(
    "/start/activity_chat_session",
    response_model=ActivityAIChatSessionResponse,
    summary="Start activity AI chat session",
    description="Start a new AI chat session anchored to a course activity. Returns the new session's state and initial message.",
    responses={
        200: {"description": "New AI chat session created.", "model": ActivityAIChatSessionResponse},
        401: {"description": "Authentication required"},
        403: {"description": "User lacks permission or AI feature disabled for this organization"},
        404: {"description": "Activity or organization not found"},
    },
)
async def api_ai_start_activity_chat_session(
    request: Request,
    chat_session_object: StartActivityAIChatSession,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
)-> ActivityAIChatSessionResponse:
    """
    Start a new AI Chat session with a Course Activity
    """
    return await ai_start_activity_chat_session(
        request, chat_session_object, current_user, db_session
    )


@router.post(
    "/send/activity_chat_message",
    response_model=ActivityAIChatSessionResponse,
    summary="Send activity AI chat message",
    description="Send a message to an existing AI chat session anchored to a course activity and receive the updated session state.",
    responses={
        200: {"description": "Message sent and AI response recorded.", "model": ActivityAIChatSessionResponse},
        401: {"description": "Authentication required"},
        403: {"description": "User lacks permission or AI feature disabled for this organization"},
        404: {"description": "Session or activity not found"},
    },
)
async def api_ai_send_activity_chat_message(
    request: Request,
    chat_session_object: SendActivityAIChatMessage,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
)-> ActivityAIChatSessionResponse:
    """
    Send a message to an AI Chat session with a Course Activity
    """
    return await ai_send_activity_chat_message(
        request, chat_session_object, current_user, db_session
    )


def _refund_activity_credit(org_id: int | None) -> None:
    if org_id is None:
        return
    from src.security.features_utils.usage import refund_ai_credit

    try:
        refund_ai_credit(org_id, 1)
    except Exception:
        logger.debug("AI credit refund failed", exc_info=True)


class ActivityChatStream(StreamingResponse):
    """Close the provider and settle the reservation through ASGI disconnects."""

    def __init__(self, frames, *, org_id: int | None, **kwargs):
        self.frames = frames
        self.org_id = org_id
        self.started = False
        super().__init__(self._body(), **kwargs)

    async def _body(self):
        self.started = True
        async for frame in self.frames:
            yield frame

    async def stream_response(self, send):
        # Older ASGI versions run this method in a task separate from __call__.
        # Close the iterator in the same task that advanced the provider.
        try:
            await super().stream_response(send)
        finally:
            with CancelScope(shield=True):
                await self.body_iterator.aclose()
                await self.frames.aclose()

    async def __call__(self, scope, receive, send):
        try:
            await super().__call__(scope, receive, send)
        finally:
            if not self.started:
                _refund_activity_credit(self.org_id)


def _activity_chat_sources(context: dict) -> list[dict] | None:
    """Sources are a display aid; never let them stop the answer."""
    try:
        return lesson_sources(
            context.get("course"), context.get("activity"), context.get("ai_friendly_text") or "",
        )
    except Exception:
        logger.debug("Could not describe activity chat sources", exc_info=True)
        return None


async def activity_chat_event_generator(
    stream_generator,
    aichat_uuid: str,
    activity_uuid: str,
    user_message: str,
    ai_friendly_text: str,
    ai_model: str,
    org_id: int | None = None,
    user_id: int | None = None,
    course_uuid: str | None = None,
    sources: list[dict] | None = None,
):
    """Convert async generator to SSE format with sources and follow-up suggestions.

    ``sources`` describes the lesson material the answer was given to read. It
    is sent once, before the answer text, so the learner interface can show
    where page and time mentions come from while the answer streams.

    Credits are reserved by the caller before the stream is created. If the
    stream dies before producing any model output (upstream error, client
    disconnect, cancellation) we refund one credit so a flaky connection
    doesn't silently drain the org's quota.
    """
    full_response = ""
    history_saved = False
    stream_failed = False

    def save_turn():
        save_message_to_history(
            aichat_uuid, user_message, full_response,
            user_id=user_id, course_uuid=course_uuid, org_id=org_id,
        )

    try:
        yield f"data: {json.dumps({'type': 'start', 'aichat_uuid': aichat_uuid})}\n\n"
        if sources:
            yield f"data: {json.dumps({'type': 'sources', 'sources': sources})}\n\n"

        async for chunk in stream_generator:
            full_response += chunk
            yield f"data: {json.dumps({'type': 'chunk', 'content': chunk})}\n\n"

        if full_response:
            save_turn()
            history_saved = True
            try:
                await track_ai_message(
                    org_id, user_id, "activity_chat", ai_model,
                    course_uuid=course_uuid, activity_uuid=activity_uuid,
                )
            except Exception:
                logger.debug("Activity chat analytics failed", exc_info=True)

        yield f"data: {json.dumps({'type': 'done', 'aichat_uuid': aichat_uuid, 'activity_uuid': activity_uuid})}\n\n"

        if full_response:
            follow_ups = await generate_follow_up_suggestions(
                full_response, ai_friendly_text[:1000], ai_model, user_message
            )
            if follow_ups:
                yield f"data: {json.dumps({'type': 'follow_ups', 'follow_up_suggestions': follow_ups})}\n\n"

    except (asyncio.CancelledError, GeneratorExit):
        if full_response and not history_saved and not stream_failed:
            save_turn()
        raise
    except AINotConfiguredError:
        stream_failed = True
        message = "Ask AI is unavailable because a text AI provider is not configured. Contact your administrator."
        yield f"data: {json.dumps({'type': 'error', 'message': message})}\n\n"
    except Exception as e:
        stream_failed = True
        log_ai_failure(logger, e, "Error in activity_chat_event_generator")
        message = ai_error_message(e, "An internal error occurred while processing the AI chat request.")
        yield f"data: {json.dumps({'type': 'error', 'message': message})}\n\n"
    finally:
        if not full_response or (stream_failed and not history_saved):
            _refund_activity_credit(org_id)
        with CancelScope(shield=True):
            try:
                await stream_generator.aclose()
            except Exception:
                logger.debug("Could not close activity chat provider stream", exc_info=True)


@router.post(
    "/stream/start/activity_chat_session",
    summary="Start activity AI chat session (streaming)",
    description="Start a new AI chat session for a course activity and stream the response as Server-Sent Events (SSE).",
    responses={
        200: {
            "description": "SSE stream of chat events (start, sources, chunk, done, follow_ups, error).",
            "content": {"text/event-stream": {}},
        },
        401: {"description": "Authentication required"},
        403: {"description": "User lacks permission or AI feature disabled for this organization"},
        404: {"description": "Activity or organization not found"},
    },
)
async def api_ai_start_activity_chat_session_stream(
    request: Request,
    chat_session_object: StartActivityAIChatSession,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
):
    """
    Start a new AI Chat session with streaming response (SSE).
    Returns Server-Sent Events stream.
    """
    context = await ai_start_activity_chat_session_stream(
        request, chat_session_object, current_user, db_session
    )

    # Create the streaming generator
    stream = ask_ai_stream(
        context["user_message"],
        context["chat_session"]["message_history"],
        context["ai_friendly_text"],
        context["message"],
        context["ai_model"],
    )

    response = ActivityChatStream(
        activity_chat_event_generator(
            stream,
            context["chat_session"]["aichat_uuid"],
            context["activity"].activity_uuid,
            context["user_message"],
            context["ai_friendly_text"],
            context["ai_model"],
            org_id=getattr(context.get("course", None), "org_id", None),
            user_id=resolve_acting_user_id(current_user),
            course_uuid=getattr(context.get("course", None), "course_uuid", None),
            sources=_activity_chat_sources(context),
        ),
        org_id=getattr(context.get("course", None), "org_id", None),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )
    # The prepared SSE body uses no request database session.
    await db_session.close()
    return response


@router.post(
    "/stream/send/activity_chat_message",
    summary="Send activity AI chat message (streaming)",
    description="Send a message to an existing activity AI chat session and stream the response as Server-Sent Events (SSE).",
    responses={
        200: {
            "description": "SSE stream of chat events (start, sources, chunk, done, follow_ups, error).",
            "content": {"text/event-stream": {}},
        },
        401: {"description": "Authentication required"},
        403: {"description": "User lacks permission or AI feature disabled for this organization"},
        404: {"description": "Session or activity not found"},
    },
)
async def api_ai_send_activity_chat_message_stream(
    request: Request,
    chat_session_object: SendActivityAIChatMessage,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
):
    """
    Send a message to an existing AI Chat session with streaming response (SSE).
    Returns Server-Sent Events stream.
    """
    context = await ai_send_activity_chat_message_stream(
        request, chat_session_object, current_user, db_session
    )

    # Create the streaming generator
    stream = ask_ai_stream(
        context["user_message"],
        context["chat_session"]["message_history"],
        context["ai_friendly_text"],
        context["message"],
        context["ai_model"],
    )

    response = ActivityChatStream(
        activity_chat_event_generator(
            stream,
            context["chat_session"]["aichat_uuid"],
            context["activity"].activity_uuid,
            context["user_message"],
            context["ai_friendly_text"],
            context["ai_model"],
            org_id=getattr(context.get("course", None), "org_id", None),
            user_id=resolve_acting_user_id(current_user),
            course_uuid=getattr(context.get("course", None), "course_uuid", None),
            sources=_activity_chat_sources(context),
        ),
        org_id=getattr(context.get("course", None), "org_id", None),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )
    # The prepared SSE body uses no request database session.
    await db_session.close()
    return response


# ============================================================================
# Editor AI Endpoints
# ============================================================================

import asyncio  # noqa: E402
from src.security.features_utils.usage import refund_ai_credit  # noqa: E402


async def editor_chat_event_generator(
    stream_generator,
    aichat_uuid: str,
    activity_uuid: str,
    user_message: str,
    ai_friendly_text: str,
    ai_model: str,
    org_id: int | None = None,
    user_id: int | None = None,
):
    """
    Convert async generator to SSE format for editor AI chat.
    Parses AI response to detect content modifications between markers.

    Events:
    - start: Stream started
    - chat_chunk: Regular chat text (explanation)
    - content_start: Beginning of content modification
    - content_chunk: Content to insert/replace in editor
    - content_end: End of content modification
    - done: Stream complete
    - follow_ups: Suggested follow-up actions
    - error: Error occurred
    """
    full_response = ""
    buffer = ""
    in_content_block = False
    content_buffer = ""
    stream_failed = False

    try:
        # Send start event immediately
        yield f"data: {json.dumps({'type': 'start', 'aichat_uuid': aichat_uuid})}\n\n"

        async for chunk in stream_generator:
            full_response += chunk
            buffer += chunk

            # Check for content block markers in buffer
            while True:
                if not in_content_block:
                    # Look for start marker
                    start_idx = buffer.find(CONTENT_START_MARKER)
                    if start_idx != -1:
                        # Send any text before the marker as chat
                        before_marker = buffer[:start_idx].strip()
                        if before_marker:
                            yield f"data: {json.dumps({'type': 'chat_chunk', 'content': before_marker})}\n\n"

                        # Enter content block mode
                        in_content_block = True
                        yield f"data: {json.dumps({'type': 'content_start'})}\n\n"

                        # Keep everything after the marker, stripping leading whitespace/newlines
                        remaining = buffer[start_idx + len(CONTENT_START_MARKER):]
                        buffer = remaining.lstrip('\n\r \t')
                        content_buffer = ""
                    else:
                        # No start marker found, but might be partial at end
                        # Keep last N chars in case marker spans chunks
                        safe_boundary = len(CONTENT_START_MARKER) - 1
                        if len(buffer) > safe_boundary:
                            to_send = buffer[:-safe_boundary]
                            buffer = buffer[-safe_boundary:]
                            if to_send.strip():
                                yield f"data: {json.dumps({'type': 'chat_chunk', 'content': to_send})}\n\n"
                        break
                else:
                    # We're inside a content block, look for end marker
                    end_idx = buffer.find(CONTENT_END_MARKER)
                    if end_idx != -1:
                        # Send content before the marker
                        content_before_raw = buffer[:end_idx]
                        content_before = content_before_raw.rstrip('\n\r \t')
                        logger.debug(f"Found end marker at index {end_idx}")
                        logger.debug(
                            f"Content before marker (raw length): {len(content_before_raw)}"
                        )
                        logger.debug(
                            f"Content before marker (stripped length): {len(content_before)}"
                        )
                        if content_before:
                            content_buffer += content_before
                            yield f"data: {json.dumps({'type': 'content_chunk', 'content': content_before})}\n\n"

                        # Exit content block mode - strip all whitespace from final content
                        in_content_block = False
                        final_content = content_buffer.strip()
                        logger.debug(
                            f"Sending content_end with {len(final_content)} chars"
                        )
                        yield f"data: {json.dumps({'type': 'content_end', 'full_content': final_content})}\n\n"

                        # Keep everything after the marker
                        buffer = buffer[end_idx + len(CONTENT_END_MARKER):]
                        content_buffer = ""
                    else:
                        # No end marker, stream content (keep some in buffer for safety)
                        safe_boundary = len(CONTENT_END_MARKER) - 1
                        if len(buffer) > safe_boundary:
                            to_send = buffer[:-safe_boundary]
                            buffer = buffer[-safe_boundary:]
                            content_buffer += to_send
                            yield f"data: {json.dumps({'type': 'content_chunk', 'content': to_send})}\n\n"
                        break

        # Flush remaining buffer
        if buffer.strip():
            if in_content_block:
                content_buffer += buffer
                yield f"data: {json.dumps({'type': 'content_chunk', 'content': buffer})}\n\n"
                yield f"data: {json.dumps({'type': 'content_end', 'full_content': content_buffer.strip()})}\n\n"
            else:
                yield f"data: {json.dumps({'type': 'chat_chunk', 'content': buffer})}\n\n"

        # Save the message exchange to history (and who owns the session, so
        # a follow-up turn can only continue the caller's own session)
        save_message_to_history(
            aichat_uuid, user_message, full_response,
            user_id=user_id, org_id=org_id, listed=False,
        )
        await track_ai_message(
            org_id, user_id, "editor", ai_model, activity_uuid=activity_uuid,
        )

        # Send done event
        yield f"data: {json.dumps({'type': 'done', 'aichat_uuid': aichat_uuid, 'activity_uuid': activity_uuid})}\n\n"

        # Generate follow-up suggestions
        follow_ups = await generate_follow_up_suggestions(
            full_response,
            ai_friendly_text[:1000],
            ai_model,
            user_message
        )

        if follow_ups:
            yield f"data: {json.dumps({'type': 'follow_ups', 'follow_up_suggestions': follow_ups})}\n\n"

    except asyncio.CancelledError:
        # Client disconnect / cancellation. Do NOT force a refund here: if the
        # model already produced output the credit was legitimately spent. The
        # finally block still refunds when nothing was produced (full_response
        # empty), so a disconnect *after* a full response can't be abused to
        # get free AI. Re-raise so Starlette observes the cancel.
        raise
    except Exception as e:
        stream_failed = True
        log_ai_failure(logger, e, "Error in editor_chat_event_generator")
        message = ai_error_message(e, "An internal error occurred while processing the AI request.")
        yield f"data: {json.dumps({'type': 'error', 'message': message})}\n\n"
    finally:
        if org_id is not None and (stream_failed or not full_response):
            try:
                refund_ai_credit(org_id, 1)
            except Exception:
                logger.debug("AI credit refund failed", exc_info=True)


@router.post(
    "/stream/editor/start",
    summary="Start editor AI chat session (streaming)",
    description="Start a new AI editor chat session that is aware of the current editor content. Streams the response as Server-Sent Events (SSE) and can emit content modification blocks to be inserted into the editor.",
    responses={
        200: {
            "description": "SSE stream of editor chat events (start, chat_chunk, content_start, content_chunk, content_end, done, follow_ups, error).",
            "content": {"text/event-stream": {}},
        },
        401: {"description": "Authentication required"},
        403: {"description": "User lacks permission or AI feature disabled for this organization"},
        404: {"description": "Activity or organization not found"},
    },
)
async def api_editor_ai_start_chat_session_stream(
    request: Request,
    chat_session_object: StartEditorAIChatSession,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
):
    """
    Start a new AI Editor chat session with streaming response (SSE).
    This endpoint is aware of the current editor content and can help modify it.
    """
    context = await editor_ai_start_chat_session_stream(
        chat_session_object, current_user, db_session, request
    )

    # Create the streaming generator
    stream = ask_ai_stream(
        context["user_message"],
        context["chat_session"]["message_history"],
        context["ai_friendly_text"],
        context["system_prompt"],
        context["ai_model"],
    )

    response = StreamingResponse(
        editor_chat_event_generator(
            stream,
            context["chat_session"]["aichat_uuid"],
            context["activity"].activity_uuid,
            context["user_message"],
            context["ai_friendly_text"],
            context["ai_model"],
            org_id=getattr(context.get("course", None), "org_id", None),
            user_id=resolve_acting_user_id(current_user),
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )
    # The prepared SSE body uses no request database session.
    await db_session.close()
    return response


@router.post(
    "/stream/editor/message",
    summary="Send editor AI chat message (streaming)",
    description="Send a message to an existing AI editor chat session and stream the response as Server-Sent Events (SSE). The endpoint is aware of the current editor content and can emit content modification blocks.",
    responses={
        200: {
            "description": "SSE stream of editor chat events (start, chat_chunk, content_start, content_chunk, content_end, done, follow_ups, error).",
            "content": {"text/event-stream": {}},
        },
        401: {"description": "Authentication required"},
        403: {"description": "User lacks permission or AI feature disabled for this organization"},
        404: {"description": "Session or activity not found"},
    },
)
async def api_editor_ai_send_message_stream(
    request: Request,
    chat_session_object: SendEditorAIChatMessage,
    current_user: PublicUser = Depends(get_authenticated_user),
    db_session: AsyncSession = Depends(get_db_session),
):
    """
    Send a message to an existing AI Editor chat session with streaming response (SSE).
    This endpoint is aware of the current editor content and can help modify it.
    """
    context = await editor_ai_send_message_stream(
        chat_session_object, current_user, db_session, request
    )

    # Create the streaming generator
    stream = ask_ai_stream(
        context["user_message"],
        context["chat_session"]["message_history"],
        context["ai_friendly_text"],
        context["system_prompt"],
        context["ai_model"],
    )

    response = StreamingResponse(
        editor_chat_event_generator(
            stream,
            context["chat_session"]["aichat_uuid"],
            context["activity"].activity_uuid,
            context["user_message"],
            context["ai_friendly_text"],
            context["ai_model"],
            org_id=getattr(context.get("course", None), "org_id", None),
            user_id=resolve_acting_user_id(current_user),
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )
    # The prepared SSE body uses no request database session.
    await db_session.close()
    return response
