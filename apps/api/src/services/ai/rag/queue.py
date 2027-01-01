"""Debounced indexing queue: the single entry point for keeping RAG fresh.

Callers anywhere content changes do ``enqueue(ContentRef.activity(id))`` after
their commit. Refs live in a Redis sorted set scored by when they are due;
re-enqueueing pushes the due time back, so a burst of saves is indexed once,
after the last one. An in-app consumer claims due refs (``ZREM`` makes the
claim exclusive across pods) and runs the pipeline.

Transcription costs the org AI credits, so a ref only transcribes its media
when whoever queued it asked for that: a media upload, or an admin's manual
re-index. Everything else (edits, imports, the periodic backfill) indexes what
is there and leaves untranscribed media findable by name. The flag lives in a
Redis set beside the queue and is claimed together with the ref.

Without Redis the same debounce runs in-process. ``enqueue`` never raises: a
failure to schedule indexing must never fail the save that triggered it.
"""

from __future__ import annotations

import asyncio
import logging
import os
import time
from typing import Optional

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.core.redis import get_redis_client
from src.db.courses.activities import Activity
from src.services.ai.llm.errors import log_ai_failure
from src.services.ai.rag.types import ContentRef
from src.services.utils.idle_poll import IdleBackoff

logger = logging.getLogger(__name__)

REDIS_KEY = "learnhouse:rag:due"
TRANSCRIBE_KEY = "learnhouse:rag:transcribe"
DEBOUNCE_SECONDS = 10.0
POLL_SECONDS = 2.0
JOB_TIMEOUT_SECONDS = 45 * 60

_consumer_task: Optional[asyncio.Task] = None
_idle_backoff: IdleBackoff | None = None
_children: set[asyncio.Task] = set()
# Track claimed work by the task that owns it, including a task which has
# been spawned but not had its first event-loop turn. A later edit can
# legitimately create another task for the same ref; never overwrite its flag.
_inflight: dict[asyncio.Task, tuple[str, bool]] = {}
_claim_task: Optional[asyncio.Task] = None
_stop_task: Optional[asyncio.Task] = None
_local_timers: dict[str, asyncio.TimerHandle] = {}
_local_transcribe: set[str] = set()


def concurrency() -> int:
    try:
        return max(1, int(os.environ.get("LEARNHOUSE_RAG_CONCURRENCY", "2")))
    except ValueError:
        return 2


def enqueue(ref: ContentRef, delay: float = DEBOUNCE_SECONDS, *, transcribe: bool = False) -> None:
    """Schedule a ref for indexing ``delay`` seconds from now (debounced).
    ``transcribe`` lets the run spend AI credits on media never transcribed."""
    try:
        _dispatch(ref, delay, transcribe)
    except Exception:
        logger.warning("RAG: could not schedule %s", ref.key, exc_info=True)


def index_activity(activity_id: Optional[int], *, transcribe: bool = False) -> None:
    """Re-index one activity soon. Call after committing any change to it;
    pass ``transcribe=True`` only where new media was uploaded."""
    if activity_id is not None:
        enqueue(ContentRef.activity(activity_id), transcribe=transcribe)


def index_course(course_id: Optional[int]) -> None:
    """Re-index a course's own text (description, chapters) soon."""
    if course_id is not None:
        enqueue(ContentRef.course(course_id))


async def enqueue_course(
    course_id: int, db: AsyncSession, delay: float = DEBOUNCE_SECONDS, *, transcribe: bool = False
) -> int:
    """Schedule a course's own text and all of its activities. Never raises."""
    try:
        activity_ids = (await db.execute(
            select(Activity.id).where(Activity.course_id == course_id)
        )).scalars().all()
    except Exception:
        logger.warning("RAG: could not schedule course %s", course_id, exc_info=True)
        return 0
    enqueue(ContentRef.course(course_id), delay)
    for activity_id in activity_ids:
        enqueue(ContentRef.activity(activity_id), delay, transcribe=transcribe)
    return len(activity_ids) + 1


def _dispatch(ref: ContentRef, delay: float, transcribe: bool = False) -> None:
    client = get_redis_client()
    if client is not None:
        # Flag first, so a consumer never claims the ref without it.
        if transcribe:
            client.sadd(TRANSCRIBE_KEY, ref.key)
        client.zadd(REDIS_KEY, {ref.key: time.time() + delay})
        if _idle_backoff is not None:
            _idle_backoff.wake()
        return
    if transcribe:
        _local_transcribe.add(ref.key)
    _schedule_local(ref, delay)


def _schedule_local(ref: ContentRef, delay: float) -> None:
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        return
    previous = _local_timers.pop(ref.key, None)
    if previous is not None:
        previous.cancel()

    def fire() -> None:
        _local_timers.pop(ref.key, None)
        transcribe = ref.key in _local_transcribe
        _local_transcribe.discard(ref.key)
        _spawn(ref, transcribe=transcribe)

    _local_timers[ref.key] = loop.call_later(delay, fire)


def _spawn(ref: ContentRef, sem: Optional[asyncio.Semaphore] = None, *, transcribe: bool = False) -> None:
    task = asyncio.create_task(_run(ref, transcribe=transcribe))
    _children.add(task)
    _inflight[task] = (ref.key, transcribe)

    def finished(done: asyncio.Task) -> None:
        _children.discard(done)
        _inflight.pop(done, None)
        # Even cancellation before _run's first instruction returns its slot.
        if sem is not None:
            sem.release()

    task.add_done_callback(finished)


async def _run(ref: ContentRef, *, transcribe: bool = False) -> None:
    from src.services.ai.rag.pipeline import run

    try:
        await asyncio.wait_for(run(ref, transcribe=transcribe), timeout=JOB_TIMEOUT_SECONDS)
    except asyncio.CancelledError:
        raise
    except Exception as e:
        log_ai_failure(logger, e, "RAG: indexing failed for %s", ref.key)


def _claim_due(client) -> tuple[tuple[str, bool] | None, float | None]:
    """Claim one due ref, or return the earliest known future deadline."""
    now = time.time()
    for member, score in client.zrangebyscore(REDIS_KEY, 0, "+inf", start=0, num=5, withscores=True):
        if score > now:
            return None, score
        key = member.decode() if isinstance(member, (bytes, bytearray)) else member
        if client.zrem(REDIS_KEY, key):
            return (key, bool(client.srem(TRANSCRIBE_KEY, key))), None
    return None, None


async def _consumer_loop() -> None:
    global _idle_backoff, _claim_task
    client = get_redis_client()
    if client is None:
        return
    sem = asyncio.Semaphore(concurrency())
    backoff = _idle_backoff = IdleBackoff(POLL_SECONDS)
    failures = 0
    try:
        while True:
            await sem.acquire()
            # Cancelling an await of to_thread does not stop the thread.
            # Own its result separately until the consumer hands it over
            # synchronously to _spawn, or shutdown collects the actual claim.
            claim = _claim_task = asyncio.create_task(asyncio.to_thread(_claim_due, client))
            try:
                claimed, next_due = await asyncio.shield(claim)
                _claim_task = None
                failures = 0
            except asyncio.CancelledError:
                # Leave the live claim task recorded for stop_consumer.
                sem.release()
                raise
            except Exception as e:
                _claim_task = None
                failures += 1
                (logger.error if failures >= 3 else logger.warning)("RAG consumer: poll error: %s", e)
                sem.release()
                await asyncio.sleep(POLL_SECONDS)
                continue
            ref = ContentRef.parse(claimed[0]) if claimed else None
            if ref is None:
                sem.release()
                await backoff.idle(until_due=next_due - time.time() if next_due is not None else None)
                continue
            backoff.found()
            _spawn(ref, sem, transcribe=claimed[1])
    finally:
        if _idle_backoff is backoff:
            _idle_backoff = None


def start_consumer() -> None:
    """Start the in-app consumer (call from app startup). No-op without Redis."""
    global _consumer_task
    if get_redis_client() is None:
        return
    # Never start a new poller while a previous claim/stop owns a result.
    if _claim_task is not None or (_stop_task is not None and not _stop_task.done()):
        return
    if _consumer_task is None or _consumer_task.done():
        _consumer_task = asyncio.create_task(_consumer_loop())


async def _stop() -> None:
    global _consumer_task, _claim_task
    for timer in _local_timers.values():
        timer.cancel()
    _local_timers.clear()
    _local_transcribe.clear()

    # Stop our only consumer before returning any refs to Redis: a still
    # running claim can otherwise steal its own freshly requeued work.
    consumer = _consumer_task
    if consumer is not None:
        consumer.cancel()
        try:
            await consumer
        except asyncio.CancelledError:
            pass
        except Exception:
            logger.warning("RAG: consumer failed while stopping", exc_info=True)
        _consumer_task = None

    requeue: dict[str, bool] = {}

    def remember(key: str, transcribe: bool) -> None:
        requeue[key] = requeue.get(key, False) or transcribe

    # Retrieve a claim taken by the actual Redis thread but not handed to
    # a child. The production Redis client has finite socket/connect
    # timeouts and _claim_due has a bounded candidate count. Do not abandon
    # its result on cancellation of the consumer's asyncio await.
    claim = _claim_task
    if claim is not None:
        try:
            claimed, _ = await asyncio.shield(claim)
            if claimed is not None and ContentRef.parse(claimed[0]) is not None:
                remember(*claimed)
        except Exception:
            logger.warning("RAG: outstanding claim failed during shutdown", exc_info=True)
        finally:
            _claim_task = None

    # Snapshot before cancelling, but only return unfinished tasks that
    # were actually cancelled; a completed index is not a pending job.
    active = {task: work for task, work in _inflight.items() if not task.done()}
    for task in active:
        task.cancel()
    if active:
        await asyncio.gather(*active, return_exceptions=True)
        for task, work in active.items():
            if task.cancelled():
                remember(*work)

    client = get_redis_client()
    if client is not None and requeue:
        try:
            transcribing = [key for key, transcribe in requeue.items() if transcribe]
            if transcribing:
                client.sadd(TRANSCRIBE_KEY, *transcribing)
            # A newer save might already have debounced the same ref. Keep
            # that existing due time and OR the transcription permission.
            client.zadd(REDIS_KEY, {key: time.time() for key in requeue}, nx=True)
        except Exception:
            logger.warning("RAG: could not requeue in-flight refs", exc_info=True)


async def stop_consumer() -> None:
    """Stop consuming and hand unfinished work back once, even on cancel."""
    global _stop_task
    if _stop_task is None or _stop_task.done():
        _stop_task = asyncio.create_task(_stop())
    shutdown = _stop_task
    try:
        await asyncio.shield(shutdown)
    except asyncio.CancelledError:
        # A caller aborting the shutdown wait must not abandon the actual
        # Redis claim/handoff. Complete the single shared cleanup first.
        await asyncio.shield(shutdown)
        raise
