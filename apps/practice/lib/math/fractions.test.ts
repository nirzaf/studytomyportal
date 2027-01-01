import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  solveDecimal,
  solveEquivalentFraction,
  solveFractionQuantity,
  solveMixedNumber,
  solvePercentEquivalent,
  solvePercentQuantity,
} from './fractions';
import { add, multiply, subtract } from './rational';

test('equivalentFraction, mixedNumber, fractionQuantity, and decimal', () => {
  assert.deepEqual(
    solveEquivalentFraction({
      value: { n: 3, d: 5 },
      multiplier: 4,
      query: 'missing-numerator',
    }),
    { kind: 'rational', value: { n: 12, d: 1 }, unit: 'none' },
  );
  assert.deepEqual(
    solveEquivalentFraction({
      value: { n: 18, d: 24 },
      multiplier: 1,
      query: 'simplify',
    }),
    { kind: 'rational', value: { n: 3, d: 4 }, unit: 'none' },
  );
  assert.deepEqual(
    solveEquivalentFraction({
      value: { n: 2, d: 7 },
      multiplier: 3,
      query: 'missing-denominator',
    }),
    { kind: 'rational', value: { n: 21, d: 1 }, unit: 'none' },
  );

  assert.deepEqual(
    solveMixedNumber({ value: { n: 12, d: 5 }, query: 'improper' }),
    { kind: 'rational', value: { n: 12, d: 5 }, unit: 'none' },
  );
  assert.deepEqual(
    solveMixedNumber({ value: { n: 17, d: 6 }, query: 'mixed' }),
    { kind: 'rational', value: { n: 17, d: 6 }, unit: 'none' },
  );

  assert.deepEqual(
    solveFractionQuantity({
      fraction: { n: 5, d: 8 },
      total: { n: 48, d: 1 },
    }),
    { kind: 'rational', value: { n: 30, d: 1 }, unit: 'none' },
  );

  assert.deepEqual(
    solveDecimal({
      value: { n: 6035, d: 1000 },
      places: 3,
      query: 'format',
    }),
    { kind: 'rational', value: { n: 1207, d: 200 }, unit: 'none' },
  );
  assert.throws(
    () =>
      solveDecimal({
        value: { n: 1, d: 3 },
        places: 3,
        query: 'format',
      }),
    RangeError,
  );
});

test('fraction arithmetic combinations and percentage solvers', () => {
  assert.deepEqual(add({ n: 1, d: 3 }, { n: 1, d: 6 }), { n: 1, d: 2 });
  assert.deepEqual(subtract({ n: 16, d: 5 }, { n: 3, d: 5 }), {
    n: 13,
    d: 5,
  });
  assert.deepEqual(add({ n: 11, d: 5 }, { n: 3, d: 5 }), { n: 14, d: 5 });
  assert.deepEqual(multiply({ n: 3, d: 1 }, { n: 5, d: 4 }), { n: 15, d: 4 });

  assert.deepEqual(
    solvePercentEquivalent({
      value: { n: 7, d: 1 },
      from: 'percent',
      to: 'decimal',
    }),
    { kind: 'rational', value: { n: 7, d: 100 }, unit: 'none' },
  );
  assert.deepEqual(
    solvePercentEquivalent({
      value: { n: 3, d: 4 },
      from: 'fraction',
      to: 'percent',
    }),
    { kind: 'rational', value: { n: 75, d: 1 }, unit: 'percent' },
  );
  assert.deepEqual(
    solvePercentEquivalent({
      value: { n: 25, d: 1 },
      from: 'percent',
      to: 'fraction-and-decimal',
    }),
    {
      kind: 'tuple',
      values: [
        { kind: 'rational', value: { n: 1, d: 4 }, unit: 'none' },
        { kind: 'rational', value: { n: 1, d: 4 }, unit: 'none' },
      ],
    },
  );
  assert.throws(
    () =>
      solvePercentEquivalent({
        value: { n: 1, d: 3 },
        from: 'fraction',
        to: 'decimal',
      }),
    RangeError,
  );

  assert.deepEqual(
    solvePercentQuantity({
      percent: { n: 25, d: 1 },
      whole: { n: 240, d: 1 },
      query: 'part',
    }),
    { kind: 'rational', value: { n: 60, d: 1 }, unit: 'none' },
  );
  assert.deepEqual(
    solvePercentQuantity(
      {
        percent: { n: 25, d: 1 },
        whole: { n: 80, d: 1 },
        query: 'decrease',
      },
      'QAR',
    ),
    { kind: 'rational', value: { n: 60, d: 1 }, unit: 'QAR' },
  );
});
