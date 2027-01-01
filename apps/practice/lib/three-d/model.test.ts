import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { rotation } from '@studytomy/game-player/three-d/model.ts';

test('combines turns about Y, X and Z into one unit quaternion', () => {
  const q = rotation([90, 0, 0]);
  assert.ok(q);
  assert.ok(
    Math.abs(q[1] - Math.SQRT1_2) < 1e-9 &&
      Math.abs(q[3] - Math.SQRT1_2) < 1e-9,
  );
  const r = rotation([30, 40, 50]);
  assert.ok(r);
  assert.ok(Math.abs(Math.hypot(...r) - 1) < 1e-9);
  assert.equal(rotation(undefined), undefined);
});
