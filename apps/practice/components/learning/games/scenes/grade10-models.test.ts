import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from '@/lib/games/index';
import type { GameId } from '@/lib/games/ids';
import { model as sugarwing } from '@studytomy/game-player/scenes/sugarwing-studio.tsx';
import { model as city } from '@studytomy/game-player/scenes/city-in-a-drop.tsx';
import { model as graffiti } from '@studytomy/game-player/scenes/rain-graffiti-club.tsx';
import { model as foundry } from '@studytomy/game-player/scenes/verb-foundry.tsx';
import { model as doors } from '@studytomy/game-player/scenes/tomorrow-has-two-doors.tsx';
import { model as derby } from '@studytomy/game-player/scenes/ten-shirt-derby.tsx';
import { model as menagerie } from '@studytomy/game-player/scenes/brass-menagerie.tsx';
import { model as shells } from '@studytomy/game-player/scenes/echo-shells.tsx';

const MODELS = {
  'sugarwing-studio': sugarwing,
  'city-in-a-drop': city,
  'rain-graffiti-club': graffiti,
  'verb-foundry': foundry,
  'tomorrow-has-two-doors': doors,
  'ten-shirt-derby': derby,
  'brass-menagerie': menagerie,
  'echo-shells': shells,
} as const;

const MOST_SOLIDS = 260;

test('every Grade 10 3D scene stays within its budget and uses valid solids', () => {
  for (const [id, model] of Object.entries(MODELS)) {
    const game = games[id as GameId];
    for (const level of [...game.levels, ...game.reviews, game.bonus])
      for (const [setup, outcome] of [
        [level.start, 'none'],
        [level.solution, 'solved'],
      ] as const) {
        const scene = model({ level, setup, outcome });
        assert.ok(
          scene.solids.length <= MOST_SOLIDS,
          `${level.id}: ${scene.solids.length} solids`,
        );
        assert.ok(
          (scene.lamps?.length ?? 0) <= 4,
          `${level.id}: too many lamps`,
        );
        for (const solid of scene.solids) {
          assert.ok(
            solid.size.every((v) => Number.isFinite(v) && v > 0),
            `${level.id}: bad size`,
          );
          assert.ok(
            solid.at.every(Number.isFinite),
            `${level.id}: bad position`,
          );
          assert.match(
            solid.color,
            /^#[0-9a-f]{6}$/i,
            `${level.id}: bad colour`,
          );
        }
      }
  }
});
