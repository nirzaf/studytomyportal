import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { collectRecords } from './records';

import type { AttemptRecord } from '../curriculum/types';
import {
  EPOCH_KEY,
  exportProgressJson,
  importProgressJson,
  loadProgress,
  recordAttempt,
  resetProgress,
  saveSnapshot,
  snapshotKey,
  type StorageLike,
} from './store';

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  public throwQuota = false;

  get length() {
    return this.map.size;
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.throwQuota) {
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    }
    this.map.set(key, value);
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
}

function sampleAttempt(id: string, sessionId = 's1'): AttemptRecord {
  return {
    id,
    sessionId,
    recordedAt: '2026-12-06T12:00:00Z',
    question: {
      id: `q:${id}`,
      generatorId: 'L01-A.v1',
      generatorVersion: 1,
      contentVersion: '1.0.0',
      lessonId: 'L01',
      objectiveId: 'L01-A',
      seed: 1,
      index: 1,
      mode: 'independent',
      difficulty: 'standard',
      demand: 'fluency',
      prompt: 'Prompt',
      model: { solver: 'shift', args: { start: 0, delta: 1 } },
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
      fingerprint: `fp:${id}`,
      bankKey: null,
    },
    response: { kind: 'rational', value: { n: 1, d: 1 }, unit: 'none' },
    rawResponse: '1',
    outcome: 'correct',
    earnedMarks: 1,
    hintsUsed: 0,
    solutionViewed: false,
    firstSubmission: true,
  };
}

test('server records include outcomes and library checks but exclude typed responses and questions', () => {
  const storage = new MemoryStorage();
  const attempt = {
    ...sampleAttempt('one'),
    rawResponse: 'private learner text',
  };
  recordAttempt(loadProgress(storage).state, attempt, storage);
  storage.setItem(
    'studytomy.iprimary.progress.v1.lesson.light',
    JSON.stringify({
      schemaVersion: 1,
      lessonId: 'light',
      contentVersion: 1,
      assessmentVersion: 1,
      state: 'completed',
      checks: { shadow: { wrong: 1, last: 'correct' } },
      drafts: { text: 'private learner text' },
    }),
  );
  const rows = collectRecords(storage);
  assert.equal(
    rows.find((row) => row.kind === 'attempt')?.data.outcome,
    'correct',
  );
  assert.equal(rows.find((row) => row.kind === 'check')?.data.wrong, 1);
  assert.doesNotMatch(
    JSON.stringify(rows),
    /private learner text|Prompt|rawResponse|drafts|expected/,
  );
  resetProgress(storage);
  assert.equal(
    collectRecords(storage).some((row) => row.kind === 'attempt'),
    false,
  );
});

test('store handles idempotent recording, epoch reset isolation, quota fallback, and JSON import/export', () => {
  const storage = new MemoryStorage();
  const loaded = loadProgress(storage);
  assert.equal(loaded.storageMode, 'persisted');

  const att = sampleAttempt('att-1');
  const r1 = recordAttempt(loaded.state, att, storage);
  assert.equal(r1.state.attempts.length, 1);

  // Duplicate attempt id is idempotent
  const r2 = recordAttempt(r1.state, att, storage);
  assert.equal(r2.state.attempts.length, 1);

  // Quota error switches to unsaved memory mode without throwing
  storage.throwQuota = true;
  const r3 = recordAttempt(r2.state, sampleAttempt('att-2'), storage);
  assert.equal(r3.storageMode, 'unsaved');
  assert.equal(r3.state.attempts.length, 2);

  // Export and re-import round-trip
  storage.throwQuota = false;
  const json = exportProgressJson(r3.state);
  const imp = importProgressJson(json, storage);
  assert.equal(imp.ok, true);

  // Reset writes new epoch and stale snapshot cannot overwrite it
  const oldState = r3.state;
  const fresh = resetProgress(storage);
  assert.notEqual(fresh.resetEpoch, oldState.resetEpoch);
  const staleSave = saveSnapshot(oldState, storage);
  assert.equal(staleSave.storageMode, 'unsaved');
  assert.equal(storage.getItem(EPOCH_KEY), fresh.resetEpoch);
  assert.ok(storage.getItem(snapshotKey(fresh.resetEpoch)));
});
