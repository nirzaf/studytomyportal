import { CHANGES, travel, type WaterState } from '@studytomy/game-engine/droplet-journey';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign as board3d } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Dew’s Great Journey in 3D: a small round world on a diorama board, with a
 * snowy peak (solid), a sunny pool (liquid) and the open sky above a windy
 * hill (gas). There is no cloud in the sky, because clouds are liquid drops.
 * Each place has a lens that shows its particles up close: packed in rows,
 * close together but jumbled, or spread far apart. The particles are the same
 * size in every lens, because they are the same water.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const INK = '#12628f';
const ICE = '#c9ecfb';
const WATER = '#4aa8dc';
const ROCK = '#8aa0b3';
const ROCK_DARK = '#6f8597';
const SNOW = '#ffffff';
const GRASS = '#8cc56a';
const GRASS_DARK = '#6fae55';
const EARTH = '#8a6a4a';
const SCARF = '#ff7a59';

const NAMES: Record<WaterState, string> = {
  solid: 'Solid',
  liquid: 'Liquid',
  gas: 'Gas',
};

/** Where Dew stands (or floats) in each place, at the foot of its body. */
const HOME: Record<WaterState, V3> = {
  solid: [-1.95, 0.62, 0.4],
  liquid: [0.15, 0.05, 0.75],
  gas: [1.75, 2.0, -0.85],
};

/** Where arrows between places start and end. */
const ANCHOR: Record<WaterState, V3> = {
  solid: [-1.95, 1.2, 0.4],
  liquid: [0.15, 0.7, 0.75],
  gas: [1.75, 1.95, -0.85],
};

/** Signs turn to face the default camera, which looks from the front right. */
const FACING = 25;
const sign = (
  b: Bench,
  at: V3,
  size: readonly [number, number],
  text: string,
  options: Parameters<typeof board3d>[4] = {},
) => board3d(b, at, size, text, { turn: [FACING, 0], ...options });

const asState = (value: unknown): WaterState =>
  value === 'solid' || value === 'gas' ? value : 'liquid';
const isChange = (value: unknown): value is keyof typeof CHANGES =>
  typeof value === 'string' && Object.hasOwn(CHANGES, value);

/**
 * Dew, the water character, about 0.5 m tall, facing the front: an ice cube
 * when solid, a drop when liquid and a faint puff when a gas. Dew always wears
 * the same coral scarf, so the learner can tell it is the same water.
 */
function dew(state: WaterState, key: string, happy: boolean): Solid[] {
  const b = bench();
  const id = (part: string) => `${key}-${part}`;
  // Where the face sits, and how wide the body is there.
  let face = 0.26;
  let front = 0.2;
  let scarf = 0.42;
  let scarfY = 0.12;
  if (state === 'solid') {
    b.box(0, 0.22, 0, 0.44, 0.44, 0.44, ICE, {
      id: id('ice'),
      clear: 0.18,
      rough: 0.12,
    });
    // Frosty highlights on the cube's edges.
    b.box(-0.12, 0.38, 0.223, 0.14, 0.04, 0.005, SNOW, {
      id: id('frost'),
      castShadow: false,
    });
    b.box(0.2, 0.3, 0.223, 0.03, 0.16, 0.005, SNOW, {
      id: id('frost2'),
      castShadow: false,
    });
    face = 0.26;
    front = 0.225;
    scarf = 0.5;
    scarfY = 0.08;
  } else if (state === 'liquid') {
    b.ball(0, 0.2, 0, 0.42, 0.4, 0.4, WATER, {
      id: id('drop'),
      clear: 0.1,
      rough: 0.08,
    });
    b.cone(0, 0.5, 0, 0.3, 0.32, 0.29, WATER, {
      id: id('tip'),
      clear: 0.1,
      rough: 0.08,
    });
    b.ball(-0.1, 0.32, 0.12, 0.08, 0.12, 0.05, '#d8f1fb', {
      id: id('shine'),
      castShadow: false,
    });
    face = 0.24;
    front = 0.19;
    scarf = 0.36;
    scarfY = 0.08;
  } else {
    // Water vapour is invisible: Dew is drawn only as a faint puff.
    b.ball(0, 0.26, 0, 0.56, 0.52, 0.5, '#eef8ff', {
      id: id('puff'),
      clear: 0.72,
      rough: 0.4,
      castShadow: false,
      motion: 'bob',
    });
    // A few far-apart particles drifting around the puff.
    for (const [i, [x, y, z]] of (
      [
        [-0.42, 0.5, 0.05],
        [0.44, 0.12, -0.05],
        [-0.3, -0.04, 0.1],
        [0.36, 0.56, 0.08],
      ] as const
    ).entries())
      b.ball(x, y, z, 0.06, 0.06, 0.06, INK, {
        id: id(`vapour${i}`),
        castShadow: false,
        motion: 'bob',
      });
    face = 0.28;
    front = 0.24;
    scarf = 0.44;
    scarfY = 0.1;
  }
  for (const side of [-1, 1]) {
    b.ball(side * 0.075, face, front, 0.07, 0.08, 0.04, '#172b3a', {
      id: id(`eye${side}`),
    });
    b.ball(side * 0.065, face + 0.02, front + 0.02, 0.022, 0.022, 0.01, SNOW, {
      id: id(`glint${side}`),
      castShadow: false,
    });
    b.ball(
      side * 0.13,
      face - 0.06,
      front - 0.01,
      0.06,
      0.035,
      0.02,
      '#ff9fb0',
      {
        id: id(`cheek${side}`),
        castShadow: false,
      },
    );
  }
  // A smile that grows when Dew reaches the goal.
  b.pill(
    0,
    face - 0.075,
    front + 0.005,
    0.03,
    happy ? 0.13 : 0.08,
    0.02,
    '#172b3a',
    {
      id: id('smile'),
      turn: [0, 0, 90],
    },
  );
  b.ring(0, scarfY, 0, scarf, 0.07, scarf * 0.95, SCARF, {
    id: id('scarf'),
    rough: 0.8,
  });
  b.box(scarf * 0.32, scarfY - 0.09, front * 0.85, 0.07, 0.16, 0.03, SCARF, {
    id: id('scarf-tail'),
    turn: [0, 0, -12],
    rough: 0.8,
  });
  return b.solids;
}

/** A diorama board: a round world of grass on a thick slab of earth. */
function board(b: Bench) {
  b.disc(0, -0.32, 0, 7.6, 0.5, 4.6, EARTH, { rough: 0.95 });
  b.disc(0, -0.1, 0, 7.7, 0.04, 4.7, '#6f5238', { rough: 0.95 });
  b.disc(0, -0.04, 0, 7.6, 0.08, 4.6, GRASS, { rough: 0.9 });
  // A winding path of stepping stones joining the three places.
  for (const [x, z] of [
    [-1.2, 0.95],
    [-0.8, 1.2],
    [1.0, 1.15],
    [1.4, 0.85],
    [1.75, 0.45],
  ] as const)
    b.disc(x, 0.01, z, 0.26, 0.04, 0.2, '#d7cfbd', { rough: 0.9 });
  // Meadow flowers by the pool, swaying in the breeze.
  for (const [x, z, petal] of [
    [-0.55, 0.0, '#ffd34d'],
    [0.95, 0.05, '#ff9fb0'],
    [-1.4, 1.6, '#ffffff'],
    [0.6, 1.85, '#ffd34d'],
    [1.85, 0.2, '#c7a6ff'],
  ] as const) {
    b.disc(x, 0.09, z, 0.02, 0.18, 0.02, '#4f8a3c', { motion: 'sway' });
    b.ball(x, 0.19, z, 0.09, 0.06, 0.09, petal, { motion: 'sway' });
  }
  // Pebbles along the rim of the board.
  for (const angle of [200, 235, 280, 320, 345]) {
    const a = (angle * Math.PI) / 180;
    b.ball(
      Math.cos(a) * -3.55,
      0.02,
      Math.sin(a) * -2.15,
      0.22,
      0.12,
      0.18,
      '#c8c0ae',
    );
  }
}

/** Far hills and a soft range behind the world, so the sky is never empty. */
function backdrop(b: Bench, warm: boolean) {
  b.ball(-3.4, -0.4, -4.4, 5.2, 2.6, 2.4, '#a9cfe0', { castShadow: false });
  b.ball(0.4, -0.6, -5, 6.4, 2.8, 2.4, '#b9dcea', { castShadow: false });
  b.ball(4.4, -0.4, -4.4, 5, 2.4, 2.2, '#a9cfe0', { castShadow: false });
  b.ball(-1.6, -0.3, -3.2, 4.6, 1.5, 1.6, '#a6d38a', { castShadow: false });
  b.ball(2.6, -0.3, -3.3, 4.4, 1.4, 1.6, '#9bcb7e', { castShadow: false });
  // The sun: bright when Dew is being warmed, softer otherwise.
  b.ball(-1.4, 3.0, -3.8, 0.8, 0.8, 0.3, warm ? '#ffd34d' : '#fff1c2', {
    id: 'sun',
    glow: warm ? 0.7 : 0.3,
    castShadow: false,
  });
}

/** A small fir tree standing on the ground at height y. */
function fir(b: Bench, x: number, y: number, z: number, s: number) {
  b.disc(x, y + 0.1 * s, z, 0.1 * s, 0.2 * s, 0.1 * s, '#6b4a2e');
  b.cone(x, y + 0.45 * s, z, 0.55 * s, 0.6 * s, 0.55 * s, '#2f7050');
  b.cone(x, y + 0.78 * s, z, 0.4 * s, 0.5 * s, 0.4 * s, '#3a8460');
  b.cone(x, y + 0.98 * s, z, 0.2 * s, 0.22 * s, 0.2 * s, SNOW);
}

/** The snowy peak: a faceted mountain with a snow cap and a snowy ledge. */
function peak(b: Bench) {
  b.cone(-2.35, 1.3, -1.0, 2.4, 2.6, 2.0, ROCK, { sides: 7, rough: 0.85 });
  b.cone(-2.35, 2.1, -1.0, 0.98, 1.0, 0.82, SNOW, { sides: 7, rough: 0.7 });
  b.cone(-1.35, 0.95, -1.55, 1.7, 1.9, 1.5, ROCK_DARK, {
    sides: 6,
    rough: 0.85,
  });
  b.cone(-1.35, 1.55, -1.55, 0.66, 0.7, 0.58, SNOW, { sides: 6, rough: 0.7 });
  // The snowy rock where Dew sits as ice.
  b.ball(-1.95, 0.28, 0.4, 1.55, 0.62, 0.86, ROCK_DARK, { rough: 0.9 });
  b.ball(-1.95, 0.52, 0.4, 1.45, 0.22, 0.78, SNOW, { rough: 0.7 });
  // Snow drifts and firs at the foot of the peak.
  b.ball(-3.0, 0.05, 0.3, 0.9, 0.3, 0.6, SNOW, { rough: 0.7 });
  b.ball(-0.95, 0.04, -0.35, 0.7, 0.22, 0.5, SNOW, { rough: 0.7 });
  fir(b, -3.15, 0, -0.3, 1);
  fir(b, -0.75, 0, -0.95, 0.85);
  fir(b, -3.3, 0, 0.9, 0.7);
}

/** The sunny pool: water in a ring of stones, with reeds and lily pads. */
function pool(b: Bench) {
  const [x, , z] = HOME.liquid;
  b.disc(x, -0.0, z, 2.0, 0.04, 1.35, '#2f7fae');
  b.disc(x, 0.03, z, 1.9, 0.04, 1.28, WATER, { clear: 0.15, rough: 0.06 });
  b.ring(x, 0.05, z, 2.1, 0.12, 1.48, '#c8c0ae', { rough: 0.9 });
  [0.5, 0.9, 1.3].forEach((w, i) =>
    b.ring(x + 0.05, 0.06, z + 0.02, w, 0.015, w * 0.66, '#d8f1fb', {
      motion: 'pulse',
      castShadow: false,
      id: `ripple${i}`,
    }),
  );
  for (const [dx, dz, s] of [
    [-0.7, 0.2, 0.26],
    [0.62, -0.3, 0.22],
  ] as const)
    b.disc(x + dx, 0.06, z + dz, s, 0.015, s * 0.9, '#5da85c');
  b.ball(x + 0.62, 0.09, z - 0.3, 0.07, 0.06, 0.07, '#ff9fb0');
  // Reeds at the back edge, swaying in the breeze.
  for (const [dx, dz, h] of [
    [-0.85, -0.45, 0.6],
    [-0.7, -0.55, 0.75],
    [0.8, -0.4, 0.55],
  ] as const) {
    b.disc(x + dx, h / 2, z + dz, 0.025, h, 0.025, '#4f8a3c', {
      motion: 'sway',
    });
    b.pill(x + dx, h + 0.06, z + dz, 0.05, 0.16, 0.05, '#7b5233', {
      motion: 'sway',
    });
  }
}

/** The windy hill under the open sky, with a windsock and two birds. */
function sky(b: Bench) {
  b.ball(2.1, -0.2, -1.1, 2.4, 1.4, 1.8, GRASS_DARK, { rough: 0.9 });
  b.ball(1.8, 0.25, -0.9, 1.2, 0.5, 0.9, GRASS, { rough: 0.9 });
  // Windsock on a pole.
  b.disc(2.7, 0.95, -0.75, 0.04, 1.3, 0.04, '#e9e2d0', { metal: true });
  b.disc(2.88, 1.52, -0.75, 0.14, 0.34, 0.14, '#ff7a59', {
    taper: 0.6,
    turn: [0, 0, -80],
    motion: 'sway',
  });
  // Wind streaks in the open air: moving air, not clouds.
  for (const [x, y, z, w] of [
    [1.0, 2.55, -1.0, 0.7],
    [2.55, 2.4, -0.7, 0.55],
    [2.2, 1.55, -0.5, 0.5],
  ] as const)
    b.pill(x, y, z, 0.035, w, 0.035, '#7fb2cf', {
      turn: [0, 0, 90],
      castShadow: false,
      motion: 'sway',
    });
  // Two birds gliding far off.
  for (const [x, y, z] of [
    [1.1, 3.0, -1.6],
    [1.5, 3.2, -1.9],
  ] as const) {
    b.box(x - 0.06, y, z, 0.14, 0.025, 0.03, '#3b4a57', {
      turn: [0, 0, 22],
      motion: 'bob',
    });
    b.box(x + 0.06, y, z, 0.14, 0.025, 0.03, '#3b4a57', {
      turn: [0, 0, -22],
      motion: 'bob',
    });
  }
}

/** Particle positions copied from the flat picture's lenses, in its pixels. */
const PARTICLES: Record<WaterState, readonly (readonly [number, number])[]> = {
  solid: [0, 1, 2].flatMap((r) =>
    [0, 1, 2].map((c) => [c * 11, r * 11] as const),
  ),
  liquid: [
    [0, 9],
    [11, 13],
    [22, 8],
    [5, 21],
    [17, 22],
    [28, 19],
    [34, 10],
  ],
  gas: [
    [0, 0],
    [30, 6],
    [12, 24],
    [44, 26],
  ],
};
const SPREAD: Record<WaterState, readonly [number, number]> = {
  solid: [22, 22],
  liquid: [34, 22],
  gas: [44, 26],
};

/**
 * A magnifying lens on a stand that shows a place's particles up close. Every
 * particle is the same size in every lens; only the spacing changes.
 */
function lens(b: Bench, state: WaterState, [x, y, z]: V3) {
  const px = 0.011;
  b.disc(x, y / 2, z - 0.04, 0.04, y, 0.04, '#9c7b56');
  b.disc(x, y, z, 0.62, 0.03, 0.62, SNOW, { turn: [0, 90, 0] });
  b.ring(x, y, z, 0.7, 0.06, 0.7, '#c9a227', {
    turn: [0, 90, 0],
    metal: true,
  });
  const [w, h] = SPREAD[state];
  for (const [cx, cy] of PARTICLES[state])
    b.ball(
      x + (cx - w / 2) * px,
      y - (cy - h / 2) * px,
      z + 0.04,
      0.1,
      0.1,
      0.06,
      INK,
      { castShadow: false },
    );
}

/** Points along a raised arc from a to b, bent sideways so return trips differ. */
function arcPoint(a: V3, c: V3, e: V3, t: number): V3 {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * e[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * e[1],
    u * u * a[2] + 2 * u * t * c[2] + t * t * e[2],
  ];
}

/**
 * A dotted arrow from one place to another with its name on a tag. Arrows in
 * opposite directions bend to opposite sides, so a round trip shows both.
 */
function arrow(
  b: Bench,
  from: WaterState,
  to: WaterState,
  label: string,
  key: string,
  color = INK,
) {
  const a = ANCHOR[from];
  const e = ANCHOR[to];
  const dx = e[0] - a[0];
  const dz = e[2] - a[2];
  const flat = Math.hypot(dx, dz) || 1;
  // Bend toward the viewer for left-to-right trips, away for return trips.
  const back = dx < 0;
  const side = back ? 0.7 : 0.55;
  const c: V3 = [
    (a[0] + e[0]) / 2 + (-dz / flat) * side,
    Math.max(a[1], e[1]) + 0.75,
    (a[2] + e[2]) / 2 + (dx / flat) * side,
  ];
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const [x, y, z] = arcPoint(a, c, e, 0.12 + (i / steps) * 0.7);
    b.ball(x, y, z, 0.09, 0.09, 0.09, color, {
      id: `${key}-dot${i}`,
      castShadow: false,
    });
  }
  // The arrowhead points along the arc near its end.
  const p = arcPoint(a, c, e, 0.86);
  const q = arcPoint(a, c, e, 0.9);
  const yaw = (Math.atan2(-(q[2] - p[2]), q[0] - p[0]) * 180) / Math.PI;
  const pitch =
    (Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2])) * 180) /
    Math.PI;
  b.cone(p[0], p[1], p[2], 0.26, 0.32, 0.26, color, {
    id: `${key}-head`,
    turn: [yaw, 0, pitch - 90],
    castShadow: false,
  });
  // Return trips put their tag further along, so round trips stay readable.
  const m = arcPoint(a, c, e, back ? 0.68 : 0.4);
  sign(
    b,
    [m[0], m[1] + (back ? -0.36 : 0.26), m[2]],
    [label.length * 0.1 + 0.18, 0.28],
    label,
    {
      letters: 0.16,
    },
  );
}

/** A place name on a little stake, with start, finish or visit beneath. */
function placeSign(b: Bench, state: WaterState, at: V3, note: string) {
  b.disc(at[0], at[1] / 2, at[2] - 0.05, 0.05, at[1], 0.05, '#9c7b56');
  const text = note ? `${NAMES[state]}\n${note}` : NAMES[state];
  const lines = text.split('\n').length;
  sign(
    b,
    [at[0], at[1] + (lines - 1) * 0.08, at[2]],
    [0.78, 0.1 + 0.18 * lines],
    text,
    {
      letters: 0.16,
      board: note ? '#fff3c4' : '#fff8ec',
    },
  );
}

/** The prize snowflake that appears when the journey works. */
function snowflake(b: Bench, [x, y, z]: V3) {
  for (const turn of [0, 60, 120])
    b.box(x, y, z, 0.5, 0.06, 0.04, '#9fdcff', {
      id: `flake${turn}`,
      turn: [0, 0, turn],
      glow: 0.5,
      castShadow: false,
      motion: 'spin',
    });
  b.ball(x, y, z, 0.12, 0.12, 0.08, '#ffffff', {
    id: 'flake-core',
    glow: 0.6,
    castShadow: false,
    motion: 'spin',
  });
}

/** The weather station: a thermometer and a sign saying warm or cool. */
function weather(b: Bench, warm: boolean) {
  const [x, z] = [2.75, 0.8];
  b.box(x, 0.06, z, 0.5, 0.12, 0.34, '#9c7b56');
  b.box(x, 0.72, z, 0.22, 1.24, 0.08, '#fff8ec', { rough: 0.8 });
  b.disc(x, 0.74, z + 0.05, 0.07, 1.04, 0.04, '#e8eef2', { clear: 0.3 });
  // The column stands tall when warming and low when cooling.
  const top = warm ? 1.16 : 0.46;
  const base = 0.28;
  b.box(
    x,
    (base + top) / 2,
    z + 0.08,
    0.045,
    top - base,
    0.03,
    warm ? '#e8452c' : '#2f86c9',
    {
      id: 'thermo-column',
    },
  );
  b.ball(x, 0.24, z + 0.08, 0.15, 0.15, 0.1, warm ? '#e8452c' : '#2f86c9', {
    id: 'thermo-bulb',
  });
  sign(b, [x, 1.56, z], [0.78, 0.3], warm ? 'Warm' : 'Cool', {
    letters: 0.18,
    board: warm ? '#ffc933' : ICE,
  });
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const solved = outcome === 'solved';
  const { goal } = level;
  const warm = level.mode === 'change' ? setup.energy === 'warm' : true;

  board(b);
  backdrop(b, warm);
  peak(b);
  pool(b);
  sky(b);

  // The particle lenses beside each place.
  lens(b, 'solid', [-3.25, 1.5, 0.15]);
  lens(b, 'liquid', [1.35, 0.85, 1.35]);
  lens(b, 'gas', [2.85, 2.45, -0.6]);
  sign(b, [-2.3, 0.22, 2.0], [2.4, 0.4], 'Lenses: particles up close', {
    letters: 0.2,
  });

  // Which places are the start, the finish and the stops to visit.
  const notes: Record<WaterState, string[]> = {
    solid: [],
    liquid: [],
    gas: [],
  };
  if (level.mode !== 'identify') {
    notes[asState(goal.from)].push('Start');
    notes[asState(goal.to)].push('Finish');
    if (goal.visit === 'all') {
      notes.solid.push('Visit');
      notes.gas.push('Visit');
    } else if (goal.visit) notes[asState(goal.visit)].push('Visit');
  }
  const note = (state: WaterState) => notes[state].join('\n');
  placeSign(b, 'solid', [-2.75, 0.55, 1.15], note('solid'));
  placeSign(b, 'liquid', [-0.55, 0.5, 1.55], note('liquid'));
  placeSign(b, 'gas', [1.55, 1.05, -0.2], note('gas'));

  if (level.mode === 'identify') {
    // Three Dews, numbered like the clues, each in the place the learner chose.
    ['1', '2', '3'].forEach((n, i) => {
      const state = asState(setup[`state${n}`]);
      const [x, y, z] = HOME[state];
      const shift = (i - 1) * 0.5;
      const spot: V3 = [x + shift, y, z + (state === 'gas' ? i * 0.05 : 0)];
      b.solids.push(...place(dew(state, `dew${n}`, solved), spot, 0.78));
      sign(b, [spot[0], spot[1] + 0.72, spot[2]], [0.24, 0.24], n, {
        letters: 0.17,
      });
    });
    if (solved) snowflake(b, [0.2, 2.55, -0.4]);
    return scene(b, warm);
  }

  const from = asState(goal.from);
  const target = asState(goal.to);
  let state = from;

  if (level.mode === 'change') {
    weather(b, warm);
    if (isChange(setup.change)) {
      const change = CHANGES[setup.change];
      arrow(b, change.from, change.to, change.label, 'pick');
    }
    if (solved) state = target;
  } else {
    // The route board lists the planned changes in order.
    const steps = Object.keys(setup)
      .filter((key) => key.startsWith('step'))
      .sort();
    const plan = steps.map((key, i) => {
      const value = setup[key];
      return `${i + 1}. ${isChange(value) ? CHANGES[value].label : '?'}`;
    });
    const tall = 0.17 * plan.length + 0.3;
    sign(
      b,
      [2.55, 0.42 + tall / 2, 1.05],
      [1.1, tall],
      ['Dew’s plan', ...plan].join('\n'),
      { letters: 0.12 },
    );
    b.disc(2.55, 0.21, 1.0, 0.05, 0.42, 0.05, '#9c7b56');
    if (tested) {
      const { path, stuckAt } = travel(level, setup);
      state = path.at(-1) ?? from;
      path.slice(1).forEach((to, i) => {
        arrow(b, path[i], to, `${i + 1}`, `leg${i}`);
      });
      if (stuckAt !== null) {
        const [x, y, z] = HOME[state];
        sign(b, [x, y + 0.95, z], [1.05, 0.28], `Stuck at ${stuckAt + 1}`, {
          letters: 0.15,
          board: '#ffd7cc',
        });
      }
    }
  }

  b.solids.push(...place(dew(state, 'dew', solved), HOME[state], 1.2));
  if (solved) {
    const [x, y, z] = HOME[state];
    snowflake(b, [x + 0.55, y + 0.9, z]);
  }
  return scene(b, warm);
}

function scene(b: Bench, warm: boolean): Model3D {
  return {
    solids: b.solids,
    focus: [0.15, 1.05, 0.2],
    distance: 6.5,
    sky: '#a9dcf5',
    horizon: '#eef8ff',
    lighting: 'day',
    shadowSpan: 4.2,
    lamps: [
      {
        at: [0.15, 1.6, 1.4],
        color: warm ? '#ffe2b0' : '#d6ecff',
        power: 0.8,
        reach: 4,
      },
    ],
  };
}
