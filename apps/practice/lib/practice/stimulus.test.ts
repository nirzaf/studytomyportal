import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { getLesson } from '../curriculum/registry';
import { generatedLessonSummaries } from '../curriculum/index.generated';
import { ensureAllGenerators, generateQuestion } from './registry';
import { createStimulusForProblem } from './stimulus';

test('all 147 learning objectives have a hidden-answer interactive SVG model', async () => {
  await ensureAllGenerators();
  const covered = new Set<string>();
  const kinds = new Set<string>();

  for (const summary of generatedLessonSummaries) {
    const lesson = await getLesson(summary.id);
    for (const objective of lesson.objectives) {
      const question = generateQuestion(objective.generatorId, {
        seed: 48_147,
        index: 0,
        contentVersion: lesson.contentVersion,
        mode: 'guided',
        difficulty: 'standard',
        demand: 'fluency',
      });
      const stimulus =
        question.stimulus ??
        createStimulusForProblem(question.model, `coverage-${objective.id}`);
      assert.equal(question.objectiveId, objective.id);
      assert.equal(
        stimulus.showAnswer,
        false,
        `${objective.id} must not reveal its answer`,
      );
      assert.equal(stimulus.mode, 'guided');
      assert.ok(stimulus.instructions.trim());
      if (stimulus.kind === 'coordinates') {
        const pointIds = stimulus.points.map((point) => point.id);
        assert.equal(
          new Set(pointIds).size,
          pointIds.length,
          `${objective.id} must render unique coordinate point IDs`,
        );
      }
      covered.add(objective.id);
      kinds.add(stimulus.kind);
    }
  }

  assert.equal(covered.size, 147);
  assert.ok(
    kinds.size >= 20,
    `Expected broad use of existing manipulatives, found ${kinds.size}`,
  );
});
