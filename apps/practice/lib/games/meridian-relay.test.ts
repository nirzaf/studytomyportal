import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { everySetup } from '../../tests/game-settings';
import { loadGame } from '@studytomy/game-player/load';
import {
  allLevels,
  currentLevel,
  newSession,
  reduce,
  sessionXp,
} from './engine';
import {
  meridianRelay as game,
  clipLine,
  intersection,
  valueAt,
} from '@studytomy/game-engine/meridian-relay';
import type { Setup } from './types';

test('Grade 13: independent exact equation oracle for every playable control setting', async () => {
  // Independently calculated by substitution into the ORIGINAL task equations.
  // Lists are explicit so an error in the production evaluator cannot change the oracle.
  const oracle: Record<string, readonly string[]> = {
    l1: ['2,1'],
    l2: ['2,-1'],
    l3: ['-2,-2'],
    l4: ['0,2'],
    l5: ['3,-5'],
    l6: ['-1,2'],
    l7: ['-2,5'],
    l8: ['-1,2', '2,-1'],
    'r-equation': ['-1,-1'],
    'r-junction': ['1,2'],
    'r-orientation': ['3,-2'],
    bonus: ['3,2'],
    design: ['-1,0', '2,3'],
  };
  const { model } = await loadGame(game.id);
  assert.ok(model && game.design && game.compareEndings);
  for (const level of [...allLevels(game), game.design]) {
    const possible = everySetup(game, level);
    assert.equal(possible.length, 117, level.id);
    const accepted = possible
      .filter((s) => game.evaluate(level, s).ok)
      .map((s) => s.m + ',' + s.b)
      .sort();
    assert.deepEqual(
      accepted,
      [...oracle[level.id.replace('meridian-relay-', '')]].sort(),
      level.id,
    );
    assert.equal(game.evaluate(level, level.start).ok, false);
    assert.ok(accepted.length / possible.length <= 0.13);
    assert.ok(game.evaluate(level, level.solution).ok);
    for (const setup of possible) {
      const m = Number(setup.m),
        b = Number(setup.b);
      for (const [x, y] of clipLine([m, b])) {
        assert.ok(Math.abs(x) <= 6 + 1e-9 && Math.abs(y) <= 6 + 1e-9);
        assert.ok(Math.abs(valueAt([m, b], x) - y) < 1e-9);
      }
    }
    for (const setup of [level.start, level.solution]) {
      const { solids } = model({ level, setup, outcome: 'solved' });
      assert.ok(solids.length < 260);
      for (const solid of solids) {
        assert.ok(solid.at.every(Number.isFinite));
        assert.ok(solid.size.every((n) => Number.isFinite(n) && n > 0));
      }
    }
  }
  assert.deepEqual(intersection([1, 1], [-1, 5]), [2, 3]);
  assert.equal(intersection([1, 0], [1, 4]), undefined);
  assert.equal(
    game.evaluate(game.levels[0], { m: 2, b: 1, unexpected: 0 } as Setup).ok,
    false,
  );
  assert.ok(
    !game.describe(game.levels[1], game.levels[1].start).includes('(2, 3)'),
    'Unsolved intersection is not disclosed in accessible description',
  );
});

test('two valid endings remain distinct and all three skills secure without hints', () => {
  let state = reduce(game, newSession, { type: 'start' });
  while (state.phase === 'play') {
    const level = currentLevel(game, state)!;
    for (const [key, value] of Object.entries(level.solution))
      state = reduce(game, state, { type: 'set', key, value });
    state = reduce(game, state, { type: 'test' });
    assert.equal(state.outcome, 'solved');
    state = reduce(game, state, { type: 'next' });
  }
  assert.equal(sessionXp(state), 240);
  const finale = game.levels[7];
  assert.equal(game.evaluate(finale, { m: -1, b: 2 }).ok, true);
  assert.notEqual(
    game.successFor!(finale, finale.solution),
    game.successFor!(finale, { m: -1, b: 2 }),
  );
  assert.equal(
    game.compareEndings!.isDifferent(finale.solution, { m: -1, b: 2 }),
    true,
  );
});
