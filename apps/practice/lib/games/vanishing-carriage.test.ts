import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { model } from '@studytomy/game-player/scenes/vanishing-carriage.tsx';
import { allLevels } from './engine';
import { games } from './index';
import type { GameDefinition, Level, Setup } from './types';
import {
  drafts,
  carriageData,
} from '@studytomy/game-engine/vanishing-carriage';

/*
 * Checks taken from the quality requirements of “The Vanishing Carriage”:
 * 4 Trace entries of 3 × 3 × 3 settings, 4 Lens entries of 3 × 3 × 2 and
 * 4 Link entries of 27 × 3 × 2 × 2, so 1,476 settings with 14 accepted
 * (only L8 and the bonus accept two each, for either camera).
 */

const game = games['vanishing-carriage'];
const ID = 'vanishing-carriage';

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

const level = (short: string) =>
  allLevels(game).find((item) => item.id === `${ID}-${short}`) as Level;
const judged = (short: string, setup: Setup) => {
  const item = level(short);
  return game.evaluate(item, { ...item.start, ...setup });
};

test('reaches the scripted 1,476 settings and accepts the scripted 14', () => {
  let settings = 0;
  let accepted = 0;
  let largest = 0;
  const perLevel: Record<string, number> = {};
  for (const item of allLevels(game)) {
    const setups = everySetup(game, item);
    const right = setups.filter((setup) => game.evaluate(item, setup).ok);
    settings += setups.length;
    accepted += right.length;
    largest = Math.max(largest, right.length / setups.length);
    perLevel[item.id.slice(ID.length + 1)] = right.length;
    assert.equal(
      setups.length,
      { trace: 27, lens: 18, link: 324 }[item.mode as 'trace'],
      item.id,
    );
  }
  assert.deepEqual({ settings, accepted }, { settings: 1_476, accepted: 14 });
  assert.equal(largest, 1 / 18);
  assert.ok(largest <= 0.13);
  for (const short of [
    'l1',
    'l2',
    'l3',
    'l4',
    'l5',
    'l6',
    'l7',
    'r1',
    'r2',
    'r3',
  ])
    assert.equal(perLevel[short], 1, short);
  assert.equal(perLevel.l8, 2);
  assert.equal(perLevel.bonus, 2);
});

test('uses the scripted level ids, stages, skills and modes', () => {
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
    game.reviews.map((item) => item.stage),
    [4, 4, 4],
  );
  assert.equal(game.bonus.stage, 8);
  // Assessed skills in order, L3–L8, from the handover table.
  assert.deepEqual(
    game.levels.slice(2).map((item) => item.skill),
    ['transfer', 'enquiry', 'proof', 'transfer', 'enquiry', 'proof'],
  );
  assert.deepEqual(
    game.reviews.map((item) => item.skill),
    ['transfer', 'enquiry', 'proof'],
  );
  assert.deepEqual(
    allLevels(game).map((item) => item.mode),
    [
      'trace',
      'lens',
      'trace',
      'lens',
      'link',
      'trace',
      'lens',
      'link',
      'trace',
      'lens',
      'link',
      'link',
    ],
  );
  assert.equal(game.testLabel, 'Open the archive');
  for (const item of allLevels(game))
    assert.equal(game.evaluate(item, item.start).ok, false, item.id);
});

test('prints the scripted reports for the accepted answers', () => {
  const report = (short: string, setup?: Setup) =>
    drafts(carriageData(level(short)), setup ?? level(short).solution);
  assert.deepEqual(report('l1'), [
    'Aya told Beni that Aya would lend Beni the paint on Tuesday.',
  ]);
  assert.deepEqual(report('l2'), [
    'Beni asked Kit where Beni’s brush was drying.',
  ]);
  assert.deepEqual(report('l4'), [
    'Aya asked Kit whether Kit’s paper was curling.',
  ]);
  assert.deepEqual(report('l7'), [
    'Kit asked Aya when Aya’s camera was recording.',
  ]);
  assert.deepEqual(report('l8'), [
    'Aya told Kit that Kit would bring Aya the frame on Wednesday.',
    'Kit asked Aya whether Kit’s frame was travelling.',
  ]);
  // Verb first inverts the embedded question.
  assert.deepEqual(report('l2', level('l2').start), [
    'Beni asked Kit where was Kit’s brush drying.',
  ]);
});

test('rejects the reversed L3 loan, inverted embedded questions and Arrival for L5', () => {
  assert.deepEqual(
    judged('l3', { giver: 'kit', receiver: 'aya', day: 'tue' }),
    {
      ok: false,
      misconception: 'carriage-l3-giver',
    },
  );
  assert.deepEqual(
    judged('l3', { giver: 'aya', receiver: 'kit', day: 'wed' }),
    {
      ok: false,
      misconception: 'carriage-l3-day',
    },
  );
  for (const short of ['l2', 'l4', 'l7', 'r2']) {
    const item = level(short);
    const verdict = game.evaluate(item, { ...item.solution, order: 'verb' });
    assert.equal(verdict.ok, false, short);
  }
  assert.deepEqual(judged('l2', { owner: 'beni', order: 'verb' }), {
    ok: false,
    misconception: 'carriage-l2-order',
  });
  assert.deepEqual(
    judged('l4', { owner: 'kit', focus: 'check', order: 'verb' }),
    {
      ok: false,
      misconception: 'carriage-order',
    },
  );
  assert.deepEqual(
    game.evaluate(level('l5'), { ...level('l5').solution, camera: 'arrival' }),
    { ok: false, misconception: 'carriage-l5-camera' },
  );
  assert.deepEqual(
    game.evaluate(level('r3'), { ...level('r3').solution, camera: 'dispatch' }),
    { ok: false, misconception: 'carriage-r3-camera' },
  );
});

test('checks in the scripted order: giver, receiver, day, then enquiry, order and camera', () => {
  // L1 start: Beni as giver is caught before the Monday drawer.
  assert.deepEqual(game.evaluate(level('l1'), level('l1').start), {
    ok: false,
    misconception: 'carriage-l1-giver',
  });
  assert.deepEqual(judged('l1', { giver: 'aya', receiver: 'beni' }), {
    ok: false,
    misconception: 'carriage-l1-day',
  });
  assert.deepEqual(judged('l1', { giver: 'kit' }), {
    ok: false,
    misconception: 'carriage-giver',
  });
  assert.deepEqual(judged('l1', { giver: 'aya', receiver: 'kit' }), {
    ok: false,
    misconception: 'carriage-receiver',
  });
  assert.deepEqual(
    judged('l1', { giver: 'aya', receiver: 'beni', day: 'wed' }),
    {
      ok: false,
      misconception: 'carriage-day',
    },
  );
  // L5 start: the Tuesday day comes before the Time focus and the camera.
  assert.deepEqual(game.evaluate(level('l5'), level('l5').start), {
    ok: false,
    misconception: 'carriage-day',
  });
  assert.deepEqual(judged('l5', { day: 'wed' }), {
    ok: false,
    misconception: 'carriage-l5-focus',
  });
  assert.deepEqual(judged('l5', { day: 'wed', focus: 'place' }), {
    ok: false,
    misconception: 'carriage-order',
  });
  // L6: the Monday photograph is a different picture.
  assert.deepEqual(judged('l6', { receiver: 'aya' }), {
    ok: false,
    misconception: 'carriage-l6-day',
  });
  // L7 and R2 owners, L4 enquiry.
  assert.deepEqual(game.evaluate(level('l7'), level('l7').start), {
    ok: false,
    misconception: 'carriage-owner',
  });
  assert.deepEqual(judged('r2', {}), {
    ok: false,
    misconception: 'carriage-r2-owner',
  });
  assert.deepEqual(judged('l4', { owner: 'kit' }), {
    ok: false,
    misconception: 'carriage-l4-focus',
  });
  assert.deepEqual(judged('l4', { owner: 'kit', focus: 'time' }), {
    ok: false,
    misconception: 'carriage-enquiry',
  });
  assert.deepEqual(judged('bonus', {}), {
    ok: false,
    misconception: 'carriage-bonus-focus',
  });
});

test('L8 keeps me and my apart, and either camera resolves the mystery', () => {
  assert.deepEqual(game.evaluate(level('l8'), level('l8').start), {
    ok: false,
    misconception: 'carriage-l8-giver',
  });
  // Kit says “my” in the question, so Aya cannot own the frame either.
  assert.deepEqual(
    game.evaluate(level('l8'), {
      ...level('l8').solution,
      giver: 'aya',
      receiver: 'kit',
    }),
    { ok: false, misconception: 'carriage-l8-giver' },
  );
  // Dates stay anchored to the Tuesday recording: tomorrow is Wednesday.
  assert.deepEqual(
    game.evaluate(level('l8'), { ...level('l8').solution, day: 'tue' }),
    { ok: false, misconception: 'carriage-day' },
  );
  for (const camera of ['dispatch', 'arrival'])
    for (const short of ['l8', 'bonus'])
      assert.deepEqual(
        game.evaluate(level(short), { ...level(short).solution, camera }),
        { ok: true },
        `${short} ${camera}`,
      );
});

test('gives each L8 and bonus route its own success line and ending name', () => {
  const lines = (short: string) =>
    ['dispatch', 'arrival'].map((camera) =>
      game.successFor?.(level(short), { ...level(short).solution, camera }),
    );
  const [wheels, arch] = lines('l8');
  assert.match(wheels ?? '', /^Wheels show below a painted sky\./);
  assert.match(arch ?? '', /^A paper arch peels from the carriage side\./);
  for (const line of [wheels, arch])
    assert.match(line ?? '', /Carriage three was there all along\./);
  const [edge, reversed] = lines('bonus');
  assert.match(edge ?? '', /reflective edge/);
  assert.match(reversed ?? '', /backwards/);
  // Single-outcome levels keep their own line.
  for (const short of ['l1', 'l5', 'r3'])
    assert.equal(
      game.successFor?.(level(short), level(short).solution),
      level(short).success,
    );
  const ending = game.ending;
  assert.ok(ending);
  const solved = level('l8').solution;
  const other = ending.alternate(solved);
  assert.equal(other.camera, 'arrival');
  assert.deepEqual({ ...other, camera: solved.camera }, solved);
  assert.deepEqual(game.evaluate(level('l8'), other), { ok: true });
  assert.notEqual(
    ending.name(level('l8'), solved),
    ending.name(level('l8'), other),
  );
  assert.equal(
    ending.question,
    'Compare both photographs. Which part of the report stayed true from either camera angle?',
  );
});

test('describes every setup with the recording, the work and the draft', () => {
  for (const item of allLevels(game))
    for (const setup of [item.start, item.solution]) {
      const text = game.describe(item, setup);
      assert.ok(text.includes('Draft report'), item.id);
      assert.ok(text.includes('“'), item.id);
    }
});

// Each solid is one draw call; keep every scene light enough for an older phone.
const MOST_SOLIDS = 260;

test('every 3D scene stays within its budget and uses valid solids', () => {
  for (const item of allLevels(game))
    for (const [setup, outcome] of [
      [item.start, 'none'],
      [item.solution, 'solved'],
      [item.start, 'try-again'],
      [{ ...item.solution, camera: 'arrival' }, 'solved'],
    ] as const) {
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
        assert.match(lamp.color, /^#[0-9a-f]{6}$/i, `${item.id}: lamp colour`);
    }
});
