import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Scene as Studio } from '@studytomy/game-player/scenes/sound-studio.tsx';
import { model as garden } from '@studytomy/game-player/scenes/garden-of-discovery.tsx';
import {
  model as light,
  Scene as Lighthouse,
} from '@studytomy/game-player/scenes/lighthouse-letter.tsx';
import {
  model as parade,
  Scene as Parade,
} from '@studytomy/game-player/scenes/toy-parade.tsx';
import type { SceneProps } from '@studytomy/game-player/scene-kit';
import { gardenOfDiscovery } from '@studytomy/game-engine/garden-of-discovery';
import {
  harbourLight,
  lighthouseLetter,
} from '@studytomy/game-engine/lighthouse-letter';
import { soundStudio, PATHS } from '@studytomy/game-engine/sound-studio';
import { toyParade } from '@studytomy/game-engine/toy-parade';
import type { Level, Setup } from './types';

function picture(Scene: ComponentType<SceneProps>, level: Level, setup: Setup) {
  return renderToStaticMarkup(
    createElement(
      'svg',
      null,
      createElement(Scene, {
        level,
        setup,
        outcome: 'try-again',
        onSet: () => {},
        misconception: null,
      }),
    ),
  );
}
function near(value: number, expected: number) {
  assert.ok(
    Math.abs(value - expected) < 1e-8,
    `${value} differs from ${expected}`,
  );
}

test('The harbour labels, sunlight and verdict agree at every 45° stop, including sunrise and sunset', () => {
  const level = lighthouseLetter.levels[7];
  for (const [index, expected] of [
    'day',
    'day',
    'edge',
    'night',
    'night',
    'night',
    'edge',
    'day',
  ].entries()) {
    const turn = index * 45,
      setup = { ...level.solution, turn };
    const result = lighthouseLetter.evaluate(level, setup);
    assert.equal(harbourLight(turn), expected);
    assert.equal(result.ok, expected === 'night');
    const svg = picture(Lighthouse, level, setup);
    assert.ok(svg.includes('Museum: ' + expected));
    if (expected === 'edge') {
      assert.deepEqual(result, { ok: false, misconception: 'day-edge' });
      assert.match(
        lighthouseLetter.describe(level, setup),
        /boundary between day and night/,
      );
      assert.match(svg, /Other harbour: edge/);
    }
    const model = light({ level, setup, outcome: 'none' });
    const globe = model.solids.find((s) => s.color === '#3fa7d6')!;
    const pins = ['#e63946', '#2a9d8f'].map((c) =>
      model.solids
        .find((s) => s.color === c)!
        .at.map((v, k) => v - globe.at[k]),
    );
    for (const pin of pins) near(Math.hypot(...pin), globe.size[0] / 2);
    for (const [k, v] of pins[0].entries()) near(v + pins[1][k], 0);
    const towardsSun = pins[0].reduce(
      (sum, v, k) => sum + v * model.sun![k],
      0,
    );
    near(towardsSun, 3 * Math.cos((turn * Math.PI) / 180));
  }
});

test('The mirror sends an eastbound ray to the north, south or back to the lamp', () => {
  const level = lighthouseLetter.levels[4];
  for (const [tilt, x, z] of [
    ['rising', 0, -1],
    ['falling', 0, 1],
    ['flat', -1, 0],
  ] as const) {
    const { solids } = light({
      level,
      setup: { ...level.solution, tilt },
      outcome: 'try-again',
    });
    const mirror = solids.find((s) => s.color === '#e5edf3')!;
    // Reflect (1,0) across the plane whose normal in x,z is (sin θ, cos θ).
    const theta = (mirror.turn![0] * Math.PI) / 180;
    near(1 - 2 * Math.sin(theta) ** 2, x);
    near(-2 * Math.sin(theta) * Math.cos(theta), z);
    const beam = solids.find((s) => s.size[2] === 0.8);
    assert.equal(Math.sign(beam?.at[2] ?? 0), z);
    if (z) near(beam!.at[1], solids.find((s) => s.size[2] === 0.05)!.at[1]);
  }
});

test('No colours are visible in the dark cave, and the full-light prediction marks both halves', () => {
  const cave = lighthouseLetter.levels[5];
  for (const colours of ['bright', 'dim', 'none']) {
    const { solids } = light({
      level: cave,
      setup: { ...cave.solution, colours },
      outcome: 'none',
    });
    assert.equal(
      solids.some((s) => s.color === '#e63946'),
      colours === 'bright',
    );
    assert.equal(
      solids.some((s) => s.color === '#666666'),
      colours === 'dim',
    );
  }
  const studio = lighthouseLetter.levels[6];
  assert.equal(
    picture(Lighthouse, studio, { ...studio.start, lit: 'all' }).match(/Lit\?/g)
      ?.length,
    2,
  );
});

test('A shoot leans towards the window, away from it or down, with leaves attached to the stem', () => {
  const level = gardenOfDiscovery.reviews[2];
  for (const grows of ['light', 'away', 'down']) {
    const { solids } = garden({
      level,
      setup: { ...level.solution, grows },
      outcome: 'solved',
    });
    const window = solids.find((s) => s.color === '#bce7fb')!;
    const pot = solids.find((s) => s.color === '#b05c36' && s.at[0] > 0)!;
    const leaves = solids.filter(
      (s) => s.color === '#3b9848' && s.at[0] > -0.5,
    );
    assert.equal(leaves.length, 2);
    const x = (leaves[0].at[0] + leaves[1].at[0]) / 2;
    assert.ok(window.at[0] > pot.at[0]);
    if (grows === 'down') {
      near(x, pot.at[0]);
      assert.ok(leaves[0].at[1] < pot.at[1]);
    } else assert.equal(x > pot.at[0], grows === 'light');
  }
});

test('The toy spinner points at exactly one space and the two half turns leave opposite trails', () => {
  const spinner = toyParade.levels[7];
  for (const way of ['clockwise', 'anticlockwise'])
    for (let steps = 0; steps < 6; steps++) {
      const { solids } = parade({
        level: spinner,
        setup: { ...spinner.solution, steps, way },
        outcome: 'try-again',
      });
      const shaft = solids.find(
        (s) => s.shape === 'cylinder' && s.size[0] === 0.039,
      )!;
      const angle =
        ((2 + (way === 'clockwise' ? steps : -steps)) * Math.PI) / 3;
      near(2 * shaft.at[0], 0.59 * Math.sin(angle));
      near(2 * shaft.at[2], -0.59 * Math.cos(angle));
    }
  const level = toyParade.bonus;
  for (const dial of ['clockwise', 'anticlockwise']) {
    const setup = { ...level.solution, dial };
    const { solids } = parade({ level, setup, outcome: 'try-again' });
    const midpoint = solids.find(
      (s) => s.color === '#a73327' && s.size[0] === 0.06,
    )!;
    assert.equal(midpoint.at[0] > 1.2, dial === 'clockwise');
    assert.ok(
      picture(Parade, level, setup).includes(
        dial === 'clockwise' ? 'M457 98' : 'M349 98',
      ),
    );
  }
});

test('The trolley wheel marker follows the predicted direction and the hamster has its own wheel', () => {
  const level = toyParade.levels[6];
  for (const wheel of ['clockwise', 'anticlockwise']) {
    const { solids } = parade({
      level,
      setup: { ...level.solution, wheel },
      outcome: 'try-again',
    });
    const dots = solids.filter((s) => s.color === '#ffd166');
    assert.equal(dots.length, 2);
    assert.equal(dots[0].at[0] > -0.6, wheel === 'clockwise');
    assert.ok(dots[1].at[0] > 1);
  }
});

test('The same sound race runs for every prediction, with a silent vacuum and equal time for each path', () => {
  const level = soundStudio.levels[7];
  assert.deepEqual(
    [PATHS.air.speed, PATHS.water.speed, PATHS.steel.speed, PATHS.empty.speed],
    [331, 1480, 5960, 0],
  );
  for (const s of [
    level.solution,
    level.start,
    { fast: 'air', slow: 'air', silent: 'air' },
  ]) {
    const svg = picture(Studio, level, s);
    assert.match(svg, /No sound/);
    const lengths = [
      ...svg.matchAll(/d="M34 [\d.]+H([\d.]+)" stroke="#c8501e"/g),
    ].map((m) => Number(m[1]) - 34);
    assert.equal(lengths.length, 3);
    near(lengths[0] / lengths[2], 331 / 5960);
    near(lengths[1] / lengths[2], 1480 / 5960);
  }
  assert.match(soundStudio.describe(level, level.solution), /air last/);
});
