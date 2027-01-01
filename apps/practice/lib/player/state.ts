import type {
  LearnerPreferences,
  LessonDefinition,
  PlayerEvent,
  PlayerState,
} from '../curriculum/types';
import { baseToPlayback, playbackToBase, resolveTimeline } from './timeline';

export function createInitialPlayerState(
  lesson: LessonDefinition,
  preferences: LearnerPreferences,
  options: {
    resumeBaseTimeMs?: number;
    completedGateIds?: readonly string[];
  } = {},
): PlayerState {
  const registeredGateIds = new Set(lesson.gates.map((g) => g.id));
  const completedGateIds = (options.completedGateIds ?? []).filter((id) =>
    registeredGateIds.has(id),
  );
  const rawBase = options.resumeBaseTimeMs ?? 0;
  const baseTimeMs = Number.isFinite(rawBase)
    ? Math.max(0, Math.min(lesson.instructionalMs, rawBase))
    : 0;
  const timeline = resolveTimeline(lesson, { engine: 'off' });
  const playbackTimeMs = baseToPlayback(timeline, baseTimeMs);

  return {
    phase: baseTimeMs >= lesson.instructionalMs ? 'ended' : 'paused',
    lessonId: lesson.id,
    contentVersion: lesson.contentVersion,
    baseTimeMs,
    playbackTimeMs,
    speed: preferences.speed,
    requestedEngine: preferences.voiceEngine,
    effectiveEngine: preferences.voiceEngine,
    voice: preferences.voice,
    timeline,
    activeGateId: null,
    completedGateIds,
    requestGeneration: 1,
    error: null,
  };
}

/**
 * Pure finite-state reducer for lesson playback, gates, seeking, speed, and disposal.
 */
export function reducePlayer(
  state: PlayerState,
  event: PlayerEvent,
  lesson: LessonDefinition,
): PlayerState {
  if (state.phase === 'disposed') {
    return state;
  }

  switch (event.type) {
    case 'LOAD_LESSON': {
      const sameVersion = event.contentVersion === lesson.contentVersion;
      const validGates = new Set(lesson.gates.map((g) => g.id));
      const completedGateIds = sameVersion
        ? event.completedGateIds.filter((id) => validGates.has(id))
        : [];
      const baseTimeMs =
        sameVersion && Number.isFinite(event.resumeBaseTimeMs)
          ? Math.max(
              0,
              Math.min(lesson.instructionalMs, event.resumeBaseTimeMs),
            )
          : 0;
      const timeline = resolveTimeline(lesson, { engine: 'off' });
      const playbackTimeMs = baseToPlayback(timeline, baseTimeMs);
      return {
        ...state,
        phase: baseTimeMs >= lesson.instructionalMs ? 'ended' : 'paused',
        lessonId: event.lessonId,
        contentVersion: lesson.contentVersion,
        baseTimeMs,
        playbackTimeMs,
        timeline,
        activeGateId: null,
        completedGateIds,
        requestGeneration: state.requestGeneration + 1,
        error: null,
      };
    }

    case 'PLAY': {
      if (
        state.phase !== 'paused' &&
        state.phase !== 'idle' &&
        state.phase !== 'ended'
      ) {
        return state;
      }
      const restarting = state.phase === 'ended';
      return {
        ...state,
        phase: 'loading-audio',
        baseTimeMs: restarting ? 0 : state.baseTimeMs,
        playbackTimeMs: restarting ? 0 : state.playbackTimeMs,
        activeGateId: null,
        error: null,
      };
    }

    case 'AUDIO_READY': {
      if (
        state.phase !== 'loading-audio' ||
        event.generation !== state.requestGeneration ||
        event.timeline.lessonId !== state.lessonId ||
        event.timeline.contentVersion !== state.contentVersion
      ) {
        return state;
      }
      const playbackTimeMs = baseToPlayback(event.timeline, state.baseTimeMs);
      return {
        ...state,
        phase: 'playing',
        timeline: event.timeline,
        effectiveEngine: event.effectiveEngine,
        playbackTimeMs,
        error: null,
      };
    }

    case 'AUDIO_FAILED': {
      if (
        state.phase !== 'loading-audio' ||
        event.generation !== state.requestGeneration
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'paused',
        effectiveEngine: 'off',
        error: event.message,
      };
    }

    case 'TICK': {
      if (state.phase !== 'playing') return state;
      if (!Number.isFinite(event.deltaMs) || event.deltaMs < 0) return state;

      const timeline =
        state.timeline ??
        resolveTimeline(lesson, { engine: state.effectiveEngine });
      const oldBase = state.baseTimeMs;
      const nextPlayback = Math.min(
        timeline.playbackDurationMs,
        state.playbackTimeMs + event.deltaMs * state.speed,
      );
      const nextBase = playbackToBase(timeline, nextPlayback);

      const completed = new Set(state.completedGateIds);
      const crossedGate = [...lesson.gates]
        .sort((a, b) => a.atMs - b.atMs)
        .find(
          (g) => !completed.has(g.id) && g.atMs > oldBase && g.atMs <= nextBase,
        );

      if (crossedGate) {
        return {
          ...state,
          phase: 'awaiting-input',
          baseTimeMs: crossedGate.atMs,
          playbackTimeMs: baseToPlayback(timeline, crossedGate.atMs),
          activeGateId: crossedGate.id,
        };
      }

      if (nextPlayback >= timeline.playbackDurationMs) {
        return {
          ...state,
          phase: 'ended',
          baseTimeMs: lesson.instructionalMs,
          playbackTimeMs: timeline.playbackDurationMs,
        };
      }

      return {
        ...state,
        baseTimeMs: nextBase,
        playbackTimeMs: nextPlayback,
      };
    }

    case 'PAUSE': {
      if (state.phase === 'ended') return state;
      return {
        ...state,
        phase: 'paused',
        requestGeneration: state.requestGeneration + 1,
      };
    }

    case 'SEEK': {
      if (!Number.isFinite(event.baseTimeMs)) return state;
      const clampedBase = Math.max(
        0,
        Math.min(lesson.instructionalMs, event.baseTimeMs),
      );
      const timeline =
        state.timeline ??
        resolveTimeline(lesson, { engine: state.effectiveEngine });
      const playbackTimeMs = baseToPlayback(timeline, clampedBase);
      return {
        ...state,
        phase: clampedBase >= lesson.instructionalMs ? 'ended' : 'paused',
        baseTimeMs: clampedBase,
        playbackTimeMs,
        activeGateId: null,
        requestGeneration: state.requestGeneration + 1,
      };
    }

    case 'ANSWER_GATE': {
      if (
        state.phase !== 'awaiting-input' ||
        state.activeGateId !== event.gateId
      ) {
        return state;
      }
      const gate = lesson.gates.find((g) => g.id === event.gateId);
      if (!gate) return state;
      if (
        gate.kind === 'knowledge-check' &&
        event.attemptIds.length < gate.questions.length
      ) {
        return state;
      }
      const nextCompleted = state.completedGateIds.includes(event.gateId)
        ? state.completedGateIds
        : [...state.completedGateIds, event.gateId];
      return {
        ...state,
        phase: 'paused',
        activeGateId: null,
        completedGateIds: nextCompleted,
      };
    }

    case 'SET_SPEED': {
      return {
        ...state,
        speed: event.speed,
      };
    }

    case 'SET_AUDIO': {
      return {
        ...state,
        phase: state.phase === 'ended' ? 'ended' : 'paused',
        requestedEngine: event.engine,
        effectiveEngine: event.engine,
        voice: event.voice,
        timeline: null,
        requestGeneration: state.requestGeneration + 1,
      };
    }

    case 'DISPOSE': {
      return {
        ...state,
        phase: 'disposed',
        requestGeneration: state.requestGeneration + 1,
      };
    }
  }
}
