import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  add,
  compare,
  divide,
  multiply,
  rational,
  roundToStep,
  subtract,
} from './rational';

test('rational reduces values and canonicalizes zero', () => {
  assert.deepEqual(rational(18, 24), { n: 3, d: 4 });
  assert.deepEqual(rational(0, 17), { n: 0, d: 1 });
});

test('rational inputs require safe integers and a positive denominator', () => {
  assert.throws(() => rational(1, 0), RangeError);
  assert.throws(() => rational(1, -2), RangeError);
  assert.throws(() => rational(Number.NaN, 1), RangeError);
  assert.throws(() => rational(Number.MAX_SAFE_INTEGER + 1, 1), RangeError);
});

test('exact arithmetic uses BigInt intermediates and reduces every result', () => {
  assert.deepEqual(add(rational(1, 10), rational(2, 10)), { n: 3, d: 10 });
  assert.deepEqual(add(rational(1, 3), rational(1, 6)), { n: 1, d: 2 });
  assert.deepEqual(subtract(rational(3, 4), rational(1, 2)), { n: 1, d: 4 });
  assert.deepEqual(multiply(rational(3, 5), rational(10, 9)), { n: 2, d: 3 });
  assert.deepEqual(divide(rational(3, 4), rational(9, 8)), { n: 2, d: 3 });
  assert.deepEqual(
    add(
      rational(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER),
      rational(1, 1),
    ),
    { n: 2, d: 1 },
  );
  assert.throws(() => divide(rational(1, 2), rational(0, 1)), RangeError);
});

test('comparison is exact when cross products exceed Number safe precision', () => {
  const a = { n: Number.MAX_SAFE_INTEGER - 1, d: Number.MAX_SAFE_INTEGER };
  const b = { n: Number.MAX_SAFE_INTEGER - 2, d: Number.MAX_SAFE_INTEGER - 1 };
  assert.equal(compare(a, b), 1);
  assert.equal(compare(rational(-1, 3), rational(-2, 6)), 0);
});

test('rounds exact decimal values and sends midpoint ties toward positive infinity', () => {
  assert.deepEqual(roundToStep(rational(4625, 1000), rational(1, 100)), {
    n: 463,
    d: 100,
  });
  assert.deepEqual(roundToStep(rational(-125, 100), rational(1, 2)), {
    n: -1,
    d: 1,
  });
  assert.deepEqual(roundToStep(rational(-126, 100), rational(1, 2)), {
    n: -3,
    d: 2,
  });
  assert.throws(() => roundToStep(rational(1, 2), rational(0, 1)), RangeError);
});
