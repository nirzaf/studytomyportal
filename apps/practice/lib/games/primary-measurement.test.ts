import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { everySetup } from '../../tests/game-settings';
import { beamFromRight, beamKeeper } from '@studytomy/game-engine/beam-keeper';
import { plankBridge } from './plank-bridge';
import { slidingLab, distance } from '@studytomy/game-engine/sliding-lab';
import { allLevels } from './engine';
import type { Setup } from './types';

test('Beam Keeper reads from the wall, including the west wall and acute bonus', () => {
  // Independently transcribed from the harbour tasks, in degrees from their starting rays.
  const angles: Record<string, number> = {
    'bk-tutorial': 40,
    'bk-guided': 35,
    'bk-draw-1': 65,
    'bk-draw-2': 75,
    'bk-read-1': 50,
    'bk-read-2': 70,
    'bk-draw-review': 55,
    'bk-read-review': 25,
    'bk-bonus': 85,
  };
  const west = new Set([
    'bk-read-1',
    'bk-read-review',
    'bk-lineup-2',
    'bk-draw-2',
    'bk-bonus',
  ]);
  for (const level of allLevels(beamKeeper)) {
    const side = west.has(level.id) ? 'left' : 'right';
    for (const s of everySetup(beamKeeper, level)) {
      const correct =
        level.mode === 'line-up'
          ? s.baseline === 'ray' && s.centre === 'vertex' && s.zero === side
          : level.mode === 'read'
            ? s.zero === side && s.reading === angles[level.id]
            : level.id === 'bk-bonus'
              ? Number(s.beam) > 80 && Number(s.beam) < 90
              : s.beam === angles[level.id];
      assert.equal(beamKeeper.evaluate(level, s).ok, correct, level.id);
      const actual = beamFromRight(level, s);
      const fromWall = side === 'left' ? 180 - actual : actual;
      assert.equal(
        fromWall,
        level.mode === 'line-up'
          ? 50
          : level.mode === 'read'
            ? angles[level.id]
            : s.beam,
      );
    }
  }
});

test('Plank Bridge accepts exactly the lengths and permutations in the instructions', () => {
  const numerators: Record<string, number[]> = {
    'pb-order-1': [1, 4, 7],
    'pb-order-2': [8, 6, 5, 2],
    'pb-order-review': [1, 3, 4],
  };
  const fractions: Record<string, [number, number]> = {
    'pb-tutorial': [3, 4],
    'pb-guided': [4, 8],
    'pb-compare-1': [5, 6],
    'pb-compare-2': [7, 10],
    'pb-compare-review': [8, 12],
    'pb-bonus': [6, 12],
  };
  function lengths(id: string, s: Setup) {
    const long = s.board === 'long';
    const quarters = (long ? 80 : 40) / 4;
    if (id === 'pb-wholes-1')
      return Number(s.take) * quarters === Math.ceil(50 / 20) * 20;
    if (id === 'pb-wholes-2')
      return s.take === 2 && s.take * quarters > (3 * 40) / 4;
    assert.equal(id, 'pb-wholes-review');
    return (Number(s.take) * (long ? 60 : 30)) / 3 === Math.ceil(35 / 20) * 20;
  }
  for (const l of allLevels(plankBridge)) {
    for (const s of everySetup(plankBridge, l)) {
      const expected = numerators[l.id]
        ? numerators[l.id].every((n, i) => Number(s['slot' + (i + 1)]) === n)
        : fractions[l.id]
          ? s.take === fractions[l.id][0] && s.cut === fractions[l.id][1]
          : lengths(l.id, s);
      assert.equal(plankBridge.evaluate(l, s).ok, expected, l.id);
    }
  }
});

test('Sliding Lab preserves all fair alternatives, trial readings and both bell heights', () => {
  const opposite: Record<string, string> = {
    left: 'right',
    right: 'left',
    up: 'down',
    down: 'up',
  };
  const trials: Record<string, [number, string]> = {
    'sl-results-1': [19, 'felt'],
    'sl-results-2': [27, 'felt'],
    'sl-results-review': [41, 'cork'],
  };
  for (const l of allLevels(slidingLab)) {
    for (const s of everySetup(slidingLab, l)) {
      const expected =
        l.mode === 'arrow'
          ? s.arrow === opposite[String(l.goal.motion)] &&
            s.where === 'touching'
          : l.mode === 'fair'
            ? s.height === l.goal.height &&
              s.surface !== l.goal.surface &&
              s.block === l.goal.block &&
              s.release === 'let-go'
            : l.mode === 'bell'
              ? s.height === 19 || s.height === 20
              : s.reading === trials[l.id][0] &&
                s.slower === trials[l.id][1] &&
                s.claim === 'tested';
      assert.equal(slidingLab.evaluate(l, s).ok, expected, l.id);
    }
  }
  for (let h = 6; h <= 24; h++)
    for (const [surface, rate] of Object.entries({
      felt: 19,
      card: 41,
      cork: 27,
    }))
      assert.equal(
        distance(surface, h),
        Math.floor((h * rate + 5) / 10),
        surface + ' at ' + h,
      );
});
