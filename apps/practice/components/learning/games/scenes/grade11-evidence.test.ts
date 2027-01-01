import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { allLevels } from '@/lib/games/engine';
import { games } from '@/lib/games/index';
import {
  launchDisplacement,
  ravineData,
} from '@studytomy/game-engine/neon-ravine';
import { deliveredEnergy } from '@studytomy/game-engine/last-green-roof';
import { commentary, driftData } from '@studytomy/game-engine/tandem-drift';
import { minuteData, stripText } from '@studytomy/game-engine/borrowed-minute';
import type { Level, Setup } from '@/lib/games/types';
import type { SceneProps } from '@studytomy/game-player/scene-kit';
import * as hollow from '@studytomy/game-player/scenes/hollow-sea.tsx';
import * as harbour from '@studytomy/game-player/scenes/afterimage-harbour.tsx';
import * as foldaway from '@studytomy/game-player/scenes/foldaway-sky.tsx';
import * as minute from '@studytomy/game-player/scenes/borrowed-minute.tsx';
import * as tandem from '@studytomy/game-player/scenes/tandem-drift.tsx';
import * as parcel from '@studytomy/game-player/scenes/parcel-zero.tsx';
import * as neon from '@studytomy/game-player/scenes/neon-ravine.tsx';
import * as hush from '@studytomy/game-player/scenes/hush-line.tsx';
import * as roof from '@studytomy/game-player/scenes/last-green-roof.tsx';
const scenes = {
  'hollow-sea': hollow,
  'afterimage-harbour': harbour,
  'foldaway-sky': foldaway,
  'borrowed-minute': minute,
  'tandem-drift': tandem,
  'parcel-zero': parcel,
  'neon-ravine': neon,
  'hush-line': hush,
  'last-green-roof': roof,
};

function markup(
  Scene: typeof hollow.Scene,
  level: Level,
  setup: Setup,
  outcome: SceneProps['outcome'] = 'try-again',
) {
  return renderToStaticMarkup(
    createElement(
      'svg',
      null,
      createElement(Scene, {
        level,
        setup,
        outcome,
        supported: true,
        misconception: null,
        onSet: () => {},
      }),
    ),
  );
}

test('each 3D preview responds to the learner’s changed setup before testing', () => {
  for (const [id, { model }] of Object.entries(scenes)) {
    for (const level of allLevels(games[id as keyof typeof scenes])) {
      const view = (setup: Setup) =>
        model({ level, setup, outcome: 'none' }).solids;
      assert.notDeepEqual(view(level.start), view(level.solution), level.id);
    }
  }
});

test('spheres conserve volume at the liquid level, including shallow and nearly full cases', () => {
  for (const fraction of [0, 0.00001, 0.125, 0.25, 0.5, 0.75, 0.99999, 1]) {
    const h = 2 * hollow.sphereDepth(fraction);
    const cap = Math.PI * h * h * (1 - h / 3);
    assert.ok(Math.abs(cap / ((4 * Math.PI) / 3) - fraction) < 1e-9);
  }
  const level = games['hollow-sea'].levels[4];
  const { solids } = hollow.model({
    level,
    setup: { radius: '3', receivers: 4 },
    outcome: 'try-again',
  });
  const water = solids.filter((solid) => solid.taper !== undefined);
  assert.ok(water.length > 0);
  const surface = Math.max(...water.map((s) => s.at[1] + s.size[1] / 2));
  const bottom = Math.min(...water.map((s) => s.at[1] - s.size[1] / 2));
  const depth = (surface - bottom) / (0.155 * 3 * 0.97);
  assert.ok(
    Math.abs(depth - 0.32635182233) < 1e-8,
    'each sphere receives one quarter by volume',
  );
});

test('a blocked collar or oversized shelf cannot transfer water', () => {
  const levels = games['hollow-sea'].levels;
  for (const [level, setup] of [
    [levels[1], { radius: 4, tips: 3 }],
    [levels[2], { side: 6, depth: 3 }],
  ] as const) {
    const solids = (outcome: SceneProps['outcome']) =>
      hollow.model({ level, setup, outcome }).solids;
    assert.deepEqual(solids('try-again'), solids('none'), level.id);
  }
});

test('harbour guides point at the actual midpoint and hidden turns leave separate branches', () => {
  const level = games['afterimage-harbour'].levels[4];
  const shown = markup(harbour.Scene, level, level.start);
  const point = shown.match(
    /data-harbour="target-turn" cx="([^"]+)" cy="([^"]+)"/,
  );
  assert.ok(point);
  assert.ok(Math.abs(Number(point[1]) - 287.2) < 1e-9);
  assert.ok(Math.abs(Number(point[2]) - 153.6) < 1e-9);
  const outside = markup(harbour.Scene, level, { p: 4, q: -4, opening: 'up' });
  assert.match(outside, /↓ y=−16/);
  assert.match(outside, /d="M[^"]+ Q[^"]+ M[^"]+ Q[^"]+"/);
});

test('every ravine measurement fits the plot and a launched crest travels with the wave', () => {
  const game = games['neon-ravine'];
  for (const level of allLevels(game)) {
    const data = ravineData(level);
    if (data.mode === 'launch') {
      for (const row of data.rows) {
        for (const travel of [0, 0.5, 1, 3.25, data.speed]) {
          const y = (x: number) =>
            launchDisplacement(row.lift, row.spacing, x, travel);
          assert.ok(Math.abs(y(travel) - row.lift) < 1e-9);
          assert.ok(Math.abs(y(travel + row.spacing / 2) + row.lift) < 1e-9);
        }
      }
    } else {
      const control = game
        .controls(level, level.start)
        .find((c) => c.key === 'bridge' || c.key === 'duration');
      assert.ok(control?.kind === 'range');
      assert.ok(
        data.extent >=
          (data.mode === 'loop' ? data.startTick : data.anchor) + control.max,
        level.id,
      );
      if (data.mode === 'freeze')
        assert.doesNotMatch(
          markup(neon.Scene, level, level.start),
          /animateMotion/,
        );
    }
  }
});

test('food arrows point from food to feeder and an unsupported route cannot deliver energy', () => {
  const level = games['last-green-roof'].levels[2];
  for (const arrows of ['up', 'down']) {
    const m = markup(roof.Scene, level, { ...level.solution, arrows });
    const angles = [
      ...m.matchAll(/data-roof="arrowhead"[^>]*rotate\(([-.\d]+)\)/g),
    ].map((match) => Number(match[1]));
    assert.equal(angles.length, 2);
    assert.ok(
      angles.every((angle) => (arrows === 'up' ? angle < 0 : angle > 0)),
    );
  }
  assert.equal(deliveredEnergy('grass', 'spot', 'amber', 4), 0);
  assert.equal(deliveredEnergy('grass', 'coil', 'amber', 4), 0);
  assert.equal(deliveredEnergy('grass', 'pip', 'amber', 4), 120);
  const game = games['last-green-roof'],
    finale = game.levels[7];
  const broken = { ...finale.solution, bug: 'spot' };
  assert.match(game.describe(finale, broken), /no energy reaches the hunter/);
  assert.match(markup(roof.Scene, finale, broken), /Missing link · 0 kJ/);
  const model = roof.model({
    level: game.reviews[1],
    setup: { area: 6, blocks: 30 },
    outcome: 'none',
  });
  const blocks = model.solids.filter((s) => s.color === '#dff1fb');
  assert.equal(new Set(blocks.map((s) => s.at.join(','))).size, 30);
});

test('the three-dimensional coil encircles its horizontal core and peak prediction moves independently', () => {
  const level = games['hush-line'].levels[1];
  const model = (peak: number) =>
    hush.model({ level, setup: { ...level.solution, peak }, outcome: 'none' });
  assert.notDeepEqual(model(1).solids, model(2).solids);
  const turns = model(1).solids.filter(
    (s) => s.shape === 'torus' && s.color === '#c46a35',
  );
  assert.equal(turns.length, 8);
  assert.ok(turns.every((s) => s.turn?.[1] === 90 && s.turn[0] === 90));
});

test('all speaker lines, panel captions and movement commentaries remain complete after wrapping', () => {
  for (const id of ['borrowed-minute', 'tandem-drift'] as const) {
    for (const level of allLevels(games[id])) {
      for (const setup of [level.start, level.solution]) {
        const rendered = markup(scenes[id].Scene, level, setup)
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ');
        const captions =
          id === 'tandem-drift'
            ? commentary(driftData(level), setup)
            : stripText(minuteData(level), setup);
        const expected = Array.isArray(captions)
          ? captions
          : [captions.opening, captions.line, captions.ending];
        for (const text of expected)
          assert.ok(rendered.includes(text), level.id + ' ' + text);
      }
    }
  }
});
