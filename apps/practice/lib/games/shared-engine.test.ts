import { expect, test } from 'bun:test';
import {
  canPlayBonus,
  currentLevel,
  newSession,
  reduce,
  sessionXp,
} from '@studytomy/game-engine';
import { plankBridge } from '@studytomy/game-engine/plank-bridge';
import type { Session } from '@studytomy/learning-types';
import * as practice from './engine';
import { games } from './index';

test('Practice and the Portal share one Plank Bridge definition and engine', () => {
  expect(games['plank-bridge']).toBe(plankBridge);
  expect(practice.reduce).toBe(reduce);
  const start = reduce(plankBridge, newSession, { type: 'start' });
  const attempt = reduce(plankBridge, start, { type: 'test' });
  expect(attempt.outcome).toBe('try-again');
  const repeat = reduce(plankBridge, attempt, { type: 'test' });
  expect(repeat.outcome).toBe('unchanged');
  expect(repeat.unsuccessful).toBe(1);
  expect(
    reduce(plankBridge, repeat, { type: 'set', key: 'cut', value: 99 }),
  ).toBe(repeat);
  const hint = reduce(plankBridge, repeat, { type: 'hint' });
  expect(hint.hints).toBe(1);
  const cut = reduce(plankBridge, hint, { type: 'set', key: 'cut', value: 4 });
  const laid = practice.reduce(plankBridge, cut, {
    type: 'set',
    key: 'take',
    value: 3,
  });
  const solved = reduce(plankBridge, laid, { type: 'test' });
  expect(solved.outcome).toBe('solved');
  expect(sessionXp(solved)).toBe(25);
  expect(sessionXp(start)).toBe(0);
  expect(start.setup).toEqual({ cut: 2, take: 1 });
});

test('the shared bonus can only be entered once after an independent run', () => {
  let session: Session = reduce(plankBridge, newSession, { type: 'start' });
  expect(canPlayBonus(plankBridge, session)).toBe(false);
  for (const level of [...plankBridge.levels, plankBridge.bonus]) {
    if (level === plankBridge.bonus) {
      expect(canPlayBonus(plankBridge, session)).toBe(true);
      session = reduce(plankBridge, session, { type: 'bonus' });
    }
    expect(currentLevel(plankBridge, session)).toBe(level);
    for (const [key, value] of Object.entries(level.solution))
      session = reduce(plankBridge, session, { type: 'set', key, value });
    session = reduce(plankBridge, session, { type: 'test' });
    expect(session.outcome).toBe('solved');
    session = reduce(plankBridge, session, { type: 'next' });
  }
  expect(session.phase).toBe('recap');
  expect(canPlayBonus(plankBridge, session)).toBe(false);
  expect(reduce(plankBridge, session, { type: 'bonus' })).toBe(session);
});
