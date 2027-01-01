import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { hollowData } from '@studytomy/game-engine/hollow-sea';
import { games } from '@/lib/games/index';
import type { GameId } from '@/lib/games/ids';
import {
  model as hollow,
  Scene as HollowScene,
} from '@studytomy/game-player/scenes/hollow-sea.tsx';
import { model as afterimage } from '@studytomy/game-player/scenes/afterimage-harbour.tsx';
import { model as foldaway } from '@studytomy/game-player/scenes/foldaway-sky.tsx';
import { model as borrowed } from '@studytomy/game-player/scenes/borrowed-minute.tsx';
import { model as tandem } from '@studytomy/game-player/scenes/tandem-drift.tsx';
import { model as parcel } from '@studytomy/game-player/scenes/parcel-zero.tsx';
import { model as neon } from '@studytomy/game-player/scenes/neon-ravine.tsx';
import { model as hush } from '@studytomy/game-player/scenes/hush-line.tsx';
import { model as roof } from '@studytomy/game-player/scenes/last-green-roof.tsx';

const MODELS = {
  'hollow-sea': hollow,
  'afterimage-harbour': afterimage,
  'foldaway-sky': foldaway,
  'borrowed-minute': borrowed,
  'tandem-drift': tandem,
  'parcel-zero': parcel,
  'neon-ravine': neon,
  'hush-line': hush,
  'last-green-roof': roof,
} as const;

// Each solid is one draw call; keep every scene light enough for an older phone.
const MOST_SOLIDS = 260;

test('every Grade 11 3D scene stays within its budget and uses valid solids', () => {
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

test('The Hollow Sea displays the actual cone-to-collar fit in both views', () => {
  const game = games['hollow-sea'];
  for (const level of [game.levels[1], game.reviews[1]]) {
    const data = hollowData(level);
    assert.ok(data.mode === 'siphon' && data.diameter !== undefined);
    for (const radius of [1, 2, 3, 4, 5]) {
      const setup = { ...level.solution, radius };
      const props = { level, setup, outcome: 'none' } as const;
      const markup = renderToStaticMarkup(
        createElement(
          'svg',
          null,
          createElement(HollowScene, {
            ...props,
            misconception: null,
            onSet: () => {},
          }),
        ),
      );
      const attribute = (part: string, name: string) => {
        const tag = markup.match(
          new RegExp('<[^>]+data-hollow-measure="' + part + '"[^>]*>'),
        )?.[0];
        const value = tag?.match(new RegExp(' ' + name + '="([^"]+)"'))?.[1];
        assert.ok(value, level.id + ': missing ' + part + ' ' + name);
        return Number(value);
      };
      const width = 2 * attribute('mouth', 'rx');
      const opening =
        attribute('collar', 'width') - attribute('collar', 'stroke-width');
      assert.equal(width / opening, (2 * radius) / data.diameter, level.id);

      const { solids } = hollow(props);
      const cone = solids.find(
        (solid) => solid.shape === 'cone' && solid.at[0] === -0.5,
      );
      const collar = solids.find(
        (solid) => solid.shape === 'torus' && solid.at[0] === -0.5,
      );
      assert.ok(cone && collar, level.id);
      const expectedRatio = (2 * radius) / data.diameter;
      const gap = collar.size[0] - 2 * collar.size[1];
      assert.ok(Math.abs(cone.size[0] / gap - expectedRatio) < 1e-9);
    }
  }
});
