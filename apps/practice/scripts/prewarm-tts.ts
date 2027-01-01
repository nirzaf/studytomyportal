import { curriculumManifest } from '../lib/curriculum/manifest';
import { getLesson } from '../lib/curriculum/registry';
import type {
  TtsRequest,
  TtsSuccess,
  VoiceName,
} from '../lib/curriculum/types';
import {
  analyzeWavQuality,
  narrationTranscriptMatches,
  validateWavBase64,
} from '../src/server/tts-core';

const DEFAULT_AUDIO_MODEL = 'gpt-audio-1.5';
const SPEECH_API_VOICES = new Set<VoiceName>([
  'alloy',
  'ash',
  'ballad',
  'coral',
  'echo',
  'fable',
  'nova',
  'onyx',
  'sage',
  'shimmer',
  'verse',
  'marin',
  'cedar',
]);

interface PrewarmCue extends TtsRequest {
  text: string;
}

function parseArgs(argv: string[]) {
  const execute = argv.includes('--execute');
  const maxIdx = argv.indexOf('--max-cues');
  const maxCues = maxIdx !== -1 ? Number(argv[maxIdx + 1]) : null;
  const concurrencyIdx = argv.indexOf('--concurrency');
  const concurrency =
    concurrencyIdx !== -1 ? Number(argv[concurrencyIdx + 1]) : 3;
  const voiceIdx = argv.indexOf('--voice');
  const voice = (voiceIdx !== -1 ? argv[voiceIdx + 1] : 'marin') as VoiceName;
  const endpointIdx = argv.indexOf('--endpoint');
  const endpoint =
    endpointIdx !== -1
      ? argv[endpointIdx + 1]
      : process.env.TTS_ENDPOINT_URL || 'http://127.0.0.1:5173/api/tts';
  return { execute, maxCues, concurrency, voice, endpoint };
}

function clampRetrySeconds(header: string | null): number {
  if (!header) return 5;
  if (/^\d+$/.test(header.trim())) {
    return Math.max(1, Math.min(60, Number(header.trim())));
  }
  const parsed = Date.parse(header);
  if (Number.isFinite(parsed)) {
    return Math.max(1, Math.min(60, Math.round((parsed - Date.now()) / 1000)));
  }
  return 5;
}

async function loadCurriculumCues(voice: VoiceName): Promise<PrewarmCue[]> {
  const cues: PrewarmCue[] = [];
  const missingLessons: string[] = [];

  for (const summary of curriculumManifest.lessons) {
    try {
      const lesson = await getLesson(summary.id);
      for (const cue of lesson.cues) {
        cues.push({
          lessonId: lesson.id,
          contentVersion: lesson.contentVersion,
          cueId: cue.id,
          voice,
          text: cue.text,
        });
      }
    } catch {
      missingLessons.push(summary.id);
    }
  }

  if (missingLessons.length > 0) {
    throw new Error(
      `Curriculum definitions are missing for: ${missingLessons.join(', ')}.`,
    );
  }
  return cues;
}

function validatePreparedAudio(
  payload: TtsSuccess,
  cue: PrewarmCue,
  expectedModel: string,
): void {
  const voiceMatchesRequest = payload.voiceName === cue.voice;
  const isDocumentedVoiceFallback =
    cue.voice === 'marin' && payload.voiceName === 'alloy';
  const isApprovedKokoroFallback =
    payload.model === 'kokoro' &&
    (payload.voiceName === 'bf_emma' || payload.voiceName === 'af_heart');
  if (
    payload.mimeType !== 'audio/wav' ||
    (!voiceMatchesRequest &&
      !isDocumentedVoiceFallback &&
      !isApprovedKokoroFallback) ||
    !payload.audioBase64 ||
    !Number.isFinite(payload.durationMs) ||
    payload.durationMs <= 0 ||
    payload.durationMs > 60_000 ||
    (payload.model !== expectedModel && payload.model !== 'kokoro') ||
    !narrationTranscriptMatches(payload.transcript, cue.text, payload.model)
  ) {
    throw new Error('Narration response did not match the authored cue.');
  }
  const wav = validateWavBase64(payload.audioBase64);
  if (
    !wav.valid ||
    wav.durationSeconds === undefined ||
    Math.abs(Math.round(wav.durationSeconds * 1000) - payload.durationMs) > 1
  ) {
    throw new Error(
      `Narration WAV failed validation: ${wav.reason ?? 'duration mismatch'}.`,
    );
  }
  const quality = analyzeWavQuality(payload.audioBase64);
  if (!quality.valid) {
    throw new Error(`Narration WAV failed signal checks: ${quality.reason}.`);
  }
}

async function prepareCue(
  cue: PrewarmCue,
  endpoint: string,
  secret: string,
  expectedModel: string,
): Promise<TtsSuccess> {
  let lastError = 'unknown request error';

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 90_000);

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${secret}`,
          'X-TTS-Verify-Transcript': 'true',
          'User-Agent': 'StudytomyNarrationPrewarm/1.0',
        },
        body: JSON.stringify({
          lessonId: cue.lessonId,
          contentVersion: cue.contentVersion,
          cueId: cue.cueId,
          voice: cue.voice,
        } satisfies TtsRequest),
        signal: controller.signal,
      });

      if (res.ok) {
        const payload = (await res.json()) as TtsSuccess;
        validatePreparedAudio(payload, cue, expectedModel);
        return payload;
      }

      const responseBody = (await res
        .clone()
        .json()
        .catch(() => null)) as { error?: { message?: unknown } } | null;
      const responseMessage =
        typeof responseBody?.error?.message === 'string'
          ? `: ${responseBody.error.message}`
          : '';
      lastError = `HTTP ${res.status}${responseMessage}`;
      const scriptMismatch = /did not match the authored cue/i.test(
        responseMessage,
      );
      if (
        attempt < 3 &&
        (res.status === 429 || (res.status === 502 && !scriptMismatch))
      ) {
        await new Promise((resolve) =>
          setTimeout(
            resolve,
            clampRetrySeconds(res.headers.get('Retry-After')) * 1000,
          ),
        );
        continue;
      }
      break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error(`${cue.lessonId}/${cue.cueId}: ${lastError}`);
}

async function main() {
  const { execute, maxCues, concurrency, voice, endpoint } = parseArgs(
    process.argv.slice(2),
  );
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 3) {
    throw new Error('--concurrency must be an integer from 1 to 3');
  }
  if (!SPEECH_API_VOICES.has(voice)) {
    throw new Error(
      `Voice ${voice} is not supported by the OpenAI Speech API.`,
    );
  }

  const cues = await loadCurriculumCues(voice);
  const lessonCount = curriculumManifest.lessons.length;

  if (!execute) {
    console.log(
      `Dry run: ${lessonCount} lessons, ${cues.length} cues, voice ${voice}, model ${process.env.OPENAI_AUDIO_MODEL || DEFAULT_AUDIO_MODEL}.`,
    );
    for (const cue of cues.slice(0, 20)) {
      console.log(
        `  ${cue.lessonId} ${cue.contentVersion} ${cue.cueId} (${cue.voice})`,
      );
    }
    if (cues.length > 20) {
      console.log(`  ... and ${cues.length - 20} more cues.`);
    }
    return;
  }

  if (maxCues === null || !Number.isInteger(maxCues) || maxCues <= 0) {
    throw new Error('--execute requires a positive integer --max-cues N');
  }
  const secret = process.env.TTS_PREWARM_KEY?.trim();
  if (!secret) {
    throw new Error('--execute requires TTS_PREWARM_KEY in environment');
  }

  const selected = cues.slice(0, Math.min(maxCues, cues.length));
  const expectedModel =
    process.env.OPENAI_AUDIO_MODEL?.trim() || DEFAULT_AUDIO_MODEL;
  let completed = 0;
  let processed = 0;
  let nextIndex = 0;
  const failures: string[] = [];
  const approvedProviders = new Map<string, number>();

  const worker = async () => {
    while (nextIndex < selected.length) {
      const cue = selected[nextIndex];
      nextIndex += 1;
      try {
        const approved = await prepareCue(cue, endpoint, secret, expectedModel);
        const provider = `${approved.model}/${approved.voiceName}`;
        approvedProviders.set(
          provider,
          (approvedProviders.get(provider) ?? 0) + 1,
        );
        completed += 1;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        failures.push(message);
        console.error(`Rejected ${cue.lessonId}/${cue.cueId}: ${message}`);
      }
      processed += 1;
      if (processed % 25 === 0) {
        console.log(
          `Validated ${processed}/${selected.length} narration cues (${completed} ready).`,
        );
      }
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(concurrency, selected.length) }, worker),
  );

  console.log(
    `Prewarm complete: ${completed}/${selected.length} narration cues validated for ${lessonCount} lessons.`,
  );
  if (approvedProviders.size > 0) {
    console.log(
      `Approved audio: ${[...approvedProviders.entries()]
        .map(([provider, count]) => `${provider} (${count})`)
        .join(', ')}.`,
    );
  }
  if (failures.length > 0) {
    for (const failure of failures.slice(0, 20)) {
      console.error(`  ${failure}`);
    }
    if (failures.length > 20) {
      console.error(`  ... and ${failures.length - 20} more failures.`);
    }
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
