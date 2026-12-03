import asyncio
from contextlib import aclosing

from pydantic_ai.models.function import FunctionModel

from src.services.ai.llm import client


async def test_stream_delivers_first_delta_before_waiting_for_more(monkeypatch):
    async def stream(_messages, _info):
        yield "first"
        yield " second"
        await asyncio.sleep(0.2)
        yield " third"

    monkeypatch.setattr(client, "build_model", lambda _name: FunctionModel(stream_function=stream))
    async with aclosing(client.generate_stream(model_name="fixture", user_prompt="synthetic")) as response:
        assert await anext(response) == "first"
        remainder = [chunk async for chunk in response]
    assert "".join(remainder) == " second third"


async def test_closing_batch_stream_cancels_pending_provider_read():
    finished = asyncio.Event()

    async def stream():
        try:
            yield "first"
            yield " second"
            await asyncio.Event().wait()
        finally:
            finished.set()

    async with aclosing(client._first_then_batched(stream(), window=0.01)) as response:
        assert await anext(response) == "first"
        assert await anext(response) == " second"
    assert finished.is_set()
