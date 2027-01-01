import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { loadGame } from '@studytomy/game-player/load';
import { everySetup } from '../../tests/game-settings';
import { games } from './index';
import {
  allLevels,
  currentLevel,
  reduce,
  newSession,
  sessionXp,
  type Session,
} from './engine';
import { finishGame, emptySave } from './save';
import { successLine } from './ending';
import {
  route,
  sidewaysCity as city,
} from '@studytomy/game-engine/sideways-city';
import { validSetup, type Setup } from './types';

const domains = {
  'sideways-city': [6496, 14],
  'coupling-yard': [528, 14],
  'glass-detective': [3696, 14],
  'noon-gate': [384, 14],
  'invisible-seats': [2304, 25],
  'enthalpy-hotel': [5950, 14],
  'carbon-tailor': [716, 22],
  'colour-of-ash': [15792, 14],
  'midnight-leaf': [1684, 14],
  'room-in-words': [4416, 14],
};
test('Grade 12 · 41,966 scored settings, 159 successes, plus ten unscored workbenches', async () => {
  let total = 0,
    passes = 0;
  for (const id of Object.keys(domains) as (keyof typeof domains)[]) {
    const { game, model } = await loadGame(id);
    assert.equal(game, games[id]);
    assert.ok(model && game.design && game.compareEndings);
    assert.ok(game.compareEndings.predictionInvite, id);
    assert.equal(game.levels.length, 8);
    assert.equal(game.reviews.length, 3);
    let count = 0,
      right = 0;
    for (const level of allLevels(game)) {
      const settings = everySetup(game, level);
      const accepted = settings.filter(
        (setup) => game.evaluate(level, setup).ok,
      );
      count += settings.length;
      right += accepted.length;
      assert.ok(accepted.length / settings.length <= 0.13, level.id);
      if (level.stage === 7) {
        const comparison = game.compareEndings;
        for (const first of accepted) {
          const second = accepted.find(
            (other) =>
              comparison.isDifferent(first, other) &&
              comparison.lockedKeys?.some(
                (key) => other[key] !== first[key],
              ) !== true,
          );
          assert.ok(second, level.id);
          assert.notEqual(
            comparison.describeEnding?.(level, first),
            comparison.describeEnding?.(level, second),
            level.id,
          );
        }
      }
    }
    assert.deepEqual([count, right], domains[id], id);
    total += count;
    passes += right;
    const d = game.design;
    // Design tasks also use stage 7 but have their own results and controls.
    assert.equal(successLine(game, d, d.solution), d.success, d.id);
    assert.equal(game.evaluate(d, d.start).ok, false, d.id);
    assert.equal(game.evaluate(d, d.solution).ok, true, d.id);
    assert.ok(validSetup(game.controls(d, d.start), d.solution), d.id);
    for (const level of [...allLevels(game), d]) {
      for (const setup of [level.start, level.solution]) {
        const { solids, lamps } = model({
          level,
          setup,
          outcome: setup === level.start ? 'try-again' : 'solved',
        });
        assert.ok(solids.length > 0 && solids.length <= 260, level.id);
        assert.ok((lamps?.length ?? 0) <= 4);
        for (const solid of solids) {
          assert.match(solid.color, /^#[0-9a-f]{6}$/i, level.id);
          assert.ok(
            solid.at.every(Number.isFinite) &&
              solid.size.every((n) => Number.isFinite(n) && n > 0),
            level.id,
          );
        }
      }
    }
  }
  assert.deepEqual([total, passes], [41966, 159]);
});

test('The Sideways City · modulus, signed drift, closure, folded map and translated stops', () => {
  const [, , west, still, closed, half, , end] = city.levels;
  assert.deepEqual(city.evaluate(west, west.start), {
    ok: false,
    misconception: 'x',
  });
  assert.deepEqual(route(still, still.solution).end, [2, 2]);
  assert.deepEqual(city.evaluate(closed, closed.start), {
    ok: false,
    misconception: 'closed',
  });
  assert.deepEqual(route(half, half.solution).goal, [3, -5]);
  const r3 = city.reviews[2];
  assert.deepEqual(route(r3, r3.solution).corner, [-3, -2]);
  const paths = everySetup(city, end)
    .filter((s) => city.evaluate(end, s).ok)
    .map((s) => route(end, s));
  assert.deepEqual(
    paths.map((p) => p.corner),
    [
      [4, 2],
      [-2, 4],
    ],
  );
  assert.deepEqual(
    paths.map((p) => p.end),
    [
      [2, 6],
      [2, 6],
    ],
  );
  const design = city.design!;
  assert.equal(
    city.evaluate(design, { a: -2, b: 2, ux: -4, uy: -2, vx: -2, vy: 4 }).ok,
    true,
  );
});

function setUp(session: Session, setup: Setup) {
  for (const [key, value] of Object.entries(setup))
    session = reduce(city, session, { type: 'set', key, value });
  return session;
}
test('Bad settings, repeated proposals and inspecting the last result grant no evidence', () => {
  let session = reduce(city, newSession, { type: 'start' });
  for (const invalid of [
    { x: 8 },
    { x: 0.5 },
    { x: NaN },
    { y: '4' },
    { cable: '41.5' },
    { unknown: 1 },
  ] as Setup[])
    assert.equal(setUp(session, invalid), session);
  session = reduce(city, session, { type: 'test' });
  const repeated = reduce(city, setUp(session, { x: 3 }), {
    type: 'set',
    key: 'x',
    value: 1,
  });
  session = reduce(city, repeated, { type: 'test' });
  assert.equal(session.outcome, 'unchanged');
  assert.equal(session.runs, 1);
  assert.equal(session.unsuccessful, 1);
  assert.deepEqual(session.observation, city.levels[0].start);
  session = reduce(city, setUp(session, city.levels[0].solution), {
    type: 'test',
  });
  assert.equal(sessionXp(session), 25);
  assert.equal(setUp(session, { y: 0 }), session);
});
test('L3 and L6 share one review. A supported finale appends a review. No bonus with Growing evidence.', () => {
  let run = reduce(city, newSession, { type: 'start' });
  while (run.phase === 'play') {
    const level = currentLevel(city, run)!;
    if ([city.levels[2], city.levels[5], city.levels[7]].includes(level))
      run = reduce(city, run, { type: 'hint' });
    run = reduce(city, setUp(run, level.solution), { type: 'test' });
    assert.equal(run.outcome, 'solved');
    run = reduce(city, run, { type: 'next' });
  }
  assert.equal(run.queue.length, 10);
  assert.equal(run.queue.at(-1), city.reviews[2].id);
  assert.equal(run.queue.filter((id) => id === city.reviews[0].id).length, 1);
  assert.equal(sessionXp(run), 270);
  assert.equal(reduce(city, run, { type: 'bonus' }), run);
  const saved = finishGame(city, emptySave, run);
  assert.deepEqual(saved.revise, ['offset']);
  const next = reduce(city, run, { type: 'start', revise: saved.revise });
  assert.ok(next.queue.includes(city.reviews[0].id));
  assert.equal(sessionXp(next), 0);
});
