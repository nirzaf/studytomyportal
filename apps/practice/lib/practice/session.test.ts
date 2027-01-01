import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { curriculumManifest } from '../curriculum/manifest';
import type {
  GeneratorContext,
  LessonDefinition,
  ObjectiveId,
  PracticeGenerator,
  QuestionItem,
} from '../curriculum/types';
import { buildQuestionFingerprint, buildQuestionId } from './seed';
import { registerGenerators } from './registry';
import {
  advancePracticeSession,
  createPracticeSession,
  markPracticeModelExplored,
  setPracticeExplorationMode,
  requestPracticeHint,
  revealPracticeSolution,
  submitPracticeAnswer,
} from './session';

function makeStubGen(objectiveId: ObjectiveId): PracticeGenerator {
  const lessonId = objectiveId.slice(0, 3) as QuestionItem['lessonId'];
  const genId = `${objectiveId}.v1` as QuestionItem['generatorId'];
  return {
    id: genId,
    version: 1,
    objectiveId,
    generate(ctx: GeneratorContext): QuestionItem {
      const model = {
        solver: 'shift' as const,
        args: { start: ctx.index, delta: 2 },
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
        prompt: `Add 2 to ${ctx.index}`,
        model,
        stimulus: null,
        answerKind: 'rational',
        choices: [],
        expected: {
          kind: 'rational',
          value: { n: ctx.index + 2, d: 1 },
          unit: 'none',
        },
        grading,
        hints: ['Start at the number.', 'Count on 2.'],
        solution: [
          { text: `${ctx.index} + 2 = ${ctx.index + 2}`, equation: null },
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

function makeStubLesson(id: 'L01' | 'L35'): LessonDefinition {
  const summary = curriculumManifest.lessons.find((l) => l.id === id)!;
  return {
    ...summary,
    contentVersion: '1.0.0',
    objectives: summary.objectiveIds.map((oid) => ({
      id: oid,
      text: `Obj ${oid}`,
      references: summary.references,
      prerequisiteIds: [],
      generatorId:
        `${oid}.v1` as LessonDefinition['objectives'][0]['generatorId'],
      masteryRule: {
        kind: 'rolling',
        windowSize: 5,
        requiredCorrect: 4,
        minimumSessions: 2,
        requiresAppliedSuccess: true,
      },
      misconceptionIds: [`${id}-M1`],
      releaseRequired: true,
    })),
    vocabulary: [{ term: 't', definition: 'd' }],
    scenes: [] as unknown as LessonDefinition['scenes'],
    cues: [],
    gates: [],
    workedExamples: [],
    practiceGeneratorIds: summary.objectiveIds.map(
      (oid) => `${oid}.v1` as LessonDefinition['practiceGeneratorIds'][0],
    ),
    manipulatives: [],
    misconceptions: [],
    transcript: [],
    extensionNotes: [],
  };
}

test('createPracticeSession generates 12 round-robin items (4/atom ordinary, 2/atom L35) and enforces transitions', () => {
  registerGenerators([
    makeStubGen('L01-A'),
    makeStubGen('L01-B'),
    makeStubGen('L01-C'),
    makeStubGen('L35-A'),
    makeStubGen('L35-B'),
    makeStubGen('L35-C'),
    makeStubGen('L35-D'),
    makeStubGen('L35-E'),
    makeStubGen('L35-F'),
  ]);

  const l01 = makeStubLesson('L01');
  const s01 = createPracticeSession(l01, 7, 'independent');
  assert.equal(s01.questions.length, 12);
  assert.equal(s01.questions[0].index, 1);
  assert.equal(
    s01.questions.filter((q) => q.objectiveId === 'L01-A').length,
    4,
  );

  const l35 = makeStubLesson('L35');
  const s35 = createPracticeSession(l35, 7, 'independent');
  assert.equal(s35.questions.length, 12);
  assert.equal(
    s35.questions.filter((q) => q.objectiveId === 'L35-F').length,
    2,
  );

  // Invalid syntax stays answering without recording an attempt
  const invalid = submitPracticeAnswer(s01, 'not a number');
  assert.equal(invalid.result.outcome, 'invalid');
  assert.equal(invalid.attempt, null);
  assert.equal(invalid.session.state, 'answering');

  // Guided mode starts with its first hint visible, even in a restored
  // session that has no stored count for this question.
  const guided = createPracticeSession(l01, 7, 'guided');
  const id = guided.questions[0].id;
  const another = requestPracticeHint(guided, id);
  assert.equal(another.hintsUsed[id], 2);
  assert.equal(requestPracticeHint(another, id).hintsUsed[id], 2);
  assert.deepEqual(another.revealedQuestionIds, []);
  assert.deepEqual(another.submittedQuestionIds, []);

  // Hint and reveal stick in session state
  let cur = requestPracticeHint(s01, s01.questions[0].id);
  assert.equal(cur.hintsUsed[s01.questions[0].id], 1);
  cur = revealPracticeSolution(cur, s01.questions[0].id);
  assert.ok(cur.revealedQuestionIds.includes(s01.questions[0].id));

  // First submission on question 2 (after advancing) records firstSubmission: true
  cur = advancePracticeSession(cur);
  const sub = submitPracticeAnswer(cur, '4'); // index 2 + 2 = 4
  assert.equal(sub.result.outcome, 'correct');
  assert.equal(sub.attempt?.firstSubmission, true);
  assert.equal(sub.session.state, 'feedback');

  // Retry after feedback records firstSubmission: false
  const retry = submitPracticeAnswer(sub.session, '4');
  assert.equal(retry.attempt?.firstSubmission, false);

  const exploredQuestion = s01.questions[0];
  const exploredSession = markPracticeModelExplored(s01, exploredQuestion.id);
  assert.ok(exploredSession.exploredQuestionIds?.includes(exploredQuestion.id));
  assert.equal(exploredSession.questions[0], exploredQuestion);
  const blockedAttempt = submitPracticeAnswer(exploredSession, '3');
  assert.equal(blockedAttempt.result.outcome, 'invalid');
  assert.equal(blockedAttempt.attempt, null);
  assert.equal(blockedAttempt.session, exploredSession);
  const answerModeSession = setPracticeExplorationMode(
    exploredSession,
    exploredQuestion.id,
    false,
  );
  const exploredAttempt = submitPracticeAnswer(answerModeSession, '3');
  assert.equal(exploredAttempt.attempt?.outcome, 'correct');
  assert.equal(exploredAttempt.attempt?.exploredModel, true);
});
