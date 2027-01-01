import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { model as garden } from '@studytomy/game-player/scenes/garden-of-discovery.tsx';
import { model as lighthouse } from '@studytomy/game-player/scenes/lighthouse-letter.tsx';
import {
  model as parade,
  Scene as Parade,
} from '@studytomy/game-player/scenes/toy-parade.tsx';
import {
  model as workshop,
  Scene as Cart,
} from '@studytomy/game-player/scenes/travelling-workshop.tsx';
import { gardenOfDiscovery } from '@studytomy/game-engine/garden-of-discovery';
import { lighthouseLetter } from '@studytomy/game-engine/lighthouse-letter';
import { toyParade } from '@studytomy/game-engine/toy-parade';
import { travellingWorkshop } from '@studytomy/game-engine/travelling-workshop';
import { allLevels } from './engine';

test('All Grade 1 pictures have valid materials and finite, positive solids in both starting and solved states', () => {
  for (const [game, model] of [
    [gardenOfDiscovery, garden],
    [travellingWorkshop, workshop],
    [lighthouseLetter, lighthouse],
    [toyParade, parade],
  ] as const) {
    for (const level of allLevels(game)) {
      for (const outcome of ['none', 'solved'] as const) {
        const setup = outcome === 'none' ? level.start : level.solution;
        const { solids, lamps } = model({ level, setup, outcome });
        assert.ok(solids.length > 0 && solids.length <= 260, level.id);
        assert.ok((lamps?.length ?? 0) <= 4);
        for (const solid of solids) {
          assert.match(solid.color, /^#[a-f0-9]{6}$/i, level.id);
          assert.ok(
            solid.at.every(Number.isFinite) &&
              solid.size.every((n) => Number.isFinite(n) && n > 0),
            level.id,
          );
        }
      }
    }
  }
});

test('Changing the predicted petal count never changes the specimen or the three comparison flowers', () => {
  const level = gardenOfDiscovery.levels[3];
  for (const count of [1, 5, 10]) {
    const petals = garden({
      level,
      setup: { ...level.solution, count },
      outcome: 'none',
    }).solids;
    assert.deepEqual(
      ['#fa93b4', '#fffdf1', '#f5df48', '#ffd166'].map(
        (c) => petals.filter((s) => s.color === c).length,
      ),
      [5, 16, 6, 5],
    );
  }
});

test('The cart shows a real window opening only for glass and moves all three exhibits between mat regions', () => {
  const level = travellingWorkshop.levels[1];
  for (const pane of ['wood', 'stone', 'glass']) {
    const props = {
      level,
      setup: { ...level.start, pane },
      outcome: 'try-again' as const,
    };
    const html = renderToStaticMarkup(
      createElement(
        'svg',
        null,
        createElement(Cart, { ...props, misconception: null, onSet: () => {} }),
      ),
    );
    assert.equal(html.includes('Marble lion'), pane === 'glass');
    assert.equal(
      workshop(props).solids.some((s) => (s.clear ?? 0) > 0.5),
      pane === 'glass',
    );
  }
  const mats = travellingWorkshop.levels[6];
  for (const id of ['toy', 'scarf', 'spade']) {
    const positions = new Set(
      ['a', 'b', 'both', 'neither'].map((region) =>
        JSON.stringify(
          workshop({
            level: mats,
            setup: { ...mats.start, [id]: region },
            outcome: 'none',
          }).solids.map((s) => s.at),
        ),
      ),
    );
    assert.equal(positions.size, 4, id);
  }
});

test('Light source predictions move the highlights without changing which objects glow', () => {
  for (const level of [
    lighthouseLetter.levels[0],
    lighthouseLetter.reviews[0],
  ]) {
    const models = [level.start, level.solution].map(
      (setup) => lighthouse({ level, setup, outcome: 'none' }).solids,
    );
    assert.notDeepEqual(models[0], models[1]);
    assert.deepEqual(
      models[0].filter((s) => s.glow),
      models[1].filter((s) => s.glow),
    );
  }
});

test('Race labels stay beside the two lanes throughout the trial', () => {
  const level = toyParade.levels.find((l) => l.mode === 'race')!;
  for (const outcome of ['none', 'try-again', 'solved'] as const) {
    const html = renderToStaticMarkup(
      createElement(
        'svg',
        null,
        createElement(Parade, {
          level,
          setup: level.solution,
          outcome,
          misconception: null,
          onSet: () => {},
        }),
      ),
    );
    assert.match(html, /<text x="41" y="101"[^>]*>Walker<\/text>/);
    assert.match(html, /<text x="41" y="181"[^>]*>Runner<\/text>/);
    assert.equal(html.match(/scale\(0\.8\)/g)?.length, 2);
  }
});

test('The animal display is independent of the learner’s tally, including the highest possible guess', () => {
  for (const [level, count] of [
    [toyParade.levels[2], 19],
    [toyParade.reviews[0], 15],
  ] as const) {
    for (const n of [0, 12]) {
      const solids = parade({
        level,
        setup: { walk: n, jump: n, fly: n, total: Math.min(30, 3 * n) },
        outcome: 'none',
      }).solids;
      const eyes = solids.filter(
        (s) => s.shape === 'sphere' && s.color === '#172b3a',
      );
      assert.equal(eyes.length, count);
      assert.equal(solids.filter((s) => s.size[1] === 0.219).length, n * 3);
      assert.ok(solids.length <= 260);
    }
  }
});
