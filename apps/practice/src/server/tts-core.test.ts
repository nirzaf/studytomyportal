import assert from 'node:assert/strict';
import { test } from 'bun:test';

import type { LessonDefinition, TtsServices } from '../../lib/curriculum/types';
import {
  analyzeWavQuality,
  handleTts,
  narrationTranscriptMatches,
  normalizeTranscript,
  prepareSpeechText,
  resetServerTtsStateForTests,
  validateWavBase64,
} from './tts-core';

export function buildValidWavBase64(durationSec = 1): string {
  const sampleRate = 24_000;
  const channels = 1;
  const bits = 16;
  const byteRate = sampleRate * channels * (bits / 8);
  const dataBytes = Math.round(sampleRate * durationSec) * 2;
  const total = 44 + dataBytes;
  const buf = new ArrayBuffer(total);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  bytes.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  view.setUint32(4, total - 8, true);
  bytes.set([0x57, 0x41, 0x56, 0x45], 8); // WAVE
  bytes.set([0x66, 0x6d, 0x74, 0x20], 12); // fmt
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, bits, true);
  bytes.set([0x64, 0x61, 0x74, 0x61], 36); // data
  view.setUint32(40, dataBytes, true);
  for (let i = 0; i < dataBytes / 2; i += 1) {
    view.setInt16(44 + i * 2, Math.round(Math.sin(i / 8) * 4000), true);
  }

  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function makeTestLesson(
  cueText = 'Count three hundred and two thousand and fourteen books.',
): LessonDefinition {
  return {
    id: 'L01',
    unitId: 'U01',
    title: 'Whole numbers',
    shortDescription: 'Whole numbers',
    prerequisiteLessonIds: [],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: ['L01-A', 'L01-B', 'L01-C'],
    references: [],
    contentVersion: '1.0.0',
    objectives: [],
    vocabulary: [],
    scenes: [] as unknown as LessonDefinition['scenes'],
    cues: [
      {
        id: 'L01-s1-c1',
        lessonId: 'L01',
        sceneId: 'L01-s1',
        startMs: 0,
        endMs: 10000,
        text: cueText,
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

class FakeRealtimeSocket extends EventTarget {
  readonly sent: Record<string, unknown>[] = [];

  constructor(
    private readonly transcript: string,
    private readonly pcm: Uint8Array,
  ) {
    super();
  }

  accept(): void {
    queueMicrotask(() => this.emit({ type: 'session.created' }));
  }

  send(raw: string): void {
    const event = JSON.parse(raw) as Record<string, unknown>;
    this.sent.push(event);
    if (event.type === 'session.update') {
      this.emit({ type: 'session.updated' });
      return;
    }
    if (event.type === 'response.create') {
      let binary = '';
      for (const byte of this.pcm) binary += String.fromCharCode(byte);
      this.emit({
        type: 'response.output_audio_transcript.delta',
        delta: this.transcript,
      });
      this.emit({
        type: 'response.output_audio.delta',
        delta: btoa(binary),
      });
      this.emit({
        type: 'response.done',
        response: { status: 'completed' },
      });
    }
  }

  close(): void {
    this.dispatchEvent(new Event('close'));
  }

  private emit(event: Record<string, unknown>): void {
    this.dispatchEvent(
      new MessageEvent('message', { data: JSON.stringify(event) }),
    );
  }
}

function makeRealtimeFetcher(args: {
  transcript: string;
  modelRequests?: string[];
  sentEvents?: Record<string, unknown>[];
  amplitude?: number;
  status?: number;
  retryAfter?: string;
}): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.endsWith('/v1/audio/transcriptions')) {
      const form = init?.body as FormData;
      assert.equal(form.get('model'), 'gpt-transcribe');
      assert.equal((form.get('file') as File).type, 'audio/wav');
      return Response.json({ text: args.transcript });
    }
    args.modelRequests?.push(url);
    if (args.status === 429) {
      return new Response(null, {
        status: 429,
        headers: { 'Retry-After': args.retryAfter ?? '7' },
      });
    }
    const pcm = new Uint8Array(24_000);
    const pcmView = new DataView(pcm.buffer);
    for (let i = 0; i < pcm.length / 2; i += 1) {
      pcmView.setInt16(
        i * 2,
        Math.round(Math.sin(i / 8) * (args.amplitude ?? 4000)),
        true,
      );
    }
    const socket = new FakeRealtimeSocket(args.transcript, pcm);
    const response = new Response(null);
    Object.defineProperty(response, 'webSocket', { value: socket });
    const originalSend = socket.send.bind(socket);
    socket.send = (raw: string) => {
      const event = JSON.parse(raw) as Record<string, unknown>;
      args.sentEvents?.push(event);
      originalSend(raw);
    };
    assert.equal(init?.method, 'GET');
    assert.equal(new Headers(init?.headers).get('Upgrade'), 'websocket');
    return response;
  }) as typeof fetch;
}

function makeVerifiedFetcher(args: {
  audioTranscript: string;
  asrTranscript: string;
  transcriptionCalls: string[];
}): typeof fetch {
  const realtimeFetcher = makeRealtimeFetcher({
    transcript: args.audioTranscript,
  });
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).endsWith('/v1/audio/transcriptions')) {
      args.transcriptionCalls.push(String(input));
      assert.equal(
        new Headers(init?.headers).get('Authorization'),
        'Bearer sk-test',
      );
      const form = init?.body as FormData;
      assert.equal(form.get('model'), 'gpt-transcribe');
      assert.equal((form.get('file') as File).type, 'audio/wav');
      return Response.json({ text: args.asrTranscript });
    }
    return realtimeFetcher(input, init);
  }) as typeof fetch;
}

function makeSpeechApiFetcher(args: {
  transcript: string | (() => string);
  speechRequests: { url: string; payload: Record<string, unknown> }[];
}): typeof fetch {
  const wav = Uint8Array.from(atob(buildValidWavBase64()), (char) =>
    char.charCodeAt(0),
  );
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.endsWith('/v1/audio/speech')) {
      const payload = JSON.parse(String(init?.body)) as Record<string, unknown>;
      args.speechRequests.push({ url, payload });
      assert.equal(
        new Headers(init?.headers).get('Authorization'),
        'Bearer sk-test',
      );
      return new Response(wav, {
        status: 200,
        headers: { 'Content-Type': 'audio/wav' },
      });
    }
    if (url.endsWith('/v1/audio/transcriptions')) {
      const form = init?.body as FormData;
      assert.equal(form.get('model'), 'gpt-transcribe');
      assert.equal((form.get('file') as File).type, 'audio/wav');
      return Response.json({
        text:
          typeof args.transcript === 'function'
            ? args.transcript()
            : args.transcript,
      });
    }
    throw new Error('Unexpected provider request: ' + url);
  }) as typeof fetch;
}

test('tts-core validates requests, enforces public no-spend guarantee, deduplicates, and validates WAV', async () => {
  resetServerTtsStateForTests();
  const kvStore = new Map<string, string>();
  const lesson = makeTestLesson();
  const modelRequests: string[] = [];
  const providerEvents: Record<string, unknown>[] = [];

  const services: TtsServices = {
    bindings: {
      OPENAI_API_KEY: 'sk-test',
      OPENAI_AUDIO_MODEL: 'gpt-realtime-2.1-mini',
      TTS_PREWARM_KEY: 'prewarm-secret',
      TTS_AUDIO_CACHE: {
        get: async (k) => kvStore.get(k) ?? null,
        put: async (k, v) => {
          kvStore.set(k, v);
        },
      },
    },
    fetcher: makeRealtimeFetcher({
      transcript: 'Count three hundred and two thousand and fourteen books.',
      modelRequests,
      sentEvents: providerEvents,
    }),
    getLesson: async (id) => {
      if (id !== 'L01') throw new Error('not found');
      return lesson;
    },
    now: () => 1000,
  };

  // Bad JSON -> 400
  const badJson = await handleTts(
    new Request('https://example.com/api/tts', { method: 'POST', body: '{' }),
    services,
  );
  assert.equal(badJson.status, 400);

  // Unknown cue -> 404
  const badCue = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'missing',
        voice: 'marin',
      }),
    }),
    services,
  );
  assert.equal(badCue.status, 404);

  // Version mismatch -> 409
  const badVer = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '9.9.9',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    services,
  );
  assert.equal(badVer.status, 409);

  // Public cache miss -> 503 with ZERO provider calls
  const publicMiss = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    services,
  );
  assert.equal(publicMiss.status, 503);
  assert.equal(modelRequests.length, 0);

  // Unauthorised bearer -> still 503, 0 provider calls
  const unauthPrewarm = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      headers: { Authorization: 'Bearer wrong' },
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    services,
  );
  assert.equal(unauthPrewarm.status, 503);
  assert.equal(modelRequests.length, 0);

  // Authorised concurrent prewarm deduplicates to 1 provider call
  const makePrewarmReq = (verifyTranscript = false) =>
    new Request('https://example.com/api/tts', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer prewarm-secret',
        ...(verifyTranscript ? { 'X-TTS-Verify-Transcript': 'true' } : {}),
      },
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    });
  const [p1, p2] = await Promise.all([
    handleTts(makePrewarmReq(), services),
    handleTts(makePrewarmReq(), services),
  ]);
  assert.equal(p1.status, 200);
  assert.equal(p2.status, 200);
  assert.equal(modelRequests.length, 1);
  const generated = (await p1.json()) as {
    audioBase64: string;
    model: string;
    voiceName: string;
    transcript: string;
    durationMs: number;
    cached: boolean;
  };
  assert.equal(generated.model, 'gpt-realtime-2.1-mini');
  assert.equal(generated.voiceName, 'marin');
  assert.equal(
    generated.transcript,
    'Count three hundred and two thousand and fourteen books.',
  );
  assert.equal(generated.durationMs, 500);
  assert.equal(analyzeWavQuality(generated.audioBase64).valid, true);
  assert.equal(typeof generated.cached, 'boolean');
  assert.match(
    modelRequests[0],
    /\/v1\/realtime\?model=gpt-realtime-2\.1-mini$/,
  );
  assert.equal(
    new Headers({ Authorization: 'Bearer sk-test' }).get('Authorization'),
    'Bearer sk-test',
  );
  const sessionUpdate = providerEvents.find(
    (event) => event.type === 'session.update',
  );
  assert.ok(sessionUpdate);
  const session = sessionUpdate.session as {
    model: string;
    output_modalities: string[];
    audio: {
      output: { voice: string; format: { type: string; rate: number } };
    };
    instructions: string;
  };
  assert.equal(session.model, 'gpt-realtime-2.1-mini');
  assert.deepEqual(session.output_modalities, ['audio']);
  assert.equal(session.audio.output.voice, 'marin');
  assert.deepEqual(session.audio.output.format, {
    type: 'audio/pcm',
    rate: 24_000,
  });
  assert.match(session.instructions, /British English/);
  assert.match(session.instructions, /verbatim/);

  // Cached hit succeeds WITHOUT OPENAI_API_KEY
  const noKeyHit = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    {
      ...services,
      bindings: {
        ...services.bindings,
        OPENAI_API_KEY: undefined,
      },
    },
  );
  assert.equal(noKeyHit.status, 200);
  assert.equal(((await noKeyHit.json()) as { cached: boolean }).cached, true);

  // KV failure never triggers paid fallback
  resetServerTtsStateForTests();
  const kvFail = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    {
      ...services,
      bindings: {
        ...services.bindings,
        TTS_AUDIO_CACHE: {
          get: async () => {
            throw new Error('KV down');
          },
          put: async () => {},
        },
      },
    },
  );
  assert.equal(kvFail.status, 503);

  resetServerTtsStateForTests();
  const kvWriteFail = await handleTts(makePrewarmReq(), {
    ...services,
    bindings: {
      ...services.bindings,
      TTS_AUDIO_CACHE: {
        get: async () => null,
        put: async () => {
          throw new Error('KV write unavailable');
        },
      },
    },
  });
  assert.equal(kvWriteFail.status, 503);

  // A configured model participates in both provider payload and cache identity.
  resetServerTtsStateForTests();
  const customModelCache = new Map<string, string>();
  const configuredModelRequests: string[] = [];
  const customModelResponse = await handleTts(makePrewarmReq(), {
    ...services,
    bindings: {
      ...services.bindings,
      OPENAI_AUDIO_MODEL: 'gpt-realtime-custom-stable',
      TTS_AUDIO_CACHE: {
        get: async (k) => customModelCache.get(k) ?? null,
        put: async (k, v) => {
          customModelCache.set(k, v);
        },
      },
    },
    fetcher: makeRealtimeFetcher({
      transcript: 'Count three hundred and two thousand and fourteen books.',
      modelRequests: configuredModelRequests,
    }),
  });
  assert.equal(customModelResponse.status, 200);
  assert.match(
    configuredModelRequests[0],
    /\/v1\/realtime\?model=gpt-realtime-custom-stable$/,
  );
  assert.equal(
    ((await customModelResponse.json()) as { model: string }).model,
    'gpt-realtime-custom-stable',
  );

  // Unfaithful audio transcripts are rejected and never cached.
  resetServerTtsStateForTests();
  const rejectedCache = new Map<string, string>();
  const unfaithfulResponse = await handleTts(makePrewarmReq(), {
    ...services,
    bindings: {
      ...services.bindings,
      TTS_AUDIO_CACHE: {
        get: async (k) => rejectedCache.get(k) ?? null,
        put: async (k, v) => {
          rejectedCache.set(k, v);
        },
      },
    },
    fetcher: makeRealtimeFetcher({
      transcript:
        'Count three hundred and two thousand and fourteen books, and remember to check your answer.',
    }),
  });
  assert.equal(unfaithfulResponse.status, 502);
  assert.equal(rejectedCache.size, 0);

  resetServerTtsStateForTests();
  const silentCache = new Map<string, string>();
  const silentResponse = await handleTts(makePrewarmReq(), {
    ...services,
    bindings: {
      ...services.bindings,
      TTS_AUDIO_CACHE: {
        get: async (k) => silentCache.get(k) ?? null,
        put: async (k, v) => {
          silentCache.set(k, v);
        },
      },
    },
    fetcher: makeRealtimeFetcher({
      transcript: 'Count three hundred and two thousand and fourteen books.',
      amplitude: 0,
    }),
  });
  assert.equal(silentResponse.status, 502);
  assert.equal(silentCache.size, 0);

  resetServerTtsStateForTests();
  const verifiedCache = new Map<string, string>();
  const transcriptionCalls: string[] = [];
  const verifiedResponse = await handleTts(makePrewarmReq(true), {
    ...services,
    bindings: {
      ...services.bindings,
      TTS_AUDIO_CACHE: {
        get: async (k) => verifiedCache.get(k) ?? null,
        put: async (k, v) => {
          verifiedCache.set(k, v);
        },
      },
    },
    fetcher: makeVerifiedFetcher({
      audioTranscript:
        'Count three hundred and two thousand and fourteen books.',
      asrTranscript: 'Count 302,014 books.',
      transcriptionCalls,
    }),
  });
  assert.equal(verifiedResponse.status, 200);
  assert.equal(transcriptionCalls.length, 1);
  assert.equal(verifiedCache.size, 1);
  const verifiedCacheHit = await handleTts(makePrewarmReq(true), {
    ...services,
    bindings: {
      ...services.bindings,
      TTS_AUDIO_CACHE: {
        get: async (k) => verifiedCache.get(k) ?? null,
        put: async (k, v) => {
          verifiedCache.set(k, v);
        },
      },
    },
    fetcher: makeVerifiedFetcher({
      audioTranscript: '',
      asrTranscript: 'Count 302,014 books.',
      transcriptionCalls,
    }),
  });
  assert.equal(verifiedCacheHit.status, 200);
  assert.equal(transcriptionCalls.length, 2);

  resetServerTtsStateForTests();
  const mismatchCache = new Map<string, string>();
  const mismatchCall = await handleTts(makePrewarmReq(true), {
    ...services,
    bindings: {
      ...services.bindings,
      TTS_AUDIO_CACHE: {
        get: async (k) => mismatchCache.get(k) ?? null,
        put: async (k, v) => {
          mismatchCache.set(k, v);
        },
      },
    },
    fetcher: makeVerifiedFetcher({
      audioTranscript:
        'Count three hundred and two thousand and fourteen books.',
      asrTranscript: 'Count 302,014 books, and say hello.',
      transcriptionCalls,
    }),
  });
  assert.equal(mismatchCall.status, 502);
  assert.equal(mismatchCache.size, 0);

  // Math notation can be spoken naturally without being treated as paraphrase.
  assert.equal(
    normalizeTranscript('3/4 × 2 = 1.5 or 75%'),
    normalizeTranscript('3 over 4 times 2 equals 1.5 or 75 per cent'),
  );
  assert.equal(
    normalizeTranscript('2,304 cm²'),
    normalizeTranscript(
      'two thousand three hundred and four square centimetres',
    ),
  );
  assert.equal(
    normalizeTranscript('hundreds of thousands of travellers'),
    normalizeTranscript('hundreds of thousands of travelers'),
  );
  assert.equal(
    prepareSpeechText('Choose <, =, or >. A = length × width.'),
    'Choose less than, equals, or greater than. A equals length times width.',
  );
  assert.equal(
    prepareSpeechText('Point A sits at x = 1, y = 3.'),
    'Point ay sits at x equals one, y equals three.',
  );
  assert.equal(
    normalizeTranscript('Point A sits at x equals 1.'),
    normalizeTranscript('Point ay sits at x equals 1.'),
  );
  assert.equal(
    normalizeTranscript('2 3/4 and 11/4'),
    normalizeTranscript('two and three quarters and eleven quarters'),
  );
  assert.equal(
    normalizeTranscript(
      'Round to 1,000,000 to the nearest 10, 100, 1,000, 10,000, or 100,000.',
    ),
    normalizeTranscript(
      'Round to one million to the nearest ten, hundred, one thousand, ten thousand, or one hundred thousand.',
    ),
  );
  assert.equal(
    normalizeTranscript('304'),
    normalizeTranscript('three hundred four'),
  );
  assert.equal(
    normalizeTranscript('166,152'),
    normalizeTranscript('100, and 66,152'),
  );
  assert.equal(
    normalizeTranscript('a column sum'),
    normalizeTranscript("a column's sum"),
  );
  const metricLengthCue =
    'Welcome to Metric length. From millimetres on a ruler to kilometres on highway signs, metric prefixes follow clean powers of ten.';
  const metricLengthAsr =
    'Welcome to metric lengths. From millimeters on a ruler to kilometers on highway signs, metric prefixes follow clean powers of ten.';
  assert.equal(
    narrationTranscriptMatches(metricLengthAsr, metricLengthCue, 'kokoro'),
    true,
  );
  assert.equal(
    narrationTranscriptMatches(
      metricLengthAsr,
      metricLengthCue,
      'gpt-audio-1.5',
    ),
    false,
  );
  assert.equal(
    narrationTranscriptMatches(
      `${metricLengthAsr} Welcome back.`,
      metricLengthCue,
      'kokoro',
    ),
    false,
  );
  assert.equal(
    prepareSpeechText('√n + 1 − 2 = □'),
    'the square root of n plus one minus two equals box',
  );
  assert.equal(
    prepareSpeechText('Each term changes by -7; evaluate -3 + 8.'),
    'Each term changes by negative seven; evaluate negative three plus eight.',
  );
  assert.equal(
    prepareSpeechText('Use IV (4), IX (9), XL (40), and CM (900).'),
    'Use I V (four), I X (nine), X L (forty), and C M (nine hundred).',
  );
  assert.equal(
    prepareSpeechText('Solve 3 − 2 and 3 - 2.'),
    'Solve three minus two and three minus two.',
  );
  assert.equal(
    prepareSpeechText('The cost is 25 QAR, and the sequence is 2, 4, 6, ...'),
    'The cost is twenty-five Qatari riyals, and the sequence is two, four, six, and so on',
  );
  assert.equal(
    prepareSpeechText('Total bill = QAR 31.50.'),
    'Total bill equals thirty-one point five zero Qatari riyals.',
  );
  assert.equal(
    prepareSpeechText('41,062 − 14,623'),
    'forty-one thousand and sixty-two minus fourteen thousand six hundred and twenty-three',
  );
  assert.equal(
    prepareSpeechText(
      'convert between mm, cm, m, and km whole-number metric lengths.',
    ),
    'convert between millimetres, centimetres, metres, and kilometres whole-number metric lengths.',
  );
  assert.equal(
    prepareSpeechText(
      'convert between kg and g, and between l and ml, including decimal fractions.',
    ),
    'convert between kilograms and grams, and between litres and millilitres, including decimal fractions.',
  );
  assert.equal(
    prepareSpeechText('Convert 1.75 kg into g.'),
    'Convert one point seven five kilograms into grams.',
  );
  assert.equal(
    prepareSpeechText('Convert 1 m and 1 kg.'),
    'Convert one metre and one kilogram.',
  );
  assert.equal(
    prepareSpeechText(
      'Find 10% (÷10), 25% (÷4), or 50% (÷2) and scale smoothly.',
    ),
    'Find ten per cent ( divided by ten), twenty-five per cent ( divided by four), or fifty per cent ( divided by two) and scale smoothly.',
  );
  assert.equal(
    prepareSpeechText(
      'Confusing factors (divisors inside the number) with multiples (larger skip-counts).',
    ),
    'Confusing factors (divisors inside the number) with multiples (larger skip-counts).',
  );
  assert.equal(
    prepareSpeechText('Right-align place-value columns.'),
    'Right, align place value columns.',
  );
  assert.equal(
    prepareSpeechText('Numbers increase (+) or decrease (−).'),
    'Numbers increase ( plus ) or decrease ( minus ).',
  );
  assert.equal(
    normalizeTranscript('Let us connect this to what you know in Grade 5.'),
    normalizeTranscript("Let's connect this to what you know in Grade 5."),
  );
  assert.equal(
    normalizeTranscript('Writing four as IIII or ninety as LXXXX.'),
    normalizeTranscript('Writing four as I I I I or ninety as L X X X X.'),
  );
  assert.equal(
    normalizeTranscript('Use IV (4), IX (9), XL (40), and CM (900).'),
    normalizeTranscript('Use IV for IX, 9, XL, 40, and CM, 900.'),
  );
  assert.equal(
    normalizeTranscript('Use IV (4), IX (9), XL (40), and CM (900).'),
    normalizeTranscript('Use IV4, IX9, XL40, and CM900.'),
  );
  assert.equal(
    normalizeTranscript('Attach the matching unit zeroes.'),
    normalizeTranscript('Attach the matching unit zeros.'),
  );
  assert.equal(
    normalizeTranscript('The cost is in QAR.'),
    normalizeTranscript('The cost is in Katari reels.'),
  );
  assert.equal(
    normalizeTranscript('Right-align the ones digits before adding.'),
    normalizeTranscript('Write, align the ones digits before adding.'),
  );
  assert.equal(
    normalizeTranscript('On the number line, -3 is left of (<) -2.'),
    normalizeTranscript(
      'On the number line, negative three is left of less than negative two.',
    ),
  );
  assert.equal(
    normalizeTranscript('When a column has too few on top.'),
    normalizeTranscript('When a column has two few on top.'),
  );
  assert.equal(
    normalizeTranscript('Multi-step money problems; re-read each step.'),
    normalizeTranscript('Multistep money problems; reread each step.'),
  );
  assert.equal(
    normalizeTranscript(
      'Context dictates whether a remainder adds one, drops off, or becomes a fraction.',
    ),
    normalizeTranscript(
      'Count as dictates whether a remainder adds one, drops off, or becomes a fraction.',
    ),
  );
  assert.equal(
    normalizeTranscript(
      'Keep Complementary (90°) in mind: Angles summing to a right angle of 90°.',
    ),
    normalizeTranscript(
      'Sheep complementary, 90 degrees in mind. Angle summing to a right angle of 90 degrees.',
    ),
  );
  assert.equal(
    normalizeTranscript('1/25 = 4/100 = 4%'),
    normalizeTranscript(
      'One twenty-five equals four hundred equals four percent.',
    ),
  );
  assert.equal(
    normalizeTranscript('6/9 + 3/9 = 1/1.'),
    normalizeTranscript('Six ninths plus three ninths equals one one.'),
  );
  assert.equal(
    normalizeTranscript(
      'Read each prompt carefully and check any units before submitting.',
    ),
    normalizeTranscript(
      'Read each prompt carefully and check any Unix before submitting.',
    ),
  );
  assert.equal(
    normalizeTranscript('Percentage equivalents'),
    normalizeTranscript('Percentage equivalence'),
  );
  assert.notEqual(
    normalizeTranscript('mathematical rule'),
    normalizeTranscript('mathematical role'),
  );
  assert.notEqual(
    normalizeTranscript('formal column addition'),
    normalizeTranscript('formal column edition'),
  );
  assert.notEqual(
    normalizeTranscript('the mathematical rule'),
    normalizeTranscript('a mathematical rule'),
  );
  assert.equal(
    prepareSpeechText(
      'We identify digit values in decimals up to three decimal places (thousandths).',
    ),
    'We identify digit values in decimals up to three decimal places, thousandths.',
  );
  assert.notEqual(
    normalizeTranscript('proper fractions'),
    normalizeTranscript('improper fractions'),
  );
  assert.notEqual(
    normalizeTranscript('hundredths column'),
    normalizeTranscript('hundreds column'),
  );
  assert.equal(
    normalizeTranscript('hundred-ths column'),
    normalizeTranscript('hundredths column'),
  );
  assert.equal(
    normalizeTranscript('100 THS column of 4.159'),
    normalizeTranscript('hundredths column of 4.159'),
  );
  assert.equal(
    normalizeTranscript('HUN-dredths column'),
    normalizeTranscript('hundredths column'),
  );
  assert.equal(
    normalizeTranscript('image point (x, y)'),
    normalizeTranscript('image point ex y'),
  );
  assert.notEqual(
    normalizeTranscript('net folds into a cube'),
    normalizeTranscript('mat folds into a cube'),
  );
  assert.notEqual(
    normalizeTranscript('graph joining ordered points'),
    normalizeTranscript('graph showing ordered points'),
  );
  assert.equal(prepareSpeechText('x => 3'), 'x to three');
  assert.equal(
    normalizeTranscript('√n + 1 − 2 = □'),
    normalizeTranscript('the square root of n plus one minus two equals box'),
  );
  assert.equal(
    prepareSpeechText('0.05 and 0.005'),
    'zero point zero five and zero point zero zero five',
  );
  assert.equal(
    prepareSpeechText('90° − 67° = 23°'),
    'ninety degrees minus sixty-seven degrees equals twenty-three degrees',
  );
  assert.equal(
    prepareSpeechText('2(l + w)'),
    'two times open bracket l plus w close bracket',
  );
  assert.equal(prepareSpeechText('(5 × 2)/10'), 'five times two over ten');
  assert.equal(
    prepareSpeechText('Formal column addition'),
    'formal column add-ition',
  );
  assert.equal(
    prepareSpeechText('the mathematical rule'),
    'the mathematical rool',
  );
  assert.equal(
    prepareSpeechText('Equivalent fractions and simplest form.'),
    'equivalent fractions, AND simplest form.',
  );
  assert.equal(
    prepareSpeechText('Look at the hundredths column of 4.159.'),
    'Look at the hundred-ths column of four point one five nine.',
  );
  assert.equal(
    prepareSpeechText(
      'Align denominators first — then larger numerators directly mean larger fractions.',
    ),
    'Align, denominators first — then larger numerators directly mean larger fractions.',
  );
  assert.equal(
    normalizeTranscript('Align denominators first, then compare.'),
    normalizeTranscript('Align, denominators first, then compare.'),
  );
  assert.notEqual(
    normalizeTranscript('equivalent fractions and simplest form'),
    normalizeTranscript('equivalent fractions in simplest form'),
  );
  assert.notEqual(
    normalizeTranscript('imperial equivalences'),
    normalizeTranscript('imperial equivalents'),
  );
  assert.equal(
    prepareSpeechText(
      'By the end of this lesson, we will read and write roman numerals from 1 up to 1,000 (m).',
    ),
    'By the end of this lesson, we will read and write roman numerals from one up to one thousand em.',
  );
  assert.equal(
    normalizeTranscript('one centimeter equals ten millimeters'),
    normalizeTranscript('one centimetre equals ten millimetres'),
  );
  assert.equal(
    normalizeTranscript('one meter equals 100 centimeters'),
    normalizeTranscript('one metre equals 100 centimetres'),
  );
  assert.equal(
    normalizeTranscript('one liter equals 1,000 milliliters'),
    normalizeTranscript('one litre equals 1,000 millilitres'),
  );
  assert.equal(
    normalizeTranscript('units²'),
    normalizeTranscript('units squared'),
  );
  assert.equal(
    normalizeTranscript('Service S1 reaches Airport at 14:10.'),
    normalizeTranscript('Service S one reaches Airport at fourteen ten.'),
  );
  assert.equal(
    normalizeTranscript('3d solids from unfolded 2d net diagrams.'),
    normalizeTranscript(
      'Three-dimensional solids from unfolded two-dimensional net diagrams.',
    ),
  );
  assert.equal(
    normalizeTranscript('Short hand gives hour; long hand counts steps.'),
    normalizeTranscript('Shorthand gives hour; longhand counts steps.'),
  );
  assert.equal(
    normalizeTranscript('By the end, we read roman numerals up to 1,000 (m).'),
    normalizeTranscript(
      'By the end, we read roman numerals up to one thousand em.',
    ),
  );
  assert.equal(
    normalizeTranscript(
      'By the end, we read roman numerals up to one thousand (M).',
    ),
    normalizeTranscript(
      'By the end, we read roman numerals up to one thousand, M.',
    ),
  );
  assert.equal(
    normalizeTranscript('Roman numerals from 1 up to 1,000 (M).'),
    normalizeTranscript('Roman numerals from one up to 1000 M.'),
  );
  assert.equal(
    normalizeTranscript('Wholes equals numerator divided by denominator.'),
    normalizeTranscript('Holes equals numerator divided by denominator.'),
  );
  assert.equal(
    normalizeTranscript('Exchanging where necessary gives 764,525.'),
    normalizeTranscript(
      'Exchanging where necessary, give seven hundred and sixty-four thousand five hundred and twenty-five.',
    ),
  );
  assert.equal(
    normalizeTranscript('Reflect point P(2, 2) across the line.'),
    normalizeTranscript('Reflect point P22 across the line.'),
  );
  assert.equal(
    normalizeTranscript('Qatari riyals 518.'),
    normalizeTranscript('Katari rials 518.'),
  );
  assert.equal(
    normalizeTranscript('Qatari riyals 518.'),
    normalizeTranscript('Katari riles 518.'),
  );
  assert.equal(
    normalizeTranscript('Straight join edges.'),
    normalizeTranscript('Straight joint edges.'),
  );
  assert.equal(
    normalizeTranscript('An angle measures the amount of turn.'),
    normalizeTranscript('And angle measures the amount of turn.'),
  );
  assert.equal(
    normalizeTranscript('P(4, 4) by one right.'),
    normalizeTranscript(
      'P, open parenthesis four, comma four, close parenthesis, by one right.',
    ),
  );
  assert.notEqual(
    normalizeTranscript('Remainders in context.'),
    normalizeTranscript('Reminders in context.'),
  );

  resetServerTtsStateForTests();
  const rateLimited = await handleTts(makePrewarmReq(), {
    ...services,
    bindings: {
      ...services.bindings,
      TTS_AUDIO_CACHE: { get: async () => null, put: async () => {} },
    },
    fetcher: makeRealtimeFetcher({
      transcript: '',
      status: 429,
      retryAfter: '9',
    }),
  });
  assert.equal(rateLimited.status, 429);
  assert.equal(rateLimited.headers.get('Retry-After'), '9');

  const wav = buildValidWavBase64(0.5);
  assert.equal(validateWavBase64(wav).valid, true);
  assert.equal(validateWavBase64(btoa('bad')).valid, false);

  const streamingWavBytes = Uint8Array.from(atob(wav), (char) =>
    char.charCodeAt(0),
  );
  const streamingWavView = new DataView(streamingWavBytes.buffer);
  streamingWavView.setUint32(4, 0xffffffff, true);
  streamingWavView.setUint32(40, 0xffffffff, true);
  let streamingWavBinary = '';
  for (const byte of streamingWavBytes) {
    streamingWavBinary += String.fromCharCode(byte);
  }
  const streamingResult = validateWavBase64(btoa(streamingWavBinary));
  assert.deepEqual(streamingResult, { valid: true, durationSeconds: 0.5 });
});

test('Speech API expands math notation and verifies audio before caching', async () => {
  resetServerTtsStateForTests();
  const lesson = makeTestLesson(
    'Compare 24 < 30. Choose <, =, or >. The area is 12 cm2.',
  );
  const kvStore = new Map<string, string>();
  const speechRequests: {
    url: string;
    payload: Record<string, unknown>;
  }[] = [];
  const asrTranscript =
    'Compare 24 is less than 30. Choose less than, equals, or greater than. The area is 12 square centimetres.';
  const services: TtsServices = {
    bindings: {
      OPENAI_API_KEY: 'sk-test',
      OPENAI_AUDIO_MODEL: 'gpt-4o-mini-tts',
      TTS_PREWARM_KEY: 'prewarm-secret',
      TTS_AUDIO_CACHE: {
        get: async (key) => kvStore.get(key) ?? null,
        put: async (key, value) => {
          kvStore.set(key, value);
        },
      },
    },
    fetcher: makeSpeechApiFetcher({
      transcript: asrTranscript,
      speechRequests,
    }),
    getLesson: async () => lesson,
    now: () => 1000,
  };
  const request = () =>
    new Request('https://example.com/api/tts', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer prewarm-secret',
        'X-TTS-Verify-Transcript': 'true',
      },
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    });

  const response = await handleTts(request(), services);
  assert.equal(response.status, 200, await response.clone().text());
  assert.equal(speechRequests.length, 1);
  assert.equal(speechRequests[0].url, 'https://api.openai.com/v1/audio/speech');
  assert.deepEqual(
    {
      model: speechRequests[0].payload.model,
      voice: speechRequests[0].payload.voice,
      input: speechRequests[0].payload.input,
      response_format: speechRequests[0].payload.response_format,
      speed: speechRequests[0].payload.speed,
    },
    {
      model: 'gpt-4o-mini-tts',
      voice: 'marin',
      input: prepareSpeechText(lesson.cues[0].text),
      response_format: 'wav',
      speed: 1,
    },
  );
  assert.match(
    String(speechRequests[0].payload.instructions),
    /British English/,
  );
  assert.match(String(speechRequests[0].payload.instructions), /verbatim/);
  const result = (await response.json()) as {
    model: string;
    voiceName: string;
    transcript: string;
    durationMs: number;
    cached: boolean;
    audioBase64: string;
  };
  assert.equal(result.model, 'gpt-4o-mini-tts');
  assert.equal(result.voiceName, 'marin');
  assert.equal(result.transcript, asrTranscript);
  assert.equal(result.durationMs, 1000);
  assert.equal(result.cached, false);
  assert.equal(analyzeWavQuality(result.audioBase64).valid, true);
  assert.equal(kvStore.size, 1);

  resetServerTtsStateForTests();
  const publicHit = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    {
      ...services,
      bindings: {
        ...services.bindings,
        OPENAI_API_KEY: undefined,
        TTS_PREWARM_KEY: undefined,
      },
    },
  );
  assert.equal(publicHit.status, 200);
  assert.equal(((await publicHit.json()) as { cached: boolean }).cached, true);
  assert.equal(speechRequests.length, 1);

  resetServerTtsStateForTests();
  const retryCache = new Map<string, string>();
  const retrySpeechRequests: {
    url: string;
    payload: Record<string, unknown>;
  }[] = [];
  let transcriptionAttempt = 0;
  const retryResponse = await handleTts(request(), {
    ...services,
    bindings: {
      ...services.bindings,
      TTS_AUDIO_CACHE: {
        get: async (key) => retryCache.get(key) ?? null,
        put: async (key, value) => {
          retryCache.set(key, value);
        },
      },
    },
    fetcher: makeSpeechApiFetcher({
      transcript: () => {
        transcriptionAttempt += 1;
        return transcriptionAttempt === 1
          ? `${asrTranscript} and an extra word`
          : asrTranscript;
      },
      speechRequests: retrySpeechRequests,
    }),
  });
  assert.equal(retryResponse.status, 200, await retryResponse.clone().text());
  assert.equal(transcriptionAttempt, 2);
  assert.equal(retrySpeechRequests.length, 2);
  assert.equal(retryCache.size, 1);
});

test('gpt-audio-1.5 uses exact authored text through Chat Completions and independently verifies WAV', async () => {
  resetServerTtsStateForTests();
  const lesson = makeTestLesson(
    'The fraction is 3/4. Read 0.25 as twenty-five hundredths.',
  );
  const requests: Record<string, unknown>[] = [];
  const kv = new Map<string, string>();
  const wav = buildValidWavBase64();
  const services: TtsServices = {
    bindings: {
      OPENAI_API_KEY: 'sk-test',
      OPENAI_AUDIO_MODEL: 'gpt-audio-1.5',
      TTS_PREWARM_KEY: 'prewarm-secret',
      TTS_AUDIO_CACHE: {
        get: async (key) => kv.get(key) ?? null,
        put: async (key, value) => {
          kv.set(key, value);
        },
      },
    },
    fetcher: (async (input, init) => {
      const url = String(input);
      if (url.endsWith('/v1/chat/completions')) {
        requests.push(
          JSON.parse(String(init?.body)) as Record<string, unknown>,
        );
        return Response.json({
          choices: [
            {
              message: {
                audio: { data: wav, transcript: lesson.cues[0].text },
              },
            },
          ],
        });
      }
      if (url.endsWith('/v1/audio/transcriptions')) {
        const form = init?.body as FormData;
        assert.equal(form.get('model'), 'gpt-transcribe');
        assert.equal((form.get('file') as File).type, 'audio/wav');
        return Response.json({ text: lesson.cues[0].text });
      }
      throw new Error(`Unexpected request ${url}`);
    }) as typeof fetch,
    getLesson: async () => lesson,
    now: () => 1000,
  };
  const response = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      headers: { Authorization: 'Bearer prewarm-secret' },
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    services,
  );

  assert.equal(response.status, 200, await response.clone().text());
  assert.equal(requests.length, 1);
  assert.equal(requests[0].model, 'gpt-audio-1.5');
  assert.deepEqual(requests[0].modalities, ['text', 'audio']);
  assert.deepEqual(requests[0].audio, { voice: 'marin', format: 'wav' });
  assert.equal(requests[0].store, false);
  const messages = requests[0].messages as { role: string; content: string }[];
  assert.equal(messages[1].content, lesson.cues[0].text);
  const result = (await response.json()) as {
    model: string;
    voiceName: string;
    transcript: string;
    mimeType: string;
  };
  assert.equal(result.model, 'gpt-audio-1.5');
  assert.equal(result.voiceName, 'marin');
  assert.equal(result.transcript, lesson.cues[0].text);
  assert.equal(result.mimeType, 'audio/wav');
  assert.equal(kv.size, 1);
});

test('script mismatch falls back to Kokoro bf_emma and caches independently verified narration across endpoint changes', async () => {
  resetServerTtsStateForTests();
  const lesson = makeTestLesson('Count the tiles: 4 × 6 = 24.');
  const correctTranscript = 'Count the tiles: 4 times 6 equals 24.';
  const incorrectTranscript = 'Count the tiles: 4 times 5 equals 20.';
  const wav = Uint8Array.from(atob(buildValidWavBase64()), (char) =>
    char.charCodeAt(0),
  );
  const kv = new Map<string, string>();
  let primaryCalls = 0;
  let kokoroCalls = 0;
  const services: TtsServices = {
    bindings: {
      OPENAI_API_KEY: 'sk-test',
      OPENAI_AUDIO_MODEL: 'gpt-audio-1.5',
      KOKORO_TTS_URL: 'https://kokoro.example',
      KOKORO_API_KEY: 'kokoro-test',
      KOKORO_VOICE: 'bf_emma',
      TTS_PREWARM_KEY: 'prewarm-secret',
      TTS_AUDIO_CACHE: {
        get: async (key) => kv.get(key) ?? null,
        put: async (key, value) => {
          kv.set(key, value);
        },
      },
    },
    fetcher: (async (input, init) => {
      const url = String(input);
      if (url.endsWith('/v1/chat/completions')) {
        primaryCalls += 1;
        return Response.json({
          choices: [
            {
              message: {
                audio: {
                  data: buildValidWavBase64(),
                  transcript: incorrectTranscript,
                },
              },
            },
          ],
        });
      }
      if (url.endsWith('/v1/audio/speech')) {
        kokoroCalls += 1;
        const payload = JSON.parse(String(init?.body)) as Record<
          string,
          unknown
        >;
        assert.equal(
          new Headers(init?.headers).get('Authorization'),
          'Bearer kokoro-test',
        );
        assert.equal(payload.voice, 'bf_emma');
        assert.equal(
          payload.input,
          prepareSpeechText(lesson.cues[0]?.text ?? ''),
        );
        assert.equal(payload.response_format, 'wav');
        return new Response(wav, { headers: { 'Content-Type': 'audio/wav' } });
      }
      if (url.endsWith('/v1/audio/transcriptions')) {
        return Response.json({ text: correctTranscript });
      }
      throw new Error(`Unexpected request ${url}`);
    }) as typeof fetch,
    getLesson: async () => lesson,
    now: () => 1000,
  };
  const response = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      headers: { Authorization: 'Bearer prewarm-secret' },
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    services,
  );

  assert.equal(response.status, 200, await response.clone().text());
  assert.equal(primaryCalls, 2);
  assert.equal(kokoroCalls, 1);
  const result = (await response.json()) as {
    model: string;
    voiceName: string;
    transcript: string;
  };
  assert.equal(result.model, 'kokoro');
  assert.equal(result.voiceName, 'bf_emma');
  assert.equal(result.transcript, correctTranscript);
  const cachedAfterEndpointRemoval = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    {
      ...services,
      bindings: { ...services.bindings, KOKORO_TTS_URL: '' },
    },
  );
  assert.equal(
    cachedAfterEndpointRemoval.status,
    200,
    await cachedAfterEndpointRemoval.clone().text(),
  );
  assert.equal(primaryCalls, 2);
  assert.equal(kokoroCalls, 1);
  assert.equal(kv.size, 1);
});

test('Kokoro tries af_heart only after British fallback fails a point-letter transcript check', async () => {
  resetServerTtsStateForTests();
  const lesson = makeTestLesson(
    'Point A sits at x = 1, y = 3, written (1, 3).',
  );
  const expectedTranscript =
    'Point A sits at x equals 1, y equals 3, written 1, 3.';
  const rejectedTranscript =
    'Point of sits at x equals 1, y equals 3, written 1, 3.';
  const wav = Uint8Array.from(atob(buildValidWavBase64()), (char) =>
    char.charCodeAt(0),
  );
  const kv = new Map<string, string>();
  const kokoroVoices: string[] = [];
  const services: TtsServices = {
    bindings: {
      OPENAI_API_KEY: 'sk-test',
      OPENAI_AUDIO_MODEL: 'gpt-audio-1.5',
      KOKORO_TTS_URL: 'https://kokoro.example',
      KOKORO_API_KEY: 'kokoro-test',
      KOKORO_VOICE: 'bf_emma',
      TTS_PREWARM_KEY: 'prewarm-secret',
      TTS_AUDIO_CACHE: {
        get: async (key) => kv.get(key) ?? null,
        put: async (key, value) => {
          kv.set(key, value);
        },
      },
    },
    fetcher: (async (input, init) => {
      const url = String(input);
      if (url.endsWith('/v1/chat/completions')) {
        return Response.json({
          choices: [
            {
              message: {
                audio: {
                  data: buildValidWavBase64(),
                  transcript: rejectedTranscript,
                },
              },
            },
          ],
        });
      }
      if (url.endsWith('/v1/audio/speech')) {
        const payload = JSON.parse(String(init?.body)) as Record<
          string,
          unknown
        >;
        kokoroVoices.push(String(payload.voice));
        assert.equal(
          payload.input,
          prepareSpeechText(lesson.cues[0]?.text ?? ''),
        );
        return new Response(wav, { headers: { 'Content-Type': 'audio/wav' } });
      }
      if (url.endsWith('/v1/audio/transcriptions')) {
        return Response.json({
          text:
            kokoroVoices.at(-1) === 'bf_emma'
              ? rejectedTranscript
              : expectedTranscript,
        });
      }
      throw new Error(`Unexpected request ${url}`);
    }) as typeof fetch,
    getLesson: async () => lesson,
    now: () => 1000,
  };
  const response = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      headers: { Authorization: 'Bearer prewarm-secret' },
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    services,
  );

  assert.equal(response.status, 200, await response.clone().text());
  assert.deepEqual(kokoroVoices, ['bf_emma', 'bf_emma', 'af_heart']);
  const result = (await response.json()) as {
    model: string;
    voiceName: string;
    transcript: string;
  };
  assert.equal(result.model, 'kokoro');
  assert.equal(result.voiceName, 'af_heart');
  assert.equal(result.transcript, expectedTranscript);
  assert.equal(kv.size, 1);
});

test('Kokoro accepts the verified singular metric-length phoneme for its one known ASR pluralization', async () => {
  resetServerTtsStateForTests();
  const authoredText =
    'Welcome to Metric length. From millimetres on a ruler to kilometres on highway signs, metric prefixes follow clean powers of ten.';
  const lesson = makeTestLesson(authoredText);
  const transcript =
    'Welcome to metric lengths. From millimeters on a ruler to kilometers on highway signs, metric prefixes follow clean powers of ten.';
  const wav = Uint8Array.from(atob(buildValidWavBase64()), (char) =>
    char.charCodeAt(0),
  );
  const kv = new Map<string, string>();
  let kokoroCalls = 0;
  const services: TtsServices = {
    bindings: {
      OPENAI_API_KEY: 'sk-test',
      OPENAI_AUDIO_MODEL: 'gpt-audio-1.5',
      KOKORO_TTS_URL: 'https://kokoro.example',
      KOKORO_API_KEY: 'kokoro-test',
      KOKORO_VOICE: 'bf_emma',
      TTS_PREWARM_KEY: 'prewarm-secret',
      TTS_AUDIO_CACHE: {
        get: async (key) => kv.get(key) ?? null,
        put: async (key, value) => {
          kv.set(key, value);
        },
      },
    },
    fetcher: (async (input, init) => {
      const url = String(input);
      if (url.endsWith('/v1/chat/completions')) {
        return Response.json({
          choices: [
            {
              message: {
                audio: {
                  data: buildValidWavBase64(),
                  transcript: transcript,
                },
              },
            },
          ],
        });
      }
      if (url.endsWith('/v1/audio/speech')) {
        kokoroCalls += 1;
        const payload = JSON.parse(String(init?.body)) as Record<
          string,
          unknown
        >;
        assert.equal(payload.voice, 'bf_emma');
        return new Response(wav, { headers: { 'Content-Type': 'audio/wav' } });
      }
      if (url.endsWith('/v1/audio/transcriptions')) {
        return Response.json({ text: transcript });
      }
      throw new Error(`Unexpected request ${url}`);
    }) as typeof fetch,
    getLesson: async () => lesson,
    now: () => 1000,
  };
  const response = await handleTts(
    new Request('https://example.com/api/tts', {
      method: 'POST',
      headers: { Authorization: 'Bearer prewarm-secret' },
      body: JSON.stringify({
        lessonId: 'L01',
        contentVersion: '1.0.0',
        cueId: 'L01-s1-c1',
        voice: 'marin',
      }),
    }),
    services,
  );

  assert.equal(response.status, 200, await response.clone().text());
  assert.equal(kokoroCalls, 1);
  assert.equal(kv.size, 1);
});
