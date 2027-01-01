import { expect, test } from 'bun:test';
import grade9 from '../../content/iprimary/lk-grade-9.json';
import grade7 from '../../content/iprimary/lk-grade-7.json';
import fixture from '../../tests/fixtures/learning-navigation/subject.json';
import { parseQuery } from '../discover';
import { decodeMasteryState } from '../progress/unified';
import { inferGradeLevel, makeCatalogue } from './catalogue';
import { buildLearningNavigation, resolveLessonAddress } from './navigation';
import { GRADE_LEVELS } from './schema';

const subject = {
  ...fixture,
  yearId: 'lk-grade-9',
  board: 'sri-lanka-national',
};
const catalogue = makeCatalogue(
  [grade7, grade9, subject].map((value) => ({ file: value.id, value })),
);

test('Grade 9 is a grade level, inferred from an explicit level or a -9 suffix', () => {
  expect(GRADE_LEVELS).toContain(9);
  expect(inferGradeLevel(9, 'anything')).toBe(9);
  expect(inferGradeLevel(undefined, 'lk-grade-9')).toBe(9);
  expect(inferGradeLevel(undefined, 'lk-grade-7')).toBe(7);
  // Grades 8, 10 and 11 are now present too.
  expect(inferGradeLevel(undefined, 'lk-grade-8')).toBe(8);
  expect(inferGradeLevel(undefined, 'lk-grade-11')).toBe(11);
});

test('the Grade 9 year document matches the Grade 7 one', () => {
  expect(grade9).toEqual({
    ...grade7,
    id: 'lk-grade-9',
    title: 'Grade 9 (Sri Lanka)',
    order: 9,
    frameworkVersion: 'Sri Lanka National Curriculum, Grade 9 (English medium)',
    gradeLevel: 9,
  });
});

test('board addresses resolve grade-9 to the Grade 9 year', () => {
  const board = buildLearningNavigation(catalogue, 'sri-lanka-national');
  expect(board?.cards.map((card) => [card.path, card.label])).toEqual([
    ['sri-lanka-national/grade-7', 'Grade 7'],
    ['sri-lanka-national/grade-9', 'Grade 9'],
  ]);
  const address = resolveLessonAddress(
    catalogue,
    'sri-lanka-national/grade-9/navigation-fixture/paths/year-4-complete-paths',
  );
  expect(address?.yearId).toBe('lk-grade-9');
  expect(address?.lessonId).toBe('year-4-complete-paths');
  expect(
    buildLearningNavigation(catalogue, '', { grade: '9' })?.cards.map(
      (card) => card.path,
    ),
  ).toEqual(['lk-grade-9']);
  expect(buildLearningNavigation(catalogue, '')?.eyebrow).toContain(
    'Grades 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12 and 13',
  );
});

test('search and saved progress accept Grade 9', () => {
  expect(parseQuery('grade 9 binary').year).toBe('Year 9');
  expect(parseQuery('year 8 binary').year).toBe('Year 8');
  expect(parseQuery('year 11 binary').year).toBe('Year 11');
  const state = decodeMasteryState({
    schemaVersion: 1,
    records: {
      'lk9-bitwing-cinema': {
        lessonId: 'lk9-bitwing-cinema',
        board: 'sri-lanka-national',
        gradeLevel: 9,
        state: 'completed',
        updatedAt: '2026-12-30T00:00:00.000Z',
      },
    },
  });
  expect(Object.values(state.records)[0]?.gradeLevel).toBe(9);
});
