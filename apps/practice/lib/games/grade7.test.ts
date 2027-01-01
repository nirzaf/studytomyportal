import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from './index';
import {
  allLevels,
  currentLevel,
  newSession,
  reduce,
  sessionXp,
  type Action,
  type Session,
} from './engine';
import { emptySave, finishGame } from './save';
import type { GameDefinition, Level, Setup } from './types';

/*
 * Checks taken from the quality requirements of the Grade 7 game scripts:
 * how many settings each game can reach, how many pass, and the named
 * setups that must be rejected.
 */

function everySetup(game: GameDefinition, level: Level): Setup[] {
  let setups: Setup[] = [level.start];
  for (const control of game.controls(level, level.start)) {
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

const audit = {
  'kites-of-wind-point': { settings: 25_900, accepted: 12 },
  'ribbon-loom': { settings: 126_920, accepted: 12 },
  'shadow-archive': { settings: 616, accepted: 12 },
  'lotus-bend': { settings: 384, accepted: 19 },
  'glowstep-crew': { settings: 3_096, accepted: 13 },
} as const;

for (const [id, expected] of Object.entries(audit)) {
  const game = games[id as keyof typeof audit];
  test(`${id}: reaches the scripted number of settings and accepts the scripted few`, () => {
    let settings = 0;
    let accepted = 0;
    for (const level of allLevels(game)) {
      const setups = everySetup(game, level);
      settings += setups.length;
      accepted += setups.filter(
        (setup) => game.evaluate(level, setup).ok,
      ).length;
    }
    assert.deepEqual({ settings, accepted }, expected);
  });
  test(`${id}: uses the scripted level ids and stages`, () => {
    assert.deepEqual(
      allLevels(game).map((level) => level.id),
      [
        ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `${id}-l${n}`),
        `${id}-r1`,
        `${id}-r2`,
        `${id}-r3`,
        `${id}-bonus`,
      ],
    );
    assert.deepEqual(
      game.levels.map((level) => level.stage),
      [2, 3, 4, 4, 5, 5, 6, 7],
    );
    assert.deepEqual(
      game.reviews.map((level) => level.stage),
      [4, 4, 4],
    );
    assert.equal(game.bonus.stage, 8);
  });
}

const level = (game: GameDefinition, short: string) =>
  allLevels(game).find((item) => item.id.endsWith(`-${short}`)) as Level;
const judged = (id: keyof typeof games, short: string, setup: Setup) => {
  const game = games[id];
  const item = level(game, short);
  return game.evaluate(item, { ...item.start, ...setup });
};

test('Kites: rejects extra guides on Drift, keeps B on its pin and rejects a sail built round column 4', () => {
  assert.equal(
    judged('kites-of-wind-point', 'l6', {
      sunV: 'lay',
      sunH: 'lay',
      sunD: 'lay',
      sunU: 'lay',
      driftV: 'lift',
      driftH: 'lift',
      driftD: 'lay',
      driftU: 'lift',
    }).ok,
    false,
  );
  assert.equal(
    judged('kites-of-wind-point', 'l7', { aCol: 2, aRow: 5, bCol: 7, bRow: 3 })
      .ok,
    true,
  );
  assert.equal(
    judged('kites-of-wind-point', 'l8', { crease: '4', e1: 6, e2: 4, e3: 5 })
      .ok,
    false,
  );
});

test('Ribbon Loom: rejects an unreduced card, the starting orders and a frame without the sky', () => {
  assert.equal(
    judged('ribbon-loom', 'l3', { tA: 8, tB: 10, scale: 1 }).ok,
    false,
  );
  assert.equal(judged('ribbon-loom', 'l4', {}).ok, false);
  assert.equal(judged('ribbon-loom', 'l7', {}).ok, false);
  assert.deepEqual(judged('ribbon-loom', 'l8', { cA: 12, cB: 20, frame: 32 }), {
    ok: false,
    misconception: 'loom-l8-frame',
  });
});

test('Shadow Archive: rejects a caption true only at 09:34 and an accurate curtain exchange', () => {
  assert.deepEqual(
    judged('shadow-archive', 'l7', {
      s1Helper: 'was',
      s1Not: 'keep',
      s2Helper: 'were',
      s2Not: 'keep',
    }),
    {
      ok: false,
      misconception: 'archive-l7-minute',
    },
  );
  assert.deepEqual(
    judged('shadow-archive', 'l8', {
      action: 'curtain',
      helper: 'was',
      order: 'before',
      form: 'ing',
      answer: 'no',
      ending: 'wasn’t',
    }),
    { ok: false, misconception: 'archive-l8-curtain' },
  );
  assert.deepEqual(
    judged('shadow-archive', 'l8', {
      action: 'handle',
      helper: 'was',
      order: 'before',
      form: 'ing',
      answer: 'yes',
      ending: 'wasn’t',
    }),
    { ok: false, misconception: 'archive-reply' },
  );
});

test('Field Guide: a right name with a wrong branch fails, and both opening-day keys work', () => {
  assert.equal(
    judged('lotus-bend', 'l2', { first: 'yes', second: 'yes', name: 'bat' }).ok,
    false,
  );
  assert.equal(
    judged('lotus-bend', 'l8', { entrance: 'W', yes: 'D', no: 'D' }).ok,
    true,
  );
  assert.equal(
    judged('lotus-bend', 'l8', { entrance: 'D', yes: 'W', no: 'W' }).ok,
    true,
  );
});

test('Glowstep: a zero beam takes no direction, and a 13 m route must pass the gate', () => {
  assert.equal(
    judged('glowstep-crew', 'l7', { trail: 14, length: 0, bearing: 'north' })
      .ok,
    false,
  );
  assert.equal(
    judged('glowstep-crew', 'l8', { first: 'west', out: 5, back: 8 }).ok,
    false,
  );
  assert.equal(
    judged('glowstep-crew', 'bonus', { first: 'west', out: 4, back: 6 }).ok,
    true,
  );
});

test('a bonus return refreshes the save without counting a second finish', () => {
  const game = games['glowstep-crew'];
  const play = (session: Session, ...actions: Action[]) =>
    actions.reduce((state, action) => reduce(game, state, action), session);
  const solve = (session: Session) => {
    const item = currentLevel(game, session) as Level;
    return play(
      session,
      ...Object.entries(item.solution).map(([key, value]): Action => ({
        type: 'set',
        key,
        value,
      })),
      { type: 'test' },
      { type: 'next' },
    );
  };
  let session = reduce(game, newSession, { type: 'start' });
  while (session.phase === 'play') session = solve(session);
  const first = finishGame(game, emptySave, session);
  assert.equal(first.finishes, 1);
  assert.equal(first.bestXp, 240);
  session = solve(reduce(game, session, { type: 'bonus' }));
  const after = finishGame(game, first, session, { countFinish: false });
  assert.equal(after.finishes, 1);
  assert.equal(after.bestXp, sessionXp(session));
  assert.equal(after.bestXp, 270);
});
