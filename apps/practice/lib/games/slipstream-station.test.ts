import { expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { allLevels } from './engine';
import { everySetup } from '../../tests/game-settings';
import {
  slipstreamStation as game,
  weight,
  net,
  motion,
  relation,
  observation,
} from '@studytomy/game-engine/slipstream-station';
import { Scene } from '@studytomy/game-player/scenes/slipstream-station.tsx';
import { model } from '@studytomy/game-player/scenes/models/slipstream-station.ts';
import type { Setup, Level } from './types';

const cases = [...allLevels(game), game.design!];
// Independent tabulated outcomes, not game.solution and not implementation formula.
const drag: Record<string, number[]> = {
  'air-low': [3, 1, 1],
  'air-medium': [12, 4, 4],
  'air-high': [27, 9, 9],
  'water-low': [12, 4, 4],
  'water-medium': [48, 16, 16],
  'water-high': [108, 36, 36],
};
const contact: Record<string, number[]> = {
  low: [2, 4, 1],
  normal: [4, 8, 2],
  high: [6, 12, 3],
};
function ordering(l: Level, s: Setup) {
  const order = (x: number, y: number) =>
    x < y ? 'less' : x > y ? 'more' : 'same';
  if (l.mode === 'contact')
    return order(
      contact[String(s.pressure)]![
        ['smooth', 'rough', 'oil'].indexOf(String(s.surface))
      ]!,
      contact.normal![
        ['smooth', 'rough', 'oil'].indexOf(String(l.goal.surface))
      ]!,
    );
  if (l.mode === 'grip')
    return order(
      s.ground === 'dry'
        ? 3
        : ['plain', 'worn', 'grooved'].indexOf(String(s.sole)) + 1,
      1,
    );
  const lookup = (medium: string, speed: string, shape: string) =>
    drag[medium + '-' + speed]![
      ['blunt', 'capsule', 'tapered'].indexOf(shape)
    ]!;
  return order(
    lookup(String(s.medium), String(s.speed), String(s.shape)),
    lookup(String(l.goal.medium), String(l.goal.speed), String(l.goal.shape)),
  );
}
function accepted(l: Level, s: Setup) {
  if (l.mode === 'weight')
    return s.payload === 3 && s.arrow === 'down' && s.unit === 'N';
  if (l.mode === 'vector') {
    const target: Record<string, readonly [number, string]> = {
      'ss-balance': [0, 'steady'],
      'ss-slow': [-2, 'slower'],
      'ss-force-review': [2, 'faster'],
    };
    const [n, pred] = target[l.id]!;
    return (
      Number(s.left) > 0 &&
      Number(s.right) > 0 &&
      Number(s.right) === Number(s.left) + n &&
      s.predict === pred
    );
  }
  if (l.mode === 'contact')
    return (
      s.pressure === 'normal' &&
      (l.id === 'ss-brake'
        ? s.surface === 'rough' && s.predict === 'more'
        : s.surface === 'oil' && s.predict === 'less')
    );
  if (l.mode === 'grip')
    return s.ground === 'wet' && s.sole === 'grooved' && s.predict === 'more';
  if (l.id === 'ss-medium-bonus')
    return (
      s.shape === 'blunt' &&
      s.medium === 'water' &&
      s.speed === 'medium' &&
      s.predict === 'more'
    );
  return (
    s.shape !== 'blunt' &&
    s.medium === l.goal.medium &&
    s.speed === 'medium' &&
    s.predict === 'less'
  );
}
test('Every reachable setup agrees with an independent force and qualitative comparison table', () => {
  let count = 0,
    wins = 0;
  for (const l of cases) {
    for (const s of everySetup(game, l)) {
      count++;
      const ok = accepted(l, s);
      if (ok) wins++;
      expect(game.evaluate(l, s).ok).toBe(ok);
      const untested = game.describe(l, s, false),
        tested = game.describe(l, s, true);
      expect(untested).not.toContain('Observation:');
      expect(tested).toContain(observation(l, s));
      if (l.mode === 'weight')
        expect(weight(s)).toBe([2, 4, 6][Number(s.payload) - 1]!);
      else if (l.mode === 'vector') {
        expect(net(s) + Number(s.left)).toBe(Number(s.right));
        expect(motion(s)).toBe(
          Number(s.left) === Number(s.right)
            ? 'steady'
            : Number(s.left) > Number(s.right)
              ? 'slower'
              : 'faster',
        );
      } else expect(relation(l, s)).toBe(ordering(l, s));
    }
    expect(game.evaluate(l, l.start).ok).toBe(false);
    expect(game.evaluate(l, l.solution).ok).toBe(true);
  }
  expect(count).toBe(27 + 3 * 48 + 2 * 27 + 2 * 18 + 5 * 54);
  expect(wins).toBe(1 + 7 + 2 + 2 + 9);
});
test('Trial physics are separate from proposals and malformed inputs; the equal alternatives remain valid', () => {
  const finish = game.levels.at(-1)!;
  expect(
    game.evaluate(finish, { ...finish.solution, shape: 'tapered' }).ok,
  ).toBe(true);
  expect(
    game.compareEndings!.isDifferent(finish.solution, {
      ...finish.solution,
      shape: 'tapered',
    }),
  ).toBe(true);
  const invalid: readonly Setup[] = [
    { speed: 'impossible' },
    { medium: 'oil' },
    { shape: 'bad' },
    { predict: 'nan' },
    { extra: 42 },
  ];
  for (const malformed of invalid) {
    expect(game.evaluate(finish, { ...finish.solution, ...malformed }).ok).toBe(
      false,
    );
  }
  const balanced = game.levels[1]!,
    slow = game.levels[2]!;
  expect(observation(balanced, balanced.solution)).toContain(
    'continues at the same velocity',
  );
  expect(observation(slow, slow.solution)).toContain('slows first');
  expect(
    game.evaluate(balanced, { left: 0, right: 0, predict: 'steady' }).ok,
  ).toBe(false);
  expect(
    game.evaluate(game.levels[0]!, { payload: 3, arrow: 'up', unit: 'N' }).ok,
  ).toBe(false);
  expect(
    observation(game.levels[0]!, { payload: 3, arrow: 'up', unit: 'N' }),
  ).toContain('towards Earth');
});
test('Both renderers remain bounded, and the visible trial result agrees with the accessible description', () => {
  for (const l of cases) {
    const targets = [l.start, l.solution];
    for (const s of targets) {
      const render = (outcome: 'none' | 'solved') =>
        renderToStaticMarkup(
          createElement(
            'svg',
            null,
            createElement(Scene, {
              level: l,
              setup: s,
              outcome,
              onSet: () => {},
              misconception: null,
            }),
          ),
        );
      const pre = render('none'),
        after = render('solved');
      expect(pre).toContain('data-trial-result="hidden"');
      expect(after).toContain('data-trial-result="shown"');
      expect(pre).not.toContain(observation(l, s));
      expect(after).toContain(observation(l, s));
      for (const outcome of ['none', 'solved'] as const) {
        const m = model({ level: l, setup: s, outcome });
        expect(m.solids.length).toBeLessThan(160);
        expect(
          m.solids.every((p) =>
            p.size.every((x) => Number.isFinite(x) && x > 0),
          ),
        ).toBe(true);
      }
    }
  }
});

test('Flow direction markers cannot imply measured drag magnitude; optional bodies share their circular frontal diameter', () => {
  const l = game.levels.at(-1)!;
  const s = l.solution;
  const markup = renderToStaticMarkup(
    createElement(
      'svg',
      null,
      createElement(Scene, {
        level: l,
        setup: s,
        outcome: 'solved',
        onSet: () => {},
        misconception: null,
      }),
    ),
  );
  expect(markup.match(/data-magnitude="not-to-scale"/g)?.length).toBe(2);
  expect(markup.match(/Drag direction/g)?.length).toBe(2);
  for (const shape of ['blunt', 'capsule', 'tapered'] as const) {
    const m = model({ level: l, setup: { ...s, shape }, outcome: 'solved' });
    // Every body solid, in the reference and the test tunnel alike.
    const bodies = m.solids.filter((solid) => solid.id?.startsWith('body-'));
    expect(bodies.length).toBe(shape === 'tapered' ? 3 : 2);
    for (const body of bodies) {
      expect(body.size[0]).toBe(0.65);
      expect(body.size[2]).toBe(0.65);
      expect(body.turn).toEqual([0, 0, 90]);
    }
  }
});
