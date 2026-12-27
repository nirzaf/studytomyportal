/**
 * The arithmetic behind the public Playground previews.
 * Pure functions: no browser, React or graphics code.
 */

/* ---------------------------------- shared --------------------------------- */

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

/** Rounds for display and removes negative zero, so "-0" never reaches a learner. */
export function round(value: number, places = 2): number {
  const factor = 10 ** places;
  const rounded = Math.round((value + Number.EPSILON * Math.sign(value)) * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}

/** A number as a learner would write it, with a real minus sign. */
export function formatNumber(value: number, places = 2): string {
  const rounded = round(value, places);
  return `${rounded < 0 ? '−' : ''}${Math.abs(rounded)}`;
}

/* --------------------------------- fractions -------------------------------- */

export interface Fraction {
  numerator: number;
  denominator: number;
}

export function greatestCommonDivisor(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

/** Cutting every part into `factor` smaller parts multiplies both numbers. */
export function scaleFraction({ numerator, denominator }: Fraction, factor: number): Fraction {
  return { numerator: numerator * factor, denominator: denominator * factor };
}

export function simplifyFraction({ numerator, denominator }: Fraction): Fraction {
  const divisor = greatestCommonDivisor(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

/** Compares whole-number products, so 1/3 and 2/6 never differ by a rounding error. */
export function fractionsAreEqual(a: Fraction, b: Fraction): boolean {
  if (a.denominator === 0 || b.denominator === 0) return false;
  return a.numerator * b.denominator === b.numerator * a.denominator;
}

/** The missing top number in a/b = ?/target, or null when it is not a whole number. */
export function missingNumerator(known: Fraction, target: number): number | null {
  if (known.denominator <= 0 || target <= 0) return null;
  const top = known.numerator * target;
  return top % known.denominator === 0 ? top / known.denominator : null;
}

/* --------------------------------- rectangle -------------------------------- */

export type LengthUnit = 'mm' | 'cm' | 'm';

/** How many of each unit fit along one centimetre. */
const UNITS_PER_CM: Record<LengthUnit, number> = { mm: 10, cm: 1, m: 0.01 };

export function rectangleArea(width: number, height: number): number {
  return width * height;
}

export function rectanglePerimeter(width: number, height: number): number {
  return 2 * (width + height);
}

export function convertLength(centimetres: number, unit: LengthUnit): number {
  return round(centimetres * UNITS_PER_CM[unit], 6);
}

/** Area scales by the square of the length factor: 1 cm² is 100 mm², not 10. */
export function convertArea(squareCentimetres: number, unit: LengthUnit): number {
  return round(squareCentimetres * UNITS_PER_CM[unit] ** 2, 8);
}

/** Sides of the rectangle with this area and perimeter, longest first, or null if none exists. */
export function rectangleFrom(area: number, perimeter: number): { width: number; height: number } | null {
  if (area <= 0 || perimeter <= 0) return null;
  const half = perimeter / 2;
  const discriminant = half * half - 4 * area;
  if (discriminant < 0) return null;
  const root = Math.sqrt(discriminant);
  return { width: (half + root) / 2, height: (half - root) / 2 };
}

export type RectangleHint = 'done' | 'area-low' | 'area-high' | 'perimeter-low' | 'perimeter-high';

/** Which quantity to work on next in a target challenge. */
export function checkRectangle(
  size: { width: number; height: number },
  target: { area: number; perimeter: number },
): RectangleHint {
  const area = round(rectangleArea(size.width, size.height), 6);
  const perimeter = round(rectanglePerimeter(size.width, size.height), 6);
  if (perimeter < target.perimeter) return 'perimeter-low';
  if (perimeter > target.perimeter) return 'perimeter-high';
  if (area < target.area) return 'area-low';
  if (area > target.area) return 'area-high';
  return 'done';
}

/* ------------------------------ y = ax² + bx + c ----------------------------- */

export interface Coefficients {
  a: number;
  b: number;
  c: number;
}

export interface CurveFacts {
  kind: 'quadratic' | 'linear' | 'constant';
  /** Only a quadratic has a turning point and a vertical line of symmetry. */
  vertex: { x: number; y: number } | null;
  opens: 'up' | 'down' | null;
  slope: number | null;
  yIntercept: number;
  /** Where the curve meets the x-axis, left to right. */
  xIntercepts: number[];
  /** True only for y = 0, which lies along the x-axis. */
  liesOnXAxis: boolean;
}

export const evaluateCurve = ({ a, b, c }: Coefficients, x: number) => a * x * x + b * x + c;

export function analyseCurve({ a, b, c }: Coefficients): CurveFacts {
  if (a === 0 && b === 0) {
    return { kind: 'constant', vertex: null, opens: null, slope: 0, yIntercept: c, xIntercepts: [], liesOnXAxis: c === 0 };
  }
  if (a === 0) {
    const root = -c / b;
    return { kind: 'linear', vertex: null, opens: null, slope: b, yIntercept: c, xIntercepts: [root === 0 ? 0 : root], liesOnXAxis: false };
  }
  const x = -b / (2 * a);
  const vertex = { x: x === 0 ? 0 : x, y: evaluateCurve({ a, b, c }, x) };
  const discriminant = b * b - 4 * a * c;
  let xIntercepts: number[] = [];
  if (Math.abs(discriminant) < 1e-9) xIntercepts = [vertex.x];
  else if (discriminant > 0) {
    // Avoids subtracting two nearly equal numbers when b² is much larger than 4ac.
    const q = -0.5 * (b + (b < 0 ? -1 : 1) * Math.sqrt(discriminant));
    xIntercepts = [q / a, c / q].map((root) => (root === 0 ? 0 : root)).sort((p, r) => p - r);
  }
  return { kind: 'quadratic', vertex, opens: a > 0 ? 'up' : 'down', slope: null, yIntercept: c, xIntercepts, liesOnXAxis: false };
}

/** y = ax² + bx + c as it is normally written: no "1x", no "+ −3", no zero terms. */
export function formatCurve({ a, b, c }: Coefficients): string {
  const terms: string[] = [];
  const add = (value: number, symbol: string) => {
    const amount = round(value);
    if (amount === 0) return;
    const size = Math.abs(amount);
    const body = symbol && size === 1 ? symbol : `${size}${symbol}`;
    if (terms.length === 0) terms.push(amount < 0 ? `−${body}` : body);
    else terms.push(amount < 0 ? `− ${body}` : `+ ${body}`);
  };
  add(a, 'x²');
  add(b, 'x');
  add(c, '');
  return `y = ${terms.length ? terms.join(' ') : '0'}`;
}

/** Points along the curve for drawing. Points far outside the view are left out. */
export function sampleCurve(
  coefficients: Coefficients,
  view: { minX: number; maxX: number; minY: number; maxY: number },
  steps = 160,
): { x: number; y: number }[] {
  const margin = view.maxY - view.minY;
  const points: { x: number; y: number }[] = [];
  for (let index = 0; index <= steps; index += 1) {
    const x = view.minX + ((view.maxX - view.minX) * index) / steps;
    const y = evaluateCurve(coefficients, x);
    if (y >= view.minY - margin && y <= view.maxY + margin) points.push({ x, y });
  }
  return points;
}

/* ----------------------------- momentum as an area ---------------------------- */

/** Momentum is mass times velocity, so it can be drawn as a rectangle's area. */
export const momentumOf = (mass: number, velocity: number) => mass * velocity;
