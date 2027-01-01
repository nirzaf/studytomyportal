import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { model } from '@studytomy/game-player/scenes/walking-grove.tsx';
import {
  allLevels,
  currentLevel,
  levelById,
  newSession,
  reduce,
  sessionXp,
  type Action,
  type Session,
} from './engine';
import { emptySave, finishGame } from './save';
import type { Level, Setup } from './types';
import {
  FULL_CREW,
  garden,
  gathered,
  groveData,
  placesFor,
  sheltered,
  walkingGrove as game,
} from '@studytomy/game-engine/walking-grove';

/*
 * Checks taken from the quality requirements of the Grade 9 script
 * “The Walking Grove”: how many settings the game can reach, how many pass,
 * and the named setups and routes that must be handled.
 */

function everySetup(level: Level): Setup[] {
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

const level = (suffix: string) => levelById(game, `walking-grove-${suffix}`);
const verdict = (suffix: string, change: Setup) => {
  const l = level(suffix);
  return game.evaluate(l, { ...l.start, ...change });
};
const misconception = (suffix: string, change: Setup) => {
  const result = verdict(suffix, change);
  return result.ok ? 'ok' : result.misconception;
};
const raised = {
  frillOnly: 'raised',
  both: 'raised',
  spotsOnly: 'raised',
  neither: 'raised',
};

test('walking-grove: 1,480 settings across 12 scenes, 18 accepted, in the scripted per-scene counts', () => {
  let settings = 0;
  let accepted = 0;
  const perLevel: number[] = [];
  for (const l of allLevels(game)) {
    const setups = everySetup(l);
    settings += setups.length;
    const right = setups.filter((setup) => game.evaluate(l, setup).ok).length;
    accepted += right;
    perLevel.push(right);
    assert.ok(right / setups.length <= 2 / 64, `${l.id} share`);
  }
  assert.deepEqual({ settings, accepted }, { settings: 1_480, accepted: 18 });
  // L1–L8, then the three reviews and the bonus.
  assert.deepEqual(perLevel, [2, 1, 2, 1, 1, 2, 1, 2, 2, 1, 1, 2]);
  // Gather 3 × 3 × 2 × 9, Shelter 16 × 9, Steer 8 × 8.
  const sizes = allLevels(game).map((l) => everySetup(l).length);
  assert.deepEqual(
    sizes,
    [162, 144, 162, 144, 64, 162, 144, 64, 162, 144, 64, 64],
  );
});

test('walking-grove: uses the scripted level ids, stages, skills and modes', () => {
  assert.deepEqual(
    allLevels(game).map((l) => l.id),
    [
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `walking-grove-l${n}`),
      'walking-grove-r1',
      'walking-grove-r2',
      'walking-grove-r3',
      'walking-grove-bonus',
    ],
  );
  assert.deepEqual(
    game.levels.map((l) => l.stage),
    [2, 3, 4, 4, 5, 5, 6, 7],
  );
  assert.deepEqual(
    game.reviews.map((l) => l.stage),
    [4, 4, 4],
  );
  assert.equal(game.bonus.stage, 8);
  assert.deepEqual(
    game.levels.slice(2).map((l) => l.skill),
    ['gather', 'shelter', 'steer', 'gather', 'shelter', 'steer'],
  );
  assert.deepEqual(
    game.reviews.map((l) => l.skill),
    ['gather', 'shelter', 'steer'],
  );
  assert.equal(game.testLabel, 'Wake the grove');
  assert.equal(game.invitation, 'Climb aboard');
});

test('walking-grove: every start fails and every stored solution passes', () => {
  for (const l of allLevels(game)) {
    assert.equal(game.evaluate(l, l.start).ok, false, l.id);
    assert.deepEqual(game.evaluate(l, l.solution), { ok: true }, l.id);
  }
});

test('walking-grove: the scripted feedback lines fire for the scripted mistakes', () => {
  assert.equal(misconception('l1', {}), 'grove-l1-either');
  assert.equal(
    misconception('l1', { first: 'S', second: 'F', join: 'both', perches: 2 }),
    'ok',
  );
  assert.equal(misconception('l2', {}), 'grove-l2-neither');
  assert.equal(misconception('l3', {}), 'grove-l3-seven');
  assert.equal(
    misconception('l3', { first: 'C', second: 'F', perches: 5 }),
    'ok',
  );
  assert.equal(misconception('l4', {}), 'grove-l4-four');
  assert.equal(misconception('l5', {}), 'grove-l5-both-left');
  assert.equal(misconception('l6', {}), 'grove-l6-either');
  assert.equal(
    misconception('l6', { first: 'C', second: 'S', join: 'both' }),
    'ok',
  );
  assert.equal(misconception('l7', {}), 'grove-l7-neither');
  assert.equal(
    misconception('l8', { left: 'F', right: 'S' }),
    'grove-l8-sling',
  );
  assert.equal(
    misconception('l8', { left: 'F', right: 'Fp' }),
    'grove-l8-split',
  );
  // Membership comes before counting: the lowest extra flit, then the lowest missing one.
  assert.equal(
    misconception('l2', {
      ...raised,
      neither: 'lowered',
      both: 'lowered',
      cups: 4,
    }),
    'grove-extra-5',
  );
  assert.equal(misconception('r1', {}), 'grove-missing-3');
  assert.equal(
    misconception('r1', { join: 'either', perches: 5 }),
    'grove-perches-over',
  );
  assert.equal(
    misconception('r1', { join: 'either', perches: 2 }),
    'grove-perches-short',
  );
  assert.equal(misconception('r2', {}), 'grove-extra-5');
  assert.equal(misconception('r3', {}), 'grove-sling');
  assert.equal(misconception('bonus', {}), 'grove-side');
});

test('walking-grove: complements stay inside today’s crew, and no flit is ever duplicated', () => {
  const l4 = level('l4');
  const data = groveData(l4);
  // Curl has no spots but stayed at the nursery, so Neither shelters Pebble only.
  assert.deepEqual(
    sheltered(data.crew, { ...raised, neither: 'lowered' }),
    [1],
  );
  assert.equal(misconception('l4', { cups: 4 }), 'grove-l4-four');
  // A gathering never calls an absent flit: Plum is away in L3.
  assert.ok(
    !gathered(groveData(level('l3')).crew, {
      first: 'S',
      second: 'C',
      join: 'either',
    }).includes(7),
  );
  for (const l of allLevels(game)) {
    const crew = groveData(l).crew;
    if (groveData(l).mode !== 'steer') continue;
    for (const setup of everySetup(l)) {
      const at = placesFor(crew, setup);
      const all = [...at.left, ...at.right, ...at.sling, ...at.trunk].sort();
      assert.deepEqual(all, [...crew].sort(), l.id);
    }
  }
});

test('walking-grove: both finale routes pass and each names its own garden', () => {
  const l8 = level('l8');
  const night = { left: 'both', right: 'notBoth' };
  const day = { left: 'either', right: 'neither' };
  assert.deepEqual(game.evaluate(l8, night), { ok: true });
  assert.deepEqual(game.evaluate(l8, day), { ok: true });
  assert.deepEqual(placesFor(FULL_CREW, night).left, [5, 8]);
  assert.deepEqual(placesFor(FULL_CREW, day).right, [1, 4]);
  assert.equal(garden(night), 'night');
  assert.equal(garden(day), 'day');
  // Simply swapping the two calls moves the double-marked pair right.
  assert.equal(
    misconception('l8', { left: 'notBoth', right: 'both' }),
    'grove-l8-pair',
  );
  assert.equal(
    misconception('l8', { left: 'neither', right: 'either' }),
    'grove-l8-pair',
  );
  const nightLine = game.successFor?.(l8, night) ?? '';
  const dayLine = game.successFor?.(l8, day) ?? '';
  assert.match(nightLine, /night garden/);
  assert.match(dayLine, /day garden/);
  assert.notEqual(nightLine, dayLine);
  assert.ok(nightLine.startsWith(l8.success));
  // Other levels keep their own success line.
  assert.equal(
    game.successFor?.(level('l5'), level('l5').solution),
    level('l5').success,
  );
});

test('walking-grove: the canopy bridge accepts both rotations of its deck', () => {
  const bonus = game.bonus;
  assert.deepEqual(game.evaluate(bonus, { left: 'both', right: 'either' }), {
    ok: true,
  });
  assert.deepEqual(game.evaluate(bonus, { left: 'either', right: 'both' }), {
    ok: true,
  });
});

test('walking-grove: comparing endings starts from a failing copy and leaves the run untouched', () => {
  const ending = game.ending;
  assert.ok(ending);
  const l8 = level('l8');
  for (const solved of [l8.solution, { left: 'either', right: 'neither' }]) {
    const copy = ending.alternate(solved);
    assert.equal(game.evaluate(l8, copy).ok, false);
    assert.notEqual(ending.name(l8, solved), 'No garden yet');
  }
  assert.equal(ending.name(l8, l8.solution), 'Night garden');
  assert.equal(
    ending.name(l8, { left: 'either', right: 'neither' }),
    'Day garden',
  );
  // A full independent run, then a look at the other ending, which never touches the session.
  const play = (session: Session, ...actions: Action[]) =>
    actions.reduce((state, action) => reduce(game, state, action), session);
  let session = reduce(game, newSession, { type: 'start' });
  while (session.phase === 'play') {
    const current = currentLevel(game, session);
    assert.ok(current);
    session = play(
      session,
      ...Object.entries(current.solution).map(([key, value]): Action => ({
        type: 'set',
        key,
        value,
      })),
      { type: 'test' },
      { type: 'next' },
    );
  }
  assert.equal(sessionXp(session), 240);
  const before = JSON.stringify(session);
  const save = finishGame(game, emptySave, session);
  game.evaluate(l8, ending.alternate(l8.solution));
  game.evaluate(l8, { left: 'either', right: 'neither' });
  assert.equal(JSON.stringify(session), before);
  assert.deepEqual(finishGame(game, emptySave, session), save);
});

test('walking-grove: hints on both gathering challenges schedule one gathering review', () => {
  let session = reduce(game, newSession, { type: 'start' });
  const solve = (s: Session) => {
    const current = currentLevel(game, s);
    assert.ok(current);
    return Object.entries(current.solution).reduce(
      (state, [key, value]) => reduce(game, state, { type: 'set', key, value }),
      s,
    );
  };
  while (session.phase === 'play') {
    const current = currentLevel(game, session);
    if (
      current?.id === 'walking-grove-l3' ||
      current?.id === 'walking-grove-l6'
    )
      session = reduce(game, session, { type: 'hint' });
    session = reduce(game, reduce(game, solve(session), { type: 'test' }), {
      type: 'next',
    });
  }
  assert.equal(
    session.queue.filter((id) => id === 'walking-grove-r1').length,
    1,
  );
});

test('walking-grove: every 3D scene stays within its budget and uses valid solids', () => {
  for (const l of allLevels(game))
    for (const [setup, outcome] of [
      [l.start, 'none'],
      [l.start, 'try-again'],
      [l.solution, 'solved'],
    ] as const) {
      const scene = model({ level: l, setup, outcome });
      assert.ok(
        scene.solids.length <= 260,
        `${l.id}: ${scene.solids.length} solids`,
      );
      assert.ok((scene.lamps?.length ?? 0) <= 4, `${l.id}: too many lamps`);
      for (const solid of scene.solids) {
        assert.ok(
          solid.size.every((v) => Number.isFinite(v) && v > 0),
          `${l.id}: bad size`,
        );
        assert.ok(solid.at.every(Number.isFinite), `${l.id}: bad position`);
        assert.match(solid.color, /^#[0-9a-f]{6}$/i, `${l.id}: bad colour`);
      }
    }
  // Both finale gardens, including the fullest scene.
  const l8 = level('l8');
  for (const setup of [
    { left: 'either', right: 'neither' },
    { left: 'notBoth', right: 'notBoth' },
  ]) {
    const scene = model({ level: l8, setup, outcome: 'solved' });
    assert.ok(scene.solids.length <= 260);
  }
});

test('walking-grove: descriptions read the crew, the calls and the groups', () => {
  const l3 = level('l3');
  const text = game.describe(l3, l3.solution);
  assert.match(text, /Plum \(seven\)/);
  assert.match(text, /Five perches grown/);
  assert.match(
    text,
    /Fern \(two\), Curl \(four\), Pepper \(five\), Moss \(six\) and Fig \(eight\)/,
  );
  const l8 = level('l8');
  assert.match(
    game.describe(l8, l8.solution),
    /everyone except flits with both marks/,
  );
});
