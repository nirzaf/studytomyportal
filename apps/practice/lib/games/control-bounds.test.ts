import { expect, test } from 'bun:test';
import { games } from './index';
import {
  allLevels,
  newSession,
  reduce,
  sessionXp,
  type Session,
} from './engine';
import { finaleOf, reducePractice, startPractice } from './ending';
import type { Control } from './types';

function invalidValues(control: Control) {
  if (control.kind === 'choice') return ['__missing__', NaN];
  return [
    control.min - control.step,
    control.max + control.step,
    control.min + control.step / 2,
    String(control.min),
    Infinity,
    NaN,
  ];
}

test('invalid edits and forged answers cannot advance any scored level or award XP', () => {
  for (const game of Object.values(games)) {
    for (const level of allLevels(game)) {
      const initial: Session = {
        ...newSession,
        phase: 'play',
        queue: [level.id],
        setup: level.start,
      };
      const unknown = {
        type: 'set',
        key: 'undeclared',
        value: 'outside',
      } as const;
      expect(reduce(game, initial, unknown)).toBe(initial);
      for (const control of game.controls(level, level.start)) {
        const key = control.key;
        for (const value of invalidValues(control)) {
          expect(reduce(game, initial, { type: 'set', key, value })).toBe(
            initial,
          );
          const forged = {
            ...initial,
            setup: { ...level.solution, [key]: value },
          };
          expect(reduce(game, forged, { type: 'test' })).toBe(forged);
        }
      }
      const extra = { ...initial, setup: { ...level.solution, undeclared: 1 } };
      expect(reduce(game, extra, { type: 'test' })).toBe(extra);
      expect(sessionXp(extra)).toBe(0);
      const legal = reduce(
        game,
        { ...initial, setup: level.solution },
        { type: 'test' },
      );
      expect(legal.outcome).toBe('solved');
    }
  }
});

test('ending practice rejects values outside the finale controls before evaluating', () => {
  for (const game of Object.values(games)) {
    if (!game.ending) continue;
    const level = finaleOf(game);
    const initial = startPractice(game, level.solution);
    for (const control of game.controls(level, initial.setup)) {
      for (const value of invalidValues(control)) {
        expect(
          reducePractice(game, initial, {
            type: 'set',
            key: control.key,
            value,
          }),
        ).toBe(initial);
        const forged = {
          ...initial,
          setup: { ...level.solution, [control.key]: value },
        };
        expect(reducePractice(game, forged, { type: 'test' })).toBe(forged);
      }
    }
  }
});
