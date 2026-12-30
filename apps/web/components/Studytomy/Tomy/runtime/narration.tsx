'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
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

interface Reading {
  cancel: AbortController;
  native: boolean;
  paused: boolean;
  syncHighlight?: () => void;
  pauseRequest?: Promise<void>;
}
const speeds = [0.75, 1, 1.25, 1.5];
const speakingEvent = 'studytomy:reading';

export function useNarrator(enableWorker: boolean) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rate, setRate] = useState(1);
  const [neural, setNeural] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const [word, setWord] = useState(-1);
  const reader = useRef<Reading | null>(null);
  const context = useRef<AudioContext | null>(null);
  const last = useRef<{ path: string; audio: AudioBuffer } | null>(null);
  const meter = useRef<(() => number) | null>(null);
  const effect = useRef<(() => void) | null>(null);
  const mouth = useCallback(() => {
    const current = reader.current;
    if (!current || current.paused) return 0;
    // A null level animates simulated speech. Only device voices need that
    // fallback; a recording being fetched or decoded is still silent.
    return current.native ? null : (meter.current?.() ?? 0);
  }, []);
  const stop = useCallback(() => {
    const current = reader.current;
    reader.current = null;
    current?.cancel.abort();
    effect.current?.();
    effect.current = null;
    if (current?.native) {
      try {
        window.speechSynthesis?.cancel();
        if (current.paused) window.speechSynthesis?.resume();
      } catch { /* A disconnected device must not prevent cleanup. */ }
    }
    meter.current = null;
    setPaused(false);
    setSpeaking(false);
    setLoading(false);
    setWord(-1);
    setFailed(false);
  }, []);
  const unlock = useCallback(() => {
    if (typeof AudioContext === 'undefined') return null;
    try {
      const output = (context.current ??= new AudioContext());
      if (!reader.current?.paused) void output.resume().catch(() => {});
      return output;
    } catch {
      return null;
    }
  }, []);
  const react = useCallback(
    (trick: Trick) => {
      if (document.hidden || reader.current?.paused || busyReading()) return;
      const output = unlock();
      if (!output) return;
      effect.current?.();
      effect.current = playEffect(output, trick);
    },
    [unlock],
  );
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop();
    };
    const other = (event: Event) => {
      if ((event as CustomEvent).detail !== reader) stop();
    };
    window.addEventListener(speakingEvent, other);
    window.addEventListener('pagehide', stop);
    document.addEventListener('visibilitychange', hide);
    document.addEventListener('play', stop, true);
    return () => {
      window.removeEventListener(speakingEvent, other);
      window.removeEventListener('pagehide', stop);
      document.removeEventListener('visibilitychange', hide);
      document.removeEventListener('play', stop, true);
      stop();
      void context.current?.close().catch(() => {});
      context.current = null;
      last.current = null;
    };
  }, [stop]);

  const pause = useCallback(() => {
    const current = reader.current;
    if (!current) return;
    current.paused = !current.paused;
    setPaused(current.paused);
    if (current.paused) {
      effect.current?.();
      effect.current = null;
    }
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
      if (!output) return;
      current.syncHighlight?.();
      const request = current.paused ? output.suspend() : output.resume();
      current.pauseRequest = request;
      void request.catch(() => {
        // A late rejection must not interrupt a later prompt or Resume.
        if (reader.current === current && current.pauseRequest === request) stop();
      });
    }
  }, [stop]);

  const say = useCallback(
    async (text: string, clips: readonly Clip[] = []) => {
      stop();
      if (document.hidden || !text.trim()) return;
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
        if (error) setFailed(true);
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
        utterance.onboundary = (e) => {
          if (!signal.aborted && !current.paused && highlight)
            setWord((text.slice(0, e.charIndex).match(/\S+/g) ?? []).length);
        };
        utterance.onend = () => end();
        utterance.onerror = () => end(true);
        signal.addEventListener('abort', () => {
          utterance.onboundary = utterance.onend = utterance.onerror = null;
        }, { once: true });
        try {
          synth.speak(utterance);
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
        meter.current = () => {
          analyser.getByteTimeDomainData(samples);
          let peak = 0;
          for (const n of samples) peak = Math.max(peak, Math.abs(n - 128));
          return Math.min(1, peak / 54);
        };
        const from = output.currentTime;
        const count = (line.match(/\S+/g) ?? []).length;
        const follow = () => {
          if (!signal.aborted && !current.paused)
            setWord(
              offset +
                Math.min(
                  count - 1,
                  Math.floor(
                    (((output.currentTime - from) * rate) / duration) * count,
                  ),
                ),
            );
        };
        let interval: ReturnType<typeof setInterval> | undefined;
        if (highlight) {
          current.syncHighlight = () => {
            clearInterval(interval);
            if (!current.paused) {
              follow();
              interval = setInterval(follow, 72);
            }
          };
        }
        setLoading(false);
        source.connect(analyser).connect(output.destination);
        return new Promise<void>((resolve) => {
          const cancel = () => {
            source.stop();
            cleanup();
          };
          function cleanup() {
            signal.removeEventListener('abort', cancel);
            clearInterval(interval);
            current.syncHighlight = undefined;
            meter.current = null;
            source.onended = null;
            source.disconnect();
            analyser.disconnect();
            offset += count;
            resolve();
          }
          source.onended = cleanup;
          signal.addEventListener('abort', cancel, { once: true });
          try {
            source.start(0, start, duration);
            current.syncHighlight?.();
          } catch (error) {
            signal.removeEventListener('abort', cancel);
            clearInterval(interval);
            source.disconnect();
            analyser.disconnect();
            meter.current = null;
            throw error;
          }
        });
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
            if (last.current?.path !== clip.path) {
              const response = await fetch(clip.path, {
                signal,
                credentials: 'omit',
                redirect: 'error',
              });
              if (signal.aborted) return;
              if (!response.ok) throw Error('Recording missing');
              const bytes = await response.arrayBuffer();
              if (signal.aborted) return;
              const audio = await output.decodeAudioData(bytes);
              if (signal.aborted) return;
              last.current = { path: clip.path, audio };
            }
            await play(
              last.current.audio,
              clip.line ?? text,
              clip.start,
              clip.seconds,
            );
            if (signal.aborted) return;
          }
        } else {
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
          }
          await previous;
        }
        end();
      } catch {
        if (signal.aborted) return;
        if (!offset && !meter.current) native();
        else end(true);
      }
    },
    [stop, unlock, neural, rate, highlight],
  );

  return {
    say,
    stop,
    pause,
    paused,
    speaking,
    loading,
    failed,
    mouth,
    react,
    unlock,
    rate,
    neural,
    highlight,
    word,
    canUseWorker: enableWorker && supportsNeural(),
    speed: (value: number) => {
      if (speeds.includes(value)) {
        stop();
        setRate(value);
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
export function NarrationTools({ voice }: { voice: Narrator }) {
  return (
    <>
      {voice.speaking && (
        <button type="button" onClick={voice.pause}>
          {voice.paused ? 'Resume' : 'Pause'}
        </button>
      )}
      <details className="tg-reading">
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
