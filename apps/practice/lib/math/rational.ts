import type { Rational } from '../curriculum/types';

export const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);
export const MIN_SAFE_BIGINT = BigInt(Number.MIN_SAFE_INTEGER);

export function assertSafeInt(value: number, name = 'value'): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    !Number.isInteger(value) ||
    !Number.isSafeInteger(value)
  ) {
    throw new RangeError(`${name} must be a safe integer`);
  }
  return value;
}

export function gcdBigInt(a: bigint, b: bigint): bigint {
  let left = a < 0n ? -a : a;
  let right = b < 0n ? -b : b;
  while (right !== 0n) {
    const remainder = left % right;
    left = right;
    right = remainder;
  }
  return left;
}

export function gcdInt(a: number, b: number): number {
  assertSafeInt(a, 'a');
  assertSafeInt(b, 'b');
  return Number(gcdBigInt(BigInt(a), BigInt(b)));
}

export function lcmInt(a: number, b: number): number {
  assertSafeInt(a, 'a');
  assertSafeInt(b, 'b');
  if (a <= 0 || b <= 0) {
    throw new RangeError('lcmInt requires positive integers');
  }
  const ba = BigInt(a);
  const bb = BigInt(b);
  const g = gcdBigInt(ba, bb);
  return toSafeInt((ba / g) * bb, 'lcmInt');
}

export function toSafeInt(value: bigint, name = 'value'): number {
  if (value < MIN_SAFE_BIGINT || value > MAX_SAFE_BIGINT) {
    throw new RangeError(`${name} exceeds the safe integer range`);
  }
  return Number(value);
}

function fromBigInts(numerator: bigint, denominator: bigint): Rational {
  if (denominator === 0n) {
    throw new RangeError('denominator must not be zero');
  }
  if (denominator < 0n) {
    numerator = -numerator;
    denominator = -denominator;
  }
  if (numerator === 0n) {
    return { n: 0, d: 1 };
  }
  const divisor = gcdBigInt(numerator, denominator);
  const reducedNumerator = numerator / divisor;
  const reducedDenominator = denominator / divisor;
  return {
    n: toSafeInt(reducedNumerator, 'numerator'),
    d: toSafeInt(reducedDenominator, 'denominator'),
  };
}

function asBigInts(value: Rational, name: string): [bigint, bigint] {
  assertSafeInt(value.n, `${name}.n`);
  assertSafeInt(value.d, `${name}.d`);
  if (value.d <= 0) {
    throw new RangeError(`${name}.d must be a positive integer`);
  }
  return [BigInt(value.n), BigInt(value.d)];
}

/** Create an unreduced rational while validating safe integers and positive denominator. */
export function makeRawRational(
  n: number,
  d: number,
  name = 'rational',
): Rational {
  assertSafeInt(n, `${name}.n`);
  assertSafeInt(d, `${name}.d`);
  if (d <= 0) {
    throw new RangeError(`${name}.d must be a positive integer`);
  }
  return { n: n === 0 ? 0 : n, d };
}

/** Create a reduced rational with a positive denominator. */
export function rational(n: number, d = 1): Rational {
  assertSafeInt(n, 'numerator');
  assertSafeInt(d, 'denominator');
  if (d <= 0) {
    throw new RangeError('denominator must be a positive integer');
  }
  return fromBigInts(BigInt(n), BigInt(d));
}

export function reduceRational(r: Rational, name = 'rational'): Rational {
  const [n, d] = asBigInts(r, name);
  return fromBigInts(n, d);
}

/** Parse a finite decimal string (optional valid thousands commas) into a reduced Rational. */
export function decimalStringToRational(
  raw: string,
  name = 'decimal',
): Rational {
  const normalized = raw.replace(/\u2212/g, '-').trim();
  if (!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(normalized)) {
    throw new RangeError(`${name} is not a valid decimal string`);
  }
  const clean = normalized.replace(/,/g, '');
  const negative = clean.startsWith('-');
  const unsigned = negative ? clean.slice(1) : clean;
  const dotIdx = unsigned.indexOf('.');
  if (dotIdx === -1) {
    const num = BigInt(unsigned) * (negative ? -1n : 1n);
    return fromBigInts(num, 1n);
  }
  const intPart = unsigned.slice(0, dotIdx);
  const fracPart = unsigned.slice(dotIdx + 1);
  const scale = 10n ** BigInt(fracPart.length);
  const numAbs = BigInt(intPart + fracPart);
  const num = negative ? -numAbs : numAbs;
  return fromBigInts(num, scale);
}

export function add(a: Rational, b: Rational): Rational {
  const [an, ad] = asBigInts(a, 'a');
  const [bn, bd] = asBigInts(b, 'b');
  return fromBigInts(an * bd + bn * ad, ad * bd);
}

export function subtract(a: Rational, b: Rational): Rational {
  const [an, ad] = asBigInts(a, 'a');
  const [bn, bd] = asBigInts(b, 'b');
  return fromBigInts(an * bd - bn * ad, ad * bd);
}

export function multiply(a: Rational, b: Rational): Rational {
  const [an, ad] = asBigInts(a, 'a');
  const [bn, bd] = asBigInts(b, 'b');
  return fromBigInts(an * bn, ad * bd);
}

export function divide(a: Rational, b: Rational): Rational {
  const [an, ad] = asBigInts(a, 'a');
  const [bn, bd] = asBigInts(b, 'b');
  if (bn === 0n) {
    throw new RangeError('cannot divide by zero');
  }
  return fromBigInts(an * bd, ad * bn);
}

export function compare(a: Rational, b: Rational): -1 | 0 | 1 {
  const [an, ad] = asBigInts(a, 'a');
  const [bn, bd] = asBigInts(b, 'b');
  const difference = an * bd - bn * ad;
  return difference < 0n ? -1 : difference > 0n ? 1 : 0;
}

function floorDiv(numerator: bigint, denominator: bigint): bigint {
  const quotient = numerator / denominator;
  const remainder = numerator % denominator;
  return numerator < 0n && remainder !== 0n ? quotient - 1n : quotient;
}

/** Exact rational floor: floor(p/q) for positive q. */
export function rationalFloor(r: Rational): number {
  const [p, q] = asBigInts(r, 'rational');
  return toSafeInt(floorDiv(p, q), 'rationalFloor');
}

/** Round to the nearest positive step; midpoint ties move toward positive infinity. */
export function roundToStep(value: Rational, step: Rational): Rational {
  const [valueN, valueD] = asBigInts(value, 'value');
  const [stepN, stepD] = asBigInts(step, 'step');
  if (stepN <= 0n) {
    throw new RangeError('step.n must be positive');
  }

  const ratioNumerator = valueN * stepD;
  const ratioDenominator = valueD * stepN;
  const roundedUnits = floorDiv(
    ratioNumerator * 2n + ratioDenominator,
    ratioDenominator * 2n,
  );
  return fromBigInts(roundedUnits * stepN, stepD);
}

export function isIntegerRational(r: Rational): boolean {
  return reduceRational(r).d === 1;
}

export function terminatingDecimalPlaces(
  r: Rational,
  maxPlaces = 6,
): number | null {
  const red = reduceRational(r);
  let d = red.d;
  let twos = 0;
  let fives = 0;
  while (d % 2 === 0) {
    d /= 2;
    twos += 1;
  }
  while (d % 5 === 0) {
    d /= 5;
    fives += 1;
  }
  if (d !== 1) return null;
  const places = Math.max(twos, fives);
  return places <= maxPlaces ? places : null;
}

export function formatRationalDecimal(
  r: Rational,
  minPlaces = 0,
  maxPlaces = 6,
): string {
  const red = reduceRational(r);
  const exactPlaces = terminatingDecimalPlaces(red, maxPlaces);
  if (exactPlaces === null) {
    throw new RangeError('Rational does not terminate as a decimal');
  }
  const places = Math.max(exactPlaces, minPlaces);
  const neg = red.n < 0;
  const absN = BigInt(neg ? -red.n : red.n);
  const d = BigInt(red.d);
  const scale = 10n ** BigInt(places);
  const scaled = (absN * scale) / d;
  if (places === 0) {
    return `${neg && scaled !== 0n ? '-' : ''}${scaled.toString()}`;
  }
  const str = scaled.toString().padStart(places + 1, '0');
  const intPart = str.slice(0, str.length - places);
  const fracPart = str.slice(str.length - places);
  return `${neg && scaled !== 0n ? '-' : ''}${intPart}.${fracPart}`;
}

export function formatRationalDisplay(r: Rational): string {
  const red = reduceRational(r);
  if (red.d === 1) return String(red.n);
  const places = terminatingDecimalPlaces(red, 3);
  if (places !== null) {
    return formatRationalDecimal(red, places, 3);
  }
  return `${red.n}/${red.d}`;
}

export function formatMixedRational(r: Rational): string {
  const red = reduceRational(r);
  if (red.d === 1) return String(red.n);
  const neg = red.n < 0;
  const absN = Math.abs(red.n);
  if (absN < red.d) {
    return `${red.n}/${red.d}`;
  }
  const whole = Math.floor(absN / red.d);
  const rem = absN % red.d;
  if (rem === 0) return `${neg ? '-' : ''}${whole}`;
  return `${neg ? '-' : ''}${whole} ${rem}/${red.d}`;
}

export function rationalToNumber(r: Rational): number {
  asBigInts(r, 'rational');
  return r.n / r.d;
}
