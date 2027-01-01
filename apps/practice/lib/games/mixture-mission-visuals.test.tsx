import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Scene,
  Tools,
  model,
} from '@studytomy/game-player/scenes/mixture-mission.tsx';
import type { SceneProps } from '@studytomy/game-player/scene-kit';
import { everySetup } from '../../tests/game-settings';
import { allLevels, levelById } from './engine';
import { mixtureMission as game } from '@studytomy/game-engine/mixture-mission';
import type { Setup } from './types';

function frame(id: string, options: Setup = {}, tested = true) {
  const level = levelById(game, 'mm-' + id);
  const setup = { ...level.solution, ...options };
  const verdict = game.evaluate(level, setup);
  const props: SceneProps = {
    level,
    setup,
    misconception: verdict.ok ? null : verdict.misconception,
    outcome: tested ? (verdict.ok ? 'solved' : 'try-again') : 'none',
    onSet: () => {},
  };
  const { solids } = model(props);
  return {
    svg: renderToStaticMarkup(
      <svg>
        <Scene {...props} />
      </svg>,
    ),
    notes: renderToStaticMarkup(<Tools {...props} />),
    solids,
    ofColour: (colour: string) => solids.filter((s) => s.color === colour),
  };
}

test('Mixture Mission renders every reachable experiment before and after it runs', () => {
  let frames = 0,
    peak = 0;
  for (const level of allLevels(game))
    for (const setup of everySetup(game, level)) {
      const result = game.evaluate(level, setup);
      for (const outcome of [
        'none',
        result.ok ? 'solved' : 'try-again',
      ] as const) {
        const { solids } = model({ level, setup, outcome });
        if (
          solids.some(
            (s) =>
              !/^#[0-9a-f]{6}$/i.test(s.color) ||
              !s.at.every(Number.isFinite) ||
              !s.size.every((d) => Number.isFinite(d) && d > 0) ||
              !s.turn?.every(Number.isFinite),
          )
        )
          throw new Error(
            level.id +
              ' contains invalid geometry for ' +
              JSON.stringify(setup),
          );
        peak = Math.max(peak, solids.length);
        frames++;
      }
    }
  expect(frames).toBe(3282);
  expect(peak).toBeLessThanOrEqual(260);
});

test('The magnet lifts iron even with an incorrect rack prediction. The sieve responds to the selected mesh.', () => {
  const iron = '#374650';
  const before = frame('magnet', {}, false),
    after = frame('magnet', { pick: 'copper' });
  expect(before.ofColour(iron).length).toBeGreaterThan(0);
  expect(before.ofColour(iron).every((s) => s.at[1] < 0.3)).toBeTrue();
  expect(after.ofColour(iron)).toHaveLength(before.ofColour(iron).length);
  expect(after.ofColour(iron).every((s) => s.at[1] > 0.6)).toBeTrue();
  expect(after.notes).toContain('3 g of iron lifted');
  for (const [id, particle, small, large] of [
    ['sieve', '#7e4324', '0.5', '6'],
    ['sieve-2', '#f5b338', '6', '12'],
  ] as const) {
    const fine = frame(id, { hole: small }),
      coarse = frame(id, { hole: large });
    expect(fine.ofColour(particle).length).toBeGreaterThan(0);
    expect(fine.ofColour(particle).every((s) => s.at[1] > 1)).toBeTrue();
    expect(fine.ofColour('#fff8e5').every((s) => s.at[1] < 0.4)).toBeTrue();
    expect(coarse.ofColour(particle).every((s) => s.at[1] < 0.4)).toBeTrue();
    expect(coarse.notes).toContain('In the sieve · nothing');
  }
});

test('Dissolved salt is invisible until dry, while suspended solids stay on paper only', () => {
  for (const [kit, tested] of [
    ['dish', false],
    ['paper', true],
    ['funnel', true],
    ['sieve', true],
  ] as const) {
    const result = frame('salt', { kit }, tested);
    expect(result.svg).not.toContain('data-solid="salt"');
    expect(result.ofColour('#f8ffff')).toHaveLength(0);
    if (tested) expect(result.notes).toContain('dissolved salt');
  }
  const dry = frame('salt');
  expect(dry.svg).toContain('data-solid="salt"');
  expect(dry.ofColour('#f8ffff').length).toBeGreaterThan(0);
  expect(dry.ofColour('#55c8ed')).toHaveLength(0);
  for (const [id, colour] of [
    ['filter', '#df9b38'],
    ['liquids-review', '#fff9da'],
  ] as const) {
    const paper = frame(id),
      plain = frame(id, { kit: 'funnel' });
    expect(paper.ofColour(colour).length).toBeGreaterThan(0);
    expect(paper.ofColour(colour).every((s) => s.at[1] > 1.5)).toBeTrue();
    expect(plain.ofColour(colour).every((s) => s.at[1] < 0.36)).toBeTrue();
    expect(plain.notes).toContain('passed through');
  }
});

test('The fair test changes the volume only for the two-factor experiment', () => {
  for (const change of ['both', 'temperature', 'stirring']) {
    const result = frame('fair', { change });
    const water = result
      .ofColour('#55c8ed')
      .filter((s) => s.shape === 'cylinder');
    expect(water).toHaveLength(2);
    expect(water[0].size[1] / water[1].size[1]).toBeCloseTo(
      change === 'both' ? 2 : 1,
    );
    expect(result.svg).toContain('data-solid="sugar"');
    expect(result.notes).toContain(
      change === 'both' ? '50 ml' : change === 'stirring' ? 'stirred' : '50 °C',
    );
  }
});

test('The graph uses the selected reading and the actual chart type, including incorrect choices', () => {
  const low = frame('graph', { time: 40 }),
    high = frame('graph', { time: 140 });
  expect(low.notes).toContain('40 °C → 40 s');
  expect(high.svg).toContain('140 s');
  expect(
    low.ofColour('#b64224').find((s) => s.shape === 'sphere')!.at[1],
  ).toBeLessThan(
    high.ofColour('#b64224').find((s) => s.shape === 'sphere')!.at[1],
  );
  const bars = frame('investigate-review'),
    line = frame('investigate-review', { chart: 'line' });
  const heights = bars.solids
    .filter((s) => s.shape === 'box' && s.size[0] === 0.56)
    .map((s) => s.size[1]);
  expect(heights).toHaveLength(3);
  expect(heights[0] / heights[1]).toBeCloseTo(18 / 50);
  expect(heights[2] / heights[1]).toBeCloseTo(32 / 50);
  expect(line.notes).toContain('Line graph');
  expect(
    line.solids.some((s) => s.shape === 'box' && s.size[0] === 0.56),
  ).toBeFalse();
  expect(line.svg).toContain('<polyline');
});

test('Wet plans keep dissolved salt in the jar and only show recovered samples', () => {
  const wet = frame('final', { s4: 'filter' });
  expect(wet.notes).toContain('iron filings / sand');
  expect(wet.notes).toContain('water with dissolved salt');
  expect(wet.svg).not.toContain('data-solid="salt"');
  expect(wet.ofColour('#f8ffff')).toHaveLength(0);
  const dry = frame('final');
  expect(dry.notes).toContain('iron filings / sand / salt');
  expect(dry.ofColour('#f8ffff').length).toBeGreaterThan(0);
});

test('Filter layers start nearest the outlet, above a separate collector, and never claim safe water', () => {
  const clear = frame('bonus'),
    reversed = frame('bonus', game.bonus.start);
  for (const view of [clear, reversed]) {
    expect(view.svg).toContain('DO NOT DRINK');
    expect(view.notes).toContain('DO NOT DRINK');
  }
  const layers = ['#fffaf1', '#eed092', '#bc733b', '#6d7e84'];
  const levels = layers.map((colour) => clear.ofColour(colour)[0].at[1]);
  expect(levels).toEqual([...levels].sort((a, b) => a - b));
  expect(levels[0]).toBeGreaterThan(0.99);
  expect(layers.map((colour) => reversed.ofColour(colour)[0].at[1])).toEqual(
    [...levels].reverse(),
  );
  expect(clear.notes).toContain('90%');
  expect(clear.ofColour('#df9b38').length).toBeGreaterThan(0);
  expect(clear.ofColour('#df9b38').length).toBeLessThan(
    reversed.ofColour('#df9b38').length,
  );
});
