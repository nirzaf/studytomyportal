import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { trickPose, type Reaction } from './reaction';
import { easePose, responsePose, type GuideMood } from './pose';
import type { TomyRenderer } from './tomy-gl';
import { TomySvg } from './tomy-svg';

/** Calm moods are drawn at 30 frames a second to save battery. */
const CALM: readonly GuideMood[] = ['idle', 'rest'];
/** Falls back to the flat picture when frames take longer than this. */
const SLOW_FRAME_MS = 70;

/**
 * Tomy in 3D where WebGL works, and flat everywhere else. With reduced
 * motion, Tomy changes pose but never moves on its own.
 */
export function TomyFigure({
  active = true,
  mood,
  dir,
  still,
  mouth,
  speaking,
  reaction,
}: {
  active?: boolean;
  mood: GuideMood;
  dir: -1 | 1;
  still: boolean;
  mouth: () => number | null;
  speaking: boolean;
  reaction: Reaction | null;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  const [ready, setReady] = useState(false);
  const wanted = useRef({ mood, dir, still, mouth, speaking, reaction });
  const redraw = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    wanted.current = { mood, dir, still, mouth, speaking, reaction };
    if (active && !flat) redraw.current();
  }, [active, flat, mood, dir, still, mouth, speaking, reaction]);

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
        let frame: number | null = null;
        let last = performance.now();
        let lastDraw = 0;
        let slow = 0;
        const draw = (now: number) => {
          const { mood, dir, still, mouth, speaking, reaction } =
            wanted.current;
          if (priorMood !== mood) {
            priorMood = mood;
            entered = now;
          }
          const target = responsePose(
            mood,
            now / 1_000,
            (now - entered) / 1_000,
            { dir, still },
          );
          pose = still ? target : easePose(pose, target, (now - last) / 1_000);
          // Match the recording's actual loudness, including pauses between words.
          if (!still) {
            const level = speaking ? mouth() : 0;
            if (level !== null && (speaking || mood !== 'celebrate'))
              pose = { ...pose, mouth: level };
          }
          renderer.draw(
            !still && reaction ? trickPose(pose, reaction, now) : pose,
          );
          lastDraw = now;
        };
        const loop = (now: number) => {
          frame = null;
          if (disposed || document.hidden || wanted.current.still) return;
          const gap = now - last;
          if (
            wanted.current.reaction ||
            !CALM.includes(wanted.current.mood) ||
            now - lastDraw > 30
          ) {
            draw(now);
            // Count long gaps between frames; many in a row means a slow device.
            slow = gap > SLOW_FRAME_MS ? slow + 1 : Math.max(0, slow - 1);
            if (slow > 24 && !document.hidden) {
              setFlat(true);
              return;
            }
          }
          last = now;
          frame = requestAnimationFrame(loop);
        };
        const stop = () => {
          if (frame !== null) cancelAnimationFrame(frame);
          frame = null;
        };
        const schedule = () => {
          if (disposed || document.hidden) return;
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
          slow = 0;
          renderer.resize();
          last = performance.now();
          if (!wanted.current.still) draw(last);
          schedule();
        };
        const onLost = (event: Event) => {
          event.preventDefault();
          stop();
          setFlat(true);
        };
        let resize: ResizeObserver | undefined;
        release = () => {
          stop();
          resize?.disconnect();
          element.removeEventListener('webglcontextlost', onLost);
          document.removeEventListener('visibilitychange', onVisibility);
          redraw.current = () => {};
          renderer.destroy();
        };
        // Changing the drawing buffer clears WebGL. Paint its replacement in
        // this observer delivery instead of showing a blank until the next RAF.
        resize = new ResizeObserver(() => {
          if (disposed || document.hidden) return;
          const { width, height } = element;
          renderer.resize();
          if (element.width !== width || element.height !== height) draw(performance.now());
        });
        resize.observe(element);
        element.addEventListener('webglcontextlost', onLost);
        document.addEventListener('visibilitychange', onVisibility);
        redraw.current = schedule;
        if (!document.hidden && !wanted.current.still) draw(performance.now());
        setReady(true);
        schedule();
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

  return (
    <span
      className="tg-figure"
      data-mood={mood}
      data-ready={active && ready && !flat}
    >
      {active && !flat && (
        <canvas ref={canvas} className="tg-canvas" aria-hidden="true" />
      )}
      {(!active || flat || !ready) && <TomySvg mood={mood} dir={dir} />}
    </span>
  );
}
