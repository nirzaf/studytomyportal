/** The words and rules shared by the home page search and the games search. */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/mathematics|\bmath\b/g, 'maths')
    .replace(/practis/g, 'practic')
    .replace(/times tables?/g, 'multiplication')
    .replace(/\b(grade|stage|class)\s*/g, 'year ')
    .replace(/electric circuits?/g, 'electricity')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Small words that say nothing about what a learner wants to find. */
export const STOP = new Set(
  'a an the and or of to in on for with how what why when where which who do does did is are was be can i me my we about some any this that it its into show find want learn learning lesson lessons topic topics activity activities please'.split(
    ' ',
  ),
);

/** Everyday words a child or parent might type, and the curriculum words they mean. */
const ALIASES: Readonly<Record<string, readonly string[]>> = {
  space: ['solar', 'planet', 'planets', 'earth', 'moon', 'sun', 'orbit'],
  planets: ['solar', 'planet', 'orbit'],
  stars: ['sun', 'solar', 'star'],
  body: ['skeleton', 'bones', 'muscles', 'organs', 'human'],
  bones: ['skeleton', 'bone'],
  animals: ['animal', 'living', 'habitat', 'habitats', 'vertebrates'],
  sound: ['vibration', 'vibrations', 'pitch', 'volume', 'sounds'],
  heat: ['temperature', 'thermal', 'insulator', 'warm'],
  push: ['force', 'forces', 'pushes'],
  pull: ['force', 'forces', 'pulls'],
  force: ['push', 'pull', 'friction', 'forces'],
  circuit: ['electricity', 'circuits'],
  electric: ['electricity', 'circuit'],
  shadow: ['shadows', 'light'],
  mirror: ['mirrors', 'reflection', 'reflect', 'light'],
  rainbow: ['light', 'colour', 'spectrum'],
  times: ['multiplication', 'multiply'],
  sums: ['addition', 'add'],
  plus: ['addition', 'add'],
  minus: ['subtraction', 'subtract'],
  takeaway: ['subtraction', 'subtract'],
  sharing: ['division', 'divide'],
  divide: ['division'],
  percent: ['percentage', 'percentages'],
  shapes: ['shape', 'polygon', 'polygons', 'solids'],
  triangles: ['triangle', 'trigonometry', 'angles', 'shape', 'shapes'],
  clock: ['time', 'clocks'],
  money: ['coins', 'change', 'qar', 'market'],
  grammar: [
    'verb',
    'tense',
    'adverbials',
    'conditionals',
    'conjunctions',
    'passive',
    'speech',
    'continuous',
    'affixes',
    'modal',
    'modifiers',
  ],
  reading: ['evidence', 'idioms', 'descriptive', 'context'],
  writing: ['descriptive', 'speech', 'conjunctions', 'modifiers'],
  vocabulary: ['idioms', 'affixes', 'modifiers', 'adverbials'],
  tenses: ['past', 'future', 'continuous'],
  circles: ['circle', 'arc', 'sector', 'loci'],
  circle: ['arc', 'sector', 'loci'],
  algebra: ['quadratic', 'inequalities', 'inequality', 'patterns', 'equation'],
  geometry: [
    'shape',
    'angles',
    'symmetry',
    'perimeter',
    'loci',
    'area',
    'volume',
  ],
  graphs: ['graph', 'charts', 'quadratic', 'pictograms'],
  electricity: ['circuits', 'electromagnetic', 'induction'],
  magnets: ['magnet', 'electromagnetic', 'pole'],
  chemistry: ['matter', 'mixtures', 'dissolving', 'atoms'],
  biology: ['plants', 'animal', 'living', 'inheritance', 'skeleton', 'food'],
  physics: ['forces', 'force', 'light', 'electricity', 'waves', 'pressure'],
  weather: ['water', 'rain', 'evaporation'],
  rocks: ['rock', 'soil', 'materials'],
  dissolve: ['dissolving', 'solution', 'mixture'],
  mixing: ['mixture', 'mixtures', 'separating'],
  flowers: ['flower', 'plants', 'petals'],
  trees: ['tree', 'plants'],
  day: ['night', 'earth', 'sun'],
  night: ['day', 'earth', 'dark'],
  dark: ['light', 'night'],
  toys: ['toy', 'moving'],
};

/** How many single-letter slips we forgive: none for short words, more for long ones. */
export const slips = (word: string) =>
  word.length < 4 ? 0 : word.length < 7 ? 1 : 2;

/** Damerau–Levenshtein distance, giving up once it passes `limit`. */
export function distance(a: string, b: string, limit = 2): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        value = Math.min(value, prev2[j - 2] + 1);
      row.push(value);
      best = Math.min(best, value);
    }
    if (best > limit) return limit + 1;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

/** Turns a search into its terms, pulling out a year such as “year 1”. */
export function parseQuery(raw: string) {
  let q = norm(raw.slice(0, 100));
  let year: string | undefined;
  const found = /\b(?:year|y|grade)\s*(13|12|11|10|[1-9])\b/.exec(q);
  if (found) {
    year = 'Year ' + found[1];
    q = (q.slice(0, found.index) + ' ' + q.slice(found.index + found[0].length))
      .replace(/\s+/g, ' ')
      .trim();
  }
  const words = q.split(' ').filter(Boolean);
  const terms = words.filter((w) => !STOP.has(w));
  return { q, year, terms: terms.length ? terms : words };
}

export type SearchIndex = {
  title: string;
  text: string;
  titleWords: string[];
  words: string[];
};
/** Prepares a title and its supporting words to be searched. */
export function searchIndex(rawTitle: string, rawText: string): SearchIndex {
  let text = norm(rawTitle + ' ' + rawText);
  if (/evaporat|condensat|precipitat/.test(text)) text += ' water cycle';
  if (/circuit/.test(text)) text += ' electricity';
  const title = norm(rawTitle);
  return {
    title,
    text,
    titleWords: title.split(' '),
    words: [...new Set(text.split(' '))],
  };
}

/** How well one search term matches a list of words: exact, start, alias or, as a guess, a slip. */
function termScore(
  term: string,
  words: readonly string[],
  weight: number,
  guess: boolean,
) {
  if (words.includes(term)) return 4 * weight;
  if (term.length >= 3 && words.some((w) => w.startsWith(term)))
    return 3 * weight;
  const singular = term.replace(/(ies|es|s)$/, (m) => (m === 'ies' ? 'y' : ''));
  if (singular.length >= 3 && words.some((w) => w.startsWith(singular)))
    return 3 * weight;
  if (/^\d+$/.test(term)) return 0;
  if (
    ALIASES[term]?.some((alias) =>
      words.some(
        (w) => w === alias || (alias.length > 4 && w.startsWith(alias)),
      ),
    )
  )
    return 2 * weight;
  const limit = guess ? slips(term) : 0;
  if (
    limit &&
    words.some((w) => w.length >= 4 && distance(term, w, limit) <= limit)
  )
    return weight;
  return 0;
}

/** How well a search matches: higher is better, and 0 means some word is missing. */
function score(index: SearchIndex, terms: readonly string[], guess: boolean) {
  const phrase = terms.join(' ');
  let total =
    index.title === phrase
      ? 100
      : index.title.startsWith(phrase)
        ? 60
        : index.title.includes(phrase)
          ? 40
          : index.text.includes(phrase)
            ? 15
            : 0;
  for (const term of terms) {
    const found =
      termScore(term, index.titleWords, 2, guess) ||
      termScore(term, index.words, 1, guess);
    if (!found) return 0;
    total += found;
  }
  return total;
}

/**
 * The rows that match every term, best first. Spelling slips are forgiven only
 * when nothing matches as typed, so “light” never brings in “eight”.
 */
export function rank<T>(
  rows: readonly T[],
  terms: readonly string[],
  indexOf: (row: T) => SearchIndex,
  bonus: (row: T) => number = () => 0,
): T[] {
  for (const guess of [false, true]) {
    const found = rows.flatMap((row) => {
      const value = score(indexOf(row), terms, guess);
      return value ? [{ row, value: value + bonus(row) }] : [];
    });
    if (found.length)
      return found.sort((a, b) => b.value - a.value).map(({ row }) => row);
  }
  return [];
}
