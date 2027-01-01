import { useEffect, useState, type PointerEvent } from 'react';
import type { Solid } from '@/lib/three-d/model';
import type { SceneProps } from '../scene-kit';

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/** Session owns evidence. This local clock is just a finite illustration of a tested setup. */
export function useTrial(
  { outcome, runs = 0, inspection, readOnly }: SceneProps,
  duration: number,
) {
  const [frame, setFrame] = useState({ run: -1, fraction: 0 });
  const step = inspection?.step;
  const tested = outcome !== 'none';
  const motion =
    typeof window !== 'undefined' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (!tested || readOnly || step !== undefined || !runs || !motion) return;
    let animation = 0;
    const start = performance.now();
    function draw(now: number) {
      const fraction = clamp((now - start) / duration, 0, 1);
      setFrame({ run: runs, fraction });
      if (fraction < 1) animation = requestAnimationFrame(draw);
    }
    animation = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animation);
  }, [runs, step, tested, duration, readOnly, motion]);
  if (!tested) return 0;
  if (readOnly || step !== undefined || !runs || !motion) return 1;
  return runs === frame.run ? frame.fraction : 0;
}

/** Pointer shortcuts use viewBox coordinates, so CSS scaling and zoom keep the same stops. */
export function grip(props: SceneProps, apply: (x: number, y: number) => void) {
  if (props.readOnly || props.outcome === 'solved') return {};
  function update(e: PointerEvent<SVGElement>) {
    const matrix = e.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    apply(x, y);
  }
  return {
    className: 'ls-game-drag',
    onPointerDown: (e: PointerEvent<SVGElement>) => {
      if (!e.isPrimary || e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      update(e);
    },
    onPointerMove: (e: PointerEvent<SVGElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) update(e);
    },
  };
}

export function Inspect({
  props,
  label,
}: {
  props: SceneProps;
  label: string;
}) {
  const active = !!props.inspection?.inspect;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => props.onInspect?.('inspect', active ? 0 : 1)}
    >
      Inspect · {label}
    </button>
  );
}

/** Push simple geometry into one renderer-independent scene description. */
export function bench() {
  const solids: Solid[] = [];
  const shape =
    (kind: Solid['shape']) =>
    (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: string,
      finish: Partial<
        Pick<
          Solid,
          | 'turn'
          | 'metal'
          | 'rough'
          | 'glow'
          | 'clear'
          | 'taper'
          | 'sides'
          | 'print'
          | 'outline'
          | 'castShadow'
          | 'id'
          | 'motion'
          | 'glide'
        >
      > = {},
    ) => {
      solids.push({
        shape: kind,
        at: [x, y, z],
        size: [w, h, d],
        color,
        ...finish,
      });
    };
  const box = shape('box');
  const rod = (
    x: number,
    y: number,
    x2: number,
    y2: number,
    z: number,
    width: number,
    color: string,
    glow = 0,
  ) => {
    const length = Math.hypot(y2 - y, x2 - x);
    if (length > 0.0001)
      box((x + x2) / 2, (y + y2) / 2, z, length, width, width, color, {
        turn: [0, 0, (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI],
        glow,
      });
  };
  return {
    solids,
    box,
    rod,
    ball: shape('sphere'),
    disc: shape('cylinder'),
    ring: shape('torus'),
    plate: shape('plate'),
    cone: shape('cone'),
    pill: shape('capsule'),
  };
}
