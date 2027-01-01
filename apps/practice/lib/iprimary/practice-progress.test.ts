import assert from 'node:assert/strict';
import { test } from 'bun:test';
import year from '../../content/iprimary/year-4.json';
import fixture from '../../tests/fixtures/learning-navigation/subject.json';
import { makeCatalogue } from './catalogue';
import {
  createLocalLearningProgress,
  decodeProgress,
  progressFor,
  recordPractice,
} from './local-progress';
import { initialOrder, scorePractice } from './scoring';
import { projectLessonViewer } from './viewer';

const catalogue = makeCatalogue(
  [year, fixture].map((value) => ({ file: value.id, value })),
);
const lesson = catalogue.findLesson({
  yearId: year.id,
  subjectId: fixture.id,
  unitId: 'paths',
  lessonId: 'year-4-complete-paths',
});
assert.ok(lesson);
const data = projectLessonViewer(lesson);
const key = { lessonId: data.id, contentVersion: 1, assessmentVersion: 1 };
const path = `${year.id}/${fixture.id}/paths/${data.id}`;
const [mc, tf, fill, pairs, order] = data.practice[0].questions;

test('all five formats distinguish correct, incorrect and incomplete answers', () => {
  assert.equal(scorePractice(mc, 'a'), 'correct');
  assert.equal(scorePractice(mc, 'b'), 'incorrect');
  assert.equal(scorePractice(mc, 'missing'), 'incomplete');
  assert.equal(scorePractice(tf, false), 'correct');
  assert.equal(scorePractice(tf, true), 'incorrect');
  assert.equal(scorePractice(tf, 'false'), 'incomplete');
  assert.equal(scorePractice(fill, '  GAP  '), 'correct');
  assert.equal(scorePractice(fill, 'gap?'), 'incorrect');
  assert.equal(scorePractice(fill, '  '), 'incomplete');
  assert.equal(scorePractice(pairs, { a: 'x', b: 'y' }), 'correct');
  assert.equal(scorePractice(pairs, { a: 'y', b: 'x' }), 'incorrect');
  assert.equal(scorePractice(pairs, { a: 'x', b: 'x' }), 'incomplete');
  assert.equal(scorePractice(order, ['b', 'a']), 'correct');
  assert.equal(scorePractice(order, ['a', 'b']), 'incorrect');
  assert.equal(scorePractice(order, ['a', 'a']), 'incomplete');
});

test('initial ordering never presents the solution as its starting order', () => {
  assert.equal(order.kind, 'ordering');
  if (order.kind !== 'ordering') return;
  assert.deepEqual(initialOrder(order), ['a', 'b']);
  assert.deepEqual(initialOrder({ ...order, answerIds: ['a', 'b'] }), [
    'b',
    'a',
  ]);
});

test('completion requires all required checks; retries never erase earned checks', () => {
  const empty = progressFor(undefined, key);
  assert.equal(empty.state, 'not_started');
  let progress = recordPractice(empty, data.requiredChecks, mc.id, 'incorrect');
  progress = recordPractice(progress, data.requiredChecks, mc.id, 'incorrect');
  assert.equal(progress.checks[mc.id].wrong, 2);
  assert.equal(progress.state, 'in_progress');
  for (const id of data.requiredChecks)
    progress = recordPractice(progress, data.requiredChecks, id, 'correct');
  assert.equal(progress.state, 'completed');
  progress = recordPractice(progress, data.requiredChecks, mc.id, 'incorrect');
  assert.equal(progress.state, 'completed');
  assert.equal(
    progress.correctRequiredCheckIds.length,
    data.requiredChecks.length,
  );
  assert.equal(
    recordPractice(empty, [], mc.id, 'correct').state,
    'in_progress',
  );
});

test('content edits reset media position; assessment edits invalidate scored answers', () => {
  const earned = recordPractice(
    progressFor(undefined, key),
    [mc.id],
    mc.id,
    'correct',
  );
  const saved = {
    ...earned,
    mode: 'watch' as const,
    position: { videoMsByBlock: { watch: 7_000 }, audioMs: 3_000 },
  };
  const contentEdit = progressFor(saved, { ...key, contentVersion: 2 });
  assert.equal(contentEdit.state, 'completed');
  assert.deepEqual(contentEdit.position, { videoMsByBlock: {}, audioMs: 0 });
  const assessmentEdit = progressFor(saved, { ...key, assessmentVersion: 2 });
  assert.equal(assessmentEdit.state, 'in_progress');
  assert.deepEqual(assessmentEdit.correctRequiredCheckIds, []);
  assert.equal(assessmentEdit.position.audioMs, 3_000);
});

test('storage survives a new adapter, declines malformed records, and uses memory if denied', async () => {
  const files = new Map<string, string>();
  const port = {
    getItem: (id: string) => files.get(id) ?? null,
    setItem: (id: string, json: string) => {
      files.set(id, json);
    },
  };
  const writer = createLocalLearningProgress(() => port);
  writer.recordVisit(key, { title: 'Follow a path', path });
  writer.update(key, (state) =>
    recordPractice(state, data.requiredChecks, mc.id, 'correct'),
  );
  const reader = createLocalLearningProgress(() => port);
  assert.deepEqual(reader.continuation(), { title: 'Follow a path', path });
  assert.deepEqual(
    (await reader.repository.find(data.id))?.correctRequiredCheckIds,
    [mc.id],
  );
  assert.equal(decodeProgress({ schemaVersion: 9 }, data.id), undefined);
  const denied = createLocalLearningProgress(() => {
    throw new Error('blocked');
  });
  denied.recordVisit(key, { title: 'Follow a path', path });
  assert.equal(denied.hasStorage(), false);
  assert.equal(denied.readLesson(data.id)?.state, 'in_progress');
});
