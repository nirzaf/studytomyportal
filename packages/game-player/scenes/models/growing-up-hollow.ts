import {
  ADULT_LABELS,
  BABY_LABELS,
  CARER_SHORT,
  CHANGE_SHORT,
  FOOD_SHORT,
  SHELTER_SHORT,
  STAGE_SHORT,
} from '@studytomy/game-engine/growing-up-hollow';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { textWidth, type ModelProps } from '../../scene-kit';

/*
 * The Growing-Up Hollow in 3D: a great hollow oak in a spring meadow, with
 * nests on its branches, a rabbit burrow between its roots and a height
 * chart painted on its trunk. Uma the owl watches from the hollow in her
 * green scarf and acorn cap.
 *
 * Animals keep the features that link a baby to its parent (the calf has the
 * cow's brown and white coat, the duckling the duck's wide bill and webbed
 * feet). Babies are always smaller than their own adults, but the animals
 * are not to scale with each other: the birds are drawn larger so they show.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const INK = '#172b3a';
const BARK = '#8a5a33';
const BARK_DARK = '#6f4627';
const HOLLOW = '#4a3220';
const GRASS = '#8fce6e';
const LEAF = '#4f9a54';
const LEAF_DARK = '#3f8248';
const STRAW = '#d9b36a';
const NEST = '#b08954';
const NEST_DARK = '#7b5b36';
const SKIN = '#f3c6a5';
const HAIR = '#5b3a22';
const CREAM = '#f3ddc2';
const WOOL = '#fbf8f1';
const YELLOW = '#f7d154';
const ORANGE = '#f28c28';
const SIGN_BOARD = '#fff8ec';
const NAVY = '#01304c';
/** Signs turn a little toward the camera's usual view. */
const FACE = 0;
/** The whole diorama turns to face the camera's usual angle. */
const SQUARE = 25;

/** Builds a group of solids on its own bench, about its own origin. */
function group(draw: (b: Bench) => void): Solid[] {
  const b = bench();
  draw(b);
  return b.solids;
}

/** Gives every solid in a group a stable name, so it glides or pops cleanly. */
const tag = (solids: readonly Solid[], prefix: string): Solid[] =>
  solids.map((solid, i) => ({ ...solid, id: `${prefix}-${i}` }));

/**
 * A framed board whose words print at the given letter height. The board
 * grows to fit its longest line unless a width is given, when long names
 * wrap onto more lines.
 */
function sign(
  b: Bench,
  [x, y, z]: V3,
  text: string,
  letters: number,
  {
    width,
    lines: rows,
    board = SIGN_BOARD,
    frame = BARK,
    ink,
    tilt = 0,
    yaw = FACE,
    id,
  }: {
    width?: number;
    lines?: number;
    board?: string;
    frame?: string;
    ink?: string;
    tilt?: number;
    yaw?: number;
    id?: string;
  } = {},
) {
  const parts = text.split('\n');
  const w =
    width ??
    Math.max(...parts.map((line) => textWidth(line, letters))) * 1.14 +
      letters * 1.2;
  const h = (rows ?? parts.length) * letters * 1.32 + letters * 0.8;
  const a = (yaw * Math.PI) / 180;
  const turn = [yaw, tilt] as const;
  const back = 0.035;
  const t = (tilt * Math.PI) / 180;
  b.box(
    x - Math.sin(a) * back * Math.cos(t),
    y + Math.sin(t) * back,
    z - Math.cos(a) * back * Math.cos(t),
    w + 0.1,
    h + 0.1,
    0.06,
    frame,
    { turn, id: id && `${id}-frame` },
  );
  b.box(x, y, z, w, h, 0.05, board, {
    turn,
    print: { text, letters, ink },
    rough: 0.85,
    id,
  });
  return [w, h] as const;
}

/* ---------- The setting ---------- */

/** Meadow, hills and firs, so the sky behind the oak is never empty. */
function meadow(b: Bench, wide = 11, deep = 7) {
  b.box(0, -0.12, 0, wide, 0.24, deep, '#7a5a3a', { rough: 0.95 });
  b.box(0, -0.02, 0, wide + 0.02, 0.06, deep + 0.02, GRASS, { rough: 0.9 });
  b.ball(-4.6, -0.4, -5.6, 7, 2.6, 2.6, '#a6d38a', { castShadow: false });
  b.ball(1.2, -0.5, -6.4, 8, 3.2, 2.6, '#95c97a', { castShadow: false });
  b.ball(5.6, -0.4, -5.4, 6, 2.2, 2.4, '#b2da98', { castShadow: false });
  for (const [x, z, s] of [
    [-4.6, -3.9, 1.1],
    [-3.5, -4.5, 0.8],
    [3.6, -4.2, 1.0],
    [4.7, -3.6, 0.8],
  ] as const) {
    b.disc(x, 0.15 * s, z, 0.14 * s, 0.3 * s, 0.14 * s, '#6b4a2e');
    b.cone(x, 0.85 * s, z, 0.9 * s, 1.3 * s, 0.9 * s, '#3f7f55', {
      castShadow: false,
    });
  }
  for (const [x, z, c] of [
    [-3.3, 2.4, '#ffffff'],
    [3.6, 2.1, '#f7d154'],
  ] as const)
    b.ball(x, 0.08, z, 0.14, 0.1, 0.14, c, { motion: 'sway' });
}

/** A twig nest with straw inside, and eggs or nothing. */
function nest(b: Bench, x: number, y: number, z: number, s = 1, eggs = 0) {
  b.ring(x, y, z, 0.62 * s, 0.16 * s, 0.62 * s, '#9c7448', { rough: 0.95 });
  b.disc(x, y - 0.03 * s, z, 0.46 * s, 0.08 * s, 0.46 * s, STRAW, {
    rough: 0.95,
  });
  for (let i = 0; i < eggs; i++)
    b.ball(
      x + (i - (eggs - 1) / 2) * 0.13 * s,
      y + 0.05 * s,
      z,
      0.11 * s,
      0.14 * s,
      0.11 * s,
      '#bfe3ef',
    );
}

/**
 * The great hollow oak: trunk, the dark hollow where Uma sits, branches with
 * nests, a crown of leaves and roots around a burrow.
 */
function oak(
  b: Bench,
  [x, z]: readonly [number, number],
  { hollow = true, burrow = true, nests = true } = {},
) {
  const r = 0.85;
  b.disc(x, 1.7, z, r * 2, 3.4, r * 2, BARK, { taper: 0.78, rough: 0.95 });
  for (const [dx, h] of [
    [-0.55, 2.2],
    [0.6, 2.5],
  ] as const)
    b.box(
      x + dx,
      h / 2,
      z + Math.sqrt(r * r - dx * dx) - 0.02,
      0.06,
      h,
      0.05,
      BARK_DARK,
      {
        rough: 0.95,
      },
    );
  if (hollow) {
    b.ball(x, 2.35, z + 0.58, 0.84, 1.04, 0.3, HOLLOW, { rough: 1 });
    b.ring(x, 2.35, z + 0.62, 0.9, 0.1, 1.1, '#a06c3f', {
      turn: [0, 90],
      rough: 0.95,
    });
  }
  // Roots spread out over the grass.
  for (const [ang, len] of [
    [-150, 0.9],
    [-30, 0.9],
    [150, 0.7],
    [40, 0.8],
  ] as const) {
    const a = (ang * Math.PI) / 180;
    b.pill(
      x + Math.cos(a) * (r + 0.1),
      0.12,
      z - Math.sin(a) * (r + 0.1),
      0.28,
      len,
      0.22,
      BARK,
      { turn: [ang, 0, 78] },
    );
  }
  // Branches, reaching out and up to the crown.
  for (const side of [-1, 1]) {
    b.pill(x + side * 1.35, 2.85, z, 0.34, 2.0, 0.3, BARK, {
      turn: [0, 0, side * -62],
    });
    b.pill(x + side * 0.55, 3.45, z - 0.1, 0.3, 1.1, 0.28, BARK, {
      turn: [0, 0, side * -20],
    });
  }
  // The crown: leafy clouds that sway a little in the breeze.
  for (const [dx, dy, dz, w, c] of [
    [-2.3, 3.3, 0.1, 1.5, LEAF],
    [-1.3, 3.8, -0.2, 1.8, LEAF_DARK],
    [0, 4.1, -0.3, 2.1, LEAF],
    [1.3, 3.8, -0.2, 1.8, LEAF_DARK],
    [2.3, 3.3, 0.1, 1.5, LEAF],
    [0.2, 3.55, 0.35, 1.2, '#5da85c'],
  ] as const)
    b.ball(x + dx, dy, z + dz, w, w * 0.62, w * 0.75, c, {
      rough: 0.9,
      motion: 'sway',
    });
  if (nests) {
    nest(b, x - 1.75, 2.95, z + 0.22, 0.9, 3);
    nest(b, x + 1.9, 2.85, z + 0.22, 0.8);
    b.ball(x + 1.9, 2.98, z + 0.24, 0.2, 0.2, 0.18, '#8a6a4a');
    b.ball(x + 1.9, 2.95, z + 0.33, 0.12, 0.1, 0.06, '#e0653a');
  }
  if (burrow) {
    b.ball(x + 1.45, 0, z + 0.5, 1.1, 0.7, 0.9, '#8a6a4a', { rough: 1 });
    b.ball(x + 1.45, 0.14, z + 0.9, 0.44, 0.36, 0.16, HOLLOW, { rough: 1 });
  }
}

/** Uma: a round brown owl with a green scarf and an acorn cap. */
function uma(): Solid[] {
  return group((b) => {
    b.ball(0, 0.42, 0, 0.62, 0.78, 0.56, BARK, { rough: 0.85 });
    b.ball(0, 0.38, 0.1, 0.42, 0.56, 0.44, CREAM, { rough: 0.9 });
    b.ball(0, 0.9, 0, 0.64, 0.52, 0.54, BARK, { rough: 0.85 });
    b.ball(0, 0.88, 0.1, 0.5, 0.38, 0.4, '#d9b98c', { rough: 0.9 });
    for (const side of [-1, 1]) {
      b.ball(side * 0.13, 0.93, 0.24, 0.22, 0.24, 0.12, '#ffffff');
      b.ball(side * 0.13, 0.93, 0.29, 0.1, 0.11, 0.05, INK, { rough: 0.2 });
      b.ball(side * 0.13 + 0.025, 0.96, 0.315, 0.035, 0.035, 0.02, '#ffffff', {
        glow: 0.2,
      });
      b.cone(side * 0.23, 1.16, 0, 0.13, 0.2, 0.1, BARK, {
        turn: [0, 0, side * -22],
      });
      b.ball(side * 0.31, 0.45, 0, 0.14, 0.56, 0.4, '#6b4a2b', {
        turn: [0, 0, side * 9],
        rough: 0.85,
      });
      b.ball(side * 0.12, 0.03, 0.15, 0.14, 0.06, 0.16, '#f2b01e');
    }
    b.cone(0, 0.83, 0.3, 0.09, 0.13, 0.09, '#f2b01e', { turn: [0, 118] });
    // Green knitted scarf with a hanging end.
    b.ring(0, 0.67, 0.01, 0.62, 0.1, 0.56, '#5da85f', { rough: 0.95 });
    b.pill(0.13, 0.55, 0.25, 0.09, 0.22, 0.05, '#4f9450', {
      turn: [0, 0, -12],
    });
    // Acorn cap, tipped at a jaunty angle.
    b.ball(0.04, 1.14, 0, 0.34, 0.16, 0.32, '#8a6a3a', {
      turn: [0, 0, -10],
      rough: 1,
    });
    b.disc(0.06, 1.24, 0, 0.04, 0.08, 0.04, '#5b3a1e', { turn: [0, 0, -10] });
  });
}

/** A glowing star that marks a solved picture. */
function star(b: Bench, x: number, y: number, z: number, s = 0.3) {
  const points: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.2 : 0.5;
    points.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  b.plate(x, y, z, s, s, 0.05, '#ffd23f', {
    outline: points,
    glow: 0.5,
    motion: 'bob',
    turn: [FACE, 0],
    castShadow: false,
  });
}

/** A sign hung from a branch on two ropes. */
function hanging(b: Bench, [x, y, z]: V3, text: string, letters: number) {
  const [w, h] = sign(b, [x, y, z], text, letters, { board: '#fff3d6' });
  for (const side of [-1, 1]) {
    const a = (FACE * Math.PI) / 180;
    const dx = side * w * 0.38 * Math.cos(a);
    const dz = -(side * w * 0.38) * Math.sin(a);
    b.box(x + dx, y + h / 2 + 0.3, z + dz, 0.025, 0.6, 0.025, '#7b5b36');
  }
}

/* ---------- Animals: each faces +x with its feet at y = 0 ---------- */

/** Four legs under a body, with darker hooves or paws. */
function legs(
  b: Bench,
  long: number,
  wide: number,
  leg: number,
  w: number,
  color: string,
  foot?: string,
) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = sx * long * 0.32;
      const z = sz * wide * 0.26;
      b.pill(x, leg / 2 + 0.02, z, w, leg + 0.02, w, color);
      if (foot) b.disc(x, 0.03, z, w * 1.15, 0.06, w * 1.15, foot);
    }
}

const eyesAt = (b: Bench, x: number, y: number, z: number, s: number) => {
  for (const side of [-1, 1])
    b.ball(x, y, side * z, s, s * 1.1, s * 0.8, INK, { rough: 0.2 });
};

/** A cow, or her calf: brown with white patches, as in the flat picture. */
function cow(baby: boolean): Solid[] {
  return group((b) => {
    const FUR = '#c98d5e';
    const leg = baby ? 0.36 : 0.42;
    const top = leg + (baby ? 0.34 : 0.44);
    legs(b, baby ? 0.62 : 1.0, 0.44, leg, baby ? 0.09 : 0.11, FUR, '#4a2c18');
    const by = leg + (top - leg) / 2;
    b.ball(
      0,
      by,
      0,
      baby ? 0.66 : 1.02,
      top - leg + 0.08,
      baby ? 0.4 : 0.52,
      FUR,
    );
    b.ball(-0.12, by + 0.04, 0.12, 0.32, 0.26, 0.24, '#ffffff', { rough: 0.8 });
    b.ball(baby ? 0.14 : 0.22, by - 0.02, 0.08, 0.26, 0.22, 0.2, '#ffffff', {
      rough: 0.8,
    });
    if (!baby)
      b.ball(-0.18, leg + 0.02, 0, 0.2, 0.12, 0.18, '#f3c6b8', { rough: 0.5 });
    const hx = baby ? 0.42 : 0.58;
    const hy = top + (baby ? 0.06 : 0.02);
    const hs = baby ? 0.27 : 0.3;
    b.ball(hx, hy, 0, hs, hs * 0.92, hs * 0.82, FUR);
    b.ball(
      hx + hs * 0.5,
      hy - hs * 0.2,
      0,
      hs * 0.55,
      hs * 0.5,
      hs * 0.66,
      '#f3c6b8',
    );
    b.ball(
      hx - 0.02,
      hy + hs * 0.2,
      0,
      hs * 0.5,
      hs * 0.3,
      hs * 0.5,
      '#ffffff',
    );
    eyesAt(b, hx + hs * 0.18, hy + hs * 0.12, hs * 0.36, 0.045);
    for (const side of [-1, 1]) {
      b.pill(
        hx - hs * 0.2,
        hy + hs * 0.2,
        side * hs * 0.58,
        0.06,
        hs * 0.5,
        0.05,
        FUR,
        {
          turn: [0, side * 70, 0],
        },
      );
      if (!baby)
        b.cone(
          hx - 0.04,
          hy + hs * 0.55,
          side * hs * 0.3,
          0.05,
          0.13,
          0.05,
          '#f3ead2',
          {
            turn: [0, side * 25, 0],
          },
        );
    }
    b.pill(-(baby ? 0.34 : 0.52), by - 0.02, 0, 0.04, 0.42, 0.04, FUR, {
      turn: [0, 0, -12],
    });
  });
}

/** A horse, or its foal: long legs, a dark mane and tail. */
function horse(baby: boolean): Solid[] {
  return group((b) => {
    const FUR = '#9a6238';
    const MANE = '#4a2c18';
    const leg = baby ? 0.46 : 0.58;
    const long = baby ? 0.56 : 0.9;
    const bodyH = baby ? 0.24 : 0.38;
    legs(b, long, 0.4, leg, baby ? 0.07 : 0.09, FUR, MANE);
    const by = leg + bodyH / 2;
    b.ball(0, by, 0, long + 0.1, bodyH + 0.06, baby ? 0.3 : 0.44, FUR);
    const nx = long * 0.46;
    const neck = baby ? 0.34 : 0.48;
    b.pill(
      nx + 0.08,
      by + neck * 0.45,
      0,
      baby ? 0.13 : 0.18,
      neck,
      baby ? 0.12 : 0.16,
      FUR,
      {
        turn: [0, 0, -30],
      },
    );
    b.box(nx + 0.02, by + neck * 0.5, 0, 0.06, neck * 0.9, 0.05, MANE, {
      turn: [0, 0, -30],
    });
    // The head hangs forward and down from the top of the neck.
    const k = baby ? 0.78 : 1;
    const hx = nx + 0.08 + neck * 0.26;
    const hy = by + neck * 0.9;
    b.pill(hx + 0.12 * k, hy - 0.07 * k, 0, 0.16 * k, 0.4 * k, 0.15 * k, FUR, {
      turn: [0, 0, 55],
    });
    b.ball(
      hx + 0.26 * k,
      hy - 0.17 * k,
      0,
      0.12 * k,
      0.1 * k,
      0.13 * k,
      '#6b4026',
    );
    eyesAt(b, hx + 0.06 * k, hy + 0.01, 0.07 * k, 0.04 * k);
    b.cone(hx - 0.02, hy + 0.1 * k, 0, 0.06 * k, 0.13 * k, 0.08 * k, FUR);
    b.pill(-long * 0.56, by - 0.08, 0, 0.07, baby ? 0.26 : 0.46, 0.07, MANE, {
      turn: [0, 0, -14],
    });
  });
}

/** A sheep, or its lamb: woolly body, cream face and legs. */
function sheep(scale: number, grown: boolean): Solid[] {
  return place(
    group((b) => {
      const leg = grown ? 0.3 : 0.32;
      legs(b, 0.62, 0.38, leg, 0.08, CREAM, '#3a2a1e');
      const by = leg + 0.2;
      b.ball(0, by, 0, 0.78, 0.44, 0.5, WOOL, { rough: 0.95 });
      for (const [x, y, z, s] of [
        [-0.18, by + 0.14, 0.1, 0.32],
        [0.14, by + 0.16, -0.06, 0.32],
        [0.02, by + 0.08, 0.19, 0.28],
      ] as const)
        b.ball(x, y, z, s, s * 0.9, s, WOOL, { rough: 0.95 });
      b.ball(0.42, by + 0.18, 0, 0.24, 0.27, 0.2, CREAM);
      b.ball(0.38, by + 0.3, 0, 0.22, 0.12, 0.22, WOOL, { rough: 0.95 });
      eyesAt(b, 0.5, by + 0.22, 0.075, 0.035);
      for (const side of [-1, 1])
        b.pill(0.36, by + 0.22, side * 0.14, 0.05, 0.16, 0.06, CREAM, {
          turn: [0, side * 75, 0],
        });
    }),
    [0, 0, 0],
    scale,
  );
}

/** A hen: russet feathers, red comb and wattle, a tall tail. */
function hen(): Solid[] {
  return group((b) => {
    const FEATHER = '#c8743a';
    for (const side of [-1, 1]) {
      b.disc(0.02, 0.1, side * 0.07, 0.03, 0.2, 0.03, '#e0a526');
      b.box(0.06, 0.01, side * 0.07, 0.12, 0.02, 0.06, '#e0a526');
    }
    b.ball(0, 0.3, 0, 0.42, 0.3, 0.32, FEATHER);
    b.cone(-0.2, 0.42, 0, 0.18, 0.26, 0.14, '#8f4a24', { turn: [0, 0, 30] });
    for (const side of [-1, 1])
      b.ball(-0.02, 0.31, side * 0.15, 0.26, 0.16, 0.06, '#a85a2c');
    b.ball(0.16, 0.5, 0, 0.18, 0.2, 0.16, FEATHER);
    b.box(0.16, 0.63, 0, 0.12, 0.07, 0.03, '#d9342b');
    b.ball(0.25, 0.43, 0, 0.04, 0.07, 0.03, '#d9342b');
    b.cone(0.27, 0.5, 0, 0.06, 0.08, 0.06, '#f2b01e', { turn: [0, 0, -90] });
    eyesAt(b, 0.2, 0.53, 0.07, 0.03);
  });
}

/** A white farm duck: wide flat orange bill and webbed orange feet. */
function duck(): Solid[] {
  return group((b) => {
    for (const side of [-1, 1]) {
      b.disc(0, 0.08, side * 0.07, 0.03, 0.16, 0.03, ORANGE);
      b.cone(0.06, 0.02, side * 0.07, 0.14, 0.03, 0.12, ORANGE, {
        sides: 3,
        turn: [90, 0, 0],
      });
    }
    b.ball(0, 0.26, 0, 0.5, 0.26, 0.3, WOOL);
    b.cone(-0.24, 0.32, 0, 0.12, 0.14, 0.12, WOOL, { turn: [0, 0, 50] });
    for (const side of [-1, 1])
      b.ball(-0.04, 0.28, side * 0.14, 0.3, 0.14, 0.05, '#ece6da');
    b.pill(0.18, 0.4, 0, 0.1, 0.24, 0.1, WOOL);
    b.ball(0.2, 0.53, 0, 0.18, 0.16, 0.15, WOOL);
    b.ball(0.32, 0.5, 0, 0.16, 0.04, 0.1, ORANGE);
    eyesAt(b, 0.24, 0.56, 0.065, 0.03);
  });
}

/** A yellow chick, with a small pointed beak and thin toes. */
function chick(): Solid[] {
  return group((b) => {
    for (const side of [-1, 1]) {
      b.disc(0, 0.05, side * 0.05, 0.02, 0.1, 0.02, '#d9771b');
      b.box(0.03, 0.01, side * 0.05, 0.08, 0.015, 0.04, '#d9771b');
    }
    b.ball(0, 0.16, 0, 0.26, 0.2, 0.22, YELLOW, { rough: 0.95 });
    b.ball(0.09, 0.28, 0, 0.16, 0.16, 0.15, YELLOW, { rough: 0.95 });
    b.cone(0.19, 0.28, 0, 0.05, 0.06, 0.05, ORANGE, { turn: [0, 0, -90] });
    eyesAt(b, 0.13, 0.31, 0.055, 0.025);
    b.ball(-0.02, 0.17, 0.1, 0.14, 0.09, 0.04, '#e9bc3a');
  });
}

/** A yellow duckling: fluffy like a chick, but with a duck's wide flat bill and webbed feet. */
function duckling(): Solid[] {
  return group((b) => {
    for (const side of [-1, 1])
      b.cone(0.04, 0.015, side * 0.055, 0.11, 0.025, 0.1, ORANGE, {
        sides: 3,
        turn: [90, 0, 0],
      });
    b.ball(0, 0.15, 0, 0.3, 0.19, 0.22, YELLOW, { rough: 0.95 });
    b.ball(0.11, 0.27, 0, 0.16, 0.15, 0.15, YELLOW, { rough: 0.95 });
    b.ball(0.21, 0.25, 0, 0.12, 0.035, 0.08, ORANGE);
    eyesAt(b, 0.15, 0.3, 0.055, 0.025);
    b.cone(-0.15, 0.17, 0, 0.06, 0.08, 0.06, YELLOW, { turn: [0, 0, 50] });
  });
}

/** A cat, as the flat picture's kitten colour: pointed ears, tail up. */
function cat(): Solid[] {
  return group((b) => {
    const FUR = '#e8a04c';
    legs(b, 0.38, 0.2, 0.14, 0.06, FUR);
    b.ball(0, 0.22, 0, 0.44, 0.18, 0.2, FUR);
    b.ball(0.24, 0.32, 0, 0.18, 0.16, 0.16, FUR);
    for (const side of [-1, 1])
      b.cone(0.22, 0.42, side * 0.05, 0.06, 0.08, 0.05, FUR);
    b.ball(0.32, 0.3, 0, 0.06, 0.05, 0.08, '#fbeedd');
    eyesAt(b, 0.3, 0.34, 0.045, 0.025);
    b.pill(-0.26, 0.34, 0, 0.04, 0.3, 0.04, FUR, { turn: [0, 0, 20] });
  });
}

/** A dog: sandy coat, floppy darker ears and a wagging tail. */
function dog(): Solid[] {
  return group((b) => {
    const FUR = '#d8b384';
    legs(b, 0.56, 0.26, 0.24, 0.08, FUR);
    b.ball(0, 0.34, 0, 0.62, 0.24, 0.26, FUR);
    b.ball(0.34, 0.48, 0, 0.22, 0.2, 0.2, FUR);
    b.ball(0.46, 0.44, 0, 0.14, 0.1, 0.12, '#fbeedd');
    b.ball(0.53, 0.46, 0, 0.05, 0.04, 0.05, INK);
    eyesAt(b, 0.4, 0.52, 0.06, 0.03);
    for (const side of [-1, 1])
      b.ball(0.3, 0.48, side * 0.1, 0.07, 0.16, 0.05, '#a8743e');
    b.pill(-0.36, 0.46, 0, 0.05, 0.22, 0.05, FUR, { turn: [0, 0, 35] });
  });
}

/**
 * A person facing the camera. Heights are true to each other; a younger body
 * has a larger head for its height and shorter legs.
 */
function person(
  height: number,
  {
    heads,
    legShare,
    shirt,
    trousers,
    hair = HAIR,
    long = false,
  }: {
    heads: number;
    legShare: number;
    shirt: string;
    trousers: string;
    hair?: string;
    long?: boolean;
  },
): Solid[] {
  return group((b) => {
    const head = height / heads;
    const leg = height * legShare;
    const top = height - head;
    const w = Math.max(0.05, height * 0.085);
    for (const side of [-1, 1]) {
      b.pill(side * w * 0.7, leg / 2, 0, w, leg, w, trousers);
      b.ball(
        side * w * 0.7,
        0.025,
        w * 0.35,
        w * 1.2,
        0.05,
        w * 1.8,
        '#5b3a22',
      );
      b.pill(
        side * w * 2.2,
        (leg + top) / 2 + head * 0.05,
        0,
        w * 0.75,
        (top - leg) * 0.95,
        w * 0.75,
        shirt,
        {
          turn: [0, 0, side * 10],
        },
      );
    }
    b.pill(0, (leg + top) / 2, 0, w * 3.2, top - leg + w, w * 2.1, shirt);
    const hy = top + head * 0.48;
    b.ball(0, hy, 0, head * 0.92, head, head * 0.9, SKIN);
    b.ball(
      0,
      hy + head * 0.18,
      -head * 0.06,
      head,
      head * 0.72,
      head * 0.95,
      hair,
    );
    if (long)
      b.ball(
        0,
        hy - head * 0.2,
        -head * 0.22,
        head * 1.0,
        head * 0.9,
        head * 0.5,
        hair,
      );
    eyesAt2(b, hy, head);
  });
}

/** Two dark eyes and a smile on a round face facing the camera. */
function eyesAt2(b: Bench, hy: number, head: number) {
  for (const side of [-1, 1])
    b.ball(
      side * head * 0.18,
      hy,
      head * 0.43,
      head * 0.1,
      head * 0.12,
      head * 0.06,
      INK,
    );
  b.box(
    0,
    hy - head * 0.2,
    head * 0.43,
    head * 0.2,
    head * 0.035,
    0.01,
    '#a0453a',
  );
}

/** A baby sitting up in a blue sleepsuit, as in the flat picture. */
function babyHuman(s = 1): Solid[] {
  return place(
    group((b) => {
      const SUIT = '#7fc4e8';
      for (const side of [-1, 1]) {
        b.pill(side * 0.07, 0.05, 0.1, 0.08, 0.2, 0.08, SUIT, {
          turn: [0, 80, 0],
        });
        b.pill(side * 0.13, 0.17, 0.05, 0.06, 0.15, 0.06, SUIT, {
          turn: [0, -30, side * 20],
        });
      }
      b.ball(0, 0.15, 0, 0.26, 0.28, 0.22, SUIT);
      b.ball(0, 0.38, 0.01, 0.24, 0.24, 0.23, SKIN);
      b.ball(0.02, 0.5, 0.02, 0.05, 0.04, 0.05, HAIR);
      eyesAt2(b, 0.39, 0.24);
    }),
    [0, 0, 0],
    s,
  );
}

/** A rabbit, or a baby rabbit: long ears and a white tail. */
function rabbit(s: number, baby = false): Solid[] {
  return place(
    group((b) => {
      const FUR = '#a58a72';
      b.ball(0, 0.16, 0, 0.36, 0.3, 0.26, FUR, { rough: 0.95 });
      b.ball(0.18, 0.3, 0, 0.2, 0.19, 0.18, FUR, { rough: 0.95 });
      for (const side of [-1, 1]) {
        b.pill(
          0.15,
          baby ? 0.44 : 0.5,
          side * 0.04,
          0.05,
          baby ? 0.16 : 0.26,
          0.03,
          FUR,
          {
            turn: [0, 0, baby ? 30 : 10],
          },
        );
        b.ball(0.1, 0.03, side * 0.08, 0.14, 0.05, 0.07, FUR);
      }
      b.ball(-0.18, 0.2, 0, 0.1, 0.1, 0.1, '#ffffff');
      b.ball(0.27, 0.29, 0, 0.03, 0.03, 0.03, '#d98a8a');
      eyesAt(b, 0.22, 0.33, 0.06, 0.025);
    }),
    [0, 0, 0],
    s,
  );
}

/** A robin, or a fluffy robin chick with its beak open for food. */
function robin(s: number, baby = false): Solid[] {
  return place(
    group((b) => {
      const BROWN = baby ? '#9b8a78' : '#8a6a4a';
      b.ball(0, 0.18, 0, 0.3, 0.28, 0.26, BROWN, { rough: 0.95 });
      if (!baby) {
        b.ball(0.07, 0.18, 0, 0.2, 0.22, 0.22, '#e0653a');
        b.cone(-0.2, 0.2, 0, 0.1, 0.18, 0.08, BROWN, { turn: [0, 0, 60] });
        for (const side of [-1, 1])
          b.disc(0.02, 0.03, side * 0.05, 0.02, 0.08, 0.02, '#6b4a2e');
      }
      b.ball(0.1, 0.34, 0, 0.18, 0.17, 0.17, baby ? BROWN : '#e0653a');
      if (baby)
        b.cone(0.18, 0.4, 0, 0.1, 0.1, 0.1, '#ffd23f', { turn: [0, 0, 20] });
      else b.cone(0.21, 0.35, 0, 0.04, 0.08, 0.04, INK, { turn: [0, 0, -90] });
      eyesAt(b, 0.15, 0.37, 0.06, 0.025);
    }),
    [0, 0, 0],
    s,
  );
}

/** A baby of the given kind, in the size the match picture uses. */
function baby(kind: string): Solid[] {
  if (kind === 'calf') return cow(true);
  if (kind === 'foal') return horse(true);
  if (kind === 'lamb') return sheep(0.72, false);
  if (kind === 'chick') return place(chick(), [0, 0, 0], 1.2);
  if (kind === 'duckling') return place(duckling(), [0, 0, 0], 1.2);
  if (kind === 'baby') return babyHuman(0.9);
  if (kind === 'kitten') return place(cat(), [0, 0, 0], 0.6);
  if (kind === 'puppy') return place(dog(), [0, 0, 0], 0.6);
  return cow(true);
}

const GROWN_UP = {
  heads: 7.5,
  legShare: 0.47,
  shirt: '#2f6f9f',
  trousers: '#33475a',
};

/** An adult of the given kind; babies stay smaller than their own parents. */
function adult(kind: string): Solid[] {
  if (kind === 'cow') return cow(false);
  if (kind === 'horse') return place(horse(false), [0, 0, 0], 0.9);
  if (kind === 'sheep') return sheep(1.05, true);
  if (kind === 'hen') return place(hen(), [0, 0, 0], 1.25);
  if (kind === 'duck') return place(duck(), [0, 0, 0], 1.25);
  if (kind === 'human') return place(person(1.15, GROWN_UP), [0, 0, 0], 1, 25);
  if (kind === 'cat') return cat();
  return dog();
}

/* ---------- Match: babies with the adults chosen for them ---------- */

const STATIONS = [-2.25, 0, 2.25];

/**
 * Turns the whole diorama to face the camera's usual angle, so the three
 * stations and their labels stand square to the learner and read alike.
 */
function finish(model: Model3D): Model3D {
  const [focus] = place(
    [
      {
        shape: 'box',
        at: model.focus ?? [0, 0, 0],
        size: [0, 0, 0],
        color: '',
      },
    ],
    [0, 0, 0],
    1,
    SQUARE,
  );
  return {
    ...model,
    solids: place(model.solids, [0, 0, 0], 1, SQUARE),
    focus: focus.at,
  };
}

function match({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const babies = String(level.goal.babies ?? '').split(',');
  meadow(b);
  oak(b, [0, -2.2]);
  b.solids.push(...place(uma(), [0, 1.83, -1.5], 0.78));
  ['a', 'b', 'c'].forEach((key, i) => {
    const x = STATIONS[i];
    const z = 0.3;
    const kind = babies[i] ?? 'calf';
    const chosen = String(setup[key] ?? '');
    // A straw bed for each family.
    b.disc(x, 0.03, z, 2.0, 0.06, 1.3, NEST, { rough: 0.95 });
    b.ring(x, 0.05, z, 2.05, 0.1, 1.35, NEST_DARK, { rough: 0.95 });
    b.solids.push(
      ...tag(
        place(baby(kind), [x - 0.55, 0.06, z + 0.25], 1.3, -30),
        `baby${i}-${kind}`,
      ),
    );
    b.solids.push(
      ...tag(
        place(adult(chosen), [x + 0.4, 0.06, z - 0.2], 1.25, -30),
        `adult${i}-${chosen}`,
      ),
    );
    // The baby’s name on a stake behind the family.
    b.disc(x - 0.6, 0.85, z - 0.55, 0.06, 1.7, 0.06, BARK_DARK);
    sign(b, [x - 0.6, 1.8, z - 0.51], BABY_LABELS[kind] ?? 'Baby', 0.26, {
      id: `babyname${i}`,
    });
    // The chosen adult's name on a plaque at the front, as in the flat picture.
    sign(b, [x, 0.2, z + 1.05], ADULT_LABELS[chosen] ?? 'Adult', 0.25, {
      width: 1.85,
      lines: 2,
      board: NAVY,
      frame: NEST_DARK,
      ink: '#ffffff',
      tilt: -58,
      id: `adultname${i}`,
    });
    if (outcome === 'solved') star(b, x + 0.95, 0.72, z + 0.8, 0.3);
  });
  return finish({
    solids: b.solids,
    focus: [0, 1.0, 0.1],
    distance: 6.6,
    sky: '#a9dcf5',
    horizon: '#eaf5dc',
    lighting: 'day',
    shadowSpan: 4.5,
  });
}

/* ---------- Needs: the care kit ---------- */

/** Who the care kit is for, from the level's story. */
const WHO: Readonly<Record<string, string>> = {
  'gu-rabbit-kit': 'rabbit',
  'gu-growing-lamb': 'lamb',
  'gu-toddler-kit': 'toddler',
  'gu-needs-review': 'robin',
};

const TODDLER = {
  heads: 4.2,
  legShare: 0.36,
  shirt: '#f2b01e',
  trousers: '#5a7fa8',
};

function youngOf(who: string): Solid[] {
  if (who === 'rabbit') return rabbit(0.75, true);
  if (who === 'robin') return robin(0.9, true);
  if (who === 'toddler') return person(0.55, TODDLER);
  return sheep(0.72, false);
}

function parentOf(who: string): Solid[] {
  if (who === 'rabbit') return rabbit(1.4);
  if (who === 'robin') return robin(1.5);
  if (who === 'toddler')
    return person(1.15, { ...GROWN_UP, long: true, shirt: '#3d8a5a' });
  return sheep(1.05, true);
}

/** How many babies share the home. */
const BROOD: Readonly<Record<string, number>> = { rabbit: 3, robin: 3 };

function food(b: Bench, kind: string, x: number, z: number) {
  if (kind === 'milk') {
    b.disc(x, 0.22, z, 0.2, 0.4, 0.2, '#ffffff', { clear: 0.15, rough: 0.2 });
    b.disc(x, 0.14, z, 0.18, 0.24, 0.18, '#fffaf0');
    b.ring(x, 0.43, z, 0.22, 0.05, 0.22, '#7fc4e8');
    b.cone(x, 0.53, z, 0.12, 0.16, 0.12, '#e8b48a');
    b.disc(x + 0.35, 0.09, z + 0.05, 0.36, 0.14, 0.36, '#7fc4e8', {
      taper: 1.3,
    });
    b.disc(x + 0.35, 0.155, z + 0.05, 0.3, 0.02, 0.3, '#fffaf0');
  } else if (kind === 'brought') {
    b.plate(x, 0.04, z, 0.6, 0.36, 0.03, '#5da85c', {
      outline: [
        [-0.5, 0],
        [-0.2, 0.42],
        [0.3, 0.38],
        [0.5, 0],
        [0.3, -0.38],
        [-0.2, -0.42],
      ],
      turn: [0, -90, 0],
    });
    for (let i = 0; i < 5; i++)
      b.ball(
        x - 0.16 + i * 0.08,
        0.1 + (i % 2) * 0.03,
        z,
        0.09,
        0.09,
        0.09,
        i === 4 ? '#5f9a45' : '#8cc63f',
      );
    b.ball(x + 0.2, 0.08, z + 0.12, 0.1, 0.06, 0.08, '#3a2a1e', {
      metal: true,
    });
  } else if (kind === 'grass') {
    b.box(x, 0.18, z, 0.6, 0.36, 0.4, '#e2c15a', {
      print: { grid: [1, 3], ink: '#c9a23c' },
      rough: 1,
    });
    b.box(x, 0.18, z, 0.62, 0.05, 0.42, '#a8743e');
    for (const [dx, dz] of [
      [0.42, 0.1],
      [0.5, -0.12],
      [-0.42, 0.14],
    ] as const)
      b.cone(x + dx, 0.13, z + dz, 0.16, 0.26, 0.16, '#5f9a45', {
        motion: 'sway',
      });
  } else if (kind === 'family') {
    b.disc(x, 0.03, z, 0.56, 0.04, 0.56, '#ffffff', { rough: 0.3 });
    b.ring(x, 0.05, z, 0.56, 0.03, 0.56, '#7fc4e8');
    for (const [dx, dz, c] of [
      [-0.1, 0.05, '#f28c28'],
      [-0.05, -0.08, '#f28c28'],
      [0.1, 0.06, '#e2c15a'],
      [0.06, -0.1, '#e2c15a'],
    ] as const)
      b.box(x + dx, 0.08, z + dz, 0.08, 0.05, 0.06, c);
    for (const [dx, dz] of [
      [0, 0.15],
      [0.05, 0.17],
      [-0.04, 0.16],
    ] as const)
      b.ball(x + dx, 0.08, z + dz, 0.05, 0.05, 0.05, '#5da85c');
    b.box(x + 0.38, 0.03, z + 0.05, 0.05, 0.02, 0.36, '#b9c2cc', {
      metal: true,
    });
  } else if (kind === 'sweets') {
    for (const [dx, dz, c] of [
      [-0.15, 0.05, '#e2574c'],
      [0.02, 0.12, '#a05ec8'],
      [0.12, -0.05, '#f29bb5'],
      [-0.02, -0.1, '#3a9ad9'],
    ] as const) {
      b.ball(x + dx, 0.06, z + dz, 0.12, 0.1, 0.1, c, { rough: 0.2 });
      b.cone(x + dx + 0.09, 0.06, z + dz, 0.06, 0.07, 0.06, c, {
        turn: [0, 0, 90],
      });
    }
    b.disc(x + 0.3, 0.2, z, 0.025, 0.4, 0.025, '#ffffff');
    b.disc(x + 0.3, 0.44, z, 0.24, 0.05, 0.24, '#e2574c', {
      turn: [0, 90, 0],
      rough: 0.2,
    });
  } else {
    // An empty bowl.
    b.disc(x, 0.08, z, 0.42, 0.16, 0.42, '#c9a27a', { taper: 1.35 });
    b.disc(x, 0.155, z, 0.36, 0.02, 0.36, '#6f5238');
  }
}

/** The shelter the baby is in, built around the middle of the vignette. */
function shelter(b: Bench, kind: string, who: string, x: number, z: number) {
  if (kind === 'warm') {
    if (who === 'rabbit') {
      b.ball(x, 0, z - 0.25, 1.4, 1.0, 1.0, '#8a6a4a', { rough: 1 });
      b.ball(x, 0.42, z - 0.3, 1.2, 0.3, 0.8, GRASS, { rough: 0.95 });
      b.ball(x, 0.18, z + 0.1, 0.8, 0.5, 0.36, HOLLOW, { rough: 1 });
      b.disc(x, 0.03, z + 0.2, 1.0, 0.05, 0.6, STRAW, { rough: 1 });
    } else if (who === 'robin') {
      b.disc(x, 0.2, z, 0.9, 0.4, 0.9, BARK, { rough: 0.95 });
      b.disc(x, 0.405, z, 0.82, 0.02, 0.82, '#c9a27a');
      nest(b, x, 0.5, z, 1.3);
    } else {
      // A small wooden shed with a straw floor; a lit window for the toddler.
      const home = who === 'toddler';
      b.box(x, 0.02, z + 0.3, 1.3, 0.04, 1.5, STRAW, { rough: 1 });
      b.box(x, 0.32, z - 0.43, 1.3, 0.64, 0.06, home ? '#f3e3c8' : '#c58b52');
      for (const side of [-1, 1])
        b.box(
          x + side * 0.63,
          0.32,
          z,
          0.06,
          0.64,
          0.9,
          home ? '#f3e3c8' : '#c58b52',
        );
      b.cone(x, 0.8, z, 1.8, 0.34, 1.25, home ? '#c0503f' : '#8a5a33', {
        sides: 4,
        turn: [45, 0],
      });
      b.box(x, 0.42, z - 0.39, 0.3, 0.22, 0.02, '#ffd27a', {
        glow: home ? 0.6 : 0.3,
      });
    }
  } else if (kind === 'cold') {
    for (const [dx, dy, s] of [
      [-0.28, 0.84, 0.42],
      [0.02, 0.9, 0.52],
      [0.3, 0.84, 0.4],
    ] as const)
      b.ball(x + dx, dy, z + 0.1, s, s * 0.55, s * 0.7, '#8d99ae', {
        castShadow: false,
      });
    for (let i = 0; i < 6; i++)
      b.pill(
        x - 0.4 + i * 0.16,
        0.3 + (i % 3) * 0.14,
        z + (i % 2 ? 0.15 : -0.1),
        0.03,
        0.12,
        0.03,
        '#6fb8e0',
        { castShadow: false },
      );
    b.disc(x + 0.1, 0.015, z + 0.1, 1.2, 0.02, 0.8, '#7fb8d8', {
      clear: 0.2,
      rough: 0.1,
      motion: 'pulse',
    });
  } else if (kind === 'road') {
    b.box(x, 0.02, z - 0.55, 2.2, 0.04, 0.6, '#5c6470');
    for (const dx of [-0.75, 0, 0.75])
      b.box(x + dx, 0.045, z - 0.55, 0.36, 0.01, 0.06, '#ffffff');
    b.box(x + 0.55, 0.22, z - 0.55, 0.7, 0.22, 0.36, '#e2574c', { rough: 0.3 });
    b.box(x + 0.5, 0.4, z - 0.55, 0.38, 0.16, 0.32, '#cfe8f5', { rough: 0.15 });
    for (const dx of [-0.22, 0.22])
      for (const dz of [-0.17, 0.17])
        b.disc(x + 0.55 + dx, 0.1, z - 0.55 + dz, 0.16, 0.06, 0.16, INK, {
          turn: [0, 90, 0],
        });
  } else {
    // Nowhere: a bare patch of earth and stones.
    b.disc(x, 0.015, z, 1.3, 0.02, 0.9, '#a07e5a', { rough: 1 });
    for (const [dx, dz, s] of [
      [-0.4, -0.2, 0.14],
      [0.45, 0.1, 0.11],
      [0.2, -0.3, 0.09],
    ] as const)
      b.ball(x + dx, s * 0.3, z + dz, s * 1.4, s, s * 1.2, '#8c8a80');
  }
}

/** Where the baby sits: in its home, or on the shed's doorstep where the roof cannot hide it. */
function babySpot(kind: string, who: string): V3 {
  if (kind !== 'warm') return [0, 0.02, 0.2];
  if (who === 'robin') return [0, 0.5, 0];
  if (who === 'rabbit') return [0, 0.06, 0.25];
  return [0, 0.04, 0.62];
}

function needs({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const who = WHO[level.id] ?? 'lamb';
  const foodKind = String(setup.food ?? 'none');
  const home = String(setup.shelter ?? 'nowhere');
  const carer = String(setup.carer ?? 'nobody');
  meadow(b);
  oak(b, [0, -2.3], { burrow: false });
  b.solids.push(...place(uma(), [0, 1.83, -1.7], 0.78));
  hanging(b, [-2.25, 2.45, -1.55], 'Pack the care kit', 0.24);

  const cards = [
    ['Food', FOOD_SHORT[foodKind] ?? 'Food', '#fde8e8'],
    ['Shelter', SHELTER_SHORT[home] ?? 'Shelter', '#fff3d6'],
    ['Carer', CARER_SHORT[carer] ?? 'Carer', '#e2f2df'],
  ] as const;
  cards.forEach(([title, value, colour], i) => {
    const x = STATIONS[i];
    const z = -0.75;
    for (const side of [-1, 1])
      b.disc(x + side * 0.75, 0.5, z - 0.05, 0.06, 1.0, 0.06, BARK_DARK);
    sign(b, [x, 1.45, z], `${title}:\n${value}`, 0.26, {
      width: 1.9,
      lines: 3,
      board: colour,
      frame: NEST_DARK,
      id: `card${i}`,
    });
  });

  // The vignette in front of the cards: food, the baby's home, and its carer.
  const v = bench();
  v.solids.push(
    ...place(
      group((g) => food(g, foodKind, 0, 0)),
      [-1.75, 0, 0.05],
      1.45,
    ),
  );
  v.solids.push(
    ...tag(
      group((g) => shelter(g, home, who, 0, 0)),
      `home-${home}`,
    ),
  );
  const [sx, sy, sz] = babySpot(home, who);
  const brood = BROOD[who] ?? 1;
  const young = youngOf(who);
  for (let i = 0; i < brood; i++) {
    const dx = brood > 1 ? (i - (brood - 1) / 2) * 0.28 : 0;
    const spot: V3 = [sx + dx, sy, sz + (i % 2) * 0.08];
    v.solids.push(
      ...tag(place(young, spot, 1, who === 'toddler' ? 0 : -30), `young${i}`),
    );
  }
  if (carer === 'parent')
    v.solids.push(
      ...tag(
        place(
          parentOf(who),
          [1.7, 0.02, -0.05],
          1,
          who === 'toddler' ? -20 : 200,
        ),
        `carer-parent`,
      ),
    );
  else if (carer === 'friends')
    for (let i = 0; i < 2; i++)
      v.solids.push(
        ...tag(
          place(
            young,
            [1.45 + i * 0.45, 0.02, i * 0.1],
            1,
            who === 'toddler' ? 0 : 200,
          ),
          `carer-friend${i}`,
        ),
      );
  if (outcome === 'solved') {
    star(v, -0.95, 0.75, 0.2, 0.24);
    star(v, 0.95, 0.75, 0.2, 0.24);
  }
  b.solids.push(...place(v.solids, [0, 0, 0.75], 1.25));
  return finish({
    solids: b.solids,
    focus: [0, 0.95, 0],
    distance: 6.6,
    sky: '#a9dcf5',
    horizon: '#eaf5dc',
    lighting: 'day',
    shadowSpan: 4.5,
  });
}

/* ---------- Change: stage cards, in order ---------- */

/** Human stages drawn at true heights (about 0.62 of life size). */
const HUMAN_STAGE: Readonly<
  Record<
    string,
    { height: number; heads: number; legShare: number; shirt: string }
  >
> = {
  toddler: { height: 0.53, heads: 4.2, legShare: 0.36, shirt: '#f2b01e' },
  child: { height: 0.78, heads: 5.6, legShare: 0.42, shirt: '#e2574c' },
  teenager: { height: 1.0, heads: 6.8, legShare: 0.46, shirt: '#5da85f' },
  adult: { height: 1.07, heads: 7.5, legShare: 0.47, shirt: '#2f6f9f' },
};

/** A baby crawling on all fours. */
function crawler(): Solid[] {
  return group((b) => {
    const SUIT = '#7fc4e8';
    b.ball(0, 0.16, 0, 0.36, 0.2, 0.2, SUIT);
    for (const [x, tilt] of [
      [0.12, 0],
      [-0.12, 0],
    ] as const)
      for (const side of [-1, 1])
        b.pill(x, 0.07, side * 0.07, 0.06, 0.14, 0.06, x > 0 ? SKIN : SUIT, {
          turn: [0, 0, tilt],
        });
    b.ball(0.24, 0.26, 0, 0.2, 0.2, 0.19, SKIN);
    b.ball(0.22, 0.36, 0, 0.06, 0.04, 0.06, HAIR);
    for (const side of [-1, 1])
      b.ball(0.33, 0.27, side * 0.05, 0.025, 0.03, 0.02, INK);
  });
}

function stageFigure(stage: string, sheepKind: boolean): Solid[] {
  if (stage === 'egg')
    return group((b) => {
      b.disc(0, 0.03, 0, 0.5, 0.06, 0.5, STRAW, { rough: 1 });
      b.ball(0, 0.2, 0, 0.22, 0.3, 0.22, '#fff7e6');
    });
  const lambSize: Record<string, number> = {
    newborn: 0.62,
    growing: 0.8,
    young: 1.0,
  };
  if (lambSize[stage])
    return place(sheep(lambSize[stage], false), [0, 0, 0], 1, -30);
  if (stage === 'adult' && sheepKind)
    return place(sheep(1.25, true), [0, 0, 0], 1, -30);
  if (stage === 'baby') return place(crawler(), [0, 0, 0], 1.1, -30);
  const p = HUMAN_STAGE[stage] ?? HUMAN_STAGE.child;
  return place(
    person(p.height, {
      heads: p.heads,
      legShare: p.legShare,
      shirt: p.shirt,
      trousers: stage === 'toddler' ? '#5a7fa8' : '#33475a',
      long: stage === 'teenager',
    }),
    [0, 0, 0],
    1,
    15,
  );
}

function stages({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const sheepKind = level.goal.kind === 'sheep';
  const chosen = [setup.first, setup.second, setup.third].map(String);
  meadow(b);
  oak(b, [0, -2.2], { burrow: !sheepKind });
  b.solids.push(...place(uma(), [0, 1.83, -1.6], 0.78));
  hanging(b, [-2.25, 2.45, -1.45], 'Youngest to oldest', 0.24);
  chosen.forEach((stage, i) => {
    const x = STATIONS[i];
    const z = 0.0;
    // A sawn stump for each stage card, in the card colours of the flat picture.
    b.disc(x, 0.15, z, 1.1, 0.3, 1.1, BARK, { rough: 0.95 });
    b.disc(x, 0.305, z, 1.0, 0.02, 1.0, ['#fde8e8', '#fff3d6', '#e2f2df'][i]);
    b.solids.push(
      ...tag(
        place(stageFigure(stage, sheepKind), [x, 0.31, z], 1.6),
        `stage${i}-${stage}`,
      ),
    );
    const name =
      sheepKind && stage === 'adult'
        ? 'Adult sheep'
        : (STAGE_SHORT[stage] ?? 'Stage');
    sign(b, [x, 0.22, z + 1.0], name, 0.25, {
      width: 1.85,
      lines: 2,
      tilt: -58,
      yaw: 0,
      id: `stagename${i}`,
    });
    if (i < 2) {
      const ax = x + 1.12;
      b.box(ax - 0.1, 0.55, z + 0.3, 0.34, 0.09, 0.09, INK);
      b.cone(ax + 0.13, 0.55, z + 0.3, 0.2, 0.2, 0.2, INK, {
        turn: [0, 0, -90],
      });
    }
    if (outcome === 'solved') star(b, x + 0.6, 1.5, z + 0.2, 0.26);
  });
  return finish({
    solids: b.solids,
    focus: [0, 1.0, 0.1],
    distance: 6.6,
    sky: '#a9dcf5',
    horizon: '#eaf5dc',
    lighting: 'day',
    shadowSpan: 4.5,
  });
}

/* ---------- Change: the height chart on the trunk ---------- */

/** The chart's close-up: 100 cm sits here, and each centimetre is this tall. */
const CM100 = 0.95;
const PER_CM = 0.065;
const cmY = (cm: number) => CM100 + (cm - 100) * PER_CM;

function measure({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const before = Number(level.goal.before ?? 105);
  const now = Number(level.solution.height ?? 112);
  const height = Number(setup.height);
  meadow(b, 9, 6);
  // The trunk, big and close, with the chart painted on it.
  const tx = 0.55;
  const tz = -1.05;
  b.disc(tx, 1.9, tz, 1.9, 3.8, 1.9, BARK, { taper: 0.85, rough: 0.95 });
  for (const [dx, h] of [
    [-0.7, 2.6],
    [0.75, 3.0],
  ] as const)
    b.box(tx + dx, h / 2, tz + 0.58, 0.06, h, 0.05, BARK_DARK);
  for (const side of [-1, 1])
    b.pill(tx + side * 1.6, 3.5, tz, 0.36, 2.0, 0.32, BARK, {
      turn: [0, 0, side * -62],
    });
  for (const [dx, dy, w, c] of [
    [-2.2, 4.1, 1.8, LEAF],
    [0, 4.4, 2.4, LEAF_DARK],
    [2.2, 4.1, 1.8, LEAF],
  ] as const)
    b.ball(tx + dx, dy, tz - 0.1, w, w * 0.6, w * 0.7, c, { motion: 'sway' });
  nest(b, tx - 1.9, 3.35, tz + 0.2, 0.9, 2);

  // The chart board: 100 to 120 cm, with a break below 100.
  const cz = tz + 0.93;
  const chartX = tx + 0.15;
  const low = cmY(100) - 0.18;
  const high = cmY(120) + 0.1;
  b.box(chartX, (low + high) / 2, cz, 0.85, high - low, 0.05, '#ffffff', {
    rough: 0.8,
  });
  b.box(
    chartX,
    (low + high) / 2,
    cz - 0.03,
    0.95,
    high - low + 0.1,
    0.04,
    NEST_DARK,
  );
  // The break: a zigzag tells the learner the chart starts at 100 cm.
  for (let i = 0; i < 4; i++)
    b.box(
      chartX - 0.27 + i * 0.18,
      low + 0.07,
      cz + 0.03,
      0.13,
      0.025,
      0.01,
      INK,
      {
        turn: [0, 0, i % 2 ? -35 : 35],
      },
    );
  for (let cm = 100; cm <= 120; cm++) {
    const five = cm % 5 === 0;
    b.box(
      chartX - 0.425 + (five ? 0.13 : 0.07),
      cmY(cm),
      cz + 0.03,
      five ? 0.26 : 0.14,
      five ? 0.022 : 0.012,
      0.01,
      INK,
    );
  }
  for (let cm = 100; cm <= 120; cm += 5)
    b.box(chartX + 0.2, cmY(cm), cz + 0.031, 0.42, 0.26, 0.005, '#ffffff', {
      print: { text: `${cm}`, letters: 0.21 },
    });
  sign(b, [chartX + 0.1, high + 0.24, cz + 0.02], 'cm', 0.2, { yaw: 0 });
  // Last year's pencil mark, and this year's, drawn where Sam now reaches.
  for (const cm of [before, now])
    b.box(chartX - 0.42, cmY(cm), cz + 0.036, 0.82, 0.016, 0.01, '#8d99ae');
  sign(b, [chartX + 1.05, cmY(before), cz + 0.05], 'Last year', 0.2, {
    yaw: 0,
    board: '#fff3d6',
  });

  // Sam, standing tall against the trunk: the top of the head at the new mark.
  const samX = chartX - 0.8;
  const samZ = cz + 0.05;
  const tall = cmY(now);
  b.solids.push(
    ...place(
      person(tall, {
        heads: 6.2,
        legShare: 0.45,
        shirt: '#2f6f9f',
        trousers: '#33475a',
      }),
      [samX, 0.02, samZ],
    ),
  );

  // The headboard marker the learner slides: red, resting flat at the height set.
  // It lies across the tick side of the chart and points in from the left.
  const my = cmY(height);
  b.box(chartX - 0.285, my, cz + 0.07, 0.27, 0.05, 0.05, '#e2574c', {
    id: 'marker',
    rough: 0.4,
  });
  b.cone(chartX - 0.1, my, cz + 0.07, 0.14, 0.14, 0.07, '#e2574c', {
    id: 'marker-tip',
    turn: [0, 0, 90],
  });

  if (outcome === 'solved') {
    b.box(
      chartX + 0.55,
      (cmY(before) + cmY(now)) / 2,
      cz + 0.05,
      0.05,
      cmY(now) - cmY(before),
      0.03,
      '#3d8a5a',
      {
        glow: 0.2,
      },
    );
    sign(b, [chartX + 1.05, cmY(now) + 0.2, cz + 0.08], '+7 cm!', 0.22, {
      yaw: 0,
      board: '#e2f2df',
      frame: '#3d8a5a',
    });
  }

  // Uma's noticeboard: what the learner has set.
  const nx = -1.95;
  for (const side of [-1, 1])
    b.disc(nx + side * 0.7, 0.7, -0.3, 0.07, 1.4, 0.07, BARK_DARK);
  sign(b, [nx, 1.45, -0.25], `Now: ${height} cm`, 0.22, {
    width: 2.0,
    id: 'now',
  });
  sign(
    b,
    [nx, 0.78, -0.25],
    `${CHANGE_SHORT[String(setup.change)] ?? 'Changed'}\n${CHANGE_SHORT[String(setup.other)] ?? 'Other changes'}`,
    0.2,
    { width: 2.0, lines: 3, board: '#fff3d6', id: 'changes' },
  );
  b.solids.push(...place(uma(), [nx, 1.76, -0.35], 0.6, 10));
  return finish({
    solids: b.solids,
    focus: [-0.3, 1.5, -0.2],
    distance: 4.9,
    sky: '#a9dcf5',
    horizon: '#eaf5dc',
    lighting: 'day',
    shadowSpan: 3.5,
  });
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'match') return match(props);
  if (props.level.mode === 'needs') return needs(props);
  if (props.level.goal.kind === 'measure') return measure(props);
  return stages(props);
}
