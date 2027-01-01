import { test, expect } from 'bun:test';
import { advice, pattern } from './advice';
import { getLesson } from '../curriculum/registry';
import { ensureUnitGenerators } from '../practice/registry';
import {
  createPracticeSession,
  revealPracticeSolution,
} from '../practice/session';
import { tally } from '../progress/insights';
import {
  register,
  practiceLink,
  poseAt,
  moods,
} from '../../packages/tomy/core';

test('only graded matching fraction patterns offer a diagnosis', () => {
  const model = {
    solver: 'equivalentFraction',
    args: {
      query: 'missing-denominator',
      value: { n: 2, d: 3 },
      multiplier: 2,
    },
  } as const;
  const feedback = {
    outcome: 'incorrect',
    normalized: { kind: 'rational', value: { n: 5, d: 1 }, unit: 'none' },
    feedback: '',
    earnedMarks: 0,
    maxMarks: 1,
  } as const;
  expect(pattern(model, feedback)).toContain('added');
  expect(pattern(model, { ...feedback, outcome: 'correct' })).toBeUndefined();
  expect(pattern(model, { ...feedback, normalized: null })).toBeUndefined();
  expect(
    pattern({ ...model, args: { ...model.args, query: 'simplify' } }, feedback),
  ).toBeUndefined();
});
test('host capabilities cannot be forged, retained or used on an assessment', () => {
  const context = {
    platform: 'website',
    role: 'visitor',
    page: 'website',
    assessment: false,
  } as const;
  let calls = 0;
  const open = {
    label: 'Try',
    run: () => {
      calls++;
    },
  };
  const ai = { ...open, capability: 'tutor' } as const;
  const host = register(context, [open, ai]);
  expect(host.select({ ...open })).toBeFalse();
  expect(host.select(ai)).toBeFalse();
  expect(host.select(open)).toBeTrue();
  const saved = open.run;
  open.run = () => {
    calls += 20;
  };
  expect(host.select(open)).toBeFalse();
  open.run = saved;
  host.revoke();
  expect(host.select(open)).toBeFalse();
  expect(
    register({ ...context, assessment: true }, [open]).select(open),
  ).toBeFalse();
  expect(calls).toBe(1);
  expect(practiceLink('fractions')).toBe(
    'https://practice.studytomy.com/practice/L17',
  );
  for (const mood of Object.values(moods)) {
    expect(poseAt(mood, 100, { still: true })).toEqual(
      poseAt(mood, 0, { still: true }),
    );
  }
});

test('a worked solution requires submission, explicit reveal and the same question', async () => {
  const lesson = await getLesson('L17');
  await ensureUnitGenerators(lesson.unitId);
  const session = createPracticeSession(lesson, 101, 'independent');
  const first = session.questions[0];
  const score = tally(session, []);
  const revealed = revealPracticeSolution(session, first.id);
  expect(advice(revealed, score, null, 2).steps).toBeUndefined();
  const submitted = { ...revealed, submittedQuestionIds: [first.id] };
  expect(
    advice({ ...submitted, revealedQuestionIds: [] }, score, null, 2).steps,
  ).toBeUndefined();
  expect(
    advice({ ...submitted, currentIndex: 1 }, score, null, 2).steps,
  ).toBeUndefined();
  expect(advice(submitted, score, null, 2).steps?.length).toBeGreaterThan(0);
  expect(advice(submitted, score, null, 2).level).toBe('guided');
  const clean = { ...score, first: 3, attempted: 3 };
  expect(advice(session, clean, null, 0).level).toBe('mastery');
  expect(
    advice(session, { ...clean, assisted: 1 }, null, 0).level,
  ).toBeUndefined();
});
