'use client';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  busyReading,
  localVoice,
  sentences,
  supportsNeural,
  synthesiser,
  type Clip,
} from './speech';
import { playEffect } from './tomy-sound';
import type { Trick } from './reaction';

import type { Audience, Tip } from './tips';
export { lessonBand } from './tips';

const StudyTips = lazy(() => import('./StudyTips')
  .then(module => ({ default: module.StudyTips }))
  .catch(() => ({ default: () => <span role="status">Study tips are unavailable offline.</span> })));
const preferenceKey = 'studytomy:voice-settings:v1';
const captureEvent = 'studytomy:microphone';
const counters = { failures: 0, fallbacks: 0, cacheHits: 0 };
export const voiceMetrics = () => ({ ...counters });

interface Reading {
  cancel: AbortController;
  native: boolean;
  paused: boolean;
  change?: Promise<void>;
  follow?: () => void;
  syncPlayback?: () => void;
}
const speeds = [0.75, 1, 1.25, 1.5];
const speakingEvent = 'studytomy:reading';
/** A missing audio device or rejected activation must never leave the caller
 * indefinitely in a requested-but-not-playing state. User pauses are separate. */
export const AUDIO_START_LIMIT_MS = 2500;

export function useNarrator(enableWorker: boolean) {
  // A reading can be stopped while it is still downloading or decoding.
  // Only move the mouth once the sound has actually started.
  const [speaking, setSpeaking] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rate, setRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const recording = useRef(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(preferenceKey) ?? '{}');
      if (speeds.includes(saved.rate)) setRate(saved.rate);
      if (typeof saved.volume === 'number' && saved.volume >= 0.1 && saved.volume <= 1) setVolume(saved.volume);
    } catch { /* Session defaults when storage is unavailable. */ }
  }, []);
  const save = (rate: number, volume: number) => {
    try { localStorage.setItem(preferenceKey, JSON.stringify({ rate, volume })); } catch { /* memory only */ }
  };
  const [neural, setNeural] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const [word, setWord] = useState(-1);
  const reader = useRef<Reading | null>(null);
  const context = useRef<AudioContext | null>(null);
  // Keep the challenge and response banks warm together. Never cache device speech.
  const buffers = useRef(new Map<string, AudioBuffer>());
  const meter = useRef<(() => number) | null>(null);
  const effect = useRef<(() => void) | null>(null);
  const mouth = useCallback(() => {
    const current = reader.current;
    if (!current || current.paused) return 0;
    return current.native ? null : (meter.current?.() ?? 0);
  }, []);
  const stopEffect = useCallback(() => {
    effect.current?.();
    effect.current = null;
  }, []);
  const stop = useCallback(() => {
    const current = reader.current;
    reader.current = null;
    current?.cancel.abort();
    stopEffect();
    if (current?.native) {
      try {
        window.speechSynthesis?.cancel();
        if (current.paused) window.speechSynthesis?.resume();
      } catch { /* Disconnected device voices cannot block cleanup. */ }
    }
    meter.current = null;
    setPaused(false);
    setPlaying(false);
    setSpeaking(false);
    setLoading(false);
    setWord(-1);
    setFailed(false);
  }, [stopEffect]);
  const silence = stop;
  const unlock = useCallback(() => {
    if (typeof AudioContext === 'undefined') return null;
    try {
      const output = (context.current ??= new AudioContext());
      if (!reader.current?.paused && output.state !== 'running')
        void output.resume().catch(() => {});
      return output;
    } catch {
      return null;
    }
  }, []);
  const react = useCallback(
    (trick: Trick) => {
      if (document.hidden || recording.current || reader.current?.paused || busyReading()) return;
      const output = unlock();
      if (!output) return;
      stopEffect();
      const cancel = playEffect(output, trick, () => {
        if (effect.current === cancel) effect.current = null;
      });
      effect.current = cancel;
    },
    [unlock, stopEffect],
  );
  useEffect(() => {
    const hide = () => {
      if (document.hidden) silence();
    };
    const other = (event: Event) => {
      if ((event as CustomEvent).detail !== reader) silence();
    };
    const capture = (event: Event) => {
      recording.current = (event as CustomEvent).detail === true;
      if (recording.current) silence();
    };
    window.addEventListener(captureEvent, capture);
    window.addEventListener(speakingEvent, other);
    window.addEventListener('pagehide', silence);
    document.addEventListener('visibilitychange', hide);
    document.addEventListener('play', silence, true);
    return () => {
      window.removeEventListener(captureEvent, capture);
      window.removeEventListener(speakingEvent, other);
      window.removeEventListener('pagehide', silence);
      document.removeEventListener('visibilitychange', hide);
      document.removeEventListener('play', silence, true);
      silence();
      void context.current?.close().catch(() => {});
      context.current = null;
      buffers.current.clear();
    };
  }, [silence]);

  const pause = useCallback(() => {
    const current = reader.current;
    if (!current) return;
    current.paused = !current.paused;
    setPaused(current.paused);
    if (current.paused) stopEffect();
    current.follow?.();
    current.syncPlayback?.();
    if (current.native) {
      const synth = window.speechSynthesis;
      try {
        if (current.paused) synth.pause();
        else synth.resume();
      } catch {
        stop();
      }
    } else {
      const output = context.current;
      if (output) {
        const change = current.paused ? output.suspend() : output.resume();
        current.change = change;
        void change.catch(() => {
          // A pause can fail after resume or after another hint starts.
          if (reader.current === current && current.change === change) {
            stop();
            setFailed(true);
          }
        });
      }
    }
  }, [stop, stopEffect]);

  const say = useCallback(
    async (text: string, clips: readonly Clip[] = []) => {
      stop();
      if (document.hidden || recording.current || !text.trim() || busyReading()) return;
      window.dispatchEvent(new CustomEvent(speakingEvent, { detail: reader }));
      const current: Reading = {
        cancel: new AbortController(),
        paused: false,
        native: false,
      };
      reader.current = current;
      const { signal } = current.cancel;
      setSpeaking(true);
      const end = (error = false) => {
        if (reader.current !== current) return;
        current.native = false;
        stop();
        if (error) { counters.failures++; setFailed(true); }
      };
      function native() {
        const synth = window.speechSynthesis;
        let voice;
        try {
          voice = localVoice(synth?.getVoices() ?? []);
        } catch {
          end(true);
          return;
        }
        if (
          !voice ||
          synth.speaking ||
          synth.pending ||
          typeof SpeechSynthesisUtterance !== 'function' ||
          current.paused
        ) {
          end(true);
          return;
        }
        current.native = true;
        setLoading(false);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = 0.9 * rate;
        utterance.volume = volume;
        let started = false;
        let startTimer: ReturnType<typeof setTimeout> | undefined;
        const clearStart = () => {
          clearTimeout(startTimer);
          startTimer = undefined;
        };
        current.syncPlayback = () => {
          clearStart();
          if (signal.aborted || current.paused || started) return;
          startTimer = setTimeout(() => {
            if (signal.aborted || current.paused || started) return;
            try { synth.cancel(); } catch { /* No usable local output. */ }
            end(true);
          }, AUDIO_START_LIMIT_MS);
        };
        utterance.onstart = () => {
          started = true;
          clearStart();
          if (!signal.aborted) setPlaying(true);
        };
        utterance.onboundary = (e) => {
          if (!signal.aborted && !current.paused && highlight)
            setWord((text.slice(0, e.charIndex).match(/\S+/g) ?? []).length);
        };
        utterance.onend = () => { clearStart(); end(); };
        utterance.onerror = () => { clearStart(); end(true); };
        signal.addEventListener('abort', () => {
          clearStart();
          current.syncPlayback = undefined;
          utterance.onstart = utterance.onboundary = utterance.onend = utterance.onerror = null;
        }, { once: true });
        try {
          synth.speak(utterance);
          current.syncPlayback?.();
        } catch {
          end(true);
        }
      }
      const output = clips.length || neural ? unlock() : null;
      if (!output) {
        native();
        return;
      }
      let offset = 0;
      function play(
        audio: AudioBuffer,
        line: string,
        start = 0,
        duration = audio.duration,
      ) {
        if (signal.aborted || !output) return Promise.resolve();
        const source = output.createBufferSource();
        const analyser = output.createAnalyser();
        source.buffer = audio;
        source.playbackRate.value = rate;
        analyser.fftSize = 512;
        const samples = new Uint8Array(analyser.fftSize);
        const gain = output.createGain();
        gain.gain.value = volume;
        source.connect(analyser).connect(gain).connect(output.destination);
        const from = output.currentTime;
        try {
          source.start(0, start, duration);
        } catch (error) {
          source.disconnect();
          analyser.disconnect();
          gain.disconnect();
          throw error;
        }
        setLoading(false);
        // WebKit can report a flat analyser while a running output buffers.
        // Sample the decoded clip at its own clock, never a neighbouring line.
        const pcm = audio.getChannelData?.(0);
        const endSample = Math.floor((start + duration) * audio.sampleRate);
        meter.current = () => {
          analyser.getByteTimeDomainData(samples);
          let peak = 0;
          for (const n of samples) peak = Math.max(peak, Math.abs(n - 128));
          if (!peak && pcm && output.state === 'running') {
            const position = start + (output.currentTime - from) * rate;
            const first = Math.floor(position * audio.sampleRate);
            const end = Math.min(pcm.length, endSample, first + Math.ceil(audio.sampleRate * 0.02));
            for (let i = first; i < end; i++) peak = Math.max(peak, Math.abs(pcm[i]) * 128);
          }
          return Math.min(1, peak / 54);
        };
        const count = (line.match(/\S+/g) ?? []).length;
        let timer: ReturnType<typeof setTimeout> | undefined;
        if (highlight && count && duration > 0) {
          const perWord = duration / (rate * count);
          current.follow = function follow() {
            clearTimeout(timer);
            if (signal.aborted || current.paused || output.state !== 'running')
              return;
            const elapsed = output.currentTime - from;
            const index = Math.min(count - 1, Math.floor(elapsed / perWord));
            setWord(offset + index);
            // Wake at the next word, rather than polling throughout a pause.
            if (index < count - 1)
              timer = setTimeout(
                follow,
                Math.max(16, ((index + 1) * perWord - elapsed) * 1000),
              );
          };
        }
        return new Promise<void>((resolve, reject) => {
          let settled = false;
          let started = false;
          let startTimer: ReturnType<typeof setTimeout> | undefined;
          const clearStart = () => {
            clearTimeout(startTimer);
            startTimer = undefined;
          };
          const cleanup = (error?: Error, stopSource = false) => {
            if (settled) return;
            settled = true;
            signal.removeEventListener('abort', cancel);
            output.removeEventListener('statechange', syncPlayback);
            clearTimeout(timer);
            clearStart();
            current.follow = undefined;
            current.syncPlayback = undefined;
            meter.current = null;
            setPlaying(false);
            source.onended = null;
            if (stopSource) {
              try { source.stop(); } catch { /* Already finished. */ }
            }
            source.disconnect();
            analyser.disconnect();
            gain.disconnect();
            // Only fall back to local speech if no recording audio was heard.
            if (!error || started) offset += count;
            if (error) reject(error);
            else resolve();
          };
          const cancel = () => cleanup(undefined, true);
          const syncPlayback = () => {
            if (signal.aborted || settled) return;
            const running = output.state === 'running';
            started ||= running;
            setPlaying(running);
            current.follow?.();
            if (running || current.paused) {
              clearStart();
            } else if (startTimer === undefined) {
              startTimer = setTimeout(() => {
                startTimer = undefined;
                if (!signal.aborted && !current.paused && output.state !== 'running')
                  cleanup(Error('Audio output did not start'), true);
              }, AUDIO_START_LIMIT_MS);
            }
          };
          current.syncPlayback = syncPlayback;
          source.onended = () => cleanup();
          signal.addEventListener('abort', cancel, { once: true });
          output.addEventListener('statechange', syncPlayback);
          syncPlayback();
        });
      }
      async function localNeural() {
        if (!output) return;
        setLoading(true);
        const generate = synthesiser(signal);
        let previous: Promise<void> = Promise.resolve();
        for (const line of sentences(text)) {
          const pcm = await generate(line);
          if (signal.aborted) return;
          const audio = output.createBuffer(1, pcm.length, 24000);
          audio.getChannelData(0).set(pcm);
          await previous;
          if (signal.aborted) return;
          previous = play(audio, line);
          void previous.catch(() => {});
        }
        await previous;
      }
      try {
        if (clips.length) {
          for (const clip of clips) {
            if (
              !/^\/(?:audio\/tomy\/[a-z0-9_-]+|tomy-[a-z0-9-]+)\.mp3$/i.test(
                clip.path,
              )
            )
              throw Error('Invalid clip');
            let audio = buffers.current.get(clip.path);
            if (audio) {
              counters.cacheHits++;
              buffers.current.delete(clip.path);
            } else {
              try {
                const response = await fetch(clip.path, {
                  signal,
                  credentials: 'omit',
                  redirect: 'error',
                });
                if (signal.aborted) return;
                if (!response.ok) throw Error('Recording missing');
                const bytes = await response.arrayBuffer();
                if (signal.aborted) return;
                audio = await output.decodeAudioData(bytes);
                if (signal.aborted) return;
              } catch (error) {
                if (signal.aborted) return;
                if (!clip.optional) throw error;
                counters.fallbacks++;
                continue;
              }
            }
            if (buffers.current.size >= 3) {
              const oldest = buffers.current.keys().next().value;
              if (oldest) buffers.current.delete(oldest);
            }
            buffers.current.set(clip.path, audio);
            await play(
              audio,
              clip.line ?? text,
              clip.start,
              clip.seconds,
            );
            if (signal.aborted) return;
          }
        } else await localNeural();
        end();
      } catch {
        if (signal.aborted) return;
        if (!offset && !meter.current && clips.length && neural) {
          counters.fallbacks++;
          try { await localNeural(); end(); return; }
          catch { if (signal.aborted) return; }
        }
        if (!offset && !meter.current) { counters.fallbacks++; native(); }
        else end(true);
      }
    },
    [stop, unlock, neural, rate, volume, highlight],
  );

  return {
    say,
    stop,
    silence,
    pause,
    paused,
    speaking,
    talking: playing && !paused,
    loading,
    failed,
    mouth,
    react,
    unlock,
    rate,
    volume,
    tip: (item: Tip) => void say(item.text, [{ path: item.path }]),
    adjustVolume: (value: number) => {
      if (value >= 0.1 && value <= 1) {
        stop();
        setVolume(value);
        save(rate, value);
      }
    },
    neural,
    highlight,
    word,
    canUseWorker: enableWorker && supportsNeural(),
    speed: (value: number) => {
      if (speeds.includes(value)) {
        stop();
        setRate(value);
        save(value, volume);
      }
    },
    follow: (value: boolean) => {
      stop();
      setHighlight(value);
    },
    local: (value: boolean) => {
      stop();
      setNeural(value && enableWorker && supportsNeural());
    },
  };
}

type Narrator = Omit<ReturnType<typeof useNarrator>, 'say'>;
export function NarrationTools({ voice, tipsFor }: { voice: Narrator; tipsFor?: Audience }) {
  const [showTips, setShowTips] = useState(false);
  const [tipsEnabled] = useState(() => {
    try { return localStorage.getItem('studytomy:disable-study-tips') !== '1'; }
    catch { return true; }
  });
  return (
    <>
      {voice.speaking && (
        <button type="button" onClick={voice.pause}>
          {voice.paused ? 'Resume' : 'Pause'}
        </button>
      )}
      <details className="tg-reading" onToggle={event => {
        if (!event.currentTarget.open && showTips) voice.stop();
      }}>
        <summary>Voice settings</summary>
        <label>
          Speed{' '}
          <select
            aria-label="Narration speed"
            value={voice.rate}
            onChange={(e) => voice.speed(Number(e.currentTarget.value))}
          >
            {speeds.map((speed) => (
              <option key={speed} value={speed}>
                {speed}×
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={voice.highlight}
            onChange={(e) => voice.follow(e.currentTarget.checked)}
          />{' '}
          Follow words (approximate)
        </label>
        <label>Volume{' '}
          <select aria-label="Narration volume" value={voice.volume}
            onChange={event => voice.adjustVolume(Number(event.currentTarget.value))}>
            {[0.25, 0.5, 0.75, 1].map(level => <option key={level} value={level}>{level * 100}%</option>)}
          </select>
        </label>
        {tipsEnabled && tipsFor && <>
          <button type="button" aria-expanded={showTips} onClick={() => setShowTips(!showTips)}>Study tips</button>
          {showTips && <Suspense fallback={<span role="status">Loading tips…</span>}>
            <StudyTips key={tipsFor} initial={tipsFor} read={voice.tip} stop={voice.stop} />
          </Suspense>}
        </>}
        {voice.canUseWorker && (
          <label>
            <input
              type="checkbox"
              checked={voice.neural}
              onChange={(e) => voice.local(e.currentTarget.checked)}
            />{' '}
            Local neural voice for unrecorded text. First reading downloads up
            to 125 MB.
          </label>
        )}
      </details>
      {voice.loading && (
        <span role="status">Preparing voice on this device…</span>
      )}
    </>
  );
}

export function SpokenText({
  text,
  voice,
  skip = 0,
}: {
  text: string;
  voice: Narrator;
  skip?: number;
}) {
  if (!voice.highlight || voice.word < 0) return <>{text}</>;
  let current = skip;
  return (
    <>
      {text
        .split(/(\s+)/)
        .map((part, index) =>
          part.trim() && current++ === voice.word ? (
            <mark key={index}>{part}</mark>
          ) : (
            part
          ),
        )}
    </>
  );
}
