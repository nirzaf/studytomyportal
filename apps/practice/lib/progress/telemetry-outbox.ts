import {
  PRACTICE_TELEMETRY_SCHEMA_VERSION,
  validatePracticeAttemptEvent,
  type GuestClaimResponse,
  type GuestSessionResponse,
  type PracticeAttemptEvent,
  type PracticeBatchIngestResponse,
  type PracticeEventErrorCode,
} from '@studytomy/learning-types/telemetry';
import type { AttemptRecord } from '../curriculum/types';
import type { GameSave } from '../games/save';
import type { StorageLike } from './store';

export const TELEMETRY_OUTBOX_KEY = 'studytomy.telemetry.outbox.v1';
export const MAX_OUTBOX_BATCH_SIZE = 50;
export const MAX_PENDING_EVENTS = 500;
export const MAX_QUARANTINED_EVENTS = 100;
export const BASE_BACKOFF_MS = 1_000;
export const MAX_BACKOFF_MS = 60_000;
export const PERIODIC_FLUSH_MS = 30_000;

export interface PendingTelemetryEntry {
  readonly event: PracticeAttemptEvent;
  readonly retryCount: number;
  readonly nextAttemptAt: number;
}

export interface QuarantinedTelemetryEntry {
  readonly eventId: string;
  readonly errorCode: string;
  readonly message: string;
  readonly quarantinedAt: string;
}

export interface CachedGuestSession {
  readonly guestSessionId: string;
  readonly guestToken?: string;
  readonly expiresAt?: string;
}

export interface TelemetryOutboxState {
  readonly schemaVersion: 1;
  readonly pending: readonly PendingTelemetryEntry[];
  readonly quarantined: readonly QuarantinedTelemetryEntry[];
  readonly guestSession: CachedGuestSession | null;
}

export interface TelemetryFlushResult {
  readonly sent: number;
  readonly accepted: number;
  readonly duplicate: number;
  readonly quarantined: number;
  readonly retried: number;
  readonly skipped: boolean;
}

export interface TelemetryOutboxOptions {
  readonly storage?: StorageLike | null;
  readonly apiBaseUrl?: string;
  readonly fetcher?: typeof fetch;
  readonly now?: () => number;
  readonly isOnline?: () => boolean;
  readonly isAuthenticated?: () => boolean;
  readonly randomUuid?: () => string;
}

function emptyState(): TelemetryOutboxState {
  return {
    schemaVersion: 1,
    pending: [],
    quarantined: [],
    guestSession: null,
  };
}

function defaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function resolveDefaultApiBaseUrl(): string {
  const configured = import.meta.env.VITE_PRACTICE_API_BASE_URL as
    | string
    | undefined;
  if (configured && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '');
  }
  if (import.meta.env.VITE_PRACTICE_RECORDS) {
    return 'https://lms.studytomy.com';
  }
  return '';
}

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
    key: (i) => Array.from(map.keys())[i] ?? null,
    get length() {
      return map.size;
    },
  };
}

function safeUuid(randomUuid?: () => string): string {
  if (randomUuid) return randomUuid();
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function isValidUuidFormat(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

/** Deterministic RFC-4122 style UUID from an arbitrary string seed (for idempotent replay). */
export function deterministicEventUuid(seed: string): string {
  const hash = (input: string, init: number) => {
    let h = init >>> 0;
    for (let i = 0; i < input.length; i += 1) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  };
  const h1 = hash(`a:${seed}`, 0x811c9dc5);
  const h2 = hash(`b:${seed}`, 0x9e3779b9);
  const h3 = hash(`c:${seed}`, 0x85ebca6b);
  const h4 = hash(`d:${seed}`, 0xc2b2ae35);
  const hex = h1 + h2 + h3 + h4;
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export function backoffDelayMs(retryCount: number): number {
  const exp = Math.max(0, retryCount - 1);
  return Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** exp);
}

function readState(storage: StorageLike): TelemetryOutboxState {
  try {
    const raw = storage.getItem(TELEMETRY_OUTBOX_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<TelemetryOutboxState>;
    if (
      !parsed ||
      parsed.schemaVersion !== 1 ||
      !Array.isArray(parsed.pending) ||
      !Array.isArray(parsed.quarantined)
    ) {
      return emptyState();
    }
    return {
      schemaVersion: 1,
      pending: parsed.pending,
      quarantined: parsed.quarantined,
      guestSession: parsed.guestSession ?? null,
    };
  } catch {
    return emptyState();
  }
}

function writeState(storage: StorageLike, state: TelemetryOutboxState): void {
  try {
    storage.setItem(TELEMETRY_OUTBOX_KEY, JSON.stringify(state));
  } catch {
    // Never interrupt gameplay if browser storage quota is exceeded or blocked.
  }
}

export class PracticeTelemetryOutbox {
  private readonly storage: StorageLike;
  private readonly apiBaseUrl: string;
  private readonly fetcher: typeof fetch;
  private readonly now: () => number;
  private readonly isOnline: () => boolean;
  private readonly isAuthenticated: () => boolean;
  private readonly randomUuid: () => string;
  private inFlight: Promise<TelemetryFlushResult> | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private cleanupListeners: (() => void) | null = null;

  constructor(options: TelemetryOutboxOptions = {}) {
    this.storage = options.storage ?? defaultStorage() ?? createMemoryStorage();
    this.apiBaseUrl = (
      options.apiBaseUrl ?? resolveDefaultApiBaseUrl()
    ).replace(/\/+$/, '');
    this.fetcher = options.fetcher ?? ((...args) => fetch(...args));
    this.now = options.now ?? Date.now;
    this.isOnline =
      options.isOnline ??
      (() =>
        typeof navigator === 'undefined' ? true : navigator.onLine !== false);
    this.isAuthenticated = options.isAuthenticated ?? (() => false);
    this.randomUuid = options.randomUuid ?? (() => safeUuid());
  }

  getState(): TelemetryOutboxState {
    return readState(this.storage);
  }

  ensureGuestSessionId(): string {
    const state = readState(this.storage);
    if (
      state.guestSession?.guestSessionId &&
      isValidUuidFormat(state.guestSession.guestSessionId)
    ) {
      return state.guestSession.guestSessionId;
    }
    const guestSessionId = this.randomUuid();
    writeState(this.storage, {
      ...state,
      guestSession: { guestSessionId },
    });
    return guestSessionId;
  }

  enqueue(event: PracticeAttemptEvent): {
    queued: boolean;
    errorCode?: PracticeEventErrorCode;
  } {
    const check = validatePracticeAttemptEvent(event, { nowMs: this.now() });
    if (!check.ok) {
      this.quarantine([
        {
          eventId:
            typeof event?.eventId === 'string' ? event.eventId : 'unknown',
          errorCode: check.errorCode,
          message: check.message,
        },
      ]);
      return { queued: false, errorCode: check.errorCode };
    }
    const state = readState(this.storage);
    if (state.pending.some((item) => item.event.eventId === check.value.eventId)) {
      return { queued: false };
    }
    const pending = [
      ...state.pending,
      { event: check.value, retryCount: 0, nextAttemptAt: 0 },
    ].slice(-MAX_PENDING_EVENTS);
    writeState(this.storage, { ...state, pending });
    return { queued: true };
  }

  private quarantine(
    items: readonly { eventId: string; errorCode: string; message: string }[],
  ): void {
    const state = readState(this.storage);
    const ts = new Date(this.now()).toISOString();
    const additions: QuarantinedTelemetryEntry[] = items.map((item) => ({
      eventId: item.eventId,
      errorCode: item.errorCode,
      message: item.message,
      quarantinedAt: ts,
    }));
    const quarantined = [...state.quarantined, ...additions].slice(
      -MAX_QUARANTINED_EVENTS,
    );
    writeState(this.storage, { ...state, quarantined });
  }

  private hasValidGuestToken(session: CachedGuestSession | null): boolean {
    if (!session?.guestToken || !session.expiresAt) return false;
    const expMs = Date.parse(session.expiresAt);
    return Number.isFinite(expMs) && expMs > this.now() + 60_000;
  }

  private async ensureGuestToken(): Promise<CachedGuestSession | null> {
    const state = readState(this.storage);
    if (this.hasValidGuestToken(state.guestSession)) {
      return state.guestSession;
    }
    const guestSessionId = this.ensureGuestSessionId();
    const response = await this.fetcher(
      `${this.apiBaseUrl}/api/v1/practice/guest-session`,
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
          guestSessionId,
        }),
      },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as GuestSessionResponse;
    const cached: CachedGuestSession = {
      guestSessionId: data.guestSessionId,
      guestToken: data.guestToken,
      expiresAt: data.expiresAt,
    };
    const latest = readState(this.storage);
    writeState(this.storage, { ...latest, guestSession: cached });
    return cached;
  }

  async flush(
    options: { useKeepalive?: boolean; force?: boolean } = {},
  ): Promise<TelemetryFlushResult> {
    const empty: TelemetryFlushResult = {
      sent: 0,
      accepted: 0,
      duplicate: 0,
      quarantined: 0,
      retried: 0,
      skipped: true,
    };
    if (!this.apiBaseUrl || !this.isOnline()) return empty;
    if (this.inFlight) return this.inFlight;

    this.inFlight = this.runFlush(options).finally(() => {
      this.inFlight = null;
    });
    return this.inFlight;
  }

  private async runFlush(options: {
    useKeepalive?: boolean;
    force?: boolean;
  }): Promise<TelemetryFlushResult> {
    const nowMs = this.now();
    const state = readState(this.storage);
    const due = state.pending.filter(
      (entry) => options.force || entry.nextAttemptAt <= nowMs,
    );
    if (!due.length) {
      return {
        sent: 0,
        accepted: 0,
        duplicate: 0,
        quarantined: 0,
        retried: 0,
        skipped: true,
      };
    }

    const batch = due.slice(0, MAX_OUTBOX_BATCH_SIZE);
    const batchIds = new Set(batch.map((entry) => entry.event.eventId));
    const needsGuestToken = batch.some((entry) => entry.event.actor.kind === 'guest');

    let guestToken: string | undefined;
    if (needsGuestToken) {
      try {
        const guest = await this.ensureGuestToken();
        if (!guest?.guestToken) {
          this.scheduleRetry(batchIds, nowMs);
          return {
            sent: batch.length,
            accepted: 0,
            duplicate: 0,
            quarantined: 0,
            retried: batch.length,
            skipped: false,
          };
        }
        guestToken = guest.guestToken;
      } catch {
        this.scheduleRetry(batchIds, nowMs);
        return {
          sent: batch.length,
          accepted: 0,
          duplicate: 0,
          quarantined: 0,
          retried: batch.length,
          skipped: false,
        };
      }
    }

    let response: Response;
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (guestToken) headers['X-Practice-Guest-Token'] = guestToken;
      response = await this.fetcher(
        `${this.apiBaseUrl}/api/v1/practice/events:batch`,
        {
          method: 'POST',
          credentials: 'include',
          keepalive: Boolean(options.useKeepalive),
          headers,
          body: JSON.stringify({
            schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
            events: batch.map((entry) => entry.event),
          }),
        },
      );
    } catch {
      this.scheduleRetry(batchIds, nowMs);
      return {
        sent: batch.length,
        accepted: 0,
        duplicate: 0,
        quarantined: 0,
        retried: batch.length,
        skipped: false,
      };
    }

    if (response.status >= 500 || response.status === 429) {
      this.scheduleRetry(batchIds, nowMs);
      return {
        sent: batch.length,
        accepted: 0,
        duplicate: 0,
        quarantined: 0,
        retried: batch.length,
        skipped: false,
      };
    }

    if (response.status >= 400) {
      const latest = readState(this.storage);
      writeState(this.storage, {
        ...latest,
        pending: latest.pending.filter(
          (entry) => !batchIds.has(entry.event.eventId),
        ),
      });
      this.quarantine(
        batch.map((entry) => ({
          eventId: entry.event.eventId,
          errorCode: `HTTP_${response.status}`,
          message: 'Batch rejected permanently by telemetry API.',
        })),
      );
      return {
        sent: batch.length,
        accepted: 0,
        duplicate: 0,
        quarantined: batch.length,
        retried: 0,
        skipped: false,
      };
    }

    const body = (await response.json()) as PracticeBatchIngestResponse;
    const byId = new Map(body.results.map((r) => [r.eventId, r]));
    let accepted = 0;
    let duplicate = 0;
    const toQuarantine: { eventId: string; errorCode: string; message: string }[] = [];

    const latest = readState(this.storage);
    const remaining: PendingTelemetryEntry[] = [];
    for (const entry of latest.pending) {
      if (!batchIds.has(entry.event.eventId)) {
        remaining.push(entry);
        continue;
      }
      const res = byId.get(entry.event.eventId);
      if (!res) {
        const retryCount = entry.retryCount + 1;
        remaining.push({
          ...entry,
          retryCount,
          nextAttemptAt: nowMs + backoffDelayMs(retryCount),
        });
        continue;
      }
      if (res.status === 'accepted') {
        accepted += 1;
      } else if (res.status === 'duplicate') {
        duplicate += 1;
      } else {
        toQuarantine.push({
          eventId: res.eventId,
          errorCode: res.errorCode ?? 'REJECTED',
          message: res.message ?? 'Event rejected by telemetry API.',
        });
      }
    }
    writeState(this.storage, { ...latest, pending: remaining });
    if (toQuarantine.length) this.quarantine(toQuarantine);
    return {
      sent: batch.length,
      accepted,
      duplicate,
      quarantined: toQuarantine.length,
      retried: Math.max(0, batch.length - accepted - duplicate - toQuarantine.length),
      skipped: false,
    };
  }

  private scheduleRetry(batchIds: ReadonlySet<string>, nowMs: number): void {
    const latest = readState(this.storage);
    const pending = latest.pending.map((entry) => {
      if (!batchIds.has(entry.event.eventId)) return entry;
      const retryCount = entry.retryCount + 1;
      return {
        ...entry,
        retryCount,
        nextAttemptAt: nowMs + backoffDelayMs(retryCount),
      };
    });
    writeState(this.storage, { ...latest, pending });
  }

  async claimGuestSession(): Promise<GuestClaimResponse | null> {
    if (!this.apiBaseUrl || !this.isOnline()) return null;
    const state = readState(this.storage);
    const guest = state.guestSession;
    if (!guest?.guestToken || !guest.guestSessionId) return null;
    const response = await this.fetcher(
      `${this.apiBaseUrl}/api/v1/practice/claim-guest`,
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
          guestSessionId: guest.guestSessionId,
          guestToken: guest.guestToken,
        }),
      },
    );
    if (!response.ok) return null;
    const result = (await response.json()) as GuestClaimResponse;
    const latest = readState(this.storage);
    writeState(this.storage, { ...latest, guestSession: null });
    return result;
  }

  isSignedIn(): boolean {
    return this.isAuthenticated();
  }

  attachLifecycleListeners(): () => void {
    if (this.cleanupListeners) return this.cleanupListeners;
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return () => {};
    }
    const onOnline = () => {
      void this.flush({ force: true });
    };
    const onPageHide = () => {
      void this.flush({ useKeepalive: true, force: true });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void this.flush({ useKeepalive: true, force: true });
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibilityChange);
    this.timer = setInterval(() => {
      if (readState(this.storage).pending.length > 0) {
        void this.flush();
      }
    }, PERIODIC_FLUSH_MS);

    this.cleanupListeners = () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.cleanupListeners = null;
    };
    return this.cleanupListeners;
  }
}

export const practiceTelemetryOutbox = new PracticeTelemetryOutbox();

export function buildAttemptTelemetryEvent(
  attempt: AttemptRecord,
  options: { guestSessionId: string; isAuthenticated?: boolean },
): PracticeAttemptEvent {
  const maxMarks =
    typeof attempt.question.grading?.marks === 'number' &&
    attempt.question.grading.marks > 0
      ? attempt.question.grading.marks
      : 1;
  const earned = Math.max(
    0,
    Math.min(
      maxMarks,
      typeof attempt.earnedMarks === 'number'
        ? attempt.earnedMarks
        : attempt.outcome === 'correct'
          ? maxMarks
          : 0,
    ),
  );
  const accuracy = maxMarks > 0 ? Math.max(0, Math.min(1, earned / maxMarks)) : 0;
  return {
    schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
    eventId: isValidUuidFormat(attempt.id)
      ? attempt.id
      : deterministicEventUuid(`attempt:${attempt.id}`),
    sessionId: attempt.sessionId,
    actor: options.isAuthenticated
      ? { kind: 'user' }
      : { kind: 'guest', guestSessionId: options.guestSessionId },
    curriculumId: 'just-maths-g5',
    chapterId: attempt.question.lessonId,
    objectiveId: attempt.question.objectiveId,
    gameId: `lesson:${attempt.question.lessonId}`,
    score: earned,
    maxScore: maxMarks,
    accuracy,
    durationMs: 0,
    hintsUsed: Math.max(0, attempt.hintsUsed ?? 0),
    attemptsCount: 1,
    completed: attempt.outcome === 'correct',
    clientOccurredAt: attempt.recordedAt,
    metadata: {
      mode: attempt.question.mode,
      difficulty: attempt.question.difficulty,
      demand: attempt.question.demand,
      questionId: attempt.question.id,
      outcome: attempt.outcome,
      source: 'practice-question',
    },
  };
}

export function buildGameSaveTelemetryEvent(
  gameId: string,
  save: GameSave,
  options: { guestSessionId: string; isAuthenticated?: boolean; occurredAt?: string },
): PracticeAttemptEvent {
  const occurredAt = options.occurredAt ?? new Date().toISOString();
  const maxScore = Math.max(100, save.bestXp);
  const score = Math.max(0, Math.min(maxScore, save.bestXp));
  const accuracy = maxScore > 0 ? Math.min(1, score / maxScore) : 0;
  return {
    schemaVersion: PRACTICE_TELEMETRY_SCHEMA_VERSION,
    eventId: deterministicEventUuid(
      `game:${gameId}:${save.finishes}:${save.bestXp}:${occurredAt}`,
    ),
    sessionId: `game-${gameId}-${save.finishes}`,
    actor: options.isAuthenticated
      ? { kind: 'user' }
      : { kind: 'guest', guestSessionId: options.guestSessionId },
    objectiveId: `game:${gameId}`,
    gameId,
    score,
    maxScore,
    accuracy,
    durationMs: 0,
    hintsUsed: 0,
    attemptsCount: Math.max(1, save.finishes),
    completed: save.finishes > 0,
    clientOccurredAt: occurredAt,
    metadata: {
      badges: [...save.badges],
      source: 'practice-game',
    },
  };
}

export function enqueueAttemptTelemetry(attempt: AttemptRecord): void {
  try {
    const guestSessionId = practiceTelemetryOutbox.ensureGuestSessionId();
    practiceTelemetryOutbox.enqueue(
      buildAttemptTelemetryEvent(attempt, { guestSessionId }),
    );
  } catch {
    // Non-blocking: never interrupt practice UI.
  }
}

export function enqueueGameSaveTelemetry(gameId: string, save: GameSave): void {
  try {
    const guestSessionId = practiceTelemetryOutbox.ensureGuestSessionId();
    practiceTelemetryOutbox.enqueue(
      buildGameSaveTelemetryEvent(gameId, save, { guestSessionId }),
    );
    if (save.finishes > 0) {
      void practiceTelemetryOutbox.flush();
    }
  } catch {
    // Non-blocking: never interrupt game completion UI.
  }
}
