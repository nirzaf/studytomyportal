import { describe, expect, test } from 'bun:test';
import {
  MAX_PRACTICE_BATCH_SIZE,
  PRACTICE_TELEMETRY_SCHEMA_VERSION,
  validateGuestClaimRequest,
  validatePracticeAttemptEvent,
  validatePracticeBatchIngestRequest,
  type PracticeAttemptEvent,
} from './telemetry';

const NOW = Date.parse('2027-01-02T12:00:00Z');

function baseEvent(
  overrides: Partial<PracticeAttemptEvent> = {},
): PracticeAttemptEvent {
  return {
    schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
    eventId: '11111111-2222-4333-8444-555555555555',
    sessionId: 'session-abc-123',
    actor: { kind: 'user', userId: '42' },
    curriculumId: 'cambridge-primary-maths',
    syllabusCode: '0096',
    chapterId: 'U01',
    objectiveId: 'L01-A',
    gameId: 'plank-bridge',
    score: 8,
    maxScore: 10,
    accuracy: 0.8,
    durationMs: 42_500,
    hintsUsed: 1,
    attemptsCount: 2,
    completed: true,
    clientOccurredAt: '2027-01-02T11:55:00.000Z',
    metadata: {
      levelId: 'L01',
      stage: 3,
      mode: 'guided',
      difficulty: 'standard',
      outcome: 'correct',
      badges: ['finish'],
    },
    ...overrides,
  };
}

describe('practice telemetry contract validation', () => {
  test('accepts valid authenticated and guest events', () => {
    const userRes = validatePracticeAttemptEvent(baseEvent(), { nowMs: NOW });
    expect(userRes.ok).toBe(true);

    const guestRes = validatePracticeAttemptEvent(
      baseEvent({
        actor: {
          kind: 'guest',
          guestSessionId: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
        },
        curriculumId: null,
        syllabusCode: null,
        chapterId: null,
      }),
      { nowMs: NOW },
    );
    expect(guestRes.ok).toBe(true);
  });

  test('rejects wrong schemaVersion', () => {
    const res = validatePracticeAttemptEvent(
      { ...baseEvent(), schemaVersion: 2 },
      { nowMs: NOW },
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errorCode).toBe('INVALID_SCHEMA_VERSION');
  });

  test('rejects invalid UUID eventId and guestSessionId', () => {
    const badEvent = validatePracticeAttemptEvent(
      baseEvent({ eventId: 'not-a-uuid' }),
      { nowMs: NOW },
    );
    expect(badEvent.ok).toBe(false);
    if (!badEvent.ok) expect(badEvent.errorCode).toBe('INVALID_EVENT_ID');

    const badGuest = validatePracticeAttemptEvent(
      baseEvent({ actor: { kind: 'guest', guestSessionId: 'bad-id' } }),
      { nowMs: NOW },
    );
    expect(badGuest.ok).toBe(false);
    if (!badGuest.ok) expect(badGuest.errorCode).toBe('INVALID_ACTOR');
  });

  test('rejects out-of-range score, accuracy, duration, and counts', () => {
    const badScore = validatePracticeAttemptEvent(
      baseEvent({ score: 12, maxScore: 10 }),
      { nowMs: NOW },
    );
    expect(badScore.ok).toBe(false);
    if (!badScore.ok) expect(badScore.errorCode).toBe('INVALID_SCORE');

    const zeroMax = validatePracticeAttemptEvent(
      baseEvent({ score: 0, maxScore: 0 }),
      { nowMs: NOW },
    );
    expect(zeroMax.ok).toBe(false);
    if (!zeroMax.ok) expect(zeroMax.errorCode).toBe('INVALID_SCORE');

    const badAccuracy = validatePracticeAttemptEvent(
      baseEvent({ accuracy: 1.05 }),
      { nowMs: NOW },
    );
    expect(badAccuracy.ok).toBe(false);
    if (!badAccuracy.ok) expect(badAccuracy.errorCode).toBe('INVALID_ACCURACY');

    const badDuration = validatePracticeAttemptEvent(
      baseEvent({ durationMs: -1 }),
      { nowMs: NOW },
    );
    expect(badDuration.ok).toBe(false);
    if (!badDuration.ok) expect(badDuration.errorCode).toBe('INVALID_DURATION');

    const badCounts = validatePracticeAttemptEvent(
      baseEvent({ hintsUsed: -1 }),
      { nowMs: NOW },
    );
    expect(badCounts.ok).toBe(false);
    if (!badCounts.ok) expect(badCounts.errorCode).toBe('INVALID_COUNTS');

    const zeroAttempts = validatePracticeAttemptEvent(
      baseEvent({ attemptsCount: 0 }),
      { nowMs: NOW },
    );
    expect(zeroAttempts.ok).toBe(false);
    if (!zeroAttempts.ok) expect(zeroAttempts.errorCode).toBe('INVALID_COUNTS');
  });

  test('rejects malformed and implausible future timestamps', () => {
    const badFormat = validatePracticeAttemptEvent(
      baseEvent({ clientOccurredAt: '2027-01-02 12:00:00' }),
      { nowMs: NOW },
    );
    expect(badFormat.ok).toBe(false);
    if (!badFormat.ok) expect(badFormat.errorCode).toBe('INVALID_TIMESTAMP');

    const future = validatePracticeAttemptEvent(
      baseEvent({ clientOccurredAt: '2027-01-02T12:10:00Z' }),
      { nowMs: NOW },
    );
    expect(future.ok).toBe(false);
    if (!future.ok) expect(future.errorCode).toBe('FUTURE_TIMESTAMP');
  });

  test('rejects oversized or invalid metadata', () => {
    const tooMany: Record<string, string> = {};
    for (let i = 0; i < 40; i += 1) tooMany[`k${i}`] = 'v';
    const res = validatePracticeAttemptEvent(
      baseEvent({ metadata: tooMany }),
      { nowMs: NOW },
    );
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errorCode).toBe('INVALID_METADATA');

    const nested = validatePracticeAttemptEvent(
      { ...baseEvent(), metadata: { bad: { nested: true } } },
      { nowMs: NOW },
    );
    expect(nested.ok).toBe(false);
    if (!nested.ok) expect(nested.errorCode).toBe('INVALID_METADATA');
  });

  test('validates batch size limits and guest claim requests', () => {
    const emptyBatch = validatePracticeBatchIngestRequest(
      { schemaVersion: 1, events: [] },
      { nowMs: NOW },
    );
    expect(emptyBatch.ok).toBe(false);

    const oversized = validatePracticeBatchIngestRequest(
      {
        schemaVersion: 1,
        events: Array.from({ length: MAX_PRACTICE_BATCH_SIZE + 1 }, () =>
          baseEvent(),
        ),
      },
      { nowMs: NOW },
    );
    expect(oversized.ok).toBe(false);

    const okBatch = validatePracticeBatchIngestRequest(
      { schemaVersion: 1, events: [baseEvent()] },
      { nowMs: NOW },
    );
    expect(okBatch.ok).toBe(true);

    const okClaim = validateGuestClaimRequest({
      schemaVersion: 1,
      guestSessionId: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      guestToken: 'token-value.sig',
    });
    expect(okClaim.ok).toBe(true);

    const badClaim = validateGuestClaimRequest({
      schemaVersion: 1,
      guestSessionId: 'not-uuid',
      guestToken: '',
    });
    expect(badClaim.ok).toBe(false);
  });
});
