import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { createAudioEngine, parseRetryAfterMs } from './audio-engine';
import type { LearnerPreferences, LessonDefinition } from './curriculum/types';

const BASE_PREFS: LearnerPreferences = {
  captions: true,
  reducedMotion: 'system',
  voiceEngine: 'openai',
  voice: 'marin',
  speed: 0.95,
  music: 'off',
  soundEffects: true,
};

function makeLesson(
  id: 'L01' | 'L02',
  contentVersion = '1.0.0',
): LessonDefinition {
  return {
    id,
    unitId: 'U01',
    title: 'Test',
    shortDescription: 'Test',
    prerequisiteLessonIds: [],
    instructionalMs: 10000,
    practiceMinutes: 10,
    objectiveIds: [`${id}-A` as LessonDefinition['objectiveIds'][0]],
    references: [],
    contentVersion,
    objectives: [],
    vocabulary: [],
    scenes: [] as unknown as LessonDefinition['scenes'],
    cues: [
      {
        id: `${id}-s1-c1`,
        lessonId: id,
        sceneId: `${id}-s1`,
        startMs: 0,
        endMs: 5000,
        text: `Cue text for ${id}`,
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

function makeFakeAudioContext() {
  const started: { offset: number; rate: number }[] = [];
  const stopped: number[] = [];
  let closed = false;
  const ctx = {
    state: 'running',
    currentTime: 0,
    destination: {},
    resume: async () => {},
    close: async () => {
      closed = true;
    },
    decodeAudioData: async (buf: ArrayBuffer) =>
      ({
        duration: 8,
        length: Math.max(1, buf.byteLength),
        numberOfChannels: 1,
        sampleRate: 24000,
      }) as unknown as AudioBuffer,
    createBufferSource: () => {
      const node = {
        buffer: null as AudioBuffer | null,
        playbackRate: { value: 1 },
        onended: null as (() => void) | null,
        connect: () => {},
        disconnect: () => {},
        start: (_when = 0, offset = 0) => {
          void _when;
          started.push({ offset, rate: node.playbackRate.value });
        },
        stop: () => {
          stopped.push(1);
        },
      };
      return node as unknown as AudioBufferSourceNode;
    },
  } as unknown as AudioContext;
  return { ctx, started, stopped, isClosed: () => closed };
}

test('AudioEngine sends registered-cue payloads, handles 429/503, aborts cleanly, and uses unscaled buffer offsets', async () => {
  const fake = makeFakeAudioContext();
  const requests: string[] = [];
  const failures: string[] = [];

  const engine = createAudioEngine({
    lesson: makeLesson('L01', '1.0.0'),
    preferences: BASE_PREFS,
    fetcher: (async (_url, init) => {
      requests.push(String(init?.body ?? ''));
      return new Response(
        JSON.stringify({
          audioBase64: btoa('RIFFmockwav'),
          mimeType: 'audio/wav',
          voiceName: 'marin',
          model: 'gpt-audio-1.5',
          contentHash: 'h',
          cached: true,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }) as typeof fetch,
    contextFactory: () => fake.ctx,
    now: () => 1000,
    onCueEnded: () => {},
    onFailure: (m) => failures.push(m),
  });

  const ac = new AbortController();
  const prep = await engine.prepare(makeLesson('L01').cues, ac.signal);
  assert.equal(prep.effectiveEngine, 'openai');
  assert.equal(requests.length, 1);
  assert.equal(JSON.parse(requests[0]).lessonId, 'L01');
  assert.equal(JSON.parse(requests[0]).contentVersion, '1.0.0');

  // Seeking passes the exact, unscaled buffer offset to source.start.
  engine.playCue('L01-s1-c1', 4, 0.95);
  assert.equal(fake.started.length, 1);
  assert.equal(fake.started[0].offset, 4);
  assert.equal(fake.started[0].rate, 0.95);

  engine.setRate(1);
  engine.dispose();
  assert.equal(fake.stopped.length, 1);
  assert.equal(fake.isClosed(), true);

  // 503 falls back cleanly to off/browser without throwing
  const failMessages: string[] = [];
  const fallbackEngine = createAudioEngine({
    lesson: makeLesson('L02'),
    preferences: BASE_PREFS,
    fetcher: (async () =>
      new Response(JSON.stringify({ error: { code: 'NOT_PREPARED' } }), {
        status: 503,
      })) as typeof fetch,
    contextFactory: () => makeFakeAudioContext().ctx,
    now: () => 2000,
    onCueEnded: () => {},
    onFailure: (m) => failMessages.push(m),
  });
  const prep503 = await fallbackEngine.prepare(
    makeLesson('L02').cues,
    new AbortController().signal,
  );
  assert.equal(prep503.buffers.size, 0);
  assert.ok(failMessages.length > 0);
  fallbackEngine.dispose();

  // Retry-After parsing clamps 1..60s
  assert.equal(parseRetryAfterMs('120', 0), 60000);
  assert.equal(parseRetryAfterMs('0', 0), 1000);
  assert.equal(parseRetryAfterMs('12', 0), 12000);
});

test('aborted prepare cannot refill caches', async () => {
  const fake = makeFakeAudioContext();
  const ac = new AbortController();
  let calls = 0;

  const engine = createAudioEngine({
    lesson: makeLesson('L01'),
    preferences: BASE_PREFS,
    fetcher: (async () => {
      calls += 1;
      ac.abort();
      return new Response(
        JSON.stringify({ audioBase64: btoa('RIFFmockwav') }),
        { status: 200 },
      );
    }) as typeof fetch,
    contextFactory: () => fake.ctx,
    now: () => 0,
    onCueEnded: () => {},
    onFailure: () => {},
  });

  const res = await engine.prepare(makeLesson('L01').cues, ac.signal);
  assert.equal(calls, 1);
  assert.equal(res.buffers.size, 0);
  engine.dispose();
});
