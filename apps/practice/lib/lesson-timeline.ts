import {
  LEGACY_ANGLES_META,
  LEGACY_ANGLES_NARRATION_CUES,
  LEGACY_ANGLES_OBJECTIVES_TEXT,
  LEGACY_ANGLES_QUIZ_QUESTIONS,
  LEGACY_ANGLES_SCENES,
  LEGACY_ANGLES_TOTAL_DURATION_SEC,
  LEGACY_ANGLES_TYPE_CATALOG,
  LEGACY_ANGLES_VOICE_STYLES,
  type LegacyAngleTypeItem,
  type LegacyLessonScene,
  type LegacyNarrationCue,
  type LegacyQuizQuestion,
  type SfxEvent,
} from './curriculum/legacy-angles';

export type { SfxEvent };
export type NarrationCue = LegacyNarrationCue;
export type LessonScene = LegacyLessonScene;
export type AngleTypeItem = LegacyAngleTypeItem;
export type QuizQuestion = LegacyQuizQuestion;

export const LESSON_META = LEGACY_ANGLES_META;
export const LEARNING_OBJECTIVES = LEGACY_ANGLES_OBJECTIVES_TEXT;
export const TOTAL_DURATION_SEC = LEGACY_ANGLES_TOTAL_DURATION_SEC;
export const SCENES = LEGACY_ANGLES_SCENES;
export const ANGLE_TYPES_CATALOG = LEGACY_ANGLES_TYPE_CATALOG;
export const QUIZ_QUESTIONS = LEGACY_ANGLES_QUIZ_QUESTIONS;
export const NARRATION_CUES = LEGACY_ANGLES_NARRATION_CUES;
export const SCENE_VOICE_STYLES = LEGACY_ANGLES_VOICE_STYLES;

export function getSceneAtTime(timeSec: number): LessonScene {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC - 0.001, timeSec));
  for (const scene of SCENES) {
    if (clamped >= scene.startSec && clamped < scene.endSec) {
      return scene;
    }
  }
  return SCENES[SCENES.length - 1];
}

export function getCueAtTime(timeSec: number): NarrationCue | null {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC - 0.001, timeSec));
  for (const cue of NARRATION_CUES) {
    if (clamped >= cue.startSec && clamped < cue.endSec) {
      return cue;
    }
  }
  return null;
}

export function getSceneLocalTime(timeSec: number, scene: LessonScene): number {
  return Math.max(
    0,
    Math.min(scene.endSec - scene.startSec, timeSec - scene.startSec),
  );
}

export function formatTimecode(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getSceneVoiceStyle(sceneId: string): string {
  return (
    SCENE_VOICE_STYLES[sceneId] ??
    'Warm, articulate, encouraging primary school mathematics teacher explaining angles clearly to Grade 5 students.'
  );
}

export function getUpcomingCues(
  timeSec: number,
  lookaheadCount: number = 2,
): NarrationCue[] {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC - 0.001, timeSec));
  const idx = NARRATION_CUES.findIndex(
    (cue) => clamped >= cue.startSec && clamped < cue.endSec,
  );
  if (idx === -1) return [];
  return NARRATION_CUES.slice(idx, idx + 1 + Math.max(0, lookaheadCount));
}
