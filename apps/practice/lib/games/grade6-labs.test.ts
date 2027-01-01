import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { model as freightModel } from '@studytomy/game-player/scenes/firefly-freight.tsx';
import { model as radioModel } from '@studytomy/game-player/scenes/rainline-radio.tsx';
import { everySetup } from '../../tests/game-settings';
import { allLevels } from './engine';
import {
  fireflyFreight,
  inspectLog,
  liftedStuds,
} from '@studytomy/game-engine/firefly-freight';
import {
  compareLabel,
  intervalFor,
  parseCards,
  rainlineRadio,
} from '@studytomy/game-engine/rainline-radio';
import type { GameDefinition, Setup } from './types';

function checkAll(game: GameDefinition, answers: readonly Setup[]) {
  assert.equal(answers.length, allLevels(game).length);
  for (const [i, level] of allLevels(game).entries()) {
    const accepted = everySetup(game, level).filter(
      (setup) => game.evaluate(level, setup).ok,
    );
    assert.deepEqual(accepted, [answers[i]], level.id);
  }
}

test('Rainline uses the requested interval, total turns per total minute and the temperature gap in either direction', () => {
  checkAll(rainlineRadio, [
    { unit: 'mm', band: 13 },
    { dir: 'west', rate: 6 },
    { cut: 'AC', band: 16 - 0 },
    { dir: 'south', rate: 18 / 2 },
    { card: 'c1', today: 31, typical: 28, gap: 31 - 28 },
    { cut: 'AB', band: 25 - 11 },
    { dir: 'east', mins: 1 + 2, rate: (12 + 12) / (1 + 2) },
    { card: 'c1', today: 22, typical: 25, gap: 25 - 22 },
    { cut: 'AC', band: 27 - 8 },
    { dir: 'north', rate: 15 / 3 },
    { card: 'c1', today: 32, typical: 30, gap: 32 - 30 },
    { cut: 'AB', band: 9 - 9 },
  ]);
  const level = rainlineRadio.levels[7];
  for (const [patch, misconception] of [
    [{ today: 25, typical: 22 }, 'compare-swapped'],
    [{ today: 30 }, 'compare-afternoon'],
    [{ today: 23 }, 'compare-today'],
    [{ typical: 23 }, 'compare-typical'],
    [{ gap: 4 }, 'compare-gap'],
  ] as const)
    assert.deepEqual(
      rainlineRadio.evaluate(level, { ...level.solution, ...patch }),
      { ok: false, misconception },
    );
  assert.equal(compareLabel(22, 25), '3 °C cooler');
  assert.equal(compareLabel(31, 28), '3 °C warmer');
  assert.equal(compareLabel(24, 24), 'Same temperature');
});

test('Every archive record retains the HH:MM and temperature printed on the card', () => {
  const cards = allLevels(rainlineRadio).flatMap(parseCards);
  assert.equal(cards.length, 9);
  for (const c of cards) {
    assert.match(c.hour, /^(08|14):00$/);
    assert.equal(c.label, c.month + ' ' + c.hour + ' (' + c.temp + ' °C)');
  }
});

test('The 3D rain gauges distinguish previous water, new rain and no rain', () => {
  const level = rainlineRadio.levels[5];
  for (const [cut, old, depth] of [
    ['AB', 11, 14],
    ['AC', 11, 20],
    ['BC', 25, 6],
  ] as const) {
    assert.equal(intervalFor(level, cut).depth, depth);
    const model = radioModel({
      level,
      setup: { cut, band: 0 },
      outcome: 'none',
    });
    const amount = (color: string) =>
      model.solids
        .filter((s) => s.color === color)
        .map((s) => Math.round((40 * s.size[1]) / 1.04));
    assert.deepEqual(amount('#16485f'), [old, old]);
    assert.deepEqual(amount('#267aa8'), [depth]);
    assert.deepEqual(amount('#e8772e'), []);
  }
  const bonus = rainlineRadio.bonus;
  const quiet = radioModel({
    level: bonus,
    setup: bonus.solution,
    outcome: 'solved',
  });
  assert.equal(quiet.solids.filter((s) => s.color === '#16485f').length, 2);
  assert.equal(
    quiet.solids.some((s) => s.color === '#267aa8'),
    false,
  );
});

test('Opposite winds have different arrowheads and the dial shows one notch per turn per minute', () => {
  const level = rainlineRadio.levels[1];
  for (const [dir, dx, dy] of [
    ['north', 0, 1],
    ['south', 0, -1],
    ['west', -1, 0],
    ['east', 1, 0],
  ] as const) {
    const { solids } = radioModel({
      level,
      setup: { dir, rate: 6 },
      outcome: 'none',
    });
    const heads = solids.filter((s) => s.taper === 0 && s.color === '#18375a');
    assert.equal(heads.length, 2);
    assert.ok(heads[0].at[0] < -0.23);
    assert.ok(Math.abs(heads[1].at[0] - 0.61 - dx * 0.24) < 0.001);
    assert.ok(Math.abs(heads[1].at[1] - 0.79 - dy * 0.24) < 0.001);
    assert.equal(solids.filter((s) => s.color === '#ffd676').length, 6);
  }
});

test('Firefly uses unlike ends on a cart, a separate turn between gates and repulsion as the pole test', () => {
  checkAll(fireflyFreight, [
    { material: 'iron', pos: 'N' },
    { left: 'N', right: 'S', move: 'right' },
    { crane: 'B', hand: 'A', pos: 'S' },
    { left: 'N', run1: 'push', run2: 'pull' },
    { p1: 'iron', p2: 'S' },
    { material: 'iron', station: 'S', spare: 8 - 6 },
    { aLeft: 'S', bLeft: 'S', platform: 'S' },
    { launch: 'Mango', stop: 'Star', spare: 'Rain', cart: 'S' },
    { crane: 'C', hand: 'B', pos: 'N' },
    { left: 'N', run1: 'pull', run2: 'push' },
    { p1: 'N', p2: 'S' },
    { aLeft: 'S', bLeft: 'N', platform: 'N' },
  ]);
  for (const p of allLevels(fireflyFreight).flatMap(inspectLog)) {
    assert.equal(p.againstN, p.trueLabel === 'N' ? 'push' : 'pull');
    assert.equal(p.againstS, p.trueLabel === 'S' ? 'push' : 'pull');
  }
});

test('A separate routing mistake does not make iron stop lifting or change its material', () => {
  const level = fireflyFreight.levels[2];
  const setup = { ...level.solution, hand: 'C' };
  assert.equal(fireflyFreight.evaluate(level, setup).ok, false);
  const { solids } = freightModel({ level, setup, outcome: 'try-again' });
  assert.ok(solids.some((s) => s.color === '#64748b' && s.at[1] === 0.48));
  assert.ok(solids.some((s) => s.color === '#996435' && s.at[1] === 0.34));
  const lift = fireflyFreight.levels[5];
  for (const selection of everySetup(fireflyFreight, lift)) {
    const count =
      selection.material !== 'iron' || selection.station === 'N'
        ? 0
        : selection.station === 'middle'
          ? 2
          : 6;
    assert.equal(liftedStuds(lift, selection), count);
    const parts = freightModel({
      level: lift,
      setup: selection,
      outcome: 'try-again',
    }).solids.filter((s) => s.sides === 6);
    assert.equal(parts.length, 8);
    assert.equal(parts.filter((s) => s.at[1] > 0.4).length, count);
  }
});

test('Every Firefly diorama responds to the learner’s setup before testing', () => {
  for (const level of allLevels(fireflyFreight)) {
    const preview = (setup: Setup) =>
      freightModel({ level, setup, outcome: 'none' }).solids;
    assert.notDeepEqual(
      preview(level.start),
      preview(level.solution),
      level.id,
    );
  }
});
