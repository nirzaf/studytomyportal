import type {
  LearnerPreferences,
  LessonDefinition,
  ResolvedSegment,
  ResolvedTimeline,
  SceneSpec,
} from '../curriculum/types';

export interface ResolveTimelineOptions {
  engine: LearnerPreferences['voiceEngine'];
  cueDurationsMs?: ReadonlyMap<string, number>;
}

/**
 * Resolves a lesson's base instructional timeline into intrinsic 1× playback segments
 * split at every scene, cue, and gate boundary.
 */
export function resolveTimeline(
  lesson: LessonDefinition,
  options: ResolveTimelineOptions,
): ResolvedTimeline {
  const boundarySet = new Set<number>([0, lesson.instructionalMs]);
  for (const scene of lesson.scenes) {
    boundarySet.add(scene.startMs);
    boundarySet.add(scene.endMs);
  }
  for (const cue of lesson.cues) {
    boundarySet.add(cue.startMs);
    boundarySet.add(cue.endMs);
  }
  for (const gate of lesson.gates) {
    boundarySet.add(gate.atMs);
  }

  const boundaries = [...boundarySet]
    .filter((b) => Number.isFinite(b) && b >= 0 && b <= lesson.instructionalMs)
    .sort((a, b) => a - b);

  const segments: ResolvedSegment[] = [];
  let playbackCursor = 0;

  for (let i = 0; i < boundaries.length - 1; i += 1) {
    const baseStartMs = boundaries[i];
    const baseEndMs = boundaries[i + 1];
    if (baseEndMs <= baseStartMs) continue;
    const baseDuration = baseEndMs - baseStartMs;

    const cue =
      lesson.cues.find(
        (c) => baseStartMs >= c.startMs && baseEndMs <= c.endMs,
      ) ?? null;

    let duration = baseDuration;
    let source: ResolvedSegment['source'] = 'silent';
    let durationKind: ResolvedSegment['durationKind'] = 'none';
    let audioDurationMs = 0;

    if (cue) {
      if (options.engine === 'openai') {
        const decoded = options.cueDurationsMs?.get(cue.id);
        if (
          typeof decoded === 'number' &&
          Number.isFinite(decoded) &&
          decoded > 0
        ) {
          const cueBaseDuration = Math.max(1, cue.endMs - cue.startMs);
          const resolvedCueDuration = Math.max(decoded, cueBaseDuration);
          const cueProgress = baseDuration / cueBaseDuration;
          audioDurationMs = decoded * cueProgress;
          duration = resolvedCueDuration * cueProgress;
          source = 'prepared-audio';
          durationKind = 'decoded';
        }
      } else if (options.engine === 'browser') {
        audioDurationMs = baseDuration;
        duration = baseDuration;
        source = 'browser-speech';
        durationKind = 'estimated';
      }
    }

    const playbackStartMs = playbackCursor;
    const playbackEndMs = playbackCursor + duration;
    playbackCursor = playbackEndMs;

    segments.push({
      baseStartMs,
      baseEndMs,
      playbackStartMs,
      playbackEndMs,
      cueId: cue ? cue.id : null,
      source,
      durationKind,
      audioDurationMs,
    });
  }

  return {
    lessonId: lesson.id,
    contentVersion: lesson.contentVersion,
    timeBasis: 'unscaled-ms',
    segments,
    playbackDurationMs: playbackCursor,
  };
}

export function baseToPlayback(
  timeline: ResolvedTimeline,
  baseTimeMs: number,
): number {
  if (timeline.segments.length === 0) return 0;
  if (!Number.isFinite(baseTimeMs) || baseTimeMs <= 0) return 0;
  const last = timeline.segments[timeline.segments.length - 1];
  if (baseTimeMs >= last.baseEndMs) return timeline.playbackDurationMs;

  for (const seg of timeline.segments) {
    if (baseTimeMs >= seg.baseStartMs && baseTimeMs <= seg.baseEndMs) {
      const baseSpan = seg.baseEndMs - seg.baseStartMs;
      if (baseSpan <= 0) return seg.playbackStartMs;
      const ratio = (baseTimeMs - seg.baseStartMs) / baseSpan;
      return (
        seg.playbackStartMs + ratio * (seg.playbackEndMs - seg.playbackStartMs)
      );
    }
  }
  return timeline.playbackDurationMs;
}

export function playbackToBase(
  timeline: ResolvedTimeline,
  playbackTimeMs: number,
): number {
  if (timeline.segments.length === 0) return 0;
  if (!Number.isFinite(playbackTimeMs) || playbackTimeMs <= 0) return 0;
  const last = timeline.segments[timeline.segments.length - 1];
  if (playbackTimeMs >= timeline.playbackDurationMs) return last.baseEndMs;

  for (const seg of timeline.segments) {
    if (
      playbackTimeMs >= seg.playbackStartMs &&
      playbackTimeMs <= seg.playbackEndMs
    ) {
      const playSpan = seg.playbackEndMs - seg.playbackStartMs;
      if (playSpan <= 0) return seg.baseStartMs;
      const ratio = (playbackTimeMs - seg.playbackStartMs) / playSpan;
      return seg.baseStartMs + ratio * (seg.baseEndMs - seg.baseStartMs);
    }
  }
  return last.baseEndMs;
}

export function segmentAtPlaybackTime(
  timeline: ResolvedTimeline,
  playbackTimeMs: number,
): ResolvedSegment | null {
  if (timeline.segments.length === 0 || !Number.isFinite(playbackTimeMs)) {
    return null;
  }
  const clamped = Math.max(
    0,
    Math.min(Math.max(0, timeline.playbackDurationMs - 0.001), playbackTimeMs),
  );
  for (const seg of timeline.segments) {
    if (clamped >= seg.playbackStartMs && clamped < seg.playbackEndMs) {
      return seg;
    }
  }
  return timeline.segments[timeline.segments.length - 1] ?? null;
}

export function getSceneAtBaseTime(
  lesson: LessonDefinition,
  baseTimeMs: number,
): SceneSpec {
  const clamped = Number.isFinite(baseTimeMs)
    ? Math.max(0, Math.min(lesson.instructionalMs, baseTimeMs))
    : 0;
  return (
    lesson.scenes.find((s) => clamped >= s.startMs && clamped < s.endMs) ??
    lesson.scenes[lesson.scenes.length - 1]
  );
}

export function getSceneByNumber(
  lesson: LessonDefinition,
  sceneNumber: number,
): SceneSpec {
  const idx =
    Number.isInteger(sceneNumber) && sceneNumber >= 1 && sceneNumber <= 9
      ? sceneNumber - 1
      : 0;
  return lesson.scenes[idx] ?? lesson.scenes[0];
}

export function formatTimecodeMs(ms: number): string {
  const safeSec = Math.max(
    0,
    Math.floor((Number.isFinite(ms) ? ms : 0) / 1000),
  );
  const mins = Math.floor(safeSec / 60)
    .toString()
    .padStart(2, '0');
  const secs = (safeSec % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}
