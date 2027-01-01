import { BOARD_LABELS } from './boards';
import {
  inferGradeLevel,
  resolveBoard,
  type LearningCatalogue,
  type LessonAddress,
  type LessonProgressKey,
} from './catalogue';
import {
  CURRICULUM_BOARDS,
  type CurriculumBoard,
  type Lesson,
  type ScienceStrand,
  type Subject,
  type Year,
  GRADE_LEVELS,
  type GradeLevel,
} from './schema';
import { isContentId, MAX_CONTENT_ID_LENGTH } from './validation';

const MAX_SEGMENTS = 5;
export const MAX_LEARNING_PATH_LENGTH =
  MAX_SEGMENTS * MAX_CONTENT_ID_LENGTH + MAX_SEGMENTS - 1;

export type BoardFilter = CurriculumBoard | 'combined';
export type GradeFilter = `${GradeLevel}` | 'all';

export interface LearningNavigationOptions {
  readonly board?: BoardFilter;
  readonly grade?: GradeFilter;
}

export interface LearningMetadata {
  readonly board?: CurriculumBoard;
  readonly frameworkVersion?: string;
  readonly gradeLevel?: GradeLevel;
  readonly strand?: ScienceStrand;
  readonly objectiveCodes?: readonly string[];
  readonly canonicalTopicId?: string;
}

type Entry = { id: string; title: string };
type LinkItem = { path: string; label: string };
export type NavigationCard = LinkItem & {
  subject?: Pick<Subject, 'title' | 'icon' | 'accent'>;
  note?: string;
  metadata?: LearningMetadata;
  progress?: {
    kind: 'lesson' | 'group';
    lessons: LessonProgressKey[];
    canonicalTopicIds?: readonly string[];
  };
};

export interface LearningNavigation {
  title: string;
  eyebrow: string;
  introduction: string;
  breadcrumbs: LinkItem[];
  cards: NavigationCard[];
  empty?: string;
  objectives?: string[];
  metadata?: LearningMetadata;
  previous?: LinkItem;
  next?: LinkItem;
}

export { BOARD_LABELS } from './boards';

const link = (path: string, { title }: Entry): LinkItem => ({
  path,
  label: title,
});

const progressKey = (lesson: Lesson): LessonProgressKey => ({
  lessonId: lesson.id,
  contentVersion: lesson.contentVersion,
  assessmentVersion: lesson.assessmentVersion,
});

const unitProgress = (lessons: readonly Lesson[]) => ({
  kind: 'group' as const,
  lessons: lessons.map(progressKey),
  canonicalTopicIds: Array.from(
    new Set(
      lessons
        .map((lesson) => lesson.canonicalTopicId)
        .filter((id): id is string => Boolean(id)),
    ),
  ),
});

function isBoardSlug(part: string): part is CurriculumBoard {
  return (CURRICULUM_BOARDS as readonly string[]).includes(part);
}

function parseGradeSlug(part: string): GradeLevel | undefined {
  if (part === 'grade-1' || part === 'year-1' || part === 'stage-1') return 1;
  if (part === 'grade-2' || part === 'year-2' || part === 'stage-2') return 2;
  if (part === 'grade-3' || part === 'year-3' || part === 'stage-3') return 3;
  if (part === 'grade-4' || part === 'year-4' || part === 'stage-4') return 4;
  if (part === 'grade-5' || part === 'year-5' || part === 'stage-5') return 5;
  if (part === 'grade-6' || part === 'year-6' || part === 'stage-6') return 6;
  if (part === 'grade-7') return 7;
  if (part === 'grade-8') return 8;
  if (part === 'grade-9') return 9;
  if (part === 'grade-10') return 10;
  if (part === 'grade-11') return 11;
  if (part === 'grade-12') return 12;
  if (part === 'grade-13') return 13;
  return undefined;
}

function gradeSlugForBoard(board: CurriculumBoard, grade: GradeLevel): string {
  return board === 'cambridge-primary' ? `stage-${grade}` : `grade-${grade}`;
}

function gradeLabelForBoard(board: CurriculumBoard, grade: GradeLevel): string {
  if (board === 'cambridge-primary') return `Stage ${grade} (Grade ${grade})`;
  if (board === 'sri-lanka-national') return `Grade ${grade}`;
  return `Year ${grade} (Grade ${grade})`;
}

function resolveYearForBoardGrade(
  catalogue: LearningCatalogue,
  board: CurriculumBoard,
  grade: GradeLevel,
): Year | undefined {
  return catalogue.years.find((year) => {
    const yearGrade = inferGradeLevel(year.gradeLevel, year.id);
    if (yearGrade !== grade) return false;
    const yearBoard = year.board ?? 'edexcel-iprimary';
    if (yearBoard === board) return true;
    return catalogue
      .subjectsForYear(year.id)
      .some((subject) => resolveBoard(subject.board, year.board) === board);
  });
}

export function resolveLessonAddress(
  catalogue: LearningCatalogue,
  path: string,
): (LessonAddress & { year?: Year; subject?: Subject }) | undefined {
  if (!path) return undefined;
  const parts = path.split('/');
  if (parts.length > MAX_SEGMENTS || parts.some((part) => !isContentId(part))) {
    return undefined;
  }

  if (isBoardSlug(parts[0])) {
    const [board, gradeSlug, subjectId, unitId, lessonId] = parts;
    if (!gradeSlug || !subjectId || !unitId || !lessonId) return undefined;
    const grade = parseGradeSlug(gradeSlug);
    if (!grade) return undefined;
    const year = resolveYearForBoardGrade(catalogue, board, grade);
    if (!year) return undefined;
    const subject = catalogue
      .subjectsForYear(year.id, board)
      .find((entry) => entry.id === subjectId);
    if (!subject) return undefined;
    return {
      board,
      yearId: year.id,
      subjectId,
      unitId,
      lessonId,
      year,
      subject,
    };
  }

  if (parts.length !== 4) return undefined;
  const [yearId, subjectId, unitId, lessonId] = parts;
  const year = catalogue.years.find((entry) => entry.id === yearId);
  if (!year) return undefined;
  const subject = catalogue
    .subjectsForYear(yearId)
    .find((entry) => entry.id === subjectId);
  if (!subject) return undefined;
  return {
    board: resolveBoard(subject.board, year.board),
    yearId,
    subjectId,
    unitId,
    lessonId,
    year,
    subject,
  };
}

function buildSubjectTreeNavigation({
  catalogue,
  breadcrumbs,
  basePath,
  year,
  board,
  subject,
  unitId,
  lessonId,
}: {
  catalogue: LearningCatalogue;
  breadcrumbs: LinkItem[];
  basePath: string;
  year: Year;
  board: CurriculumBoard;
  subject: Subject;
  unitId?: string;
  lessonId?: string;
}): LearningNavigation | undefined {
  const subjectPath = `${basePath}/${subject.id}`;
  const gradeLevel = inferGradeLevel(
    subject.gradeLevel ?? year.gradeLevel,
    year.id,
  );
  const frameworkVersion = subject.frameworkVersion ?? year.frameworkVersion;
  breadcrumbs.push(link(subjectPath, subject));

  if (!unitId) {
    return {
      title: subject.title,
      eyebrow: `${year.title}${frameworkVersion ? ` · ${frameworkVersion}` : ''}`,
      introduction:
        subject.status === 'planned'
          ? 'We are getting these lessons ready.'
          : 'Pick a unit to see its lessons.',
      breadcrumbs,
      metadata: {
        board,
        frameworkVersion,
        gradeLevel,
      },
      cards:
        subject.status === 'planned'
          ? []
          : subject.units.map((unit) => ({
              ...link(`${subjectPath}/${unit.id}`, unit),
              metadata: {
                board,
                frameworkVersion,
                gradeLevel,
                strand: unit.strand,
                canonicalTopicId: unit.canonicalTopicId,
              },
              progress: unitProgress(unit.lessons),
            })),
      empty:
        subject.status === 'planned'
          ? 'This subject is coming soon.'
          : 'There are no units to show yet.',
    };
  }

  // Planned subjects must not expose lesson material by a guessed URL.
  if (subject.status !== 'available') return undefined;
  const unit = subject.units.find(({ id }) => id === unitId);
  if (!unit) return undefined;
  const unitPath = `${subjectPath}/${unitId}`;
  breadcrumbs.push(link(unitPath, unit));

  if (!lessonId) {
    return {
      title: unit.title,
      eyebrow: `${year.title} · ${subject.title}`,
      introduction: 'Choose a lesson to find out what you will learn.',
      breadcrumbs,
      metadata: {
        board,
        frameworkVersion,
        gradeLevel,
        strand: unit.strand,
        canonicalTopicId: unit.canonicalTopicId,
      },
      cards: unit.lessons.map((lesson) => ({
        ...link(`${unitPath}/${lesson.id}`, lesson),
        metadata: {
          board: lesson.board ?? board,
          frameworkVersion: lesson.frameworkVersion ?? frameworkVersion,
          gradeLevel: lesson.gradeLevel ?? gradeLevel,
          strand: lesson.strand ?? unit.strand,
          objectiveCodes: lesson.objectiveCodes,
          canonicalTopicId: lesson.canonicalTopicId ?? unit.canonicalTopicId,
        },
        progress: {
          kind: 'lesson' as const,
          lessons: [progressKey(lesson)],
          canonicalTopicIds: lesson.canonicalTopicId
            ? [lesson.canonicalTopicId]
            : undefined,
        },
      })),
      empty: 'There are no lessons in this unit yet.',
    };
  }

  const lesson = catalogue.findLesson({
    board,
    yearId: year.id,
    subjectId: subject.id,
    unitId,
    lessonId,
  });
  if (!lesson) return undefined;
  const fullPath = `${unitPath}/${lessonId}`;
  breadcrumbs.push(link(fullPath, lesson));
  const lessons = subject.units.flatMap((sibling) =>
    sibling.lessons.map((entry) =>
      link(`${subjectPath}/${sibling.id}/${entry.id}`, entry),
    ),
  );
  const index = lessons.findIndex((item) => item.path === fullPath);
  return {
    title: lesson.title,
    eyebrow: `${year.title} · ${subject.title}`,
    introduction: 'Here is what you will learn.',
    breadcrumbs,
    cards: [],
    objectives: lesson.objectives.map(({ text }) => text),
    metadata: {
      board: lesson.board ?? board,
      frameworkVersion: lesson.frameworkVersion ?? frameworkVersion,
      gradeLevel: lesson.gradeLevel ?? gradeLevel,
      strand: lesson.strand ?? unit.strand,
      objectiveCodes: lesson.objectiveCodes,
      canonicalTopicId: lesson.canonicalTopicId ?? unit.canonicalTopicId,
    },
    previous: lessons[index - 1],
    next: lessons[index + 1],
  };
}

export function buildLearningNavigation(
  catalogue: LearningCatalogue,
  path: string,
  options: LearningNavigationOptions = {},
): LearningNavigation | undefined {
  const home = { path: '', label: 'Learning library' };
  const boardFilter = options.board ?? 'combined';
  const gradeFilter = options.grade ?? 'all';

  if (path === '') {
    const filteredYears = catalogue.years.filter((year) => {
      const yearGrade = inferGradeLevel(year.gradeLevel, year.id);
      if (
        gradeFilter !== 'all' &&
        yearGrade !== undefined &&
        String(yearGrade) !== gradeFilter
      ) {
        return false;
      }
      if (boardFilter === 'combined') return true;
      const yearBoard = year.board ?? 'edexcel-iprimary';
      if (yearBoard === boardFilter) return true;
      return catalogue
        .subjectsForYear(year.id)
        .some(
          (subject) => resolveBoard(subject.board, year.board) === boardFilter,
        );
    });

    return {
      title: home.label,
      eyebrow:
        boardFilter === 'combined'
          ? 'Studytomy · Grades 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12 and 13 (Edexcel, Cambridge & Sri Lankan National Syllabus)'
          : `Studytomy · ${BOARD_LABELS[boardFilter]}`,
      introduction: 'Choose your year or stage to find a subject.',
      breadcrumbs: [home],
      cards: filteredYears.map((year) => {
        const yearBoard = year.board ?? 'edexcel-iprimary';
        const yearGrade = inferGradeLevel(year.gradeLevel, year.id);
        return {
          ...link(year.id, year),
          note:
            year.frameworkVersion ??
            `${BOARD_LABELS[yearBoard]} · ${catalogue
              .subjectsForYear(year.id)
              .map((subject) => subject.title)
              .join(' and ')}`,
          metadata: {
            board: yearBoard,
            frameworkVersion: year.frameworkVersion,
            gradeLevel: yearGrade,
          },
        };
      }),
      empty: 'No year or stage matches the selected board and grade filter.',
    };
  }

  const parts = path.split('/');
  if (parts.length > MAX_SEGMENTS || parts.some((part) => !isContentId(part))) {
    return undefined;
  }

  // Board-scoped 5-segment paths: /learn/$board/$grade/$subject/$unit/$lesson
  if (isBoardSlug(parts[0])) {
    const [board, gradeSlug, subjectId, unitId, lessonId] = parts;
    const breadcrumbs: LinkItem[] = [
      home,
      { path: board, label: BOARD_LABELS[board] },
    ];
    if (!gradeSlug) {
      const grades: GradeLevel[] = [...GRADE_LEVELS].filter(
        (g) =>
          (gradeFilter === 'all' || String(g) === gradeFilter) &&
          resolveYearForBoardGrade(catalogue, board, g) !== undefined,
      );
      return {
        title: BOARD_LABELS[board],
        eyebrow: 'Curriculum Board',
        introduction: 'Choose your grade level.',
        breadcrumbs,
        metadata: { board },
        cards: grades.map((grade) => ({
          path: `${board}/${gradeSlugForBoard(board, grade)}`,
          label: gradeLabelForBoard(board, grade),
          metadata: { board, gradeLevel: grade },
        })),
        empty: 'No grades available for this curriculum board yet.',
      };
    }

    const grade = parseGradeSlug(gradeSlug);
    if (!grade) return undefined;
    const year = resolveYearForBoardGrade(catalogue, board, grade);
    if (!year) return undefined;
    const gradePath = `${board}/${gradeSlug}`;
    breadcrumbs.push({
      path: gradePath,
      label: gradeLabelForBoard(board, grade),
    });

    const subjects = catalogue.subjectsForYear(year.id, board);
    if (!subjectId) {
      return {
        title: gradeLabelForBoard(board, grade),
        eyebrow: BOARD_LABELS[board],
        introduction: 'What would you like to learn?',
        breadcrumbs,
        metadata: { board, gradeLevel: grade },
        cards: subjects.map((subject) => ({
          ...link(`${gradePath}/${subject.id}`, subject),
          subject: {
            title: subject.title,
            icon: subject.icon,
            accent: subject.accent,
          },
          note: subject.status === 'planned' ? 'Coming soon' : undefined,
          metadata: {
            board,
            frameworkVersion: subject.frameworkVersion ?? year.frameworkVersion,
            gradeLevel: grade,
          },
          progress:
            subject.status === 'available'
              ? unitProgress(subject.units.flatMap((unit) => unit.lessons))
              : undefined,
        })),
        empty: 'There are no subjects for this grade yet.',
      };
    }

    const subject = subjects.find(({ id }) => id === subjectId);
    if (!subject) return undefined;
    return buildSubjectTreeNavigation({
      catalogue,
      breadcrumbs,
      basePath: gradePath,
      year,
      board,
      subject,
      unitId,
      lessonId,
    });
  }

  // Legacy 4-segment paths: /learn/$yearId/$subjectId/$unitId/$lessonId
  if (parts.length > 4) return undefined;
  const [yearId, subjectId, unitId, lessonId] = parts;
  const year = catalogue.years.find(({ id }) => id === yearId);
  if (!year) return undefined;
  const subjects = catalogue.subjectsForYear(
    yearId,
    boardFilter === 'combined' ? undefined : boardFilter,
  );
  const breadcrumbs = [home, link(yearId, year)];
  const yearBoard = year.board ?? 'edexcel-iprimary';
  const yearGrade = inferGradeLevel(year.gradeLevel, year.id);

  if (!subjectId) {
    return {
      title: year.title,
      eyebrow: 'Choose a subject',
      introduction: 'What would you like to learn?',
      breadcrumbs,
      metadata: {
        board: yearBoard,
        frameworkVersion: year.frameworkVersion,
        gradeLevel: yearGrade,
      },
      cards: subjects.map((subject) => {
        const subjectBoard = resolveBoard(subject.board, year.board);
        return {
          ...link(`${yearId}/${subject.id}`, subject),
          subject: {
            title: subject.title,
            icon: subject.icon,
            accent: subject.accent,
          },
          note: subject.status === 'planned' ? 'Coming soon' : undefined,
          metadata: {
            board: subjectBoard,
            frameworkVersion: subject.frameworkVersion ?? year.frameworkVersion,
            gradeLevel: inferGradeLevel(
              subject.gradeLevel ?? yearGrade,
              year.id,
            ),
          },
          progress:
            subject.status === 'available'
              ? unitProgress(subject.units.flatMap((unit) => unit.lessons))
              : undefined,
        };
      }),
      empty: 'There are no subjects for this year yet.',
    };
  }

  const subject = subjects.find(({ id }) => id === subjectId);
  if (!subject) return undefined;
  return buildSubjectTreeNavigation({
    catalogue,
    breadcrumbs,
    basePath: yearId,
    year,
    board: resolveBoard(subject.board, year.board),
    subject,
    unitId,
    lessonId,
  });
}
