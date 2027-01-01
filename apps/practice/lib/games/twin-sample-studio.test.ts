import { expect, test } from 'bun:test';
import { allLevels } from './engine';
import { twinSampleStudio as game } from '@studytomy/game-engine/twin-sample-studio';
import { everySetup } from '../../tests/game-settings';

// Independent predictions for the particular prepared samples in this game.
const pass: Record<string, string[]> = {
  see: ['glass', 'film'],
  fold: ['film', 'cloth', 'felt', 'sponge'],
  blot: ['cloth', 'felt', 'sponge'],
  wrap: ['cloth', 'felt', 'sponge'],
};
test('both distinct samples must pass the relevant trial, in either order', () => {
  for (const level of [...allLevels(game), game.design!]) {
    const rule = String(level.goal.rule),
      valid = pass[rule];
    const setups = everySetup(game, level);
    expect(setups.length).toBe(144);
    for (const s of setups) {
      const expected =
        s.left !== s.right &&
        s.trial === rule &&
        valid.includes(String(s.left)) &&
        valid.includes(String(s.right));
      expect(game.evaluate(level, s).ok).toBe(expected);
    }
  }
});
test('no predicted result is announced as an observation until after the test', () => {
  const level = game.levels[7];
  const s = { left: 'film', right: 'sponge', trial: 'wrap' };
  expect(game.describe(level, s)).not.toContain('result:');
  expect(game.describe(level, s, true)).toContain(
    'Left result: Bends; does not blot. Right result: Bends; blots.',
  );
  expect(game.evaluate(level, s)).toEqual({ ok: false, misconception: 'left' });
  const a = level.solution;
  expect(
    game.compareEndings!.isDifferent(a, { ...a, left: a.right, right: a.left }),
  ).toBe(false);
  expect(game.compareEndings!.isDifferent(a, { ...a, left: 'cloth' })).toBe(
    true,
  );
});
