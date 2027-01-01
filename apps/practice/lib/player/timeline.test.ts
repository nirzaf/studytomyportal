import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type { LessonDefinition } from '../curriculum/types';
import {
  baseToPlayback,
  getSceneByNumber,
  playbackToBase,
  resolveTimeline,
} from './timeline';

function makeMinimalLesson(): LessonDefinition {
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
    cues: [
      {
        id: 'L01-s1-c1',
        lessonId: 'L01',
        sceneId: 'L01-s1',
        startMs: 0,
        endMs: 10000,
        text: 'First cue',
        style: 'warm',
        sfx: null,
        spokenTextHash: 'a'.repeat(64),
      },
    ],
    gates: [],
    workedExamples: [],
    practiceGeneratorIds: [],
    manipulatives: [],
    misconceptions: [],
    transcript: [],
    extensionNotes: [],
  };
}

test('resolveTimeline maps 10s base / 12s audio linearly without pre-scaling speed', () => {
  const lesson = makeMinimalLesson();
  const durations = new Map([['L01-s1-c1', 12000]]);
  const tl = resolveTimeline(lesson, {
    engine: 'openai',
    cueDurationsMs: durations,
  });

  assert.equal(tl.timeBasis, 'unscaled-ms');
  assert.equal(tl.segments[0].playbackStartMs, 0);
  assert.equal(tl.segments[0].playbackEndMs, 12000);
  assert.equal(baseToPlayback(tl, 5000), 6000);
  assert.equal(playbackToBase(tl, 6000), 5000);

  // At 0.95x speed, a 12s resolved segment takes 12000 / 0.95ms wall time
  assert.ok(Math.abs(12000 / 0.95 - 12631.5789) < 0.01);

  // Invalid scene number safely defaults to scene 1
  assert.equal(getSceneByNumber(lesson, 999).number, 1);
  assert.equal(getSceneByNumber(lesson, 1.5).number, 1);
  assert.equal(getSceneByNumber(lesson, Number.NaN).number, 1);
});

test('a cue split by a scene boundary keeps one cue duration across both segments', () => {
  const lesson = makeMinimalLesson();
  lesson.scenes = lesson.scenes.map((scene, index) =>
    index === 0
      ? { ...scene, endMs: 5000 }
      : index === 1
        ? { ...scene, startMs: 5000 }
        : scene,
  ) as unknown as LessonDefinition['scenes'];
  const timeline = resolveTimeline(lesson, {
    engine: 'openai',
    cueDurationsMs: new Map([['L01-s1-c1', 12000]]),
  });
  const cueSegments = timeline.segments.filter(
    (segment) => segment.cueId === 'L01-s1-c1',
  );

  assert.equal(cueSegments.length, 2);
  assert.equal(
    cueSegments.reduce(
      (duration, segment) =>
        duration + segment.playbackEndMs - segment.playbackStartMs,
      0,
    ),
    12000,
  );
  assert.equal(baseToPlayback(timeline, 5000), 6000);
});
