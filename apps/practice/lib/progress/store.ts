import { tab } from '@/lib/progress/tab';
import type {
  AssessmentSession,
  AttemptRecord,
  LearnerPreferences,
  LessonId,
  PracticeSession,
  StudentProgressState,
} from '../curriculum/types';
import { canonicalJson } from '../practice/seed';
import { progressChanged } from './changes';
import { deriveAllObjectives } from './mastery';
import { enqueueAttemptTelemetry } from './telemetry-outbox';
import {
  createEmptyProgressState,
  MAX_STORAGE_BYTES,
  mergeProgressStates,
  STORAGE_WARN_BYTES,
  validateProgressPayload,
} from './migrate';

export const EPOCH_KEY = 'just-maths:g5:epoch';

export function snapshotKey(epoch: string): string {
  return `just-maths:g5:v2:${epoch}`;
}

export function attemptJournalKey(epoch: string, attemptId: string): string {
  return `just-maths:g5:attempt:${epoch}:${attemptId}`;
}

export function quarantineKey(ts: string): string {
  return `just-maths:g5:quarantine:${ts}`;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

export interface ProgressLoadResult {
  state: StudentProgressState;
  storageMode: 'persisted' | 'near-limit' | 'unsaved';
  notice: string | null;
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return tab;
  } catch {
    return null;
  }
}

export function measureNamespaceBytes(storage: StorageLike): number {
  let total = 0;
  for (let i = 0; i < storage.length; i += 1) {
    const k = storage.key(i);
    if (!k || !k.startsWith('just-maths:g5:')) continue;
    const v = storage.getItem(k) ?? '';
    total += new TextEncoder().encode(k + v).byteLength;
  }
  return total;
}

function tryQuarantine(
  storage: StorageLike,
  raw: string,
  nowIso: string,
): void {
  try {
    const qk = quarantineKey(nowIso.replace(/[:.]/g, '-'));
    if (measureNamespaceBytes(storage) + raw.length <= MAX_STORAGE_BYTES) {
      storage.setItem(qk, raw);
    }
  } catch {
    // Preserve original key or fall back to memory mode cleanly
  }
}

export function loadProgress(
  storageArg?: StorageLike | null,
): ProgressLoadResult {
  const storage = storageArg === undefined ? getBrowserStorage() : storageArg;
  if (!storage) {
    return {
      state: createEmptyProgressState(),
      storageMode: 'unsaved',
      notice: null,
    };
  }

  try {
    const epoch = storage.getItem(EPOCH_KEY);
    if (!epoch) {
      const empty = createEmptyProgressState();
      storage.setItem(EPOCH_KEY, empty.resetEpoch);
      storage.setItem(snapshotKey(empty.resetEpoch), JSON.stringify(empty));
      return { state: empty, storageMode: 'persisted', notice: null };
    }

    const rawSnap = storage.getItem(snapshotKey(epoch));
    let baseState: StudentProgressState;
    let notice: string | null = null;

    if (!rawSnap) {
      baseState = createEmptyProgressState({ resetEpoch: epoch });
    } else {
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawSnap);
      } catch {
        tryQuarantine(storage, rawSnap, new Date().toISOString());
        const fresh = createEmptyProgressState();
        storage.setItem(EPOCH_KEY, fresh.resetEpoch);
        storage.setItem(snapshotKey(fresh.resetEpoch), JSON.stringify(fresh));
        return {
          state: fresh,
          storageMode: 'persisted',
          notice: 'Corrupted local progress was quarantined and reset.',
        };
      }

      const check = validateProgressPayload(parsed);
      if (!check.ok) {
        if (check.code === 'FUTURE_VERSION') {
          return {
            state: createEmptyProgressState({ resetEpoch: epoch }),
            storageMode: 'unsaved',
            notice:
              'Saved progress uses a newer schema version; running in unsaved memory mode without overwriting.',
          };
        }
        tryQuarantine(storage, rawSnap, new Date().toISOString());
        const fresh = createEmptyProgressState();
        storage.setItem(EPOCH_KEY, fresh.resetEpoch);
        storage.setItem(snapshotKey(fresh.resetEpoch), JSON.stringify(fresh));
        return {
          state: fresh,
          storageMode: 'persisted',
          notice: 'Invalid local progress was quarantined and reset.',
        };
      }
      baseState = check.state;
    }

    // Reconcile any journal entries written after last snapshot
    const attemptPrefix = `just-maths:g5:attempt:${epoch}:`;
    const journalAttempts: AttemptRecord[] = [];
    for (let i = 0; i < storage.length; i += 1) {
      const k = storage.key(i);
      if (!k || !k.startsWith(attemptPrefix)) continue;
      const rawA = storage.getItem(k);
      if (!rawA) continue;
      try {
        const parsedA = JSON.parse(rawA) as AttemptRecord;
        if (parsedA && typeof parsedA.id === 'string') {
          journalAttempts.push(parsedA);
        }
      } catch {
        // Skip corrupt journal entry
      }
    }

    if (journalAttempts.length > 0) {
      const merged = mergeProgressStates(baseState, {
        ...baseState,
        attempts: journalAttempts,
      });
      baseState = merged.state;
      if (merged.conflicts > 0) {
        notice = `${merged.conflicts} conflicting attempt payload(s) ignored.`;
      }
    }

    const used = measureNamespaceBytes(storage);
    return {
      state: baseState,
      storageMode: used >= STORAGE_WARN_BYTES ? 'near-limit' : 'persisted',
      notice,
    };
  } catch {
    return {
      state: createEmptyProgressState(),
      storageMode: 'unsaved',
      notice:
        'Browser storage is unavailable or full; continuing in unsaved memory mode.',
    };
  }
}

export function saveSnapshot(
  state: StudentProgressState,
  storageArg?: StorageLike | null,
): {
  storageMode: 'persisted' | 'near-limit' | 'unsaved';
  notice: string | null;
} {
  const storage = storageArg === undefined ? getBrowserStorage() : storageArg;
  if (!storage) {
    return { storageMode: 'unsaved', notice: 'Unsaved memory mode active.' };
  }
  try {
    const activeEpoch = storage.getItem(EPOCH_KEY);
    if (activeEpoch && activeEpoch !== state.resetEpoch) {
      // Stale tab seeing a newer reset epoch must not resurrect old epoch
      return {
        storageMode: 'unsaved',
        notice: 'Progress was reset in another tab; discarding stale writes.',
      };
    }
    const serialized = JSON.stringify(state);
    const key = snapshotKey(state.resetEpoch);
    const projectedBytes =
      measureNamespaceBytes(storage) +
      new TextEncoder().encode(key + serialized).byteLength;
    if (projectedBytes > MAX_STORAGE_BYTES) {
      return {
        storageMode: 'unsaved',
        notice:
          'Local storage budget (4 MiB) reached; export your JSON backup and continue in unsaved mode.',
      };
    }
    storage.setItem(EPOCH_KEY, state.resetEpoch);
    storage.setItem(key, serialized);
    progressChanged();
    const used = measureNamespaceBytes(storage);
    return {
      storageMode: used >= STORAGE_WARN_BYTES ? 'near-limit' : 'persisted',
      notice:
        used >= STORAGE_WARN_BYTES
          ? 'Local storage is above 3 MiB; please download a JSON backup.'
          : null,
    };
  } catch {
    return {
      storageMode: 'unsaved',
      notice:
        'Storage write failed (QuotaExceeded/SecurityError); running in unsaved memory mode.',
    };
  }
}

export function recordAttempt(
  state: StudentProgressState,
  attempt: AttemptRecord,
  storageArg?: StorageLike | null,
  contentVersionByLesson?: Readonly<Partial<Record<LessonId, string>>>,
): {
  state: StudentProgressState;
  storageMode: 'persisted' | 'near-limit' | 'unsaved';
  notice: string | null;
} {
  // Idempotent by (sessionId, question.id) for first submissions, or by attempt.id
  const duplicate = state.attempts.find(
    (a) =>
      a.id === attempt.id ||
      (attempt.firstSubmission &&
        a.firstSubmission &&
        a.sessionId === attempt.sessionId &&
        a.question.id === attempt.question.id),
  );
  if (duplicate) {
    return { state, storageMode: 'persisted', notice: null };
  }

  const storage = storageArg === undefined ? getBrowserStorage() : storageArg;
  if (storage) {
    try {
      const activeEpoch = storage.getItem(EPOCH_KEY);
      if (!activeEpoch || activeEpoch === state.resetEpoch) {
        storage.setItem(
          attemptJournalKey(state.resetEpoch, attempt.id),
          JSON.stringify(attempt),
        );
        progressChanged();
        enqueueAttemptTelemetry(attempt);
      }
    } catch {
      // Continue with memory update and report unsaved mode below
    }
  }

  const nextAttempts = [...state.attempts, attempt];
  const nextBase: StudentProgressState = {
    ...state,
    revision: state.revision + 1,
    updatedAt: new Date().toISOString(),
    attempts: nextAttempts,
  };
  const nextState: StudentProgressState = {
    ...nextBase,
    objectives: deriveAllObjectives(nextBase, contentVersionByLesson),
  };

  const saved = saveSnapshot(nextState, storage);
  return { state: nextState, ...saved };
}

export function updateLessonVisit(
  state: StudentProgressState,
  visit: {
    lessonId: LessonId;
    contentVersion: string;
    lastBaseTimeMs: number;
    visitedSceneId: string;
    completedGateIds: readonly string[];
  },
  storageArg?: StorageLike | null,
): StudentProgressState {
  const prev = state.lessons[visit.lessonId];
  const versionChanged = prev && prev.contentVersion !== visit.contentVersion;
  const visitedSceneIds = versionChanged
    ? [visit.visitedSceneId]
    : Array.from(
        new Set([...(prev?.visitedSceneIds ?? []), visit.visitedSceneId]),
      );
  const completedGateIds = versionChanged
    ? []
    : Array.from(
        new Set([...(prev?.completedGateIds ?? []), ...visit.completedGateIds]),
      );

  const nextBase: StudentProgressState = {
    ...state,
    revision: state.revision + 1,
    updatedAt: new Date().toISOString(),
    lessons: {
      ...state.lessons,
      [visit.lessonId]: {
        lessonId: visit.lessonId,
        contentVersion: visit.contentVersion,
        lastBaseTimeMs: versionChanged ? 0 : visit.lastBaseTimeMs,
        visitedSceneIds,
        completedGateIds,
        lastVisitedAt: new Date().toISOString(),
      },
    },
  };
  const nextState: StudentProgressState = {
    ...nextBase,
    objectives: deriveAllObjectives(nextBase),
  };
  saveSnapshot(nextState, storageArg);
  return nextState;
}

export function upsertPracticeSession(
  state: StudentProgressState,
  session: PracticeSession,
  storageArg?: StorageLike | null,
): {
  state: StudentProgressState;
  storageMode: 'persisted' | 'near-limit' | 'unsaved';
  notice: string | null;
} {
  const storage = storageArg === undefined ? getBrowserStorage() : storageArg;
  const isNew = !state.practiceSessions.some((s) => s.id === session.id);
  if (
    isNew &&
    storage &&
    measureNamespaceBytes(storage) >= STORAGE_WARN_BYTES
  ) {
    // At 3 MiB, stop creating additional persistent sessions; keep in memory
    const nextState: StudentProgressState = {
      ...state,
      practiceSessions: [...state.practiceSessions, session],
    };
    return {
      state: nextState,
      storageMode: 'unsaved',
      notice: 'Storage above 3 MiB: new session kept in unsaved memory mode.',
    };
  }
  const nextSessions = isNew
    ? [...state.practiceSessions, session]
    : state.practiceSessions.map((s) => (s.id === session.id ? session : s));
  const nextState: StudentProgressState = {
    ...state,
    revision: state.revision + 1,
    updatedAt: new Date().toISOString(),
    practiceSessions: nextSessions,
  };
  const saved = saveSnapshot(nextState, storage);
  return { state: nextState, ...saved };
}

export function upsertAssessmentSession(
  state: StudentProgressState,
  session: AssessmentSession,
  storageArg?: StorageLike | null,
): StudentProgressState {
  const exists = state.assessments.some((s) => s.id === session.id);
  const nextAssessments = exists
    ? state.assessments.map((s) => (s.id === session.id ? session : s))
    : [...state.assessments, session];
  const nextState: StudentProgressState = {
    ...state,
    revision: state.revision + 1,
    updatedAt: new Date().toISOString(),
    assessments: nextAssessments,
  };
  saveSnapshot(nextState, storageArg);
  return nextState;
}

export function updatePreferences(
  state: StudentProgressState,
  patch: Partial<LearnerPreferences>,
  storageArg?: StorageLike | null,
): StudentProgressState {
  const now = new Date().toISOString();
  const nextState: StudentProgressState = {
    ...state,
    revision: state.revision + 1,
    updatedAt: now,
    preferencesUpdatedAt: now,
    preferences: { ...state.preferences, ...patch },
  };
  saveSnapshot(nextState, storageArg);
  return nextState;
}

export function resetProgress(
  storageArg?: StorageLike | null,
): StudentProgressState {
  const storage = storageArg === undefined ? getBrowserStorage() : storageArg;
  const fresh = createEmptyProgressState();
  if (!storage) return fresh;
  try {
    // Write new epoch pointer FIRST before removing old keys
    storage.setItem(EPOCH_KEY, fresh.resetEpoch);
    storage.setItem(snapshotKey(fresh.resetEpoch), JSON.stringify(fresh));
    progressChanged();
    const keysToRemove: string[] = [];
    const newSnap = snapshotKey(fresh.resetEpoch);
    for (let i = 0; i < storage.length; i += 1) {
      const k = storage.key(i);
      if (
        k &&
        k.startsWith('just-maths:g5:') &&
        k !== EPOCH_KEY &&
        k !== newSnap
      ) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      storage.removeItem(k);
    }
  } catch {
    // Memory state still starts fresh
  }
  return fresh;
}

export function exportProgressJson(state: StudentProgressState): string {
  return JSON.stringify(state, null, 2);
}

export function importProgressJson(
  rawJson: string,
  storageArg?: StorageLike | null,
): { ok: true; state: StudentProgressState } | { ok: false; error: string } {
  if (new TextEncoder().encode(rawJson).byteLength > MAX_STORAGE_BYTES) {
    return { ok: false, error: 'Import file exceeds 4 MiB limit.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Import file is not valid JSON.' };
  }
  const check = validateProgressPayload(parsed);
  if (!check.ok) {
    return { ok: false, error: check.message };
  }
  // Check for conflicting duplicate attempt IDs
  const seen = new Map<string, string>();
  for (const att of check.state.attempts) {
    const serialized = canonicalJson(att);
    const prev = seen.get(att.id);
    if (prev && prev !== serialized) {
      return {
        ok: false,
        error: `Conflicting payload for attempt ${att.id}.`,
      };
    }
    seen.set(att.id, serialized);
  }
  saveSnapshot(check.state, storageArg);
  return { ok: true, state: check.state };
}

/**
 * Tab-ownership lease for mutable practice/assessment sessions:
 * uses navigator.locks when available, or a tab storage lease with 15s expiry.
 */
export function acquireSessionLease(
  sessionId: string,
  ownerId: string,
  storageArg?: StorageLike | null,
  nowMs = Date.now(),
): { acquired: boolean; release: () => void } {
  const storage = storageArg === undefined ? getBrowserStorage() : storageArg;
  if (!storage) return { acquired: true, release: () => {} };
  const key = `just-maths:g5:lease:${sessionId}`;
  try {
    const raw = storage.getItem(key);
    if (raw) {
      const existing = JSON.parse(raw) as {
        ownerId: string;
        expiresAt: number;
      };
      if (existing.ownerId !== ownerId && existing.expiresAt > nowMs) {
        return { acquired: false, release: () => {} };
      }
    }
    storage.setItem(
      key,
      JSON.stringify({ ownerId, expiresAt: nowMs + 15_000 }),
    );
    return {
      acquired: true,
      release: () => {
        try {
          const cur = storage.getItem(key);
          if (
            cur &&
            (JSON.parse(cur) as { ownerId: string }).ownerId === ownerId
          ) {
            storage.removeItem(key);
          }
        } catch {
          // ignore
        }
      },
    };
  } catch {
    return { acquired: true, release: () => {} };
  }
}
