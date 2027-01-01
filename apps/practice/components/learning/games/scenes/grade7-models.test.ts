import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from '@/lib/games/index';
import type { GameId } from '@/lib/games/ids';
import { model as kites } from '@studytomy/game-player/scenes/kites-of-wind-point.tsx';
import { model as loom } from '@studytomy/game-player/scenes/ribbon-loom.tsx';
import { model as archive } from '@studytomy/game-player/scenes/shadow-archive.tsx';
import { model as lotus } from '@studytomy/game-player/scenes/lotus-bend.tsx';
import { model as glowstep } from '@studytomy/game-player/scenes/glowstep-crew.tsx';

const MODELS = {
  'kites-of-wind-point': kites,
  'ribbon-loom': loom,
  'shadow-archive': archive,
  'lotus-bend': lotus,
  'glowstep-crew': glowstep,
} as const;

// Each solid is one draw call; keep every scene light enough for an older phone.
const MOST_SOLIDS = 260;

test('every Grade 7 3D scene stays within its budget and uses valid solids', () => {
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
