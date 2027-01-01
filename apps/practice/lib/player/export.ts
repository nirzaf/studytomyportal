import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StageSvg } from '../../components/scenes/StageSvg';
import { playProceduralSfx } from '../audio-engine';
import type {
  ExportResult,
  ExportSpec,
  ExportState,
  LessonDefinition,
  TtsRequest,
  TtsSuccess,
} from '../curriculum/types';
import { baseToPlayback, playbackToBase, resolveTimeline } from './timeline';

export const EXPORT_MIME_CANDIDATES = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
] as const;

export function pickSupportedMimeType(
  isTypeSupported: (mime: string) => boolean,
): string | null {
  for (const mime of EXPORT_MIME_CANDIDATES) {
    if (isTypeSupported(mime)) return mime;
  }
  return null;
}

export function buildExportFilename(
  lesson: LessonDefinition,
  spec: ExportSpec,
): string {
  const base = `Studytomy Portal - ${lesson.id} - v${lesson.contentVersion}`;
  if (spec.baseStartMs === 0 && spec.baseEndMs === lesson.instructionalMs) {
    return `${base}-full.webm`;
  }
  const matchingScene = lesson.scenes.find(
    (s) => s.startMs === spec.baseStartMs && s.endMs === spec.baseEndMs,
  );
  if (matchingScene) {
    return `${base}-scene-${matchingScene.number}.webm`;
  }
  return `${base}-preview.webm`;
}

export interface ExportRuntimeDeps {
  fetcher?: typeof fetch;
  isTypeSupported?: (mime: string) => boolean;
  createCanvas?: (w: number, h: number) => HTMLCanvasElement;
  createAudioContext?: () => AudioContext;
  createRecorder?: (stream: MediaStream, mimeType: string) => MediaRecorder;
  decodeSvgToDrawable?: (
    svgMarkup: string,
    signal: AbortSignal,
  ) => Promise<{ drawable: CanvasImageSource; cleanup: () => void }>;
  isDocumentHidden?: () => boolean;
  waitMs?: (ms: number, signal: AbortSignal) => Promise<void>;
  now?: () => number;
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes.buffer;
}

/** Begin resuming from the caller's user gesture before export awaits network I/O. */
export function beginAudioContextResume(
  context: Pick<AudioContext, 'state' | 'resume'>,
): Promise<boolean> {
  if (context.state === 'running') return Promise.resolve(true);
  try {
    return context.resume().then(
      () => context.state === 'running',
      () => false,
    );
  } catch {
    return Promise.resolve(false);
  }
}

function defaultDecodeSvg(
  svgMarkup: string,
  signal: AbortSignal,
): Promise<{ drawable: CanvasImageSource; cleanup: () => void }> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Aborted'));
      return;
    }
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      resolve({
        drawable: img,
        cleanup: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode exported SVG frame'));
    };
    img.src = url;
  });
}

function defaultWaitMs(ms: number, signal: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Exports a deterministic video range from a LessonDefinition using an isolated
 * StageSvg renderer, resolved timeline, canvas capture stream, and MediaRecorder.
 */
export async function exportLesson(
  lesson: LessonDefinition,
  spec: ExportSpec,
  signal: AbortSignal,
  onState: (state: ExportState) => void,
  deps: ExportRuntimeDeps = {},
): Promise<ExportResult> {
  if (
    spec.lessonId !== lesson.id ||
    spec.contentVersion !== lesson.contentVersion ||
    !Number.isFinite(spec.baseStartMs) ||
    !Number.isFinite(spec.baseEndMs) ||
    spec.baseStartMs < 0 ||
    spec.baseStartMs >= spec.baseEndMs ||
    spec.baseEndMs > lesson.instructionalMs ||
    spec.width !== 1280 ||
    spec.height !== 720
  ) {
    return {
      status: 'failed',
      code: 'RENDER_FAILED',
      message: 'Invalid export specification bounds or version.',
    };
  }

  const isTypeSupported =
    deps.isTypeSupported ??
    ((m: string) =>
      typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m));
  const mimeType = pickSupportedMimeType(isTypeSupported);
  if (!mimeType) {
    onState({
      phase: 'failed',
      completedFrames: 0,
      totalFrames: 0,
      error: 'WebM video export is unsupported in this browser.',
    });
    return {
      status: 'failed',
      code: 'UNSUPPORTED',
      message: 'WebM video export is unsupported in this browser.',
    };
  }

  if (signal.aborted) {
    onState({
      phase: 'cancelled',
      completedFrames: 0,
      totalFrames: 0,
      error: null,
    });
    return { status: 'cancelled' };
  }

  onState({
    phase: 'preparing',
    completedFrames: 0,
    totalFrames: 0,
    error: null,
  });

  const fetcher = deps.fetcher ?? fetch;
  const cueDurationsMs = new Map<string, number>();
  const decodedBuffers = new Map<string, AudioBuffer>();
  let audioCtx: AudioContext | null = null;
  let audioContextReady: Promise<boolean> = Promise.resolve(true);
  let stream: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  const activeSources: AudioBufferSourceNode[] = [];
  let cachedDrawable: {
    drawable: CanvasImageSource;
    cleanup: () => void;
  } | null = null;

  try {
    const overlappingCues = lesson.cues.filter(
      (c) => c.endMs > spec.baseStartMs && c.startMs < spec.baseEndMs,
    );

    if (spec.audio === 'cached-openai' && overlappingCues.length > 0) {
      const CtxFactory =
        deps.createAudioContext ??
        (() => {
          const Ctx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          return new Ctx();
        });
      audioCtx = CtxFactory();
      // Call resume synchronously with the user's export gesture. Waiting until
      // after the TTS fetch can lose browser activation and silently export mute.
      audioContextReady = beginAudioContextResume(audioCtx);

      for (const cue of overlappingCues) {
        if (signal.aborted) {
          onState({
            phase: 'cancelled',
            completedFrames: 0,
            totalFrames: 0,
            error: null,
          });
          return { status: 'cancelled' };
        }
        const req: TtsRequest = {
          lessonId: lesson.id,
          contentVersion: lesson.contentVersion,
          cueId: cue.id,
          voice: spec.voice,
        };
        const res = await fetcher('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(req),
          signal,
        });
        if (!res.ok) {
          onState({
            phase: 'failed',
            completedFrames: 0,
            totalFrames: 0,
            error:
              'Prepared narration audio is unavailable; choose Silent captioned export.',
          });
          return {
            status: 'failed',
            code: 'AUDIO_UNAVAILABLE',
            message:
              'Prepared narration audio is unavailable; choose Silent captioned export.',
          };
        }
        const payload = (await res.json()) as TtsSuccess;
        const raw = base64ToArrayBuffer(payload.audioBase64);
        const decoded = await audioCtx.decodeAudioData(raw.slice(0));
        decodedBuffers.set(cue.id, decoded);
        cueDurationsMs.set(cue.id, Math.round(decoded.duration * 1000));
      }

      if (!(await audioContextReady)) {
        onState({
          phase: 'failed',
          completedFrames: 0,
          totalFrames: 0,
          error: 'The browser could not start audio for this narrated export.',
        });
        return {
          status: 'failed',
          code: 'AUDIO_UNAVAILABLE',
          message:
            'The browser could not start audio for this narrated export.',
        };
      }
    }

    const timeline = resolveTimeline(lesson, {
      engine: spec.audio === 'cached-openai' ? 'openai' : 'off',
      cueDurationsMs,
    });
    const resolvedStartMs = baseToPlayback(timeline, spec.baseStartMs);
    const resolvedEndMs = baseToPlayback(timeline, spec.baseEndMs);
    const resolvedSpanMs = Math.max(1, resolvedEndMs - resolvedStartMs);
    const durationSeconds = resolvedSpanMs / 1000 / spec.speed;
    const totalFrames = Math.max(1, Math.ceil(durationSeconds * spec.fps));

    const canvas = deps.createCanvas
      ? deps.createCanvas(spec.width, spec.height)
      : (() => {
          const c = document.createElement('canvas');
          c.width = spec.width;
          c.height = spec.height;
          return c;
        })();
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) {
      return {
        status: 'failed',
        code: 'RENDER_FAILED',
        message: 'Could not acquire 2D canvas context for export.',
      };
    }

    const canvasStream = canvas.captureStream(spec.fps);
    const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

    if (
      spec.audio === 'cached-openai' &&
      audioCtx &&
      'createMediaStreamDestination' in audioCtx
    ) {
      const dest = (
        audioCtx as AudioContext & {
          createMediaStreamDestination(): MediaStreamAudioDestinationNode;
        }
      ).createMediaStreamDestination();
      const cuePlaybackRanges = new Map<
        string,
        { startMs: number; endMs: number }
      >();
      for (const seg of timeline.segments) {
        if (!seg.cueId) continue;
        const range = cuePlaybackRanges.get(seg.cueId);
        if (range) {
          range.endMs = seg.playbackEndMs;
        } else {
          cuePlaybackRanges.set(seg.cueId, {
            startMs: seg.playbackStartMs,
            endMs: seg.playbackEndMs,
          });
        }
      }

      for (const [cueId, range] of cuePlaybackRanges) {
        if (range.endMs <= resolvedStartMs || range.startMs >= resolvedEndMs) {
          continue;
        }
        const buf = decodedBuffers.get(cueId);
        if (!buf) continue;
        const clipPlayStart = Math.max(range.startMs, resolvedStartMs);
        const bufferOffsetSec = Math.max(
          0,
          (clipPlayStart - range.startMs) / 1000,
        );
        if (bufferOffsetSec >= buf.duration) continue;
        const whenSec = (clipPlayStart - resolvedStartMs) / 1000 / spec.speed;
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = spec.speed;
        src.connect(dest);
        src.start(audioCtx.currentTime + whenSec, bufferOffsetSec);
        activeSources.push(src);
      }
      if (spec.soundEffects) {
        for (const cue of lesson.cues) {
          if (!cue.sfx) continue;
          const range = cuePlaybackRanges.get(cue.id);
          if (
            !range ||
            range.startMs < resolvedStartMs ||
            range.startMs >= resolvedEndMs
          )
            continue;
          const whenSec = (range.startMs - resolvedStartMs) / 1000 / spec.speed;
          playProceduralSfx(
            audioCtx,
            cue.sfx,
            dest,
            audioCtx.currentTime + whenSec,
          );
        }
      }
      tracks.push(...dest.stream.getAudioTracks());
    }

    stream = new MediaStream(tracks);
    recorder = deps.createRecorder
      ? deps.createRecorder(stream, mimeType)
      : new MediaRecorder(stream, { mimeType });

    const chunks: Blob[] = [];
    let recorderError: string | null = null;
    const stoppedPromise = new Promise<void>((resolve) => {
      recorder!.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };
      recorder!.onerror = () => {
        recorderError = 'MediaRecorder failed during export.';
        resolve();
      };
      recorder!.onstop = () => {
        resolve();
      };
    });

    recorder.start(250);
    onState({
      phase: 'recording',
      completedFrames: 0,
      totalFrames,
      error: null,
    });

    const decodeSvg = deps.decodeSvgToDrawable ?? defaultDecodeSvg;
    const waitMs = deps.waitMs ?? defaultWaitMs;
    const isHidden =
      deps.isDocumentHidden ??
      (() => typeof document !== 'undefined' && document.hidden);
    const now = deps.now ?? (() => performance.now());

    let nextTargetWall = now();
    const frameIntervalMs = 1000 / spec.fps;
    let paintedFrames = 0;
    let missedFrames = 0;
    let lastRenderKey: string | null = null;

    for (let k = 0; k < totalFrames; k += 1) {
      const frameStartWall = now();
      if (signal.aborted) {
        onState({
          phase: 'cancelled',
          completedFrames: paintedFrames,
          totalFrames,
          error: null,
        });
        return { status: 'cancelled' };
      }
      if (isHidden()) {
        onState({
          phase: 'failed',
          completedFrames: paintedFrames,
          totalFrames,
          error:
            'Export paused/cancelled because the browser tab became hidden.',
        });
        return {
          status: 'failed',
          code: 'RENDER_FAILED',
          message: 'Export cannot complete while tab is hidden.',
        };
      }
      if (recorderError) {
        onState({
          phase: 'failed',
          completedFrames: paintedFrames,
          totalFrames,
          error: recorderError,
        });
        return {
          status: 'failed',
          code: 'RECORD_FAILED',
          message: recorderError,
        };
      }

      const wallElapsedSec = k / spec.fps;
      const resolvedAtMs = Math.min(
        resolvedEndMs,
        resolvedStartMs + wallElapsedSec * 1000 * spec.speed,
      );
      const baseAtMs = playbackToBase(timeline, resolvedAtMs);

      const scene =
        lesson.scenes.find(
          (candidate) =>
            baseAtMs >= candidate.startMs && baseAtMs < candidate.endMs,
        ) ?? lesson.scenes[lesson.scenes.length - 1];
      let renderKey = `frame-${k}`;
      if (scene.visual.renderer === 'manipulative') {
        const localMs = Math.max(0, baseAtMs - scene.startMs);
        let keyframeIndex = -1;
        for (let i = 0; i < scene.visual.frames.length; i += 1) {
          if (scene.visual.frames[i].atMs <= localMs) keyframeIndex = i;
        }
        const activeCue = lesson.cues.find(
          (cue) => baseAtMs >= cue.startMs && baseAtMs < cue.endMs,
        );
        // Manipulative exports use reduced motion, so the illustration changes
        // only at keyframes. The caption and clock change at cue and second
        // boundaries. Reuse the decoded SVG between those boundaries while
        // still painting every MediaRecorder frame to preserve the A/V clock.
        renderKey = [
          scene.id,
          Math.floor(baseAtMs / 1000),
          activeCue?.id ?? '',
          keyframeIndex,
          spec.captions ? 'captions' : 'no-captions',
          spec.audio === 'cached-openai' ? 'narration' : 'silent',
        ].join('|');
      }

      if (renderKey !== lastRenderKey || !cachedDrawable) {
        cachedDrawable?.cleanup();
        cachedDrawable = null;
        const svgMarkup = renderToStaticMarkup(
          React.createElement(StageSvg, {
            lesson,
            baseTimeMs: baseAtMs,
            mode: 'export',
            idPrefix: `exp-${lesson.id}`,
            captionsEnabled: spec.captions,
            narrationDisclosure: spec.audio === 'cached-openai',
            reducedMotion: true,
          }),
        );
        cachedDrawable = await decodeSvg(svgMarkup, signal);
        lastRenderKey = renderKey;
      }

      ctx2d.clearRect(0, 0, spec.width, spec.height);
      ctx2d.drawImage(cachedDrawable.drawable, 0, 0, spec.width, spec.height);
      paintedFrames += 1;

      onState({
        phase: 'recording',
        completedFrames: paintedFrames,
        totalFrames,
        error: null,
      });

      const frameRenderMs = now() - frameStartWall;
      nextTargetWall += frameIntervalMs;
      if (frameRenderMs > frameIntervalMs * 4) {
        missedFrames += 1;
      }
      const sleepMs = nextTargetWall - now();
      if (sleepMs > 0) {
        await waitMs(sleepMs, signal);
      } else if (sleepMs < -frameIntervalMs * 2) {
        nextTargetWall = now();
      }
    }

    if (missedFrames / totalFrames > 0.05) {
      const msg = `Missed too many frames (${missedFrames}/${totalFrames}).`;
      onState({
        phase: 'failed',
        completedFrames: paintedFrames,
        totalFrames,
        error: msg,
      });
      return {
        status: 'failed',
        code: 'RENDER_FAILED',
        message: msg,
      };
    }

    onState({
      phase: 'finalising',
      completedFrames: paintedFrames,
      totalFrames,
      error: null,
    });

    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
    await stoppedPromise;

    if (recorderError) {
      onState({
        phase: 'failed',
        completedFrames: paintedFrames,
        totalFrames,
        error: recorderError,
      });
      return {
        status: 'failed',
        code: 'RECORD_FAILED',
        message: recorderError,
      };
    }

    const blob = new Blob(chunks, { type: mimeType });
    if (blob.size === 0) {
      const msg = 'Exported video produced an empty file.';
      onState({
        phase: 'failed',
        completedFrames: paintedFrames,
        totalFrames,
        error: msg,
      });
      return {
        status: 'failed',
        code: 'RECORD_FAILED',
        message: msg,
      };
    }

    onState({
      phase: 'complete',
      completedFrames: paintedFrames,
      totalFrames,
      error: null,
    });

    return {
      status: 'complete',
      blob,
      filename: buildExportFilename(lesson, spec),
      mimeType,
    };
  } catch (err) {
    if (signal.aborted) {
      onState({
        phase: 'cancelled',
        completedFrames: 0,
        totalFrames: 0,
        error: null,
      });
      return { status: 'cancelled' };
    }
    const msg = err instanceof Error ? err.message : 'Export failed.';
    onState({
      phase: 'failed',
      completedFrames: 0,
      totalFrames: 0,
      error: msg,
    });
    return { status: 'failed', code: 'RECORD_FAILED', message: msg };
  } finally {
    cachedDrawable?.cleanup();
    cachedDrawable = null;
    for (const src of activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        // ignore
      }
    }
    if (stream) {
      for (const track of stream.getTracks()) {
        try {
          track.stop();
        } catch {
          // ignore
        }
      }
    }
    if (audioCtx) {
      await audioCtx.close().catch(() => {});
    }
  }
}
