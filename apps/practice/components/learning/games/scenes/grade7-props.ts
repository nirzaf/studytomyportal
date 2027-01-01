import type { Solid } from '@/lib/three-d/model';

/*
 * Small modelled props for the Grade 7 3D views, built from the solids the
 * 3D stage understands. Each returns a list of solids so a scene can place,
 * turn and combine them. Sizes are in metres; y is up.
 */

export type V3 = readonly [number, number, number];

const deg = (radians: number) => (radians * 180) / Math.PI;

/** A round rod between two points in space. */
export function stick(
  from: V3,
  to: V3,
  thickness: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid {
  const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const length = Math.hypot(d[0], d[1], d[2]) || 0.001;
  const tilt = deg(Math.acos(Math.max(-1, Math.min(1, d[1] / length))));
  const heading = deg(Math.atan2(d[0], d[2]));
  return {
    shape: 'cylinder',
    at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2],
    size: [thickness, length, thickness],
    color,
    turn: [heading, tilt, 0],
    ...extra,
  };
}

/** A rope or cable that sags between two points. */
export function rope(
  from: V3,
  to: V3,
  sag: number,
  thickness: number,
  color: string,
  segments = 8,
): Solid[] {
  const point = (t: number): V3 => [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t),
    from[2] + (to[2] - from[2]) * t,
  ];
  return Array.from({ length: segments }, (_, i) =>
    stick(point(i / segments), point((i + 1) / segments), thickness, color, {
      rough: 0.85,
    }),
  );
}

/** Where a point on a sagging rope sits, matching rope(). */
export function ropeAt(from: V3, to: V3, sag: number, t: number): V3 {
  return [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t),
    from[2] + (to[2] - from[2]) * t,
  ];
}

/** Moves, turns (around the vertical axis) and optionally scales a group of solids about its own origin. */
export function place(
  solids: readonly Solid[],
  at: V3,
  yaw = 0,
  scale = 1,
): Solid[] {
  const r = (yaw * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return solids.map((solid) => {
    const [x, y, z] = solid.at.map((v) => v * scale);
    const [ty = 0, tx = 0, tz = 0] = solid.turn ?? [];
    return {
      ...solid,
      at: [at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c],
      size:
        scale === 1
          ? solid.size
          : (solid.size.map((v) => v * scale) as unknown as V3),
      turn: yaw || solid.turn ? [ty + yaw, tx, tz] : undefined,
    };
  });
}

const box = (
  at: V3,
  size: V3,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'box', at, size, color, ...extra });
const cyl = (
  at: V3,
  size: V3,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'cylinder', at, size, color, ...extra });

/** A wooden table with a thick top, tapered legs and rails, top surface at height h. */
export function table(options: {
  width: number;
  depth: number;
  height: number;
  top?: string;
  legs?: string;
}): Solid[] {
  const { width: w, depth: d, height: h } = options;
  const top = options.top ?? '#a8744a';
  const legs = options.legs ?? '#7b4f2e';
  const t = 0.07;
  const solids: Solid[] = [
    box([0, h - t / 2, 0], [w, t, d], top, { rough: 0.55 }),
    box([0, h - t - 0.05, d / 2 - 0.07], [w - 0.2, 0.1, 0.03], legs),
    box([0, h - t - 0.05, -d / 2 + 0.07], [w - 0.2, 0.1, 0.03], legs),
    box([w / 2 - 0.07, h - t - 0.05, 0], [0.03, 0.1, d - 0.2], legs),
    box([-w / 2 + 0.07, h - t - 0.05, 0], [0.03, 0.1, d - 0.2], legs),
    box([0, 0.16, 0], [w - 0.3, 0.035, 0.035], legs),
  ];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      solids.push(
        cyl(
          [sx * (w / 2 - 0.08), (h - t) / 2, sz * (d / 2 - 0.08)],
          [0.07, h - t, 0.07],
          legs,
          { taper: 1.3, sides: 8 },
        ),
      );
  return solids;
}

/**
 * A flat triangle facing +z whose point turns `angle` degrees anticlockwise
 * from straight up. `base` is the width of the base and `height` runs from the
 * base to the point. `at` is the middle of the base.
 */
export function triangle(
  at: V3,
  base: number,
  height: number,
  color: string,
  angle = 0,
  extra: Partial<Solid> = {},
): Solid {
  const sz = height / 0.75;
  const r = (angle * Math.PI) / 180;
  // The centre sits a quarter of the shape's depth beyond the base, towards the point.
  const shift = sz * 0.25;
  return cyl(
    [at[0] - Math.sin(r) * shift, at[1] + Math.cos(r) * shift, at[2]],
    [base / 0.866, 0.01, sz],
    color,
    { sides: 3, turn: [-90, angle - 90, 90], rough: 0.55, ...extra },
  );
}

/** A diamond kite facing +z, with spars and a tail of bows. `at` is where the spars cross. */
export function kite(
  at: V3,
  size: number,
  color: string,
  accent: string,
  tail = 3,
  sway = 0,
): Solid[] {
  const [x, y, z] = at;
  const up = size * 0.48;
  const down = size * 0.9;
  const solids: Solid[] = [
    triangle([x, y, z], size, up, color),
    triangle([x, y, z], size, down, color, 180),
    triangle([x, y, z + 0.006], size * 0.5, up * 0.5, accent),
    triangle([x, y, z + 0.006], size * 0.5, down * 0.5, accent, 180),
    stick([x, y + up, z + 0.012], [x, y - down, z + 0.012], 0.009, '#6b4a2b'),
    stick(
      [x - size / 2, y, z + 0.012],
      [x + size / 2, y, z + 0.012],
      0.009,
      '#6b4a2b',
    ),
  ];
  let px = x;
  let py = y - down;
  for (let i = 0; i < tail; i += 1) {
    const nx = px + Math.sin(sway + i * 1.3) * size * 0.14;
    const ny = py - size * 0.4;
    solids.push(stick([px, py, z], [nx, ny, z], 0.005, '#f3ead8'));
    solids.push(
      triangle(
        [nx - size * 0.13, ny, z],
        size * 0.14,
        size * 0.12,
        accent,
        -90,
      ),
      triangle([nx + size * 0.13, ny, z], size * 0.14, size * 0.12, accent, 90),
    );
    px = nx;
    py = ny;
  }
  return solids;
}

/** A small triangular flag hanging from a line; `at` is the middle of its top edge. */
export function pennant(at: V3, size: number, color: string, yaw = 0): Solid {
  const flag = triangle([0, 0, 0], size, size * 1.1, color, 180);
  return place([flag], at, yaw)[0];
}

/** A carved post with a cap. */
export function post(
  at: V3,
  height: number,
  color: string,
  cap = '#d9a441',
): Solid[] {
  const [x, y, z] = at;
  return [
    cyl([x, y + height / 2, z], [0.09, height, 0.09], color, {
      taper: 0.8,
      sides: 8,
      rough: 0.7,
    }),
    cyl([x, y + 0.04, z], [0.16, 0.08, 0.16], color, { sides: 8 }),
    {
      shape: 'sphere',
      at: [x, y + height + 0.04, z],
      size: [0.1, 0.1, 0.1],
      color: cap,
      metal: true,
    },
  ];
}

/** A thread spool with flanged ends, standing up. */
export function spool(at: V3, color: string, height = 0.16): Solid[] {
  const [x, y, z] = at;
  return [
    cyl([x, y + height / 2, z], [0.075, height * 0.78, 0.075], color, {
      rough: 0.9,
    }),
    cyl([x, y + 0.012, z], [0.1, 0.024, 0.1], '#c79a63'),
    cyl([x, y + height - 0.012, z], [0.1, 0.024, 0.1], '#c79a63'),
  ];
}

/** A glass jar with a cork lid. Whatever goes inside is added by the caller. */
export function jar(at: V3, width = 0.22, height = 0.3): Solid[] {
  const [x, y, z] = at;
  return [
    cyl([x, y + height / 2, z], [width, height, width], '#dff3f1', {
      clear: 0.72,
      rough: 0.08,
    }),
    cyl(
      [x, y + height + 0.025, z],
      [width * 0.86, 0.05, width * 0.86],
      '#b78952',
      {
        rough: 0.95,
      },
    ),
    cyl([x, y + 0.006, z], [width * 1.02, 0.012, width * 1.02], '#cfe7e4', {
      clear: 0.4,
    }),
  ];
}

/** A simple chair facing +z. */
export function chair(at: V3, color: string, yaw = 0): Solid[] {
  const parts: Solid[] = [
    box([0, 0.45, 0], [0.44, 0.05, 0.42], color),
    box([0, 0.75, -0.19], [0.44, 0.5, 0.04], color),
  ];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      parts.push(
        cyl([sx * 0.18, 0.22, sz * 0.17], [0.04, 0.44, 0.04], color, {
          sides: 6,
        }),
      );
  return place(parts, at, yaw);
}

/** A shelf unit against a wall, facing +z. */
export function shelves(
  at: V3,
  width: number,
  height: number,
  levels: number,
  color: string,
): Solid[] {
  const parts: Solid[] = [
    box([-width / 2, height / 2, 0], [0.04, height, 0.34], color),
    box([width / 2, height / 2, 0], [0.04, height, 0.34], color),
    box([0, height / 2, -0.16], [width, height, 0.02], color, { rough: 0.8 }),
  ];
  for (let i = 0; i <= levels; i += 1)
    parts.push(
      box([0, (height * i) / levels + 0.02, 0], [width, 0.035, 0.34], color),
    );
  return place(parts, at);
}

/** A floor of long planks in two tones, centred on the origin. */
export function planks(
  width: number,
  depth: number,
  colors: readonly [string, string],
  count = 9,
  y = 0,
): Solid[] {
  const strip = depth / count;
  return Array.from({ length: count }, (_, i) =>
    box(
      [0, y - 0.03, -depth / 2 + strip * (i + 0.5)],
      [width, 0.06, strip - 0.008],
      colors[i % 2],
      { rough: 0.72 },
    ),
  );
}

/** A metal floor or desk lamp with a glowing bulb; pair it with a Lamp light. */
export function lamp(at: V3, height: number, shade: string): Solid[] {
  const [x, y, z] = at;
  return [
    cyl([x, y + 0.02, z], [0.22, 0.04, 0.22], '#2d2a32', { metal: true }),
    cyl([x, y + height / 2, z], [0.025, height, 0.025], '#3b3742', {
      metal: true,
    }),
    cyl([x, y + height + 0.06, z], [0.26, 0.16, 0.26], shade, {
      taper: 0.45,
      rough: 0.5,
    }),
    {
      shape: 'sphere',
      at: [x, y + height + 0.0, z],
      size: [0.09, 0.09, 0.09],
      color: '#fff3c4',
      glow: 1,
    },
  ];
}
