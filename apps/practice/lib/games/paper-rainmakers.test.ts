import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { model } from '@studytomy/game-player/scenes/paper-rainmakers.tsx';
import {
  allLevels,
  newSession,
  reduce,
  sessionXp,
  type Session,
} from './engine';
import { games } from './index';
import {
  DAYS,
  direction,
  performance,
  week,
} from '@studytomy/game-engine/paper-rainmakers';
import type { GameDefinition, Level, Setup } from './types';

/*
 * Checks taken from the quality requirements of the Grade 9 script
 * “The Paper Rainmakers”: the size of the setting space, the accepted few,
 * the named rejections, both finale routes and the 3D budget.
 */

const ID = 'paper-rainmakers';
const game = games[ID];

function everySetup(g: GameDefinition, level: Level): Setup[] {
  let setups: Setup[] = [level.start];
  for (const control of g.controls(level, level.start)) {
    const values =
      control.kind === 'choice'
        ? control.options.map(({ value }) => value)
        : Array.from(
            { length: (control.max - control.min) / control.step + 1 },
            (_, i) => control.min + i * control.step,
          );
    setups = setups.flatMap((setup) =>
      values.map((value) => ({ ...setup, [control.key]: value })),
    );
  }
  return setups;
}

const level = (short: string) =>
  allLevels(game).find((item) => item.id === `${ID}-${short}`) as Level;
const judged = (short: string, setup: Setup) => {
  const item = level(short);
  return game.evaluate(item, { ...item.start, ...setup });
};

test('Paper Rainmakers: 304 settings across 12 scenes, 14 accepted, at most 1/12 of any scene', () => {
  let settings = 0;
  let accepted = 0;
  const bySkill: Record<string, number[]> = {};
  for (const item of allLevels(game)) {
    const setups = everySetup(game, item);
    const ok = setups.filter((setup) => game.evaluate(item, setup).ok).length;
    settings += setups.length;
    accepted += ok;
    (bySkill[item.skill] ??= []).push(setups.length);
    assert.equal(
      ok,
      item.id.endsWith('-l8') || item.id.endsWith('-bonus') ? 2 : 1,
      item.id,
    );
    assert.ok(ok / setups.length <= 1 / 12, `${item.id} ${ok}`);
    assert.equal(game.evaluate(item, item.start).ok, false, item.id);
    assert.deepEqual(game.evaluate(item, item.solution), { ok: true });
  }
  assert.deepEqual({ settings, accepted }, { settings: 304, accepted: 14 });
  assert.deepEqual(bySkill, {
    gesture: [12, 12, 12, 12],
    rhythm: [16, 16, 16, 16],
    duet: [48, 48, 48, 48],
  });
});

test('Paper Rainmakers: uses the scripted level ids and stages', () => {
  assert.deepEqual(
    allLevels(game).map((item) => item.id),
    [
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `${ID}-l${n}`),
      `${ID}-r1`,
      `${ID}-r2`,
      `${ID}-r3`,
      `${ID}-bonus`,
    ],
  );
  assert.deepEqual(
    game.levels.map((item) => item.stage),
    [2, 3, 4, 4, 5, 5, 6, 7],
  );
  assert.deepEqual(
    game.levels.map((item) => item.skill),
    [
      'gesture',
      'rhythm',
      'gesture',
      'rhythm',
      'duet',
      'gesture',
      'rhythm',
      'duet',
    ],
  );
  assert.deepEqual(
    game.reviews.map((item) => [item.stage, item.skill]),
    [
      [4, 'gesture'],
      [4, 'rhythm'],
      [4, 'duet'],
    ],
  );
  assert.equal(game.bonus.stage, 8);
  // Gesture fixes frequency, Rhythm fixes manner and Duet edits all three.
  for (const item of allLevels(game))
    assert.deepEqual(
      game.controls(item, item.start).map(({ key }) => key),
      item.skill === 'gesture'
        ? ['time', 'manner']
        : item.skill === 'rhythm'
          ? ['freq', 'time']
          : ['freq', 'time', 'manner'],
      item.id,
    );
});

test('Paper Rainmakers: frequency masks, a roll counts once, and the direction keeps the verb', () => {
  assert.deepEqual(DAYS.third, [1, 4, 7]);
  assert.deepEqual(DAYS.alternate, [1, 3, 5, 7]);
  assert.deepEqual(DAYS.weekly, [1]);
  const roll = week({ freq: 'third', time: 'noon', manner: 'roll' });
  assert.equal(roll.filter((day) => day.plays).length, 3);
  assert.equal(
    direction({ freq: 'alternate', time: 'noon', manner: 'soft' }),
    'Every other day at noon, Pip plays the drum softly.',
  );
  for (const item of allLevels(game))
    for (const setup of everySetup(game, item))
      assert.match(
        direction(performance(item, setup)),
        /^[A-Z][^,]+ at (dawn|noon|dusk|night), Pip plays the drum (softly|loudly|with a roll)\.$/,
      );
});

test('Paper Rainmakers: named rejections and feedback in frequency, time, manner order', () => {
  assert.deepEqual(judged('l1', { time: 'noon', manner: 'soft' }), {
    ok: false,
    misconception: 'rain-l1-noon',
  });
  assert.deepEqual(judged('l1', { time: 'dawn', manner: 'loud' }), {
    ok: false,
    misconception: 'rain-l1-loud',
  });
  // Time is checked before manner.
  assert.deepEqual(judged('l1', { time: 'noon', manner: 'loud' }), {
    ok: false,
    misconception: 'rain-l1-noon',
  });
  assert.deepEqual(judged('l1', { time: 'dusk', manner: 'soft' }), {
    ok: false,
    misconception: 'rain-time',
  });
  assert.deepEqual(judged('l2', { freq: 'third', time: 'night' }), {
    ok: false,
    misconception: 'rain-l2-third',
  });
  assert.deepEqual(judged('l2', { freq: 'daily', time: 'dusk' }), {
    ok: false,
    misconception: 'rain-frequency',
  });
  assert.deepEqual(judged('l3', { time: 'noon', manner: 'loud' }), {
    ok: false,
    misconception: 'rain-l3-loud',
  });
  assert.deepEqual(judged('l4', { freq: 'alternate', time: 'night' }), {
    ok: false,
    misconception: 'rain-l4-alternate',
  });
  assert.deepEqual(judged('l5', { freq: 'alternate', time: 'noon' }), {
    ok: false,
    misconception: 'rain-l5-noon',
  });
  assert.deepEqual(
    judged('l5', { freq: 'alternate', time: 'dusk', manner: 'roll' }),
    { ok: false, misconception: 'rain-l5-roll' },
  );
  assert.deepEqual(
    judged('l5', { freq: 'alternate', time: 'dusk', manner: 'soft' }),
    { ok: false, misconception: 'rain-manner' },
  );
  assert.deepEqual(judged('l6', { time: 'dawn', manner: 'soft' }), {
    ok: false,
    misconception: 'rain-l6-dawn',
  });
  assert.deepEqual(judged('l7', { freq: 'third', time: 'dawn' }), {
    ok: false,
    misconception: 'rain-l7-third',
  });
  assert.deepEqual(judged('r2', { freq: 'weekly', time: 'dawn' }), {
    ok: false,
    misconception: 'rain-r2-weekly',
  });
  assert.deepEqual(judged('r3', { freq: 'third' }), {
    ok: false,
    misconception: 'rain-r3-between',
  });
  assert.deepEqual(
    judged('bonus', { freq: 'weekly', time: 'noon', manner: 'soft' }),
    { ok: false, misconception: 'rain-bonus-same' },
  );
});

test('Paper Rainmakers: L8 accepts dawn and dusk, rejects night and noon, and names each ending', () => {
  const l8 = level('l8');
  const dawn = { freq: 'third', time: 'dawn', manner: 'roll' };
  const dusk = { freq: 'third', time: 'dusk', manner: 'roll' };
  assert.equal(game.evaluate(l8, dawn).ok, true);
  assert.equal(game.evaluate(l8, dusk).ok, true);
  assert.deepEqual(game.evaluate(l8, { ...dawn, time: 'night' }), {
    ok: false,
    misconception: 'rain-l8-night',
  });
  assert.deepEqual(game.evaluate(l8, { ...dawn, time: 'noon' }), {
    ok: false,
    misconception: 'rain-l8-noon',
  });
  assert.match(game.successFor?.(l8, dawn) ?? '', /market/);
  assert.match(game.successFor?.(l8, dusk) ?? '', /boats/);
  assert.notEqual(game.successFor?.(l8, dawn), game.successFor?.(l8, dusk));
  const ending = game.ending;
  assert.ok(ending);
  assert.deepEqual(ending.alternate(dawn), dusk);
  assert.deepEqual(ending.alternate(dusk), dawn);
  assert.equal(game.evaluate(l8, ending.alternate(dawn)).ok, true);
  assert.equal(ending.name(l8, dawn), 'Market at dawn');
  assert.equal(ending.name(l8, dusk), 'Paper boats at dusk');
  assert.match(ending.question, /dawn to dusk/);
});

test('Paper Rainmakers: success lines per outcome, the bonus has two props', () => {
  const bonus = level('bonus');
  const umbrella = { freq: 'weekly', time: 'noon', manner: 'loud' };
  const pennants = { ...umbrella, manner: 'roll' };
  assert.equal(game.evaluate(bonus, umbrella).ok, true);
  assert.equal(game.evaluate(bonus, pennants).ok, true);
  assert.equal(
    game.successFor?.(bonus, umbrella),
    'The whole street fits underneath!',
  );
  assert.equal(game.successFor?.(bonus, pennants), 'The roof has a new flag!');
  for (const item of [...game.levels.slice(0, 7), ...game.reviews])
    assert.equal(game.successFor?.(item, item.solution), item.success);
});

test('Paper Rainmakers: comparing endings never touches the scored run', () => {
  const solveAll = (session: Session) => {
    let state = session;
    while (state.phase === 'play') {
      const item = allLevels(game).find(
        (l) => l.id === state.queue[state.index],
      );
      assert.ok(item);
      for (const [key, value] of Object.entries(item.solution))
        state = reduce(game, state, { type: 'set', key, value });
      state = reduce(game, reduce(game, state, { type: 'test' }), {
        type: 'next',
      });
    }
    return state;
  };
  const done = solveAll(reduce(game, newSession, { type: 'start' }));
  const before = JSON.stringify(done);
  // The comparison works from a copy of the solved finale only.
  const l8 = level('l8');
  const copy = game.ending?.alternate(l8.solution) ?? {};
  assert.equal(game.evaluate(l8, copy).ok, true);
  game.describe(l8, copy);
  assert.equal(JSON.stringify(done), before);
  assert.equal(sessionXp(done), 240);
});

test('Paper Rainmakers: every 3D scene stays within its budget and uses valid solids', () => {
  for (const item of allLevels(game))
    for (const [setup, outcome] of [
      [item.start, 'none'],
      [item.solution, 'solved'],
      [item.start, 'try-again'],
    ] as const) {
      const scene = model({ level: item, setup, outcome });
      assert.ok(
        scene.solids.length <= 260,
        `${item.id}: ${scene.solids.length} solids`,
      );
      assert.ok((scene.lamps?.length ?? 0) <= 4, `${item.id}: too many lamps`);
      for (const solid of scene.solids) {
        assert.ok(
          solid.size.every((v) => Number.isFinite(v) && v > 0),
          `${item.id}: bad size`,
        );
        assert.ok(solid.at.every(Number.isFinite), `${item.id}: bad position`);
        assert.match(solid.color, /^#[0-9a-f]{6}$/i, `${item.id}: bad colour`);
      }
    }
  // The dusk ending of the finale draws within budget too.
  const l8 = level('l8');
  const dusk = model({
    level: l8,
    setup: { freq: 'third', time: 'dusk', manner: 'roll' },
    outcome: 'solved',
  });
  assert.ok(dusk.solids.length <= 260);
});
