import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { solve } from './solve';
import { validateProblem } from './validate';

test('solve dispatches across solvers and rejects invalid models', () => {
  assert.deepEqual(
    solve({
      solver: 'arithmetic',
      args: {
        op: 'add',
        a: { n: 1, d: 10 },
        b: { n: 2, d: 10 },
      },
    }),
    { kind: 'rational', value: { n: 3, d: 10 }, unit: 'none' },
  );

  assert.deepEqual(
    solve(
      {
        solver: 'money',
        args: {
          pricesMinor: [1275, 860, 365],
          quantities: [1, 1, 1],
          tenderMinor: 0,
          query: 'total',
        },
      },
      'QAR',
    ),
    { kind: 'rational', value: { n: 25, d: 1 }, unit: 'QAR' },
  );

  assert.throws(
    () =>
      solve({
        solver: 'arithmetic',
        args: { op: 'divide', a: { n: 5, d: 1 }, b: { n: 0, d: 1 } },
      }),
    RangeError,
  );
  assert.ok(
    validateProblem({
      solver: 'arithmetic',
      args: { op: 'divide', a: { n: 5, d: 1 }, b: { n: 0, d: 1 } },
    }).length > 0,
  );
  assert.ok(
    validateProblem({
      solver: 'digitInequality',
      args: { prefix: 456, boundDigit: 9, relation: '>', query: 'smallest' },
    }).length > 0,
  );
});
