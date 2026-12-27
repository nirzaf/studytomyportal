import { describe, expect, it } from 'vitest';
import {
  analyseCurve, checkRectangle, convertArea, convertLength, evaluateCurve, formatCurve, formatNumber, fractionsAreEqual,
  missingNumerator, rectangleArea, rectangleFrom, rectanglePerimeter, round, sampleCurve, scaleFraction, simplifyFraction,
} from '@/lib/demos/mathematics';

describe('equivalent fractions', () => {
  const third = { numerator: 2, denominator: 3 };

  it('keeps the value when every part is cut the same way', () => {
    for (let denominator = 2; denominator <= 12; denominator += 1)
      for (let numerator = 1; numerator <= denominator; numerator += 1)
        for (let factor = 1; factor <= 6; factor += 1) {
          const start = { numerator, denominator };
          const scaled = scaleFraction(start, factor);
          expect(fractionsAreEqual(start, scaled)).toBe(true);
          expect(simplifyFraction(scaled)).toEqual(simplifyFraction(start));
        }
  });

  it('turns 2/3 into 4/6 and tells unequal fractions apart', () => {
    expect(scaleFraction(third, 2)).toEqual({ numerator: 4, denominator: 6 });
    expect(fractionsAreEqual(third, { numerator: 3, denominator: 4 })).toBe(false);
    expect(fractionsAreEqual(third, { numerator: 2, denominator: 0 })).toBe(false);
  });

  it('solves 3/4 = ?/12, and refuses targets with no whole-number answer', () => {
    expect(missingNumerator({ numerator: 3, denominator: 4 }, 12)).toBe(9);
    expect(missingNumerator({ numerator: 3, denominator: 4 }, 10)).toBeNull();
  });
});

describe('rectangles', () => {
  it('works out area and perimeter', () => {
    expect(rectangleArea(6, 4)).toBe(24);
    expect(rectanglePerimeter(6, 4)).toBe(20);
  });

  it('converts area by the square of the length factor', () => {
    expect(convertLength(6, 'mm')).toBe(60);
    expect(convertArea(24, 'mm')).toBe(2400);
    expect(convertArea(24, 'm')).toBe(0.0024);
  });

  it('finds the only shape for 24 cm² and 20 cm, and knows when none exists', () => {
    expect(rectangleFrom(24, 20)).toEqual({ width: 6, height: 4 });
    expect(rectangleFrom(26, 20)).toBeNull();
  });

  it('accepts either way round and points to the next thing to fix', () => {
    const target = { area: 24, perimeter: 20 };
    expect(checkRectangle({ width: 4, height: 6 }, target)).toBe('done');
    expect(checkRectangle({ width: 5, height: 5 }, target)).toBe('area-high');
    expect(checkRectangle({ width: 7, height: 3 }, target)).toBe('area-low');
    expect(checkRectangle({ width: 8, height: 3 }, target)).toBe('perimeter-high');
    expect(checkRectangle({ width: 3, height: 3 }, target)).toBe('perimeter-low');
  });
});

describe('graphs of y = ax² + bx + c', () => {
  it('finds the vertex, direction and intercepts of a parabola', () => {
    expect(analyseCurve({ a: 1, b: -2, c: -3 })).toMatchObject({
      kind: 'quadratic', vertex: { x: 1, y: -4 }, opens: 'up', xIntercepts: [-1, 3], yIntercept: -3,
    });
    expect(analyseCurve({ a: -1, b: 0, c: 4 })).toMatchObject({ opens: 'down', vertex: { x: 0, y: 4 }, xIntercepts: [-2, 2] });
  });

  it('handles curves that touch or miss the x-axis', () => {
    expect(analyseCurve({ a: 1, b: 2, c: 1 }).xIntercepts).toEqual([-1]);
    expect(analyseCurve({ a: 1, b: 0, c: 2 }).xIntercepts).toEqual([]);
  });

  it('treats a = 0 as a straight line with no vertex', () => {
    expect(analyseCurve({ a: 0, b: 2, c: -4 })).toMatchObject({ kind: 'linear', vertex: null, opens: null, slope: 2, xIntercepts: [2] });
    expect(analyseCurve({ a: 0, b: 0, c: 3 })).toMatchObject({ kind: 'constant', slope: 0, xIntercepts: [], liesOnXAxis: false });
    expect(analyseCurve({ a: 0, b: 0, c: 0 }).liesOnXAxis).toBe(true);
  });

  it('puts every reported intercept on the axis, for every slider value', () => {
    for (let a = -3; a <= 3; a += 0.5) for (let b = -6; b <= 6; b += 1) for (let c = -6; c <= 6; c += 1) {
      const curve = { a, b, c };
      for (const x of analyseCurve(curve).xIntercepts) expect(evaluateCurve(curve, x)).toBeCloseTo(0, 8);
    }
  });

  it('writes the equation the way a textbook would', () => {
    expect(formatCurve({ a: 1, b: -1, c: 0 })).toBe('y = x² − x');
    expect(formatCurve({ a: -2, b: 3, c: -4 })).toBe('y = −2x² + 3x − 4');
    expect(formatCurve({ a: 0, b: 0, c: 0 })).toBe('y = 0');
    expect(formatCurve({ a: 0, b: 0.5, c: 1 })).toBe('y = 0.5x + 1');
  });

  it('draws only what is near the view', () => {
    const view = { minX: -8, maxX: 8, minY: -10, maxY: 10 };
    const points = sampleCurve({ a: 3, b: 0, c: 0 }, view);
    expect(points.length).toBeGreaterThan(20);
    expect(points.every(({ y }) => Math.abs(y) <= 30)).toBe(true);
  });
});

describe('display numbers', () => {
  it('never shows a negative zero or floating-point tails', () => {
    expect(Object.is(round(-0.0001), 0)).toBe(true);
    expect(round(0.1 + 0.2)).toBe(0.3);
    expect(round(1.005)).toBe(1.01);
    expect(formatNumber(-3.5)).toBe('−3.5');
  });
});
