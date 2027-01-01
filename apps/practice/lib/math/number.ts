import type {
  AnswerValue,
  ProblemArguments,
  Rational,
  UnitCode,
} from '../curriculum/types';
import {
  assertSafeInt,
  compare as compareRationals,
  rational,
  reduceRational,
  roundToStep,
  terminatingDecimalPlaces,
  toSafeInt,
} from './rational';

const UNDER_TWENTY = [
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
] as const;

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
] as const;

function underThousandToWords(n: number): string {
  if (n < 20) return UNDER_TWENTY[n];
  if (n < 100) {
    const ten = Math.floor(n / 10);
    const unit = n % 10;
    return unit === 0 ? TENS[ten] : `${TENS[ten]}-${UNDER_TWENTY[unit]}`;
  }
  const hundred = Math.floor(n / 100);
  const rem = n % 100;
  if (rem === 0) return `${UNDER_TWENTY[hundred]} hundred`;
  return `${UNDER_TWENTY[hundred]} hundred and ${underThousandToWords(rem)}`;
}

/**
 * Formats an integer 0..1,000,000 in British English words.
 */
export function numberToEnGbWords(value: number): string {
  assertSafeInt(value, 'numberWords.value');
  if (value < 0 || value > 1_000_000) {
    throw new RangeError('numberWords.value must be between 0 and 1,000,000');
  }
  if (value === 0) return 'zero';
  if (value === 1_000_000) return 'one million';
  if (value < 1000) return underThousandToWords(value);
  const thousands = Math.floor(value / 1000);
  const rem = value % 1000;
  const thousandsPart = `${underThousandToWords(thousands)} thousand`;
  if (rem === 0) return thousandsPart;
  const joiner = rem < 100 ? ' and ' : ' ';
  return `${thousandsPart}${joiner}${underThousandToWords(rem)}`;
}

export function solveNumberWords(
  args: ProblemArguments['numberWords'],
): AnswerValue {
  assertSafeInt(args.value, 'args.value');
  if (args.value < 0 || args.value > 1_000_000) {
    throw new RangeError('args.value must be between 0 and 1,000,000');
  }
  if (args.direction === 'words') {
    return { kind: 'text', value: numberToEnGbWords(args.value) };
  }
  if (args.direction === 'digits') {
    return {
      kind: 'rational',
      value: rational(args.value, 1),
      unit: 'none',
    };
  }
  throw new RangeError('args.direction must be words or digits');
}

function powerOfTenContribution(digit: number, exponent: number): Rational {
  if (digit === 0) return { n: 0, d: 1 };
  if (exponent >= 0) {
    const scale = 10n ** BigInt(exponent);
    return rational(toSafeInt(BigInt(digit) * scale, 'placeValue'), 1);
  }
  const den = toSafeInt(10n ** BigInt(-exponent), 'placeValue.d');
  return rational(digit, den);
}

export function solvePlaceValue(
  args: ProblemArguments['placeValue'],
  unit: UnitCode = 'none',
): AnswerValue {
  const red = reduceRational(args.value, 'args.value');
  if (red.n < 0) {
    throw new RangeError('args.value must be nonnegative');
  }
  const places = terminatingDecimalPlaces(red, 3);
  if (places === null) {
    throw new RangeError(
      'args.value must be a finite decimal with at most three decimal places',
    );
  }
  assertSafeInt(args.exponent, 'args.exponent');
  if (args.exponent < -3 || args.exponent > 6) {
    throw new RangeError('args.exponent must be between -3 and 6');
  }

  const scaled = (BigInt(red.n) * 1000n) / BigInt(red.d);
  const placeIndex = args.exponent + 3;
  const digit = Number((scaled / 10n ** BigInt(placeIndex)) % 10n);

  if (args.query === 'digit') {
    return { kind: 'rational', value: rational(digit, 1), unit: 'none' };
  }
  if (args.query === 'contribution') {
    return {
      kind: 'rational',
      value: powerOfTenContribution(digit, args.exponent),
      unit,
    };
  }
  if (args.query === 'partition') {
    const parts: Rational[] = [];
    for (let exp = 6; exp >= -3; exp -= 1) {
      const idx = exp + 3;
      const d = Number((scaled / 10n ** BigInt(idx)) % 10n);
      if (d !== 0) {
        parts.push(powerOfTenContribution(d, exp));
      }
    }
    if (parts.length === 0) {
      parts.push({ n: 0, d: 1 });
    }
    return { kind: 'list', values: parts, ordered: true };
  }
  throw new RangeError('args.query is invalid');
}

export function solveCompare(args: ProblemArguments['compare']): AnswerValue {
  const cmp = compareRationals(args.a, args.b);
  return {
    kind: 'relation',
    value: cmp < 0 ? '<' : cmp > 0 ? '>' : '=',
  };
}

export function solveOrder(args: ProblemArguments['order']): AnswerValue {
  if (args.values.length === 0) {
    throw new RangeError('args.values must not be empty');
  }
  const mapped = args.values.map((v, idx) => ({
    reduced: reduceRational(v, `args.values[${idx}]`),
    idx,
  }));
  const dir = args.direction === 'ascending' ? 1 : -1;
  mapped.sort((x, y) => {
    const cmp = compareRationals(x.reduced, y.reduced);
    if (cmp !== 0) return cmp * dir;
    return x.idx - y.idx;
  });
  return {
    kind: 'list',
    values: mapped.map((m) => m.reduced),
    ordered: true,
  };
}

export function solveDigitInequality(
  args: ProblemArguments['digitInequality'],
): AnswerValue {
  assertSafeInt(args.prefix, 'args.prefix');
  assertSafeInt(args.boundDigit, 'args.boundDigit');
  if (args.prefix < 0) {
    throw new RangeError('args.prefix must be nonnegative');
  }
  if (args.boundDigit < 0 || args.boundDigit > 9) {
    throw new RangeError('args.boundDigit must be between 0 and 9');
  }
  const rhs = BigInt(args.prefix) * 10n + BigInt(args.boundDigit);
  const solutions: number[] = [];
  for (let d = 0; d <= 9; d += 1) {
    const lhs = BigInt(args.prefix) * 10n + BigInt(d);
    if (args.relation === '>' ? lhs > rhs : lhs < rhs) {
      solutions.push(d);
    }
  }
  if (solutions.length === 0) {
    throw new RangeError('digitInequality has an empty solution set');
  }
  const chosen =
    args.query === 'smallest' ? solutions[0] : solutions[solutions.length - 1];
  return { kind: 'rational', value: rational(chosen, 1), unit: 'none' };
}

export function solveRound(
  args: ProblemArguments['round'],
  unit: UnitCode = 'none',
): AnswerValue {
  return {
    kind: 'rational',
    value: roundToStep(args.value, args.step),
    unit,
  };
}

export function solveRoundBounds(
  args: ProblemArguments['roundBounds'],
  unit: UnitCode = 'none',
): AnswerValue {
  assertSafeInt(args.rounded, 'args.rounded');
  assertSafeInt(args.step, 'args.step');
  if (args.step <= 0 || args.step % 2 !== 0) {
    throw new RangeError('args.step must be a positive even integer');
  }
  if (args.rounded % args.step !== 0) {
    throw new RangeError('args.rounded must be a multiple of args.step');
  }
  const half = BigInt(args.step) / 2n;
  const r = BigInt(args.rounded);
  const lower = toSafeInt(r - half, 'roundBounds.lower');
  const upper = toSafeInt(r + half - 1n, 'roundBounds.upper');
  return {
    kind: 'tuple',
    values: [
      { kind: 'rational', value: rational(lower, 1), unit },
      { kind: 'rational', value: rational(upper, 1), unit },
    ],
  };
}

export function solveShift(
  args: ProblemArguments['shift'],
  unit: UnitCode = 'none',
): AnswerValue {
  assertSafeInt(args.start, 'args.start');
  assertSafeInt(args.delta, 'args.delta');
  const sum = toSafeInt(BigInt(args.start) + BigInt(args.delta), 'shift');
  return { kind: 'rational', value: rational(sum, 1), unit };
}

const ROMAN_TOKENS: readonly [string, number][] = [
  ['M', 1000],
  ['CM', 900],
  ['D', 500],
  ['CD', 400],
  ['C', 100],
  ['XC', 90],
  ['L', 50],
  ['XL', 40],
  ['X', 10],
  ['IX', 9],
  ['V', 5],
  ['IV', 4],
  ['I', 1],
];

const ROMAN_VALUES: Readonly<Record<string, number>> = {
  M: 1000,
  D: 500,
  C: 100,
  L: 50,
  X: 10,
  V: 5,
  I: 1,
};

export function encodeRoman(value: number): string {
  assertSafeInt(value, 'romanEncode.value');
  if (value < 1 || value > 1000) {
    throw new RangeError('Roman numerals require integer 1..1000');
  }
  let remaining = value;
  let result = '';
  for (const [token, val] of ROMAN_TOKENS) {
    while (remaining >= val) {
      result += token;
      remaining -= val;
    }
  }
  return result;
}

export function tryDecodeCanonicalRoman(text: string): number | null {
  const normalized = text.trim().toUpperCase();
  if (!normalized || !/^[MDCLXVI]+$/.test(normalized)) {
    return null;
  }
  let total = 0;
  let i = 0;
  while (i < normalized.length) {
    const curr = ROMAN_VALUES[normalized[i]];
    const next =
      i + 1 < normalized.length ? ROMAN_VALUES[normalized[i + 1]] : 0;
    if (next > curr) {
      total += next - curr;
      i += 2;
    } else {
      total += curr;
      i += 1;
    }
  }
  if (total < 1 || total > 1000) {
    return null;
  }
  return encodeRoman(total) === normalized ? total : null;
}

export function tokenizeCanonicalRoman(text: string): string[] {
  const value = tryDecodeCanonicalRoman(text);
  if (value === null) {
    throw new RangeError('Invalid canonical Roman numeral');
  }
  const normalized = text.trim().toUpperCase();
  const tokens: string[] = [];
  let i = 0;
  while (i < normalized.length) {
    if (
      i + 1 < normalized.length &&
      ROMAN_VALUES[normalized[i + 1]] > ROMAN_VALUES[normalized[i]]
    ) {
      tokens.push(normalized.slice(i, i + 2));
      i += 2;
    } else {
      tokens.push(normalized[i]);
      i += 1;
    }
  }
  return tokens;
}

export function solveRomanEncode(
  args: ProblemArguments['romanEncode'],
): AnswerValue {
  return { kind: 'text', value: encodeRoman(args.value) };
}

export function solveRomanDecode(
  args: ProblemArguments['romanDecode'],
): AnswerValue {
  const value = tryDecodeCanonicalRoman(args.text);
  if (value === null) {
    throw new RangeError('args.text is not a valid canonical Roman numeral');
  }
  return { kind: 'rational', value: rational(value, 1), unit: 'none' };
}

export function solveRomanValid(
  args: ProblemArguments['romanValid'],
): AnswerValue {
  return {
    kind: 'boolean',
    value: tryDecodeCanonicalRoman(args.text) !== null,
  };
}

export function solveSequence(
  args: ProblemArguments['sequence'],
  unit: UnitCode = 'none',
): AnswerValue {
  assertSafeInt(args.start, 'args.start');
  assertSafeInt(args.step, 'args.step');
  assertSafeInt(args.count, 'args.count');
  assertSafeInt(args.index, 'args.index');
  if (args.count < 1) {
    throw new RangeError('args.count must be at least 1');
  }
  if (args.index < 0 || args.index >= args.count) {
    throw new RangeError('args.index must be within [0, count - 1]');
  }

  if (args.query === 'step') {
    return { kind: 'rational', value: rational(args.step, 1), unit };
  }
  if (args.query === 'term') {
    const val = toSafeInt(
      BigInt(args.start) + BigInt(args.index) * BigInt(args.step),
      'sequence.term',
    );
    return { kind: 'rational', value: rational(val, 1), unit };
  }
  if (args.query === 'terms') {
    const terms: Rational[] = [];
    for (let i = 0; i < args.count; i += 1) {
      const val = toSafeInt(
        BigInt(args.start) + BigInt(i) * BigInt(args.step),
        'sequence.terms',
      );
      terms.push(rational(val, 1));
    }
    return { kind: 'list', values: terms, ordered: true };
  }
  throw new RangeError('args.query is invalid');
}
