import { deepen } from '../contrast';
import { Powers, textWidth } from '../scene-kit';
import { useId, type ReactNode } from 'react';
import type { Solid } from '@/lib/three-d/model';

/*
 * Small drawing helpers shared by the Grade 7 scenes. Everything is original
 * line art: no textbook pictures, no publisher artwork.
 */

/** A prefix for gradient and pattern ids that is safe inside url(#…). */
export function useSvgId(name: string) {
  return `${name}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

/** A soft drop shadow, drawn as an offset blurred copy without filters. */
export function Shadow({
  children,
  dx = 0,
  dy = 4,
  opacity = 0.16,
}: {
  children: ReactNode;
  dx?: number;
  dy?: number;
  opacity?: number;
}) {
  return (
    <g
      transform={`translate(${dx} ${dy})`}
      opacity={opacity}
      fill="#0b1b28"
      stroke="none"
    >
      {children}
    </g>
  );
}

/** A rounded label tab with centred text. */
export function Tab({
  x,
  y,
  text,
  fill = '#172b3a',
  color = '#fff',
  size = 11,
  padding = 5,
}: {
  x: number;
  y: number;
  text: string;
  fill?: string;
  color?: string;
  size?: number;
  padding?: number;
}) {
  const width =
    Math.max(size * 1.2, text.length * size * 0.62, textWidth(text, size)) +
    padding * 2;
  const height = size + padding * 1.4;
  return (
    <g>
      <rect
        x={x - width / 2}
        y={y - height / 2}
        width={width}
        height={height}
        rx={height / 2}
        fill={deepen(fill, color)}
      />
      <text
        x={x}
        y={y + size * 0.36}
        textAnchor="middle"
        fontSize={size}
        fontWeight="700"
        fill={color}
      >
        {text.includes('⁻') ? <Powers text={text} /> : text}
      </text>
    </g>
  );
}

/** A thin bar between two points on the ground plane, for 3D models. */
export function bar(
  from: readonly [number, number],
  to: readonly [number, number],
  y: number,
  color: string,
  options: {
    width?: number;
    height?: number;
    glow?: number;
    metal?: boolean;
    clear?: number;
  } = {},
): Solid {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const width = options.width ?? 0.04;
  const height = options.height ?? 0.03;
  return {
    shape: 'box',
    at: [(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2],
    size: [Math.max(length, 0.001), height, width],
    color,
    turn: [(Math.atan2(-dz, dx) * 180) / Math.PI, 0],
    glow: options.glow,
    metal: options.metal,
    clear: options.clear,
  };
}

export function box3(
  at: readonly [number, number, number],
  size: readonly [number, number, number],
  color: string,
  extra: Partial<Solid> = {},
): Solid {
  return { shape: 'box', at, size, color, ...extra };
}

export function ball3(
  at: readonly [number, number, number],
  d: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid {
  return { shape: 'sphere', at, size: [d, d, d], color, ...extra };
}

export function disc3(
  at: readonly [number, number, number],
  d: number,
  h: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid {
  return { shape: 'cylinder', at, size: [d, h, d], color, ...extra };
}

/** A ring made of short bars, since the 3D kit has no torus. */
export function ring3(
  centre: readonly [number, number],
  radius: number,
  y: number,
  color: string,
  options: { segments?: number; width?: number; glow?: number } = {},
): Solid[] {
  const count = options.segments ?? 12;
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const b = ((i + 1) / count) * Math.PI * 2;
    return bar(
      [centre[0] + Math.cos(a) * radius, centre[1] + Math.sin(a) * radius],
      [centre[0] + Math.cos(b) * radius, centre[1] + Math.sin(b) * radius],
      y,
      color,
      { width: options.width ?? 0.025, height: 0.025, glow: options.glow },
    );
  });
}
