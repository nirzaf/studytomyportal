import { parseQuery, rank, searchIndex, type SearchIndex } from '../search';
import { BOARD_SHORT_LABELS } from './boards';
import { filterGamePagesByBoards, type GamePage } from './game-pages';
import type { CurriculumBoard } from './schema';

export interface GameFilters {
  /** What the learner typed. */
  readonly q: string;
  /** A subject id such as “maths”, or empty for every subject. */
  readonly subject: string;
  /** A year from 1 to 13, or 0 for every year. */
  readonly year: number;
  readonly boards: readonly CurriculumBoard[];
}

export const NO_FILTERS: GameFilters = {
  q: '',
  subject: '',
  year: 0,
  boards: [],
};

/** “Year 3” for the primary games and “Grade 9” for the Sri Lankan ones. */
export const yearLabel = (page: GamePage) =>
  (page.board === 'sri-lanka-national' ? 'Grade ' : 'Year ') + page.gradeLevel;

/** The heading a game sits under when the games are listed by year. */
export const yearHeading = (page: GamePage) =>
  (page.board === 'sri-lanka-national' ? 'Sri Lanka · ' : '') + yearLabel(page);

const indexes = new WeakMap<GamePage, SearchIndex>();
function indexOf(page: GamePage) {
  let index = indexes.get(page);
  if (!index) {
    index = searchIndex(
      page.title,
      [
        page.mission,
        page.lessonTitle,
        page.unitTitle,
        page.subjectTitle,
        yearLabel(page),
        ...page.skills,
        ...page.boards.map((board) => BOARD_SHORT_LABELS[board]),
      ].join(' '),
    );
    indexes.set(page, index);
  }
  return index;
}

/** The games that match every filter. A search puts the closest matches first. */
export function filterGames(
  pages: readonly GamePage[],
  filters: GameFilters,
): GamePage[] {
  const { year: asked, terms } = parseQuery(filters.q);
  const typedYear = Number(asked?.split(' ')[1] ?? 0);
  const wanted = filterGamePagesByBoards(pages, filters.boards).filter(
    (page) =>
      (!filters.subject || page.subjectId === filters.subject) &&
      (!filters.year || page.gradeLevel === filters.year) &&
      (!typedYear || page.gradeLevel === typedYear),
  );
  return terms.length ? rank(wanted, terms, indexOf) : wanted;
}

const SUBJECT_IDS = ['maths', 'science', 'english'];

/** Reads a filter address such as /games?subject=maths&year=5. */
export function parseGameFilters(
  search: Readonly<Record<string, unknown>>,
): Omit<GameFilters, 'boards'> {
  const { q, subject } = search;
  const year = Number(search.year);
  return {
    // The router reads a search for “12” as a number.
    q:
      typeof q === 'string' || typeof q === 'number'
        ? `${q}`.slice(0, 100)
        : '',
    subject:
      typeof subject === 'string' && SUBJECT_IDS.includes(subject)
        ? subject
        : '',
    year: Number.isInteger(year) && year >= 1 && year <= 13 ? year : 0,
  };
}

/** The address that shows these filters again. */
export function gameFilterHref({ q, subject, year, boards }: GameFilters) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (subject) params.set('subject', subject);
  if (year) params.set('year', String(year));
  if (boards.length) params.set('syllabus', boards.join(','));
  const query = params.toString();
  return query ? '/games?' + query : '/games';
}
