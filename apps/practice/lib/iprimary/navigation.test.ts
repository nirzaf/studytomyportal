import assert from 'node:assert/strict';
import { test } from 'bun:test';
import year from '../../content/iprimary/year-4.json';
import sampleMaths from '../../content/iprimary/year-4-maths.json';
import fixture from '../../tests/fixtures/learning-navigation/subject.json';
import { makeCatalogue } from './catalogue';
import { buildLearningNavigation } from './navigation';

const maths = { ...sampleMaths, status: 'planned', units: [] };
const context = [year, maths, fixture].map((value) => ({
  file: value.id,
  value,
}));
const catalogue = makeCatalogue(context);
const navigate = (path: string) => buildLearningNavigation(catalogue, path);

test('learning navigation discovers a subject from data and exposes the four levels', () => {
  assert.deepEqual(
    navigate('')?.cards.map((card) => card.path),
    ['year-4'],
  );
  assert.deepEqual(
    navigate('year-4')?.cards.map((card) => card.label),
    ['Maths', 'Navigation Fixture'],
  );
  assert.deepEqual(
    navigate('year-4/navigation-fixture')?.cards.map((card) => card.label),
    ['Paths', 'Routes'],
  );
  assert.deepEqual(
    navigate('year-4/navigation-fixture/paths')?.cards.map(
      (card) => card.label,
    ),
    ['Follow a path', 'Follow a second path'],
  );
});

test('lesson navigation returns only public overview fields with cross-unit neighbours', () => {
  const page = navigate('year-4/navigation-fixture/paths/nav-fixture-second');
  assert.deepEqual(page?.objectives, [
    'Tell a complete path from one with a gap.',
  ]);
  assert.deepEqual(
    page?.breadcrumbs.map((item) => item.label),
    [
      'Learning library',
      'Year 4',
      'Navigation Fixture',
      'Paths',
      'Follow a second path',
    ],
  );
  assert.equal(
    page?.previous?.path,
    'year-4/navigation-fixture/paths/year-4-complete-paths',
  );
  assert.equal(
    page?.next?.path,
    'year-4/navigation-fixture/routes/nav-fixture-third',
  );
  assert.ok(!JSON.stringify(page).includes('answerId'));
  assert.ok(!JSON.stringify(page).includes('captionTrack'));
  assert.equal(
    navigate('year-4/navigation-fixture/paths/year-4-complete-paths')?.previous,
    undefined,
  );
  assert.equal(
    navigate('year-4/navigation-fixture/routes/nav-fixture-third')?.next,
    undefined,
  );
});

test('missing or misplaced addresses do not resolve, including planned subjects', () => {
  for (const path of [
    'other',
    'year-4/maths/paths',
    'year-4//maths',
    'year-4/navigation-fixture/routes/nav-fixture-second',
    'year-4/navigation-fixture/paths/nav-fixture-second/extra',
    '../year-4',
  ]) {
    assert.equal(navigate(path), undefined, path);
  }
  assert.equal(navigate('year-4/maths')?.empty, 'This subject is coming soon.');
  const planned = makeCatalogue([
    ...context.slice(0, 2),
    { file: 'draft', value: { ...fixture, status: 'planned' } },
  ]);
  assert.equal(
    buildLearningNavigation(
      planned,
      'year-4/navigation-fixture/paths/year-4-complete-paths',
    ),
    undefined,
  );
});
