/** Spoken forms for the whole numbers that the Grade 7 and 8 games read aloud. */
const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];

/** “five”, “twenty-eight”: the way the narrator reads a whole number. */
export function spoken(value: number): string {
  if (!Number.isInteger(value) || value < 0 || value >= 100_000)
    return String(value);
  if (value < 20) return ONES[value];
  if (value < 100) {
    const tens = TENS[Math.floor(value / 10)];
    return value % 10 ? `${tens}-${ONES[value % 10]}` : tens;
  }
  if (value < 1000) {
    const rest = value % 100;
    const head = `${ONES[Math.floor(value / 100)]} hundred`;
    return rest ? `${head} and ${spoken(rest)}` : head;
  }
  const rest = value % 1000;
  const head = `${spoken(Math.floor(value / 1000))} thousand`;
  if (!rest) return head;
  return rest < 100
    ? `${head} and ${spoken(rest)}`
    : `${head}, ${spoken(rest)}`;
}

/** A grid address read as words, such as “column two, row five”. */
export const spokenPoint = (column: number, row: number) =>
  `column ${spoken(column)}, row ${spoken(row)}`;

/** “a, b and c”. */
export function spokenList(words: readonly string[]): string {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

const COUNTED =
  'angles|bags|beads|berries|birds|blocks|books|bundles|buttons|centimetres|coins|corners|decimetres|degrees|electrons|edges|faces|frames|grams|groups|hours|hundreds|kilograms|kilojoules|lines|links|litres|marks|metres|millilitres|millimetres|minutes|neutrons|notes|ones|packs|pairs|panels|parcels|pictures|pieces|places|plates|portions|ribs|rolls|rows|seconds|sides|spaces|squares|stones|tens|ticks|tiles|trees|turns|vertices|weights';
const MANY = new RegExp(
  // A minus sign, a decimal point or another digit before the 1 is a different
  // number, and "1 kg weights" are many weights of one size.
  String.raw`(^|[^\d.,/^−-])1 ((?:active|blackbird|cubic|date|equal|flat|fruit and vegetable|large|medium|oat|right|robin|single|small|sparrow|symmetry) )?(${COUNTED})\b`,
  'g',
);
/**
 * The same with the number as a word: "one metres". "A hundred and one beads"
 * and "twenty-one beads" stay as they are.
 */
const MANY_SPOKEN = new RegExp(
  String.raw`(?<!-|(?:hundred|thousand) and )\b(one) ((?:cubic|equal|small|square) )?(${COUNTED})\b`,
  'gi',
);
const single = (word: string) =>
  word === 'vertices'
    ? 'vertex'
    : word.endsWith('ies')
      ? `${word.slice(0, -3)}y`
      : word.replace(/s$/, '');

/** "1 rows" becomes "1 row", wherever a number is put into a sentence. */
export const agree = (text: string): string =>
  // Many screen readers skip a hyphen, so "-2" would be heard as "2".
  minus(text)
    .replace(
      MANY,
      (_, before: string, kind: string | undefined, word: string) =>
        `${before}1 ${kind ?? ''}${single(word)}`,
    )
    .replace(
      MANY_SPOKEN,
      (_, one: string, kind: string | undefined, word: string) =>
        `${one} ${kind ?? ''}${single(word)}`,
    )
    // "“Fold the sheet.”." has two full stops.
    .replace(/([.?!]”)\./g, '$1')
    .replace(
      /\ba (?=(?:isosceles|equilateral|octagon|eight|eleven|eighteen|8|11|18|8\d|8\d\d)\b)/gi,
      (article) => (article[0] === 'A' ? 'An ' : 'an '),
    );

/** A hyphen before a number becomes a true minus sign: "x > -4" to "x > −4". */
export const minus = (text: string | number): string =>
  String(text).replace(/(^|[\s(,=·:])-(?=\d)/g, '$1−');

const raised = (n: number) =>
  minus(n).replace(/[−\d]/g, (c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['−0123456789'.indexOf(c)]);

/** "2⁻³" */
export const power = (base: number, exponent: number): string =>
  `${base}${raised(exponent)}`;

/** "log₂" */
export const logBase = (base: number): string =>
  `log${String(base).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)])}`;

/** Ends a sentence that has no mark of its own, so a reader pauses there. */
export const fullStop = (text: string): string =>
  /[.!?:…][”’)]?$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;

/** "three owls" becomes "Three owls", ready to start a sentence. */
export const start = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** A label such as "Half turn", ready to use in the middle of a sentence. */
export const mid = (label: string): string =>
  label.charAt(0).toLowerCase() + label.slice(1);
