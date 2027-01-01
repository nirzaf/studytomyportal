import { normalizeBoards } from './boards';
import {
  CURRICULUM_BOARDS,
  GRADE_LEVELS,
  parseContentDocument,
  type CurriculumBoard,
  type GradeLevel,
  type Lesson,
  type ScienceStrand,
  type Subject,
  type Unit,
  type Year,
} from './schema';
import { ContentValidationError } from './validation';

export interface ContentInput {
  readonly file: string;
  readonly value: unknown;
}

export interface LessonAddress {
  readonly board?: CurriculumBoard;
  readonly yearId: string;
  readonly subjectId: string;
  readonly unitId: string;
  readonly lessonId: string;
}

export interface CatalogLessonEntry {
  readonly board: CurriculumBoard;
  readonly boards: readonly CurriculumBoard[];
  readonly frameworkVersion?: string;
  readonly gradeLevel?: GradeLevel;
  readonly yearId: string;
  readonly subjectId: string;
  readonly unitId: string;
  readonly unitTitle: string;
  readonly strand?: ScienceStrand;
  readonly canonicalTopicId?: string;
  readonly objectiveCodes: readonly string[];
  readonly lesson: Lesson;
}

export interface LearningCatalogue {
  readonly boards: readonly CurriculumBoard[];
  readonly years: readonly Year[];
  subjectsForYear(yearId: string, board?: CurriculumBoard): readonly Subject[];
  subjectsForBoard(
    board: CurriculumBoard,
    gradeLevel?: GradeLevel,
  ): readonly Subject[];
  allLessons(): readonly CatalogLessonEntry[];
  lessonsByCanonicalTopic(
    canonicalTopicId: string,
  ): readonly CatalogLessonEntry[];
  findLesson(address: LessonAddress): Lesson | undefined;
}

/** Content consumers need not know whether the catalogue came from files or a CMS. */
export interface LearningContentRepository {
  load(): Promise<LearningCatalogue>;
}

export type ProgressState = 'not_started' | 'in_progress' | 'completed';
export type LessonMode = 'read' | 'watch' | 'listen' | 'practise';
export interface QuestionProgress {
  readonly wrong: number;
  readonly last: 'correct' | 'incorrect';
}
export interface LessonProgressKey {
  readonly lessonId: string;
  readonly contentVersion: number;
  readonly assessmentVersion: number;
}
export interface LearningProgress extends LessonProgressKey {
  readonly schemaVersion: 1;
  readonly state: ProgressState;
  readonly correctRequiredCheckIds: readonly string[];
  readonly checks: Readonly<Record<string, QuestionProgress>>;
  readonly mode: LessonMode;
  readonly position: {
    readonly videoMsByBlock: Readonly<Record<string, number>>;
    readonly audioMs: number;
  };
}

export interface LearningProgressRepository {
  find(lessonId: string): Promise<LearningProgress | undefined>;
  save(progress: LearningProgress): Promise<void>;
}

export function inferGradeLevel(
  explicit: GradeLevel | undefined,
  id: string,
): GradeLevel | undefined {
  if (explicit !== undefined && GRADE_LEVELS.includes(explicit))
    return explicit;
  return GRADE_LEVELS.find(
    (grade) => id === String(grade) || id.endsWith('-' + grade),
  );
}

export function resolveBoard(
  subjectBoard: CurriculumBoard | undefined,
  yearBoard: CurriculumBoard | undefined,
): CurriculumBoard {
  return subjectBoard ?? yearBoard ?? 'edexcel-iprimary';
}

export function makeCatalogue(
  inputs: readonly ContentInput[],
  options: { mediaExists?: (asset: string) => boolean } = {},
): LearningCatalogue {
  if (!inputs.length)
    throw new ContentValidationError(
      'content/iprimary',
      '$',
      'no content documents found',
    );
  const years = new Map<string, Year>();
  const subjects = new Map<string, Subject[]>();
  const lessonPaths = new Map<string, string>();
  const parsed = inputs.map(({ file, value }) => ({
    file,
    document: parseContentDocument({
      file,
      value,
      field: '$',
      mediaExists: options.mediaExists,
    }),
  }));
  for (const { file, document: doc } of parsed) {
    if (doc.kind !== 'year') continue;
    if (years.has(doc.id))
      throw new ContentValidationError(
        file,
        '$.id',
        `duplicate year ID "${doc.id}"`,
      );
    years.set(doc.id, doc);
  }
  if (!years.size)
    throw new ContentValidationError(
      'content/iprimary',
      '$',
      'at least one year is required',
    );

  for (const { file, document: doc } of parsed) {
    if (doc.kind !== 'subject') continue;
    const parentYear = years.get(doc.yearId);
    if (!parentYear)
      throw new ContentValidationError(
        file,
        '$.yearId',
        `unknown year ID "${doc.yearId}"`,
      );
    const siblings = subjects.get(doc.yearId) ?? [];
    const docBoard = resolveBoard(doc.board, parentYear.board);
    if (
      siblings.some(
        (sibling) =>
          sibling.id === doc.id &&
          resolveBoard(sibling.board, parentYear.board) === docBoard,
      )
    ) {
      throw new ContentValidationError(
        file,
        '$.id',
        `duplicate subject ID "${doc.id}" for "${doc.yearId}" (${docBoard})`,
      );
    }
    if (doc.status === 'available' && !doc.units.length) {
      throw new ContentValidationError(
        file,
        '$.units',
        'an available subject must have at least one unit',
      );
    }
    siblings.push(doc);
    subjects.set(doc.yearId, siblings);
    for (const [ui, unit] of doc.units.entries()) {
      if (doc.status === 'available' && !unit.lessons.length) {
        throw new ContentValidationError(
          file,
          `$.units[${ui}].lessons`,
          'an available unit must have at least one lesson',
        );
      }
      for (const [li, lesson] of unit.lessons.entries()) {
        const field = `$.units[${ui}].lessons[${li}].id`;
        const previous = lessonPaths.get(lesson.id);
        if (previous) {
          throw new ContentValidationError(
            file,
            field,
            `duplicate lesson ID "${lesson.id}"; already defined at ${previous}`,
          );
        }
        lessonPaths.set(lesson.id, `${file}:${field}`);
      }
    }
  }

  const byOrder = <T extends { id: string; order: number }>(a: T, b: T) =>
    a.order - b.order || a.id.localeCompare(b.id, 'en-GB');
  const sortedYears = [...years.values()].sort(byOrder);
  for (const entries of subjects.values()) {
    entries.sort(byOrder);
    for (const subject of entries) {
      subject.units.sort(byOrder);
      for (const unit of subject.units) unit.lessons.sort(byOrder);
    }
  }

  const boardSet = new Set<CurriculumBoard>();
  const lessonEntries: CatalogLessonEntry[] = [];
  const canonicalIndex = new Map<string, CatalogLessonEntry[]>();

  for (const year of sortedYears) {
    const entries = subjects.get(year.id) ?? [];
    for (const subject of entries) {
      const board = resolveBoard(subject.board, year.board);
      const subjectBoards = normalizeBoards(board, subject.boards);
      for (const b of subjectBoards) boardSet.add(b);
      const gradeLevel = inferGradeLevel(
        subject.gradeLevel ?? year.gradeLevel,
        year.id,
      );
      const frameworkVersion =
        subject.frameworkVersion ?? year.frameworkVersion;
      if (subject.status !== 'available') continue;
      for (const unit of subject.units as readonly Unit[]) {
        for (const lesson of unit.lessons) {
          const canonicalTopicId =
            lesson.canonicalTopicId ?? unit.canonicalTopicId;
          const primaryBoard = lesson.board ?? board;
          const lessonBoards = normalizeBoards(
            primaryBoard,
            lesson.boards ?? subject.boards,
          );
          for (const b of lessonBoards) boardSet.add(b);
          const entry: CatalogLessonEntry = {
            board: primaryBoard,
            boards: lessonBoards,
            frameworkVersion: lesson.frameworkVersion ?? frameworkVersion,
            gradeLevel: lesson.gradeLevel ?? gradeLevel,
            yearId: year.id,
            subjectId: subject.id,
            unitId: unit.id,
            unitTitle: unit.title,
            strand: lesson.strand ?? unit.strand,
            canonicalTopicId,
            objectiveCodes: lesson.objectiveCodes ?? [],
            lesson,
          };
          lessonEntries.push(entry);
          if (canonicalTopicId) {
            const list = canonicalIndex.get(canonicalTopicId) ?? [];
            list.push(entry);
            canonicalIndex.set(canonicalTopicId, list);
          }
        }
      }
    }
  }

  const boards = CURRICULUM_BOARDS.filter((b) => boardSet.has(b));
  const subjectsForYear = (yearId: string, board?: CurriculumBoard) => {
    const entries = subjects.get(yearId) ?? [];
    if (!board) return entries;
    const yearBoard = years.get(yearId)?.board;
    return entries.filter((s) => resolveBoard(s.board, yearBoard) === board);
  };

  return {
    boards: boards.length ? boards : ['edexcel-iprimary'],
    years: sortedYears,
    subjectsForYear,
    subjectsForBoard(board, gradeLevel) {
      const result: Subject[] = [];
      for (const year of sortedYears) {
        const yearGrade = inferGradeLevel(year.gradeLevel, year.id);
        for (const subject of subjectsForYear(year.id, board)) {
          const subjectGrade = inferGradeLevel(
            subject.gradeLevel ?? yearGrade,
            year.id,
          );
          if (gradeLevel !== undefined && subjectGrade !== gradeLevel) continue;
          result.push(subject);
        }
      }
      return result;
    },
    allLessons: () => lessonEntries,
    lessonsByCanonicalTopic: (canonicalTopicId) =>
      canonicalIndex.get(canonicalTopicId) ?? [],
    findLesson: ({ board, yearId, subjectId, unitId, lessonId }) =>
      subjectsForYear(yearId, board)
        .find((s) => s.id === subjectId)
        ?.units.find((u) => u.id === unitId)
        ?.lessons.find((l) => l.id === lessonId),
  };
}
