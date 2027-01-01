import type {
  CurriculumBoard,
  GradeLevel,
  Lesson,
  ScienceStrand,
} from './schema';

type Block = Lesson['blocks'][number];
export type ReadableBlock = Exclude<
  Block,
  { kind: 'video' | 'game' | 'practice' }
>;
export type PracticeBlock = Extract<Block, { kind: 'practice' }>;
export type PracticeQuestion = PracticeBlock['questions'][number];
export type VideoBlock = Extract<Block, { kind: 'video' }>;

export function projectLessonViewer(
  lesson: Lesson,
  context?: {
    board?: CurriculumBoard;
    frameworkVersion?: string;
    gradeLevel?: GradeLevel;
    subjectId?: string;
    strand?: ScienceStrand;
  },
) {
  return {
    id: lesson.id,
    contentVersion: lesson.contentVersion,
    assessmentVersion: lesson.assessmentVersion,
    board: lesson.board ?? context?.board,
    frameworkVersion: lesson.frameworkVersion ?? context?.frameworkVersion,
    gradeLevel: lesson.gradeLevel ?? context?.gradeLevel,
    subjectId: context?.subjectId,
    strand: lesson.strand ?? context?.strand,
    objectiveCodes: lesson.objectiveCodes ?? [],
    canonicalTopicId: lesson.canonicalTopicId,
    manipulativeIds: lesson.manipulativeIds ?? [],
    requiredChecks: lesson.requiredChecks,
    practice: lesson.blocks.filter((block) => block.kind === 'practice'),
    videos: lesson.blocks.filter((block) => block.kind === 'video'),
    games: lesson.blocks.filter((block) => block.kind === 'game'),
    reading: lesson.blocks.filter(
      (block) =>
        block.kind !== 'video' &&
        block.kind !== 'game' &&
        block.kind !== 'practice',
    ),
    narration: lesson.narration,
  };
}

export type LessonViewerData = ReturnType<typeof projectLessonViewer>;

export function sectionAt(
  sections: readonly { startMs: number; endMs: number }[],
  seconds: number,
): number {
  const ms = seconds * 1000;
  return sections.findIndex(
    ({ startMs, endMs }) => startMs <= ms && ms < endMs,
  );
}

export function rewindTen(seconds: number): number {
  return Math.max(0, Number.isFinite(seconds) ? seconds - 10 : 0);
}

export function chooseLocalEnglishVoice<
  T extends { localService: boolean; lang: string },
>(voices: readonly T[]): T | undefined {
  const local = voices.filter(({ localService }) => localService);
  return (
    local.find(({ lang }) => /^en[-_]gb$/i.test(lang)) ??
    local.find(({ lang }) => /^en([-_]|$)/i.test(lang))
  );
}
