import {
  curriculumManifest,
  isLessonId,
  isRegisteredObjectiveId,
} from '../curriculum/manifest';
import type {
  AttemptRecord,
  LearnerPreferences,
  LessonId,
  LessonProgress,
  StudentProgressState,
} from '../curriculum/types';
import { canonicalJson } from '../practice/seed';
import { deriveAllObjectives } from './mastery';

export const PROGRESS_SCHEMA_VERSION = 2;
export const MAX_STORAGE_BYTES = 4 * 1024 * 1024;
export const STORAGE_WARN_BYTES = 3 * 1024 * 1024;

export const DEFAULT_PREFERENCES: LearnerPreferences = {
  captions: true,
  reducedMotion: 'system',
  voiceEngine: 'openai',
  voice: 'marin',
  speed: 1,
  music: 'off',
  soundEffects: true,
};

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function containsPrototypePollutionKey(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some((item) => containsPrototypePollutionKey(item));
  }
  const keys = Object.keys(value as Record<string, unknown>);
  for (const k of keys) {
    if (FORBIDDEN_KEYS.has(k)) return true;
    if (containsPrototypePollutionKey((value as Record<string, unknown>)[k])) {
      return true;
    }
  }
  return false;
}

export function createEmptyProgressState(
  options: { resetEpoch?: string; deviceId?: string; nowIso?: string } = {},
): StudentProgressState {
  const now = options.nowIso ?? new Date().toISOString();
  const epoch = options.resetEpoch ?? crypto.randomUUID();
  const deviceId = options.deviceId ?? crypto.randomUUID();
  return {
    schemaVersion: 2,
    curriculumVersion: curriculumManifest.curriculumVersion,
    revision: 0,
    resetEpoch: epoch,
    deviceId,
    updatedAt: now,
    preferencesUpdatedAt: now,
    preferences: { ...DEFAULT_PREFERENCES },
    lessons: {},
    objectives: deriveAllObjectives({
      attempts: [],
      lessons: {},
      objectives: {},
    }),
    attempts: [],
    practiceSessions: [],
    assessments: [],
    lastRoute: '/',
  };
}

export function validateProgressPayload(raw: unknown):
  | { ok: true; state: StudentProgressState }
  | {
      ok: false;
      code: 'INVALID_STRUCTURE' | 'FUTURE_VERSION' | 'PROTOTYPE_POLLUTION';
      message: string;
    } {
  if (containsPrototypePollutionKey(raw)) {
    return {
      ok: false,
      code: 'PROTOTYPE_POLLUTION',
      message: 'Payload contains forbidden property names.',
    };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ok: false,
      code: 'INVALID_STRUCTURE',
      message: 'Progress payload must be a JSON object.',
    };
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.schemaVersion !== 'number') {
    return {
      ok: false,
      code: 'INVALID_STRUCTURE',
      message: 'Missing numeric schemaVersion.',
    };
  }
  if (obj.schemaVersion > PROGRESS_SCHEMA_VERSION) {
    return {
      ok: false,
      code: 'FUTURE_VERSION',
      message: `Unsupported future schemaVersion ${obj.schemaVersion}.`,
    };
  }
  if (obj.schemaVersion !== PROGRESS_SCHEMA_VERSION) {
    return {
      ok: false,
      code: 'INVALID_STRUCTURE',
      message: `Unknown schemaVersion ${obj.schemaVersion}.`,
    };
  }

  if (
    typeof obj.resetEpoch !== 'string' ||
    !obj.resetEpoch.trim() ||
    typeof obj.deviceId !== 'string' ||
    !obj.deviceId.trim() ||
    typeof obj.revision !== 'number' ||
    !Number.isInteger(obj.revision) ||
    obj.revision < 0 ||
    !Array.isArray(obj.attempts) ||
    !Array.isArray(obj.practiceSessions) ||
    !Array.isArray(obj.assessments) ||
    !obj.lessons ||
    typeof obj.lessons !== 'object' ||
    !obj.preferences ||
    typeof obj.preferences !== 'object'
  ) {
    return {
      ok: false,
      code: 'INVALID_STRUCTURE',
      message: 'Progress payload failed structural validation.',
    };
  }

  // Validate lesson keys and attempt IDs/objectives
  for (const lid of Object.keys(obj.lessons as Record<string, unknown>)) {
    if (!isLessonId(lid)) {
      return {
        ok: false,
        code: 'INVALID_STRUCTURE',
        message: `Invalid lesson id ${lid} in progress.`,
      };
    }
  }
  for (const att of obj.attempts as AttemptRecord[]) {
    if (
      !att ||
      typeof att.id !== 'string' ||
      !att.id.trim() ||
      !att.question ||
      !isLessonId(att.question.lessonId) ||
      !isRegisteredObjectiveId(att.question.objectiveId)
    ) {
      return {
        ok: false,
        code: 'INVALID_STRUCTURE',
        message: 'Invalid attempt entry in progress.',
      };
    }
  }

  const candidate = obj as unknown as StudentProgressState;
  const storedSpeed = (candidate.preferences as { speed?: unknown }).speed;
  const migratedSpeed =
    storedSpeed === 0.85
      ? 0.95
      : storedSpeed === 1.15
        ? 1
        : storedSpeed === 0.95
          ? 0.95
          : 1;
  const normalizedCandidate: StudentProgressState = {
    ...candidate,
    preferences: { ...candidate.preferences, speed: migratedSpeed },
  };
  return {
    ok: true,
    state: {
      ...normalizedCandidate,
      objectives: deriveAllObjectives(normalizedCandidate),
    },
  };
}

/**
 * Merges two StudentProgressState snapshots from the same resetEpoch.
 * Rejects attempts with conflicting payloads for the same ID and resolves
 * preferences deterministically by preferencesUpdatedAt -> deviceId -> canonical JSON.
 */
export function mergeProgressStates(
  local: StudentProgressState,
  incoming: StudentProgressState,
): { state: StudentProgressState; conflicts: number } {
  if (local.resetEpoch !== incoming.resetEpoch) {
    return { state: local, conflicts: 0 };
  }

  const attemptMap = new Map<string, AttemptRecord>();
  const attemptJson = new Map<string, string>();
  let conflicts = 0;

  for (const a of local.attempts) {
    attemptMap.set(a.id, a);
    attemptJson.set(a.id, canonicalJson(a));
  }
  for (const a of incoming.attempts) {
    const json = canonicalJson(a);
    const existing = attemptJson.get(a.id);
    if (existing !== undefined) {
      if (existing !== json) {
        conflicts += 1;
      }
      continue;
    }
    attemptMap.set(a.id, a);
    attemptJson.set(a.id, json);
  }

  const lessons: Partial<Record<LessonId, LessonProgress>> = {
    ...local.lessons,
  };
  for (const [lid, incVisit] of Object.entries(incoming.lessons) as [
    LessonId,
    LessonProgress | undefined,
  ][]) {
    if (!incVisit) continue;
    const curVisit = lessons[lid];
    if (!curVisit || incVisit.lastVisitedAt > curVisit.lastVisitedAt) {
      lessons[lid] = incVisit;
    }
  }

  // Deterministic preference winner
  let prefWinner = local;
  if (incoming.preferencesUpdatedAt > local.preferencesUpdatedAt) {
    prefWinner = incoming;
  } else if (incoming.preferencesUpdatedAt === local.preferencesUpdatedAt) {
    if (incoming.deviceId > local.deviceId) {
      prefWinner = incoming;
    } else if (
      incoming.deviceId === local.deviceId &&
      canonicalJson(incoming.preferences) > canonicalJson(local.preferences)
    ) {
      prefWinner = incoming;
    }
  }

  const practiceMap = new Map(local.practiceSessions.map((s) => [s.id, s]));
  for (const s of incoming.practiceSessions) {
    const prev = practiceMap.get(s.id);
    if (!prev || s.attemptIds.length >= prev.attemptIds.length) {
      practiceMap.set(s.id, s);
    }
  }

  const assessMap = new Map(local.assessments.map((s) => [s.id, s]));
  for (const s of incoming.assessments) {
    const prev = assessMap.get(s.id);
    if (!prev || (s.state === 'submitted' && prev.state !== 'submitted')) {
      assessMap.set(s.id, s);
    }
  }

  const mergedAttempts = [...attemptMap.values()];
  const mergedBase: StudentProgressState = {
    ...local,
    revision: Math.max(local.revision, incoming.revision),
    updatedAt:
      incoming.updatedAt > local.updatedAt
        ? incoming.updatedAt
        : local.updatedAt,
    preferencesUpdatedAt: prefWinner.preferencesUpdatedAt,
    preferences: prefWinner.preferences,
    lessons,
    attempts: mergedAttempts,
    practiceSessions: [...practiceMap.values()],
    assessments: [...assessMap.values()],
    objectives: {},
  };

  return {
    state: {
      ...mergedBase,
      objectives: deriveAllObjectives(mergedBase),
    },
    conflicts,
  };
}
