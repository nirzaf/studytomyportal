import { expect, test } from 'bun:test';
import { everySetup } from '../../tests/game-settings';
import { allLevels } from './engine';
import {
  pulseCourier as game,
  trial,
} from '@studytomy/game-engine/pulse-courier';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Scene } from '@studytomy/game-player/scenes/pulse-courier.tsx';
import type { Setup } from './types';

test('all reachable dispatches and recording settings have independently checked answers', () => {
  const rows = [
    ['pc-lungs', 'lungs', 'gain'],
    ['pc-muscles', 'body', 'deliver'],
    ['pc-used', 'heart', 'return'],
    ['pc-route-review', 'lungs', 'gain'],
  ];
  const rates = {
    'pc-first-record': [72, 108],
    'pc-final': [76, 124],
    'pc-rate-review': [64, 96],
    'pc-bonus': [84, 132],
    'pc-design': [88, 116],
  };
  // Breath lab answers, worked out from published air composition (dry air
  // about 78% nitrogen and 21% oxygen; exhaled air about 16% oxygen, still
  // mostly nitrogen) and from JSC11 7.6 and 7.9, not from the game's tables.
  const airKey: Record<string, string> = {
    'pc-air': '21',
    'pc-breath-review': '16',
  };
  const whereKey: Record<string, [string, string]> = {
    'pc-breathing': ['chest', 'air'],
    'pc-respire': ['muscle', 'oxygen'],
  };
  let checked = 0;
  for (const level of [...allLevels(game), game.design!]) {
    expect(game.evaluate(level, level.start).ok).toBe(false);
    expect(game.evaluate(level, level.solution).ok).toBe(true);
    let accepted = 0;
    for (const s of everySetup(game, level)) {
      let right = false;
      if (level.mode === 'route') {
        const row = rows.find((r) => r[0] === level.id)!;
        right = s.destination === row[1] && s.cargo === row[2];
      } else if (level.mode === 'air') {
        right = s.oxygen === airKey[level.id] && s.main === 'nitrogen';
      } else if (level.mode === 'where') {
        const [place, happens] = whereKey[level.id]!;
        right = s.place === place && s.happens === happens;
      } else {
        const [rest, active] = rates[level.id as keyof typeof rates];
        const t = trial(level, s);
        expect((t.resting * 60) / Number(s.window)).toBe(rest);
        expect((t.active * 60) / Number(s.window)).toBe(active);
        expect(t.restingRate).toBe(rest);
        expect(t.activeRate).toBe(active);
        expect(game.describe(level, s, true)).toContain(
          'Active rate: ' + active + ' beats per minute.',
        );
        expect(game.describe(level, s, false)).not.toContain('Active rate:');
        right = Number(s.rate) === active && s.reason === 'demand';
        const picture = renderToStaticMarkup(
          createElement(Scene, {
            level,
            setup: s,
            outcome: 'try-again',
            onSet: () => {},
            misconception: null,
          }),
        );
        expect(picture).toContain(active + ' beats per minute');
      }
      expect(game.evaluate(level, s).ok).toBe(right);
      if (right) accepted++;
      checked++;
    }
    expect(accepted).toBe(level.mode === 'sample' ? 2 : 1);
  }
  expect(checked).toBe(198);
});

test('the pulmonary and body loops enter separate heart-pump ports, never an external T-junction', () => {
  for (const level of allLevels(game).filter((l) => l.mode === 'route')) {
    const markup = renderToStaticMarkup(
      createElement(Scene, {
        level,
        setup: level.solution,
        outcome: 'solved',
        onSet: () => {},
        misconception: null,
      }),
    );
    for (const [name, path] of [
      ['heart-to-lungs', 'M208 121H114V56H191'],
      ['lungs', 'M289 56H366V121H272'],
      ['heart-to-body', 'M272 141H366V201H289'],
      ['body', 'M191 201H114V141H208'],
    ]) {
      const vessel =
        markup.match(
          new RegExp('<path[^>]*data-vessel="' + name + '"[^>]*>'),
        )?.[0] ?? '';
      expect(vessel).toContain('d="' + path + '"');
      expect(vessel.includes('data-selected="yes"')).toBe(
        name === level.goal.origin,
      );
    }
    expect(markup).not.toContain('stroke-dasharray="5 4"');
  }
});

const draw = (
  level: ReturnType<typeof allLevels>[number],
  setup: Setup,
  outcome: 'none' | 'try-again' | 'solved',
) =>
  renderToStaticMarkup(
    // Inside an svg, as the game player draws it.
    createElement(
      'svg',
      null,
      createElement(Scene, {
        level,
        setup,
        outcome,
        onSet: () => {},
        misconception: null,
      }),
    ),
  );
const level = (id: string) => allLevels(game).find((l) => l.id === id)!;

test('the breath scope hides the real mixture until a test, then draws 100 particles in the published proportions', () => {
  for (const [id, mix] of [
    ['pc-air', { nitrogen: 78, oxygen: 21, carbon: 0, other: 1 }],
    ['pc-breath-review', { nitrogen: 78, oxygen: 16, carbon: 4, other: 2 }],
  ] as const) {
    const l = level(id);
    const before = draw(l, { oxygen: '16', main: 'nitrogen' }, 'none');
    expect(before).toContain('data-shown="proposal"');
    expect(before.match(/data-gas="oxygen"/g)?.length).toBe(16);
    expect(before).not.toContain('data-gas="nitrogen"');
    expect(game.describe(l, l.solution, false)).not.toContain('Model sample');
    const after = draw(l, l.solution, 'solved');
    expect(after).toContain('data-shown="model"');
    let total = 0;
    for (const [gas, count] of Object.entries(mix)) {
      expect(
        after.match(new RegExp(`data-gas="${gas}"`, 'g'))?.length ?? 0,
      ).toBe(count);
      total += count;
    }
    expect(total).toBe(100);
    expect(after).toContain('Rounded, approximate');
  }
});

test('the breath lab names each misconception it is built to catch', () => {
  const inhaled = level('pc-air');
  const exhaled = level('pc-breath-review');
  const why = (l: typeof inhaled, s: Setup) => {
    const result = game.evaluate(l, s);
    return result.ok ? 'ok' : result.misconception;
  };
  expect(why(inhaled, { oxygen: '100', main: 'nitrogen' })).toBe('pure');
  expect(why(inhaled, { oxygen: '21', main: 'oxygen' })).toBe('pure');
  expect(why(inhaled, { oxygen: '21', main: 'carbon' })).toBe('mixture');
  expect(why(inhaled, { oxygen: '16', main: 'nitrogen' })).toBe('amount');
  expect(why(exhaled, { oxygen: '0', main: 'nitrogen' })).toBe('exhaled');
  expect(why(exhaled, { oxygen: '21', main: 'nitrogen' })).toBe('amount');
  const breathing = level('pc-breathing');
  const respiration = level('pc-respire');
  expect(why(breathing, { place: 'abdomen', happens: 'air' })).toBe('place');
  expect(why(breathing, { place: 'chest', happens: 'oxygen' })).toBe('process');
  expect(why(respiration, { place: 'chest', happens: 'oxygen' })).toBe('place');
  expect(why(respiration, { place: 'muscle', happens: 'air' })).toBe('process');
});

test('the body map keeps the lungs in the chest and shows each process only when it is placed right', () => {
  const breathing = level('pc-breathing');
  const respiration = level('pc-respire');
  const chest = draw(breathing, { place: 'chest', happens: 'air' }, 'solved');
  expect(chest).toContain('data-organ="lungs"');
  expect(chest).toContain('data-marker="chest"');
  expect(chest).toContain('data-shows="breathing"');
  expect(chest).not.toContain('data-shows="respiration"');
  expect(
    draw(breathing, { place: 'chest', happens: 'air' }, 'none'),
  ).not.toContain('data-shows=');
  expect(
    draw(breathing, { place: 'abdomen', happens: 'air' }, 'try-again'),
  ).not.toContain('data-shows=');
  const muscle = draw(
    respiration,
    { place: 'muscle', happens: 'oxygen' },
    'solved',
  );
  expect(muscle).toContain('data-shows="respiration"');
  expect(muscle).not.toContain('data-shows="breathing"');
});
