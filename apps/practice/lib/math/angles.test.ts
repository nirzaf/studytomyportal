import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  calculateReflexAngle,
  classifyAngle,
  evaluateDrawnAngle,
  solveAngle,
} from './angles';

test('angles reject nonfinite or out-of-range inputs and use unrounded tolerance', () => {
  assert.equal(classifyAngle(0).category, 'zero');
  assert.equal(classifyAngle(90).category, 'right');
  assert.equal(classifyAngle(180).category, 'straight');
  assert.equal(classifyAngle(360).category, 'full-turn');

  assert.throws(() => classifyAngle(Number.NaN), RangeError);
  assert.throws(() => classifyAngle(-0.1), RangeError);
  assert.throws(() => classifyAngle(360.1), RangeError);

  assert.throws(() => calculateReflexAngle(0), RangeError);
  assert.throws(() => calculateReflexAngle(180), RangeError);
  assert.equal(calculateReflexAngle(115), 245);

  assert.equal(evaluateDrawnAngle(65, 68).isAccurate, true);
  assert.equal(evaluateDrawnAngle(65, 68.01).isAccurate, false);
  assert.equal(evaluateDrawnAngle(65, 68.49).isAccurate, false);
  assert.throws(
    () => evaluateDrawnAngle(65, Number.POSITIVE_INFINITY),
    RangeError,
  );
});

test('solveAngle handles missing angle facts, scales, and vertices', () => {
  assert.deepEqual(
    solveAngle({
      query: 'straight-missing',
      baseDeg: 0,
      sweepDeg: 0,
      knownAngles: [125],
      vertexLabel: '',
    }),
    { kind: 'angle', degrees: 55 },
  );
  assert.deepEqual(
    solveAngle({
      query: 'point-missing',
      baseDeg: 0,
      sweepDeg: 0,
      knownAngles: [90, 125],
      vertexLabel: '',
    }),
    { kind: 'angle', degrees: 145 },
  );
  assert.deepEqual(
    solveAngle({
      query: 'right-missing',
      baseDeg: 0,
      sweepDeg: 0,
      knownAngles: [37],
      vertexLabel: '',
    }),
    { kind: 'angle', degrees: 53 },
  );
  assert.deepEqual(
    solveAngle({
      query: 'scale',
      baseDeg: 0,
      sweepDeg: 40,
      knownAngles: [],
      vertexLabel: '',
    }),
    { kind: 'text', value: 'zero-right' },
  );
  assert.deepEqual(
    solveAngle({
      query: 'scale',
      baseDeg: 180,
      sweepDeg: 40,
      knownAngles: [],
      vertexLabel: '',
    }),
    { kind: 'text', value: 'zero-left' },
  );
  assert.deepEqual(
    solveAngle({
      query: 'vertex',
      baseDeg: 0,
      sweepDeg: 45,
      knownAngles: [],
      vertexLabel: 'B',
    }),
    { kind: 'text', value: 'B' },
  );
});
