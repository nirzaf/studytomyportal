import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { levelById } from './engine';
import {
  mixtureMission,
  separate as separateMixture,
} from '@studytomy/game-engine/mixture-mission';
import {
  salvageLab,
  separate as separateSalvage,
} from '@studytomy/game-engine/salvage-lab';
import type { GameDefinition, Setup } from './types';

const TOOLS = ['magnet', 'sieve', 'water', 'filter', 'evaporate'];

/** Every four-step plan that a level accepts, written as "a > b > c > d". */
function accepted(game: GameDefinition, id: string): string[] {
  const level = levelById(game, id);
  const plans: string[] = [];
  for (const s1 of TOOLS)
    for (const s2 of TOOLS)
      for (const s3 of TOOLS)
        for (const s4 of TOOLS)
          if (game.evaluate(level, { s1, s2, s3, s4 }).ok)
            plans.push([s1, s2, s3, s4].join(' > '));
  return plans.sort();
}

test('A magnet can lift the iron out of the sand after filtering, in both separating games', () => {
  // Salt must dissolve before filtering, and the water must go after it.
  // The magnet works on the dry jar, the wet jar or the damp solids.
  const plans = [
    'magnet > water > filter > evaporate',
    'water > filter > evaporate > magnet',
    'water > filter > magnet > evaporate',
    'water > magnet > filter > evaporate',
  ];
  assert.deepEqual(accepted(salvageLab, 'sv-final'), plans);
  assert.deepEqual(accepted(mixtureMission, 'mm-final'), plans);
});

test('The wet jar accepts each tool once, in any order that filters before evaporating', () => {
  const plans = accepted(salvageLab, 'sv-bonus');
  assert.equal(plans.length, 12);
  for (const plan of plans) {
    const steps = plan.split(' > ');
    assert.deepEqual([...steps].sort(), [
      'evaporate',
      'filter',
      'magnet',
      'sieve',
    ]);
    assert.ok(steps.indexOf('filter') < steps.indexOf('evaporate'));
  }
});

test('Splitting a mixed pile leaves one clean pile for each solid', () => {
  const setup: Setup = {
    s1: 'water',
    s2: 'filter',
    s3: 'magnet',
    s4: 'evaporate',
  };
  for (const { piles, left, wet, idle } of [
    separateSalvage(levelById(salvageLab, 'sv-final'), setup),
    separateMixture(levelById(mixtureMission, 'mm-final'), setup),
  ]) {
    assert.deepEqual(piles, [['sand'], ['iron']]);
    assert.deepEqual(left, ['salt']);
    assert.equal(wet, false);
    assert.equal(idle, null);
  }
});

test('Iron and sand that stay on the paper together are still a mixed pile', () => {
  const result = salvageLab.evaluate(levelById(salvageLab, 'sv-final'), {
    s1: 'water',
    s2: 'filter',
    s3: 'evaporate',
    s4: 'sieve',
  });
  assert.deepEqual(result, { ok: false, misconception: 'together' });
});
