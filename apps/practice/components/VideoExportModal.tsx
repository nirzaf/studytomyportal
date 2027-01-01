'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Film,
  Loader2,
  X,
} from 'lucide-react';
import type {
  ExportResult,
  ExportSpec,
  ExportState,
  LearnerPreferences,
  LessonDefinition,
  SceneSpec,
} from '@/lib/curriculum/types';
import {
  buildExportFilename,
  exportLesson,
  pickSupportedMimeType,
} from '@/lib/player/export';
import { formatTimecodeMs } from '@/lib/player/timeline';

export interface VideoExportModalProps {
  lesson: LessonDefinition;
  activeScene: SceneSpec;
  open: boolean;
  onClose: () => void;
  defaultVoice?: LearnerPreferences['voice'];
  captionsDefault?: boolean;
}

const DEFAULT_EXPORT_STATE: ExportState = {
  phase: 'idle',
  completedFrames: 0,
  totalFrames: 0,
  error: null,
};

export function VideoExportModal({
  lesson,
  activeScene,
  open,
  onClose,
  defaultVoice = 'marin',
  captionsDefault = true,
}: VideoExportModalProps) {
  const [range, setRange] = useState<'preview' | 'scene' | 'full'>('preview');
  const [fps, setFps] = useState<15 | 24 | 30>(15);
  const [speed, setSpeed] = useState<LearnerPreferences['speed']>(1);
  const [captions, setCaptions] = useState(captionsDefault);
  const [soundEffects, setSoundEffects] = useState(true);
  const [audioMode, setAudioMode] = useState<'cached-openai' | 'silent'>(
    'cached-openai',
  );
  const [exportState, setExportState] =
    useState<ExportState>(DEFAULT_EXPORT_STATE);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>('');

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    };
  }, [downloadUrl]);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      setExportState(DEFAULT_EXPORT_STATE);
      setResult(null);
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(null);
      }
    }
  }, [open, downloadUrl]);

  if (!open) return null;

  const isRunning =
    exportState.phase === 'preparing' ||
    exportState.phase === 'recording' ||
    exportState.phase === 'finalising';

  const baseStartMs = range === 'scene' ? activeScene.startMs : 0;
  const baseEndMs =
    range === 'preview'
      ? Math.min(lesson.instructionalMs, 18_000)
      : range === 'scene'
        ? activeScene.endMs
        : lesson.instructionalMs;

  const mimeSupported =
    typeof MediaRecorder !== 'undefined' &&
    typeof MediaRecorder.isTypeSupported === 'function'
      ? pickSupportedMimeType((m) => MediaRecorder.isTypeSupported(m))
      : null;

  const buildSpec = (): ExportSpec => ({
    lessonId: lesson.id,
    contentVersion: lesson.contentVersion,
    baseStartMs,
    baseEndMs,
    fps,
    width: 1280,
    height: 720,
    speed,
    audio: audioMode,
    voice: defaultVoice,
    music: 'off',
    soundEffects,
    captions,
  });

  const handleStart = async () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setResult(null);
    const controller = new AbortController();
    abortRef.current = controller;

    const spec = buildSpec();
    const res = await exportLesson(
      lesson,
      spec,
      controller.signal,
      setExportState,
    );
    setResult(res);

    if (res.status === 'complete') {
      const url = URL.createObjectURL(res.blob);
      setDownloadUrl(url);
      setDownloadName(res.filename || buildExportFilename(lesson, spec));
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const progressPct =
    exportState.totalFrames > 0
      ? Math.min(
          100,
          Math.round(
            (exportState.completedFrames / exportState.totalFrames) * 100,
          ),
        )
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Export ${lesson.id} WebM video`}
      data-testid="video-export-modal"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-sky-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900 font-display">
                Export Lesson Video ({lesson.id})
              </h2>
              <p className="text-xs text-slate-600">
                Renders a deterministic 1280×720 WebM without interrupting
                playback.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!mimeSupported && (
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                WebM `MediaRecorder` codecs are not available in this browser
                environment.
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Clip Range
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'preview', label: '18s Preview' },
                  { id: 'scene', label: `Scene ${activeScene.number}` },
                  { id: 'full', label: 'Full Lesson' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setRange(opt.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                    range === opt.id
                      ? 'bg-sky-700 text-white border-sky-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-slate-600 font-mono">
              {formatTimecodeMs(baseStartMs)} → {formatTimecodeMs(baseEndMs)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="export-fps"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1"
              >
                Frame Rate
              </label>
              <select
                id="export-fps"
                disabled={isRunning}
                value={fps}
                onChange={(e) => setFps(Number(e.target.value) as 15 | 24 | 30)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value={15}>15 FPS (Fast)</option>
                <option value={24}>24 FPS (Standard)</option>
                <option value={30}>30 FPS (Smooth)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="export-speed"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1"
              >
                Playback Speed
              </label>
              <select
                id="export-speed"
                disabled={isRunning}
                value={speed}
                onChange={(e) =>
                  setSpeed(
                    Number(e.target.value) as LearnerPreferences['speed'],
                  )
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value={0.95}>0.95x</option>
                <option value={1}>1.0x</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="export-audio"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1"
              >
                Audio Track
              </label>
              <select
                id="export-audio"
                disabled={isRunning}
                value={audioMode}
                onChange={(e) =>
                  setAudioMode(e.target.value as 'cached-openai' | 'silent')
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="cached-openai">Validated AI narration</option>
                <option value="silent">Silent video only</option>
              </select>
            </div>

            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isRunning}
                  checked={captions}
                  onChange={(e) => setCaptions(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600"
                />
                Burn in captions
              </label>
            </div>

            <div className="col-span-2">
              <label className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isRunning}
                  checked={soundEffects}
                  onChange={(e) => setSoundEffects(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600"
                />
                Include visual sound effects
              </label>
            </div>

            {audioMode === 'cached-openai' && (
              <p className="col-span-2 text-xs text-slate-600">
                This export includes approved narration audio. Every cue must be
                available; export fails if any cue is missing.
              </p>
            )}
          </div>

          {(isRunning || exportState.phase !== 'idle') && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 capitalize flex items-center gap-1.5">
                  {isRunning && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600" />
                  )}
                  {exportState.phase}
                </span>
                <span className="font-mono text-slate-600">
                  {exportState.completedFrames} / {exportState.totalFrames}{' '}
                  frames ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-sky-700 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {result?.status === 'failed' && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <div>
                <div className="font-semibold">{result.code}</div>
                <div>{result.message}</div>
              </div>
            </div>
          )}

          {result?.status === 'cancelled' && (
            <div className="rounded-xl bg-slate-100 border border-slate-200 p-3 text-xs text-slate-700">
              Export cancelled.
            </div>
          )}

          {result?.status === 'complete' && downloadUrl && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-2">
              <div className="flex items-start gap-2 text-xs text-emerald-900">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                <div>
                  <div className="font-semibold">
                    Video ready (
                    {Math.max(1, Math.round(result.blob.size / 1024))} KiB,{' '}
                    {result.mimeType})
                  </div>
                </div>
              </div>
              <a
                href={downloadUrl}
                download={downloadName}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
              >
                <Download className="w-4 h-4" />
                Download {downloadName}
              </a>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 bg-slate-50">
          {isRunning ? (
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded-lg border border-rose-300 bg-rose-50 text-rose-800 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
            >
              Cancel Export
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Film className="w-4 h-4" />
                Start Export
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
