import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  numberToEnGbWords,
  solveCompare,
  solveDigitInequality,
  solveNumberWords,
  solveOrder,
  solvePlaceValue,
  solveRomanDecode,
  solveRomanEncode,
  solveRomanValid,
  solveRound,
  solveRoundBounds,
  solveSequence,
  solveShift,
} from './number';

test('numberWords formats and parses 0..1,000,000 in British English', () => {
  assert.equal(numberToEnGbWords(0), 'zero');
  assert.equal(numberToEnGbWords(1_000_000), 'one million');
  assert.equal(
    numberToEnGbWords(302_014),
    'three hundred and two thousand and fourteen',
  );
  assert.equal(
    numberToEnGbWords(302_114),
    'three hundred and two thousand one hundred and fourteen',
  );
  assert.equal(numberToEnGbWords(40_009), 'forty thousand and nine');
  assert.deepEqual(solveNumberWords({ value: 40_009, direction: 'digits' }), {
    kind: 'rational',
    value: { n: 40_009, d: 1 },
    unit: 'none',
  });
  assert.throws(
    () => solveNumberWords({ value: 1_000_001, direction: 'words' }),
    RangeError,
  );
});

test('placeValue computes digit, contribution, and partition', () => {
  assert.deepEqual(
    solvePlaceValue({
      value: { n: 274_638, d: 1 },
      exponent: 4,
      query: 'contribution',
    }),
    { kind: 'rational', value: { n: 70_000, d: 1 }, unit: 'none' },
  );
  assert.deepEqual(
    solvePlaceValue({
      value: { n: 40_009, d: 1 },
      exponent: 0,
      query: 'partition',
    }),
    {
      kind: 'list',
      values: [
        { n: 40_000, d: 1 },
        { n: 9, d: 1 },
      ],
      ordered: true,
    },
  );
  assert.deepEqual(
    solvePlaceValue({
      value: { n: 0, d: 1 },
      exponent: 0,
      query: 'partition',
    }),
    { kind: 'list', values: [{ n: 0, d: 1 }], ordered: true },
  );
  assert.deepEqual(
    solvePlaceValue({
      value: { n: 8046, d: 1000 },
      exponent: -3,
      query: 'contribution',
    }),
    { kind: 'rational', value: { n: 3, d: 500 }, unit: 'none' },
  );
});

test('compare, order, digitInequality, round, roundBounds, and shift work accurately', () => {
  assert.deepEqual(
    solveCompare({ a: { n: 56_091, d: 1 }, b: { n: 56_109, d: 1 } }),
    { kind: 'relation', value: '<' },
  );
  assert.deepEqual(
    solveOrder({
      values: [
        { n: 2, d: 1 },
        { n: -4, d: 1 },
        { n: 0, d: 1 },
        { n: -1, d: 1 },
        { n: 0, d: 1 },
      ],
      direction: 'ascending',
    }),
    {
      kind: 'list',
      values: [
        { n: -4, d: 1 },
        { n: -1, d: 1 },
        { n: 0, d: 1 },
        { n: 0, d: 1 },
        { n: 2, d: 1 },
      ],
      ordered: true,
    },
  );
  assert.deepEqual(
    solveDigitInequality({
      prefix: 456,
      boundDigit: 7,
      relation: '>',
      query: 'smallest',
    }),
    { kind: 'rational', value: { n: 8, d: 1 }, unit: 'none' },
  );
  assert.throws(
    () =>
      solveDigitInequality({
        prefix: 456,
        boundDigit: 9,
        relation: '>',
        query: 'smallest',
      }),
    RangeError,
  );
  assert.deepEqual(
    solveRound({ value: { n: 7850, d: 1 }, step: { n: 100, d: 1 } }),
    { kind: 'rational', value: { n: 7900, d: 1 }, unit: 'none' },
  );
  assert.deepEqual(solveRoundBounds({ rounded: 43_000, step: 1000 }), {
    kind: 'tuple',
    values: [
      { kind: 'rational', value: { n: 42_500, d: 1 }, unit: 'none' },
      { kind: 'rational', value: { n: 43_499, d: 1 }, unit: 'none' },
    ],
  });
  assert.deepEqual(solveShift({ start: -4, delta: 7 }), {
    kind: 'rational',
    value: { n: 3, d: 1 },
    unit: 'none',
  });
});

test('Roman numerals and linear sequences enforce canonical rules', () => {
  assert.deepEqual(solveRomanEncode({ value: 944 }), {
    kind: 'text',
    value: 'CMXLIV',
  });
  assert.deepEqual(solveRomanDecode({ text: '  xlii ' }), {
    kind: 'rational',
    value: { n: 42, d: 1 },
    unit: 'none',
  });
  assert.deepEqual(solveRomanValid({ text: 'IIII' }), {
    kind: 'boolean',
    value: false,
  });
  assert.deepEqual(solveRomanValid({ text: 'IX' }), {
    kind: 'boolean',
    value: true,
  });
  assert.throws(() => solveRomanDecode({ text: 'IIII' }), RangeError);
  assert.throws(() => solveRomanEncode({ value: 0 }), RangeError);

  assert.deepEqual(
    solveSequence({ start: 3, step: 5, count: 5, query: 'term', index: 2 }),
    { kind: 'rational', value: { n: 13, d: 1 }, unit: 'none' },
  );
  assert.deepEqual(
    solveSequence({ start: 92, step: -7, count: 4, query: 'step', index: 0 }),
    { kind: 'rational', value: { n: -7, d: 1 }, unit: 'none' },
  );
});
