import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from '@/lib/games/index';
import type { GameId } from '@/lib/games/ids';
import { model as lantern } from '@studytomy/game-player/scenes/lantern-arcade.tsx';
import { model as windseed } from '@studytomy/game-player/scenes/windseed-park.tsx';
import { model as courtyard } from '@studytomy/game-player/scenes/courtyard-press.tsx';
import { model as robot } from '@studytomy/game-player/scenes/robot-games.tsx';
import { model as floating } from '@studytomy/game-player/scenes/floating-gallery.tsx';
import { model as moon } from '@studytomy/game-player/scenes/moon-dial.tsx';

const MODELS = {
  'lantern-arcade': lantern,
  'windseed-park': windseed,
  'courtyard-press': courtyard,
  'robot-games': robot,
  'floating-gallery': floating,
  'moon-dial': moon,
} as const;

// Each solid is one draw call; keep every scene light enough for an older phone.
const MOST_SOLIDS = 260;

test('every Grade 8 3D scene stays within its budget and uses valid solids', () => {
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
