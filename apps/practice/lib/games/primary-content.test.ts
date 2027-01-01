import { expect, test } from 'bun:test';
import { everySetup } from '../../tests/game-settings';
import { games } from '.';
import { allLevels } from './engine';
import type { GameId } from './ids';
import type { Setup } from './types';
import { shortHandAngle } from '@studytomy/game-engine/workshop-measures';

/** Judges a setup, with any control left out taken from the solution. */
function judge(id: GameId, levelId: string, change: Setup) {
  const game = games[id];
  const level = allLevels(game).find((one) => one.id === levelId)!;
  const verdict = game.evaluate(level, { ...level.solution, ...change });
  return verdict.ok ? 'ok' : verdict.misconception;
}
const accepted = (id: GameId, levelId: string) => {
  const game = games[id];
  const level = allLevels(game).find((one) => one.id === levelId)!;
  return everySetup(game, level).filter((s) => game.evaluate(level, s).ok);
};
const text = (id: GameId, levelId: string) =>
  JSON.stringify(allLevels(games[id]).find((one) => one.id === levelId));

test('a free build accepts every way to make the number', () => {
  expect(
    judge('tens-harbour', 'th-partition-review', { tens: 5, ones: 12 }),
  ).toBe('ok');
  expect(
    judge('tens-harbour', 'th-partition-review', { tens: 2, ones: 6 }),
  ).toBe('digit-swap');
  for (const setup of accepted('tens-harbour', 'th-partition-review'))
    expect(Number(setup.tens) * 10 + Number(setup.ones)).toBe(62);
  expect(
    judge('hundreds-observatory', 'hundreds-observatory-r1', {
      hundreds: 3,
      tens: 7,
      ones: 14,
    }),
  ).toBe('ok');
  expect(
    judge('hundreds-observatory', 'hundreds-observatory-r1', {
      hundreds: 4,
      tens: 8,
      ones: 3,
    }),
  ).toBe('digit-swap');
});

test('“swapped” is only said when rows and columns are swapped', () => {
  const game = games['array-orchard'];
  for (const level of allLevels(game))
    for (const setup of everySetup(game, level)) {
      const verdict = game.evaluate(level, setup);
      if (verdict.ok || verdict.misconception !== 'rows-columns') continue;
      expect([setup.rows, setup.perRow]).toEqual([
        level.goal.perRow,
        level.goal.rows,
      ]);
    }
});

test('each wrong division statement gets its own explanation', () => {
  const say = (levelId: string, statement: string) =>
    judge('picnic-sharing', levelId, { statement });
  expect(say('ps-choose-divide', '24 − 4 = 20')).toBe('wrong-operation');
  expect(say('ps-choose-divide', '24 × 4 = 96')).toBe('wrong-operation');
  expect(say('ps-choose-divide', '4 ÷ 24 = 6')).toBe('statement-order');
  const game = games['picnic-sharing'];
  const fact = allLevels(game).filter((level) =>
    String(level.goal.options).includes('15 ÷ 3 = 5'),
  );
  expect(fact).toHaveLength(1);
  expect(say(fact[0].id, '15 ÷ 3 = 5')).toBe('different-question');
  expect(say(fact[0].id, '15 + 5 = 20')).toBe('added-instead');
});

test('the workshop clock draws its short hand where a real clock does', () => {
  expect(shortHandAngle(3, 0)).toBe(90);
  expect(shortHandAngle(12, 0)).toBe(0);
  // Half past three: halfway between 3 and 4.
  expect(shortHandAngle(3, 30)).toBe(105);
  expect(shortHandAngle(3, 15)).toBe(97.5);
  // Quarter to five and quarter to twelve: not there yet.
  expect(shortHandAngle(5, 45)).toBe(142.5);
  expect(shortHandAngle(12, 45)).toBe(352.5);
  const game = games['workshop-measures'];
  const level = allLevels(game).find(
    (one) => one.goal.ask === 'quarter to five',
  )!;
  expect(game.describe(level, level.solution)).toContain('between 4 and 5');
});

test('a jug label is about litres, because 3 litres of water does weigh 3 kg', () => {
  expect(judge('workshop-measures', 'y2me-bonus', { label: '3 metres' })).toBe(
    'jug-unit',
  );
  expect(judge('workshop-measures', 'y2me-bonus', { label: '30 litres' })).toBe(
    'jug-amount',
  );
  expect(text('workshop-measures', 'y2me-bonus')).not.toMatch(/kilogram|kg/);
});

test('a block chart talks about blocks', () => {
  const game = games['birdwatch-chart'];
  for (const level of allLevels(game)) {
    const labels = JSON.stringify(game.controls(level, level.start));
    if (level.goal.kind === 'blocks') expect(labels).not.toContain('picture');
    if (level.goal.kind === 'pictogram') expect(labels).not.toContain('block');
  }
});

test('food levels follow the advice for a day and for a meal', () => {
  // At least five portions across a day; butter is not one of the oils and spreads.
  for (const setup of accepted('rainbow-lunchbox', 'rl-whole-day'))
    expect(setup.veg).toBeGreaterThanOrEqual(5);
  expect(judge('rainbow-lunchbox', 'rl-filling-bottle', { veg: 5 })).toBe(
    'save-for-later',
  );
  expect(JSON.stringify(games['rainbow-lunchbox'])).not.toMatch(/butter/i);
});

test('an indoor activity never accepts playing outside', () => {
  for (const setup of accepted('healthy-habits', 'hh-move-review'))
    expect(setup.activity).toBe('dance');
});

test('only nest birds are said to be fed by their parents in the nest', () => {
  const level = text('growing-up-hollow', 'gu-needs-review');
  expect(level).toContain('robin');
  expect(level).not.toMatch(/\bhen\b/);
});

test('a true property from another test is not called wrong', () => {
  const say = (word: string) =>
    judge('texture-trail', 'tt-shiny-rough-smooth', { a: word });
  expect(say('hard')).toBe('other-test');
  expect(say('dull')).toBe('property-word');
  expect(say('shiny')).toBe('ok');
  for (const level of allLevels(games['texture-trail'])) {
    if (level.mode !== 'describe') continue;
    // Every object names its test, and the answer comes from that test.
    for (const control of games['texture-trail'].controls(level, level.start)) {
      expect(control.label).toMatch(/: (press|pull|bend|stroke|shine)/);
      expect(
        judge('texture-trail', level.id, {
          [control.key]: level.solution[control.key],
        }),
      ).toBe('ok');
    }
  }
  expect(judge('texture-trail', 'tt-metal-key', { source: 'rocks' })).toBe(
    'changed-by-people',
  );
});

test('a metal window fails because it blocks light, and a metal frame because it is heavy', () => {
  expect(judge('raincoat-workshop', 'rw-window', { material: 'metal' })).toBe(
    'blocks-light',
  );
  const game = games['raincoat-workshop'];
  for (const level of allLevels(game)) {
    if (level.mode !== 'purpose') continue;
    if (!String(level.goal.mats).split(',').includes('metal')) continue;
    if (
      level.solution.property === 'strong' &&
      level.solution.material !== 'metal'
    )
      expect(judge('raincoat-workshop', level.id, { material: 'metal' })).toBe(
        'too-heavy',
      );
  }
});

test('hedgerow choices never reject a place where the living thing does live', () => {
  const places = (levelId: string) =>
    String(
      allLevels(games['hedgerow-homes']).find((one) => one.id === levelId)!.goal
        .habitats,
    ).split(',');
  expect(places('hh-bluebells')).not.toContain('hedgerow');
  expect(places('hh-home-review')).not.toContain('woodland');
  expect(text('hedgerow-homes', 'hh-home-review')).not.toMatch(
    /feed the young/,
  );
});

test('leaving the minutes at 12 for quarter past twelve is not “hands swapped”', () => {
  expect(
    judge('festival-grounds', 'festival-grounds-midday', { minute: '0' }),
  ).toBe('clock-minute');
  expect(
    judge('festival-grounds', 'festival-grounds-gates', { minute: '15' }),
  ).toBe('hands-swapped');
});
