export const PRACTICE_TELEMETRY_SCHEMA_VERSION = 1 as const;
export const MAX_PRACTICE_BATCH_SIZE = 100 as const;
export const MAX_PRACTICE_DURATION_MS = 86_400_000 as const;
export const MAX_FUTURE_CLOCK_SKEW_MS = 5 * 60 * 1000;
export const MAX_ANCHOR_LENGTH = 128 as const;
export const MAX_SYLLABUS_CODE_LENGTH = 64 as const;
export const MAX_METADATA_KEYS = 32 as const;
export const MAX_METADATA_ARRAY_LENGTH = 64 as const;
export const MAX_METADATA_STRING_LENGTH = 512 as const;

export type PracticeTelemetrySchemaVersion =
  typeof PRACTICE_TELEMETRY_SCHEMA_VERSION;

export type PracticeActor =
  | {
      readonly kind: 'user';
      readonly userId?: string;
    }
  | {
      readonly kind: 'guest';
      readonly guestSessionId: string;
    };

export type PracticeMetadataScalar = string | number | boolean | null;
export type PracticeMetadataValue =
  | PracticeMetadataScalar
  | readonly PracticeMetadataScalar[];

export interface PracticeAttemptMetadata {
  readonly levelId?: string;
  readonly stage?: number;
  readonly mode?: string;
  readonly difficulty?: string;
  readonly demand?: string;
  readonly questionId?: string;
  readonly outcome?: 'correct' | 'incorrect' | 'invalid';
  readonly badges?: readonly string[];
  readonly misconception?: string;
  readonly source?: string;
  readonly [key: string]: PracticeMetadataValue | undefined;
}

export interface PracticeAttemptEvent {
  readonly schemaVersion: PracticeTelemetrySchemaVersion;
  readonly eventId: string;
  readonly sessionId: string;
  readonly actor: PracticeActor;
  readonly curriculumId?: string | null;
  readonly syllabusCode?: string | null;
  readonly chapterId?: string | null;
  readonly objectiveId: string;
  readonly gameId: string;
  readonly score: number;
  readonly maxScore: number;
  readonly accuracy: number;
  readonly durationMs: number;
  readonly hintsUsed: number;
  readonly attemptsCount: number;
  readonly completed: boolean;
  readonly clientOccurredAt: string;
  readonly metadata?: PracticeAttemptMetadata;
}

export type PracticeEventErrorCode =
  | 'INVALID_SCHEMA_VERSION'
  | 'INVALID_EVENT_ID'
  | 'INVALID_SESSION_ID'
  | 'INVALID_ACTOR'
  | 'INVALID_ANCHOR'
  | 'INVALID_SCORE'
  | 'INVALID_ACCURACY'
  | 'INVALID_DURATION'
  | 'INVALID_COUNTS'
  | 'INVALID_TIMESTAMP'
  | 'FUTURE_TIMESTAMP'
  | 'INVALID_METADATA'
  | 'UNAUTHORIZED_ACTOR';

export type PracticeEventIngestStatus = 'accepted' | 'duplicate' | 'rejected';

export interface PracticeBatchIngestRequest {
  readonly schemaVersion: PracticeTelemetrySchemaVersion;
  readonly events: readonly PracticeAttemptEvent[];
}

export interface PracticeEventIngestResult {
  readonly eventId: string;
  readonly status: PracticeEventIngestStatus;
  readonly errorCode?: PracticeEventErrorCode | null;
  readonly message?: string | null;
}

export interface PracticeBatchIngestResponse {
  readonly schemaVersion: PracticeTelemetrySchemaVersion;
  readonly results: readonly PracticeEventIngestResult[];
  readonly acceptedCount: number;
  readonly duplicateCount: number;
  readonly rejectedCount: number;
}

export interface GuestSessionRequest {
  readonly schemaVersion?: PracticeTelemetrySchemaVersion;
  readonly guestSessionId?: string | null;
}

export interface GuestSessionResponse {
  readonly schemaVersion: PracticeTelemetrySchemaVersion;
  readonly guestSessionId: string;
  readonly guestToken: string;
  readonly expiresAt: string;
}

export interface GuestClaimRequest {
  readonly schemaVersion: PracticeTelemetrySchemaVersion;
  readonly guestSessionId: string;
  readonly guestToken: string;
}

export interface GuestClaimResponse {
  readonly schemaVersion: PracticeTelemetrySchemaVersion;
  readonly guestSessionId: string;
  readonly claimedSessions: number;
  readonly claimedAttempts: number;
  readonly recomputedObjectives: number;
}

export type MasteryLevel =
  | 'novice'
  | 'developing'
  | 'proficient'
  | 'mastered';

export interface ObjectiveMasteryItem {
  readonly objectiveId: string;
  readonly curriculumId?: string | null;
  readonly syllabusCode?: string | null;
  readonly chapterId?: string | null;
  readonly attemptsCount: number;
  readonly bestScore: number;
  readonly bestMaxScore: number;
  readonly rollingAccuracy: number;
  readonly streak: number;
  readonly masteryLevel: MasteryLevel;
  readonly lastPracticedAt: string;
}

export interface StudentMasterySummary {
  readonly schemaVersion: PracticeTelemetrySchemaVersion;
  readonly userId: number;
  readonly totalAttempts: number;
  readonly completedAttempts: number;
  readonly totalDurationMs: number;
  readonly averageAccuracy: number;
  readonly objectives: readonly ObjectiveMasteryItem[];
  readonly updatedAt: string | null;
}

export interface PracticeHistoryItem {
  readonly eventId: string;
  readonly sessionId: string;
  readonly gameId: string;
  readonly objectiveId: string;
  readonly curriculumId?: string | null;
  readonly syllabusCode?: string | null;
  readonly chapterId?: string | null;
  readonly score: number;
  readonly maxScore: number;
  readonly accuracy: number;
  readonly durationMs: number;
  readonly hintsUsed: number;
  readonly attemptsCount: number;
  readonly completed: boolean;
  readonly clientOccurredAt: string;
  readonly receivedAt: string;
  readonly metadata: PracticeAttemptMetadata;
}

export interface PracticeHistoryResponse {
  readonly schemaVersion: PracticeTelemetrySchemaVersion;
  readonly items: readonly PracticeHistoryItem[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
}

export type ValidationResult<T> =
  | { readonly ok: true; readonly value: T }
  | {
      readonly ok: false;
      readonly errorCode: PracticeEventErrorCode;
      readonly message: string;
    };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ISO_TIMESTAMP_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyBoundedString(value: unknown, maxLength: number): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= maxLength &&
    !value.includes('\0')
  );
}

function isOptionalAnchor(
  value: unknown,
  maxLength: number,
): value is string | null | undefined {
  if (value === undefined || value === null) return true;
  return isNonEmptyBoundedString(value, maxLength);
}

function isMetadataScalar(value: unknown): value is PracticeMetadataScalar {
  if (value === null || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') {
    return value.length <= MAX_METADATA_STRING_LENGTH && !value.includes('\0');
  }
  return false;
}

function validateMetadata(
  input: unknown,
): ValidationResult<PracticeAttemptMetadata | undefined> {
  if (input === undefined) return { ok: true, value: undefined };
  if (!isRecord(input)) {
    return {
      ok: false,
      errorCode: 'INVALID_METADATA',
      message: 'Metadata must be a plain object.',
    };
  }
  const entries = Object.entries(input);
  if (entries.length > MAX_METADATA_KEYS) {
    return {
      ok: false,
      errorCode: 'INVALID_METADATA',
      message: `Metadata must have at most ${MAX_METADATA_KEYS} keys.`,
    };
  }
  const out: Record<string, PracticeMetadataValue> = {};
  for (const [key, value] of entries) {
    if (value === undefined) continue;
    if (!isNonEmptyBoundedString(key, 64)) {
      return {
        ok: false,
        errorCode: 'INVALID_METADATA',
        message: 'Metadata key must be a non-empty string up to 64 characters.',
      };
    }
    if (
      key === 'outcome' &&
      value !== 'correct' &&
      value !== 'incorrect' &&
      value !== 'invalid'
    ) {
      return {
        ok: false,
        errorCode: 'INVALID_METADATA',
        message: 'Metadata outcome must be correct, incorrect, or invalid.',
      };
    }
    if (Array.isArray(value)) {
      if (
        value.length > MAX_METADATA_ARRAY_LENGTH ||
        !value.every(isMetadataScalar)
      ) {
        return {
          ok: false,
          errorCode: 'INVALID_METADATA',
          message: `Metadata array "${key}" contains invalid values or exceeds ${MAX_METADATA_ARRAY_LENGTH} entries.`,
        };
      }
      out[key] = [...value];
      continue;
    }
    if (!isMetadataScalar(value)) {
      return {
        ok: false,
        errorCode: 'INVALID_METADATA',
        message: `Metadata field "${key}" must be a JSON scalar or scalar array.`,
      };
    }
    out[key] = value;
  }
  return { ok: true, value: out as PracticeAttemptMetadata };
}

export function isValidUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value);
}

export function isValidIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_TIMESTAMP_RE.test(value)) return false;
  return Number.isFinite(Date.parse(value));
}

export function validatePracticeAttemptEvent(
  input: unknown,
  options: { nowMs?: number; maxFutureSkewMs?: number } = {},
): ValidationResult<PracticeAttemptEvent> {
  if (!isRecord(input)) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA_VERSION',
      message: 'Event payload must be an object.',
    };
  }
  if (input.schemaVersion !== PRACTICE_TELEMETRY_SCHEMA_VERSION) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA_VERSION',
      message: `schemaVersion must be ${PRACTICE_TELEMETRY_SCHEMA_VERSION}.`,
    };
  }
  if (!isValidUuid(input.eventId)) {
    return {
      ok: false,
      errorCode: 'INVALID_EVENT_ID',
      message: 'eventId must be a valid UUID.',
    };
  }
  if (!isNonEmptyBoundedString(input.sessionId, MAX_ANCHOR_LENGTH)) {
    return {
      ok: false,
      errorCode: 'INVALID_SESSION_ID',
      message: `sessionId must be a non-empty string up to ${MAX_ANCHOR_LENGTH} characters.`,
    };
  }

  if (!isRecord(input.actor)) {
    return {
      ok: false,
      errorCode: 'INVALID_ACTOR',
      message: 'actor must be an object.',
    };
  }
  let actor: PracticeActor;
  if (input.actor.kind === 'user') {
    if (
      input.actor.userId !== undefined &&
      !isNonEmptyBoundedString(input.actor.userId, 64)
    ) {
      return {
        ok: false,
        errorCode: 'INVALID_ACTOR',
        message: 'actor.userId must be a non-empty string up to 64 characters.',
      };
    }
    actor =
      input.actor.userId === undefined
        ? { kind: 'user' }
        : { kind: 'user', userId: input.actor.userId };
  } else if (input.actor.kind === 'guest') {
    if (!isValidUuid(input.actor.guestSessionId)) {
      return {
        ok: false,
        errorCode: 'INVALID_ACTOR',
        message: 'actor.guestSessionId must be a valid UUID.',
      };
    }
    actor = { kind: 'guest', guestSessionId: input.actor.guestSessionId };
  } else {
    return {
      ok: false,
      errorCode: 'INVALID_ACTOR',
      message: 'actor.kind must be "user" or "guest".',
    };
  }

  if (
    !isNonEmptyBoundedString(input.objectiveId, MAX_ANCHOR_LENGTH) ||
    !isNonEmptyBoundedString(input.gameId, MAX_ANCHOR_LENGTH) ||
    !isOptionalAnchor(input.curriculumId, MAX_ANCHOR_LENGTH) ||
    !isOptionalAnchor(input.syllabusCode, MAX_SYLLABUS_CODE_LENGTH) ||
    !isOptionalAnchor(input.chapterId, MAX_ANCHOR_LENGTH)
  ) {
    return {
      ok: false,
      errorCode: 'INVALID_ANCHOR',
      message: 'Curriculum anchor identifiers are missing or exceed allowed length.',
    };
  }

  const { score, maxScore, accuracy, durationMs, hintsUsed, attemptsCount, completed } =
    input;
  if (
    typeof score !== 'number' ||
    typeof maxScore !== 'number' ||
    !Number.isFinite(score) ||
    !Number.isFinite(maxScore) ||
    maxScore <= 0 ||
    score < 0 ||
    score > maxScore
  ) {
    return {
      ok: false,
      errorCode: 'INVALID_SCORE',
      message: 'score and maxScore must satisfy 0 <= score <= maxScore and maxScore > 0.',
    };
  }
  if (
    typeof accuracy !== 'number' ||
    !Number.isFinite(accuracy) ||
    accuracy < 0 ||
    accuracy > 1
  ) {
    return {
      ok: false,
      errorCode: 'INVALID_ACCURACY',
      message: 'accuracy must be a finite number between 0 and 1.',
    };
  }
  if (
    typeof durationMs !== 'number' ||
    !Number.isInteger(durationMs) ||
    durationMs < 0 ||
    durationMs > MAX_PRACTICE_DURATION_MS
  ) {
    return {
      ok: false,
      errorCode: 'INVALID_DURATION',
      message: `durationMs must be an integer between 0 and ${MAX_PRACTICE_DURATION_MS}.`,
    };
  }
  if (
    typeof hintsUsed !== 'number' ||
    !Number.isInteger(hintsUsed) ||
    hintsUsed < 0 ||
    typeof attemptsCount !== 'number' ||
    !Number.isInteger(attemptsCount) ||
    attemptsCount < 1 ||
    typeof completed !== 'boolean'
  ) {
    return {
      ok: false,
      errorCode: 'INVALID_COUNTS',
      message: 'hintsUsed >= 0, attemptsCount >= 1, and boolean completed are required.',
    };
  }

  if (!isValidIsoTimestamp(input.clientOccurredAt)) {
    return {
      ok: false,
      errorCode: 'INVALID_TIMESTAMP',
      message: 'clientOccurredAt must be an ISO-8601 timestamp with timezone offset.',
    };
  }
  const nowMs = options.nowMs ?? Date.now();
  const maxSkewMs = options.maxFutureSkewMs ?? MAX_FUTURE_CLOCK_SKEW_MS;
  if (Date.parse(input.clientOccurredAt) > nowMs + maxSkewMs) {
    return {
      ok: false,
      errorCode: 'FUTURE_TIMESTAMP',
      message: 'clientOccurredAt exceeds the allowed future clock skew.',
    };
  }

  const metadataResult = validateMetadata(input.metadata);
  if (!metadataResult.ok) return metadataResult;

  return {
    ok: true,
    value: {
      schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
      eventId: input.eventId,
      sessionId: input.sessionId,
      actor,
      curriculumId:
        input.curriculumId === undefined ? undefined : input.curriculumId,
      syllabusCode:
        input.syllabusCode === undefined ? undefined : input.syllabusCode,
      chapterId: input.chapterId === undefined ? undefined : input.chapterId,
      objectiveId: input.objectiveId,
      gameId: input.gameId,
      score,
      maxScore,
      accuracy,
      durationMs,
      hintsUsed,
      attemptsCount,
      completed,
      clientOccurredAt: input.clientOccurredAt,
      ...(metadataResult.value !== undefined
        ? { metadata: metadataResult.value }
        : {}),
    },
  };
}

export function validatePracticeBatchIngestRequest(
  input: unknown,
  options: { nowMs?: number; maxFutureSkewMs?: number } = {},
): ValidationResult<PracticeBatchIngestRequest> {
  if (!isRecord(input)) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA_VERSION',
      message: 'Batch payload must be an object.',
    };
  }
  if (input.schemaVersion !== PRACTICE_TELEMETRY_SCHEMA_VERSION) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA_VERSION',
      message: `schemaVersion must be ${PRACTICE_TELEMETRY_SCHEMA_VERSION}.`,
    };
  }
  if (
    !Array.isArray(input.events) ||
    input.events.length < 1 ||
    input.events.length > MAX_PRACTICE_BATCH_SIZE
  ) {
    return {
      ok: false,
      errorCode: 'INVALID_COUNTS',
      message: `events must be an array with 1 to ${MAX_PRACTICE_BATCH_SIZE} items.`,
    };
  }
  const validated: PracticeAttemptEvent[] = [];
  for (let i = 0; i < input.events.length; i += 1) {
    const item = validatePracticeAttemptEvent(input.events[i], options);
    if (!item.ok) {
      return {
        ok: false,
        errorCode: item.errorCode,
        message: `events[${i}]: ${item.message}`,
      };
    }
    validated.push(item.value);
  }
  return {
    ok: true,
    value: {
      schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
      events: validated,
    },
  };
}

export function validateGuestClaimRequest(
  input: unknown,
): ValidationResult<GuestClaimRequest> {
  if (!isRecord(input)) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA_VERSION',
      message: 'Guest claim payload must be an object.',
    };
  }
  if (input.schemaVersion !== PRACTICE_TELEMETRY_SCHEMA_VERSION) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA_VERSION',
      message: `schemaVersion must be ${PRACTICE_TELEMETRY_SCHEMA_VERSION}.`,
    };
  }
  if (!isValidUuid(input.guestSessionId)) {
    return {
      ok: false,
      errorCode: 'INVALID_ACTOR',
      message: 'guestSessionId must be a valid UUID.',
    };
  }
  if (!isNonEmptyBoundedString(input.guestToken, 512)) {
    return {
      ok: false,
      errorCode: 'INVALID_ACTOR',
      message: 'guestToken must be a non-empty string up to 512 characters.',
    };
  }
  return {
    ok: true,
    value: {
      schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
      guestSessionId: input.guestSessionId,
      guestToken: input.guestToken,
    },
  };
}
