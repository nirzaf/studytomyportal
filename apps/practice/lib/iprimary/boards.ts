import { CURRICULUM_BOARDS, type CurriculumBoard } from './schema';

/** Full display names for every supported curriculum syllabus. */
export const BOARD_LABELS: Readonly<Record<CurriculumBoard, string>> = {
  'edexcel-iprimary': 'Pearson Edexcel iPrimary',
  'cambridge-primary': 'Cambridge Primary',
  'sri-lanka-national': 'Sri Lankan National Syllabus',
};

/** Compact labels used in filters, badges, and activity collections. */
export const BOARD_SHORT_LABELS: Readonly<Record<CurriculumBoard, string>> = {
  'edexcel-iprimary': 'Edexcel',
  'cambridge-primary': 'Cambridge',
  'sri-lanka-national': 'Sri Lankan National Syllabus',
};

const BOARD_ALIASES: Readonly<Record<string, CurriculumBoard>> = {
  'edexcel-iprimary': 'edexcel-iprimary',
  edexcel: 'edexcel-iprimary',
  'pearson edexcel': 'edexcel-iprimary',
  'pearson edexcel iprimary': 'edexcel-iprimary',
  'cambridge-primary': 'cambridge-primary',
  cambridge: 'cambridge-primary',
  'cambridge primary': 'cambridge-primary',
  'cambridge primary (0097)': 'cambridge-primary',
  'sri-lanka-national': 'sri-lanka-national',
  'sri-lankan-national-syllabus': 'sri-lanka-national',
  'sri lanka': 'sri-lanka-national',
  'sri lankan': 'sri-lanka-national',
  'sri lanka national': 'sri-lanka-national',
  'sri lankan national': 'sri-lanka-national',
  'sri lanka national curriculum': 'sri-lanka-national',
  'sri lankan national syllabus': 'sri-lanka-national',
};

export function isCurriculumBoard(value: unknown): value is CurriculumBoard {
  return (
    typeof value === 'string' &&
    (CURRICULUM_BOARDS as readonly string[]).includes(value)
  );
}

/** Parses a board ID, short label, full label, or URL slug into a board ID. */
export function parseCurriculumBoard(
  value: string | undefined | null,
): CurriculumBoard | undefined {
  if (!value) return undefined;
  const cleaned = value.trim().toLowerCase().replace(/\s+/g, ' ');
  return BOARD_ALIASES[cleaned];
}

/** Parses a comma-separated list of board IDs or labels into ordered unique board IDs. */
export function parseCurriculumBoards(
  value: string | readonly string[] | undefined | null,
): CurriculumBoard[] {
  if (!value) return [];
  const raw = typeof value === 'string' ? value.split(',') : value;
  const set = new Set<CurriculumBoard>();
  for (const item of raw) {
    const parsed = parseCurriculumBoard(item);
    if (parsed) set.add(parsed);
  }
  return CURRICULUM_BOARDS.filter((board) => set.has(board));
}

/** Normalizes single + multi-board fields into an ordered, deduplicated list. */
export function normalizeBoards(
  primary: CurriculumBoard | undefined,
  extra?: readonly CurriculumBoard[],
): CurriculumBoard[] {
  const set = new Set<CurriculumBoard>();
  if (primary) set.add(primary);
  for (const board of extra ?? []) set.add(board);
  if (!set.size) set.add('edexcel-iprimary');
  return CURRICULUM_BOARDS.filter((board) => set.has(board));
}
