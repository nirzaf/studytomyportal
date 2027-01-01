import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type {
  ExportSpec,
  ExportState,
  LessonDefinition,
} from '../curriculum/types';
import {
  beginAudioContextResume,
  buildExportFilename,
  exportLesson,
  pickSupportedMimeType,
} from './export';

function makeExportLesson(): LessonDefinition {
  return {
    id: 'L01',
    unitId: 'U01',
    title: 'Whole numbers',
    shortDescription: 'Whole numbers',
    prerequisiteLessonIds: [],
    instructionalMs: 2000,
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
      startMs: i === 0 ? 0 : 1200 + (i - 1) * 100,
      endMs: i === 0 ? 1200 : 1200 + i * 100,
      objectiveIds: ['L01-A'],
      blocks: [{ kind: 'paragraph' as const, text: 'Count books' }],
      visual: { renderer: 'manipulative' as const, frames: [] },
      cueIds: [],
      gateIds: [],
    })) as unknown as LessonDefinition['scenes'],
    cues: [],
    gates: [],
    workedExamples: [],
    practiceGeneratorIds: [],
    manipulatives: [],
    misconceptions: [],
    transcript: [],
    extensionNotes: [],
  };
}

function makeSplitCueLesson(): LessonDefinition {
  const lesson = makeExportLesson();
  return {
    ...lesson,
    scenes: lesson.scenes.map((scene, index) =>
      index === 0
        ? { ...scene, endMs: 600 }
        : index === 1
          ? { ...scene, startMs: 600 }
          : scene,
    ) as unknown as LessonDefinition['scenes'],
    cues: [
      {
        id: 'L01-s1-c1',
        lessonId: 'L01',
        sceneId: 'L01-s1',
        startMs: 0,
        endMs: 1200,
        text: 'Count books.',
        style: 'warm',
        sfx: null,
        spokenTextHash: 'a'.repeat(64),
      },
    ],
  };
}

const BASE_SPEC: ExportSpec = {
  lessonId: 'L01',
  contentVersion: '1.0.0',
  baseStartMs: 0,
  baseEndMs: 2000,
  fps: 15,
  width: 1280,
  height: 720,
  speed: 1,
  audio: 'silent',
  voice: 'marin',
  music: 'off',
  soundEffects: false,
  captions: true,
};

test('narrated export starts its AudioContext from the initiating gesture', async () => {
  const calls: string[] = [];
  const context = {
    state: 'suspended' as AudioContextState,
    resume: async () => {
      calls.push('resume');
      context.state = 'running';
    },
  };

  const ready = beginAudioContextResume(context as unknown as AudioContext);
  assert.deepEqual(calls, ['resume']);
  assert.equal(await ready, true);

  const closed = {
    state: 'closed' as AudioContextState,
    resume: async () => {},
  } as unknown as AudioContext;
  assert.equal(await beginAudioContextResume(closed), false);
});

test('narrated export schedules one source when a cue crosses a scene boundary', async () => {
  const lesson = makeSplitCueLesson();
  const sourceStarts: { at: number; offset: number }[] = [];
  let contextState: AudioContextState = 'suspended';
  const fakeSource = () => ({
    buffer: null,
    playbackRate: { value: 1 },
    connect() {},
    disconnect() {},
    stop() {},
    start(at: number, offset: number) {
      sourceStarts.push({ at, offset });
    },
  });
  const audioContext = {
    get state() {
      return contextState;
    },
    currentTime: 0,
    destination: {},
    resume: async () => {
      contextState = 'running';
    },
    decodeAudioData: async () => ({ duration: 1.5 }),
    createBufferSource: fakeSource,
    createMediaStreamDestination: () => ({
      stream: { getAudioTracks: () => [] },
    }),
    close: async () => {},
  } as unknown as AudioContext;

  const originalMediaStream = globalThis.MediaStream;
  globalThis.MediaStream = class FakeMediaStream {
    getTracks() {
      return [{ stop() {} }];
    }
  } as unknown as typeof MediaStream;

  try {
    const result = await exportLesson(
      lesson,
      {
        ...BASE_SPEC,
        baseStartMs: 600,
        baseEndMs: 1200,
        audio: 'cached-openai',
      },
      new AbortController().signal,
      () => {},
      {
        fetcher: (async () =>
          Response.json({ audioBase64: 'AQ==' })) as typeof fetch,
        isTypeSupported: () => true,
        createCanvas: () =>
          ({
            getContext: () => ({ clearRect() {}, drawImage() {} }),
            captureStream: () => ({ getVideoTracks: () => [{ stop() {} }] }),
          }) as unknown as HTMLCanvasElement,
        createAudioContext: () => audioContext,
        createRecorder: () => {
          const recorder = {
            state: 'recording' as RecordingState,
            ondataavailable: null as ((event: { data: Blob }) => void) | null,
            onstop: null as (() => void) | null,
            onerror: null as (() => void) | null,
            start() {},
            stop() {
              recorder.state = 'inactive';
              recorder.ondataavailable?.({
                data: new Blob([new Uint8Array([1])], { type: 'video/webm' }),
              });
              recorder.onstop?.();
            },
          };
          return recorder as unknown as MediaRecorder;
        },
        decodeSvgToDrawable: async () => ({
          drawable: {} as CanvasImageSource,
          cleanup: () => {},
        }),
        isDocumentHidden: () => false,
        waitMs: async () => {},
      },
    );

    assert.equal(result.status, 'complete');
    assert.equal(sourceStarts.length, 1);
    assert.deepEqual(sourceStarts[0], { at: 0, offset: 0.75 });
  } finally {
    globalThis.MediaStream = originalMediaStream;
  }
});

test('export filename, MIME fallback, unsupported check, empty-blob rejection, and track cleanup', async () => {
  const lesson = makeExportLesson();
  assert.equal(
    buildExportFilename(lesson, BASE_SPEC),
    'Studytomy Portal - L01 - v1.0.0-full.webm',
  );
  assert.equal(
    buildExportFilename(lesson, {
      ...BASE_SPEC,
      baseStartMs: 0,
      baseEndMs: 1200,
    }),
    'Studytomy Portal - L01 - v1.0.0-scene-1.webm',
  );
  assert.equal(
    buildExportFilename(lesson, {
      ...BASE_SPEC,
      baseStartMs: 100,
      baseEndMs: 1500,
    }),
    'Studytomy Portal - L01 - v1.0.0-preview.webm',
  );

  assert.equal(
    pickSupportedMimeType((m) => m === 'video/webm;codecs=vp8,opus'),
    'video/webm;codecs=vp8,opus',
  );
  assert.equal(
    pickSupportedMimeType(() => false),
    null,
  );

  const states: ExportState[] = [];
  const unsupported = await exportLesson(
    lesson,
    BASE_SPEC,
    new AbortController().signal,
    (s) => states.push(s),
    { isTypeSupported: () => false },
  );
  assert.equal(unsupported.status, 'failed');
  if (unsupported.status === 'failed') {
    assert.equal(unsupported.code, 'UNSUPPORTED');
  }

  // Mocked successful export vs empty-blob rejection and track cleanup
  let trackStopped = false;
  const origMediaStream = globalThis.MediaStream;
  globalThis.MediaStream = class FakeMediaStream {
    getTracks() {
      return [
        {
          stop: () => {
            trackStopped = true;
          },
        },
      ];
    }
  } as unknown as typeof MediaStream;

  try {
    const mockCanvas = (size: number) =>
      ({
        getContext: () => ({
          clearRect: () => {},
          drawImage: () => {},
        }),
        captureStream: () => ({
          getVideoTracks: () => [
            {
              stop: () => {
                trackStopped = true;
              },
            },
          ],
        }),
        _size: size,
      }) as unknown as HTMLCanvasElement;

    const makeRecorder = (chunkSize: number) => {
      const rec = {
        state: 'recording' as RecordingState,
        ondataavailable: null as ((ev: { data: Blob }) => void) | null,
        onstop: null as (() => void) | null,
        onerror: null as (() => void) | null,
        start() {},
        stop() {
          rec.state = 'inactive';
          if (chunkSize > 0) {
            rec.ondataavailable?.({
              data: new Blob([new Uint8Array(chunkSize)], {
                type: 'video/webm',
              }),
            });
          }
          rec.onstop?.();
        },
      };
      return rec as unknown as MediaRecorder;
    };

    const okRes = await exportLesson(
      lesson,
      { ...BASE_SPEC, speed: 1 },
      new AbortController().signal,
      () => {},
      {
        isTypeSupported: (m) => m === 'video/webm',
        createCanvas: () => mockCanvas(128),
        createRecorder: () => makeRecorder(256),
        decodeSvgToDrawable: async () => ({
          drawable: {} as CanvasImageSource,
          cleanup: () => {},
        }),
        isDocumentHidden: () => false,
        waitMs: async () => {},
      },
    );
    assert.equal(okRes.status, 'complete');
    assert.equal(trackStopped, true);

    const emptyRes = await exportLesson(
      lesson,
      BASE_SPEC,
      new AbortController().signal,
      () => {},
      {
        isTypeSupported: (m) => m === 'video/webm',
        createCanvas: () => mockCanvas(0),
        createRecorder: () => makeRecorder(0),
        decodeSvgToDrawable: async () => ({
          drawable: {} as CanvasImageSource,
          cleanup: () => {},
        }),
        isDocumentHidden: () => false,
        waitMs: async () => {},
      },
    );
    assert.equal(emptyRes.status, 'failed');
    if (emptyRes.status === 'failed') {
      assert.equal(emptyRes.code, 'RECORD_FAILED');
    }
  } finally {
    globalThis.MediaStream = origMediaStream;
  }
});
