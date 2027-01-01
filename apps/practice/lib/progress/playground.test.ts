import { test, expect } from 'bun:test';
import { activities, findActivities, groups } from '../discover';
import { getLesson } from '../curriculum/registry';
import { ensureUnitGenerators } from '../practice/registry';
import { createPracticeSession } from '../practice/session';
import { createTab, lifetime } from './tab';
import { safeReturn } from './account';
import { streak, tally } from './insights';
import type { AttemptRecord } from '../curriculum/types';

test('guest recovery expires, works without storage, and cannot cross an account boundary', () => {
  let now = 1;
  const t = createTab(
    () => {
      throw Error('Denied');
    },
    () => now,
  );
  t.setItem('x', 'guest');
  expect(t.getItem('x')).toBe('guest');
  now += lifetime;
  expect(t.length).toBe(0);
  t.setItem('x', 'guest');
  t.bind('account A');
  expect(t.length).toBe(0);
  t.setItem('x', 'private');
  t.bind('account B');
  expect(t.getItem('x')).toBeNull();
});
test('return navigation never accepts external, protocol-relative or script destinations', () => {
  for (const path of [
    '//other.site',
    'https://other.site',
    '/practice/../',
    'javascript:alert(1)',
    '/practice/L01#//other.site',
  ])
    expect(safeReturn(path)).toBe('/progress');
  expect(safeReturn('/practice/L01?round=quick')).toBe(
    '/practice/L01?round=quick',
  );
});
test('search combines curriculum labels and supports spelling variations', () => {
  const rows = activities([]);
  for (const q of [
    'mathematics',
    'times tables',
    'fractons',
    'fraction',
    'L01-A',
    'grade 5',
    'stage 5',
  ])
    expect(findActivities(rows, { q }).length).toBeGreaterThan(0);
  expect(findActivities(rows, { q: 'fractions', year: 'Year 4' })).toHaveLength(
    0,
  );
  expect(findActivities(rows, { type: 'Assessment' })).toHaveLength(21);
  expect(groups(rows).has('/discover/subject-maths')).toBe(true);
});
test('mixed and short practice preserve generators and rewards cannot repeat', async () => {
  const [a, b] = await Promise.all([getLesson('L01'), getLesson('L19')]);
  await Promise.all([
    ensureUnitGenerators(a.unitId),
    ensureUnitGenerators(b.unitId),
  ]);
  expect(createPracticeSession(a, 101, 'guided').questions).toHaveLength(12);
  const s = createPracticeSession(a, 101, 'independent', { count: 5, mix: b });
  expect(s.questions.map((q) => q.lessonId)).toEqual([
    'L01',
    'L19',
    'L01',
    'L19',
    'L01',
  ]);
  const attempt = {
    id: 'one',
    sessionId: s.id,
    question: s.questions[0],
    outcome: 'correct',
    firstSubmission: true,
    hintsUsed: 0,
    solutionViewed: false,
  } as AttemptRecord;
  expect(tally(s, [attempt, attempt]).xp).toBe(10);
  expect(tally(s, [{ ...attempt, hintsUsed: 1 }]).xp).toBe(5);
  expect(tally(s, [{ ...attempt, solutionViewed: true }]).xp).toBe(0);
  expect(
    tally(s, [
      { ...attempt, outcome: 'incorrect' },
      { ...attempt, firstSubmission: false },
    ]).xp,
  ).toBe(5);
  expect(tally({ ...s, state: 'completed' }, [attempt]).xp).toBe(10);
});
test('learning days are UTC and duplicates do not inflate streaks', () => {
  const rows = ['2026-01-01', '2026-01-02', '2026-01-02'].map((updatedAt) => ({
    updatedAt,
    kind: 'attempt',
    id: updatedAt,
    data: {},
  }));
  expect(streak(rows, new Date('2026-01-03T00:00:00Z'))).toBe(2);
});
