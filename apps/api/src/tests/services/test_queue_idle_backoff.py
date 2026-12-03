import asyncio
from unittest.mock import MagicMock

import pytest

from src.services.utils import caption_jobs, hls_jobs


@pytest.mark.parametrize("worker", [caption_jobs, hls_jobs])
async def test_local_enqueue_interrupts_idle_wait(worker, monkeypatch):
    waiting = asyncio.Event()
    consumed = asyncio.Event()
    queued = []
    polls = 0
    loop = asyncio.get_running_loop()

    def pop(_key):
        nonlocal polls
        polls += 1
        if polls == 1:
            loop.call_soon_threadsafe(waiting.set)
        elif queued:
            loop.call_soon_threadsafe(consumed.set)
            raise asyncio.CancelledError
        return None

    redis = MagicMock(lpop=pop, rpush=lambda _key, item: queued.append(item))
    monkeypatch.setattr(worker, "get_redis_client", lambda: redis)
    monkeypatch.setattr(hls_jobs, "hls_enabled", lambda: True)
    consumer = asyncio.create_task(worker._consumer_loop(poll_seconds=20))
    try:
        await asyncio.wait_for(waiting.wait(), timeout=1)
        worker.enqueue("activity_synthetic")
        await asyncio.wait_for(consumed.wait(), timeout=1)
    finally:
        consumer.cancel()
        await asyncio.gather(consumer, return_exceptions=True)
    assert queued == ["activity_synthetic"]


async def test_backoff_is_capped_by_maximum_and_known_deadline(monkeypatch):
    from src.services.utils.idle_poll import IdleBackoff

    waits = []

    async def timeout(waiter, timeout):
        waiter.close()
        waits.append(timeout)
        raise TimeoutError

    monkeypatch.setattr(asyncio, "wait_for", timeout)
    backoff = IdleBackoff(2)
    for _ in range(7):
        await backoff.idle()
    await backoff.idle(until_due=3)
    backoff.found()
    await backoff.idle()
    assert waits == [2, 4, 8, 16, 30, 30, 30, 3, 2]
