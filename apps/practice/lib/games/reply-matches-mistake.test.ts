import { describe, expect, test } from 'bun:test';
import { angleArchitects } from '@studytomy/game-engine/angle-architects';
import { courtyardPress } from '@studytomy/game-engine/courtyard-press';
import { levelById } from './engine';
import { healthyHabits } from '@studytomy/game-engine/healthy-habits';
import { sugarwingStudio } from '@studytomy/game-engine/sugarwing-studio';
import { toyParade } from '@studytomy/game-engine/toy-parade';
import { travellingWorkshop } from '@studytomy/game-engine/travelling-workshop';
import type { GameDefinition, Setup } from './types';

/** The reply to a level's own answer with some settings changed. */
function reply(game: GameDefinition, id: string, change: Setup) {
  const level = game.design?.id === id ? game.design : levelById(game, id);
  const verdict = game.evaluate(level, { ...level.solution, ...change });
  if (verdict.ok) throw new Error(`${id} accepted ${JSON.stringify(change)}`);
  const text =
    game.designMisconceptions?.[verdict.misconception] ??
    game.misconceptions[verdict.misconception];
  if (!text) throw new Error(`${id} has no words for ${verdict.misconception}`);
  return text;
}

describe('A reply fits the mistake that was made', () => {
  test('only a panel with no line of symmetry is said not to fold', () => {
    const id = 'angle-architects-design';
    const cannotFold = 'cannot fold exactly in half';
    expect(reply(angleArchitects, id, { shape: 'parallelogram' })).toContain(
      cannotFold,
    );
    for (const shape of ['square', 'rectangle', 'isosceles-triangle'])
      for (const symmetryLines of [0, 1, 2, 3, 4])
        for (const rightAngles of [0, 4])
          expect(
            reply(angleArchitects, id, {
              shape,
              symmetryLines,
              rightAngles,
              fold: 'none',
            }),
          ).not.toContain(cannotFold);
    expect(reply(angleArchitects, id, { fold: 'none' })).toContain(
      'does have a fold line',
    );
  });

  test('right angles in a shape or a ladder are not explained with turns', () => {
    for (const id of ['l2', 'l3'])
      expect(
        reply(angleArchitects, `angle-architects-${id}`, { rightAngles: 1 }),
      ).toContain('square corner');
    expect(
      reply(angleArchitects, 'angle-architects-l1', { rightAngles: 2 }),
    ).toContain('quarter turn is 1 right angle');
  });

  test('after saying yes, a wrong time asks for the invited one', () => {
    for (const id of ['l2', 'r2'])
      expect(
        reply(courtyardPress, `courtyard-press-${id}`, { period: '6' }),
      ).toContain('You said yes');
    expect(
      reply(courtyardPress, 'courtyard-press-l4', { period: '1' }),
    ).toContain('first later time');
  });

  test('unsafe medicine storage and wiping on clothes have their own replies', () => {
    for (const storage of ['floor', 'pocket'])
      expect(
        reply(healthyHabits, 'hh-medicine-cabinet', { storage }),
      ).toContain('could reach medicine there');
    expect(
      reply(healthyHabits, 'hh-medicine-cabinet', { storage: 'sweetjar' }),
    ).toContain('not like sweets');
  });

  test('the push reply does not name a direction, as both crates use it', () => {
    expect(reply(toyParade, 'tp-yard', { b: 'pull' })).not.toMatch(
      /left|right/,
    );
    expect(reply(toyParade, 'tp-forces-review', { a: 'pull' })).not.toMatch(
      /left|right/,
    );
  });

  test('the pane replies fit the lion and the plain statue', () => {
    for (const [key, wrong] of [
      ['pane', 'stone'],
      ['light', 'blocked'],
    ])
      expect(
        reply(travellingWorkshop, 'tw-properties-review', { [key]: wrong }),
      ).not.toContain('lion');
  });

  test('a border with no straight trim is not said to miss only one edge', () => {
    expect(
      reply(sugarwingStudio, 'sugarwing-studio-l4', { straight: 0 }),
    ).not.toMatch(/^One /);
  });
});
