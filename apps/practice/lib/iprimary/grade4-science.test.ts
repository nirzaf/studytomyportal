import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { fileLearningRepository } from './files';
import { validateScienceLesson } from './science-validator';

test('Grade 4 Science covers Edexcel Year 4 (7 units, 8 lessons), and every lesson is a game', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();

  const science = catalogue
    .subjectsForBoard('edexcel-iprimary', 4)
    .find((s) => s.id === 'science');
  assert.ok(science);
  assert.equal(science.units.length, 7);
  assert.equal(science.units.flatMap((u) => u.lessons).length, 8);

  const entries = catalogue
    .allLessons()
    .filter((entry) => entry.subjectId === 'science' && entry.gradeLevel === 4);
  assert.equal(entries.length, 8);

  // These lessons kept their original five questions when they became games.
  const fiveQuestions = new Set(['y4-water-states']);
  for (const entry of entries) {
    assert.ok(
      entry.lesson.blocks.some((block) => block.kind === 'game'),
      `${entry.lesson.id} has no game`,
    );
    const issues = validateScienceLesson(entry, {
      strictCoverage: true,
      minQuestionsPerLesson: fiveQuestions.has(entry.lesson.id) ? 5 : 6,
    });
    assert.deepEqual(
      issues,
      [],
      `Unexpected issues in ${entry.lesson.id}: ${JSON.stringify(issues)}`,
    );
  }
});
