import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { levelById } from '@/lib/games/engine';
import { walkingGrove } from '@studytomy/game-engine/walking-grove';
import { model } from '@studytomy/game-player/scenes/walking-grove.tsx';

test('Walking Grove keeps every coat spot in view on entry and through the first two camera turns', () => {
  const level = levelById(walkingGrove, 'walking-grove-l1');
  const { focus, distance, solids } = model({
    level,
    setup: level.start,
    outcome: 'none',
  });
  assert.ok(focus && distance);
  // Dot, Pepper, Plum and Fig each wear three brown spots. Losing Fig’s
  // spots at the lower edge hides one of the two correct answers.
  const spots = solids.filter(
    (s) => s.shape === 'sphere' && s.color === '#4a2c1c' && s.at[2] > 0.5,
  );
  assert.equal(spots.length, 12);
  // Match Stage3D at rest, ArrowRight, then ArrowUp, as in viewports.pw.ts.
  const camera = new PerspectiveCamera(40, 480 / 260, 0.05, 140);
  const aim = new Vector3(...focus);
  for (const [yaw, pitch] of [
    [25, 22],
    [40, 22],
    [40, 32],
  ]) {
    camera.position
      .setFromSphericalCoords(
        distance,
        MathUtils.degToRad(90 - pitch),
        MathUtils.degToRad(yaw),
      )
      .add(aim);
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    for (const spot of spots) {
      const foot = new Vector3(...spot.at);
      foot.y -= spot.size[1] / 2;
      const { x, y } = foot.project(camera);
      assert.ok(
        Math.max(Math.abs(x), Math.abs(y)) < 0.94,
        'Leave room around the lowest spots at yaw ' +
          yaw +
          '° and pitch ' +
          pitch +
          '°',
      );
    }
  }
});
