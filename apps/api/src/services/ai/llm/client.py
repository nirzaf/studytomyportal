"""Unified, provider-neutral generation helpers.

All AI text generation in the backend goes through ``generate`` / ``generate_stream`` so the
underlying provider is a config concern, not a code concern. These wrap Pydantic AI's
``Agent`` and translate the app's stored message/attachment formats into Pydantic AI types.
"""

from __future__ import annotations

import asyncio
import base64
from contextlib import aclosing
import logging
from typing import Any, AsyncGenerator, AsyncIterator, Optional, Sequence, Type, Union

from pydantic_ai import Agent
from pydantic_ai.messages import (
    SystemPromptPart,
    BinaryContent,
    DocumentUrl,
    ImageUrl,
    ModelMessage,
    ModelRequest,
    ModelResponse,
    TextPart,
    UserPromptPart,
    VideoUrl,
)
from pydantic_ai.settings import ModelSettings

from src.services.ai.llm.provider import build_model

logger = logging.getLogger(__name__)

# Per-request timeouts (seconds). Mirrors the previous hand-rolled asyncio timeouts.
DEFAULT_TIMEOUT = 60.0
STREAM_TIMEOUT = 90.0
STREAM_BATCH_SECONDS = 0.1

# A single user turn: a prompt string plus optional multimodal parts (images/docs/video).
UserPrompt = Union[str, Sequence[Any]]


def to_message_history(stored: Any) -> list[ModelMessage]:
    """Convert stored chat history into Pydantic AI ``ModelMessage`` objects.

    Accepts the Redis JSON format (``[{"role": "user"|"model", "content": str}, ...]``) and
    the legacy object format (``msg.type``/``msg.content``). Unknown entries are skipped.
    """
    messages: list[ModelMessage] = []
    if not stored:
        return messages

    items = getattr(stored, "messages", stored)
    for msg in items:
        if isinstance(msg, dict) and "role" in msg and "content" in msg:
            role, content = msg["role"], msg["content"]
        elif hasattr(msg, "type") and hasattr(msg, "content"):
            role = "user" if msg.type == "human" else "model"
            content = msg.content
        else:
            continue

        if not content:
            continue
        if role == "user":
            messages.append(ModelRequest(parts=[UserPromptPart(content=content)]))
        else:
            messages.append(ModelResponse(parts=[TextPart(content=content)]))
    return messages


def attachments_to_parts(attachments: Any) -> list:
    """Convert ``AttachmentData``-like objects into Pydantic AI multimodal parts.

    Replaces the Gemini-specific ``inline_data``/``file_data`` dicts. Note: video/YouTube and
    URL-based documents are only honored by providers that support them (e.g. Gemini); other
    providers will ignore or reject them, an inherent provider capability difference.
    """
    parts: list = []
    for att in attachments or []:
        a_type = getattr(att, "type", None)
        url = getattr(att, "url", None)
        b64 = getattr(att, "content_base64", None)
        mime = getattr(att, "mime_type", None)

        if a_type == "youtube" and url:
            parts.append(VideoUrl(url=url))
        elif a_type in ("image", "file") and b64 and mime:
            # content_base64 is user-supplied; a malformed/truncated value would
            # raise binascii.Error and surface as an unhandled 500. Skip the bad
            # attachment instead of crashing the whole request.
            try:
                decoded = base64.b64decode(b64)
            except Exception:
                logger.warning("Skipping attachment with invalid base64 content")
                continue
            parts.append(BinaryContent(data=decoded, media_type=mime))
        elif a_type == "image" and url:
            parts.append(ImageUrl(url=url))
        elif a_type == "file" and url:
            parts.append(DocumentUrl(url=url))
    return parts


def _history_with_system(history: Any, system_prompt: Optional[str]) -> Optional[list[ModelMessage]]:
    """Stored history as model messages, led by the system prompt.

    Pydantic AI only injects ``system_prompt`` when ``message_history`` is
    empty. Every follow-up turn of a chat therefore used to run without its
    instructions or retrieved course context. Putting the prompt at the head
    of the history keeps it on every turn.
    """
    messages = to_message_history(history)
    if not messages:
        return None
    if system_prompt:
        messages.insert(0, ModelRequest(parts=[SystemPromptPart(content=system_prompt)]))
    return messages


def _settings(
    max_tokens: Optional[int], temperature: Optional[float], timeout: float
) -> ModelSettings:
    settings: dict = {"timeout": timeout}
    if max_tokens is not None:
        settings["max_tokens"] = max_tokens
    if temperature is not None:
        settings["temperature"] = temperature
    return ModelSettings(**settings)


def _agent(model_name: str, system_prompt: Optional[str], output_type: Any) -> Agent:
    return Agent(
        build_model(model_name),
        output_type=output_type,
        system_prompt=system_prompt or (),
    )


async def generate(
    *,
    model_name: str,
    user_prompt: UserPrompt,
    system_prompt: Optional[str] = None,
    history: Any = None,
    output_type: Type[Any] = str,
    max_tokens: Optional[int] = None,
    temperature: Optional[float] = None,
    timeout: float = DEFAULT_TIMEOUT,
    retries: int | None = None,
) -> Any:
    """Run a single (non-streaming) generation.

    Returns plain text when ``output_type`` is ``str``, or a validated instance of
    ``output_type`` (a Pydantic model) for structured output.
    """
    agent = _agent(model_name, system_prompt, output_type)
    settings = _settings(max_tokens, temperature, timeout)
    # Luna Chat Completions supports function-call output only without reasoning.
    # Keep plain text, other models/providers and compatible gateways unchanged.
    from pydantic_ai.models.openai import OpenAIChatModel
    if (
        model_name == "gpt-6-luna"
        and output_type is not str
        and isinstance(agent.model, OpenAIChatModel)
        and str(agent.model.client.base_url) == "https://api.openai.com/v1/"
    ):
        settings["openai_reasoning_effort"] = "none"
    result = await agent.run(
        user_prompt,
        message_history=_history_with_system(history, system_prompt),
        model_settings=settings,
        retries=retries,
    )
    return result.output


async def generate_stream(
    *,
    model_name: str,
    user_prompt: UserPrompt,
    system_prompt: Optional[str] = None,
    history: Any = None,
    max_tokens: Optional[int] = None,
    temperature: Optional[float] = None,
    timeout: float = STREAM_TIMEOUT,
) -> AsyncGenerator[str, None]:
    """Stream text deltas for a single generation, yielding chunks as they arrive."""
    agent = _agent(model_name, system_prompt, str)
    async with agent.run_stream(
        user_prompt,
        message_history=_history_with_system(history, system_prompt),
        model_settings=_settings(max_tokens, temperature, timeout),
    ) as result:
        async with (
            aclosing(result.stream_text(delta=True, debounce_by=None)) as deltas,
            aclosing(_first_then_batched(deltas, window=STREAM_BATCH_SECONDS)) as chunks,
        ):
            async for chunk in chunks:
                yield chunk


async def _first_then_batched(deltas: AsyncIterator[str], *, window: float) -> AsyncGenerator[str, None]:
    """Forward the first delta immediately and batch the rest in bounded windows.

    Adapted from LearnHouse #1381 (AGPL-3.0).
    """
    try:
        first = await anext(deltas)
    except StopAsyncIteration:
        return
    yield first

    clock = asyncio.get_running_loop()
    pending: asyncio.Future[str] | None = None
    buffer: list[str] = []
    deadline: float | None = None
    try:
        while True:
            if pending is None:
                pending = asyncio.ensure_future(anext(deltas))
            timeout = max(0, deadline - clock.time()) if deadline is not None else None
            ready, _ = await asyncio.wait({pending}, timeout=timeout)
            if ready:
                finished, pending = pending, None
                try:
                    buffer.append(finished.result())
                except StopAsyncIteration:
                    break
                if deadline is None:
                    deadline = clock.time() + window
            if deadline is not None and clock.time() >= deadline:
                yield "".join(buffer)
                buffer.clear()
                deadline = None
        if buffer:
            yield "".join(buffer)
    finally:
        if pending is not None:
            pending.cancel()
            await asyncio.gather(pending, return_exceptions=True)
