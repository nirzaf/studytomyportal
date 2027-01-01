import { expect, test } from 'bun:test';
import { newSession, reduce, sessionXp, type Session } from './engine';
import {
  capturedEnding,
  finaleOf,
  reducePractice,
  startPractice,
  successLine,
} from './ending';
import { games } from './index';
import { yes, no, choice, type GameDefinition, type Level } from './types';

const level = (n: number, extra: Partial<Level> = {}): Level => ({
  id: `fixture-l${n}`,
  stage: n === 8 ? 7 : n < 3 ? 2 : 4,
  skill: 'pick',
  name: `Level ${n}`,
  story: 'Story.',
  task: 'Pick the card.',
  mode: 'pick',
  goal: {},
  start: { card: 'none' },
  solution: { card: 'arch' },
  hints: ['One.', 'Two.', 'Three.'],
  success: 'Default success.',
  support: 'Support.',
  ...extra,
});

const cards = {
  none: 'Choose a card',
  'arch-blank': 'Empty arch',
  'tram-blank': 'Empty tram',
  arch: 'Arch',
  tram: 'Tram',
};

/** A small game whose finale has two endings, Arch and Tram. */
const game: GameDefinition = {
  id: 'plank-bridge',
  title: 'Fixture',
  genre: 'Puzzle',
  setting: 'Test',
  role: 'Tester',
  guide: { name: 'Guide', description: 'A guide.' },
  intro: ['Hello.'],
  mission: 'Pick cards.',
  testLabel: 'Test it',
  skills: [
    {
      id: 'pick',
      label: 'Pick',
      objective: 'Pick',
      mechanic: 'Pick',
      evidence: 'Pick',
    },
  ],
  levels: [level(1), level(2), level(3), level(8, { id: 'fixture-l8' })],
  reviews: [level(4, { id: 'fixture-r1' })],
  bonus: level(9, { id: 'fixture-bonus', stage: 8 }),
  misconceptions: { blank: 'Choose a card.' },
  badges: { finish: 'Done', bounceBack: 'Again', secure: 'Sure' },
  collectible: 'card',
  recap: ['One.', 'Two.', 'Three.'],
  sceneNotes: '',
  controls: () => [choice('card', 'Card', cards)],
  evaluate: (_, setup) =>
    setup.card === 'arch' || setup.card === 'tram' ? yes : no('blank'),
  describe: (_, setup) => `Card ${String(setup.card)}`,
  successFor: (lvl, setup) =>
    lvl.id === 'fixture-l8'
      ? setup.card === 'arch'
        ? 'You gave Piri a doorway.'
        : 'Piri rode out of the story!'
      : lvl.success,
  ending: {
    label: 'Change the ending',
    invite: 'What will change?',
    question: 'Which loan changed?',
    alternate: (solved) => ({
      card: solved.card === 'arch' ? 'tram-blank' : 'arch-blank',
    }),
    name: (_, setup) =>
      String(setup.card).startsWith('arch') ? 'Arch' : 'Tram',
  },
};

const play = (session: Session, card: string) => {
  const set = reduce(game, session, { type: 'set', key: 'card', value: card });
  const tested = reduce(game, set, { type: 'test' });
  return { before: set, after: tested };
};

function toFinale(): Session {
  let session = reduce(game, newSession, { type: 'start' });
  for (let i = 0; i < 3; i += 1) {
    const { after } = play(session, 'arch');
    expect(capturedEnding(game, session, after)).toBeNull();
    session = reduce(game, after, { type: 'next' });
  }
  return session;
}

test('the finale is the last core level and success lines follow the setup', () => {
  expect(finaleOf(game).id).toBe('fixture-l8');
  expect(successLine(game, finaleOf(game), { card: 'tram' })).toBe(
    'Piri rode out of the story!',
  );
  expect(successLine(game, game.levels[0], { card: 'arch' })).toBe(
    'Default success.',
  );
  const plain = { ...game, successFor: undefined };
  expect(successLine(plain, finaleOf(game), { card: 'tram' })).toBe(
    'Default success.',
  );
});

test('only a test that solves the finale captures the learner’s ending', () => {
  const finale = toFinale();
  const missed = reduce(game, finale, { type: 'test' });
  expect(missed.outcome).toBe('try-again');
  expect(capturedEnding(game, finale, missed)).toBeNull();
  const { before, after } = play(missed, 'tram');
  expect(capturedEnding(game, before, after)).toEqual({ card: 'tram' });
  // Testing again once solved captures nothing new.
  expect(
    capturedEnding(game, after, reduce(game, after, { type: 'test' })),
  ).toBeNull();
  // Games without an ending never capture.
  expect(capturedEnding({ ...game, ending: undefined }, before, after)).toBe(
    null,
  );
});

test('the capture survives a review that follows the finale', () => {
  let session = toFinale();
  // A hint makes the finale a supported solve, which adds a review after it.
  session = reduce(game, session, { type: 'hint' });
  const { before, after } = play(session, 'arch');
  const kept = capturedEnding(game, before, after);
  expect(kept).toEqual({ card: 'arch' });
  expect(after.queue.at(-1)).toBe('fixture-r1');
  const review = reduce(game, after, { type: 'next' });
  expect(review.setup).toEqual({ card: 'none' });
  expect(kept).toEqual({ card: 'arch' });
});

test('practice starts from the other ending and keeps its own count', () => {
  const finale = toFinale();
  const { after } = play(finale, 'arch');
  const xp = sessionXp(after);
  const snapshot = JSON.stringify(after);

  let practice = startPractice(game, { card: 'arch' });
  expect(practice.setup).toEqual({ card: 'tram-blank' });
  expect(practice.outcome).toBe('none');

  practice = reducePractice(game, practice, { type: 'test' });
  expect(practice.outcome).toBe('try-again');
  expect(practice.misconception).toBe('blank');
  expect(practice.unsuccessful).toBe(1);
  expect(reducePractice(game, practice, { type: 'test' }).outcome).toBe(
    'unchanged',
  );

  for (let i = 0; i < 5; i += 1)
    practice = reducePractice(game, practice, { type: 'hint' });
  expect(practice.hints).toBe(3);

  practice = reducePractice(game, practice, {
    type: 'set',
    key: 'card',
    value: 'tram',
  });
  expect(practice.outcome).toBe('none');
  practice = reducePractice(game, practice, { type: 'test' });
  expect(practice.outcome).toBe('solved');
  expect(practice.runs).toBe(2);
  expect(successLine(game, finaleOf(game), practice.setup)).toBe(
    'Piri rode out of the story!',
  );
  // Solved practice is locked.
  expect(
    reducePractice(game, practice, { type: 'set', key: 'card', value: 'arch' }),
  ).toBe(practice);

  // The scored session is untouched by any of it.
  expect(JSON.stringify(after)).toBe(snapshot);
  expect(sessionXp(after)).toBe(xp);
});

test('practice settles linked controls like the scored level', () => {
  const settled = {
    ...game,
    controls: () => [
      ...game.controls(finaleOf(game), {}),
      choice('echo', 'Echo', cards),
    ],
    settle: (_: Level, setup: Record<string, string | number>) => ({
      ...setup,
      echo: setup.card,
    }),
  };
  const practice = startPractice(settled, { card: 'tram' });
  expect(practice.setup).toEqual({ card: 'arch-blank', echo: 'arch-blank' });
  expect(
    reducePractice(settled, practice, {
      type: 'set',
      key: 'card',
      value: 'arch',
    }).setup,
  ).toEqual({ card: 'arch', echo: 'arch' });
});

test('rebuilding the first ending in the practice copy does not count as the other one', () => {
  const game = games['walking-grove'];
  const finale = finaleOf(game);
  let practice = startPractice(game, finale.solution);
  for (const [key, value] of Object.entries(finale.solution))
    practice = reducePractice(game, practice, { type: 'set', key, value });
  practice = reducePractice(game, practice, { type: 'test' });
  expect(practice.outcome).toBe('try-again');
  expect(practice.sameEnding).toBe(true);
});
