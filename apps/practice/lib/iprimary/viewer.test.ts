import assert from 'node:assert/strict';
import { test } from 'bun:test';
import year from '../../content/iprimary/year-4.json';
import fixture from '../../tests/fixtures/learning-navigation/subject.json';
import { makeCatalogue } from './catalogue';
import {
  chooseLocalEnglishVoice,
  projectLessonViewer,
  rewindTen,
  sectionAt,
} from './viewer';

test('viewer payload separates reading, media and local practice, without curriculum references', () => {
  const catalogue = makeCatalogue(
    [year, fixture].map((value) => ({ file: value.id, value })),
  );
  const lesson = catalogue.findLesson({
    yearId: 'year-4',
    subjectId: fixture.id,
    unitId: 'paths',
    lessonId: 'year-4-complete-paths',
  });
  assert.ok(lesson);
  const result = projectLessonViewer(lesson);
  assert.equal(result.videos.length, 1);
  assert.deepEqual(
    result.reading.map((block) => block.kind),
    ['text', 'callout', 'worked_example', 'vocabulary'],
  );
  assert.equal(result.narration.language, 'en-GB');
  assert.equal(result.practice.length, 1);
  assert.deepEqual(result.requiredChecks, lesson.requiredChecks);
  assert.doesNotMatch(
    JSON.stringify(result.reading),
    /answerId|correctFeedback|workedSolution/,
  );
  assert.equal(Object.hasOwn(result, 'curriculumRef'), false);
});

test('timed highlighting handles starts, exact boundaries, gaps and endings', () => {
  const sections = [
    { startMs: 0, endMs: 4000 },
    { startMs: 4000, endMs: 8000 },
    { startMs: 9000, endMs: 10000 },
  ];
  assert.deepEqual(
    [0, 3.999, 4, 8, 9, 10].map((s) => sectionAt(sections, s)),
    [0, 0, 1, -1, 2, -1],
  );
  assert.deepEqual([0, 5, 15, NaN].map(rewindTen), [0, 0, 5, 0]);
});

test('speech prefers a local British voice and never accepts a remote voice', () => {
  const remote = { lang: 'en-GB', localService: false };
  const french = { lang: 'fr-FR', localService: true };
  const english = { lang: 'en-US', localService: true };
  const british = { lang: 'en_GB', localService: true };
  assert.equal(
    chooseLocalEnglishVoice([remote, french, english, british]),
    british,
  );
  assert.equal(chooseLocalEnglishVoice([remote, french, english]), english);
  assert.equal(chooseLocalEnglishVoice([remote, french]), undefined);
});
