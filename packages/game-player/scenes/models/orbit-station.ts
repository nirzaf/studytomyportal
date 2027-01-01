import {
  MODEL_BALLS,
  PLANETS,
  litPart,
  planetName,
} from '@studytomy/game-engine/orbit-station';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign, tree } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Orbit Station in 3D: a friendly space station with a big window onto the
 * stars, where Nova the floating robot looks after a holographic model of the
 * Sun, Earth and Moon. The model leans back on its projector so it is seen
 * from above the North Pole, as in the flat picture, with the Sun on the
 * right. The shadow levels visit the little red town itself.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];
type M3 = readonly (readonly number[])[];

const SPACE = '#0f1b33';
const PANEL = '#1c2b4a';
const STEEL = '#8b97ad';
const SUN = '#ffc933';
const BEAM = '#ffd84d';
const HOLO = '#5abdff';
const MOON_DARK = '#3a4358';
const TOWN = '#e2342a';
const PALE = '#cfe6f5';
const WALL = '#dfe7f2';
const INK = '#172b3a';

/** The camera's starting direction from the focus: yaw 25°, pitch 22°. */
const VIEW: V3 = [
  Math.cos((22 * Math.PI) / 180) * Math.sin((25 * Math.PI) / 180),
  Math.sin((22 * Math.PI) / 180),
  Math.cos((22 * Math.PI) / 180) * Math.cos((25 * Math.PI) / 180),
];

/* ---------- Turning groups of solids ---------- */

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const rotX = (d: number): M3 => {
  const [c, s] = [Math.cos(rad(d)), Math.sin(rad(d))];
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ];
};
const rotY = (d: number): M3 => {
  const [c, s] = [Math.cos(rad(d)), Math.sin(rad(d))];
  return [
    [c, 0, s],
    [0, 1, 0],
    [-s, 0, c],
  ];
};
const rotZ = (d: number): M3 => {
  const [c, s] = [Math.cos(rad(d)), Math.sin(rad(d))];
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ];
};
const times = (a: M3, b: M3): M3 =>
  a.map((row) =>
    [0, 1, 2].map(
      (j) => row[0] * b[0][j] + row[1] * b[1][j] + row[2] * b[2][j],
    ),
  );
const apply = (m: M3, [x, y, z]: V3): V3 => [
  m[0][0] * x + m[0][1] * y + m[0][2] * z,
  m[1][0] * x + m[1][1] * y + m[1][2] * z,
  m[2][0] * x + m[2][1] * y + m[2][2] * z,
];
/** The matrix of a solid's turn: about Y, then X, then Z (Z applied first). */
const matrixOf = (turn: Solid['turn']): M3 => {
  const [y = 0, x = 0, z = 0] = turn ?? [];
  return times(times(rotY(y), rotX(x)), rotZ(z));
};
/** The same turn written back as Y, X and Z angles. */
function turnOf(m: M3): [number, number, number] {
  const m23 = Math.max(-1, Math.min(1, m[1][2]));
  const x = Math.asin(-m23);
  if (Math.abs(m23) < 0.9999999)
    return [
      deg(Math.atan2(m[0][2], m[2][2])),
      deg(x),
      deg(Math.atan2(m[1][0], m[1][1])),
    ];
  return [deg(Math.atan2(-m[2][0], m[0][0])), deg(x), 0];
}
const unit = ([x, y, z]: V3): V3 => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};
/** A turn that points a solid's own up (Y) axis along a direction. */
function pointing(d: V3): [number, number, number] {
  const [x, y, z] = unit(d);
  return [
    deg(Math.atan2(x, z)),
    deg(Math.acos(Math.max(-1, Math.min(1, y)))),
    0,
  ];
}
/** Turns a group of solids about a pivot. */
function turnAbout(solids: readonly Solid[], m: M3, pivot: V3): Solid[] {
  return solids.map((solid) => {
    const [x, y, z] = apply(m, [
      solid.at[0] - pivot[0],
      solid.at[1] - pivot[1],
      solid.at[2] - pivot[2],
    ]);
    return {
      ...solid,
      at: [pivot[0] + x, pivot[1] + y, pivot[2] + z],
      turn: turnOf(times(m, matrixOf(solid.turn))),
    };
  });
}

/**
 * The dark half of a ball: a cap a little larger than the ball, on the side
 * that points away from the light. Built from tapered rings so it is round.
 */
function nightCap(
  b: Bench,
  centre: V3,
  r: number,
  away: V3,
  color: string,
  { clear = 0, id }: { clear?: number; id?: string } = {},
) {
  const m = matrixOf(pointing(away));
  const turn = turnOf(m);
  const R = r * 1.04;
  const steps = [0, 22.5, 45, 67.5, 90].map(rad);
  for (let i = 0; i < 4; i++) {
    const [a0, a1] = [steps[i], steps[i + 1]];
    const y0 = R * Math.sin(a0);
    const y1 = R * Math.sin(a1);
    const [x, y, z] = apply(m, [0, (y0 + y1) / 2, 0]);
    const at: V3 = [centre[0] + x, centre[1] + y, centre[2] + z];
    const wide = 2 * R * Math.cos(a0);
    const finish = {
      turn,
      clear,
      rough: 0.9,
      castShadow: false,
      glide: false,
      ...(id ? { id: `${id}${i}` } : {}),
    };
    if (i === 3) b.cone(...at, wide, y1 - y0, wide, color, finish);
    else
      b.disc(...at, wide, y1 - y0, wide, color, {
        ...finish,
        taper: Math.cos(a1) / Math.cos(a0),
      });
  }
}

/** A ball with a painted planet surface, which the bench cannot add. */
function globe(
  b: Bench,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
  finish: Partial<Solid> = {},
) {
  b.solids.push({
    shape: 'sphere',
    at: [x, y, z],
    size: [w, h, d],
    color,
    ...finish,
  });
}

/* ---------- Signs and the cast ---------- */

/** A station sign sized to its words, so letters stay at the size asked. */
function label(
  b: Bench,
  at: V3,
  text: string,
  letters: number,
  {
    board = PANEL,
    frame = STEEL,
    ink = '#ffffff',
    turn,
    glow,
  }: {
    board?: string;
    frame?: string;
    ink?: string;
    turn?: Solid['turn'];
    glow?: number;
  } = {},
) {
  const lines = text.split('\n');
  const chars = Math.max(...lines.map((line) => line.length));
  sign(
    b,
    at,
    [chars * 0.56 * letters + 0.14, lines.length * 1.34 * letters + 0.08],
    text,
    { board, frame, ink, letters, turn, glow },
  );
}

/** Nova: a small round robot with a blue visor and a yellow orbit ring. */
function nova(happy: boolean): Solid[] {
  const b = bench();
  b.ball(0, 0, 0, 0.5, 0.48, 0.5, WALL, { id: 'nova-body', rough: 0.35 });
  b.ball(0, -0.05, 0, 0.44, 0.3, 0.44, '#c9d3e0', {
    id: 'nova-belly',
    rough: 0.4,
  });
  b.pill(0, 0.04, 0.19, 0.2, 0.36, 0.14, '#bfe3f7', {
    id: 'nova-visor',
    turn: [0, 0, 90],
    glow: 0.3,
    rough: 0.15,
  });
  for (const side of [-1, 1]) {
    b.ball(side * 0.065, 0.05, 0.262, 0.05, happy ? 0.03 : 0.07, 0.03, INK, {
      id: `nova-eye${side}`,
      rough: 0.2,
    });
    b.pill(side * 0.27, -0.05, 0.03, 0.08, 0.18, 0.08, '#c9d3e0', {
      id: `nova-arm${side}`,
      turn: [0, 0, side * (happy ? -40 : 25)],
    });
  }
  b.box(0, -0.02, 0.26, 0.07, 0.014, 0.02, INK, { id: 'nova-smile' });
  b.ring(0, -0.02, 0, 0.82, 0.045, 0.82, SUN, {
    id: 'nova-ring',
    turn: [0, 16, -10],
    metal: true,
  });
  b.disc(0, 0.3, 0, 0.02, 0.14, 0.02, '#5d6a80', { id: 'nova-aerial' });
  b.ball(0, 0.39, 0, 0.07, 0.07, 0.07, SUN, { id: 'nova-tip', glow: 0.6 });
  b.cone(0, -0.3, 0, 0.14, 0.12, 0.14, HOLO, {
    id: 'nova-jet',
    turn: [0, 0, 180],
    glow: 0.6,
    clear: 0.3,
    castShadow: false,
  });
  return b.solids;
}

/* ---------- The station ---------- */

const STARS: readonly (readonly [number, number, number])[] = [
  [-2.7, 3.1, 0.05],
  [-2.2, 1.4, 0.035],
  [-1.6, 2.6, 0.045],
  [-0.9, 3.25, 0.03],
  [-0.4, 1.7, 0.04],
  [0.3, 2.9, 0.05],
  [0.9, 1.25, 0.035],
  [1.5, 2.3, 0.04],
  [2.1, 3.2, 0.035],
  [2.6, 1.6, 0.05],
  [-2.9, 2.1, 0.03],
  [1.2, 3.35, 0.03],
];

/** Deck, back wall with a big window, a side wall with a porthole and a console. */
function station(b: Bench, outcome: ModelProps['outcome'], width = 10) {
  const depth = 6;
  const back = -depth / 2;
  const high = 4;
  // Deck plates with a yellow safety edge.
  b.box(0, -0.06, 0, width, 0.12, depth, '#3b4f73', {
    print: {
      grid: [Math.round(width / 0.9), Math.round(depth / 0.9)],
      face: 'top',
      ink: '#2b3b5a',
    },
    rough: 0.5,
  });
  b.box(0, -0.03, depth / 2 - 0.03, width, 0.08, 0.08, SUN);
  // Back wall, trims and a glowing strip light.
  b.box(0, high / 2, back - 0.05, width, high, 0.1, WALL, { rough: 0.8 });
  b.box(0, 0.12, back + 0.02, width, 0.24, 0.06, '#5d6a80');
  b.box(0, high - 0.1, back + 0.03, width, 0.2, 0.08, '#5d6a80');
  b.box(0, high - 0.26, back + 0.06, width * 0.8, 0.05, 0.03, '#bfe3f7', {
    glow: 0.7,
    castShadow: false,
  });
  // The big window onto space, with its stars and a far galaxy.
  b.box(0, 2.15, back + 0.01, 6.6, 2.9, 0.04, '#0a1226', { rough: 0.7 });
  for (const y of [0.66, 3.64])
    b.box(0, y, back + 0.05, 6.9, 0.16, 0.1, STEEL, { metal: true });
  for (const x of [-3.37, -1.1, 1.1, 3.37])
    b.box(x, 2.15, back + 0.05, 0.12, 3.0, 0.1, STEEL, { metal: true });
  STARS.forEach(([x, y, s], i) =>
    b.ball(x, y, back + 0.06, s, s, s * 0.4, '#ffffff', {
      glow: 0.8,
      castShadow: false,
      ...(i % 4 === 0 ? { motion: 'pulse' as const } : {}),
    }),
  );
  b.ball(-1.9, 2.0, back + 0.05, 0.55, 0.2, 0.04, '#8a7ad8', {
    glow: 0.45,
    clear: 0.35,
    turn: [0, 0, 18],
    castShadow: false,
  });
  b.ball(-1.9, 2.0, back + 0.06, 0.14, 0.08, 0.03, '#e6dcff', {
    glow: 0.7,
    turn: [0, 0, 18],
    castShadow: false,
  });
  // A side wall with a round porthole.
  b.box(-width / 2 - 0.05, high / 2, 0, 0.1, high, depth, '#cdd7e5', {
    rough: 0.8,
  });
  b.disc(-width / 2 + 0.01, 2.3, -0.9, 1.0, 0.03, 1.0, '#0a1226', {
    turn: [0, 0, 90],
    rough: 0.15,
  });
  b.ring(-width / 2 + 0.03, 2.3, -0.9, 1.16, 0.1, 1.16, STEEL, {
    turn: [0, 0, 90],
    metal: true,
  });
  b.ball(-width / 2 + 0.04, 2.45, -1.05, 0.04, 0.04, 0.02, '#ffffff', {
    glow: 0.8,
  });
  // A console with glowing buttons, and a pot of station greens.
  const cx = -width / 2 + 0.45;
  b.box(cx, 0.45, 1.3, 0.7, 0.9, 1.3, '#5d6a80', { metal: true });
  b.box(cx + 0.05, 0.95, 1.3, 0.62, 0.08, 1.2, PANEL, { turn: [0, 0, -18] });
  ['#ffc933', '#5abdff', '#ff7a6b'].forEach((color, i) =>
    b.box(cx + 0.12, 1.0, 0.95 + i * 0.35, 0.12, 0.04, 0.2, color, {
      glow: 0.7,
      turn: [0, 0, -18],
      ...(i === 1 ? { motion: 'pulse' as const } : {}),
    }),
  );
  b.disc(width / 2 - 0.6, 0.25, back + 0.5, 0.5, 0.5, 0.5, '#e8772e', {
    taper: 1.25,
  });
  for (const [x, z, lean] of [
    [0, 0, 0],
    [-0.14, 0.06, -20],
    [0.15, -0.04, 22],
  ] as const)
    b.cone(
      width / 2 - 0.6 + x,
      0.8,
      back + 0.5 + z,
      0.3,
      0.75,
      0.3,
      '#4f9a54',
      {
        turn: [0, 0, lean],
        motion: 'sway',
      },
    );
  // The status light turns green when the model works.
  const solved = outcome === 'solved';
  b.disc(width / 2 - 1.5, 3.45, back + 0.06, 0.34, 0.06, 0.34, '#5d6a80', {
    turn: [0, 90, 0],
  });
  b.ball(
    width / 2 - 1.5,
    3.45,
    back + 0.12,
    0.24,
    0.24,
    0.14,
    solved ? '#4cd07a' : '#ffb347',
    {
      glow: solved ? 0.8 : 0.35,
      id: 'status',
    },
  );
}

const stationLook = {
  sky: SPACE,
  horizon: '#22345c',
  stars: true,
  lighting: 'studio',
} as const;

/* ---------- The holographic Sun, Earth and Moon ---------- */

/**
 * The model turns to face the starting camera (yaw 25°) and leans back 50°,
 * so the learner looks down on the North Pole and sees the day and night
 * halves equally, as in the flat picture. The Sun stays level with the Earth.
 */
const FACING = times(rotY(25), rotX(50));
/** The town’s latitude on the model, so it shows even on the far side. */
const TOWN_LATITUDE = 40;

/**
 * The Earth, Sun and (for phases) Moon in the model's own flat plane: x
 * towards the Sun, y out through the North Pole, z towards the viewer.
 */
function holoModel({
  hour,
  day,
  spin,
}: {
  hour: number;
  day?: number;
  spin: boolean;
}) {
  const b = bench();
  const r = spin ? 0.82 : 0.4;
  const sunX = spin ? 2.75 : 2.8;
  const sunR = 0.55;
  // A dark glass plate under the model, with a glowing rim.
  const plate = spin ? 2.5 : 3.05;
  b.disc(0, -r - 0.08, 0, plate, 0.03, plate, PANEL, {
    clear: 0.3,
    rough: 0.2,
    castShadow: false,
  });
  b.ring(0, -r - 0.07, 0, plate + 0.04, 0.035, plate + 0.04, HOLO, {
    glow: 0.55,
    castShadow: false,
  });
  // The Earth turns anticlockwise seen from above the North Pole.
  globe(b, 0, 0, 0, 2 * r, 2 * r, 2 * r, '#3f8fd0', {
    surface: 'earth',
    id: 'earth',
    turn: [hour * 15 + 90, 0, 0],
    rough: 0.55,
  });
  b.disc(0, 0, 0, 0.03, 2 * r + 0.3, 0.03, '#c9d3e0', {
    metal: true,
    id: 'axle',
  });
  b.ball(0, r + 0.16, 0, 0.07, 0.07, 0.07, '#c9d3e0', {
    metal: true,
    id: 'pole',
  });
  nightCap(b, [0, 0, 0], r, [-1, 0, 0], '#030712', {
    clear: 0.38,
    id: 'night',
  });
  // The town: a red dot with a white rim, at hour 0 facing away from the Sun.
  const a = rad(180 + hour * 15);
  const lat = rad(TOWN_LATITUDE);
  const out: V3 = [
    Math.cos(lat) * Math.cos(a),
    Math.sin(lat),
    -Math.cos(lat) * Math.sin(a),
  ];
  const dot = spin ? 0.12 : 0.085;
  const at = (k: number): V3 => [out[0] * k, out[1] * k, out[2] * k];
  b.disc(...at(r + 0.02), 0.025, 0.06, 0.025, '#ffffff', {
    turn: pointing(out),
    id: 'town-stalk',
    glide: false,
  });
  b.ball(...at(r + 0.03 + dot * 0.5), dot * 2, dot * 2, dot * 2, TOWN, {
    id: 'town',
    glide: false,
    glow: 0.25,
  });
  b.ring(
    ...at(r + 0.03 + dot * 0.5),
    dot * 2.5,
    dot * 0.5,
    dot * 2.5,
    '#ffffff',
    {
      turn: pointing(out),
      id: 'town-rim',
      glide: false,
    },
  );
  // The spin arrow, anticlockwise over the far side of the Earth.
  if (spin) {
    const arc = r * 1.25;
    for (let i = 0; i < 6; i++) {
      const t = rad(92 + i * 9 + 4.5);
      b.box(
        arc * Math.cos(t),
        0,
        -arc * Math.sin(t),
        arc * rad(9) + 0.01,
        0.045,
        0.045,
        '#ffffff',
        {
          turn: [deg(t) + 90, 0, 0],
          glow: 0.35,
          castShadow: false,
        },
      );
    }
    const t = rad(150);
    b.cone(
      arc * Math.cos(t),
      0,
      -arc * Math.sin(t),
      0.16,
      0.22,
      0.16,
      '#ffffff',
      {
        turn: pointing([-Math.sin(t), 0, -Math.cos(t)]),
        glow: 0.35,
        castShadow: false,
      },
    );
  }
  // The Sun, on the right, and its light travelling towards the Earth.
  globe(b, sunX, 0, 0, 2 * sunR, 2 * sunR, 2 * sunR, SUN, {
    surface: 'sun',
    glow: 0.55,
    castShadow: false,
  });
  b.ball(sunX, 0, 0, 2 * sunR + 0.2, 2 * sunR + 0.2, 2 * sunR + 0.2, BEAM, {
    glow: 0.6,
    clear: 0.82,
    motion: 'pulse',
    castShadow: false,
  });
  const reach = spin ? 0.58 : 0.7;
  for (const z of [-reach, 0, reach])
    for (const k of [0, 1]) {
      const x = sunX - sunR - 0.3 - k * 0.42;
      b.box(x, 0, z, 0.28, 0.04, 0.04, BEAM, { glow: 0.7, castShadow: false });
      if (k === 1)
        b.cone(x - 0.2, 0, z, 0.1, 0.13, 0.1, BEAM, {
          turn: [0, 0, 90],
          glow: 0.7,
          castShadow: false,
        });
    }
  // The Moon on its orbit, lit on the side that faces the Sun.
  if (day !== undefined) {
    const orbit = 1.2;
    const moonR = 0.15;
    b.ring(0, 0, 0, 2 * orbit, 0.022, 2 * orbit, STEEL, {
      clear: 0.2,
      castShadow: false,
    });
    const t = (day / 28) * 2 * Math.PI;
    const m: V3 = [orbit * Math.cos(t), 0, -orbit * Math.sin(t)];
    globe(b, ...m, 2 * moonR, 2 * moonR, 2 * moonR, '#f7f3df', {
      surface: 'moon',
      id: 'moon',
      glide: false,
      glow: 0.15,
    });
    nightCap(b, m, moonR, [-1, 0, 0], MOON_DARK, { id: 'moon-night' });
  }
  return { solids: b.solids, sunX, sunR };
}

/** The ‘Seen from Earth’ screen: the Moon as people in the town see it. */
function moonScreen(
  b: Bench,
  at: V3,
  day: number,
  shown: boolean,
  camera: V3,
  letters: number,
) {
  const yaw = 18;
  const turn: Solid['turn'] = [yaw, 0, 0];
  const n: V3 = [Math.sin(rad(yaw)), 0, Math.cos(rad(yaw))];
  const off = (k: number, y: number): V3 => [
    at[0] + n[0] * k,
    at[1] + y,
    at[2] + n[2] * k,
  ];
  b.disc(
    at[0],
    at[1] / 2 - 0.6,
    at[2] - 0.1,
    0.12,
    at[1] - 1.2,
    0.12,
    '#5d6a80',
    {
      metal: true,
    },
  );
  b.box(...off(0, 0), 1.66, 2.5, 0.08, PANEL, { turn });
  b.box(...off(-0.05, 0), 1.78, 2.62, 0.06, STEEL, { turn, metal: true });
  label(b, off(0.06, 0.82), 'Seen from\nEarth', letters, {
    board: PANEL,
    frame: PANEL,
    turn,
  });
  const face = off(0.35, -0.08);
  const r = 0.36;
  if (shown) {
    // Light comes from the Sun; the camera stands where a town-dweller looks.
    const o = unit([
      camera[0] - face[0],
      camera[1] - face[1],
      camera[2] - face[2],
    ]);
    const right = unit([o[2], 0, -o[0]]);
    const t = (day / 28) * 2 * Math.PI;
    const phase = Math.acos(-Math.cos(t));
    const side = day <= 14 ? 1 : -1;
    const light = unit([
      Math.cos(phase) * o[0] + Math.sin(phase) * side * right[0],
      Math.cos(phase) * o[1] + Math.sin(phase) * side * right[1],
      Math.cos(phase) * o[2] + Math.sin(phase) * side * right[2],
    ]);
    globe(b, ...face, 2 * r, 2 * r, 2 * r, '#f7f3df', {
      surface: 'moon',
      id: 'face',
      glow: 0.3,
      castShadow: false,
    });
    nightCap(b, face, r, [-light[0], -light[1], -light[2]], MOON_DARK, {
      id: 'face-night',
    });
    label(
      b,
      off(0.06, -0.86),
      `${Math.round(litPart(day) * 100)}% lit`,
      letters,
      {
        board: PANEL,
        frame: PANEL,
        turn,
      },
    );
  } else {
    b.ring(...face, 2 * r, 0.03, 2 * r, STEEL, {
      turn: [yaw, 90, 0],
      castShadow: false,
    });
    label(b, off(0.08, -0.08), '?', letters * 1.6, {
      board: PANEL,
      frame: PANEL,
      turn,
    });
  }
}

function sky({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const mode = level.mode;
  const spin = mode === 'spin';
  const tested = outcome !== 'none';
  const hour =
    mode === 'moon'
      ? 0
      : Number(level.goal.from ?? 0) + Number(setup.turn ?? 0);
  const day = spin ? undefined : Number(setup.day);
  station(b, outcome);
  const pivot: V3 = spin ? [-0.45, 1.75, -0.6] : [-0.1, 1.7, -0.6];
  const holo = holoModel({ hour, day, spin });
  b.solids.push(
    ...turnAbout(
      holo.solids.map((s) => ({
        ...s,
        at: [s.at[0] + pivot[0], s.at[1] + pivot[1], s.at[2] + pivot[2]] as V3,
      })),
      FACING,
      pivot,
    ),
  );
  // The projector that casts the model, with a soft beam of light.
  b.disc(pivot[0], 0.22, pivot[2], 1.3, 0.44, 1.3, '#5d6a80', {
    metal: true,
    taper: 0.8,
  });
  b.ring(pivot[0], 0.46, pivot[2], 1.08, 0.05, 1.08, HOLO, { glow: 0.7 });
  b.disc(pivot[0], 0.75, pivot[2], 0.5, 0.55, 0.5, HOLO, {
    taper: 2.6,
    clear: 0.82,
    glow: 0.4,
    castShadow: false,
  });
  const focus: V3 = spin ? [0.2, 1.55, 0] : [0, 1.5, 0];
  const distance = spin ? 6.8 : 7.3;
  const letters = 0.043 * distance;
  const camera: V3 = [
    focus[0] + VIEW[0] * distance,
    focus[1] + VIEW[1] * distance,
    focus[2] + VIEW[2] * distance,
  ];
  if (spin) {
    label(b, [-2.7, 2.9, -0.3], 'Dark side', letters);
    label(b, [2.2, 3.05, -0.6], 'Light side', letters, {
      board: '#fff4cf',
      frame: SUN,
      ink: INK,
    });
  } else {
    moonScreen(b, [-3.35, 1.75, 0.1], day ?? 0, tested, camera, letters);
  }
  if (mode !== 'moon')
    label(
      b,
      spin ? [-2.7, 0.95, 0.2] : [-1.35, 0.75, 0.9],
      'Red dot: town',
      letters,
    );
  label(
    b,
    spin ? [2.7, 0.8, 0.2] : [2.5, 0.75, 0.6],
    'Not to scale',
    letters * 0.92,
    {
      board: '#24365e',
    },
  );
  b.solids.push(
    ...place(
      nova(outcome === 'solved'),
      spin ? [1.0, 0.75, 0.9] : [3.0, 2.75, -0.8],
      0.9,
      -30,
    ),
  );
  const sunWorld = apply(FACING, [holo.sunX - 0.9, 0, 0]);
  return {
    solids: b.solids,
    focus,
    distance,
    ...stationLook,
    sun: [4, 2.4, 1.4],
    lamps: [
      {
        at: [
          pivot[0] + sunWorld[0],
          pivot[1] + sunWorld[1],
          pivot[2] + sunWorld[2],
        ],
        color: '#ffd98a',
        power: 2.2,
        reach: 5,
      },
      { at: [0, 3.6, 1.2], color: '#e6efff', power: 0.8, reach: 6 },
    ],
  };
}

/* ---------- The little red town and its flagpole ---------- */

const clock = (hour: number) =>
  hour === 12 ? '12 noon' : hour < 12 ? `${hour} am` : `${hour - 12} pm`;

function house(
  b: Bench,
  x: number,
  z: number,
  s: number,
  wall: string,
  shadows: boolean,
) {
  const cast = { castShadow: shadows };
  b.box(x, 0.24 * s, z, 0.62 * s, 0.48 * s, 0.52 * s, wall, cast);
  b.cone(x, 0.62 * s, z, 0.86 * s, 0.32 * s, 0.74 * s, '#d8433a', {
    sides: 4,
    turn: [45, 0],
    ...cast,
  });
  b.box(x, 0.13 * s, z + 0.265 * s, 0.13 * s, 0.24 * s, 0.02, '#7b4a2b', cast);
  b.box(
    x + 0.18 * s,
    0.3 * s,
    z + 0.265 * s,
    0.12 * s,
    0.12 * s,
    0.02,
    '#bfe3f7',
    cast,
  );
}

function town({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const hour = Number(setup.time);
  const tested = outcome !== 'none';
  const shadows = tested;
  const cast = { castShadow: shadows };
  // The Sun rises in the east at 5 am and sets in the west at 7 pm, passing
  // straight overhead at noon: the flat picture's simple model.
  const angle = ((hour - 5) / 14) * Math.PI;
  const arc = 2.6;
  // Hills and a soft field behind the town.
  b.ball(-3.4, -0.3, -4.0, 5.4, 2.3, 2.4, '#a6d38a', { castShadow: false });
  b.ball(1.2, -0.45, -4.6, 6.4, 2.7, 2.6, '#95c97a', { castShadow: false });
  b.ball(4.6, -0.3, -3.8, 4.2, 1.9, 2.2, '#b2da98', { castShadow: false });
  b.box(0, -0.1, 0, 7.8, 0.2, 4.4, '#7a5a3a', { castShadow: false });
  b.box(0, -0.02, 0, 7.84, 0.08, 4.44, '#8fbf6a', { castShadow: false });
  // Soft clouds, so the sky is never empty.
  for (const [x, y, z, s] of [
    [-3.0, 2.3, -4.2, 1],
    [2.8, 2.6, -4.6, 1.2],
    [0.4, 3.1, -5.0, 0.8],
  ] as const) {
    b.ball(x, y, z, 1.1 * s, 0.42 * s, 0.5 * s, '#ffffff', {
      castShadow: false,
      rough: 1,
    });
    b.ball(
      x + 0.35 * s,
      y + 0.14 * s,
      z,
      0.7 * s,
      0.46 * s,
      0.45 * s,
      '#ffffff',
      {
        castShadow: false,
        rough: 1,
      },
    );
  }
  b.disc(0, 0.025, 0, 1.7, 0.03, 1.7, '#e3d3ae', { rough: 0.9 });
  b.box(0, 0.02, 1.6, 0.6, 0.03, 1.9, '#e3d3ae', { rough: 0.9 });
  // The little red town.
  (
    [
      [-3.0, -1.3, 0.95, '#f3e3c8'],
      [-1.85, -1.65, 1.1, '#f6d7b0'],
      [-0.2, -1.35, 0.9, '#f3e3c8'],
      [0.75, -1.7, 1.15, '#f6d7b0'],
      [2.0, -1.35, 0.95, '#f3e3c8'],
      [3.15, -1.7, 1.05, '#f6d7b0'],
    ] as const
  ).forEach(([x, z, s, wall]) => house(b, x, z, s, wall, shadows));
  tree(b, -3.45, 0.2, 0.5);
  tree(b, 3.45, 0.5, 0.55);
  for (const [x, z] of [
    [-2.4, 1.5],
    [1.2, 1.7],
    [-3.3, -0.7],
  ] as const)
    b.ball(x, 0.12, z, 0.42, 0.28, 0.36, '#5da85c', cast);
  // The flagpole in the square, with a red flag that flutters.
  const pole = 0.65;
  b.disc(0, pole / 2, 0, 0.055, pole, 0.055, '#7b5b36', { castShadow: false });
  b.ball(0, pole + 0.03, 0, 0.07, 0.07, 0.07, SUN, {
    metal: true,
    castShadow: false,
  });
  b.box(0.16, pole - 0.1, 0, 0.28, 0.17, 0.015, '#c23b32', {
    motion: 'sway',
    castShadow: false,
  });
  // The Sun's path across the sky, one bead for each hour.
  for (let h = 5; h <= 19; h++) {
    const t = ((h - 5) / 14) * Math.PI;
    b.ball(
      -Math.cos(t) * arc,
      Math.sin(t) * arc,
      0,
      0.08,
      0.08,
      0.08,
      '#ffd166',
      {
        glow: 0.5,
        castShadow: false,
      },
    );
  }
  const sun: V3 = [-Math.cos(angle) * arc, Math.sin(angle) * arc, 0];
  globe(b, ...sun, 0.5, 0.5, 0.5, '#ffb81c', {
    surface: 'sun',
    glow: 0.6,
    id: 'sky-sun',
    glide: false,
    castShadow: false,
  });
  b.ball(...sun, 0.72, 0.72, 0.72, BEAM, {
    glow: 0.5,
    clear: 0.8,
    id: 'sky-glow',
    glide: false,
    castShadow: false,
  });
  // The pole's shadow, once the time has been tried: a low Sun gives a long one.
  if (tested) {
    const length = pole * Math.abs(Math.cos(angle) / Math.sin(angle));
    const away = hour < 12 ? 1 : -1;
    if (length > 0.02)
      b.box((away * length) / 2, 0.045, 0, length, 0.012, 0.09, '#33475a', {
        id: 'pole-shadow',
        castShadow: false,
      });
    else
      b.disc(0, 0.045, 0, 0.11, 0.012, 0.11, '#33475a', { castShadow: false });
  }
  const distance = 7.8;
  const letters = 0.043 * distance;
  const paper = { board: '#fff8ec', frame: '#8a5a2f', ink: INK };
  label(b, [-3.3, 0.3, 1.2], 'East', letters, paper);
  label(b, [3.3, 0.3, 1.2], 'West', letters, paper);
  label(
    b,
    [0.3, 0.3, 1.8],
    tested
      ? hour === 12
        ? 'Sun directly overhead'
        : 'Shadow'
      : 'How long is the shadow?',
    letters,
    paper,
  );
  // The town clock shows the time the learner chose.
  // The town clock tower shows the time the learner chose.
  b.box(-1.2, 0.7, -1.95, 0.56, 1.4, 0.56, '#f6d7b0', cast);
  b.cone(-1.2, 1.6, -1.95, 0.8, 0.4, 0.8, '#d8433a', {
    sides: 4,
    turn: [45, 0],
    ...cast,
  });
  label(b, [-1.2, 0.95, -1.6], clock(hour), letters * 1.3, paper);
  b.solids.push(
    ...place(nova(outcome === 'solved'), [3.2, 2.3, -2.2], 0.9, -25),
  );
  const warm = hour < 8 || hour > 16;
  return {
    solids: b.solids,
    focus: [-0.3, 0.85, 0.2],
    distance,
    sky: warm ? '#fbdcb5' : '#bfe3f7',
    horizon: warm ? '#fff0de' : '#eaf6fb',
    lighting: 'day',
    sun: [sun[0] * 1.5, Math.max(0.4, sun[1] * 1.5), 0],
    shadowSpan: 4.5,
    ground: false,
  };
}

/* ---------- Three balls in a box ---------- */

function balls({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  station(b, outcome);
  const distance = 7.2;
  const letters = 0.043 * distance;
  const high = 1.15;
  (
    [
      ['sun', 'Sun', 'sun', '#ffc933', -2.2],
      ['earth', 'Earth', 'earth', '#5abdff', 0],
      ['moon', 'Moon', 'moon', '#f7f3df', 2.2],
    ] as const
  ).forEach(([key, name, surface, color, x]) => {
    const ball = MODEL_BALLS[String(setup[key])];
    // The ball's true width in metres: the scene is drawn at full size.
    const d = ball.diameterMm / 1000;
    const z = -0.5;
    b.box(x, high / 2, z, 1.9, high, 1.0, WALL, { rough: 0.5 });
    b.box(x, high + 0.02, z, 1.94, 0.04, 1.04, HOLO, { glow: 0.5 });
    globe(b, x, high + 0.04 + d / 2, z, d, d, d, color, {
      surface,
      id: `${key}-ball`,
      glow: key === 'sun' ? 0.35 : 0.05,
    });
    label(
      b,
      [x, high / 2, z + 0.53],
      `${name}\n${ball.name}\n${ball.width}`,
      letters * 1.1,
    );
    if (d < 0.1) {
      // Too small to see: a ring marks it, and a lens shows it 50 times wider.
      b.ring(x, high + 0.045, z, 0.16, 0.014, 0.16, STEEL, {
        castShadow: false,
      });
      b.box(x, high + 0.55, z, 0.025, 0.95, 0.025, STEEL, { metal: true });
      const lens = high + 1.42;
      b.disc(x, lens, z, 0.84, 0.03, 0.84, '#172e50', {
        turn: [0, 90, 0],
        clear: 0.25,
      });
      b.ring(x, lens, z, 0.92, 0.07, 0.92, '#b0ddff', {
        turn: [0, 90, 0],
        metal: true,
      });
      globe(
        b,
        x,
        lens,
        z + 0.03 + (d * 50) / 2,
        d * 50,
        d * 50,
        d * 50,
        color,
        {
          surface,
          id: `${key}-big`,
          glow: 0.05,
        },
      );
      label(b, [x + 0.72, lens + 0.34, z + 0.05], '×50', letters);
    }
  });
  label(b, [0, 3.3, -2.9], 'Ball widths to scale', letters * 1.25);
  b.solids.push(
    ...place(nova(outcome === 'solved'), [3.9, 1.2, 0.2], 0.9, -30),
  );
  return {
    solids: b.solids,
    focus: [0, 1.5, 0],
    distance,
    ...stationLook,
    lamps: [{ at: [0, 3.4, 1.0], color: '#fff1d8', power: 1.4, reach: 6 }],
  };
}

/* ---------- Three great gears ---------- */

const GEAR_WORDS: Readonly<Record<string, string>> = {
  day: '24\nhours',
  month: '27.3\ndays',
  year: '365\ndays',
};

function gears({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  station(b, outcome);
  const distance = 6.9;
  const letters = 0.043 * distance;
  const y = 1.95;
  const z = -1.6;
  // The gear frame: a brass bar across the window.
  b.box(0, y, z - 0.18, 6.6, 0.16, 0.12, '#b8873a', { metal: true });
  for (const x of [-3.2, 3.2])
    b.box(x, y / 2, z - 0.18, 0.16, y, 0.16, '#b8873a', { metal: true });
  const solved = outcome === 'solved';
  (
    [
      ['spins', 'Earth\nspins', -2.15, 0.62, '#3a75a8'],
      ['moonOrbit', 'Moon’s\norbit', 0, 0.7, '#5d6a80'],
      ['earthOrbit', 'Earth’s\norbit', 2.15, 0.78, '#8a5a14'],
    ] as const
  ).forEach(([key, name, x, r, color], g) => {
    b.disc(x, y, z, 2 * r, 0.14, 2 * r, color, {
      turn: [0, 90, 0],
      metal: true,
    });
    for (let i = 0; i < 12; i++) {
      const t = rad(i * 30 + g * 15);
      b.box(
        x + Math.sin(t) * (r + 0.06),
        y + Math.cos(t) * (r + 0.06),
        z,
        0.17,
        0.2,
        0.12,
        color,
        {
          turn: [0, 0, -deg(t)],
          metal: true,
        },
      );
    }
    b.disc(x, y, z - 0.1, 0.16, 0.2, 0.16, '#c9d3e0', {
      turn: [0, 90, 0],
      metal: true,
    });
    label(b, [x, y, z + 0.12], GEAR_WORDS[String(setup[key])], letters, {
      board: '#fff8ec',
      frame: '#ffffff',
      ink: INK,
    });
    label(b, [x, 0.5, z + 0.5], name, letters * 1.15);
    b.ball(
      x,
      y + r + 0.32,
      z,
      0.12,
      0.12,
      0.12,
      solved ? '#4cd07a' : '#44506a',
      {
        glow: solved ? 0.8 : 0,
        id: `gear-light${g}`,
      },
    );
  });
  // Little pictures of each movement above the gears.
  const icon = y + 1.2;
  globe(b, -2.15 - 0.35, icon, z, 0.34, 0.34, 0.34, '#3f8fd0', {
    surface: 'earth',
  });
  b.ring(-2.15 - 0.35, icon, z, 0.52, 0.03, 0.52, '#ffffff', { glow: 0.3 });
  globe(b, 0 - 0.35, icon, z, 0.24, 0.24, 0.24, '#3f8fd0', {
    surface: 'earth',
  });
  b.ring(0 - 0.35, icon, z, 0.62, 0.02, 0.62, PALE, { glow: 0.3 });
  globe(b, 0 - 0.35 + 0.31, icon, z, 0.09, 0.09, 0.09, '#f7f3df', {
    surface: 'moon',
  });
  globe(b, 2.15 - 0.35, icon, z, 0.3, 0.3, 0.3, SUN, {
    surface: 'sun',
    glow: 0.5,
  });
  b.ring(2.15 - 0.35, icon, z, 0.8, 0.02, 0.8, PALE, { glow: 0.3 });
  globe(b, 2.15 - 0.35 + 0.4, icon, z, 0.12, 0.12, 0.12, '#3f8fd0', {
    surface: 'earth',
  });
  b.solids.push(...place(nova(solved), [-3.5, 2.9, -1.4], 0.9, 30));
  return {
    solids: b.solids,
    focus: [0, 1.65, -0.5],
    distance,
    ...stationLook,
    lamps: [{ at: [0, 3.4, 0.6], color: '#fff1d8', power: 1.4, reach: 6 }],
  };
}

/* ---------- Put the planets back ---------- */

const LOOKS: Readonly<
  Record<string, readonly [string, number, Solid['surface']?]>
> = {
  mercury: ['#a89f94', 7],
  venus: ['#e8c37a', 11],
  earth: ['#3f8fd0', 12, 'earth'],
  mars: ['#c9562c', 9],
  jupiter: ['#d9a878', 27, 'jupiter'],
  saturn: ['#e6cf94', 22],
  uranus: ['#9fdbe0', 16],
  neptune: ['#4a6fd0', 16],
};

function planets({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  station(b, outcome, 11);
  const slots = level.goal.fixed
    ? ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']
    : ['p1', 'p2', 'p3', 'p4', 'p5'];
  const distance = 7.8;
  const letters = 0.043 * distance;
  const sun: V3 = [-4.7, 1.5, -0.9];
  globe(b, ...sun, 2.1, 2.1, 2.1, SUN, {
    surface: 'sun',
    glow: 0.55,
    castShadow: false,
  });
  b.ball(...sun, 2.4, 2.4, 2.4, BEAM, {
    glow: 0.55,
    clear: 0.82,
    motion: 'pulse',
    castShadow: false,
  });
  const step = 5.8 / (slots.length - 1);
  const y = 1.75;
  const z = -0.9;
  slots.forEach((slot, i) => {
    const id = String(setup[slot] ?? (slot === 'p3' ? 'earth' : PLANETS[0]));
    const fixed = setup[slot] === undefined;
    const [color, size, surface] = LOOKS[id];
    const r = size * 0.017;
    const x = -2.5 + i * step;
    // Each place has its own orbit round the Sun, drawn on the deck.
    const orbit = 2 * Math.hypot(x - sun[0], z - sun[2]);
    b.ring(sun[0], 0.02, sun[2], orbit, 0.03, orbit, PALE, {
      glow: 0.35,
      clear: 0.25,
      castShadow: false,
    });
    // A holo-pad: white for a planet that was already there, blue for one placed.
    b.disc(x, 0.04, z, 0.62, 0.08, 0.62, '#5d6a80', { metal: true });
    b.ring(x, 0.09, z, 0.62, 0.05, 0.62, fixed ? '#ffffff' : HOLO, {
      glow: 0.6,
    });
    b.disc(
      x,
      (0.1 + y - r) / 2,
      z,
      0.2,
      y - r - 0.1,
      0.2,
      fixed ? '#ffffff' : HOLO,
      {
        clear: 0.85,
        glow: 0.3,
        castShadow: false,
        taper: 0.6,
      },
    );
    globe(b, x, y, z, 2 * r, 2 * r, 2 * r, color, {
      id: `${slot}-planet`,
      ...(surface ? { surface } : {}),
    });
    if (id === 'saturn')
      b.ring(x, y, z, 1.1, 0.05, 1.1, '#fff3cf', {
        id: `${slot}-rings`,
        turn: [0, -10, 12],
      });
    label(
      b,
      [x, i % 2 ? 0.32 : 1.0, z + 0.9],
      `${i + 1} ${planetName(id)}`,
      letters,
    );
  });
  label(b, [0.3, 3.3, -2.9], 'Sizes and gaps are not to scale', letters * 1.25);
  b.solids.push(
    ...place(nova(outcome === 'solved'), [4.2, 2.5, -1.6], 0.9, -35),
  );
  return {
    solids: b.solids,
    focus: [0.2, 1.3, 0],
    distance,
    ...stationLook,
    sun: [4, 3, 2],
    lamps: [
      {
        at: [sun[0] + 1.5, sun[1], sun[2] + 0.6],
        color: '#ffd98a',
        power: 2,
        reach: 6,
      },
      { at: [1, 3.5, 1], color: '#e6efff', power: 0.8, reach: 6 },
    ],
  };
}

export function model(props: ModelProps): Model3D {
  switch (props.level.mode) {
    case 'spin':
    case 'moon':
    case 'night':
      return sky(props);
    case 'shadow':
      return town(props);
    case 'model':
      return balls(props);
    case 'gears':
      return gears(props);
    default:
      return planets(props);
  }
}
