'use client';

import React, { useEffect, useRef } from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  LearnerPreferences,
  LessonDefinition,
} from '@/lib/curriculum/types';
import type { LessonPlayerController } from '@/hooks/use-lesson-player';
import {
  formatTimecodeMs,
  getSceneAtBaseTime,
  getSceneByNumber,
} from '@/lib/player/timeline';
import { HyperFramesStage } from '@/components/scenes/HyperFramesStage';

const SPEEDS: readonly LearnerPreferences['speed'][] = [0.95, 1];

export interface FullscreenVideoModalProps {
  lesson: LessonDefinition;
  controller: LessonPlayerController;
  open: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  captionsEnabled: boolean;
  narrationDisclosure?: boolean;
  onToggleCaptions: () => void;
  reducedMotion?: boolean;
  selectedQuizAnswers?: Record<number, string>;
  onSelectQuizAnswer?: (questionId: number, option: string) => void;
}

export function FullscreenVideoModal({
  lesson,
  controller,
  open,
  onClose,
  triggerRef,
  captionsEnabled,
  narrationDisclosure = false,
  onToggleCaptions,
  reducedMotion = false,
  selectedQuizAnswers,
  onSelectQuizAnswer,
}: FullscreenVideoModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const { state } = controller;
  const activeScene = getSceneAtBaseTime(lesson, state.baseTimeMs);
  const isPlaying = state.phase === 'playing';
  const voiceMuted = state.requestedEngine === 'off';

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const appShell = document.getElementById('app-shell-root') as
      (HTMLElement & { inert: boolean }) | null;
    if (appShell) {
      appShell.inert = true;
    }

    const prevFocus =
      triggerRef?.current ?? (document.activeElement as HTMLElement | null);
    closeBtnRef.current?.focus();

    let enteredNative = Boolean(document.fullscreenElement);
    const el = dialogRef.current;
    if (
      el &&
      typeof el.requestFullscreen === 'function' &&
      !document.fullscreenElement
    ) {
      el.requestFullscreen().catch(() => {
        // Native fullscreen may be blocked in automated/headless contexts; dialog overlay handles layout.
      });
    }

    const onFullscreenChange = () => {
      if (document.fullscreenElement) {
        enteredNative = true;
      } else if (enteredNative) {
        enteredNative = false;
        onCloseRef.current();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      if (appShell) {
        appShell.inert = false;
      }
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('keydown', onKeyDown);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
    };
  }, [open, triggerRef]);

  if (!open) return null;

  const handleClose = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  };

  const prevScene = () => {
    const target = Math.max(1, activeScene.number - 1);
    controller.seek(getSceneByNumber(lesson, target).startMs);
  };

  const nextScene = () => {
    const target = Math.min(lesson.scenes.length, activeScene.number + 1);
    controller.seek(getSceneByNumber(lesson, target).startMs);
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${lesson.id} full-screen lesson player`}
      data-testid="fullscreen-video-overlay"
      className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between p-3 sm:p-5 overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0 flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-800 text-sky-300 text-xs font-mono">
            {lesson.id}
          </span>
          <span className="text-sm sm:text-base font-bold font-display truncate">
            Scene {activeScene.number}: {activeScene.title}
          </span>
          <span className="text-xs font-mono tabular-nums text-slate-400 hidden sm:inline">
            {formatTimecodeMs(state.baseTimeMs)} /{' '}
            {formatTimecodeMs(lesson.instructionalMs)}
          </span>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={handleClose}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer"
          aria-label="Exit fullscreen"
        >
          <Minimize2 className="w-4 h-4" />
          Exit Fullscreen
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center py-2">
        <div className="w-full max-w-6xl max-h-full aspect-video">
          <HyperFramesStage
            lesson={lesson}
            baseTimeMs={state.baseTimeMs}
            mode="interactive"
            idPrefix={`fs-${lesson.id}`}
            captionsEnabled={captionsEnabled}
            narrationDisclosure={narrationDisclosure}
            reducedMotion={reducedMotion}
            selectedQuizAnswers={selectedQuizAnswers}
            onSelectQuizAnswer={onSelectQuizAnswer}
          />
        </div>
      </div>

      <div className="shrink-0 max-w-6xl w-full mx-auto bg-slate-900/95 border border-slate-800 rounded-xl p-3 space-y-2">
        {state.phase === 'awaiting-input' && (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-amber-950/70 border border-amber-700/60 px-3 py-2 text-xs text-amber-100">
            <span>
              Interactive pause gate reached. Exit fullscreen to complete the
              check in the lesson panel.
            </span>
            <button
              type="button"
              onClick={handleClose}
              className="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-semibold cursor-pointer shrink-0"
            >
              Return to Gate
            </button>
          </div>
        )}

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-400 w-11">
            {formatTimecodeMs(state.baseTimeMs)}
          </span>
          <input
            type="range"
            aria-label="Fullscreen timeline scrub"
            min={0}
            max={lesson.instructionalMs}
            step={500}
            value={state.baseTimeMs}
            onChange={(e) => controller.seek(Number(e.target.value))}
            className="flex-1 accent-sky-500 cursor-pointer"
          />
          <span className="text-xs font-mono text-slate-400 w-11 text-right">
            {formatTimecodeMs(lesson.instructionalMs)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                isPlaying ? controller.pause() : controller.play()
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => controller.seek(0)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              aria-label="Restart lesson"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={prevScene}
              disabled={activeScene.number <= 1}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 cursor-pointer"
              aria-label="Previous scene"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextScene}
              disabled={activeScene.number >= lesson.scenes.length}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 cursor-pointer"
              aria-label="Next scene"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg bg-slate-800 p-0.5">
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => controller.setSpeed(sp)}
                  className={`px-2 py-1 text-xs font-mono rounded cursor-pointer ${
                    state.speed === sp
                      ? 'bg-sky-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                controller.setAudio(voiceMuted ? 'browser' : 'off', state.voice)
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                voiceMuted
                  ? 'bg-slate-800 text-slate-400'
                  : 'bg-slate-800 text-sky-300'
              }`}
              aria-label={voiceMuted ? 'Unmute voice' : 'Mute voice'}
            >
              {voiceMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              {voiceMuted ? 'Muted' : 'Voice'}
            </button>

            <button
              type="button"
              onClick={onToggleCaptions}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                captionsEnabled
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'bg-slate-800 text-slate-400'
              }`}
              aria-label="Toggle captions"
            >
              <Subtitles className="w-4 h-4" />
              Captions
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs cursor-pointer"
              aria-label="Close fullscreen modal"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
