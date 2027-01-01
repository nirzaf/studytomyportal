import assert from 'node:assert/strict';
import { test } from 'bun:test';
import type {
  AnswerValue,
  MathProblem,
  PracticeSession,
  QuestionItem,
} from '../curriculum/types';
import { rational } from '../math/rational';
import { grade } from './grade';
import { manipulativeAnswerToDraft } from './manipulative-response';
import { parseResponse } from './parse-response';
import { submitPracticeAnswer } from './session';

function question(
  model: MathProblem,
  expected: AnswerValue,
  choices: QuestionItem['choices'] = [],
): QuestionItem {
  return {
    id: 'Q-test',
    generatorId: 'L02-A.v1',
    generatorVersion: 1,
    contentVersion: '1.0.0',
    lessonId: 'L02',
    objectiveId: 'L02-A',
    seed: 42,
    index: 1,
    mode: 'independent',
    difficulty: 'standard',
    demand: 'fluency',
    prompt: 'Test response adapter',
    model,
    stimulus: null,
    answerKind: expected.kind,
    choices,
    expected,
    grading: {
      form: 'integer',
      decimalPlaces: null,
      requiredNumerator: null,
      requiredDenominator: null,
      requiredUnit: null,
      absoluteTolerance: rational(0),
      parts: [],
      marks: 1,
    },
    hints: ['Hint one', 'Hint two'],
    solution: [],
    misconceptionIds: [],
    fingerprint: 'adapter-test',
    bankKey: null,
  };
}

function sessionFor(item: QuestionItem): PracticeSession {
  return {
    id: 'session-test',
    lessonId: 'L02',
    seed: 42,
    mode: 'independent',
    state: 'answering',
    questions: [item],
    currentIndex: 0,
    drafts: {},
    responses: {},
    attemptIds: [],
    submittedQuestionIds: [],
    hintsUsed: {},
    revealedQuestionIds: [],
    startedAt: '2026-01-01T00:00:00.000Z',
    completedAt: null,
  };
}

test('objective-aware manipulative response adapters turn number-line comparison points into a gradable relation', () => {
  const item = question(
    { solver: 'compare', args: { a: rational(3), b: rational(9) } },
    { kind: 'relation', value: '<' },
  );
  const raw = manipulativeAnswerToDraft(item, {
    kind: 'list',
    values: [rational(3), rational(9)],
    ordered: true,
  });
  const parsed = parseResponse(raw, item);
  assert.equal(raw, '<');
  assert.equal(grade(item, parsed).outcome, 'correct');
});

test('objective-aware manipulative response adapters convert hundred-grid shading into the requested percentage quantity', () => {
  const item = question(
    {
      solver: 'percentQuantity',
      args: {
        percent: rational(25),
        whole: rational(80),
        query: 'part',
      },
    },
    { kind: 'rational', value: rational(20), unit: 'none' },
  );
  const raw = manipulativeAnswerToDraft(item, {
    kind: 'rational',
    value: rational(25),
    unit: 'percent',
  });
  assert.equal(raw, '20');
  assert.equal(grade(item, parseResponse(raw, item)).outcome, 'correct');
});

test('objective-aware manipulative response adapters convert fraction-bar selections into a missing numerator', () => {
  const item = question(
    {
      solver: 'equivalentFraction',
      args: {
        value: rational(1, 2),
        multiplier: 3,
        query: 'missing-numerator',
      },
    },
    { kind: 'rational', value: rational(3), unit: 'none' },
  );
  const raw = manipulativeAnswerToDraft(item, {
    kind: 'list',
    values: [rational(1, 2), { n: 3, d: 6 }],
    ordered: true,
  });
  assert.equal(raw, '3');
  assert.equal(grade(item, parseResponse(raw, item)).outcome, 'correct');
});

test('objective-aware manipulative response adapters accept plotted coordinates as ordered tuples', () => {
  const item = question(
    {
      solver: 'coordinates',
      args: {
        points: [{ x: 3, y: 4 }],
        query: 'read',
        vector: { x: 0, y: 0 },
        mirror: { axis: 'x', at: 0 },
      },
    },
    {
      kind: 'tuple',
      values: [
        { kind: 'rational', value: rational(3), unit: 'none' },
        { kind: 'rational', value: rational(4), unit: 'none' },
      ],
    },
  );
  const raw = manipulativeAnswerToDraft(item, {
    kind: 'points',
    values: [{ x: 3, y: 4 }],
    ordered: true,
  });
  assert.equal(raw, '3, 4');
  assert.equal(grade(item, parseResponse(raw, item)).outcome, 'correct');
});

test('objective-aware manipulative response adapters classify selected factor-grid numbers', () => {
  const choices: QuestionItem['choices'] = [
    {
      id: 'prime',
      label: 'Prime',
      mathematicalValue: { kind: 'boolean', value: true },
    },
    {
      id: 'composite',
      label: 'Composite',
      mathematicalValue: { kind: 'boolean', value: false },
    },
  ];
  const item = question(
    { solver: 'prime', args: { value: 7 } },
    { kind: 'choice', ids: ['prime'] },
    choices,
  );
  const raw = manipulativeAnswerToDraft(item, {
    kind: 'list',
    values: [rational(7)],
    ordered: true,
  });
  assert.equal(raw, 'prime');
  assert.equal(grade(item, parseResponse(raw, item)).outcome, 'correct');
});

test('objective-aware manipulative response adapters map a measured angle to its authored choice id', () => {
  const choices: QuestionItem['choices'] = [
    {
      id: 'choice-right',
      label: 'Right angle',
      mathematicalValue: { kind: 'text', value: 'right' },
    },
    {
      id: 'choice-acute',
      label: 'Acute angle',
      mathematicalValue: { kind: 'text', value: 'acute' },
    },
  ];
  const item = question(
    {
      solver: 'angle',
      args: {
        query: 'classify',
        baseDeg: 0,
        sweepDeg: 65,
        knownAngles: [],
        vertexLabel: 'O',
      },
    },
    { kind: 'choice', ids: ['choice-acute'] },
    choices,
  );
  const raw = manipulativeAnswerToDraft(item, {
    kind: 'angle',
    degrees: 65,
  });
  assert.equal(raw, 'choice-acute');
  assert.equal(grade(item, parseResponse(raw, item)).outcome, 'correct');
});

test('direct manipulative answers can be submitted through the normal session grader', () => {
  const item = question(
    { solver: 'compare', args: { a: rational(4), b: rational(6) } },
    { kind: 'relation', value: '<' },
  );
  const raw = manipulativeAnswerToDraft(item, {
    kind: 'list',
    values: [rational(4), rational(6)],
    ordered: true,
  });
  const submission = submitPracticeAnswer(sessionFor(item), raw, {
    attemptId: 'attempt-direct-manipulation',
    nowIso: '2026-01-01T00:00:01.000Z',
  });
  assert.equal(submission.result.outcome, 'correct');
  assert.equal(submission.attempt?.rawResponse, '<');
});
