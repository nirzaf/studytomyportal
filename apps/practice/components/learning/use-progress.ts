import { tab } from '@/lib/progress/tab';
import { useEffect, useSyncExternalStore } from 'react';
import {
  createLocalLearningProgress,
  progressFor,
} from '@/lib/iprimary/local-progress';
import type { LessonProgressKey } from '@/lib/iprimary/catalogue';
import type {
  CurriculumBoard,
  GradeLevel,
  ScienceStrand,
} from '@/lib/iprimary/schema';
import {
  createCrossBoardMasteryStore,
  createEmptyMasteryState,
  MASTERY_STORAGE_KEY,
} from '@/lib/progress/unified';

export const learningProgress = createLocalLearningProgress(() => tab);
export const crossBoardMastery = createCrossBoardMasteryStore(() => tab);

const serverRevision = () => 0;
const emptyMastery = createEmptyMasteryState();

let subscriberCount = 0;
function subscribe(listener: () => void) {
  if (subscriberCount++ === 0) {
    window.addEventListener('storage', learningProgress.storageChanged);
  }
  const removeLearning = learningProgress.subscribe(listener);
  const removeMastery = crossBoardMastery.subscribe(listener);
  return () => {
    removeLearning();
    removeMastery();
    if (--subscriberCount === 0) {
      window.removeEventListener('storage', learningProgress.storageChanged);
    }
  };
}

export function useLearningStorage() {
  return (
    useSyncExternalStore(subscribe, learningProgress.snapshot, serverRevision) >
    0
  );
}

export function useCrossBoardMastery() {
  const ready =
    useSyncExternalStore(
      (listener) => {
        const onStorage = (event: StorageEvent) => {
          if (event.key === null || event.key === MASTERY_STORAGE_KEY) {
            listener();
          }
        };
        window.addEventListener('storage', onStorage);
        const remove = crossBoardMastery.subscribe(listener);
        return () => {
          window.removeEventListener('storage', onStorage);
          remove();
        };
      },
      crossBoardMastery.snapshot,
      serverRevision,
    ) > 0;
  return {
    ready,
    mastery: ready ? crossBoardMastery.read() : emptyMastery,
  };
}

export interface LessonProgressMetadata {
  readonly board?: CurriculumBoard;
  readonly gradeLevel?: GradeLevel;
  readonly subjectId?: string;
  readonly strand?: ScienceStrand;
  readonly canonicalTopicId?: string;
  readonly objectiveCodes?: readonly string[];
}

export function useLessonProgress(
  key: LessonProgressKey,
  path: string,
  title: string,
  metadata?: LessonProgressMetadata,
) {
  const ready = useLearningStorage();
  const { lessonId, contentVersion, assessmentVersion } = key;
  useEffect(() => {
    learningProgress.recordVisit(
      { lessonId, contentVersion, assessmentVersion },
      { path, title },
    );
    const updated = learningProgress.readLesson(lessonId);
    if (updated && metadata?.board) {
      crossBoardMastery.record({
        lessonId,
        board: metadata.board,
        gradeLevel: metadata.gradeLevel,
        subjectId: metadata.subjectId,
        strand: metadata.strand,
        canonicalTopicId: metadata.canonicalTopicId,
        objectiveCodes: metadata.objectiveCodes ?? [],
        state: updated.state,
      });
    }
  }, [
    lessonId,
    contentVersion,
    assessmentVersion,
    path,
    title,
    metadata?.board,
    metadata?.gradeLevel,
    metadata?.subjectId,
    metadata?.strand,
    metadata?.canonicalTopicId,
    metadata?.objectiveCodes,
  ]);
  return {
    ready,
    persistent:
      !ready ||
      (learningProgress.hasStorage() &&
        (() => {
          try {
            return !!window.sessionStorage;
          } catch {
            return false;
          }
        })()),
    progress: progressFor(
      ready ? learningProgress.readLesson(lessonId) : undefined,
      key,
    ),
  };
}
