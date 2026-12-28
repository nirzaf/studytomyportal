/** What a sentence means depends on where its commas are. A gap is named by the word before it, counted from 0. */

export interface CommaPuzzle<Scene extends string = string> {
  id: string;
  /** What the visitor is asked to do. */
  goal: string;
  words: readonly string[];
  end: '!' | '.';
  commas: 1 | 2;
  /** One entry for each arrangement that makes a real sentence. The key lists the gaps used, such as "1,4". */
  readings: Readonly<Record<string, { says: string; scene: Scene; solved?: true }>>;
  /** What to say about other arrangements. "*" covers the rest. */
  hints: Readonly<Record<string, string>>;
}

export const gapKey = (gaps: readonly (number | null)[]) =>
  gaps.filter((gap): gap is number => gap !== null).sort((a, b) => a - b).join(',');

export function sentenceWith(puzzle: Pick<CommaPuzzle, 'words' | 'end'>, gaps: readonly (number | null)[]): string {
  return puzzle.words.map((word, index) => (gaps.includes(index) ? `${word},` : word)).join(' ') + puzzle.end;
}

/** Where the commas go in the reading that solves the sentence. */
export function solvedGaps(puzzle: CommaPuzzle): number[] {
  const key = Object.keys(puzzle.readings).find((gaps) => puzzle.readings[gaps].solved);
  return key ? key.split(',').map(Number) : [];
}

export type Verdict<Scene extends string> =
  | { kind: 'reads'; says: string; scene: Scene; solved: boolean }
  | { kind: 'broken'; says: string; scene: Scene };

/** Reads the sentence the way a careful reader would. An arrangement that makes no sense keeps the first picture. */
export function readSentence<Scene extends string>(puzzle: CommaPuzzle<Scene>, gaps: readonly (number | null)[]): Verdict<Scene> {
  const key = gapKey(gaps);
  const reading = puzzle.readings[key];
  if (reading) return { kind: 'reads', says: reading.says, scene: reading.scene, solved: reading.solved === true };
  return { kind: 'broken', says: puzzle.hints[key] ?? puzzle.hints['*'], scene: puzzle.readings[''].scene };
}
