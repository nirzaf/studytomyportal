import { BLOCK_LENGTH, SURFACES, distance } from '@studytomy/game-engine/sliding-lab';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import type { ModelProps } from '../../scene-kit';

/*
 * The Sliding Lab in 3D: Professor Puffin's tidy clifftop laboratory, with a
 * long lab bench, a window onto the puffin cliffs and rolls of card, cork and
 * felt on the shelf. Each trial is a ramp and a covered track with a ruler on
 * its front edge. Ramp heights and stopping distances share one scale per
 * picture, as in the flat picture, so a block that went twice as far stands
 * twice as far from the foot of the ramp.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const INK = '#172b3a';
const BLUE = '#0b4f7a';
const RED = '#a3160f';
const RAMP = '#8aa0b3';
const PAPER = '#fff8d6';
const WOOD_BLOCK = '#c5763a';
const METAL_BLOCK = '#aab6c0';
const CLOTH: Readonly<Record<string, string>> = {
  card: '#d9b88a',
  cork: '#b98a56',
  felt: '#7f9d6a',
};
const ROUGH: Readonly<Record<string, number>> = {
  card: 0.55,
  cork: 0.9,
  felt: 1,
};
/** The flat picture's ramps all have the same run; only the height changes. */
const RUN = 0.8;
/** Depth of a track and the height of its base, which carries the ruler. */
const DEPTH = 0.5;
const BASE = 0.26;
const CLOTH_THICK = 0.012;

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

/** A framed board with words, with stable ids so it glides between pictures. */
function label(
  b: Bench,
  id: string,
  [x, y, z]: V3,
  [w, h]: readonly [number, number],
  text: string,
  {
    board = '#fff8ec',
    frame = '#8a5a2f',
    ink = INK,
    letters = 0.12,
  }: { board?: string; frame?: string; ink?: string; letters?: number } = {},
) {
  // Signs are drawn a third larger than designed, so their words read at
  // least 10 px high on a 390 px phone at the start view.
  const big = 1.3;
  b.box(x, y, z - 0.035, w * big + 0.08, h * big + 0.08, 0.05, frame, {
    id: `${id}-f`,
  });
  b.box(x, y, z, w * big, h * big, 0.04, board, {
    id,
    rough: 0.85,
    print: { text, ink, letters: letters * big },
  });
}

type Dir = 'left' | 'right' | 'up' | 'down' | 'away' | 'towards';
const VECTOR: Record<Dir, V3> = {
  left: [-1, 0, 0],
  right: [1, 0, 0],
  up: [0, 1, 0],
  down: [0, -1, 0],
  away: [0, 0, -1],
  towards: [0, 0, 1],
};
/** Turns that point a cone (which points up) along each direction. */
const HEAD_TURN: Record<Dir, Solid['turn']> = {
  left: [0, 0, 90],
  right: [0, 0, -90],
  up: [0, 0, 0],
  down: [0, 0, 180],
  away: [0, -90, 0],
  towards: [0, 90, 0],
};

/**
 * A straight force or motion arrow along one axis. Boxes stay axis-aligned,
 * and the id carries the direction, so a new direction pops into place
 * instead of swinging round.
 */
function arrow(
  b: Bench,
  id: string,
  from: V3,
  dir: Dir,
  length: number,
  color: string,
  { dashed = false, thick = 0.05 }: { dashed?: boolean; thick?: number } = {},
) {
  const v = VECTOR[dir];
  const head = 0.17;
  const shaft = Math.max(0.02, length - head);
  const along = (t: number): V3 => [
    from[0] + v[0] * t,
    from[1] + v[1] * t,
    from[2] + v[2] * t,
  ];
  const sized = (l: number): V3 => [
    v[0] ? l : thick,
    v[1] ? l : thick,
    v[2] ? l : thick,
  ];
  if (dashed) {
    const n = 4;
    const step = shaft / n;
    for (let i = 0; i < n; i++)
      b.box(...along(step * (i + 0.3)), ...sized(step * 0.6), color, {
        id: `${id}-${dir}-${i}`,
        castShadow: false,
      });
  } else
    b.box(...along(shaft / 2), ...sized(shaft), color, {
      id: `${id}-${dir}-shaft`,
      rough: 0.4,
      castShadow: false,
    });
  b.cone(...along(shaft + head / 2), thick * 3, head, thick * 3, color, {
    id: `${id}-${dir}-head`,
    turn: HEAD_TURN[dir],
    rough: 0.4,
    castShadow: false,
  });
}

/** A five-pointed star, flat, facing the front. */
function starOutline(): [number, number][] {
  return Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.2 : 0.5;
    return [Math.cos(a) * r, Math.sin(a) * r * 1.05] as [number, number];
  });
}

/* ------------------------------------------------------------------ */
/* Professor Puffin                                                    */
/* ------------------------------------------------------------------ */

/**
 * Professor Puffin, facing +z: black back, white front and face, the bright
 * striped beak, orange feet, round brass goggles and a teal bow tie. With
 * `cheer` the wings lift.
 */
function puffin(cheer: boolean): Solid[] {
  const b = bench();
  const BLACK = '#1f232b';
  for (const side of [-1, 1])
    b.ball(side * 0.13, 0.04, 0.1, 0.2, 0.08, 0.3, '#f0782a', {
      id: `pf-foot${side}`,
      rough: 0.5,
    });
  b.ball(0, 0.5, 0, 0.64, 0.86, 0.58, BLACK, { id: 'pf-body', rough: 0.8 });
  b.ball(0, 0.45, 0.1, 0.5, 0.68, 0.46, '#f7f4ee', {
    id: 'pf-belly',
    rough: 0.9,
  });
  b.cone(0, 0.2, -0.3, 0.22, 0.24, 0.12, BLACK, {
    id: 'pf-tail',
    turn: [0, -120],
  });
  b.ball(0, 1.0, 0.02, 0.52, 0.48, 0.48, BLACK, { id: 'pf-head', rough: 0.8 });
  b.ball(0, 0.98, 0.1, 0.44, 0.36, 0.34, '#ece8e0', {
    id: 'pf-face',
    rough: 0.9,
  });
  // The beak: a tall red-orange triangle with a slate base and a yellow ridge.
  b.plate(0, 0.93, 0.36, 0.32, 0.3, 0.1, '#e8552c', {
    id: 'pf-beak',
    turn: [90, 0],
    outline: [
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, -0.12],
    ],
    rough: 0.35,
  });
  b.box(0, 0.93, 0.215, 0.11, 0.28, 0.05, '#5b7088', { id: 'pf-beak-base' });
  b.box(0, 0.93, 0.245, 0.112, 0.24, 0.014, '#f5c242', { id: 'pf-beak-ridge' });
  for (const side of [-1, 1]) {
    b.ball(side * 0.12, 1.04, 0.22, 0.07, 0.08, 0.05, INK, {
      id: `pf-eye${side}`,
      rough: 0.2,
    });
    b.ball(side * 0.12 + 0.015, 1.06, 0.25, 0.022, 0.022, 0.015, '#ffffff', {
      id: `pf-shine${side}`,
      glow: 0.2,
    });
    // Round goggles: a brass rim and a pale blue lens.
    b.ring(side * 0.12, 1.04, 0.24, 0.17, 0.035, 0.17, '#c9a227', {
      id: `pf-rim${side}`,
      turn: [0, 90],
      metal: true,
    });
    b.disc(side * 0.12, 1.04, 0.245, 0.135, 0.01, 0.135, '#bfe6f5', {
      id: `pf-lens${side}`,
      turn: [0, 90],
      clear: 0.55,
      rough: 0.1,
    });
    // Wings: down at the sides, or lifted in a cheer.
    b.ball(
      side * (cheer ? 0.4 : 0.32),
      cheer ? 0.78 : 0.5,
      0,
      0.14,
      0.58,
      0.38,
      BLACK,
      { id: `pf-wing${side}`, turn: [0, 0, side * (cheer ? 55 : 8)] },
    );
    b.cone(side * 0.09, 0.78, 0.29, 0.13, 0.13, 0.06, '#2f7f6f', {
      id: `pf-bow${side}`,
      turn: [0, 0, side * 90],
    });
  }
  b.ring(0, 1.05, 0.0, 0.53, 0.03, 0.5, '#6b3f17', { id: 'pf-strap' });
  b.ball(0, 0.78, 0.3, 0.06, 0.06, 0.05, '#2f7f6f', { id: 'pf-knot' });
  return b.solids;
}

/** A gold lab star that floats over the professor once a level is solved. */
function labStar(b: Bench, [x, y, z]: V3) {
  b.plate(x, y, z, 0.34, 0.34, 0.06, '#ffcf3a', {
    id: 'lab-star',
    outline: starOutline(),
    glow: 0.45,
    metal: true,
    rough: 0.3,
    motion: 'bob',
  });
}

/* ------------------------------------------------------------------ */
/* The laboratory                                                      */
/* ------------------------------------------------------------------ */

/**
 * The room every picture shares: tiled wall, wooden floor, a long lab bench
 * with its top at y = 0, a window onto the puffin cliffs, a shelf with rolls
 * of the three test surfaces and a hanging lamp.
 */
function laboratory(b: Bench) {
  const wallZ = -1.35;
  // Floor and wall.
  b.box(0, -0.95, 0.2, 8, 0.1, 4.4, '#d7b88b', {
    print: { grid: [1, 10], face: 'top', ink: '#bf9a67' },
    rough: 0.8,
  });
  b.box(0, 0.75, wallZ - 0.05, 8, 3.3, 0.1, '#eef6fa', {
    print: { grid: [32, 13], ink: '#dde8ee' },
    rough: 0.9,
  });
  b.box(0, -0.8, wallZ + 0.02, 8, 0.2, 0.06, '#bfd1dc');
  b.box(0, 2.38, wallZ + 0.02, 8, 0.08, 0.12, '#bfd1dc');

  // The lab bench: a pale top with a wooden edge over blue-grey cupboards.
  b.box(-0.05, -0.03, 0, 6.3, 0.06, 1.9, '#f1e7d2', { rough: 0.5 });
  b.box(-0.05, -0.045, 0.955, 6.32, 0.07, 0.03, '#a8743e');
  b.box(-0.05, -0.47, -0.05, 6.1, 0.8, 1.7, '#bfd1dc', {
    print: { grid: [8, 2], ink: '#9fb6c4' },
  });
  for (let i = 0; i < 8; i++)
    for (const y of [-0.27, -0.67])
      b.box(-2.86 + i * 0.7625, y, 0.82, 0.16, 0.03, 0.03, '#8a98a3', {
        metal: true,
      });

  // A window onto the sea cliffs where the puffins nest.
  const wx = 2.55;
  const wy = 1.45;
  b.box(wx, wy, wallZ + 0.01, 1.5, 1.0, 0.02, '#a9dcf5', { glow: 0.12 });
  b.box(wx, wy - 0.3, wallZ + 0.025, 1.5, 0.4, 0.02, '#3f8fbf', {
    rough: 0.2,
  });
  b.ball(wx + 0.35, wy - 0.18, wallZ + 0.04, 0.9, 0.7, 0.04, '#8c8a80');
  b.ball(wx + 0.45, wy + 0.08, wallZ + 0.05, 0.62, 0.26, 0.04, '#7fb85c');
  b.ball(wx - 0.45, wy + 0.25, wallZ + 0.03, 0.4, 0.12, 0.02, '#ffffff', {
    glow: 0.2,
  });
  for (const [dx, dy] of [
    [0.2, 0.0],
    [0.5, -0.05],
  ] as const) {
    b.ball(wx + dx, wy + dy + 0.1, wallZ + 0.08, 0.06, 0.09, 0.03, '#1f232b');
    b.ball(wx + dx, wy + dy + 0.09, wallZ + 0.095, 0.04, 0.06, 0.02, '#f7f4ee');
    b.ball(wx + dx, wy + dy + 0.13, wallZ + 0.1, 0.02, 0.02, 0.02, '#e8552c');
  }
  for (const [w, h, dx, dy] of [
    [1.62, 0.08, 0, 0.54],
    [1.62, 0.08, 0, -0.54],
    [0.08, 1.16, -0.79, 0],
    [0.08, 1.16, 0.79, 0],
    [0.05, 1.0, 0, 0],
  ] as const)
    b.box(wx + dx, wy + dy, wallZ + 0.05, w, h, 0.06, '#ffffff');

  // The surface shelf: rolls of card, cork and felt and two glass jars.
  const sx = -2.6;
  b.box(sx, 1.18, wallZ + 0.18, 1.3, 0.05, 0.32, '#a8743e');
  for (const side of [-1, 1])
    b.box(sx + side * 0.5, 1.08, wallZ + 0.08, 0.04, 0.18, 0.12, '#7a4f2c');
  (['card', 'cork', 'felt'] as const).forEach((surface, i) =>
    b.disc(
      sx - 0.38 + i * 0.3,
      1.32,
      wallZ + 0.18,
      0.22,
      0.24,
      0.22,
      CLOTH[surface],
      {
        turn: [0, 0, 0],
        rough: ROUGH[surface],
      },
    ),
  );
  b.disc(sx + 0.45, 1.3, wallZ + 0.18, 0.14, 0.2, 0.14, '#cfeaf2', {
    clear: 0.5,
    rough: 0.1,
  });
  b.disc(sx + 0.45, 1.25, wallZ + 0.18, 0.12, 0.08, 0.12, '#7fd0c0', {
    clear: 0.2,
  });

  // A hanging lamp over the middle of the bench.
  b.disc(0, 2.25, -0.55, 0.015, 0.3, 0.015, '#3b3742');
  b.disc(0, 2.05, -0.55, 0.42, 0.16, 0.42, '#2f7f6f', { taper: 0.4 });
  b.ball(0, 1.97, -0.55, 0.12, 0.12, 0.12, '#fff3c4', { glow: 0.8 });
}

const lighting = (extra: Partial<Model3D>): Model3D => ({
  solids: [],
  sky: '#eef6fa',
  horizon: '#dbe8ef',
  lighting: 'studio',
  lamps: [{ at: [0, 1.85, -0.4], color: '#ffe2b0', power: 1.6, reach: 5 }],
  shadowSpan: 3.6,
  ...extra,
});

/* ------------------------------------------------------------------ */
/* A trial track                                                       */
/* ------------------------------------------------------------------ */

interface Track {
  id: string;
  /** The foot of the ramp, where the ruler reads 0. */
  x0: number;
  /** Top of the track base. */
  y: number;
  z: number;
  /** Metres per centimetre of the lab. */
  scale: number;
  /** Ruler length in cm, smallest tick and numbered tick. */
  span: number;
  tick: number;
  every: number;
  surface: string;
  height: number;
  /** Where the front of the block stopped, or null while it waits on the ramp. */
  front: number | null;
  metal?: boolean;
}

/** Block size for a track: its length is the game's 6 cm on the track's scale. */
const blockOf = (scale: number): V3 => [
  BLOCK_LENGTH * scale,
  scale > 0.05 ? 0.16 : 0.12,
  0.22,
];

function track(b: Bench, t: Track) {
  const length = t.span * t.scale;
  const top = t.y + CLOTH_THICK;
  const face = t.z + DEPTH / 2;
  // Base and covering.
  b.box(
    t.x0 + (length - RUN) / 2,
    t.y - BASE / 2,
    t.z,
    length + RUN + 0.12,
    BASE,
    DEPTH,
    '#9b6b3f',
    { id: `${t.id}-base`, rough: 0.7 },
  );
  b.box(
    t.x0 + length / 2,
    t.y + CLOTH_THICK / 2,
    t.z,
    length,
    CLOTH_THICK,
    DEPTH - 0.04,
    CLOTH[t.surface] ?? '#d9b88a',
    { id: `${t.id}-cloth`, rough: ROUGH[t.surface] ?? 0.7 },
  );
  // The ramp, drawn to the same scale as the ruler.
  const rise = Math.max(0.01, t.height * t.scale);
  b.plate(t.x0 - RUN / 2, t.y + rise / 2, t.z, RUN, rise, DEPTH - 0.08, RAMP, {
    id: `${t.id}-ramp`,
    outline: [
      [-0.5, -0.5],
      [0.5, -0.5],
      [-0.5, 0.5],
    ],
    rough: 0.45,
  });
  // The ruler along the front edge: small ticks, long ticks and numbers.
  b.box(
    t.x0 + length / 2,
    t.y - BASE / 2,
    face + 0.006,
    length + 0.24,
    BASE - 0.03,
    0.012,
    PAPER,
    {
      id: `${t.id}-ruler`,
    },
  );
  b.box(
    t.x0 + length / 2,
    t.y - 0.045,
    face + 0.014,
    length,
    0.05,
    0.006,
    PAPER,
    {
      id: `${t.id}-ticks`,
      print: { grid: [t.span / t.tick, 1], ink: INK },
    },
  );
  b.box(
    t.x0 + length / 2,
    t.y - 0.09,
    face + 0.014,
    length,
    0.04,
    0.006,
    PAPER,
    {
      id: `${t.id}-long`,
      print: { grid: [t.span / t.every, 1], ink: INK },
    },
  );
  for (let n = 0; n <= t.span; n += t.every)
    b.box(
      t.x0 + n * t.scale,
      t.y - 0.2,
      face + 0.016,
      0.34,
      0.2,
      0.006,
      PAPER,
      {
        id: `${t.id}-n${n}`,
        print: { text: String(n), ink: INK, letters: 0.17 },
      },
    );
  b.box(t.x0 - 0.24, t.y - 0.2, face + 0.016, 0.28, 0.2, 0.006, PAPER, {
    id: `${t.id}-cm`,
    print: { text: 'cm', ink: INK, letters: 0.15 },
  });

  // The block: waiting at the top of the ramp, or stopped on the track.
  const [bl, bh, bd] = blockOf(t.scale);
  const color = t.metal ? METAL_BLOCK : WOOD_BLOCK;
  const finish = t.metal
    ? { metal: true, rough: 0.28 }
    : {
        rough: 0.6,
        print: { grid: [1, 3] as [number, number], ink: '#b0642c' },
      };
  if (t.front === null) {
    const a = Math.atan2(rise, RUN);
    const s = bl / 2 + 0.03;
    const px = t.x0 - RUN + s * Math.cos(a);
    const py = t.y + rise - s * Math.sin(a);
    b.box(
      px + Math.sin(a) * (bh / 2),
      py + Math.cos(a) * (bh / 2),
      t.z,
      bl,
      bh,
      bd,
      color,
      { id: `${t.id}-block`, turn: [0, 0, (-a * 180) / Math.PI], ...finish },
    );
  } else
    b.box(
      t.x0 + (t.front - BLOCK_LENGTH / 2) * t.scale,
      top + bh / 2,
      t.z,
      bl,
      bh,
      bd,
      color,
      { id: `${t.id}-block`, ...finish },
    );
}

/* ------------------------------------------------------------------ */
/* Arrow mode: which way friction acts                                 */
/* ------------------------------------------------------------------ */

function arrows({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  laboratory(b);
  const motion = String(level.goal.motion);
  const above = motion === 'up' || motion === 'down';
  // From the ceiling, up the picture is away from us and down is towards us.
  const asDir = (value: string): Dir =>
    above && value === 'up'
      ? 'away'
      : above && value === 'down'
        ? 'towards'
        : (value as Dir);
  const slide = asDir(motion);
  const force = asDir(String(setup.arrow));
  const where = String(setup.where);
  const [mx, , mz] = VECTOR[slide];

  // The table covering the block slides on, and the block itself.
  const W = 0.8;
  const H = above ? 0.3 : 0.5;
  const D = 0.6;
  b.box(0, 0.01, 0, 4.2, 0.02, 1.2, '#d9b88a', { rough: 0.55 });
  b.box(0, 0.02 + H / 2, 0, W, H, D, WOOD_BLOCK, {
    id: 'slide-block',
    rough: 0.6,
    // From the ceiling the block is drawn see-through, so an arrow
    // underneath it, where it touches the table, stays in view.
    clear: above ? 0.45 : 0,
    print: { grid: [1, 4], ink: '#b0642c' },
  });
  // Pale streaks trail behind the sliding block.
  [0.12, 0.25, 0.38].forEach((f, i) => {
    const back = 0.55 + i * 0.12;
    if (above)
      b.box(
        -0.28 + i * 0.28,
        0.025 + H * f,
        -mz * (D / 2 + back * 0.5),
        0.025,
        0.025,
        0.3,
        '#ffffff',
        {
          id: `streak${i}`,
          clear: 0.45,
          castShadow: false,
        },
      );
    else
      b.box(
        -mx * (W / 2 + back * 0.5),
        0.02 + H * (0.3 + f),
        0,
        0.3,
        0.025,
        0.025,
        '#ffffff',
        {
          id: `streak${i}`,
          clear: 0.45,
          castShadow: false,
        },
      );
  });

  // Dashed blue: the way the block slides, drawn above it.
  arrow(
    b,
    'slide',
    [mx * 0.05, H + 0.36, mz * 0.05],
    slide,
    above ? 1.0 : 0.95,
    BLUE,
    {
      dashed: true,
    },
  );

  // Solid red: the friction arrow, starting where the learner chose.
  const origin: V3 =
    where === 'touching'
      ? above
        ? [0, 0.04, 0]
        : [0, 0.05, D / 2 + 0.05]
      : where === 'air'
        ? above
          ? [mx * (W / 2 + 0.4), 0.02 + H * 0.5, mz * (D / 2 + 0.4)]
          : [mx * (W / 2 + 0.35), 0.02 + H * 0.4, 0]
        : [above ? 0.12 : 0, 0.02 + H + 0.05, 0];
  const reach = where === 'air' ? (above ? 0.7 : 0.55) : above ? 0.95 : 0.7;
  arrow(b, 'friction', origin, force, reach, RED, {
    thick: above ? 0.07 : 0.06,
  });
  b.ball(...origin, 0.1, 0.1, 0.1, RED, {
    id: 'friction-dot',
    castShadow: false,
  });
  b.ring(origin[0], origin[1], origin[2], 0.15, 0.025, 0.15, '#ffffff', {
    id: 'friction-dot-ring',
    turn:
      where === 'above' || (above && where === 'touching') ? [0, 0] : [0, 90],
    castShadow: false,
  });
  if (where === 'touching')
    b.box(0, 0.024, 0, W + 0.1, 0.006, D + 0.1, RED, {
      id: 'contact',
      clear: 0.6,
      castShadow: false,
    });

  // The key, printed in the flat picture's colours.
  label(b, 'key-slide', [-1.35, 0.95, -1.25], [1.25, 0.26], 'Dashed: sliding', {
    ink: BLUE,
    letters: 0.14,
  });
  label(
    b,
    'key-friction',
    [1.35, 0.95, -1.25],
    [1.25, 0.26],
    'Solid: friction',
    {
      ink: '#8f120c',
      letters: 0.14,
    },
  );

  const solved = outcome === 'solved';
  if (above) {
    const spot =
      where === 'air'
        ? 'in front'
        : where === 'above'
          ? 'on the top face'
          : 'underneath at the table';
    label(
      b,
      'top-view',
      [0.1, 1.42, -1.25],
      [2.5, 0.38],
      `Top view · ${spot}\nUp the picture = away from us`,
      { letters: 0.13 },
    );
    // The professor watches from a perch high on the wall.
    b.box(-2.45, 1.08, -1.0, 0.7, 0.06, 0.62, '#a8743e');
    b.box(-2.45, 0.9, -1.25, 0.08, 0.32, 0.08, '#7a4f2c');
    b.solids.push(...place(puffin(solved), [-2.45, 1.11, -0.95], 0.55, 40));
    if (solved) labStar(b, [-1.95, 1.55, -0.95]);
  } else {
    // The professor stands behind the block, where it was pushed from.
    const px = -mx * 1.75;
    b.solids.push(...place(puffin(solved), [px, 0.02, 0.15], 0.62, mx * 60));
    if (solved) labStar(b, [px, 1.0, 0.15]);
  }
  return lighting({
    solids: b.solids,
    focus: above ? [-0.1, 0.45, -0.25] : [0, 0.5, -0.15],
    distance: above ? 4.7 : 4.4,
  });
}

/* ------------------------------------------------------------------ */
/* Fair mode: trial 1 above trial 2                                    */
/* ------------------------------------------------------------------ */

function fair({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  laboratory(b);
  const { goal } = level;
  const ran = outcome !== 'none';
  const hasBlock = 'block' in goal;
  const scale = 0.04;
  const x0 = -1.0;
  const backY = BASE + 0.36;
  const frontY = BASE;
  const pushed = setup.release === 'push' ? 6 : 0;

  // Trial 1 stays on a raised shelf behind, already run.
  b.box(x0 + 1.1, 0.18, -0.4, 3.0 + RUN + 0.5, 0.36, DEPTH + 0.06, '#bfd1dc', {
    id: 'riser',
  });
  track(b, {
    id: 't1',
    x0,
    y: backY,
    z: -0.4,
    scale,
    span: 75,
    tick: 5,
    every: 15,
    surface: String(goal.surface),
    height: Number(goal.height),
    front: distance(goal.surface, goal.height),
    metal: goal.block === 'metal',
  });
  track(b, {
    id: 't2',
    x0,
    y: frontY,
    z: 0.32,
    scale,
    span: 75,
    tick: 5,
    every: 15,
    surface: String(setup.surface),
    height: Number(setup.height),
    front: ran ? distance(setup.surface, setup.height) + pushed : null,
    metal: setup.block === 'metal',
  });

  const words = (
    title: string,
    surface: unknown,
    height: unknown,
    block: unknown,
  ) =>
    `${title} · ${SURFACES[String(surface)]}\n${Number(height)} cm ramp${
      hasBlock ? `\n${block === 'metal' ? 'Metal' : 'Wooden'} block` : ''
    }`;
  const tall = hasBlock ? 0.62 : 0.44;
  label(
    b,
    'trial1',
    [-2.55, backY + 0.2 + tall / 2, -0.4],
    [1.3, tall],
    words('Trial 1', goal.surface, goal.height, goal.block),
    { letters: 0.16 },
  );
  label(
    b,
    'trial2',
    [-2.55, frontY + 0.02 + tall / 2, 0.34],
    [1.3, tall],
    words('Trial 2', setup.surface, setup.height, setup.block),
    { letters: 0.16, board: '#eef8ff' },
  );
  if (setup.release === 'push') {
    label(
      b,
      'push',
      [x0 - RUN * 0.5, frontY - 0.13, 0.32 + DEPTH / 2 + 0.06],
      [0.5, 0.2],
      'Push!',
      {
        board: '#ffe1d6',
        ink: RED,
        letters: 0.14,
      },
    );
    // A small spring plunger behind the block at the top of the ramp.
    const rise = Number(setup.height) * scale;
    b.disc(
      x0 - RUN - 0.12,
      frontY + rise + 0.05,
      0.32,
      0.06,
      0.24,
      0.06,
      '#9aa3ad',
      {
        id: 'plunger',
        turn: [0, 0, 90],
        metal: true,
      },
    );
  }

  const solved = outcome === 'solved';
  b.solids.push(...place(puffin(solved), [2.45, 0.02, 0.3], 0.58, -45));
  if (solved) labStar(b, [2.45, 0.95, 0.3]);
  return lighting({
    solids: b.solids,
    focus: [-0.1, 0.6, -0.1],
    distance: 5.3,
  });
}

/* ------------------------------------------------------------------ */
/* Bell mode and results mode: one track with a 50 cm ruler            */
/* ------------------------------------------------------------------ */

function single(props: ModelProps): Model3D {
  const { level, setup, outcome } = props;
  const b = bench();
  laboratory(b);
  const { goal } = level;
  const ran = outcome !== 'none';
  const scale = 0.06;
  const x0 = -1.0;
  const plinth = 0.3;
  const y = plinth + BASE;
  const bell = level.mode === 'bell';
  // A low plinth lifts the track so the reading pointer fits below the ruler.
  b.box(x0 + 1.1, plinth / 2, 0, 3.0 + RUN + 0.5, plinth, DEPTH, '#bfd1dc', {
    id: 'plinth',
  });
  const surface = bell ? 'felt' : String(goal.b);
  const height = bell ? Number(setup.height) : 10;
  const front = bell
    ? ran
      ? distance('felt', setup.height)
      : null
    : Number(goal.front);
  track(b, {
    id: 'track',
    x0,
    y,
    z: 0,
    scale,
    span: 50,
    tick: 1,
    every: 10,
    surface,
    height,
    front,
  });
  const solved = outcome === 'solved';

  if (bell) {
    const min = Number(goal.min);
    const max = Number(goal.max);
    const mid = x0 + ((min + max) / 2) * scale;
    const width = (max - min) * scale;
    // The bell zone: a soft yellow column over the track.
    b.box(mid, y + 0.3, 0, width, 0.6, DEPTH - 0.04, '#ffd65c', {
      id: 'zone',
      clear: 0.5,
      glow: 0.3,
      castShadow: false,
    });
    b.box(
      mid,
      y + CLOTH_THICK + 0.003,
      0,
      width,
      0.006,
      DEPTH - 0.04,
      '#ffc21a',
      {
        id: 'zone-floor',
        glow: 0.2,
        castShadow: false,
      },
    );
    // A brass bell hanging from a little gantry behind the track.
    b.disc(mid, y + 0.55, -0.38, 0.06, 1.1, 0.06, '#7a4f2c', { id: 'gantry' });
    b.box(mid, y + 1.08, -0.2, 0.06, 0.06, 0.4, '#7a4f2c', { id: 'arm' });
    b.disc(mid, y + 0.86, 0, 0.26, 0.32, 0.26, '#e6b422', {
      id: 'bell',
      taper: 0.45,
      metal: true,
      glow: solved ? 0.35 : 0.05,
      motion: solved ? 'sway' : undefined,
    });
    b.ball(mid, y + 1.03, 0, 0.1, 0.08, 0.1, '#e6b422', {
      id: 'bell-top',
      metal: true,
    });
    b.ball(mid, y + 0.68, 0, 0.07, 0.07, 0.07, '#8a6a20', {
      id: 'clapper',
      metal: true,
    });
    label(
      b,
      'bell-sign',
      [mid, y + 1.38, -0.2],
      [1.1, 0.26],
      `Bell · ${min}–${max} cm`,
      {
        board: '#fff3c4',
        letters: 0.13,
      },
    );
    label(
      b,
      'ramp-sign',
      [-2.55, 0.9, 0.1],
      [1.3, 0.44],
      `Felt table\n${height} cm ramp`,
      { letters: 0.16 },
    );
  } else {
    // The red dashed line at the front of the block, down to the ruler.
    const fx = x0 + Number(goal.front) * scale;
    for (let i = 0; i < 6; i++)
      b.box(
        fx,
        y + 0.3 - i * 0.065,
        DEPTH / 2 + 0.03,
        0.014,
        0.04,
        0.014,
        RED,
        {
          id: `front-dash${i}`,
          castShadow: false,
        },
      );
    // The learner's reading: a blue pointer under the ruler with its number.
    const reading = Number(setup.reading);
    const rx = x0 + reading * scale;
    b.cone(rx, y - BASE - 0.05, DEPTH / 2 + 0.04, 0.12, 0.1, 0.06, BLUE, {
      id: 'reading',
      castShadow: false,
    });
    label(
      b,
      'reading-tag',
      [rx, y - BASE - 0.18, DEPTH / 2 + 0.06],
      [0.5, 0.16],
      `${reading} cm`,
      {
        board: '#eef8ff',
        frame: BLUE,
        ink: BLUE,
        letters: 0.12,
      },
    );
    label(
      b,
      'third',
      [-2.55, 0.9, 0.1],
      [1.3, 0.44],
      `Third trial\n${SURFACES[surface]} · 10 cm`,
      { letters: 0.16 },
    );
    // The professor's notebook of results and the learner's report.
    const a = String(goal.a);
    const bTrials = String(goal.bTrials).split(', ');
    const last = solved ? bTrials[2] : '?';
    label(
      b,
      'notebook',
      [-1.35, 2.25, -1.25],
      [1.7, 0.44],
      `${SURFACES[a]}: ${goal.aTrials} cm\n${SURFACES[surface]}: ${bTrials[0]}, ${bTrials[1]}, ${last} cm`,
      { letters: 0.14 },
    );
    label(
      b,
      'report',
      [0.8, 1.62, -1.25],
      [2.0, 0.44],
      `Slowed it more: ${SURFACES[String(setup.slower)]}\nTrue for: ${
        setup.claim === 'tested' ? 'the surfaces we tested' : 'every surface'
      }`,
      { letters: 0.13, board: '#eef8ff' },
    );
  }

  b.solids.push(...place(puffin(solved), [2.45, 0.02, 0.3], 0.58, -45));
  if (solved) labStar(b, [2.45, 0.95, 0.3]);
  return lighting({
    solids: b.solids,
    focus: [-0.1, 0.78, -0.1],
    distance: 5.3,
  });
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'arrow') return arrows(props);
  if (props.level.mode === 'fair') return fair(props);
  return single(props);
}
