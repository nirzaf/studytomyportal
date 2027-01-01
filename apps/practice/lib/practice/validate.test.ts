import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type { QuestionItem } from '../curriculum/types';
import { buildQuestionFingerprint, buildQuestionId } from './seed';
import { validateQuestion } from './validate';

function makeValidChoiceQuestion(): QuestionItem {
  const model = {
    solver: 'prime' as const,
    args: { value: 47 },
  };
  const grading = {
    form: 'canonical-text' as const,
    decimalPlaces: null,
    requiredNumerator: null,
    requiredDenominator: null,
    requiredUnit: null,
    absoluteTolerance: { n: 0, d: 1 },
    parts: [],
    marks: 1 as const,
  };
  const ctx = {
    seed: 1,
    index: 1,
    contentVersion: '1.0.0',
    mode: 'independent' as const,
    difficulty: 'standard' as const,
    demand: 'fluency' as const,
  };
  return {
    id: buildQuestionId('L12-A.v1', ctx),
    generatorId: 'L12-A.v1',
    generatorVersion: 1,
    lessonId: 'L12',
    objectiveId: 'L12-A',
    ...ctx,
    prompt: 'Classify 47 as prime, composite, or neither.',
    model,
    stimulus: null,
    answerKind: 'choice',
    choices: [
      {
        id: 'prime',
        label: 'Prime',
        mathematicalValue: { kind: 'text', value: 'prime' },
      },
      {
        id: 'composite',
        label: 'Composite',
        mathematicalValue: { kind: 'text', value: 'composite' },
      },
      {
        id: 'neither',
        label: 'Neither',
        mathematicalValue: { kind: 'text', value: 'neither' },
      },
    ],
    expected: { kind: 'text', value: 'prime' },
    grading,
    hints: ['Check factors of 47.', 'Try dividing by 2, 3, 5, and 7.'],
    solution: [{ text: '47 has only 1 and 47 as factors.', equation: null }],
    misconceptionIds: ['L12-M1'],
    fingerprint: buildQuestionFingerprint({
      generatorId: 'L12-A.v1',
      generatorVersion: 1,
      model,
      grading,
    }),
    bankKey: null,
  };
}

test('validateQuestion passes valid choice question and rejects tampered expected/choices/hints/stimuli', () => {
  const valid = makeValidChoiceQuestion();
  assert.deepEqual(validateQuestion(valid), []);

  // Tampered expected
  const badExpected: QuestionItem = {
    ...valid,
    expected: { kind: 'text', value: 'composite' },
  };
  assert.ok(
    validateQuestion(badExpected).some(
      (i) => i.code === 'expected-solver-mismatch',
    ),
  );

  // Duplicate correct option
  const dupCorrect: QuestionItem = {
    ...valid,
    choices: [
      valid.choices[0],
      {
        id: 'dup',
        label: 'Also Prime',
        mathematicalValue: { kind: 'text', value: 'prime' },
      },
    ],
  };
  assert.ok(
    validateQuestion(dupCorrect).some(
      (i) => i.code === 'duplicate-choice-value',
    ),
  );

  // Empty hint
  const emptyHint: QuestionItem = {
    ...valid,
    hints: ['', 'Second hint'],
  };
  assert.ok(
    validateQuestion(emptyHint).some((i) => i.code === 'invalid-hints'),
  );

  // Invalid stimulus
  const badStimulus: QuestionItem = {
    ...valid,
    stimulus: {
      id: 'nl',
      label: 'Line',
      instructions: 'Check',
      mode: 'guided',
      showAnswer: false,
      kind: 'number-line',
      min: { n: 10, d: 1 },
      max: { n: 5, d: 1 },
      step: { n: 1, d: 1 },
      points: [],
    },
  };
  assert.ok(
    validateQuestion(badStimulus).some(
      (i) => i.code === 'invalid-number-line-bounds',
    ),
  );
});
