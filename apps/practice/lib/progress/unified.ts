import type { ProgressState } from '../iprimary/catalogue';
import {
  CURRICULUM_BOARDS,
  GRADE_LEVELS,
  SCIENCE_STRANDS,
  type CurriculumBoard,
  type GradeLevel,
  type ScienceStrand,
} from '../iprimary/schema';
import { isContentId } from '../iprimary/validation';
import { progressChanged } from './changes';
import type { StudentProgressState } from '../curriculum/types';
import {
  exportProgressJson,
  importProgressJson,
  type StorageLike,
} from './store';

export const MASTERY_STORAGE_KEY = 'studytomy.mastery.v1';

export interface LearningMasteryRecord {
  readonly lessonId: string;
  readonly board: CurriculumBoard;
  readonly gradeLevel?: GradeLevel;
  readonly subjectId?: string;
  readonly strand?: ScienceStrand;
  readonly canonicalTopicId?: string;
  readonly objectiveCodes: readonly string[];
  readonly state: ProgressState;
  readonly updatedAt: string;
}

export interface CrossBoardMasteryState {
  readonly schemaVersion: 1;
  readonly records: Readonly<Record<string, LearningMasteryRecord>>;
}

export interface CanonicalTopicMasterySummary {
  readonly canonicalTopicId: string;
  readonly sharedConceptMastered: boolean;
  readonly completedBoards: readonly CurriculumBoard[];
  readonly completedObjectiveCodes: readonly string[];
  readonly pendingObjectiveCodes: readonly string[];
}

export function createEmptyMasteryState(): CrossBoardMasteryState {
  return {
    schemaVersion: 1,
    records: {},
  };
}

function isBoard(value: unknown): value is CurriculumBoard {
  return (
    typeof value === 'string' &&
    (CURRICULUM_BOARDS as readonly string[]).includes(value)
  );
}

function isStrand(value: unknown): value is ScienceStrand {
  return (
    typeof value === 'string' &&
    (SCIENCE_STRANDS as readonly string[]).includes(value)
  );
}

export function decodeMasteryState(raw: unknown): CrossBoardMasteryState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createEmptyMasteryState();
  }
  const obj = raw as Record<string, unknown>;
  if (
    obj.schemaVersion !== 1 ||
    !obj.records ||
    typeof obj.records !== 'object' ||
    Array.isArray(obj.records)
  ) {
    return createEmptyMasteryState();
  }
  const records: Record<string, LearningMasteryRecord> = {};
  for (const [lessonId, entry] of Object.entries(
    obj.records as Record<string, unknown>,
  )) {
    if (!isContentId(lessonId) || !entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    if (!isBoard(item.board)) continue;
    if (
      item.state !== 'not_started' &&
      item.state !== 'in_progress' &&
      item.state !== 'completed'
    ) {
      continue;
    }
    records[lessonId] = {
      lessonId,
      board: item.board,
      gradeLevel: GRADE_LEVELS.find((grade) => grade === item.gradeLevel),
      subjectId: isContentId(item.subjectId) ? item.subjectId : undefined,
      strand: isStrand(item.strand) ? item.strand : undefined,
      canonicalTopicId: isContentId(item.canonicalTopicId)
        ? item.canonicalTopicId
        : undefined,
      objectiveCodes: Array.isArray(item.objectiveCodes)
        ? item.objectiveCodes.filter(
            (code): code is string =>
              typeof code === 'string' && code.trim().length > 0,
          )
        : [],
      state: item.state,
      updatedAt:
        typeof item.updatedAt === 'string'
          ? item.updatedAt
          : new Date().toISOString(),
    };
  }
  return { schemaVersion: 1, records };
}

export function recordLearningMastery(
  state: CrossBoardMasteryState,
  entry: Omit<LearningMasteryRecord, 'updatedAt'> & { updatedAt?: string },
): CrossBoardMasteryState {
  if (!isContentId(entry.lessonId)) return state;
  const previous = state.records[entry.lessonId];
  const mergedState: ProgressState =
    previous?.state === 'completed' || entry.state === 'completed'
      ? 'completed'
      : entry.state;
  return {
    schemaVersion: 1,
    records: {
      ...state.records,
      [entry.lessonId]: {
        lessonId: entry.lessonId,
        board: entry.board,
        gradeLevel: entry.gradeLevel ?? previous?.gradeLevel,
        subjectId: entry.subjectId ?? previous?.subjectId,
        strand: entry.strand ?? previous?.strand,
        canonicalTopicId: entry.canonicalTopicId ?? previous?.canonicalTopicId,
        objectiveCodes: entry.objectiveCodes.length
          ? [...new Set(entry.objectiveCodes)]
          : (previous?.objectiveCodes ?? []),
        state: mergedState,
        updatedAt: entry.updatedAt ?? new Date().toISOString(),
      },
    },
  };
}

export function getCanonicalTopicMastery(
  state: CrossBoardMasteryState,
  canonicalTopicId: string,
  targetBoard: CurriculumBoard,
  requiredObjectiveCodes: readonly string[] = [],
): CanonicalTopicMasterySummary {
  const matching = Object.values(state.records).filter(
    (record) => record.canonicalTopicId === canonicalTopicId,
  );
  const completedBoards = CURRICULUM_BOARDS.filter((board) =>
    matching.some(
      (record) => record.board === board && record.state === 'completed',
    ),
  );
  const completedObjectiveSet = new Set<string>();
  for (const record of matching) {
    if (record.board === targetBoard && record.state === 'completed') {
      for (const code of record.objectiveCodes) {
        completedObjectiveSet.add(code);
      }
    }
  }
  const completedObjectiveCodes = [...completedObjectiveSet];
  const pendingObjectiveCodes = requiredObjectiveCodes.filter(
    (code) => !completedObjectiveSet.has(code),
  );
  return {
    canonicalTopicId,
    sharedConceptMastered: completedBoards.length > 0,
    completedBoards,
    completedObjectiveCodes,
    pendingObjectiveCodes,
  };
}

export function createCrossBoardMasteryStore(
  getStorage: () =>
    Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined,
) {
  let memory = createEmptyMasteryState();
  const listeners = new Set<() => void>();
  let revision = 1;

  function read(): CrossBoardMasteryState {
    try {
      const storage = getStorage();
      const raw = storage?.getItem(MASTERY_STORAGE_KEY);
      if (!raw) return storage ? createEmptyMasteryState() : memory;
      memory = decodeMasteryState(JSON.parse(raw));
      return memory;
    } catch {
      return memory;
    }
  }

  function write(next: CrossBoardMasteryState) {
    memory = next;
    try {
      const storage = getStorage();
      storage?.setItem(MASTERY_STORAGE_KEY, JSON.stringify(next));
      progressChanged();
    } catch {
      // keep memory state
    }
    revision += 1;
    listeners.forEach((listener) => listener());
  }

  return {
    snapshot: () => revision,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    read,
    record(
      entry: Omit<LearningMasteryRecord, 'updatedAt'> & { updatedAt?: string },
    ) {
      const next = recordLearningMastery(read(), entry);
      write(next);
      return next;
    },
    replace(next: CrossBoardMasteryState) {
      write(next);
    },
    reset() {
      const empty = createEmptyMasteryState();
      memory = empty;
      try {
        getStorage()?.removeItem(MASTERY_STORAGE_KEY);
        progressChanged();
      } catch {
        // ignore
      }
      revision += 1;
      listeners.forEach((listener) => listener());
      return empty;
    },
  };
}

export function exportUnifiedProgressJson(
  mathsState: StudentProgressState,
  masteryState: CrossBoardMasteryState,
): string {
  return JSON.stringify(
    {
      ...mathsState,
      crossBoardMastery: masteryState,
    },
    null,
    2,
  );
}

export function importUnifiedProgressJson(
  rawJson: string,
  mathsStorageArg?: StorageLike | null,
):
  | {
      ok: true;
      state: StudentProgressState;
      crossBoardMastery?: CrossBoardMasteryState;
    }
  | { ok: false; error: string } {
  let parsed: Record<string, unknown> | undefined;
  try {
    const candidate = JSON.parse(rawJson);
    if (
      candidate &&
      typeof candidate === 'object' &&
      !Array.isArray(candidate)
    ) {
      parsed = candidate as Record<string, unknown>;
    }
  } catch {
    return { ok: false, error: 'Import file is not valid JSON.' };
  }

  if (!parsed) {
    return { ok: false, error: 'Progress payload must be a JSON object.' };
  }

  const crossBoardRaw = parsed.crossBoardMastery;
  const mathsRes = importProgressJson(
    exportProgressJson(parsed as unknown as StudentProgressState),
    mathsStorageArg,
  );
  if (!mathsRes.ok) return mathsRes;

  return {
    ok: true,
    state: mathsRes.state,
    crossBoardMastery: crossBoardRaw
      ? decodeMasteryState(crossBoardRaw)
      : undefined,
  };
}
