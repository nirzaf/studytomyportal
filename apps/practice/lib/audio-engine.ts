import type {
  AudioEngine,
  AudioEngineOptions,
  LearnerPreferences,
  PreparedAudio,
  SfxName,
  TimelineCue,
  TtsRequest,
  TtsSuccess,
} from './curriculum/types';

export type VoiceEngine = LearnerPreferences['voiceEngine'];
export type OpenAIVoiceName = LearnerPreferences['voice'];
export type MusicMood = LearnerPreferences['music'];
export type SfxEvent = SfxName;

export interface AudioStudioSettings {
  voiceEngine: VoiceEngine;
  openaiVoice: OpenAIVoiceName;
  voiceSpeed: LearnerPreferences['speed'];
  musicMood: MusicMood;
  sfxEnabled: boolean;
  subtitlesEnabled: boolean;
}

export const DEFAULT_AUDIO_SETTINGS: AudioStudioSettings = {
  voiceEngine: 'openai',
  openaiVoice: 'marin',
  voiceSpeed: 1,
  musicMood: 'off',
  sfxEnabled: true,
  subtitlesEnabled: true,
};

const MAX_RAW_CACHE_BYTES = 32 * 1024 * 1024;
const MAX_DECODED_CACHE_BYTES = 64 * 1024 * 1024;
const MAX_PREFETCH_CONCURRENCY = 2;

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

class BoundedLru<V> {
  private map = new Map<string, { value: V; bytes: number }>();
  private totalBytes = 0;

  constructor(private readonly maxBytes: number) {}

  get(key: string): V | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  has(key: string): boolean {
    return this.map.has(key);
  }

  set(key: string, value: V, bytes: number, protectedKeys?: Set<string>): void {
    const existing = this.map.get(key);
    if (existing) {
      this.totalBytes -= existing.bytes;
      this.map.delete(key);
    }
    this.map.set(key, { value, bytes });
    this.totalBytes += bytes;

    for (const [k, entry] of this.map) {
      if (this.totalBytes <= this.maxBytes) break;
      if (k === key || protectedKeys?.has(k)) continue;
      this.totalBytes -= entry.bytes;
      this.map.delete(k);
    }
  }

  clear(): void {
    this.map.clear();
    this.totalBytes = 0;
  }
}

function estimateAudioBufferBytes(buf: AudioBuffer): number {
  return Math.max(1, buf.length * Math.max(1, buf.numberOfChannels) * 4);
}

export function parseRetryAfterMs(
  header: string | null,
  nowMs: number,
): number {
  if (!header) return 5000;
  const trimmed = header.trim();
  if (/^\d+$/.test(trimmed)) {
    const sec = Math.max(1, Math.min(60, Number(trimmed)));
    return sec * 1000;
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const diffSec = Math.round((dateMs - nowMs) / 1000);
    return Math.max(1, Math.min(60, diffSec)) * 1000;
  }
  return 5000;
}

function isBrowserSpeechSupported(): boolean {
  return (
    typeof globalThis !== 'undefined' &&
    'speechSynthesis' in globalThis &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function playProceduralSfx(
  ctx: AudioContext,
  kind: SfxName,
  destination: AudioNode = ctx.destination,
  when = ctx.currentTime,
): void {
  const now = Math.max(ctx.currentTime, when);
  if (kind === 'chime' || kind === 'complete') {
    const notes =
      kind === 'complete' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.075, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.38);
      osc.connect(gain);
      gain.connect(destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.4);
    });
    return;
  }

  if (kind === 'error') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(165, now + 0.22);
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(destination);
    osc.start(now);
    osc.stop(now + 0.25);
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = kind === 'protractor' ? 'sine' : 'triangle';
  const baseFreq =
    kind === 'protractor'
      ? 660
      : kind === 'ruler'
        ? 420
        : kind === 'pencil'
          ? 520
          : 780;
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.65, now + 0.06);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
  osc.connect(gain);
  gain.connect(destination);
  osc.start(now);
  osc.stop(now + 0.075);
}

/**
 * Creates an isolated, disposable AudioEngine bound to one LessonDefinition
 * with bounded LRU caches, AbortSignal cancellation, and explicit browser speech.
 */
export function createAudioEngine(options: AudioEngineOptions): AudioEngine {
  const rawCache = new BoundedLru<ArrayBuffer>(MAX_RAW_CACHE_BYTES);
  const decodedCache = new BoundedLru<AudioBuffer>(MAX_DECODED_CACHE_BYTES);
  const cueMap = new Map<string, TimelineCue>(
    options.lesson.cues.map((c) => [c.id, c]),
  );

  let ctx: AudioContext | null = null;
  let activeSource: AudioBufferSourceNode | null = null;
  let activeCueId: string | null = null;
  let effectiveEngine: LearnerPreferences['voiceEngine'] =
    options.preferences.voiceEngine;
  let rateLimitUntilMs = 0;
  let disposed = false;
  let playToken = 0;

  const cacheKeyFor = (cue: TimelineCue) =>
    `${options.lesson.id}:${options.lesson.contentVersion}:${cue.id}:${cue.spokenTextHash}:${options.preferences.voice}`;

  function ensureContext(): AudioContext | null {
    if (disposed) return null;
    if (!ctx) {
      ctx = options.contextFactory();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function stopActivePlayback(): void {
    playToken += 1;
    activeCueId = null;
    if (activeSource) {
      try {
        activeSource.onended = null;
        activeSource.stop();
        activeSource.disconnect();
      } catch {
        // already stopped
      }
      activeSource = null;
    }
    if (isBrowserSpeechSupported()) {
      globalThis.speechSynthesis.cancel();
    }
  }

  async function fetchCueBuffer(
    cue: TimelineCue,
    signal: AbortSignal,
    audioCtx: AudioContext,
  ): Promise<AudioBuffer | null> {
    if (disposed || signal.aborted) return null;
    const key = cacheKeyFor(cue);
    const cachedDec = decodedCache.get(key);
    if (cachedDec) return cachedDec;

    let raw = rawCache.get(key);
    if (!raw) {
      if (options.now() < rateLimitUntilMs) {
        return null;
      }
      const reqBody: TtsRequest = {
        lessonId: options.lesson.id,
        contentVersion: options.lesson.contentVersion,
        cueId: cue.id,
        voice: options.preferences.voice,
      };
      const res = await options.fetcher('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody),
        signal,
      });

      if (signal.aborted || disposed) {
        return null;
      }

      if (res.status === 429) {
        rateLimitUntilMs =
          options.now() +
          parseRetryAfterMs(res.headers.get('Retry-After'), options.now());
        options.onFailure(
          'Audio service rate limited; using fallback captions or speech.',
        );
        return null;
      }

      if (!res.ok) {
        options.onFailure(`Audio unavailable (${res.status}).`);
        return null;
      }

      const payload = (await res.json()) as TtsSuccess;
      if (signal.aborted || disposed || !payload?.audioBase64) {
        return null;
      }
      raw = base64ToArrayBuffer(payload.audioBase64);
      if (signal.aborted || disposed) {
        return null;
      }
      rawCache.set(key, raw, raw.byteLength);
    }

    const decoded = await audioCtx.decodeAudioData(raw.slice(0));
    if (signal.aborted || disposed) {
      return null;
    }
    const activeKeys = activeCueId
      ? new Set([
          `${options.lesson.id}:${options.lesson.contentVersion}:${activeCueId}:${cueMap.get(activeCueId)?.spokenTextHash ?? ''}:${options.preferences.voice}`,
        ])
      : undefined;
    decodedCache.set(
      key,
      decoded,
      estimateAudioBufferBytes(decoded),
      activeKeys,
    );
    return decoded;
  }

  return {
    async prepare(
      cues: readonly TimelineCue[],
      signal: AbortSignal,
    ): Promise<PreparedAudio> {
      const buffers = new Map<string, AudioBuffer>();
      if (disposed || signal.aborted) {
        return { buffers, effectiveEngine: 'off' };
      }

      if (options.preferences.voiceEngine === 'off') {
        effectiveEngine = 'off';
        return { buffers, effectiveEngine };
      }

      if (options.preferences.voiceEngine === 'browser') {
        effectiveEngine = isBrowserSpeechSupported() ? 'browser' : 'off';
        return { buffers, effectiveEngine };
      }

      const audioCtx = ensureContext();
      if (!audioCtx) {
        effectiveEngine = 'off';
        options.onFailure(
          'Prepared narration is unavailable; captions remain active.',
        );
        return { buffers, effectiveEngine };
      }

      const queue = [...cues];
      let failed = false;

      const worker = async () => {
        while (queue.length > 0 && !signal.aborted && !disposed && !failed) {
          const cue = queue.shift();
          if (!cue) break;
          try {
            const buf = await fetchCueBuffer(cue, signal, audioCtx);
            if (signal.aborted || disposed) return;
            if (buf) {
              buffers.set(cue.id, buf);
            } else {
              failed = true;
            }
          } catch {
            if (!signal.aborted) {
              failed = true;
            }
          }
        }
      };

      const concurrency = Math.min(
        MAX_PREFETCH_CONCURRENCY,
        Math.max(1, cues.length),
      );
      await Promise.all(Array.from({ length: concurrency }, () => worker()));

      if (signal.aborted || disposed) {
        return { buffers: new Map(), effectiveEngine: 'off' };
      }

      if (failed || (cues.length > 0 && buffers.size === 0)) {
        effectiveEngine = 'off';
        options.onFailure(
          'Validated narration is unavailable; continuing with captions.',
        );
        return { buffers: new Map(), effectiveEngine };
      }

      effectiveEngine = 'openai';
      return { buffers, effectiveEngine };
    },

    playCue(cueId: string, bufferOffsetSeconds: number, rate: number): void {
      if (disposed) return;
      stopActivePlayback();
      const cue = cueMap.get(cueId);
      if (!cue) return;
      const myToken = playToken;
      activeCueId = cueId;

      if (cue.sfx && options.preferences.soundEffects) {
        const effectsContext = ensureContext();
        if (effectsContext) playProceduralSfx(effectsContext, cue.sfx);
      }

      if (effectiveEngine === 'off') {
        return;
      }

      if (effectiveEngine === 'browser') {
        if (!isBrowserSpeechSupported()) return;
        const utter = new SpeechSynthesisUtterance(cue.text);
        utter.lang = 'en-GB';
        utter.rate = rate;
        utter.onend = () => {
          if (playToken === myToken && !disposed) {
            options.onCueEnded(cueId);
          }
        };
        utter.onerror = () => {
          if (playToken === myToken && !disposed) {
            options.onFailure(
              'Browser speech unavailable; captions remain active.',
            );
          }
        };
        globalThis.speechSynthesis.speak(utter);
        return;
      }

      const key = cacheKeyFor(cue);
      const buf = decodedCache.get(key);
      const audioCtx = ensureContext();
      if (!buf || !audioCtx) return;

      const offset = Math.max(0, bufferOffsetSeconds);
      if (offset >= buf.duration) {
        // Seek landed in residual silent tail after speech
        return;
      }

      const source = audioCtx.createBufferSource();
      source.buffer = buf;
      source.playbackRate.value = rate;
      source.connect(audioCtx.destination);
      source.onended = () => {
        if (playToken === myToken && !disposed) {
          activeSource = null;
          activeCueId = null;
          options.onCueEnded(cueId);
        }
      };
      activeSource = source;
      // Offset is unscaled buffer seconds (never divided by rate)
      source.start(0, offset);
    },

    setRate(rate: number): void {
      if (disposed) return;
      if (activeSource) {
        activeSource.playbackRate.value = rate;
      }
    },

    stop(): void {
      stopActivePlayback();
    },

    clear(): void {
      stopActivePlayback();
      rawCache.clear();
      decodedCache.clear();
    },

    dispose(): void {
      if (disposed) return;
      disposed = true;
      stopActivePlayback();
      rawCache.clear();
      decodedCache.clear();
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
