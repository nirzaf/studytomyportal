import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type { AttemptRecord, QuestionItem } from '../curriculum/types';
import { deriveObjectiveProgress } from './mastery';

function makeAttempt(overrides: {
  id: string;
  sessionId: string;
  recordedAt: string;
  objectiveId?: QuestionItem['objectiveId'];
  fingerprint: string;
  outcome: 'correct' | 'incorrect' | 'invalid';
  demand?: QuestionItem['demand'];
  mode?: QuestionItem['mode'];
  hintsUsed?: number;
  solutionViewed?: boolean;
  firstSubmission?: boolean;
  exploredModel?: boolean;
  contentVersion?: string;
  bankKey?: string | null;
  templateId?: string;
}): AttemptRecord {
  const objectiveId = overrides.objectiveId ?? 'L01-A';
  const lessonId = objectiveId.slice(0, 3) as QuestionItem['lessonId'];
  const templateId = overrides.templateId ?? 'cube-cross';
  return {
    id: overrides.id,
    sessionId: overrides.sessionId,
    recordedAt: overrides.recordedAt,
    question: {
      id: `q:${overrides.id}`,
      generatorId: `${objectiveId}.v1` as QuestionItem['generatorId'],
      generatorVersion: 1,
      contentVersion: overrides.contentVersion ?? '1.0.0',
      lessonId,
      objectiveId,
      seed: 1,
      index: 1,
      mode: overrides.mode ?? 'independent',
      difficulty: 'standard',
      demand: overrides.demand ?? 'fluency',
      prompt: 'Prompt',
      model:
        objectiveId === 'L40-A'
          ? {
              solver: 'net',
              args: {
                shape: 'cube',
                templateId,
                cells: [],
                query: 'solid',
                targetFaceId: '',
              },
            }
          : { solver: 'shift', args: { start: 0, delta: 1 } },
      stimulus: null,
      answerKind: 'rational',
      choices: [],
      expected: { kind: 'rational', value: { n: 1, d: 1 }, unit: 'none' },
      grading: {
        form: 'integer',
        decimalPlaces: null,
        requiredNumerator: null,
        requiredDenominator: null,
        requiredUnit: null,
        absoluteTolerance: { n: 0, d: 1 },
        parts: [],
        marks: 1,
      },
      hints: ['h1', 'h2'],
      solution: [{ text: 's1', equation: null }],
      misconceptionIds: ['m1'],
      fingerprint: overrides.fingerprint,
      bankKey: overrides.bankKey ?? null,
    },
    response: { kind: 'rational', value: { n: 1, d: 1 }, unit: 'none' },
    rawResponse: '1',
    outcome: overrides.outcome,
    earnedMarks: overrides.outcome === 'correct' ? 1 : 0,
    hintsUsed: overrides.hintsUsed ?? 0,
    solutionViewed: overrides.solutionViewed ?? false,
    firstSubmission: overrides.firstSubmission ?? true,
    exploredModel: overrides.exploredModel ?? false,
  };
}

test('rolling 4/5 mastery requires 2 sessions, unassisted first submission, and applied success', () => {
  // Single session only -> practising
  const singleSession = [1, 2, 3, 4, 5].map((i) =>
    makeAttempt({
      id: `a${i}`,
      sessionId: 's1',
      recordedAt: `2026-12-06T10:0${i}:00Z`,
      fingerprint: `fp-${i}`,
      outcome: 'correct',
      demand: i === 5 ? 'application' : 'fluency',
    }),
  );
  assert.equal(
    deriveObjectiveProgress('L01-A', singleSession).status,
    'practising',
  );

  // Guided or assisted attempts do not count
  const assisted = [
    ...singleSession.slice(0, 4),
    makeAttempt({
      id: 'a5',
      sessionId: 's2',
      recordedAt: '2026-12-06T11:00:00Z',
      fingerprint: 'fp-5',
      outcome: 'correct',
      demand: 'application',
      hintsUsed: 1,
    }),
  ];
  assert.equal(deriveObjectiveProgress('L01-A', assisted).status, 'practising');

  // 4/5 across 2 sessions with application -> mastered
  const twoSessions = [
    ...singleSession.slice(0, 4),
    makeAttempt({
      id: 'a5',
      sessionId: 's2',
      recordedAt: '2026-12-06T11:00:00Z',
      fingerprint: 'fp-5',
      outcome: 'correct',
      demand: 'application',
    }),
  ];
  const mastered = deriveObjectiveProgress('L01-A', twoSessions);
  assert.equal(mastered.status, 'mastered');
  assert.equal(mastered.correct, 5);

  // Later bad window triggers review
  const degraded = [
    ...twoSessions,
    makeAttempt({
      id: 'a6',
      sessionId: 's3',
      recordedAt: '2026-12-06T12:01:00Z',
      fingerprint: 'fp-6',
      outcome: 'incorrect',
    }),
    makeAttempt({
      id: 'a7',
      sessionId: 's3',
      recordedAt: '2026-12-06T12:02:00Z',
      fingerprint: 'fp-7',
      outcome: 'incorrect',
    }),
  ];
  assert.equal(
    deriveObjectiveProgress('L01-A', degraded, { previousStatus: 'mastered' })
      .status,
    'review',
  );
});

test('model exploration cannot count as independent mastery evidence', () => {
  const attempts = [1, 2, 3, 4, 5].map((i) =>
    makeAttempt({
      id: `explore-${i}`,
      sessionId: i < 3 ? 's1' : 's2',
      recordedAt: `2026-12-06T10:0${i}:00Z`,
      fingerprint: `explore-fp-${i}`,
      outcome: 'correct',
      demand: i === 5 ? 'application' : 'fluency',
      exploredModel: i === 5,
    }),
  );
  assert.equal(deriveObjectiveProgress('L01-A', attempts).status, 'practising');
  assert.equal(deriveObjectiveProgress('L01-A', attempts).eligible, 4);
});

test('L40-A finite-bank mastery covers 3 templates across 2 sessions and replaces earlier errors', () => {
  const attempts = [
    makeAttempt({
      id: 'l40-1',
      sessionId: 's1',
      recordedAt: '2026-12-06T10:01:00Z',
      objectiveId: 'L40-A',
      fingerprint: 'fp-cube',
      outcome: 'incorrect',
      bankKey: 'cube-cross',
      templateId: 'cube-cross',
    }),
    makeAttempt({
      id: 'l40-2',
      sessionId: 's1',
      recordedAt: '2026-12-06T10:02:00Z',
      objectiveId: 'L40-A',
      fingerprint: 'fp-cuboid',
      outcome: 'correct',
      demand: 'application',
      bankKey: 'cuboid-2x3x4',
      templateId: 'cuboid-2x3x4',
    }),
    makeAttempt({
      id: 'l40-3',
      sessionId: 's2',
      recordedAt: '2026-12-06T11:01:00Z',
      objectiveId: 'L40-A',
      fingerprint: 'fp-prism',
      outcome: 'correct',
      bankKey: 'triangular-prism-345-l2',
      templateId: 'triangular-prism-345-l2',
    }),
  ];
  // Still missing correct cube-cross
  assert.equal(deriveObjectiveProgress('L40-A', attempts).status, 'practising');

  // Later correct cube-cross replaces earlier wrong attempt without adding duplicate evidence
  const fixed = [
    ...attempts,
    makeAttempt({
      id: 'l40-4',
      sessionId: 's2',
      recordedAt: '2026-12-06T11:02:00Z',
      objectiveId: 'L40-A',
      fingerprint: 'fp-cube',
      outcome: 'correct',
      bankKey: 'cube-cross',
      templateId: 'cube-cross',
    }),
  ];
  const res = deriveObjectiveProgress('L40-A', fixed);
  assert.equal(res.status, 'mastered');
  assert.equal(res.evidenceAttemptIds.length, 3);
});
