import type {
  AnswerValue,
  ProblemArguments,
  Rational,
  UnitCode,
} from '../curriculum/types';
import {
  add,
  assertSafeInt,
  compare,
  divide,
  makeRawRational,
  multiply,
  rational,
  reduceRational,
  subtract,
  terminatingDecimalPlaces,
  toSafeInt,
} from './rational';

export function solveEquivalentFraction(
  args: ProblemArguments['equivalentFraction'],
): AnswerValue {
  const raw = makeRawRational(args.value.n, args.value.d, 'args.value');
  assertSafeInt(args.multiplier, 'args.multiplier');
  if (args.multiplier <= 0) {
    throw new RangeError('args.multiplier must be a positive integer');
  }

  switch (args.query) {
    case 'scale':
    case 'simplify':
      return {
        kind: 'rational',
        value: reduceRational(raw, 'args.value'),
        unit: 'none',
      };
    case 'missing-numerator': {
      const scaledN = toSafeInt(
        BigInt(raw.n) * BigInt(args.multiplier),
        'equivalentFraction.n',
      );
      return {
        kind: 'rational',
        value: rational(scaledN, 1),
        unit: 'none',
      };
    }
    case 'missing-denominator': {
      const scaledD = toSafeInt(
        BigInt(raw.d) * BigInt(args.multiplier),
        'equivalentFraction.d',
      );
      return {
        kind: 'rational',
        value: rational(scaledD, 1),
        unit: 'none',
      };
    }
  }
}

export function solveMixedNumber(
  args: ProblemArguments['mixedNumber'],
): AnswerValue {
  const red = reduceRational(args.value, 'args.value');
  if (red.n < 0) {
    throw new RangeError('mixedNumber requires a nonnegative rational');
  }
  if (args.query !== 'mixed' && args.query !== 'improper') {
    throw new RangeError('args.query must be mixed or improper');
  }
  return { kind: 'rational', value: red, unit: 'none' };
}

export function solveFractionQuantity(
  args: ProblemArguments['fractionQuantity'],
  unit: UnitCode = 'none',
): AnswerValue {
  const frac = reduceRational(args.fraction, 'args.fraction');
  const total = reduceRational(args.total, 'args.total');
  if (frac.n < 0 || total.n < 0) {
    throw new RangeError('fractionQuantity requires nonnegative inputs');
  }
  return {
    kind: 'rational',
    value: multiply(frac, total),
    unit,
  };
}

export function solveDecimal(
  args: ProblemArguments['decimal'],
  unit: UnitCode = 'none',
): AnswerValue {
  const red = reduceRational(args.value, 'args.value');
  if (
    args.places !== 0 &&
    args.places !== 1 &&
    args.places !== 2 &&
    args.places !== 3
  ) {
    throw new RangeError('args.places must be 0, 1, 2, or 3');
  }
  const scale = toSafeInt(10n ** BigInt(args.places), 'decimal.scale');
  const scaled = multiply(red, { n: scale, d: 1 });
  if (scaled.d !== 1) {
    throw new RangeError('args.value * 10^places must be an integer');
  }
  if (args.query === 'format') {
    return { kind: 'rational', value: red, unit };
  }
  if (args.query === 'scaled-integer') {
    return { kind: 'rational', value: scaled, unit: 'none' };
  }
  throw new RangeError('args.query is invalid');
}

export function solvePercentEquivalent(
  args: ProblemArguments['percentEquivalent'],
): AnswerValue {
  const raw = reduceRational(args.value, 'args.value');
  const ratio: Rational =
    args.from === 'percent' ? divide(raw, { n: 100, d: 1 }) : raw;

  if (args.to === 'decimal' || args.to === 'fraction-and-decimal') {
    if (terminatingDecimalPlaces(ratio, 3) === null) {
      throw new RangeError(
        'percentEquivalent decimal output must terminate within 3 decimal places',
      );
    }
  }

  switch (args.to) {
    case 'fraction':
    case 'decimal':
      return { kind: 'rational', value: ratio, unit: 'none' };
    case 'percent':
      return {
        kind: 'rational',
        value: multiply(ratio, { n: 100, d: 1 }),
        unit: 'percent',
      };
    case 'fraction-and-decimal':
      return {
        kind: 'tuple',
        values: [
          { kind: 'rational', value: ratio, unit: 'none' },
          { kind: 'rational', value: ratio, unit: 'none' },
        ],
      };
  }
}

export function solvePercentQuantity(
  args: ProblemArguments['percentQuantity'],
  unit: UnitCode = 'none',
): AnswerValue {
  const pct = reduceRational(args.percent, 'args.percent');
  const whole = reduceRational(args.whole, 'args.whole');
  if (compare(pct, { n: 0, d: 1 }) < 0 || compare(pct, { n: 100, d: 1 }) > 0) {
    throw new RangeError('args.percent must be between 0 and 100');
  }
  if (whole.n < 0) {
    throw new RangeError('args.whole must be nonnegative');
  }
  const ratio = divide(pct, { n: 100, d: 1 });
  const part = multiply(whole, ratio);

  switch (args.query) {
    case 'part':
      return { kind: 'rational', value: part, unit };
    case 'remainder':
    case 'decrease':
      return { kind: 'rational', value: subtract(whole, part), unit };
    case 'increase':
      return { kind: 'rational', value: add(whole, part), unit };
  }
}
