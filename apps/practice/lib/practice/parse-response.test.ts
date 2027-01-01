import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type {
  AnswerValue,
  ChoiceOption,
  QuestionItem,
  UnitCode,
} from '../curriculum/types';
import { parseResponse } from './parse-response';

function question(
  expected: AnswerValue,
  requiredUnit: UnitCode = 'none',
  choices: readonly ChoiceOption[] = [],
): QuestionItem {
  return {
    id: 'q:test',
    generatorId: 'L01-A.v1',
    generatorVersion: 1,
    contentVersion: '1.0.0',
    lessonId: 'L01',
    objectiveId: 'L01-A',
    seed: 1,
    index: 1,
    mode: 'guided',
    difficulty: 'standard',
    demand: 'fluency',
    prompt: 'Test question',
    model: { solver: 'numberWords', args: { value: 1, direction: 'digits' } },
    stimulus: null,
    answerKind: expected.kind,
    choices,
    expected,
    grading: {
      form: 'equivalent',
      decimalPlaces: null,
      requiredNumerator: null,
      requiredDenominator: null,
      requiredUnit,
      absoluteTolerance: { n: 0, d: 1 },
      parts: [],
      marks: 1,
    },
    hints: ['', ''],
    solution: [],
    misconceptionIds: [],
    fingerprint: 'question-v1:test',
    bankKey: null,
  };
}

test('parses mixed numbers exactly and retains their submitted surface', () => {
  const parsed = parseResponse(
    '2 2/5',
    question({ kind: 'rational', value: { n: 1, d: 1 }, unit: 'none' }),
  );

  assert.equal(parsed.error, null);
  assert.deepEqual(parsed.value, {
    kind: 'rational',
    value: { n: 12, d: 5 },
    unit: 'none',
  });
  assert.equal(parsed.surface.mixedWhole, 2);
  assert.equal(parsed.surface.numerator, 2);
  assert.equal(parsed.surface.denominator, 5);
});

test('retains fraction and decimal representation while parsing exact values', () => {
  const fraction = parseResponse(
    '18/24',
    question({ kind: 'rational', value: { n: 3, d: 4 }, unit: 'none' }),
  );
  assert.deepEqual(fraction.value, {
    kind: 'rational',
    value: { n: 18, d: 24 },
    unit: 'none',
  });
  assert.equal(fraction.surface.numerator, 18);
  assert.equal(fraction.surface.denominator, 24);

  const decimal = parseResponse(
    '4.625',
    question({ kind: 'rational', value: { n: 37, d: 8 }, unit: 'none' }),
  );
  assert.deepEqual(decimal.value, {
    kind: 'rational',
    value: { n: 4625, d: 1000 },
    unit: 'none',
  });
  assert.equal(decimal.surface.decimalPlaces, 3);
});

test('accepts correctly grouped numbers and preserves explicit units', () => {
  const parsed = parseResponse(
    'QAR 1,234.50',
    question({ kind: 'rational', value: { n: 0, d: 1 }, unit: 'QAR' }, 'QAR'),
  );
  assert.equal(parsed.error, null);
  assert.deepEqual(parsed.value, {
    kind: 'rational',
    value: { n: 123450, d: 100 },
    unit: 'QAR',
  });
  assert.equal(parsed.surface.explicitUnit, 'QAR');
});

test('rejects zero denominators, non-finite text, scientific notation, and bad grouping', () => {
  const integerQuestion = question({
    kind: 'rational',
    value: { n: 0, d: 1 },
    unit: 'none',
  });
  for (const invalid of ['1/0', 'NaN', 'Infinity', '1e3', '12,34', '1,2345']) {
    const parsed = parseResponse(invalid, integerQuestion);
    assert.equal(parsed.value, null, `${invalid} should be invalid`);
    assert.ok(parsed.error, `${invalid} should include an error`);
  }
});

test('parses ordered lists into typed values and preserves recursive parts', () => {
  const parsed = parseResponse(
    '[1, 2 1/2, 3/4]',
    question({
      kind: 'list',
      values: [
        { n: 1, d: 1 },
        { n: 5, d: 2 },
        { n: 3, d: 4 },
      ],
      ordered: true,
    }),
  );

  assert.equal(parsed.error, null);
  assert.deepEqual(parsed.value, {
    kind: 'list',
    values: [
      { n: 1, d: 1 },
      { n: 5, d: 2 },
      { n: 3, d: 4 },
    ],
    ordered: true,
  });
  assert.equal(parsed.parts.length, 3);
  assert.equal(parsed.parts[1].surface.mixedWhole, 2);
});

test('parses relations and only registered choice IDs', () => {
  const relation = parseResponse(
    '<',
    question({ kind: 'relation', value: '<' }),
  );
  assert.deepEqual(relation.value, { kind: 'relation', value: '<' });

  const choices: ChoiceOption[] = [
    {
      id: 'small',
      label: 'Small',
      mathematicalValue: { kind: 'text', value: 'small' },
    },
    {
      id: 'large',
      label: 'Large',
      mathematicalValue: { kind: 'text', value: 'large' },
    },
  ];
  const choice = parseResponse(
    'large',
    question({ kind: 'choice', ids: ['small'] }, 'none', choices),
  );
  assert.deepEqual(choice.value, { kind: 'choice', ids: ['large'] });
  assert.equal(
    parseResponse(
      'other',
      question({ kind: 'choice', ids: ['small'] }, 'none', choices),
    ).value,
    null,
  );
});
