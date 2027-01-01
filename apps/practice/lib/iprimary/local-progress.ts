import type {
  LearningProgress,
  LearningProgressRepository,
  LessonMode,
  LessonProgressKey,
  ProgressState,
  QuestionProgress,
} from './catalogue';
import { isContentId } from './validation';
import { progressChanged } from '../progress/changes';

const prefix = 'studytomy.iprimary.progress.v1.';
const continuationKey = `${prefix}latest`;
const lessonKey = (id: string) => `${prefix}lesson.${id}`;
const maxMs = 86_400_000;

export interface ContinueLesson {
  readonly path: string;
  readonly title: string;
}

type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value))
    : {};
}

export function validPosition(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(maxMs, Math.max(0, Math.round(value)))
    : 0;
}

function validVersion(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 1_000_000
  );
}

function validMode(value: unknown): value is LessonMode {
  return (
    value === 'read' ||
    value === 'watch' ||
    value === 'listen' ||
    value === 'practise'
  );
}

export function decodeProgress(
  input: unknown,
  lessonId: string,
): LearningProgress | undefined {
  const value = object(input);
  if (
    value.schemaVersion !== 1 ||
    value.lessonId !== lessonId ||
    !isContentId(value.lessonId) ||
    !validVersion(value.contentVersion) ||
    !validVersion(value.assessmentVersion) ||
    (value.state !== 'not_started' &&
      value.state !== 'in_progress' &&
      value.state !== 'completed')
  )
    return undefined;
  const position = object(value.position);
  const checks: [string, QuestionProgress][] = [];
  for (const [id, entry] of Object.entries(object(value.checks))) {
    const check = object(entry);
    if (
      isContentId(id) &&
      (check.last === 'correct' || check.last === 'incorrect') &&
      typeof check.wrong === 'number' &&
      Number.isSafeInteger(check.wrong) &&
      check.wrong >= 0
    ) {
      checks.push([id, { wrong: check.wrong, last: check.last }]);
    }
  }
  return {
    schemaVersion: 1,
    lessonId,
    contentVersion: value.contentVersion,
    assessmentVersion: value.assessmentVersion,
    state: value.state,
    correctRequiredCheckIds: Array.isArray(value.correctRequiredCheckIds)
      ? [...new Set(value.correctRequiredCheckIds.filter(isContentId))]
      : [],
    checks: Object.fromEntries(checks),
    mode: validMode(value.mode) ? value.mode : 'read',
    position: {
      videoMsByBlock: Object.fromEntries(
        Object.entries(object(position.videoMsByBlock))
          .filter(([id]) => isContentId(id))
          .map(([id, time]) => [id, validPosition(time)]),
      ),
      audioMs: validPosition(position.audioMs),
    },
  };
}

export function progressFor(
  previous: LearningProgress | undefined,
  key: LessonProgressKey,
): LearningProgress {
  const sameLesson = previous?.lessonId === key.lessonId ? previous : undefined;
  const sameAssessment =
    sameLesson?.assessmentVersion === key.assessmentVersion;
  const sameContent = sameLesson?.contentVersion === key.contentVersion;
  return {
    schemaVersion: 1,
    ...key,
    state: sameAssessment
      ? sameLesson.state
      : sameLesson
        ? 'in_progress'
        : 'not_started',
    correctRequiredCheckIds: sameAssessment
      ? sameLesson.correctRequiredCheckIds
      : [],
    checks: sameAssessment ? sameLesson.checks : {},
    mode: sameContent ? sameLesson.mode : 'read',
    position: sameContent
      ? sameLesson.position
      : { videoMsByBlock: {}, audioMs: 0 },
  };
}

export function recordPractice(
  progress: LearningProgress,
  required: readonly string[],
  questionId: string,
  result: 'correct' | 'incorrect',
): LearningProgress {
  const checks = {
    ...progress.checks,
    [questionId]: {
      wrong:
        (Object.hasOwn(progress.checks, questionId)
          ? progress.checks[questionId].wrong
          : 0) + Number(result === 'incorrect'),
      last: result,
    },
  };
  const earned = new Set(progress.correctRequiredCheckIds);
  if (result === 'correct' && required.includes(questionId))
    earned.add(questionId);
  return {
    ...progress,
    checks,
    correctRequiredCheckIds: required.filter((id) => earned.has(id)),
    state:
      required.length > 0 && required.every((id) => earned.has(id))
        ? 'completed'
        : 'in_progress',
  };
}

export const progressLabels: Record<ProgressState, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};

export function createLocalLearningProgress(
  getStorage: () => StoragePort | undefined,
) {
  const memory = new Map<string, string>();
  const volatile = new Set<string>();
  const listeners = new Set<() => void>();
  let revision = 1;
  let persistent = true;
  function publish() {
    revision += 1;
    listeners.forEach((listener) => listener());
  }
  function read(key: string): unknown {
    try {
      const port = getStorage();
      const raw =
        volatile.has(key) || !port ? memory.get(key) : port.getItem(key);
      return typeof raw === 'string' ? JSON.parse(raw) : undefined;
    } catch {
      try {
        return JSON.parse(memory.get(key) ?? 'null');
      } catch {
        return undefined;
      }
    }
  }
  function write(key: string, value: unknown) {
    const data = JSON.stringify(value);
    memory.set(key, data);
    try {
      const port = getStorage();
      if (!port) throw new Error('browser storage unavailable');
      port.setItem(key, data);
      progressChanged();
      volatile.delete(key);
    } catch {
      volatile.add(key);
      persistent = false;
    }
    publish();
  }
  const readLesson = (lessonId: string) =>
    decodeProgress(read(lessonKey(lessonId)), lessonId);
  const writeLesson = (value: LearningProgress) =>
    write(lessonKey(value.lessonId), value);
  const repository: LearningProgressRepository = {
    find: async (lessonId) => readLesson(lessonId),
    save: async (value) => writeLesson(value),
  };
  return {
    repository,
    snapshot: () => revision,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    hasStorage: () => persistent,
    storageChanged: (event: Pick<StorageEvent, 'key'>) => {
      if (event.key === null || event.key.startsWith(prefix)) publish();
    },
    readLesson,
    update(
      key: LessonProgressKey,
      change: (value: LearningProgress) => LearningProgress,
    ) {
      writeLesson(change(progressFor(readLesson(key.lessonId), key)));
    },
    recordVisit(key: LessonProgressKey, continuation: ContinueLesson) {
      const current = progressFor(readLesson(key.lessonId), key);
      writeLesson({
        ...current,
        state: current.state === 'completed' ? 'completed' : 'in_progress',
      });
      write(continuationKey, continuation);
    },
    continuation(): ContinueLesson | undefined {
      const { path, title } = object(read(continuationKey));
      if (
        typeof path !== 'string' ||
        typeof title !== 'string' ||
        title.length < 1 ||
        title.length > 160
      )
        return undefined;
      const parts = path.split('/');
      if (
        (parts.length !== 4 && parts.length !== 5) ||
        !parts.every(isContentId)
      )
        return undefined;
      return { path, title };
    },
  };
}
