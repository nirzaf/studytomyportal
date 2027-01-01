import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type { LearnerPreferences, LessonDefinition } from '../curriculum/types';
import { createInitialPlayerState, reducePlayer } from './state';
import { resolveTimeline } from './timeline';

const PREFS: LearnerPreferences = {
  captions: true,
  reducedMotion: 'system',
  voiceEngine: 'openai',
  voice: 'marin',
  speed: 1,
  music: 'off',
  soundEffects: true,
};

function makeLessonWithGate(): LessonDefinition {
  return {
    id: 'L01',
    unitId: 'U01',
    title: 'Test',
    shortDescription: 'Test',
    prerequisiteLessonIds: [],
    instructionalMs: 20000,
    practiceMinutes: 10,
    objectiveIds: ['L01-A', 'L01-B', 'L01-C'],
    references: [],
    contentVersion: '1.0.0',
    objectives: [],
    vocabulary: [],
    scenes: Array.from({ length: 9 }, (_, i) => ({
      id: `L01-s${i + 1}`,
      number: i + 1,
      role: 'hook' as const,
      title: `S${i + 1}`,
      startMs: i === 0 ? 0 : 10000 + (i - 1) * 1250,
      endMs: i === 0 ? 10000 : 10000 + i * 1250,
      objectiveIds: ['L01-A'],
      blocks: [{ kind: 'paragraph' as const, text: 'x' }],
      visual: { renderer: 'manipulative' as const, frames: [] },
      cueIds: [],
      gateIds: [],
    })) as unknown as LessonDefinition['scenes'],
    cues: [],
    gates: [
      {
        id: 'gate-1',
        atMs: 5000,
        kind: 'knowledge-check',
        questions: [
          {
            objectiveId: 'L01-A',
            generatorId: 'L01-A.v1',
            seed: 1,
            index: 1,
          },
        ],
        allowReveal: true,
      },
    ],
    workedExamples: [],
    practiceGeneratorIds: [],
    manipulatives: [],
    misconceptions: [],
    transcript: [],
    extensionNotes: [],
  };
}

test('reducePlayer ignores stale AUDIO_READY, stops at gates, and ignores seeks past gates', () => {
  const lesson = makeLessonWithGate();
  let state = createInitialPlayerState(lesson, PREFS);
  state = reducePlayer(state, { type: 'PLAY' }, lesson);
  assert.equal(state.phase, 'loading-audio');
  const gen1 = state.requestGeneration;

  // Pause bumps generation; stale AUDIO_READY from gen1 must be ignored
  state = reducePlayer(state, { type: 'PAUSE' }, lesson);
  assert.equal(state.phase, 'paused');
  const tl = resolveTimeline(lesson, { engine: 'off' });
  state = reducePlayer(
    state,
    {
      type: 'AUDIO_READY',
      generation: gen1,
      timeline: tl,
      effectiveEngine: 'off',
    },
    lesson,
  );
  assert.equal(state.phase, 'paused');

  // Play with current generation enters playing and stops exactly at gate-1 (5000ms)
  state = reducePlayer(state, { type: 'PLAY' }, lesson);
  state = reducePlayer(
    state,
    {
      type: 'AUDIO_READY',
      generation: state.requestGeneration,
      timeline: tl,
      effectiveEngine: 'off',
    },
    lesson,
  );
  assert.equal(state.phase, 'playing');

  state = reducePlayer(state, { type: 'TICK', deltaMs: 7000 }, lesson);
  assert.equal(state.phase, 'awaiting-input');
  assert.equal(state.baseTimeMs, 5000);
  assert.equal(state.activeGateId, 'gate-1');

  // Requires at least 1 attemptId to answer knowledge-check gate
  const rejected = reducePlayer(
    state,
    {
      type: 'ANSWER_GATE',
      gateId: 'gate-1',
      completion: 'submitted',
      attemptIds: [],
    },
    lesson,
  );
  assert.equal(rejected.phase, 'awaiting-input');

  state = reducePlayer(
    state,
    {
      type: 'ANSWER_GATE',
      gateId: 'gate-1',
      completion: 'submitted',
      attemptIds: ['att-1'],
    },
    lesson,
  );
  assert.equal(state.phase, 'paused');
  assert.deepEqual(state.completedGateIds, ['gate-1']);

  // Seeking to end sets phase 'ended'
  state = reducePlayer(state, { type: 'SEEK', baseTimeMs: 25000 }, lesson);
  assert.equal(state.phase, 'ended');
  assert.equal(state.baseTimeMs, 20000);

  // Dispose ignores all later events
  state = reducePlayer(state, { type: 'DISPOSE' }, lesson);
  assert.equal(state.phase, 'disposed');
  state = reducePlayer(state, { type: 'PLAY' }, lesson);
  assert.equal(state.phase, 'disposed');
});
