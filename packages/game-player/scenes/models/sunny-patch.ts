import { growth, potA } from '@studytomy/game-engine/sunny-patch';
import type { Setup } from '@studytomy/game-engine/types';
import type { Lamp, Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { flower, sign, tree } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Digby's Sunny Patch in 3D. Growing and fair tests happen on Digby's potting
 * bench in the garden shed, where each pot sits on a bright window sill or
 * inside a dark cupboard. The water trail and the plant-part jobs happen in
 * the village garden, cut away so the roots show under the ground, with
 * Digby the mole peeping out of his burrow.
 */

type Bench = ReturnType<typeof bench>;
type Point = readonly [number, number];

const INK = '#172b3a';
const NAVY = '#01304c';
const LEAF = '#4b9a4f';
const PALE = '#c3cf8a';
const DEAD = '#a58b4a';
const DROOP = '#8fae57';
const ROOT = '#e9d3b0';
const BLUE = '#2f86bd';
const BLUE_LEAF = '#5aa9d6';
const BLUE_ROOT = '#8fc9ea';
const DRY = '#d4dde3';
const POT = '#b95a2c';
const POT_RIM = '#6b2f12';
const FRAME = '#7b5b36';
const PLANK = '#c99a64';
const PLANK_DARK = '#a87a48';
const SOIL = '#7b5233';
const GRASS = '#8cc06f';
const PICK = '#f08a24';
const FUR = '#5b5560';

const LIGHT_NAME: Readonly<Record<string, string>> = {
  light: 'Light',
  soilfood: 'Ready-made food from soil',
  dark: 'Darkness',
};
const PART_NAME: Readonly<Record<string, string>> = {
  roots: 'Roots',
  stem: 'Stem',
  leaves: 'Leaves',
  flower: 'Flower',
};
const JOB_NAME: Readonly<Record<string, string>> = {
  absorb: 'Takes in water and minerals',
  carry: 'Holds the plant up and carries water',
  food: 'Makes food using light',
  seeds: 'Helps the plant to make seeds',
};

/** Mixes two hex colours. */
function mix(a: string, b: string, t: number): string {
  const ca = parseInt(a.slice(1), 16);
  const cb = parseInt(b.slice(1), 16);
  const ch = (shift: number) =>
    Math.round(((ca >> shift) & 255) * (1 - t) + ((cb >> shift) & 255) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0')}`;
}

/** A rounded stalk from one point to another in an upright plane. */
function limb(
  b: Bench,
  [x1, y1]: Point,
  [x2, y2]: Point,
  z: number,
  width: number,
  color: string,
  extra: Partial<Solid> = {},
) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 0.001) return;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI - 90;
  b.pill((x1 + x2) / 2, (y1 + y2) / 2, z, width, length + width, width, color, {
    turn: [0, 0, angle],
    ...extra,
  });
}

/** A flat leaf blade from its base to its tip, facing the front like the flat picture. */
function blade(
  b: Bench,
  [x1, y1]: Point,
  [x2, y2]: Point,
  z: number,
  wide: number,
  color: string,
  id?: string,
) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  b.ball((x1 + x2) / 2, (y1 + y2) / 2, z, length, wide, 0.05, color, {
    turn: [0, 0, angle],
    id,
    rough: 0.55,
  });
}

/** A teardrop of water standing on its round end. */
function drop(
  b: Bench,
  x: number,
  y: number,
  z: number,
  s: number,
  color: string,
  extra: Partial<Solid> = {},
) {
  b.ball(x, y + s / 2, z, s, s, s, color, { rough: 0.15, ...extra });
  b.cone(x, y + s * 1.05, z, s * 0.72, s * 0.62, s * 0.72, color, {
    rough: 0.15,
    ...extra,
    id: extra.id ? `${extra.id}-tip` : undefined,
  });
}

/** Digby: a round mole in a straw hat and red scarf, facing the front. */
function digby(cheer: boolean): Solid[] {
  const b = bench();
  b.ball(0, 0.5, 0, 0.74, 0.96, 0.66, FUR, { rough: 0.95, id: 'dg-body' });
  b.ball(0, 0.44, 0.13, 0.5, 0.64, 0.46, '#7d7783', {
    rough: 0.95,
    id: 'dg-belly',
  });
  b.ball(0, 1.04, 0.02, 0.66, 0.58, 0.62, '#67616d', {
    rough: 0.95,
    id: 'dg-head',
  });
  b.ball(0, 0.97, 0.3, 0.3, 0.22, 0.3, '#e0a6ad', { id: 'dg-snout' });
  b.ball(0, 0.99, 0.46, 0.12, 0.09, 0.08, '#b2475a', {
    rough: 0.3,
    id: 'dg-nose',
  });
  for (const side of [-1, 1]) {
    b.ball(side * 0.13, 1.13, 0.26, 0.07, 0.08, 0.05, INK, {
      rough: 0.2,
      id: `dg-eye${side}`,
    });
    b.ball(side * 0.13 + 0.015, 1.15, 0.285, 0.025, 0.025, 0.02, '#ffffff', {
      glow: 0.2,
      id: `dg-shine${side}`,
    });
    b.ball(side * 0.21, 0.99, 0.23, 0.1, 0.06, 0.04, '#f2b8c0', {
      id: `dg-cheek${side}`,
    });
    b.pill(
      side * (cheer ? 0.44 : 0.4),
      cheer ? 0.98 : 0.64,
      0.1,
      0.18,
      0.46,
      0.18,
      FUR,
      {
        turn: cheer ? [0, 0, side * -32] : [0, -30, side * 24],
        rough: 0.95,
        id: `dg-arm${side}`,
      },
    );
    b.ball(
      side * (cheer ? 0.56 : 0.5),
      cheer ? 1.22 : 0.44,
      cheer ? 0.12 : 0.27,
      0.24,
      0.2,
      0.16,
      '#e3b0b4',
      { id: `dg-paw${side}` },
    );
    b.ball(side * 0.2, 0.05, 0.18, 0.26, 0.1, 0.32, '#e3b0b4', {
      id: `dg-foot${side}`,
    });
  }
  // Straw hat with a green band, and a red scarf.
  b.disc(0, 1.31, 0, 0.84, 0.04, 0.84, '#e9c46a', {
    rough: 0.9,
    id: 'dg-brim',
  });
  b.disc(0, 1.4, 0, 0.44, 0.18, 0.44, '#e9c46a', {
    taper: 0.85,
    rough: 0.9,
    id: 'dg-crown',
  });
  b.disc(0, 1.35, 0, 0.455, 0.05, 0.455, LEAF, { id: 'dg-band' });
  b.ring(0, 0.8, 0.02, 0.62, 0.1, 0.58, '#e2574c', { id: 'dg-scarf' });
  if (!cheer) {
    // A little trowel in his right paw.
    b.box(0.52, 0.5, 0.36, 0.04, 0.16, 0.04, '#8a5a2f', { id: 'dg-handle' });
    b.box(0.52, 0.32, 0.38, 0.1, 0.18, 0.02, '#a9b4bd', {
      metal: true,
      id: 'dg-trowel',
    });
  }
  return b.solids;
}

/* ------------------------------------------------------------------ */
/* The potting shed: growing and fair tests.                           */
/* ------------------------------------------------------------------ */

const BENCH = 0.66;
const WALL = -0.8;
const BAY_W = 1.05;
const BAY_H = 1.1;

function shed(b: Bench, fair: boolean) {
  // Floor, back wall of upright planks, side wall and roof beam.
  b.box(0, -0.05, 0, 5.6, 0.1, 3.2, '#a77b4f', {
    print: { grid: [1, 9], face: 'top', ink: '#8a6238' },
    rough: 0.9,
  });
  b.box(0, 1.35, WALL - 0.05, 5.6, 2.8, 0.1, PLANK, {
    print: { grid: [14, 1], ink: PLANK_DARK },
    rough: 0.95,
  });
  b.box(-2.8, 1.35, 0, 0.1, 2.8, 3.2, '#b98a56', {
    print: { grid: [1, 1], ink: PLANK_DARK },
    rough: 0.95,
  });
  b.box(0, 2.62, -0.3, 5.6, 0.14, 0.16, '#6b4628');
  b.box(0, 0.08, WALL + 0.02, 5.6, 0.16, 0.05, '#6b4628');
  // The potting bench.
  b.box(0, BENCH - 0.04, -0.34, 4.6, 0.08, 0.92, '#a8743e', {
    print: { grid: [1, 3], face: 'top', ink: '#8a5a2f' },
  });
  b.box(0, BENCH - 0.14, 0.11, 4.6, 0.14, 0.04, '#8a5a2f');
  for (const x of [-2.2, 2.2])
    for (const z of [-0.72, 0.06])
      b.box(x, (BENCH - 0.08) / 2, z, 0.08, BENCH - 0.08, 0.08, '#6b4628');
  b.box(0, 0.18, -0.34, 4.4, 0.05, 0.8, '#8a5a2f');
  // Under the bench: a compost sack and stacked spare pots.
  b.ball(-1.5, 0.38, -0.4, 0.6, 0.36, 0.42, '#b79a6a', { rough: 1 });
  b.box(-1.5, 0.4, -0.18, 0.34, 0.14, 0.02, '#6b8f3e', {
    print: { text: 'Compost', ink: '#fff8ec', letters: 0.06 },
  });
  for (let i = 0; i < 3; i++)
    b.disc(1.4, 0.28 + i * 0.07, -0.4, 0.26, 0.16, 0.26, POT, {
      taper: 1.25,
    });
  // A high shelf with seed trays and a watering can.
  // Kept clear of the bay titles and the scale plaque.
  const shelfX = -2.1;
  b.box(shelfX, 2.12, WALL + 0.14, 1.3, 0.05, 0.28, '#8a5a2f');
  for (const dx of [-0.42, -0.14])
    b.disc(shelfX + dx, 2.23, WALL + 0.14, 0.16, 0.16, 0.16, POT, {
      taper: 1.25,
    });
  b.ball(shelfX - 0.14, 2.34, WALL + 0.14, 0.12, 0.08, 0.12, LEAF);
  b.disc(shelfX + 0.3, 2.27, WALL + 0.14, 0.26, 0.24, 0.2, '#3f8f6f', {
    metal: true,
  });
  limb(
    b,
    [shelfX + 0.42, 2.24],
    [shelfX + 0.62, 2.4],
    WALL + 0.14,
    0.035,
    '#3f8f6f',
    { metal: true },
  );
  // Hanging tools.
  b.box(2.58, 2.05, WALL + 0.02, 0.06, 0.7, 0.03, '#8a5a2f');
  b.box(2.58, 1.66, WALL + 0.03, 0.18, 0.2, 0.02, '#a9b4bd', { metal: true });
  b.box(2.28, 2.0, WALL + 0.02, 0.05, 0.55, 0.03, '#8a5a2f');
  for (const dx of [-0.06, 0, 0.06])
    b.box(2.28 + dx, 1.68, WALL + 0.03, 0.02, 0.12, 0.02, '#a9b4bd', {
      metal: true,
    });
  // A hanging bulb.
  if (!fair) {
    b.box(0.35, 2.45, -0.2, 0.015, 0.3, 0.015, INK);
    b.ball(0.35, 2.26, -0.2, 0.13, 0.15, 0.13, '#fff1c4', { glow: 0.8 });
  }
  // A watering can on the floor.
  b.disc(2.05, 0.15, 0.7, 0.3, 0.3, 0.22, '#3f8f6f', { metal: true });
  limb(b, [2.2, 0.15], [2.45, 0.38], 0.7, 0.04, '#3f8f6f', { metal: true });
  b.ring(1.92, 0.33, 0.7, 0.2, 0.03, 0.04, '#2f7050', {
    turn: [0, 90],
    metal: true,
  });
}

/** A pot of cress, or a courgette, grown to the growth model's height. */
function plant(
  b: Bench,
  x: number,
  z: number,
  setup: Setup,
  height: number | null,
  key: string,
  courgette: boolean,
) {
  const water = Number(setup.water);
  // The pot, with soil that darkens as it gets wetter.
  b.disc(x, BENCH + 0.15, z, 0.32, 0.3, 0.32, POT, {
    taper: 1.28,
    id: `${key}-pot`,
  });
  b.ring(x, BENCH + 0.3, z, 0.43, 0.05, 0.43, POT_RIM, {
    id: `${key}-rim`,
  });
  b.disc(
    x,
    BENCH + 0.29,
    z,
    0.37,
    0.02,
    0.37,
    mix('#b38b5d', '#45301c', water / 60),
    {
      rough: 1,
      id: `${key}-soil`,
    },
  );
  // Height in the scene is 7 cm of scene per cm of growth, so it can be seen.
  const tall = height === null ? 0.08 : 0.07 + height * 0.07;
  const pale = setup.light === 'dark' && height !== null;
  const green = height === 0 ? DEAD : pale ? PALE : LEAF;
  const wilt = height !== null && height < 3;
  const base = BENCH + 0.3;
  const stems: readonly (readonly [number, number])[] = courgette
    ? [
        [-0.07, 0.02],
        [0.0, -0.04],
        [0.07, 0.03],
      ]
    : [
        [-0.1, 0.0],
        [-0.05, 0.06],
        [0.0, -0.05],
        [0.05, 0.05],
        [0.1, -0.01],
      ];
  stems.forEach(([dx, dz], i) => {
    const lean = ((wilt ? 28 + dx * 220 : dx * 90) * Math.PI) / 180;
    const tip: Point = [
      x + dx + Math.sin(lean) * tall,
      base + Math.cos(lean) * tall,
    ];
    limb(b, [x + dx, base], tip, z + dz, courgette ? 0.035 : 0.018, green, {
      id: `${key}-stem${i}`,
    });
    if (courgette) {
      // A big rounded leaf on each stalk.
      b.ball(tip[0], tip[1] + 0.01, z + dz, 0.24, 0.05, 0.2, green, {
        id: `${key}-leaf${i}`,
        turn: [i * 50, 0, wilt ? -30 : 8],
      });
    } else {
      for (const side of [-1, 1])
        b.ball(
          tip[0] + side * 0.035,
          tip[1] + 0.008,
          z + dz,
          0.065,
          0.022,
          0.045,
          green,
          {
            id: `${key}-leaf${i}${side}`,
            turn: [0, 0, side * (wilt ? -35 : 18)],
          },
        );
    }
  });
}

/** One place on the bench: window or cupboard, thermometer, water drops. */
function bay(
  b: Bench,
  lamps: Lamp[],
  x: number,
  setup: Setup,
  height: number | null,
  key: string,
  title: string,
  courgette: boolean,
  fair: boolean,
) {
  const bright = setup.light === 'bright';
  const warmth = Number(setup.warmth);
  const water = Number(setup.water);
  const bottom = BENCH + 0.06;
  const top = bottom + BAY_H;
  const mid = (bottom + top) / 2;
  const z = WALL + 0.06;
  const frame = warmth <= 5 ? '#7fa8c4' : warmth >= 45 ? '#c0502a' : FRAME;
  if (bright) {
    // A window onto the garden: sky, sun and a green hill.
    b.box(x, mid, z - 0.02, BAY_W, BAY_H, 0.02, '#d5ecf8', { glow: 0.25 });
    b.plate(x, bottom + 0.2, z - 0.005, BAY_W - 0.04, 0.36, 0.01, '#9fd18a', {
      outline: [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.05],
        [0.22, 0.45],
        [-0.05, 0.1],
        [-0.3, 0.5],
        [-0.5, 0.05],
      ],
      castShadow: false,
    });
    b.ball(x + BAY_W * 0.27, top - 0.24, z - 0.005, 0.2, 0.2, 0.03, '#ffc933', {
      glow: 0.8,
      castShadow: false,
    });
    b.box(x, mid, z + 0.01, 0.04, BAY_H, 0.04, frame);
    b.box(x, mid + 0.08, z + 0.01, BAY_W, 0.04, 0.04, frame);
    b.box(x, bottom - 0.01, z + 0.08, BAY_W + 0.16, 0.05, 0.22, frame);
    lamps.push({
      at: [x + 0.2, top - 0.1, z + 0.5],
      color: '#fff1c4',
      power: 1.4,
      reach: 2.4,
    });
  } else {
    // A dark cupboard with its door open.
    b.box(x, mid, z - 0.02, BAY_W, BAY_H, 0.02, '#4b5661', { rough: 0.95 });
    b.box(x, top + 0.04, -0.42, BAY_W + 0.12, 0.08, 0.8, '#5a3f28');
    b.box(x - BAY_W / 2 - 0.03, mid, -0.42, 0.06, BAY_H, 0.8, '#5a3f28');
    b.box(x + BAY_W / 2 + 0.03, mid, -0.42, 0.06, BAY_H, 0.8, '#5a3f28', {
      clear: 0.6,
    });
    const hinge = [x - BAY_W / 2 - 0.03, -0.02] as const;
    // The door stands open square to the wall, clear of the thermometer.
    const swing = (90 * Math.PI) / 180;
    const door = BAY_W / 2;
    b.box(
      hinge[0] + (Math.cos(swing) * door) / 2,
      mid,
      hinge[1] + (Math.sin(swing) * door) / 2,
      door,
      BAY_H,
      0.04,
      '#6b4a2e',
      { turn: [-90, 0] },
    );
    b.ball(
      hinge[0] + Math.cos(swing) * door * 0.85 + 0.04,
      mid,
      hinge[1] + Math.sin(swing) * door * 0.85,
      0.05,
      0.05,
      0.05,
      '#e0a526',
      { metal: true },
    );
  }
  // Frame around the bay.
  b.box(x, top + 0.02, z + 0.01, BAY_W + 0.1, 0.07, 0.06, frame);
  for (const side of [-1, 1])
    b.box(
      x + (side * (BAY_W + 0.03)) / 2,
      mid,
      z + 0.01,
      0.07,
      BAY_H,
      0.06,
      frame,
    );
  sign(b, [x, top + 0.26, z + 0.06], [fair ? 0.8 : 1.3, 0.26], title, {
    letters: fair ? 0.18 : 0.17,
  });

  // Thermometer: the red column rises with the warmth, 0 to 50 °C.
  const tx = x + BAY_W / 2 + 0.26;
  b.box(tx, mid - 0.05, z + 0.02, 0.12, 0.74, 0.03, '#fff8ec');
  b.box(tx, mid - 0.02, z + 0.045, 0.035, 0.6, 0.03, '#eef3f6', { clear: 0.3 });
  b.ball(tx, mid - 0.34, z + 0.05, 0.08, 0.08, 0.06, '#d63b2f');
  const column = 0.56 * (warmth / 50);
  b.box(tx, mid - 0.32 + column / 2, z + 0.05, 0.02, column, 0.02, '#d63b2f', {
    id: `${key}-mercury`,
  });
  sign(b, [tx, mid + 0.44, z + 0.06], [0.52, 0.24], `${warmth} °C`, {
    letters: 0.17,
  });
  if (warmth >= 45) {
    // A small heater with glowing bars makes it hot.
    const hx = x - 0.36;
    b.box(hx, BENCH + 0.13, -0.5, 0.26, 0.26, 0.12, '#d9d4c7', { metal: true });
    for (const dy of [-0.06, 0, 0.06])
      b.box(hx, BENCH + 0.13 + dy, -0.435, 0.2, 0.025, 0.02, '#ff7a2f', {
        glow: 0.7,
        motion: 'flicker',
      });
  }

  // The pot and plant, then the water: one drop for each 10 ml.
  plant(b, x, -0.38, setup, height, key, courgette);
  for (let i = 0; i < 6; i++)
    drop(
      b,
      x - 0.45 + i * 0.18,
      BENCH,
      -0.02,
      0.1,
      i < water / 10 ? BLUE : DRY,
      {
        id: `${key}-drop${i}`,
      },
    );
  // Water and growth labels hang off the bench: side by side for one pot
  // (clear of an open cupboard door), one above the other for two pots so
  // they stay full size.
  const label: readonly [number, number] = [1.0, 0.24];
  sign(
    b,
    [fair ? x : x + 0.05, BENCH - 0.17, 0.17],
    label,
    `${water} ml a day`,
    { letters: 0.16 },
  );
  if (height !== null)
    sign(
      b,
      fair ? [x, BENCH - 0.47, 0.17] : [x + 1.15, BENCH - 0.17, 0.17],
      label,
      `Grew ${height} cm`,
      {
        letters: 0.16,
        board: height >= 6 ? '#e3f4d8' : '#fbe3d6',
      },
    );
}

function potting({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const lamps: Lamp[] = [
    { at: [0, 2.15, 0.2], color: '#ffe2b0', power: 1.2, reach: 4.5 },
  ];
  const tested = outcome !== 'none';
  const fair = level.mode === 'fair';
  const courgette = level.id === 'sp-grow-2';
  shed(b, fair);
  if (fair) {
    // The fair test ignores the label and grows both pots the same way.
    const plain = { ...level, goal: {} };
    bay(
      b,
      lamps,
      -1.05,
      potA,
      tested ? growth(plain, potA) : null,
      'a',
      'Pot A',
      false,
      true,
    );
    bay(
      b,
      lamps,
      1.05,
      setup,
      tested ? growth(plain, setup) : null,
      'b',
      'Pot B',
      false,
      true,
    );
    sign(
      b,
      [0, 2.2, WALL + 0.06],
      [1.0, 0.5],
      `Fair test:\n${level.goal.variable}`,
      {
        letters: 0.18,
        board: '#e3f4d8',
      },
    );
  } else {
    bay(
      b,
      lamps,
      -0.5,
      setup,
      tested ? growth(level, setup) : null,
      'a',
      tested ? 'After one week' : 'Day 1',
      courgette,
      false,
    );
    // The plant label, like a seed packet leaning on the wall.
    sign(
      b,
      [1.3, BENCH + 1.12, WALL + 0.06],
      [1.2, 0.62],
      `${courgette ? 'Courgette' : 'Cress'}\nWater each day\n${level.goal.min} to ${level.goal.max} ml`,
      { letters: 0.15, board: '#fffdf4', frame: '#4b9a4f' },
    );
  }
  // The plants are drawn taller than life: a plaque on the wall, clear of
  // the open cupboard door.
  sign(
    b,
    fair ? [-2.2, 1.2, WALL + 0.06] : [1.6, 1.1, WALL + 0.06],
    fair ? [1.02, 0.26] : [0.62, 0.46],
    fair ? 'Not to scale' : 'Not to\nscale',
    {
      letters: 0.16,
      board: '#efe6d6',
    },
  );
  b.solids.push(
    ...place(
      digby(outcome === 'solved'),
      fair ? [2.12, BENCH, -0.1] : [0.9, BENCH, -0.25],
      0.5,
      -18,
    ),
  );
  return {
    solids: b.solids,
    focus: fair ? [0.35, 1.12, -0.3] : [0.15, 1.15, -0.3],
    distance: fair ? 4.15 : 3.7,
    sky: '#f6e9d4',
    horizon: '#fff7ea',
    lighting: 'studio',
    lamps: lamps.slice(0, 4),
    shadowSpan: 3.4,
  };
}

/* ------------------------------------------------------------------ */
/* The garden, cut away below the ground: water trail and jobs.         */
/* ------------------------------------------------------------------ */

/** The plant stands just in front of the cut face of the soil. */
const FACE = 0.6;
const P = 0.68;

function garden(b: Bench) {
  // The soil block, cut away at the front, with layered earth and stones.
  b.box(0, -0.7, -0.6, 5.4, 1.4, 2.4, SOIL, { rough: 1 });
  b.box(0, -0.16, FACE + 0.005, 5.4, 0.3, 0.01, '#5e3d24', { rough: 1 });
  b.box(0, -1.18, FACE + 0.005, 5.4, 0.44, 0.01, '#8d6a45', { rough: 1 });
  b.box(0, 0.03, -0.6, 5.44, 0.08, 2.44, GRASS, { rough: 0.9 });
  for (const [x, y, s, c] of [
    [-2.35, -0.55, 0.12, '#a5784f'],
    [-1.05, -1.05, 0.1, '#9a9488'],
    [0.75, -1.15, 0.14, '#a5784f'],
    [1.25, -0.5, 0.09, '#9a9488'],
    [2.2, -0.85, 0.13, '#a5784f'],
    [2.5, -0.3, 0.08, '#9a9488'],
    [-0.45, -1.2, 0.08, '#a5784f'],
  ] as const)
    b.ball(x, y, FACE + 0.01, s * 1.4, s, s * 0.6, c);
  // An earthworm, because it is a healthy garden.
  for (let i = 0; i < 5; i++)
    b.ball(
      1.7 + i * 0.07,
      -1.0 + Math.sin(i * 1.3) * 0.03,
      FACE + 0.02,
      0.08,
      0.06,
      0.05,
      '#d98a8a',
    );
  // Grass tufts along the cut edge.
  for (const x of [-2.5, -1.9, -1.3, 1.2, 1.8, 2.45])
    b.cone(
      x,
      0.15,
      FACE - 0.05,
      0.14,
      0.22,
      0.12,
      x > 0 ? '#5f9a45' : '#6fb052',
      {
        motion: 'sway',
      },
    );

  // The village behind: meadow, hills, a show tent, cottages and trees.
  b.box(0, -0.06, -11, 40, 0.1, 20, '#9fd18a', { castShadow: false });
  b.ball(-4.5, -0.4, -8.5, 7, 3, 3, '#a6d38a', { castShadow: false });
  b.ball(1.5, -0.5, -9.5, 9, 3.6, 3, '#95c97a', { castShadow: false });
  b.ball(6.5, -0.4, -8, 6, 2.6, 3, '#b2da98', { castShadow: false });
  // The show tent with bunting.
  b.disc(-2.6, 0.45, -4.2, 1.4, 0.9, 1.4, '#fff8ec', { sides: 8 });
  b.cone(-2.6, 1.25, -4.2, 1.6, 0.7, 1.6, '#e2574c', { sides: 8 });
  b.disc(-2.6, 1.7, -4.2, 0.03, 0.3, 0.03, FRAME);
  b.box(-2.48, 1.8, -4.2, 0.2, 0.12, 0.01, '#f2b01e', { motion: 'sway' });
  for (let i = 0; i < 6; i++)
    b.cone(
      -3.25 + i * 0.26,
      0.82,
      -3.48,
      0.12,
      0.14,
      0.02,
      ['#e2574c', '#f2b01e', '#3a78a8'][i % 3],
      {
        turn: [0, 0, 180],
        castShadow: false,
      },
    );
  // Cottages.
  for (const [x, z, roof] of [
    [0.6, -4.6, '#c0503f'],
    [2.3, -4.1, '#3a78a8'],
  ] as const) {
    b.box(x, 0.4, z, 0.9, 0.8, 0.8, '#f3e3c8');
    b.cone(x, 1.05, z, 1.2, 0.55, 1.1, roof, { sides: 4, turn: [45, 0] });
    b.box(x, 0.24, z + 0.41, 0.2, 0.4, 0.02, '#6b4a2e');
    b.box(x + 0.26, 0.52, z + 0.41, 0.2, 0.18, 0.02, '#d5ecf8');
  }
  tree(b, 3.6, -2.6, 0.9);
  tree(b, -4.0, -2.8, 1.0);
  // A picket fence at the back of the bed.
  for (let i = 0; i < 9; i++)
    b.box(-2.4 + i * 0.6, 0.3, -1.75, 0.08, 0.5, 0.04, '#fff8ec');
  b.box(0, 0.36, -1.77, 5.2, 0.06, 0.03, '#fff8ec');
  b.box(0, 0.2, -1.77, 5.2, 0.06, 0.03, '#fff8ec');
  flower(b, -2.2, -1.2, '#e2574c', 1.2);
  flower(b, 2.3, -1.3, '#7a5ea8', 1.2);
  flower(b, 1.9, -0.9, '#f2b01e', 1.1);
  // The sun and a few clouds.
  b.ball(3.4, 3.6, -7, 0.9, 0.9, 0.9, '#ffc933', {
    glow: 0.8,
    castShadow: false,
  });
  for (const [x, y, z] of [
    [-2.4, 3.0, -6],
    [0.8, 3.4, -7],
  ] as const) {
    b.ball(x, y, z, 1.0, 0.45, 0.5, '#ffffff', {
      castShadow: false,
      motion: 'bob',
    });
    b.ball(x + 0.45, y + 0.1, z, 0.7, 0.5, 0.45, '#ffffff', {
      castShadow: false,
    });
  }
}

/** Digby looking out of his burrow in the cut-away soil. */
function burrow(b: Bench, cheer: boolean) {
  b.ball(-1.85, -0.88, FACE + 0.005, 0.95, 0.66, 0.06, '#3b2614', {
    castShadow: false,
  });
  b.solids.push(...place(digby(cheer), [-1.85, -1.2, FACE + 0.02], 0.5, 12));
}

/** A small name tag for a plant part. */
function tag(b: Bench, at: Solid['at'], text: string) {
  sign(b, at, [0.66, 0.26], text, { letters: 0.18, board: '#fff8ec' });
}

/** A sign on a post, standing in the garden. */
function postSign(
  b: Bench,
  x: number,
  y: number,
  z: number,
  size: readonly [number, number],
  text: string,
  extra: Parameters<typeof sign>[4] = {},
) {
  b.disc(x, y / 2, z - 0.06, 0.07, y, 0.07, FRAME);
  sign(b, [x, y, z], size, text, extra);
}

/** The water trail: the path set, and blue dye showing it once it is right. */
function trail({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const ok = outcome === 'solved';
  const back = level.goal.back === 'yes';
  const kind =
    level.id === 'sp-final'
      ? 'sunflower'
      : level.id === 'sp-route-review'
        ? 'celery'
        : 'plant';
  garden(b);
  const stemColor = ok ? BLUE : kind === 'celery' ? '#9ccc65' : LEAF;
  const leafColor = ok ? BLUE_LEAF : kind === 'celery' ? '#6fb052' : LEAF;
  const rootColor = ok ? BLUE_ROOT : ROOT;
  const top = 1.28;
  // Stem.
  limb(b, [0, 0], [0, top], P, kind === 'celery' ? 0.16 : 0.12, stemColor, {
    id: 'stem',
  });
  if (kind === 'celery') {
    for (const side of [-1, 1])
      limb(
        b,
        [side * 0.06, 0.02],
        [side * 0.2, top - 0.1],
        P - 0.05,
        0.1,
        stemColor,
        {
          id: `stalk${side}`,
        },
      );
  }
  // Leaves.
  blade(b, [0, 0.79], [0.86, 1.12], P, 0.34, leafColor, 'leaf-r');
  blade(b, [0, 0.57], [-0.86, 0.9], P, 0.34, leafColor, 'leaf-l');
  if (kind === 'celery') {
    for (const [x, y] of [
      [-0.24, top + 0.08],
      [0, top + 0.14],
      [0.24, top + 0.06],
    ] as const)
      b.ball(x, y, P - 0.03, 0.26, 0.16, 0.18, leafColor, { id: `tuft${x}` });
  } else if (kind === 'sunflower') {
    const head: Point = [0, top + 0.16];
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 * Math.PI) / 180;
      b.ball(
        head[0] + Math.cos(a) * 0.22,
        head[1] + Math.sin(a) * 0.22,
        P + 0.04,
        0.2,
        0.08,
        0.03,
        '#f6c026',
        {
          turn: [0, 0, i * 30],
        },
      );
    }
    b.disc(head[0], head[1], P + 0.06, 0.3, 0.06, 0.3, '#6b3f17', {
      turn: [0, 90],
    });
  } else {
    b.ball(0, top + 0.05, P, 0.16, 0.16, 0.14, leafColor, { id: 'bud' });
  }
  // Roots.
  const roots: readonly (readonly [Point, Point, number])[] = [
    [[0, 0], [0, -0.6], 0.07],
    [[0, -0.13], [-0.44, -0.46], 0.055],
    [[0, -0.13], [0.44, -0.46], 0.055],
    [[0, -0.35], [-0.24, -0.72], 0.05],
    [[0, -0.35], [0.24, -0.72], 0.05],
    [[-0.44, -0.46], [-0.6, -0.56], 0.03],
    [[0.44, -0.46], [0.6, -0.58], 0.03],
    [[-0.24, -0.72], [-0.3, -0.86], 0.03],
    [[0.24, -0.72], [0.32, -0.85], 0.03],
  ];
  roots.forEach(([from, to, w], i) =>
    limb(b, from, to, P, w, rootColor, { id: `root${i}` }),
  );
  // Water in the soil, and where the dyed drop is.
  for (let i = 0; i < 5; i++)
    drop(
      b,
      -1.25 + i * 0.16,
      -0.36 - (i % 2) * 0.18,
      FACE + 0.04,
      0.09,
      BLUE_LEAF,
    );
  if (back || ok)
    drop(b, 0.42, 0.98, P + 0.06, 0.16, BLUE, {
      id: 'leaf-drop',
      glide: false,
      glow: 0.25,
    });
  if (ok) {
    // Water moves up the plant, whichever way the path was traced.
    for (const y of [-0.28, 0.16, 0.6, 1.02])
      b.cone(-0.17, y, P + 0.08, 0.12, 0.16, 0.06, '#1f6f94', { glow: 0.3 });
  }
  // The numbered stops of the path that has been set.
  const order = ['first', 'second', 'third'].map((key) => String(setup[key]));
  const spot: Record<string, Point> = {
    roots: [0.02, -0.42],
    stem: [0.02, 0.36],
    leaves: [0.62, 1.0],
  };
  for (const part of ['roots', 'stem', 'leaves']) {
    const places = order.flatMap((item, i) => (item === part ? [i + 1] : []));
    places.forEach((n, i) => {
      const [x, y] = spot[part];
      sign(b, [x + i * 0.4, y, P + 0.12], [0.28, 0.28], String(n), {
        board: NAVY,
        frame: '#ffffff',
        ink: '#ffffff',
        letters: 0.2,
      });
    });
  }
  tag(b, [-0.55, 0.24, P + 0.12], 'Stem');
  tag(b, [-1.0, 1.22, P + 0.1], 'Leaves');
  tag(b, [0.9, -0.75, FACE + 0.06], 'Roots');
  postSign(
    b,
    -1.65,
    1.6,
    0.2,
    [2.05, 0.34],
    back ? 'Drop is in the leaf' : 'Drop is in the soil',
    {
      letters: 0.21,
    },
  );
  if (typeof setup.extra === 'string') {
    const extra = setup.extra;
    postSign(
      b,
      1.5,
      0.86,
      -0.2,
      [1.7, 0.66],
      `Leaves also need:\n${LIGHT_NAME[extra]}`,
      {
        letters: 0.16,
      },
    );
    // A picture of the choice beside the sign.
    if (extra === 'light')
      b.ball(2.56, 0.86, -0.2, 0.26, 0.26, 0.1, '#ffc933', { glow: 0.7 });
    else if (extra === 'dark')
      b.ball(2.56, 0.86, -0.2, 0.26, 0.26, 0.1, '#2b3550');
    else b.ball(2.56, 0.82, -0.2, 0.26, 0.3, 0.2, '#b79a6a', { rough: 1 });
    if (ok) {
      // Sunlight reaching the leaves, which use it to make food.
      for (const [dx, dy] of [
        [0, 0],
        [0.22, -0.1],
        [-0.2, 0.12],
      ] as const)
        b.rod(
          0.75 + dx,
          1.25 + dy,
          1.25 + dx,
          2.5 + dy,
          P + 0.05,
          0.03,
          '#ffe27a',
          0.6,
        );
      // First prize at the show.
      b.disc(0.95, 0.22, 0.42, 0.03, 0.44, 0.03, FRAME);
      b.disc(0.95, 0.5, 0.45, 0.26, 0.04, 0.26, '#3a78a8', { turn: [0, 90] });
      b.disc(0.95, 0.5, 0.48, 0.15, 0.04, 0.15, '#f2b01e', {
        turn: [0, 90],
        glow: 0.2,
      });
      for (const side of [-1, 1])
        b.box(0.95 + side * 0.05, 0.3, 0.46, 0.06, 0.24, 0.01, '#3a78a8', {
          turn: [0, 0, side * 12],
        });
    }
  }
  burrow(b, ok);
  return {
    solids: b.solids,
    focus: [0.25, 0.42, 0.3],
    distance: 4.5,
    sky: '#a9dcf5',
    horizon: '#e7f6ee',
    lighting: 'day',
    shadowSpan: 3.6,
  };
}

const KINDS: Readonly<
  Record<string, { name: string; petal: string; middle: string }>
> = {
  'sp-job-1': { name: 'Tomato', petal: '#f2c230', middle: '#d99a1f' },
  'sp-job-2': { name: 'Bean plant', petal: '#f4f0e6', middle: '#b7d36b' },
  'sp-jobs-review': { name: 'Sweet pea', petal: '#c86bb0', middle: '#f4d7e0' },
  'sp-bonus': { name: 'Poppy', petal: '#e2574c', middle: '#2b2b2b' },
};

/** A plant in trouble: find the part that is damaged, and its job. */
function jobs({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const trouble = String(level.goal.trouble);
  const kind = KINDS[level.id] ?? {
    name: 'Plant',
    petal: '#e2574c',
    middle: '#f2b01e',
  };
  garden(b);
  const droop = trouble === 'roots' || trouble === 'stem';
  const green = '#3f8a4d';
  // The stem bends over above a point near the ground when it is snapped.
  const pivot: Point = [0, 0.29];
  const bend = trouble === 'stem' ? (-38 * Math.PI) / 180 : 0;
  const at = ([x, y]: Point): Point => {
    if (y <= pivot[1] || !bend) return [x, y];
    const dx = x - pivot[0];
    const dy = y - pivot[1];
    return [
      pivot[0] + dx * Math.cos(bend) - dy * Math.sin(bend),
      pivot[1] + dx * Math.sin(bend) + dy * Math.cos(bend),
    ];
  };
  limb(b, [0, 0], pivot, P, 0.1, green, { id: 'stem-low' });
  limb(b, at(pivot), at([0, 1.17]), P, 0.1, green, { id: 'stem-high' });
  if (trouble === 'stem')
    b.ball(pivot[0], pivot[1], P, 0.14, 0.1, 0.12, '#7a8a3a', { id: 'kink' });
  // Leaves, or the nibbled stubs where they were.
  const leaves = [
    [1, 0.5],
    [-1, 0.7],
    [1, 0.92],
  ] as const;
  leaves.forEach(([side, y], i) => {
    const base: Point = [0, y];
    if (trouble === 'leaves')
      limb(b, at(base), at([side * 0.13, y + 0.05]), P, 0.04, green, {
        id: `leaf${i}`,
      });
    else
      blade(
        b,
        at(base),
        at([side * 0.6, y + (droop ? -0.37 : 0.07)]),
        P,
        0.3,
        droop ? DROOP : LEAF,
        `leaf${i}`,
      );
  });
  // The flower, or the stalk where it was picked.
  if (trouble === 'flower')
    limb(b, at([0, 1.15]), at([0.08, 1.27]), P, 0.06, green, { id: 'flower' });
  else {
    const [fx, fy] = at([0, 1.33]);
    for (let i = 0; i < 6; i++) {
      const a = ((i * 60 + 90) * Math.PI) / 180 + bend;
      b.ball(
        fx + Math.cos(a) * 0.16,
        fy + Math.sin(a) * 0.16,
        P + 0.02,
        0.18,
        0.11,
        0.04,
        kind.petal,
        {
          turn: [0, 0, i * 60 + 90 + (bend * 180) / Math.PI],
          id: `petal${i}`,
        },
      );
    }
    b.ball(fx, fy, P + 0.05, 0.16, 0.16, 0.08, kind.middle, { id: 'flower' });
  }
  // Roots, or the nibbled stubs that are left.
  const roots: readonly (readonly [Point, Point, number])[] =
    trouble === 'roots'
      ? [
          [[0, 0], [0, -0.13], 0.07],
          [[0, -0.04], [-0.1, -0.13], 0.04],
          [[0, -0.06], [0.09, -0.12], 0.04],
        ]
      : [
          [[0, 0], [0, -0.55], 0.07],
          [[0, -0.11], [-0.37, -0.42], 0.05],
          [[0, -0.11], [0.37, -0.42], 0.05],
          [[0, -0.31], [-0.22, -0.64], 0.045],
          [[0, -0.31], [0.22, -0.64], 0.045],
        ];
  roots.forEach(([from, to, w], i) =>
    limb(b, from, to, P, w, ROOT, { id: `root${i}` }),
  );
  // Story props: crumbs from Digby's nibble, or the caterpillars.
  if (trouble === 'roots')
    for (const [x, y] of [
      [-0.3, -0.3],
      [0.25, -0.4],
      [-0.12, -0.55],
      [0.4, -0.2],
    ] as const)
      b.ball(x, y, FACE + 0.02, 0.08, 0.06, 0.04, ROOT);
  if (trouble === 'leaves')
    for (const [cx, cz] of [
      [0.6, 0.2],
      [-0.9, -0.1],
    ] as const)
      for (let i = 0; i < 4; i++)
        b.ball(
          cx + i * 0.07,
          0.12 + (i === 3 ? 0.04 : 0),
          cz,
          0.08,
          0.08,
          0.08,
          i === 3 ? '#4f8a3c' : '#7fbf4d',
        );
  // The part being looked at, outlined in orange.
  const box: Record<string, readonly [number, number, number, number]> = {
    roots: [0, -0.36, 1.72, 0.73],
    stem: [0, 0.5, 0.44, 0.96],
    leaves: [0, 0.62, 1.54, 0.88],
    flower: [0, 1.33, 0.8, 0.8],
  };
  const part = String(setup.part);
  const [bx, by, bw, bh] = box[part];
  for (const [x, y, w, h] of [
    [bx, by + bh / 2, bw, 0.035],
    [bx, by - bh / 2, bw, 0.035],
    [bx - bw / 2, by, 0.035, bh],
    [bx + bw / 2, by, 0.035, bh],
  ] as const)
    b.box(x, y, P + 0.07, w, h, 0.02, PICK, { glow: 0.5, castShadow: false });
  // The choice is on the near (right) side of the view, where it reads largest.
  postSign(
    b,
    1.55,
    1.32,
    -0.1,
    [1.6, 0.86],
    `Looking at: ${PART_NAME[part]}\nIts job: ${JOB_NAME[String(setup.job)]}`,
    { letters: 0.155 },
  );
  // A garden label with the plant's name, and the wet soil.
  b.disc(-1.8, 0.22, 0.35, 0.03, 0.44, 0.03, FRAME);
  sign(b, [-1.8, 0.46, 0.37], [1.1, 0.28], kind.name, { letters: 0.19 });
  sign(b, [1.55, -0.32, FACE + 0.03], [0.9, 0.26], 'Wet soil', {
    letters: 0.17,
    board: '#4a2f1c',
    frame: '#3b2614',
    ink: '#ffffff',
  });
  for (let i = 0; i < 4; i++)
    drop(
      b,
      1.3 + i * 0.17,
      -0.62 - (i % 2) * 0.12,
      FACE + 0.03,
      0.08,
      BLUE_LEAF,
    );
  burrow(b, outcome === 'solved');
  return {
    solids: b.solids,
    focus: [0.25, 0.42, 0.3],
    distance: 4.5,
    sky: '#a9dcf5',
    horizon: '#e7f6ee',
    lighting: 'day',
    shadowSpan: 3.6,
  };
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'job') return jobs(props);
  if (props.level.mode === 'route') return trail(props);
  return potting(props);
}
