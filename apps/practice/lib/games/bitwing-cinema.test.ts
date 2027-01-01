import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { model } from '@studytomy/game-player/scenes/bitwing-cinema.tsx';
import {
  SIGNATURE_SAMPLE,
  bitwingCinema as game,
  borrowTrace,
  carryTrace,
  frameMatches,
  setupOf,
} from '@studytomy/game-engine/bitwing-cinema';
import { allLevels } from './engine';
import type { Level, Setup } from './types';

/*
 * Checks taken from the quality requirements of the Bitwing Cinema script:
 * how many settings the game can reach, how many pass, the named rejections
 * and both routes through the finale and the bonus.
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
  allLevels(game).find((item) => item.id === `${game.id}-${short}`) as Level;
const judged = (short: string, setup: Setup) => {
  const item = level(short);
  return game.evaluate(item, { ...item.start, ...setup });
};

test('Bitwing Cinema: reaches 8,224 settings and accepts the scripted 14', () => {
  let settings = 0;
  let accepted = 0;
  const perLevel: Record<string, number> = {};
  for (const item of allLevels(game)) {
    const setups = everySetup(item);
    const right = setups.filter((setup) => game.evaluate(item, setup).ok);
    settings += setups.length;
    accepted += right.length;
    perLevel[item.id.slice(game.id.length + 1)] = setups.length;
    // No scenario lets more than one setting in 32 through.
    assert.ok(right.length / setups.length <= 1 / 32, item.id);
  }
  assert.deepEqual({ settings, accepted }, { settings: 8_224, accepted: 14 });
  // One Expose at 32, three Reverse at 1,024, four Mix and two fixed Cut at
  // 512, and two branching Cut at 1,024.
  assert.deepEqual(perLevel, {
    l1: 32,
    l2: 512,
    l3: 1024,
    l4: 512,
    l5: 512,
    l6: 1024,
    l7: 512,
    l8: 1024,
    r1: 1024,
    r2: 512,
    r3: 512,
    bonus: 1024,
  });
});

test('Bitwing Cinema: uses the scripted level ids, stages, skills and modes', () => {
  assert.deepEqual(
    allLevels(game).map((item) => item.id),
    [
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `${game.id}-l${n}`),
      `${game.id}-r1`,
      `${game.id}-r2`,
      `${game.id}-r3`,
      `${game.id}-bonus`,
    ],
  );
  assert.deepEqual(
    game.levels.map((item) => item.stage),
    [2, 3, 4, 4, 5, 5, 6, 7],
  );
  assert.deepEqual(
    game.reviews.map((item) => item.stage),
    [4, 4, 4],
  );
  assert.equal(game.bonus.stage, 8);
  assert.deepEqual(
    game.levels.slice(2).map((item) => item.skill),
    ['expose', 'carry', 'borrow', 'expose', 'carry', 'borrow'],
  );
  assert.deepEqual(
    game.reviews.map((item) => item.skill),
    ['expose', 'carry', 'borrow'],
  );
  assert.deepEqual(
    allLevels(game).map((item) => item.mode),
    [
      'expose',
      'mix',
      'reverse',
      'mix',
      'cut',
      'reverse',
      'mix',
      'cut',
      'reverse',
      'mix',
      'cut',
      'cut',
    ],
  );
  assert.equal(game.testLabel, 'Project the frame');
  assert.equal(game.invitation, 'Thread the film');
});

test('the carry and debt traces match the scripted rows and bridges', () => {
  assert.deepEqual(
    [
      carryTrace(6, 2),
      carryTrace(11, 6),
      carryTrace(13, 11),
      carryTrace(7, 5),
    ].map(({ row, bridges }) => `${row} / ${bridges}`),
    ['01000 / 0110', '10001 / 1110', '11000 / 1111', '01100 / 0111'],
  );
  assert.deepEqual(
    [
      borrowTrace(16, 3),
      borrowTrace(24, 7),
      borrowTrace(24, 10),
      borrowTrace(21, 9),
      borrowTrace(20, 5),
      borrowTrace(20, 8),
    ].map(({ row, bridges }) => `${row} / ${bridges}`),
    [
      '01101 / 1111',
      '10001 / 0111',
      '01110 / 1110',
      '01100 / 1000',
      '01111 / 1111',
      '01100 / 1000',
    ],
  );
  // Three eights in one column send one and leave one.
  const eights = carryTrace(13, 11).columns[1];
  assert.deepEqual([eights.total, eights.keep, eights.send], [3, 1, 1]);
});

test('named rejections: a right row with the wrong debt path, the spare eight and the scripted feedback', () => {
  // A right row with the wrong debt path is rejected.
  assert.deepEqual(judged('l5', setupOf('01101', '0111')), {
    ok: false,
    misconception: 'bit-l5-short',
  });
  assert.deepEqual(judged('r3', setupOf('01100', '1001')), {
    ok: false,
    misconception: 'bit-r3-one',
  });
  // L7: losing the spare eight differs from keeping it beside the overflow.
  assert.deepEqual(judged('l7', setupOf('10000', '1111')), {
    ok: false,
    misconception: 'bit-l7-spare',
  });
  assert.equal(judged('l7', setupOf('11000', '1111')).ok, true);
  assert.deepEqual(judged('l7', setupOf('01000', '1111')), {
    ok: false,
    misconception: 'output',
  });
  assert.deepEqual(judged('l7', setupOf('11000', '0111')), {
    ok: false,
    misconception: 'carry-missing',
  });
  // Scene feedback from the script.
  assert.deepEqual(judged('l1', setupOf('11100')), {
    ok: false,
    misconception: 'bit-l1-heavy',
  });
  assert.deepEqual(judged('l2', setupOf('00100', '0010')), {
    ok: false,
    misconception: 'bit-l2-second',
  });
  assert.deepEqual(judged('l3', {}), {
    ok: false,
    misconception: 'bit-l3-back',
  });
  assert.deepEqual(judged('l3', { ...setupOf('10110'), label: 13 }), {
    ok: false,
    misconception: 'label',
  });
  assert.deepEqual(judged('l4', setupOf('10001', '1111')), {
    ok: false,
    misconception: 'bit-l4-lone',
  });
  assert.deepEqual(judged('l4', setupOf('01111', '1110')), {
    ok: false,
    misconception: 'bit-l4-occupied',
  });
  assert.deepEqual(judged('l5', {}), {
    ok: false,
    misconception: 'bit-l5-two',
  });
  assert.deepEqual(judged('l6', { label: 30 }), {
    ok: false,
    misconception: 'bit-l6-shelf',
  });
  assert.deepEqual(judged('r1', {}), {
    ok: false,
    misconception: 'bit-r1-hidden',
  });
  assert.deepEqual(judged('r2', {}), {
    ok: false,
    misconception: 'bit-r2-spare',
  });
  // Bridges are checked before the output, from the ones end.
  assert.deepEqual(judged('l2', setupOf('01000', '0111')), {
    ok: false,
    misconception: 'carry-extra',
  });
  assert.deepEqual(judged('l8', setupOf('10001', '1111', 'arch')), {
    ok: false,
    misconception: 'borrow-extra',
  });
});

test('both finale routes pass, and a right row on the other card’s path is caught', () => {
  assert.equal(judged('l8', setupOf('10001', '0111', 'arch')).ok, true);
  assert.equal(judged('l8', setupOf('01110', '1110', 'tram')).ok, true);
  // Each card is tested on its own: the other card's answer fails.
  assert.equal(judged('l8', setupOf('01110', '1110', 'arch')).ok, false);
  assert.equal(judged('l8', setupOf('10001', '0111', 'tram')).ok, false);
  for (const [row, bridges, card] of [
    ['10001', '1110', 'arch'],
    ['01110', '0111', 'tram'],
  ])
    assert.deepEqual(judged('l8', setupOf(row, bridges, card)), {
      ok: false,
      misconception: 'bit-l8-path',
    });
  assert.equal(judged('bonus', setupOf('01111', '1111', 'night')).ok, true);
  assert.equal(judged('bonus', setupOf('01100', '1000', 'noon')).ok, true);
  assert.equal(judged('bonus', setupOf('01100', '1000', 'night')).ok, false);
});

test('each ending has its own success line, and other levels keep theirs', () => {
  const lineFor = (short: string, setup: Setup) =>
    game.successFor?.(level(short), setup) ?? level(short).success;
  assert.match(
    lineFor('l8', setupOf('10001', '0111', 'arch')),
    /You gave Piri a doorway\.$/,
  );
  assert.match(
    lineFor('l8', setupOf('01110', '1110', 'tram')),
    /Piri rode right out of the story!$/,
  );
  assert.match(
    lineFor('bonus', setupOf('01111', '1111', 'night')),
    /pinpoints.*The credits have their own sky\.$/,
  );
  assert.match(
    lineFor('bonus', setupOf('01100', '1000', 'noon')),
    /pennants.*The credits have their own sky\.$/,
  );
  for (const item of [...game.levels.slice(0, 7), ...game.reviews])
    assert.equal(
      lineFor(item.id.split('-').at(-1) as string, item.solution),
      item.success,
    );
});

test('changing the ending opens the other card with blank work and names both endings', () => {
  const ending = game.ending;
  assert.ok(ending);
  const finale = level('l8');
  for (const [solved, other, name, otherName] of [
    [setupOf('10001', '0111', 'arch'), 'tram', 'Arch', 'Tram'],
    [setupOf('01110', '1110', 'tram'), 'arch', 'Tram', 'Arch'],
  ] as const) {
    const copy = ending.alternate(solved);
    assert.deepEqual(Object.keys(copy), Object.keys(finale.start));
    assert.deepEqual(copy, setupOf('00000', '0000', other));
    assert.equal(game.evaluate(finale, copy).ok, false);
    assert.equal(ending.name(finale, solved), name);
    assert.equal(ending.name(finale, copy), otherName);
    // The learner's first film is untouched by making the copy.
    assert.equal(game.evaluate(finale, solved).ok, true);
  }
  assert.equal(
    ending.question,
    'Switch the final cut. Which loan changed, and how did that change the picture?',
  );
});

test('the signature strip plays the three-frame example and labels a blank frame zero', () => {
  assert.ok(
    SIGNATURE_SAMPLE.every(({ row, label }) => frameMatches(row, label)),
  );
  assert.deepEqual(
    SIGNATURE_SAMPLE.map(({ label }) => label),
    [16, 4, 1],
  );
  assert.equal(frameMatches('00000', 0), true);
  assert.equal(frameMatches('00000', 1), false);
  assert.equal(frameMatches('00100', 2), false);
});

test('descriptions read rows digit by digit and name every connected bridge', () => {
  const text = game.describe(level('l7'), level('l7').solution);
  assert.match(text, /zero, one, one, zero, one/);
  assert.match(text, /a carry from the eights to the sixteens/);
  assert.match(text, /sixteen and eight open, which make twenty-four/);
  assert.match(
    game.describe(level('l5'), level('l5').solution),
    /a loan from the twos to the ones/,
  );
  assert.match(
    game.describe(level('l6'), level('l6').start),
    /zero, one, scratched, one, one/,
  );
});

// Each solid is one draw call; keep every scene light enough for an older phone.
const MOST_SOLIDS = 260;

test('every Bitwing Cinema 3D scene stays within its budget and uses valid solids', () => {
  const finale = level('l8');
  const bonus = level('bonus');
  const cases: [Level, Setup, 'none' | 'solved'][] = [
    ...allLevels(game).flatMap((item): [Level, Setup, 'none' | 'solved'][] => [
      [item, item.start, 'none'],
      [item, item.solution, 'solved'],
    ]),
    [finale, setupOf('01110', '1110', 'tram'), 'solved'],
    [bonus, setupOf('01100', '1000', 'noon'), 'solved'],
  ];
  for (const [item, setup, outcome] of cases) {
    const scene = model({ level: item, setup, outcome });
    assert.ok(
      scene.solids.length <= MOST_SOLIDS,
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
    for (const lamp of scene.lamps ?? [])
      assert.match(
        lamp.color,
        /^#[0-9a-f]{6}$/i,
        `${item.id}: bad lamp colour`,
      );
  }
});
