import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { fileLearningRepository } from './files';
import { validateScienceLesson } from './science-validator';

test('Grade 5 Science covers Edexcel Year 5 (7 units, 11 lessons), and every lesson is a game', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();

  const science = catalogue
    .subjectsForBoard('edexcel-iprimary', 5)
    .find((s) => s.id === 'science');
  assert.ok(science);
  assert.equal(science.units.length, 7);
  assert.equal(science.units.flatMap((u) => u.lessons).length, 11);

  const entries = catalogue
    .allLessons()
    .filter((entry) => entry.subjectId === 'science' && entry.gradeLevel === 5);
  assert.equal(entries.length, 11);

  // These lessons kept their original five questions when they became games.
  const fiveQuestions = new Set(['y5-plant-adaptations', 'y5-friction']);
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
