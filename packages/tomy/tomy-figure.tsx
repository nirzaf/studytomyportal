import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { trickPose, type Reaction } from './reaction';
import { easePose, responsePose, type GuideMood } from './pose';
import type { TomyRenderer } from './tomy-gl';
import type { TravelClock } from './tomy-travel';
import { travelPose } from './travel';
import { TomySvg } from './tomy-svg';
import { tapeMotion } from './tape';
import { anticPose, gazePose, napPose, type AnticClock } from './antics';

/** Calm moods are drawn at 30 frames a second to save battery. */
const CALM: readonly GuideMood[] = ['idle', 'rest'];
/** Falls back to the flat picture when frames take longer than this. */
const SLOW_FRAME_MS = 70;

/**
 * Tomy in 3D where WebGL works, and flat everywhere else. With reduced
 * motion, Tomy changes pose but never moves on its own.
 */
export const TomyFigure = memo(function TomyFigure({
  active = true,
  mood,
  dir,
  still,
  mouth,
  speaking,
  muted: automaticMuted = false,
  reaction,
  travel = null,
  antic = null,
  napping = false,
  gaze,
}: {
  active?: boolean;
  mood: GuideMood;
  dir: -1 | 1;
  still: boolean;
  mouth: () => number | null;
  speaking: boolean;
  /** The learner's mute preference, including when they choose to replay. */
  muted?: boolean;
  reaction: Reaction | null;
  /** A journey in progress: legs, arms and face follow its clock. */
  travel?: TravelClock | null;
  /** A little routine between jobs, layered over the mood. */
  antic?: AnticClock | null;
  /** Asleep on his feet until something wakes him. */
  napping?: boolean;
  /** Where to look, from -1 to 1 around Tomy, such as at the cursor. */
  gaze?: () => { x: number; y: number } | null;
}) {
  // Explicit playback temporarily lifts the tape, without enabling automatic speech.
  const muted = automaticMuted && !speaking;
  const figure = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  const [ready, setReady] = useState(false);
  const wanted = useRef({
    mood,
    dir,
    still,
    mouth,
    speaking,
    muted,
    reaction,
    travel,
    antic,
    napping,
    gaze,
  });
  const redraw = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    wanted.current = {
      mood,
      dir,
      still,
      mouth,
      speaking,
      muted,
      reaction,
      travel,
      antic,
      napping,
      gaze,
    };
    if (active && !flat) redraw.current();
  }, [
    active,
    flat,
    mood,
    dir,
    still,
    mouth,
    speaking,
    muted,
    reaction,
    travel,
    antic,
    napping,
    gaze,
  ]);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !active || flat) return;
    let disposed = false;
    let release: (() => void) | undefined;
    void import('./tomy-gl')
      .then(({ createTomyRenderer }) => {
        if (disposed) return;
        const renderer: TomyRenderer | null = createTomyRenderer(element);
        if (!renderer) {
          setFlat(true);
          return;
        }
        let priorMood = wanted.current.mood;
        let entered = performance.now();
        let pose = responsePose(priorMood, 0, 0, wanted.current);
        let painted = pose;
        const tape = tapeMotion(wanted.current.muted);
        let paintedTape = wanted.current.muted ? 0 : 1;
        let frame: number | null = null;
        let last = entered;
        let lastDraw = entered;
        let slow = 0;
        let failed = false;
        const stop = () => {
          if (frame !== null) cancelAnimationFrame(frame);
          frame = null;
        };
        const fallback = () => {
          failed = true;
          stop();
          setFlat(true);
        };
        const draw = (now: number) => {
          const {
            mood,
            dir,
            still,
            mouth,
            speaking,
            muted,
            reaction,
            travel,
            antic,
            napping,
            gaze,
          } = wanted.current;
          if (priorMood !== mood) {
            priorMood = mood;
            entered = now;
          }
          let target = responsePose(
            mood,
            now / 1_000,
            (now - entered) / 1_000,
            { dir, still },
          );
          if (!still && napping) target = napPose(target, now / 1_000);
          // Following the cursor is eased like any other change of pose.
          else if (
            !still &&
            !travel &&
            gaze &&
            (CALM.includes(mood) || mood === 'point')
          )
            target = gazePose(target, gaze());
          // Calm poses skip frames. Ease from the last actual draw and limit
          // the step when the main thread stalls or a tab has been asleep.
          const dt = Math.min(now - lastDraw, SLOW_FRAME_MS) / 1_000;
          pose = still ? target : easePose(pose, target, dt);
          // Match the recording's actual loudness, including pauses between words.
          if (!still) {
            const level = speaking ? mouth() : 0;
            if (level !== null && (speaking || mood !== 'celebrate'))
              pose = { ...pose, mouth: level };
          }
          const journey = !still && travel ? travel.time() : null;
          if (journey !== null && travel)
            pose = travelPose(pose, travel.plan, journey);
          if (!still && antic && !travel && !napping)
            pose = anticPose(pose, antic, now);
          painted = !still && reaction ? trickPose(pose, reaction, now) : pose;
          paintedTape = tape(muted, still, now);
          if (muted) painted = { ...painted, mouth: 0 };
          renderer.draw(painted, paintedTape);
          lastDraw = now;
        };
        const loop = (now: number) => {
          frame = null;
          const gap = now - last;
          if (disposed || failed || document.hidden || wanted.current.still)
            return;
          if (
            wanted.current.reaction ||
            wanted.current.travel ||
            wanted.current.antic ||
            !CALM.includes(wanted.current.mood) ||
            now - lastDraw > 30
          ) {
            draw(now);
            // Count long gaps between frames; many in a row means a slow device.
            slow = gap > SLOW_FRAME_MS ? slow + 1 : Math.max(0, slow - 1);
            if (slow > 24) return fallback();
          }
          last = now;
          frame = requestAnimationFrame(loop);
        };
        redraw.current = () => {
          if (disposed || failed || document.hidden) return;
          if (wanted.current.still) {
            stop();
            draw(performance.now());
          } else if (frame === null) {
            last = performance.now();
            frame = requestAnimationFrame(loop);
          }
        };
        const onVisibility = () => {
          if (document.hidden) return stop();
          if (disposed || failed) return;
          slow = 0;
          renderer.resize();
          draw(performance.now());
          setReady(true);
          if (!wanted.current.still) redraw.current();
        };
        const onLost = (event: Event) => {
          event.preventDefault();
          fallback();
        };
        const resize = new ResizeObserver(([entry]) => {
          if (disposed || failed || document.hidden) return;
          // Changing canvas dimensions clears its buffer. Restore the same
          // pose before paint, even if the next animation frame is skipped.
          if (renderer.resize(entry.contentRect))
            renderer.draw(painted, paintedTape);
        });
        release = () => {
          stop();
          resize.disconnect();
          element.removeEventListener('webglcontextlost', onLost);
          document.removeEventListener('visibilitychange', onVisibility);
          redraw.current = () => {};
          renderer.destroy();
        };
        resize.observe(element);
        element.addEventListener('webglcontextlost', onLost);
        document.addEventListener('visibilitychange', onVisibility);
        onVisibility();
      })
      .catch(() => {
        if (!disposed) setFlat(true);
      });
    return () => {
      disposed = true;
      release?.();
      setReady(false);
    };
  }, [active, flat]);

  useEffect(() => {
    if (still || !speaking || (active && ready && !flat)) return;
    const lips = figure.current?.querySelector<SVGGElement>('.tg-svg-mouth');
    if (!lips) return;
    let frame = 0;
    const draw = () => {
      const level = mouth();
      // Device speech does not expose its waveform. Keep a steady speaking pose.
      lips.style.transform = 'scaleY(' + (level === null ? 0.65 : 0.25 + 0.85 * level) + ')';
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      lips.style.removeProperty('transform');
    };
  }, [active, flat, ready, speaking, still, mouth]);

  return (
    <span
      ref={figure}
      className="tg-figure"
      data-mood={mood}
      data-muted={muted}
      data-still={still}
      data-ready={active && ready && !flat}
    >
      {active && !flat && (
        <canvas ref={canvas} className="tg-canvas" aria-hidden="true" />
      )}
      {(!active || flat || !ready) && (
        <TomySvg mood={mood} dir={dir} muted={muted} />
      )}
    </span>
  );
});
