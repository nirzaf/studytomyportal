import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { loadGame } from '@studytomy/game-player/load';
import type { GameId } from '@/lib/games/ids';

// Exercise the same lazy registry used by the learner; a valid isolated model
// is not enough if its entry point forgets to expose the optional 3D view.
const games = [
  'array-orchard',
  'beam-keeper',
  'bloom-valley',
  'bone-workshop',
  'circuit-town',
  'droplet-journey',
  'greenhouse-rescue',
  'growing-up-hollow',
  'key-keepers',
  'life-nursery',
  'market-change',
  'meadow-web',
  'microbe-commons',
  'orbit-station',
  'picnic-sharing',
  'plank-bridge',
  'quilt-quarters',
  'salvage-lab',
  'sky-sea-rescue',
  'sliding-lab',
  'sound-studio',
  'sunny-patch',
  'tens-harbour',
  'undo-machine',
  'weather-workshop',
] as const satisfies readonly GameId[];

for (const id of games) {
  test(
    id +
      ': every lesson level has a playable flat view and bounded 3D geometry',
    async () => {
      const { game, model, Scene } = await loadGame(id);
      assert.ok(Scene && model, id + ': missing view');
      assert.equal(game.id, id);
      for (const level of [...game.levels, ...game.reviews, game.bonus]) {
        for (const [setup, outcome] of [
          [level.start, 'none'],
          [level.start, 'try-again'],
          [level.solution, 'solved'],
        ] as const) {
          const scene = model({ level, setup, outcome });
          const label = id + '/' + level.id + '/' + outcome;
          assert.ok(
            scene.solids.length > 0 && scene.solids.length <= 260,
            label + ': ' + scene.solids.length + ' solids',
          );
          assert.ok(
            (scene.lamps?.length ?? 0) <= 4,
            label + ': too many lamps',
          );
          for (const solid of scene.solids) {
            assert.ok(
              solid.at.every(Number.isFinite) &&
                solid.size.every((n) => Number.isFinite(n) && n > 0),
              label + ': invalid geometry',
            );
            assert.match(solid.color, /^#[a-f0-9]{6}$/i, label);
          }
        }
      }
    },
  );
}

test('Array Orchard shows the two actual addends for near doubles on both sides of the double', async () => {
  const { game, model } = await loadGame('array-orchard');
  assert.ok(model);
  for (const [id, left, right] of [
    ['ao-near-double', 8, 9],
    ['ao-bonus-near', 9, 8],
  ] as const) {
    const level = [...game.levels, game.bonus].find((entry) => entry.id === id);
    assert.ok(level);
    assert.equal(level.solution.total, left + right);
    const scene = model({ level, setup: level.start, outcome: 'none' });
    assert.ok(
      scene.solids.some(
        (solid) =>
          solid.print?.text === 'Set the total\nof ' + left + ' + ' + right,
      ),
      id,
    );
  }
});
