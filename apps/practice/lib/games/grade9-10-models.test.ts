import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SceneProps } from '@studytomy/game-player/scene-kit';
import { model as mobile } from '@studytomy/game-player/scenes/brass-menagerie.tsx';
import { model as pool } from '@studytomy/game-player/scenes/echo-shells.tsx';
import { Scene as Reef } from '@studytomy/game-player/scenes/glass-reef.tsx';
import { Scene as Rain } from '@studytomy/game-player/scenes/paper-rainmakers.tsx';
import { model as wall } from '@studytomy/game-player/scenes/rain-graffiti-club.tsx';
import { Scene as Atlas } from '@studytomy/game-player/scenes/rainwhale-atlas.tsx';
import { model as bakery } from '@studytomy/game-player/scenes/sugarwing-studio.tsx';
import {
  Scene as Shirts,
  model as pitch,
} from '@studytomy/game-player/scenes/ten-shirt-derby.tsx';
import { Scene as Foundry } from '@studytomy/game-player/scenes/verb-foundry.tsx';
import { brassMenagerie } from '@studytomy/game-engine/brass-menagerie';
import { echoShells } from '@studytomy/game-engine/echo-shells';
import { glassReef } from '@studytomy/game-engine/glass-reef';
import { paperRainmakers } from '@studytomy/game-engine/paper-rainmakers';
import { rainGraffitiClub } from '@studytomy/game-engine/rain-graffiti-club';
import { rainwhaleAtlas } from '@studytomy/game-engine/rainwhale-atlas';
import { sugarwingStudio } from '@studytomy/game-engine/sugarwing-studio';
import { tenShirtDerby } from '@studytomy/game-engine/ten-shirt-derby';
import { verbFoundry } from '@studytomy/game-engine/verb-foundry';
import type { GameDefinition, Level, Setup } from './types';

function attempt(level: Level, setup = level.solution) {
  return { level, setup, outcome: 'none' as const };
}

function supported(
  Scene: ComponentType<SceneProps>,
  game: GameDefinition,
  level: Level,
  setup: Setup = level.start,
) {
  const result = game.evaluate(level, setup);
  assert.ok(!result.ok);
  return renderToStaticMarkup(
    createElement(
      'svg',
      null,
      createElement(Scene, {
        level,
        setup,
        outcome: 'try-again',
        onSet: () => {},
        misconception: result.misconception,
        supported: true,
      }),
    ),
  );
}

test('Brass Menagerie measures across the plumb line and tilts each beam towards its larger moment', () => {
  const [, frame, spring, , , , , tiers] = brassMenagerie.levels;
  const gauge = (setup: Setup) =>
    mobile(attempt(spring, setup)).solids.find((s) => s.color === '#11746d')!
      .size[1];
  assert.equal(gauge(spring.solution), 4 * 0.266);
  assert.equal(gauge(spring.start), 5 * 0.266);
  const beams = (level: Level, setup: Setup) =>
    mobile(attempt(level, setup)).solids.filter(
      (s) => s.shape === 'cylinder' && s.size[0] === 0.084,
    );
  const [level] = beams(frame, frame.solution);
  assert.equal(level.turn?.[1], 90);
  assert.equal(level.size[1], 6 * 0.266);
  assert.ok(beams(frame, frame.start)[0].turn![1] < 90); // 8 N on the left, 4 N on the right
  const [upper, lower] = beams(tiers, tiers.start);
  assert.ok(upper.turn![1] > 90 && lower.turn![1] < 90);
  assert.deepEqual(
    beams(tiers, tiers.solution).map((s) => s.turn?.[1]),
    [90, 90],
  );
});

test('Ten-Shirt Derby counts the full nucleus, isotope and both electron teams even after a wrong pass', () => {
  const draft = tenShirtDerby.levels[5];
  const counts = (level: Level, setup: Setup) => {
    const solids = pitch(attempt(level, setup)).solids;
    const count = (color: string) =>
      solids.filter((s) => s.color === color).length;
    return [count('#ef4444'), count('#64748b'), count('#134366')];
  };
  assert.deepEqual(counts(draft, draft.solution), [12, 13, 12]); // magnesium-25
  assert.deepEqual(counts(draft, { p: 13, n: 27 }), [13, 27, 13]);
  const swap = tenShirtDerby.levels[7];
  assert.deepEqual(counts(swap, swap.solution), [20, 22, 20]); // magnesium-26 and oxygen-16
  const pass = tenShirtDerby.levels[6];
  const left = (setup: Setup) =>
    pitch(attempt(pass, setup)).solids.filter(
      (s) => s.color === '#134366' && s.at[0] < 0,
    ).length;
  assert.equal(left(pass.start), 16);
  assert.equal(left(pass.solution), 10);
  const svg = supported(Shirts, tenShirtDerby, pass);
  // The raised minus is drawn as its own piece of text.
  assert.match(svg.replace(/<[^>]+>/g, ''), /16 e−/);
  assert.equal(svg.match(/>−<\/text>/g)?.length, 20);
});

test('Rain Graffiti Club applies both shutters, includes closed edges and excludes the diagonal', () => {
  const [, , , , , , corner, river] = rainGraffitiClub.levels;
  const wet = (level: Level, setup: Setup) =>
    wall(attempt(level, setup)).solids.filter((s) => s.color === '#056483');
  const drops = wet(corner, corner.solution);
  assert.equal(drops.length, 7 * 8); // x > -2 and y ≤ 2 within [-5,5]²
  assert.equal(
    drops.filter((s) => Math.abs(s.at[1] - (1.85 + 2 * 0.174)) < 1e-6).length,
    7,
  );
  assert.equal(wet(corner, { ...corner.solution, yClip: 'out' }).length, 7 * 7);
  assert.equal(wet(corner, { ...corner.solution, xClip: 'in' }).length, 8 * 8);
  // x ≥ -1 leaves seven columns, from -1 to 5. Neither bank may wet y = x.
  assert.equal(wet(river, river.solution).length, 21);
  assert.equal(wet(river, { ...river.solution, diagSide: 'below' }).length, 49);
});

test('Sugarwing Studio docks two semicircles along the chosen length and preserves radius ratios', () => {
  const [cut, , , , , , , dock] = sugarwingStudio.levels;
  for (const [stop, length] of [
    ['flush', 28],
    ['offset', 14],
  ] as const) {
    const solids = bakery(attempt(dock, { ...dock.solution, stop })).solids;
    assert.ok(solids.length < 260);
    for (const color of ['#f4ab6a', '#f7de7e'])
      assert.equal(
        solids.filter((s) => s.color === color && s.shape === 'box').length,
        36,
      );
    const seam = solids.find((s) => s.color === '#6b391f')!;
    assert.ok(Math.abs(seam.size[0] - 0.032 * length) < 1e-8);
  }
  const radius = (r: string) =>
    bakery(attempt(cut, { radius: r, sweep: '180' })).solids.find(
      (s) => s.color === '#713916',
    )!.size[0];
  assert.equal(radius('28'), 4 * radius('7'));
});

test('Echo Shells preserves the learner’s forecast and distinguishes mixed and striped quarters', () => {
  const [, bands, , , , , , history] = echoShells.levels;
  const arcs = (level: Level, setup: Setup) => {
    const solids = pool(attempt(level, setup)).solids;
    return ['#3cdec4', '#ffb555'].map(
      (color) => solids.filter((s) => s.color === color).length / 8,
    );
  };
  assert.deepEqual(arcs(bands, bands.solution), [3, 2]); // Ss × Ss
  assert.deepEqual(arcs(bands, { striped: 1, mixed: 4 }), [1, 4]);
  assert.deepEqual(
    arcs(history, { left: 'ss', right: 'Ss', forecast: 3 }),
    [3, 2],
  );
});

test('Support annotations keep space for labels and explain the affixes on two lines', () => {
  const rain = supported(Rain, paperRainmakers, paperRainmakers.levels[3]);
  const atlas = supported(Atlas, rainwhaleAtlas, rainwhaleAtlas.reviews[0]);
  const nearPin = supported(Atlas, rainwhaleAtlas, rainwhaleAtlas.reviews[0], {
    ...rainwhaleAtlas.reviews[0].start,
    x: 2,
  });
  const reef = supported(Reef, glassReef, glassReef.levels[5]);
  const foundry = supported(Foundry, verbFoundry, verbFoundry.levels[0]);
  const label = (svg: string, text: string, axis: 'x' | 'y') => {
    const tag = svg.match(new RegExp('<text [^>]*>' + text))?.[0] ?? '';
    return Number(tag.match(new RegExp(axis + '="([^"]+)"'))?.[1]);
  };
  assert.ok(label(rain, '3 days', 'y') - label(rain, 'Day 3', 'y') > 13);
  // The label stands at the end of the band that the pin at x = 7 leaves free.
  assert.ok(label(atlas, 'window', 'x') < 210);
  assert.ok(label(nearPin, 'window', 'x') > 270);
  assert.ok(label(reef, 'normal', 'y') < 130);
  assert.equal(foundry.match(/<tspan /g)?.length, 2);
  assert.match(foundry, /-able means it can be done/);
});
