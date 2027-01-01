import { curriculumManifest as manifest } from './curriculum/manifest';
import { BOARD_SHORT_LABELS, parseCurriculumBoards } from './iprimary/boards';
import {
  distance,
  norm,
  parseQuery,
  rank,
  searchIndex,
  slips,
  STOP,
  type SearchIndex,
} from './search';
import type { HomeLibraryTopic } from '../src/server/home-topics.functions';
export { distance, parseQuery };
export const fields = [
  'subject',
  'year',
  'board',
  'topic',
  'difficulty',
  'type',
  'format',
  'duration',
] as const;
export type Filters = Partial<Record<(typeof fields)[number] | 'q', string>>;
export type Activity = {
  id: string;
  title: string;
  subject: string;
  year: string;
  board: string;
  boards: string[];
  topic: string;
  difficulty: string;
  type: string;
  format: string[];
  duration: string;
  count: number;
  url: string;
  words: string;
  xp: string;
  /** For games: which game, and its place in the order games were added. */
  game?: string;
  added?: number;
  /** For games: what the learner sets out to do, in one sentence. */
  mission?: string;
};
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export const land = (a: Activity) => '/discover/' + slug(a.type + '-' + a.id);
export function activities(topics: readonly HomeLibraryTopic[]) {
  const rows: Activity[] = [];
  const maths = {
    subject: 'Maths',
    year: 'Year 5',
    board: 'Edexcel',
    boards: ['Edexcel'],
    difficulty: 'Standard',
    duration: '',
    xp: 'Session XP',
  };
  for (const l of manifest.lessons) {
    const unit = manifest.units.find((u) => u.id === l.unitId)!;
    const topic = unit.title;
    rows.push({
      ...maths,
      id: l.id,
      title: l.title,
      topic,
      type: 'Practice',
      count: 12,
      format: ['Generated questions', 'Interactive models'],
      duration: l.practiceMinutes + ' min',
      xp: 'Up to 165 XP',
      url: '/practice/' + l.id + '?mode=independent',
      words: [
        l.id,
        unit.id,
        l.shortDescription,
        manifest.strands.find((s) => s.id === unit.strandId)?.title,
        ...l.objectiveIds,
        ...l.references.flatMap((r) => r.officialCodes ?? []),
      ].join(' '),
    });
  }
  for (const a of manifest.assessments)
    rows.push({
      ...maths,
      id: a.routeKey,
      title: a.title,
      topic: a.title.split(' assessment')[0],
      type: 'Assessment',
      count: a.slots.length,
      format: ['Assessment'],
      url: '/assessment/' + a.routeKey,
      words: a.slots.map((s) => s.objectiveId).join(' '),
      xp: 'Marks',
    });
  for (const t of topics) {
    const boardLabels = (t.boards?.length ? t.boards : [t.board]).map(
      (b) => BOARD_SHORT_LABELS[b],
    );
    const base = {
      id: t.id,
      title: t.title,
      topic: t.unitTitle,
      subject: t.subjectId.charAt(0).toUpperCase() + t.subjectId.slice(1),
      year: 'Year ' + t.gradeLevel,
      board: boardLabels[0] ?? 'Edexcel',
      boards: boardLabels,
      difficulty: 'Core',
      duration: '',
      words: [
        t.strand,
        t.id,
        ...t.objectiveCodes,
        t.keywords,
        t.objectivePreview,
      ].join(' '),
    };
    // Lessons live on as game pages; the lesson checks are part of each game page.
    if (!t.game) continue;
    const page = '/games/' + t.game.id;
    if (t.questions)
      rows.push({
        ...base,
        type: 'Questions',
        count: t.questions,
        format: t.formats,
        url: page + '#practise',
        xp: 'Lesson checks',
      });
    if (t.game)
      rows.push({
        ...base,
        id: t.game.id,
        title: t.game.title,
        type: 'Game',
        count: 0,
        format: ['Game'],
        url: page + '#play',
        words: [base.words, t.title, t.game.mission, t.game.words].join(' '),
        xp: 'Game XP',
        game: t.game.id,
        added: t.game.added,
        mission: t.game.mission,
      });
  }
  return rows;
}
const indexes = new WeakMap<Activity, SearchIndex>();
function indexOf(a: Activity): SearchIndex {
  let index = indexes.get(a);
  if (!index) {
    index = searchIndex(
      a.title,
      [
        a.topic,
        a.words,
        a.year,
        a.board,
        ...a.boards,
        a.subject,
        a.type,
        ...a.format,
      ].join(' '),
    );
    indexes.set(a, index);
  }
  return index;
}

function matchesBoardFilter(
  activityBoards: readonly string[],
  filterValue: string,
) {
  const parsed = parseCurriculumBoards(filterValue);
  const wanted = parsed.length
    ? parsed.map((board) => BOARD_SHORT_LABELS[board])
    : filterValue
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
  if (!wanted.length) return true;
  return activityBoards.some((board) => wanted.includes(board));
}

export function findActivities(rows: Activity[], filters: Filters) {
  const { q, year, terms } = parseQuery(filters.q ?? '');
  const wanted = rows.filter(
    (a) =>
      (!year || a.year === year) &&
      fields.every(
        (k) =>
          !filters[k] ||
          (k === 'format'
            ? a.format.includes(filters[k])
            : k === 'board'
              ? matchesBoardFilter(a.boards, filters[k])
              : a[k] === filters[k]),
      ),
  );
  if (!q || !terms.length) return wanted;
  // Games that a learner can start straight away come first on a tie.
  return rank(wanted, terms, indexOf, (a) => (a.type === 'Game' ? 0.5 : 0));
}

/** Suggests a corrected search when nothing matches, such as “magnets” for “magnits”. */
export function didYouMean(rows: Activity[], raw: string): string | null {
  const { terms } = parseQuery(raw);
  if (!terms.length) return null;
  const vocabulary = new Set<string>();
  for (const a of rows)
    for (const w of norm(a.title + ' ' + a.topic).split(' '))
      if (w.length >= 3 && !STOP.has(w)) vocabulary.add(w);
  let changed = false;
  const fixed = terms.map((term) => {
    if (vocabulary.has(term)) return term;
    // One more slip than the search itself forgives, so a suggestion can help.
    const limit = slips(term) + 1;
    let best = term;
    let bestDistance = limit + 1;
    for (const w of vocabulary) {
      const d = distance(term, w, limit);
      if (d < bestDistance || (d === bestDistance && w.length < best.length)) {
        best = w;
        bestDistance = d;
      }
    }
    if (bestDistance > limit) return term;
    changed = true;
    return best;
  });
  const suggestion = fixed.join(' ');
  return changed && findActivities(rows, { q: suggestion }).length
    ? suggestion
    : null;
}

/** Readable names for the filter menus and the chips that show them. */
export const fieldLabels: Readonly<Record<(typeof fields)[number], string>> = {
  subject: 'Subject',
  year: 'Year',
  board: 'Curriculum',
  topic: 'Topic',
  difficulty: 'Level',
  type: 'Activity type',
  format: 'Question type',
  duration: 'Time',
};

/** The newest games first: a higher `added` number means a later game. */
export const newestGames = (rows: readonly Activity[]) =>
  rows
    .filter((a) => a.type === 'Game')
    .slice()
    .sort((a, b) => (b.added ?? 0) - (a.added ?? 0));

/** A short, varied list: the first item from each group, in turn. */
export function variety<T>(
  items: readonly T[],
  key: (item: T) => string,
  count: number,
) {
  const seen = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    seen.set(k, [...(seen.get(k) ?? []), item]);
  }
  const out: T[] = [];
  for (let round = 0; out.length < count; round++) {
    let added = false;
    for (const list of seen.values())
      if (list[round] && out.length < count) {
        out.push(list[round]);
        added = true;
      }
    if (!added) break;
  }
  return out;
}

export const collectionPath = (field: string, value: string) =>
  '/discover/' + (field === 'year' ? '' : field + '-') + slug(value);
const collectionTitles: Record<string, string> = {
  Practice: 'Year 5 maths practice sets',
  Questions: 'Maths and science questions',
  Game: 'Maths and science games',
  Assessment: 'Year 5 maths assessments',
  Cambridge: 'Cambridge Primary maths and science activities',
  Edexcel: 'Edexcel maths and science activities',
  'Sri Lankan National Syllabus':
    'Sri Lankan National Syllabus maths and science activities',
  Maths: 'Maths practice and games',
  Science: 'Science practice and games',
  English: 'English practice and games',
};
export function groups(rows: Activity[]) {
  const map = new Map<string, { title: string; items: Activity[] }>();
  for (const row of rows) {
    map.set(land(row), {
      title:
        row.type === 'Assessment' ? row.title : row.title + ' · ' + row.type,
      items: [row],
    });
    for (const field of ['subject', 'year', 'board', 'type'] as const) {
      const values = field === 'board' ? row.boards : [row[field]];
      for (const value of values) {
        const path = collectionPath(field, value);
        if (!map.has(path))
          map.set(path, {
            title:
              collectionTitles[value] ??
              value + ' maths and science activities',
            items: [],
          });
        map.get(path)!.items.push(row);
      }
    }
  }
  return map;
}
