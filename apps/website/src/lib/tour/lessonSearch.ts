/**
 * Finds which lines of a lesson a question is about.
 *
 * It runs in the browser and compares words, so it can only ever point at text
 * that is really in the lesson. No question is sent, stored or logged.
 */

export interface LessonLine {
  id: string;
  text: string;
  /** Other words a learner might use for the same idea. */
  also: string;
}

export const MAX_QUESTION = 160;

const COMMON = new Set(
  'a an and are as at be because but by can could did do does for from give has have how i if in into is it its me mean means my of on or our out please should show so tell than that the their them then there these they thing this to was we were what when where which who why will with would you your'.split(' '),
);

/** "Floats", "floating" and "floated" all meet at "float", and "denser" meets "dense". */
const root = (word: string) =>
  word
    .replace(/(ies|ier|iest)$/, 'y')
    .replace(/(ing|est|ed|es|er|s)$/, '')
    .replace(/([^aeiou])\1$/, '$1')
    .replace(/e$/, '');

export function wordsOf(text: string): string[] {
  const words = text.slice(0, MAX_QUESTION * 4).toLowerCase().normalize('NFKC').match(/\p{L}{2,}/gu) ?? [];
  return [...new Set(words.filter((word) => !COMMON.has(word)).map(root).filter((word) => word.length > 1))];
}

/** Ids of the lines that answer the question best, strongest first. Empty when the lesson does not cover it. */
export function findLines(question: string, lines: readonly LessonLine[], limit = 2): string[] {
  const asked = wordsOf(question.slice(0, MAX_QUESTION));
  const pages = lines.map((line) => ({ id: line.id, words: new Set(wordsOf(`${line.text} ${line.also}`)) }));
  // A word found in fewer lines says more about which line is meant. One found in most lines says nothing.
  const weight = new Map(
    asked.map((word) => {
      const found = pages.filter((page) => page.words.has(word)).length;
      return [word, found && found <= pages.length / 2 ? Math.log(1 + pages.length / found) : 0];
    }),
  );
  const known = asked.filter((word) => weight.get(word));
  // One shared word in a long question is a coincidence, not an answer.
  if (known.length < asked.length / 3) return [];
  const scored = pages
    .map((page) => ({ id: page.id, score: known.reduce((sum, word) => sum + (page.words.has(word) ? weight.get(word)! : 0), 0) }))
    .filter((page) => page.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!scored.length) return [];
  return scored.filter((page) => page.score >= scored[0].score * 0.75).slice(0, limit).map((page) => page.id);
}
