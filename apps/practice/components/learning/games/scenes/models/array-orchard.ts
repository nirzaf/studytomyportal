import type { Model3D, Solid } from '@/lib/three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { flower, sign as plainSign, tree } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * The Array Orchard in 3D: a green hillside orchard with a mirror pond, where
 * Wren the robin, in a straw sun hat, counts apple trees in rows. Every tree,
 * row and apple the learner sets is drawn once, so a child can count what they
 * see and get the game's number.
 */

type Bench = ReturnType<typeof bench>;

const LEAF = '#4b9a4f';
const LEAF_DARK = '#2f6b34';
const TRUNK = '#7a4a16';
const APPLE = '#e2574c';
const APPLE_DEEP = '#d8403a';
const GRASS = '#a3d088';
const GRASS_LIGHT = '#c3e3a9';
const SOIL = '#9a6a3a';
const WATER = '#9fd4e8';
const WATER_EDGE = '#3d8fb5';
const ARROW = '#b54708';
const SKY = '#c9e9f8';
const HAZE = '#fdf7e3';
const FACE = 18;

/** The board size that gives every line room for its letters. */
function boardFor(text: string, letters: number): [number, number] {
  const lines = text.split('\n');
  const longest = Math.max(...lines.map((line) => line.length));
  return [
    longest * letters * 0.7 + letters * 1.1,
    lines.length * letters * 1.3 + letters * 0.7,
  ];
}

/**
 * A sign sized to its words, so the letters are never shrunk to fit. Signs
 * turn a little towards the camera, which looks from the front right.
 */
function label(
  b: Bench,
  at: Solid['at'],
  text: string,
  letters: number,
  options: { board?: string; frame?: string; glow?: number } = {},
) {
  plainSign(b, at, boardFor(text, letters), text, {
    letters,
    turn: [FACE, 0],
    ...options,
  });
}

/**
 * A label on a wooden post at (x, z), with its board's middle at the given
 * height, or just clear of the ground when that is too low.
 */
function postLabel(
  b: Bench,
  x: number,
  ground: number,
  z: number,
  height: number,
  text: string,
  letters: number,
  options: { board?: string; glow?: number } = {},
) {
  const middle = Math.max(height, boardFor(text, letters)[1] / 2 + 0.1);
  b.box(x, ground + middle / 2, z - 0.06, 0.08, middle, 0.08, '#8a5a2f');
  label(b, [x, ground + middle, z], text, letters, options);
}

/** Wren: a round robin with a red breast and a straw sun hat, facing +z. */
function wren(cheer: boolean): Solid[] {
  const b = bench();
  b.ball(0, 0.36, 0, 0.5, 0.46, 0.46, '#8a6a4a', { id: 'wren-body' });
  b.ball(0, 0.35, 0.13, 0.36, 0.36, 0.26, APPLE, { id: 'wren-breast' });
  b.ball(0, 0.68, 0.04, 0.36, 0.34, 0.34, '#a07a52', { id: 'wren-head' });
  b.ball(0, 0.63, 0.15, 0.24, 0.2, 0.1, APPLE, { id: 'wren-face' });
  for (const side of [-1, 1]) {
    b.ball(side * 0.085, 0.72, 0.17, 0.11, 0.12, 0.06, '#ffffff', {
      id: `wren-eye${side}`,
    });
    b.ball(side * 0.085, 0.72, 0.2, 0.055, 0.065, 0.03, '#172b3a', {
      id: `wren-pupil${side}`,
      rough: 0.2,
    });
    // The wings lift when the orchard is counted right.
    b.ball(
      side * (cheer ? 0.3 : 0.24),
      cheer ? 0.52 : 0.37,
      -0.02,
      0.13,
      0.34,
      0.34,
      '#6b4f33',
      { id: `wren-wing${side}`, turn: [0, 0, side * (cheer ? 55 : 10)] },
    );
    b.box(side * 0.08, 0.07, 0.04, 0.03, 0.14, 0.03, '#f2b01e', {
      id: `wren-leg${side}`,
    });
    b.box(side * 0.08, 0.01, 0.08, 0.07, 0.02, 0.1, '#f2b01e', {
      id: `wren-foot${side}`,
    });
  }
  b.cone(0, 0.66, 0.24, 0.09, 0.16, 0.09, '#f2b01e', {
    id: 'wren-beak',
    turn: [0, 96],
  });
  b.box(0, 0.32, -0.27, 0.2, 0.05, 0.3, '#6b4f33', {
    id: 'wren-tail',
    turn: [0, 28],
  });
  b.disc(0, 0.86, 0.03, 0.5, 0.03, 0.5, '#e8c872', {
    id: 'wren-brim',
    rough: 0.9,
  });
  b.ball(0, 0.9, 0.03, 0.26, 0.16, 0.26, '#f0d488', {
    id: 'wren-crown',
    rough: 0.9,
  });
  b.disc(0, 0.895, 0.03, 0.27, 0.04, 0.27, LEAF, { id: 'wren-band' });
  b.ball(0.13, 0.93, 0.1, 0.07, 0.07, 0.07, APPLE, { id: 'wren-hat-apple' });
  return b.solids;
}

/** Wren on a tree stump, with a gold star above when the answer is right. */
function wrenOnStump(
  b: Bench,
  x: number,
  z: number,
  yaw: number,
  outcome: ModelProps['outcome'],
  scale = 0.95,
) {
  b.disc(x, 0.18, z, 0.5, 0.36, 0.5, '#8a5a2f', { taper: 0.9 });
  b.disc(x, 0.365, z, 0.46, 0.02, 0.46, '#d9b27a');
  const cheer = outcome === 'solved';
  b.solids.push(...place(wren(cheer), [x, 0.37, z], scale, yaw));
  if (cheer)
    b.ball(x, 0.37 + scale * 1.22, z, 0.2, 0.2, 0.2, '#f2b01e', {
      id: 'wren-star',
      glow: 0.6,
      motion: 'bob',
      castShadow: false,
    });
}

/**
 * One apple tree of the learner's orchard. With many trees each is drawn more
 * simply, so even 10 rows of 10 stay within the scene's budget.
 */
function orchardTree(
  b: Bench,
  x: number,
  y: number,
  z: number,
  s: number,
  detail: 1 | 2 | 3,
  id: string,
) {
  if (detail === 1) {
    b.ball(x, y + 0.17 * s, z, 0.36 * s, 0.34 * s, 0.36 * s, LEAF, { id });
    return;
  }
  b.disc(x, y + 0.1 * s, z, 0.07 * s, 0.2 * s, 0.07 * s, TRUNK, {
    id: `${id}-trunk`,
    taper: 0.8,
  });
  b.ball(x, y + 0.36 * s, z, 0.38 * s, 0.34 * s, 0.38 * s, LEAF, { id });
  if (detail === 3)
    b.ball(
      x + 0.1 * s,
      y + 0.4 * s,
      z + 0.15 * s,
      0.09 * s,
      0.09 * s,
      0.09 * s,
      APPLE,
      {
        id: `${id}-apple`,
      },
    );
}

/** A big apple tree for the backdrop, with a few apples. */
function bigAppleTree(b: Bench, x: number, z: number, s: number) {
  tree(b, x, z, s, LEAF, LEAF_DARK);
  for (const [dx, dy, dz] of [
    [-0.42, 1.0, 0.3],
    [0.36, 1.25, 0.32],
    [0.05, 1.62, 0.3],
  ] as const)
    b.ball(x + dx * s, dy * s, z + dz * s, 0.14 * s, 0.14 * s, 0.14 * s, APPLE);
}

/** Rolling hills, far apple trees, a red barn and clouds behind the orchard. */
function backdrop(b: Bench, back: number, spread = 1) {
  b.ball(-4.4 * spread, -0.6, back - 2.2, 7, 2.8, 3, '#b2d59d', {
    castShadow: false,
  });
  b.ball(1.2 * spread, -0.8, back - 3, 9, 3.4, 3.2, '#cfe3bd', {
    castShadow: false,
  });
  b.ball(5.4 * spread, -0.6, back - 2.1, 6, 2.6, 3, '#b2d59d', {
    castShadow: false,
  });
  // The barn on the hill.
  const bx = 2.9 * spread;
  const bz = back - 1.9;
  b.box(bx, 0.7, bz, 1.3, 1.1, 0.9, '#c0503f');
  b.cone(bx, 1.55, bz, 1.55, 0.6, 1.0, '#7a2f26', { sides: 4, turn: [45, 0] });
  b.box(bx, 0.55, bz + 0.46, 0.46, 0.7, 0.02, '#f6efe2');
  b.box(bx, 0.55, bz + 0.47, 0.36, 0.6, 0.02, '#8a3328');
  bigAppleTree(b, -3.4 * spread, back - 0.9, 1.15);
  bigAppleTree(b, -1.2 * spread, back - 1.6, 0.9);
  bigAppleTree(b, 4.5 * spread, back - 0.7, 1.05);
  for (const [x, y, z, s] of [
    [-3, 3.2, back - 3.5, 1],
    [2.2, 3.6, back - 4, 1.2],
  ] as const) {
    b.ball(x, y, z, 1.1 * s, 0.5 * s, 0.5 * s, '#ffffff', {
      castShadow: false,
      rough: 1,
    });
    b.ball(
      x + 0.45 * s,
      y + 0.18 * s,
      z,
      0.8 * s,
      0.56 * s,
      0.5 * s,
      '#ffffff',
      {
        castShadow: false,
        rough: 1,
      },
    );
  }
}

/** The orchard's ground: soil below and soft grass on top. */
function meadow(b: Bench, w: number, d: number, z = 0) {
  b.box(0, -0.16, z, w, 0.28, d, '#7a5a3a', { rough: 0.95 });
  b.box(0, -0.01, z, w + 0.04, 0.04, d + 0.04, GRASS, { rough: 0.95 });
}

function sky(solids: Solid[], extra: Partial<Model3D>): Model3D {
  return {
    solids,
    sky: SKY,
    horizon: HAZE,
    lighting: 'day',
    shadowSpan: 4.5,
    ...extra,
  };
}

/* ------------------------------------------------------------------------ */
/* Doubles: trees on one bank, their mirror on the other side of the pond.  */
/* ------------------------------------------------------------------------ */

const GAP = 0.85; // From the middle of the pond to the nearest column.
const COL = 0.46;
const ROW = 0.56;
const ROW0 = -1.15;

function doubles({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const given = Number(level.goal.given);
  const mirror = Math.max(0, Math.min(20, Number(setup.mirror)));
  const tested = outcome !== 'none';

  backdrop(b, -2.6);
  meadow(b, 8, 5.6, -0.2);
  // The mirror pond runs between the two banks: it is the mirror line.
  b.box(0, -0.05, -0.15, 1.2, 0.06, 4.4, WATER_EDGE, { rough: 0.5 });
  b.box(0, 0.0, -0.15, 1.0, 0.06, 4.2, WATER, {
    clear: 0.15,
    rough: 0.08,
  });
  b.box(0, 0.035, -0.15, 0.03, 0.01, 4.1, '#ffffff', {
    clear: 0.45,
    castShadow: false,
  });
  for (const [z, s] of [
    [-1.6, 1],
    [-0.2, 0.8],
  ] as const)
    b.ring(0.18 * s, 0.04, z, 0.42 * s, 0.02, 0.26 * s, '#e8f6fb', {
      motion: 'pulse',
      castShadow: false,
    });
  b.disc(-0.25, 0.04, 0.5, 0.26, 0.02, 0.22, '#5da85c');
  b.disc(0.28, 0.04, -1.0, 0.22, 0.02, 0.2, '#5da85c');
  for (const [x, z] of [
    [-0.56, 1.75],
    [0.58, -2.1],
    [0.55, 1.9],
  ] as const)
    b.cone(x, 0.22, z, 0.12, 0.44, 0.12, '#5f9a45', { motion: 'sway' });

  // The same tree places on both banks, reflected across the pond.
  const draw = (count: number, side: -1 | 1, name: string) => {
    for (let i = 0; i < Math.min(count, 20); i++) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      orchardTree(
        b,
        side * (GAP + col * COL),
        0.01,
        ROW0 + row * ROW,
        1.05,
        3,
        `${name}${i}`,
      );
    }
  };
  draw(given, -1, 'given');
  draw(mirror, 1, 'mirror');

  const top = 1.05;
  postLabel(b, -1.77, 0, -1.9, top, `Given: ${given}`, 0.34);
  postLabel(b, 1.77, 0, -1.9, top, `Mirror: ${mirror}`, 0.34);
  postLabel(b, -0.4, 0, 2.35, 0, 'Mirror pond', 0.25, { board: '#e8f6fb' });
  const near = level.goal.kind === 'near';
  postLabel(
    b,
    2.05,
    0,
    2.3,
    0,
    tested
      ? `Your total: ${setup.total}`
      : near
        ? `Set the total\nof ${given} + ${Number(level.goal.total) - given}`
        : 'Set the total',
    0.22,
    { board: tested ? '#fff3c4' : '#fff8ec' },
  );
  wrenOnStump(b, -3.15, 0.55, 30, outcome, 0.85);
  flower(b, -3.5, 1.9, '#f7a8a0', 1.2);
  flower(b, 3.5, 1.2, '#ffd86b', 1.2);
  flower(b, -3.4, -0.2, '#ffffff', 1.1);
  return sky(b.solids, { focus: [0, 0.45, -0.05], distance: 7.2 });
}

/* ------------------------------------------------------------------------ */
/* Halves: the harvest shared fairly between two baskets.                   */
/* ------------------------------------------------------------------------ */

const BASKET_W = 1.62;
const BASKET_D = 1.08;
const BASKET_H = 0.34;
const APPLE_RISE = 0.11;

function basket(b: Bench, x: number, z: number) {
  b.box(x, BASKET_H / 2, z, BASKET_W, BASKET_H, BASKET_D, '#e7c48d', {
    print: { grid: [8, 3], ink: '#b8874c' },
    rough: 0.9,
  });
  for (const dz of [-1, 1])
    b.box(
      x,
      BASKET_H,
      z + (dz * BASKET_D) / 2,
      BASKET_W + 0.06,
      0.06,
      0.06,
      TRUNK,
    );
  for (const dx of [-1, 1])
    b.box(x + (dx * BASKET_W) / 2, BASKET_H, z, 0.06, 0.06, BASKET_D, TRUNK);
  // Straw heaped higher towards the back, so each row of apples shows.
  for (let row = 1; row < 4; row++)
    b.box(
      x,
      BASKET_H + row * APPLE_RISE - 0.04,
      z + 0.42 - row * 0.27 - 0.04,
      BASKET_W - 0.1,
      0.08 + 0.001 * row,
      0.3,
      '#e8cf8a',
      {
        rough: 1,
      },
    );
}

/** Apple slot j in a basket: rows of five, from the front row back. */
function slot(x: number, z: number, j: number): [number, number, number] {
  const row = Math.floor(j / 5);
  return [x + ((j % 5) - 2) * 0.29, row * APPLE_RISE, z + 0.42 - row * 0.27];
}

function halves({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const picked = Number(level.goal.given);
  const yours = Math.min(picked, Math.max(0, Number(setup.mirror)));
  const mine = picked - yours;
  const tested = outcome !== 'none';
  const WX = -1.15;
  const YX = 1.15;
  const BZ = 0.1;

  backdrop(b, -2.4, 0.9);
  meadow(b, 7.4, 5, -0.1);
  bigAppleTree(b, 2.5, -2.5, 1.2);
  // A picking ladder leans back against the harvest tree.
  const lean = Math.tan((14 * Math.PI) / 180);
  for (const x of [2.75, 3.15])
    b.box(x, 0.78, -1.95, 0.05, 1.6, 0.05, '#c58b52', { turn: [0, -14] });
  for (let i = 0; i < 4; i++) {
    const y = 0.25 + i * 0.36;
    b.box(2.95, y, -1.95 - (y - 0.78) * lean, 0.42, 0.04, 0.04, '#c58b52');
  }

  basket(b, WX, BZ);
  basket(b, YX, BZ);
  // Every apple is one of the same picked apples: those not in your basket
  // are in Wren's, so the two counts always make the whole harvest.
  for (let k = 0; k < picked; k++) {
    const inYours = k < yours;
    const [x, y, z] = inYours ? slot(YX, BZ, k) : slot(WX, BZ, picked - 1 - k);
    b.ball(x, y + BASKET_H + 0.11, z, 0.22, 0.21, 0.22, APPLE_DEEP, {
      id: `apple${k}`,
      rough: 0.35,
    });
    b.box(x + 0.01, y + BASKET_H + 0.23, z, 0.02, 0.06, 0.02, TRUNK, {
      id: `stem${k}`,
      turn: [0, 0, -20],
    });
  }

  postLabel(b, WX, 0, BZ - 0.95, 1.05, `Wren’s\nbasket: ${mine}`, 0.26);
  postLabel(b, YX, 0, BZ - 0.95, 1.05, `Your\nbasket: ${yours}`, 0.26);
  postLabel(b, -2.8, 0, 1.3, 0.2, `${picked} apples\nto share`, 0.26);
  postLabel(
    b,
    0.95,
    0,
    1.85,
    0.2,
    tested ? `Your total: ${setup.total}` : 'Set the total',
    0.2,
    { board: tested ? '#fff3c4' : '#fff8ec' },
  );
  wrenOnStump(b, 2.6, -0.55, -30, outcome, 0.75);
  flower(b, -3.1, 0.9, '#f7a8a0', 1.2);
  flower(b, 2.6, 1.5, '#ffd86b', 1.2);
  return sky(b.solids, { focus: [-0.1, 0.55, 0.1], distance: 6.0 });
}

/* ------------------------------------------------------------------------ */
/* Arrays and turned arrays: rows of trees on a terraced hillside.          */
/* ------------------------------------------------------------------------ */

/** The planted field always fills the same patch of hillside. */
const FIELD_D = 4.2;
const FIELD_W = 4.5;
const FIELD_FRONT = 1.3;
const RISE = 1.3;

/** A curved arrow lying on a round lawn: the orchard turned around. */
function turnArrow(b: Bench, x: number, z: number) {
  b.disc(x, 0.03, z, 1.5, 0.06, 1.5, GRASS_LIGHT);
  const r = 0.54;
  const from = 30;
  const to = 300;
  const parts = 9;
  for (let i = 0; i < parts; i++) {
    const a0 = ((from + ((to - from) * i) / parts) * Math.PI) / 180;
    const a1 = ((from + ((to - from) * (i + 1)) / parts) * Math.PI) / 180;
    const mid = (a0 + a1) / 2;
    const len = r * (a1 - a0) + 0.02;
    b.box(
      x + Math.cos(mid) * r,
      0.1,
      z - Math.sin(mid) * r,
      len,
      0.08,
      0.14,
      ARROW,
      {
        turn: [(mid * 180) / Math.PI + 90, 0],
      },
    );
  }
  // The head points on around the circle, anticlockwise from above.
  const end = (to * Math.PI) / 180 + 0.12 / r;
  b.cone(
    x + Math.cos(end) * r,
    0.1,
    z - Math.sin(end) * r,
    0.32,
    0.3,
    0.1,
    ARROW,
    {
      turn: [(end * 180) / Math.PI + 180, 90, 0],
    },
  );
}

function arrays({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const rows = Math.max(0, Math.min(10, Number(setup.rows)));
  const perRow = Math.max(0, Math.min(10, Number(setup.perRow)));
  const count = rows * perRow;
  const tested = outcome !== 'none';
  const detail: 1 | 2 | 3 = count <= 30 ? 3 : count <= 50 ? 2 : 1;
  // Like the flat picture, rows and trees spread out when there are few and
  // pack closer when there are many, so the whole array always fits.
  const depth = Math.min(0.9, FIELD_D / Math.max(rows, 1));
  const rise = Math.min(0.26, RISE / Math.max(rows, 1));
  const across = Math.min(0.7, FIELD_W / Math.max(perRow, 1));
  const s = Math.min(1.35, depth / 0.44, across / 0.42);
  const back = FIELD_FRONT - FIELD_D;
  const front = FIELD_FRONT - (FIELD_D - rows * depth) / 2;
  const zOf = (row: number) => front - (row + 0.5) * depth;

  backdrop(b, back - 0.6);
  meadow(b, 9.6, 7.6, -0.6);
  // The hillside: one terrace for each row, each a step above the one in front.
  for (let r = 0; r < rows; r++) {
    const topY = (r + 1) * rise;
    b.box(
      0,
      topY / 2,
      zOf(r),
      FIELD_W + 0.7,
      topY,
      depth + 0.002,
      r % 2 ? GRASS : GRASS_LIGHT,
      {
        id: `terrace${r}`,
        rough: 0.95,
      },
    );
    // A planted row is a bed of dug soil across its terrace.
    b.box(
      0,
      topY + 0.012,
      zOf(r),
      Math.max(perRow, 1) * across + 0.1,
      0.03,
      depth * 0.62,
      SOIL,
      {
        id: `bed${r}`,
        rough: 1,
      },
    );
  }
  if (rows === 0) {
    b.box(
      0,
      0.02,
      FIELD_FRONT - FIELD_D / 2,
      FIELD_W,
      0.04,
      FIELD_D * 0.8,
      SOIL,
      { rough: 1 },
    );
    label(b, [0, 0.55, FIELD_FRONT - FIELD_D / 2], 'Plant some rows', 0.32);
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < perRow; c++)
      orchardTree(
        b,
        (c - (perRow - 1) / 2) * across,
        (r + 1) * rise + 0.025,
        zOf(r),
        s,
        detail,
        `tree${r}-${c}`,
      );

  const left = -FIELD_W / 2 - 0.7;
  postLabel(
    b,
    left,
    0,
    FIELD_FRONT + 0.3,
    0.6,
    `${rows} rows\nof ${perRow}`,
    0.3,
  );
  postLabel(
    b,
    0.3,
    0,
    FIELD_FRONT + 0.75,
    0.3,
    tested ? `Your total: ${setup.total} trees` : 'Count in equal rows',
    0.24,
    { board: tested ? '#fff3c4' : '#fff8ec' },
  );
  if (level.mode === 'turn') {
    // What is being turned, on a board above the array's own sign, with an
    // orange frame like the turn arrow.
    turnArrow(b, FIELD_W / 2 + 1.1, back + 1.6);
    const text = `Turn ${level.goal.fromRows} rows\nof ${level.goal.fromPer}`;
    b.box(left + 0.15, 1.45, FIELD_FRONT + 0.24, 0.08, 0.8, 0.08, '#8a5a2f');
    label(b, [left + 0.15, 1.78, FIELD_FRONT + 0.3], text, 0.27, {
      frame: ARROW,
    });
  }
  wrenOnStump(b, left + 0.15, FIELD_FRONT - 2.1, 25, outcome, 0.95);
  flower(b, -1.9, FIELD_FRONT + 1.2, '#f7a8a0', 1.1);
  flower(b, 3.4, FIELD_FRONT + 0.9, '#ffd86b', 1.1);
  return sky(b.solids, {
    focus: [-0.3, 0.6, FIELD_FRONT - FIELD_D / 2 + 0.15],
    distance: 7.6,
    shadowSpan: 5,
  });
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'doubles')
    return props.level.goal.kind === 'half' ? halves(props) : doubles(props);
  return arrays(props);
}
