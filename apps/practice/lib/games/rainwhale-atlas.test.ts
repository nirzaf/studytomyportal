import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { model } from '@studytomy/game-player/scenes/rainwhale-atlas.tsx';
import { allLevels } from './engine';
import { rainwhaleAtlas as game } from '@studytomy/game-engine/rainwhale-atlas';
import type { Level, Setup } from './types';

/*
 * Checks taken from the quality requirements of The Rainwhale Atlas script:
 * how many settings each sheet can reach, how many pass, the named
 * rejections and both routes through the finale.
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

const level = (short: string) =>
  allLevels(game).find((item) => item.id === `rainwhale-atlas-${short}`)!;
const judged = (short: string, setup: Setup) => {
  const item = level(short);
  return game.evaluate(item, { ...item.start, ...setup });
};

test('reaches 17,604 settings and accepts the scripted 26', () => {
  const counts: Record<string, [number, number]> = {};
  let settings = 0;
  let accepted = 0;
  for (const item of allLevels(game)) {
    const setups = everySetup(item);
    const right = setups.filter((setup) => game.evaluate(item, setup).ok);
    counts[item.id.replace('rainwhale-atlas-', '')] = [
      setups.length,
      right.length,
    ];
    settings += setups.length;
    accepted += right.length;
    assert.ok(right.length / setups.length <= 1 / 45, item.id);
  }
  assert.deepEqual({ settings, accepted }, { settings: 17_604, accepted: 26 });
  const sweep = 4 * 5 * 11 * 11;
  const fold = 5 * 9;
  const locate = 4 * 4 * 11 * 11;
  assert.deepEqual(counts, {
    l1: [sweep, 4],
    l2: [fold, 1],
    l3: [sweep, 2],
    l4: [fold, 1],
    l5: [locate, 2],
    l6: [sweep, 2],
    l7: [fold, 1],
    l8: [locate, 4],
    r1: [sweep, 2],
    r2: [fold, 1],
    r3: [locate, 2],
    bonus: [locate, 4],
  });
});

test('uses the scripted level ids, stages and skills', () => {
  assert.deepEqual(
    allLevels(game).map((item) => item.id),
    [
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `rainwhale-atlas-l${n}`),
      'rainwhale-atlas-r1',
      'rainwhale-atlas-r2',
      'rainwhale-atlas-r3',
      'rainwhale-atlas-bonus',
    ],
  );
  assert.deepEqual(
    game.levels.map((item) => item.stage),
    [2, 3, 4, 4, 5, 5, 6, 7],
  );
  assert.deepEqual(
    game.levels.slice(2).map((item) => item.skill),
    ['sweep', 'fold', 'locate', 'sweep', 'fold', 'locate'],
  );
  assert.deepEqual(
    game.reviews.map((item) => [item.stage, item.skill]),
    [
      [4, 'sweep'],
      [4, 'fold'],
      [4, 'locate'],
    ],
  );
  assert.equal(game.bonus.stage, 8);
  for (const item of allLevels(game))
    assert.equal(game.evaluate(item, item.start).ok, false, item.id);
});

test('accepts the listed alternatives and both orders of the sheets', () => {
  for (const [x, y] of [
    [3, 5],
    [7, 5],
    [5, 3],
    [5, 7],
  ])
    assert.ok(judged('l1', { hook: 'bell', reach: 2, x, y }).ok);
  assert.ok(judged('l3', { hook: 'brook', reach: 2, x: 8, y: 7 }).ok);
  assert.ok(judged('l6', { hook: 'bell', reach: 5, x: 2, y: 9 }).ok);
  assert.ok(judged('r1', { hook: 'canal', reach: 4, x: 9, y: 7 }).ok);
  assert.ok(judged('l5', { one: 'twins', two: 'ring', x: 5, y: 8 }).ok);
  assert.ok(judged('r3', { one: 'seam', two: 'banks', x: 5, y: 3 }).ok);
  for (const [one, two] of [
    ['halo', 'shore'],
    ['shore', 'halo'],
  ])
    for (const x of [1, 9]) assert.ok(judged('l8', { one, two, x, y: 8 }).ok);
  for (const [one, two] of [
    ['cross', 'reach'],
    ['reach', 'cross'],
  ])
    for (const y of [2, 8])
      assert.ok(judged('bonus', { one, two, x: 8, y }).ok);
});

test('gives the scripted feedback for each named mistake', () => {
  const expect = (short: string, setup: Setup, misconception: string) =>
    assert.deepEqual(judged(short, setup), { ok: false, misconception });
  expect('l1', {}, 'rainwhale-l1-centre');
  expect('l2', {}, 'rainwhale-l2-level');
  expect('l3', {}, 'rainwhale-l3-bell');
  expect('l4', { crease: 'level', k: 3 }, 'rainwhale-l4-three');
  expect('l4', {}, 'fold-family');
  expect('l5', {}, 'rainwhale-l5-banks');
  expect('l6', {}, 'rainwhale-l6-north');
  expect('l7', {}, 'rainwhale-l7-single');
  expect('l7', { crease: 'falling' }, 'rainwhale-l7-single');
  expect('l8', {}, 'rainwhale-l8-locks');
  expect('l8', { two: 'shore', x: 9, y: 2 }, 'rainwhale-l8-south');
  expect('r1', {}, 'rainwhale-r1-brook');
  expect('r2', {}, 'rainwhale-r2-rising');
  expect('r3', {}, 'rainwhale-r3-circle');
  expect('bonus', {}, 'rainwhale-bonus-shores');
  // Generic checks in the scripted order: hook, reach, wake, then direction.
  expect('l1', { hook: 'reed', reach: 2, x: 5, y: 5 }, 'rainwhale-l1-centre');
  expect('l1', { hook: 'reed', reach: 2, x: 1, y: 5 }, 'sweep-hook');
  expect('l1', { reach: 3, x: 2, y: 5 }, 'sweep-reach');
  expect('l1', { reach: 2, x: 6, y: 6 }, 'sweep-wake');
  expect('l3', { hook: 'brook', reach: 2, x: 2, y: 3 }, 'sweep-window');
  expect('l6', { x: 8, y: 9 }, 'sweep-side');
  expect('l2', { crease: 'upright', k: 4 }, 'fold-index');
  expect('l5', { two: 'ring' }, 'locate-duplicate');
  expect('l5', { two: 'twins', x: 7, y: 7 }, 'locate-crossing');
  expect('l5', { two: 'twins', x: 5, y: 2 }, 'locate-side');
  expect('r3', { one: 'banks', two: 'seam', x: 5, y: 7 }, 'locate-side');
});

test('tells a right landing on the wrong sheets from a missed crossing', () => {
  // (5, 8) is the correct landing, but Bridge is a substitute sheet.
  assert.deepEqual(judged('l5', { one: 'ring', two: 'bridge', x: 5, y: 8 }), {
    ok: false,
    misconception: 'locate-pair',
  });
  // A substitute sheet is rejected even where its trail meets the right peg.
  assert.deepEqual(judged('l8', { one: 'halo', two: 'crown', x: 1, y: 8 }), {
    ok: false,
    misconception: 'locate-pair',
  });
  // The right sheets with the pin off the crossing.
  assert.deepEqual(judged('l8', { one: 'halo', two: 'shore', x: 2, y: 8 }), {
    ok: false,
    misconception: 'locate-crossing',
  });
});

test('names each finale ending and resolves its own success line', () => {
  const finale = level('l8');
  const west = { one: 'halo', two: 'shore', x: 1, y: 8 };
  const east = { one: 'shore', two: 'halo', x: 9, y: 8 };
  assert.match(game.successFor!(finale, west), /western fin/);
  assert.match(game.successFor!(finale, east), /eastern fin/);
  assert.match(game.successFor!(finale, west), /^Two good landings/);
  assert.match(game.ending!.name(finale, west), /rain gardens/);
  assert.match(game.ending!.name(finale, east), /library/);
  for (const item of allLevels(game).filter((l) => l !== finale))
    assert.equal(game.successFor!(item, item.solution), item.success);
  // The practice copy keeps both sheets, starts unsolved and reaches either fin.
  const copy = game.ending!.alternate(west);
  assert.equal(copy.one, 'halo');
  assert.equal(copy.two, 'shore');
  assert.equal(game.evaluate(finale, copy).ok, false);
  assert.ok(game.evaluate(finale, { ...copy, x: 9 }).ok);
});

test('every 3D scene stays within its budget and uses valid solids', () => {
  for (const item of allLevels(game))
    for (const [setup, outcome] of [
      [item.start, 'none'],
      [item.solution, 'solved'],
      [{ ...item.solution, x: 9 }, 'solved'],
    ] as const) {
      const scene = model({ level: item, setup, outcome });
      assert.ok(
        scene.solids.length <= 260,
        `${item.id}: ${scene.solids.length} solids`,
      );
      assert.ok((scene.lamps?.length ?? 0) <= 4, `${item.id}: too many lamps`);
      for (const solid of scene.solids) {
        assert.ok(
          solid.size.every((n) => Number.isFinite(n) && n > 0),
          `${item.id}: bad size`,
        );
        assert.ok(solid.at.every(Number.isFinite), `${item.id}: bad position`);
        assert.match(solid.color, /^#[0-9a-f]{6}$/i, `${item.id}: bad colour`);
      }
    }
});
