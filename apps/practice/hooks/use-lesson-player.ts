'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';
import { createAudioEngine } from '../lib/audio-engine';
import type {
  AudioEngine,
  LearnerPreferences,
  LessonDefinition,
  PlayerEvent,
  PlayerState,
} from '../lib/curriculum/types';
import { createInitialPlayerState, reducePlayer } from '../lib/player/state';
import { resolveTimeline, segmentAtPlaybackTime } from '../lib/player/timeline';

export interface LessonPlayerController {
  state: PlayerState;
  play(): void;
  pause(): void;
  seek(baseTimeMs: number): void;
  setSpeed(speed: LearnerPreferences['speed']): void;
  setAudio(
    engine: LearnerPreferences['voiceEngine'],
    voice: LearnerPreferences['voice'],
  ): void;
  completeGate(
    gateId: string,
    completion: 'submitted' | 'revealed',
    attemptIds: readonly string[],
  ): void;
  getAudioEngine(): AudioEngine | null;
}

export function useLessonPlayer(
  lesson: LessonDefinition,
  preferences: LearnerPreferences,
  options: {
    resumeBaseTimeMs?: number;
    completedGateIds?: readonly string[];
    onProgressChange?: (
      baseTimeMs: number,
      completedGateIds: readonly string[],
      sceneId: string,
    ) => void;
  } = {},
): LessonPlayerController {
  const [state, dispatch] = useReducer(
    (prev: PlayerState, event: PlayerEvent) =>
      reducePlayer(prev, event, lesson),
    undefined,
    () =>
      createInitialPlayerState(lesson, preferences, {
        resumeBaseTimeMs: options.resumeBaseTimeMs,
        completedGateIds: options.completedGateIds,
      }),
  );

  const stateRef = useRef(state);
  stateRef.current = state;

  const audioEngineRef = useRef<AudioEngine | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const activeCueIdRef = useRef<string | null>(null);
  const prefsRef = useRef(preferences);
  prefsRef.current = preferences;
  const onProgressChangeRef = useRef(options.onProgressChange);
  onProgressChangeRef.current = options.onProgressChange;

  const ensureAudioEngine = useCallback((): AudioEngine | null => {
    if (typeof window === 'undefined') return null;
    if (!audioEngineRef.current) {
      audioEngineRef.current = createAudioEngine({
        lesson,
        preferences: prefsRef.current,
        fetcher: fetch,
        contextFactory: () => {
          const Ctx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          return new Ctx();
        },
        now: () => performance.now(),
        onCueEnded: () => {},
        onFailure: () => {},
      });
    }
    return audioEngineRef.current;
  }, [lesson]);

  // Reload when lesson or contentVersion changes
  useEffect(() => {
    abortRef.current?.abort();
    audioEngineRef.current?.dispose();
    audioEngineRef.current = null;
    activeCueIdRef.current = null;
    dispatch({
      type: 'LOAD_LESSON',
      lessonId: lesson.id,
      contentVersion: lesson.contentVersion,
      resumeBaseTimeMs: options.resumeBaseTimeMs ?? 0,
      completedGateIds: options.completedGateIds ?? [],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, lesson.contentVersion]);

  // Dispose on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      audioEngineRef.current?.dispose();
      audioEngineRef.current = null;
      dispatch({ type: 'DISPOSE' });
    };
  }, []);

  // Pause automatically when tab becomes hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => {
      if (document.hidden && stateRef.current.phase === 'playing') {
        audioEngineRef.current?.stop();
        activeCueIdRef.current = null;
        dispatch({ type: 'PAUSE' });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Single RAF clock driving inline + fullscreen synchronized stage
  useEffect(() => {
    if (state.phase !== 'playing') {
      audioEngineRef.current?.stop();
      activeCueIdRef.current = null;
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const step = (nowTs: number) => {
      const deltaMs = Math.max(0, nowTs - lastTs);
      lastTs = nowTs;
      dispatch({ type: 'TICK', deltaMs });

      const cur = stateRef.current;
      if (cur.phase === 'playing' && cur.timeline) {
        const seg = segmentAtPlaybackTime(cur.timeline, cur.playbackTimeMs);
        const nextCueId = seg?.cueId ?? null;
        if (nextCueId !== activeCueIdRef.current) {
          activeCueIdRef.current = nextCueId;
          if (nextCueId && seg && seg.source !== 'silent') {
            const offsetMs = cur.playbackTimeMs - seg.playbackStartMs;
            if (offsetMs < seg.audioDurationMs) {
              audioEngineRef.current?.playCue(
                nextCueId,
                Math.max(0, offsetMs / 1000),
                cur.speed,
              );
            }
          } else {
            audioEngineRef.current?.stop();
          }
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [state.phase]);

  // Persist lesson visit progress
  useEffect(() => {
    const onProgressChange = onProgressChangeRef.current;
    if (!onProgressChange) return;
    const scene =
      lesson.scenes.find(
        (s) => state.baseTimeMs >= s.startMs && state.baseTimeMs < s.endMs,
      ) ?? lesson.scenes[lesson.scenes.length - 1];
    onProgressChange(state.baseTimeMs, state.completedGateIds, scene.id);
  }, [state.baseTimeMs, state.completedGateIds, lesson.scenes]);

  const play = useCallback(() => {
    const cur = stateRef.current;
    const generation = cur.requestGeneration;
    dispatch({ type: 'PLAY' });

    if (cur.requestedEngine === 'off') {
      const timeline = resolveTimeline(lesson, { engine: 'off' });
      dispatch({
        type: 'AUDIO_READY',
        generation,
        timeline,
        effectiveEngine: 'off',
      });
      return;
    }

    const engine = ensureAudioEngine();
    if (!engine) {
      const timeline = resolveTimeline(lesson, { engine: 'off' });
      dispatch({
        type: 'AUDIO_READY',
        generation,
        timeline,
        effectiveEngine: 'off',
      });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    engine
      .prepare(lesson.cues, controller.signal)
      .then((prepared) => {
        if (controller.signal.aborted) return;
        const durations = new Map<string, number>();
        for (const [cid, buf] of prepared.buffers) {
          durations.set(cid, Math.round(buf.duration * 1000));
        }
        const timeline = resolveTimeline(lesson, {
          engine: prepared.effectiveEngine,
          cueDurationsMs: durations,
        });
        dispatch({
          type: 'AUDIO_READY',
          generation,
          timeline,
          effectiveEngine: prepared.effectiveEngine,
        });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        dispatch({
          type: 'AUDIO_FAILED',
          generation,
          message: err instanceof Error ? err.message : 'Audio unavailable',
        });
      });
  }, [ensureAudioEngine, lesson]);

  const pause = useCallback(() => {
    abortRef.current?.abort();
    audioEngineRef.current?.stop();
    activeCueIdRef.current = null;
    dispatch({ type: 'PAUSE' });
  }, []);

  const seek = useCallback((baseTimeMs: number) => {
    abortRef.current?.abort();
    audioEngineRef.current?.stop();
    activeCueIdRef.current = null;
    dispatch({ type: 'SEEK', baseTimeMs });
  }, []);

  const setSpeed = useCallback((speed: LearnerPreferences['speed']) => {
    audioEngineRef.current?.setRate(speed);
    dispatch({ type: 'SET_SPEED', speed });
  }, []);

  const setAudio = useCallback(
    (
      engine: LearnerPreferences['voiceEngine'],
      voice: LearnerPreferences['voice'],
    ) => {
      abortRef.current?.abort();
      audioEngineRef.current?.stop();
      audioEngineRef.current?.clear();
      activeCueIdRef.current = null;
      dispatch({ type: 'SET_AUDIO', engine, voice });
    },
    [],
  );

  const completeGate = useCallback(
    (
      gateId: string,
      completion: 'submitted' | 'revealed',
      attemptIds: readonly string[],
    ) => {
      dispatch({
        type: 'ANSWER_GATE',
        gateId,
        completion,
        attemptIds,
      });
    },
    [],
  );

  const getAudioEngine = useCallback(() => audioEngineRef.current, []);

  return {
    state,
    play,
    pause,
    seek,
    setSpeed,
    setAudio,
    completeGate,
    getAudioEngine,
  };
}
