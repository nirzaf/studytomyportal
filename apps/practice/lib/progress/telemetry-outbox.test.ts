import { describe, expect, test } from 'bun:test';
import type { PracticeAttemptEvent } from '@studytomy/learning-types/telemetry';
import {
  BASE_BACKOFF_MS,
  PracticeTelemetryOutbox,
  backoffDelayMs,
} from './telemetry-outbox';
import type { StorageLike } from './store';

function memoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
    removeItem: (k) => {
      data.delete(k);
    },
    key: (i) => Array.from(data.keys())[i] ?? null,
    get length() {
      return data.size;
    },
  };
}

function makeEvent(eventId: string, nowMs: number): PracticeAttemptEvent {
  return {
    schemaVersion: 1,
    eventId,
    sessionId: 'sess-1',
    actor: { kind: 'user' },
    objectiveId: 'L01-A',
    gameId: 'plank-bridge',
    score: 8,
    maxScore: 10,
    accuracy: 0.8,
    durationMs: 12_000,
    hintsUsed: 0,
    attemptsCount: 1,
    completed: true,
    clientOccurredAt: new Date(nowMs - 1_000).toISOString(),
  };
}

describe('PracticeTelemetryOutbox', () => {
  test('queues locally while offline and flushes when back online', async () => {
    const nowMs = Date.parse('2027-01-02T12:00:00Z');
    let online = false;
    const calls: string[] = [];
    const outbox = new PracticeTelemetryOutbox({
      storage: memoryStorage(),
      apiBaseUrl: 'https://lms.studytomy.com',
      now: () => nowMs,
      isOnline: () => online,
      fetcher: (async (url) => {
        calls.push(String(url));
        return new Response(
          JSON.stringify({
            schemaVersion: 1,
            results: [
              {
                eventId: '11111111-1111-4111-8111-111111111111',
                status: 'accepted',
              },
            ],
            acceptedCount: 1,
            duplicateCount: 0,
            rejectedCount: 0,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }) as typeof fetch,
    });

    outbox.enqueue(makeEvent('11111111-1111-4111-8111-111111111111', nowMs));
    const offlineFlush = await outbox.flush();
    expect(offlineFlush.skipped).toBe(true);
    expect(calls).toHaveLength(0);
    expect(outbox.getState().pending).toHaveLength(1);

    online = true;
    const onlineFlush = await outbox.flush();
    expect(onlineFlush.accepted).toBe(1);
    expect(calls).toEqual(['https://lms.studytomy.com/api/v1/practice/events:batch']);
    expect(outbox.getState().pending).toHaveLength(0);
  });

  test('retries on 503 with capped exponential backoff and clears on duplicate retry', async () => {
    let nowMs = Date.parse('2027-01-02T12:00:00Z');
    let attempt = 0;
    const evId = '22222222-2222-4222-8222-222222222222';
    const outbox = new PracticeTelemetryOutbox({
      storage: memoryStorage(),
      apiBaseUrl: 'https://lms.studytomy.com',
      now: () => nowMs,
      isOnline: () => true,
      fetcher: (async () => {
        attempt += 1;
        if (attempt === 1) return new Response('unavailable', { status: 503 });
        return new Response(
          JSON.stringify({
            schemaVersion: 1,
            results: [{ eventId: evId, status: 'duplicate' }],
            acceptedCount: 0,
            duplicateCount: 1,
            rejectedCount: 0,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }) as typeof fetch,
    });

    outbox.enqueue(makeEvent(evId, nowMs));
    const first = await outbox.flush();
    expect(first.retried).toBe(1);
    expect(outbox.getState().pending[0]?.retryCount).toBe(1);
    expect(outbox.getState().pending[0]?.nextAttemptAt).toBe(
      nowMs + BASE_BACKOFF_MS,
    );

    // Before backoff expires, flush skips the event.
    const tooSoon = await outbox.flush();
    expect(tooSoon.skipped).toBe(true);

    // After backoff expires, duplicate response removes the event cleanly.
    nowMs += backoffDelayMs(1);
    const second = await outbox.flush();
    expect(second.duplicate).toBe(1);
    expect(outbox.getState().pending).toHaveLength(0);
    expect(outbox.getState().quarantined).toHaveLength(0);
  });

  test('quarantines on HTTP 422 and on per-event rejection without blocking valid items', async () => {
    const nowMs = Date.parse('2027-01-02T12:00:00Z');
    const badId = '33333333-3333-4333-8333-333333333333';
    const goodId = '44444444-4444-4444-8444-444444444444';
    const storage = memoryStorage();

    // Case 1: HTTP 422 quarantines the batch so later events aren't blocked.
    const outbox422 = new PracticeTelemetryOutbox({
      storage,
      apiBaseUrl: 'https://lms.studytomy.com',
      now: () => nowMs,
      isOnline: () => true,
      fetcher: (async () =>
        new Response('unprocessable', { status: 422 })) as typeof fetch,
    });
    outbox422.enqueue(makeEvent(badId, nowMs));
    const res422 = await outbox422.flush();
    expect(res422.quarantined).toBe(1);
    expect(outbox422.getState().pending).toHaveLength(0);
    expect(outbox422.getState().quarantined[0]?.errorCode).toBe('HTTP_422');

    // Case 2: per-event rejected item is quarantined while accepted item clears.
    const outboxPartial = new PracticeTelemetryOutbox({
      storage: memoryStorage(),
      apiBaseUrl: 'https://lms.studytomy.com',
      now: () => nowMs,
      isOnline: () => true,
      fetcher: (async () =>
        new Response(
          JSON.stringify({
            schemaVersion: 1,
            results: [
              {
                eventId: badId,
                status: 'rejected',
                errorCode: 'INVALID_SCORE',
                message: 'Score exceeds maxScore',
              },
              { eventId: goodId, status: 'accepted' },
            ],
            acceptedCount: 1,
            duplicateCount: 0,
            rejectedCount: 1,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )) as typeof fetch,
    });
    outboxPartial.enqueue(makeEvent(badId, nowMs));
    outboxPartial.enqueue(makeEvent(goodId, nowMs));
    const resPartial = await outboxPartial.flush();
    expect(resPartial.accepted).toBe(1);
    expect(resPartial.quarantined).toBe(1);
    expect(outboxPartial.getState().pending).toHaveLength(0);
    expect(outboxPartial.getState().quarantined[0]?.errorCode).toBe(
      'INVALID_SCORE',
    );
  });

  test('uses keepalive when requested on pagehide/visibilitychange flush', async () => {
    const nowMs = Date.parse('2027-01-02T12:00:00Z');
    let seenKeepalive: boolean | undefined;
    const evId = '55555555-5555-4555-8555-555555555555';
    const outbox = new PracticeTelemetryOutbox({
      storage: memoryStorage(),
      apiBaseUrl: 'https://lms.studytomy.com',
      now: () => nowMs,
      isOnline: () => true,
      fetcher: (async (_url, init) => {
        seenKeepalive = init?.keepalive;
        return new Response(
          JSON.stringify({
            schemaVersion: 1,
            results: [{ eventId: evId, status: 'accepted' }],
            acceptedCount: 1,
            duplicateCount: 0,
            rejectedCount: 0,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }) as typeof fetch,
    });
    outbox.enqueue(makeEvent(evId, nowMs));
    await outbox.flush({ useKeepalive: true, force: true });
    expect(seenKeepalive).toBe(true);
  });
});
