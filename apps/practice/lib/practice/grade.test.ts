import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type { GradingSpec, QuestionItem } from '../curriculum/types';
import { grade } from './grade';
import { parseResponse } from './parse-response';

const BASE_GRADING: GradingSpec = {
  form: 'equivalent',
  decimalPlaces: null,
  requiredNumerator: null,
  requiredDenominator: null,
  requiredUnit: null,
  absoluteTolerance: { n: 0, d: 1 },
  parts: [],
  marks: 1,
};

function makeQuestion(overrides: Partial<QuestionItem>): QuestionItem {
  return {
    id: 'q:test',
    generatorId: 'L17-B.v1',
    generatorVersion: 1,
    contentVersion: '1.0.0',
    lessonId: 'L17',
    objectiveId: 'L17-B',
    seed: 1,
    index: 1,
    mode: 'independent',
    difficulty: 'standard',
    demand: 'fluency',
    prompt: 'Test',
    model: {
      solver: 'equivalentFraction',
      args: { value: { n: 1, d: 2 }, multiplier: 4, query: 'scale' },
    },
    stimulus: null,
    answerKind: 'rational',
    choices: [],
    expected: { kind: 'rational', value: { n: 1, d: 2 }, unit: 'none' },
    grading: BASE_GRADING,
    hints: ['h1', 'h2'],
    solution: [{ text: 's1', equation: null }],
    misconceptionIds: ['m1'],
    fingerprint: 'question-v1:test',
    bankKey: null,
    ...overrides,
  };
}

test('grade enforces equivalent, simplest-fraction, improper-fraction, mixed-number, and decimal rules', () => {
  const equivDen8 = makeQuestion({
    expected: { kind: 'rational', value: { n: 1, d: 2 }, unit: 'none' },
    grading: { ...BASE_GRADING, form: 'equivalent', requiredDenominator: 8 },
  });
  assert.equal(
    grade(equivDen8, parseResponse('1/2', equivDen8)).outcome,
    'incorrect',
  );
  assert.equal(
    grade(equivDen8, parseResponse('4/8', equivDen8)).outcome,
    'correct',
  );

  const simplest = makeQuestion({
    expected: { kind: 'rational', value: { n: 3, d: 4 }, unit: 'none' },
    grading: { ...BASE_GRADING, form: 'simplest-fraction' },
  });
  assert.equal(
    grade(simplest, parseResponse('6/8', simplest)).outcome,
    'incorrect',
  );
  assert.equal(
    grade(simplest, parseResponse('3/4', simplest)).outcome,
    'correct',
  );

  const improper = makeQuestion({
    expected: { kind: 'rational', value: { n: 12, d: 5 }, unit: 'none' },
    grading: { ...BASE_GRADING, form: 'improper-fraction' },
  });
  assert.equal(
    grade(improper, parseResponse('2 2/5', improper)).outcome,
    'incorrect',
  );
  assert.equal(
    grade(improper, parseResponse('12/5', improper)).outcome,
    'correct',
  );

  const mixed = makeQuestion({
    expected: { kind: 'rational', value: { n: 12, d: 5 }, unit: 'none' },
    grading: { ...BASE_GRADING, form: 'mixed-number' },
  });
  assert.equal(grade(mixed, parseResponse('12/5', mixed)).outcome, 'incorrect');
  assert.equal(grade(mixed, parseResponse('2 2/5', mixed)).outcome, 'correct');

  const tuplePct = makeQuestion({
    answerKind: 'tuple',
    expected: {
      kind: 'tuple',
      values: [
        { kind: 'rational', value: { n: 1, d: 4 }, unit: 'none' },
        { kind: 'rational', value: { n: 1, d: 4 }, unit: 'none' },
      ],
    },
    grading: {
      ...BASE_GRADING,
      parts: [
        { ...BASE_GRADING, form: 'simplest-fraction' },
        { ...BASE_GRADING, form: 'decimal', decimalPlaces: 2 },
      ],
    },
  });
  assert.equal(
    grade(tuplePct, parseResponse('1/4, 0.25', tuplePct)).outcome,
    'correct',
  );
  assert.equal(
    grade(tuplePct, parseResponse('2/8, 0.25', tuplePct)).outcome,
    'incorrect',
  );
});

test('grade enforces angle construction tolerance, choice resolution, and invalid responses', () => {
  const drawAngle = makeQuestion({
    answerKind: 'angle',
    expected: { kind: 'angle', degrees: 65 },
    grading: {
      ...BASE_GRADING,
      form: 'construction',
      requiredUnit: 'degree',
      absoluteTolerance: { n: 3, d: 1 },
    },
  });
  assert.equal(
    grade(drawAngle, parseResponse('68', drawAngle)).outcome,
    'correct',
  );
  assert.equal(
    grade(drawAngle, parseResponse('68.01', drawAngle)).outcome,
    'incorrect',
  );
  assert.equal(
    grade(drawAngle, parseResponse('NaN', drawAngle)).outcome,
    'invalid',
  );

  const choiceQ = makeQuestion({
    answerKind: 'choice',
    expected: { kind: 'text', value: 'prime' },
    choices: [
      {
        id: 'c1',
        label: 'Prime',
        mathematicalValue: { kind: 'text', value: 'prime' },
      },
      {
        id: 'c2',
        label: 'Composite',
        mathematicalValue: { kind: 'text', value: 'composite' },
      },
    ],
  });
  assert.equal(grade(choiceQ, parseResponse('c1', choiceQ)).outcome, 'correct');
  assert.equal(
    grade(choiceQ, parseResponse('c2', choiceQ)).outcome,
    'incorrect',
  );
  assert.equal(
    grade(choiceQ, parseResponse('c999', choiceQ)).outcome,
    'invalid',
  );
});
