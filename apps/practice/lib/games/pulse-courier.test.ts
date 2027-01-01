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

test('all reachable dispatches and recording settings have independently checked answers', () => {
  const rows = [
    ['pc-lungs', 'lungs', 'gain'],
    ['pc-return', 'heart', 'return'],
    ['pc-muscles', 'body', 'deliver'],
    ['pc-used', 'heart', 'return'],
    ['pc-route-review', 'lungs', 'gain'],
  ];
  const rates = {
    'pc-first-record': [72, 108],
    'pc-same-time': [80, 120],
    'pc-fresh-record': [68, 112],
    'pc-final': [76, 124],
    'pc-rate-review': [64, 96],
    'pc-bonus': [84, 132],
    'pc-design': [88, 116],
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
    expect(accepted).toBe(level.mode === 'route' ? 1 : 2);
  }
  expect(checked).toBe(213);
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
