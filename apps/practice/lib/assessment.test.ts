import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type {
  GeneratorContext,
  PracticeGenerator,
  QuestionItem,
} from './curriculum/types';
import {
  ASSESSMENT_SPECS,
  createAssessmentSession,
  getAssessmentSpec,
  saveAssessmentResponse,
  submitAssessment,
} from './assessment';
import { registerGenerators } from './practice/registry';
import { buildQuestionFingerprint, buildQuestionId } from './practice/seed';

function makeStubGen(
  objectiveId: QuestionItem['objectiveId'],
): PracticeGenerator {
  const lessonId = objectiveId.slice(0, 3) as QuestionItem['lessonId'];
  const genId = `${objectiveId}.v1` as QuestionItem['generatorId'];
  return {
    id: genId,
    version: 1,
    objectiveId,
    generate(ctx: GeneratorContext): QuestionItem {
      const model = {
        solver: 'shift' as const,
        args: { start: ctx.index, delta: 1 },
      };
      const grading = {
        form: 'integer' as const,
        decimalPlaces: null,
        requiredNumerator: null,
        requiredDenominator: null,
        requiredUnit: null,
        absoluteTolerance: { n: 0, d: 1 },
        parts: [],
        marks: 1 as const,
      };
      return {
        id: buildQuestionId(genId, ctx),
        generatorId: genId,
        generatorVersion: 1,
        lessonId,
        objectiveId,
        ...ctx,
        prompt: `What is ${ctx.index} + 1?`,
        model,
        stimulus: null,
        answerKind: 'rational',
        choices: [],
        expected: {
          kind: 'rational',
          value: { n: ctx.index + 1, d: 1 },
          unit: 'none',
        },
        grading,
        hints: ['Add 1.', 'Count up.'],
        solution: [
          { text: `${ctx.index} + 1 = ${ctx.index + 1}`, equation: null },
        ],
        misconceptionIds: [`${lessonId}-M1`],
        fingerprint: buildQuestionFingerprint({
          generatorId: genId,
          generatorVersion: 1,
          model,
          grading,
        }),
        bankKey: null,
      };
    },
    validate: () => [],
    fixtures: [],
  };
}

test('assessment specs cover all 21 blueprints with exact slot counts', () => {
  assert.equal(ASSESSMENT_SPECS.length, 21);
  const unitSlots = ASSESSMENT_SPECS.filter((s) => s.kind === 'unit').reduce(
    (sum, s) => sum + s.slots.length,
    0,
  );
  assert.equal(unitSlots, 147);
  assert.equal(getAssessmentSpec('diagnostic')?.slots.length, 16);
  assert.equal(getAssessmentSpec('term-1')?.slots.length, 12);
  assert.equal(getAssessmentSpec('term-2')?.slots.length, 12);
  assert.equal(getAssessmentSpec('term-3')?.slots.length, 12);
  assert.equal(getAssessmentSpec('year')?.slots.length, 32);
});

test('createAssessmentSession, saveAssessmentResponse, and idempotent submitAssessment', () => {
  const u05 = getAssessmentSpec('U05')!;
  registerGenerators(u05.slots.map((s) => makeStubGen(s.objectiveId)));

  let sess = createAssessmentSession(u05, 100);
  assert.equal(sess.questions.length, 6);
  assert.equal(sess.state, 'in-progress');

  // Answer Q1 correctly (1 + 1 = 2), leave others blank
  sess = saveAssessmentResponse(sess, sess.questions[0].id, '2');
  const firstSubmit = submitAssessment(sess);
  assert.equal(firstSubmit.session.state, 'submitted');
  assert.equal(firstSubmit.session.earnedMarks, 1);
  assert.equal(firstSubmit.attempts.length, 6);

  // Duplicate submit is idempotent
  const secondSubmit = submitAssessment(firstSubmit.session);
  assert.equal(secondSubmit.attempts.length, 0);
  assert.equal(secondSubmit.session.earnedMarks, 1);
});
