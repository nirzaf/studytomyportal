import { games } from '@/lib/games';
import type { GameId } from '@/lib/games/ids';
import { inferGradeLevel, type LearningCatalogue } from './catalogue';
import type { CurriculumBoard } from './schema';

/**
 * Every playable game has its own page under /games. Each one is drawn from a
 * lesson in the content files, which still holds its reading and practice.
 */
export interface GamePage {
  readonly gameId: GameId;
  readonly title: string;
  readonly mission: string;
  readonly lessonTitle: string;
  /** Where the lesson sits in the content, as year/subject/unit/lesson. */
  readonly path: string;
  readonly gradeLevel: number;
  readonly board: CurriculumBoard;
  readonly subjectId: string;
  readonly subjectTitle: string;
  readonly unitTitle: string;
  /** Every syllabus this game aligns with. */
  readonly boards: readonly CurriculumBoard[];
  /** What the game practises, in a few words each. Used to search the games. */
  readonly skills: readonly string[];
  /** A short label for the group the game belongs to, such as “Year 1 Science”. */
  readonly group: string;
}

export const gameHref = (gameId: string) => `/games/${gameId}`;
export const groupAnchor = (group: string) =>
  group.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Filters games to those aligned with at least one selected syllabus (or all when none selected). */
export function filterGamePagesByBoards(
  pages: readonly GamePage[],
  selectedBoards: readonly CurriculumBoard[],
): GamePage[] {
  if (!selectedBoards.length) return [...pages];
  const wanted = new Set(selectedBoards);
  return pages.filter((page) => page.boards.some((board) => wanted.has(board)));
}

/** The game pages, ordered by year, then subject, then the order of the units. */
export function gamePages(catalogue: LearningCatalogue): GamePage[] {
  const pages: GamePage[] = [];
  for (const entry of catalogue.allLessons()) {
    const block = entry.lesson.blocks.find((b) => b.kind === 'game');
    if (!block || block.kind !== 'game') continue;
    const game = games[block.gameId as GameId];
    if (!game) continue;
    const gradeLevel = inferGradeLevel(entry.gradeLevel, entry.yearId) ?? 0;
    const subjectTitle =
      entry.subjectId.charAt(0).toUpperCase() + entry.subjectId.slice(1);
    pages.push({
      gameId: game.id,
      title: game.title,
      mission: game.mission,
      lessonTitle: entry.lesson.title,
      path: [entry.yearId, entry.subjectId, entry.unitId, entry.lesson.id].join(
        '/',
      ),
      gradeLevel,
      board: entry.board,
      subjectId: entry.subjectId,
      subjectTitle,
      unitTitle: entry.unitTitle,
      boards: [...entry.boards],
      skills: game.skills.map((skill) => skill.label),
      group:
        entry.board === 'sri-lanka-national'
          ? `Sri Lanka · Grade ${gradeLevel} ${subjectTitle}`
          : entry.board === 'cambridge-primary'
            ? `Cambridge · Stage ${gradeLevel} ${subjectTitle}`
            : `Year ${gradeLevel} ${subjectTitle}`,
    });
  }
  // allLessons keeps each subject's unit order, so a stable sort by year and subject is enough.
  return pages
    .map((page, index) => ({ page, index }))
    .sort(
      (a, b) =>
        a.page.gradeLevel - b.page.gradeLevel ||
        a.page.board.localeCompare(b.page.board) ||
        a.page.subjectId.localeCompare(b.page.subjectId) ||
        a.index - b.index,
    )
    .map(({ page }) => page);
}

/** Finds the game page for an old library address, so it can be sent on. */
export function gamePageForPath(
  catalogue: LearningCatalogue,
  path: string,
): GamePage | undefined {
  const lessonId = path.split('/').filter(Boolean).at(-1);
  if (!lessonId) return undefined;
  return gamePages(catalogue).find(
    (page) => page.path === path || page.path.endsWith('/' + lessonId),
  );
}
