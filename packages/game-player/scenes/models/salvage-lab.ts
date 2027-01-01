import { dissolveTime, separate, stepsOf } from '@studytomy/game-engine/salvage-lab';
import { items } from '@studytomy/game-engine/level';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign as plainSign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Marlow’s Salvage Lab in 3D: a striped beach hut with a window onto the
 * tide, shelves of jars and a chest of washed-up treasure. Marlow, a tidy
 * red crab in a bow tie, watches from a barrel at the end of the lab bench.
 * The bench holds the dissolving beaker and clock, the balance, or the
 * mixture jar with the learner’s planned steps and the piles they make.
 */

type Bench = ReturnType<typeof bench>;

/** Where Marlow’s barrel stands, at the left end of the bench (x, z). */
const BARREL = [-3.9, 0.45] as const;
/** Lab bench top, in metres above the hut floor. */
const TOP = 0.78;
/** Letters at least 0.035 × the camera distance, so they read on a phone. */
const LETTERS = 0.22;
/**
 * Signs at the far left end of the bench sit further from the camera, so
 * their letters are bigger to read the same size on screen.
 */
const FAR = 0.27;
/** Far signs turn a little towards the camera. */
const FACE: Solid['turn'] = [20, 0];
const INK = '#172b3a';
const WOOD = '#b0814f';
const WOOD_DARK = '#7a5232';
const GLASS = '#e6f6fb';
const SEA = '#3e9cc4';
const CRAB = '#e4572e';
const CRAB_LIGHT = '#f08a5d';
const WATER_COLD = '#8cc8ea';
const WATER_WARM = '#a8dcea';

const LOOKS: Readonly<Record<string, string>> = {
  iron: '#3d4650',
  pebbles: '#9b8f80',
  sand: '#d9a441',
  salt: '#ffffff',
};
const NAMES: Readonly<Record<string, string>> = {
  iron: 'Iron',
  pebbles: 'Pebbles',
  sand: 'Sand',
  salt: 'Salt',
};
const TOOL_NAMES: Readonly<Record<string, string>> = {
  magnet: 'Magnet',
  sieve: 'Sieve',
  water: 'Add water',
  filter: 'Filter',
  evaporate: 'Evaporate',
};

function sign(
  b: Bench,
  at: Solid['at'],
  size: readonly [number, number],
  text: string,
  options: {
    letters?: number;
    board?: string;
    frame?: string;
    turn?: Solid['turn'];
  } = {},
) {
  plainSign(b, at, size, text, {
    letters: LETTERS,
    frame: WOOD_DARK,
    ...options,
  });
}

/** Spreads n points over a disc of the given radius, evenly and repeatably. */
function spread(n: number, radius: number, offset = 0) {
  return Array.from({ length: n }, (_, i) => {
    const k = i + offset * 0.37 + 0.5;
    const r = radius * Math.sqrt(k / (n + offset * 0.37 + 0.5));
    const a = k * 2.39996;
    return [Math.cos(a) * r, Math.sin(a) * r] as const;
  });
}

/** Marlow: a round red crab with eyes on stalks and a blue bow tie, facing +z. */
function marlow(happy: boolean): Solid[] {
  const b = bench();
  b.ball(0, 0.3, 0, 0.66, 0.3, 0.5, CRAB, { id: 'marlow-body', rough: 0.45 });
  b.ball(0, 0.38, -0.02, 0.5, 0.18, 0.38, CRAB_LIGHT, {
    id: 'marlow-shell',
    rough: 0.4,
  });
  b.box(0, 0.27, 0.245, 0.12, 0.018, 0.02, '#7a2412', { id: 'marlow-smile' });
  for (const side of [-1, 1]) {
    b.disc(side * 0.1, 0.5, 0.12, 0.045, 0.2, 0.045, CRAB, {
      id: `marlow-stalk${side}`,
    });
    b.ball(side * 0.1, 0.64, 0.12, 0.13, 0.13, 0.13, '#ffffff', {
      id: `marlow-eye${side}`,
      rough: 0.2,
    });
    b.ball(side * 0.1, 0.65, 0.18, 0.065, 0.07, 0.04, INK, {
      id: `marlow-pupil${side}`,
      rough: 0.2,
    });
    // Arms rest forward, or lift high in a happy snip-snap.
    b.pill(side * 0.4, happy ? 0.52 : 0.33, 0.12, 0.1, 0.34, 0.1, CRAB, {
      id: `marlow-arm${side}`,
      turn: [0, happy ? 0 : 50, side * -30],
    });
    b.ball(
      side * 0.5,
      happy ? 0.78 : 0.36,
      happy ? 0.12 : 0.32,
      0.24,
      0.2,
      0.17,
      CRAB,
      { id: `marlow-claw${side}`, rough: 0.4 },
    );
    b.cone(
      side * 0.47,
      happy ? 0.95 : 0.4,
      happy ? 0.14 : 0.46,
      0.09,
      0.16,
      0.08,
      CRAB_LIGHT,
      {
        id: `marlow-pincer${side}`,
        turn: [0, happy ? 0 : 75, side * -15],
      },
    );
    for (const [n, z] of [-0.14, 0, 0.12].entries())
      b.pill(side * 0.36, 0.12, z, 0.05, 0.3, 0.05, CRAB, {
        id: `marlow-leg${side}${n}`,
        turn: [0, 0, side * 58],
      });
  }
  b.cone(-0.07, 0.24, 0.24, 0.09, 0.12, 0.05, '#2f6fb3', {
    id: 'marlow-bow0',
    turn: [0, 0, 90],
  });
  b.cone(0.07, 0.24, 0.24, 0.09, 0.12, 0.05, '#2f6fb3', {
    id: 'marlow-bow1',
    turn: [0, 0, -90],
  });
  b.ball(0, 0.24, 0.25, 0.05, 0.05, 0.04, '#244f86', { id: 'marlow-knot' });
  return b.solids;
}

/** The beach hut: plank floor, striped wall, the sea window, shelves and treasure. */
function hut(b: Bench, solved: boolean) {
  b.box(0, -0.06, 0.2, 9, 0.12, 4.2, '#d9b98a', {
    print: { grid: [1, 12], face: 'top', ink: '#c09a66' },
  });
  // Sand blown in under the door.
  b.ball(-3.4, 0, 1.6, 1.6, 0.08, 0.9, '#efd59c', { castShadow: false });
  b.box(0, 1.65, -1.9, 9, 3.3, 0.1, '#eaf5f3', {
    rough: 0.95,
    print: { grid: [18, 1], ink: '#b7d8d3' },
  });
  b.box(0, 0.1, -1.83, 9, 0.2, 0.06, '#2f8f9d');
  b.box(0, 3.3, -1.83, 9.1, 0.12, 0.14, '#2f8f9d');

  // The window onto the tide, with a sun and a little sailing boat.
  const [wx, wy] = [-1.5, 2.35];
  b.box(wx, wy + 0.18, -1.84, 2.4, 0.86, 0.02, '#bfe6f5');
  b.box(wx, wy - 0.38, -1.84, 2.4, 0.3, 0.02, SEA);
  b.box(wx, wy - 0.57, -1.835, 2.4, 0.1, 0.02, '#f1d9a0');
  b.disc(wx + 0.65, wy + 0.3, -1.83, 0.3, 0.02, 0.3, '#ffe28a', {
    turn: [0, 90],
    glow: 0.5,
    castShadow: false,
  });
  b.box(wx - 0.5, wy - 0.24, -1.82, 0.32, 0.06, 0.02, '#8a5a2f');
  b.plate(wx - 0.5, wy - 0.05, -1.82, 0.26, 0.34, 0.02, '#ffffff', {
    outline: [
      [-0.5, -0.5],
      [0.5, -0.5],
      [-0.1, 0.5],
    ],
    motion: 'sway',
  });
  for (const [x, w] of [
    [wx - 1.25, 0.12],
    [wx + 1.25, 0.12],
    [wx, 0.08],
  ] as const)
    b.box(x, wy - 0.05, -1.8, w, 1.36, 0.08, '#2f8f9d');
  b.box(wx, wy + 0.65, -1.8, 2.62, 0.12, 0.08, '#2f8f9d');
  b.box(wx, wy - 0.72, -1.76, 2.7, 0.08, 0.18, '#2f8f9d');

  // Shelf of salvage jars.
  b.box(1.9, 2.15, -1.7, 2.3, 0.07, 0.34, WOOD);
  for (const [i, [color, h]] of (
    [
      ['#5fb3a3', 0.42],
      ['#f2c14e', 0.34],
      ['#d9a441', 0.46],
      ['#9b8f80', 0.3],
    ] as const
  ).entries()) {
    const x = 1.05 + i * 0.55;
    b.disc(x, 2.19 + h / 2, -1.7, 0.3, h, 0.3, color, {
      clear: 0.25,
      rough: 0.15,
    });
    b.disc(x, 2.22 + h, -1.7, 0.27, 0.06, 0.27, '#b78952');
  }
  // A life ring and a coiled rope on the wall.
  b.ring(-3.55, 1.85, -1.8, 0.8, 0.16, 0.8, '#e4572e', { turn: [0, 90] });
  b.ring(-3.55, 1.85, -1.79, 0.82, 0.06, 0.82, '#ffffff', {
    turn: [0, 90],
  });
  // A hanging lantern that lights the bench.
  b.box(0.6, 3.1, -1.2, 0.03, 0.4, 0.03, INK);
  b.disc(0.6, 2.82, -1.2, 0.26, 0.2, 0.26, '#2f8f9d', { taper: 0.6 });
  b.ball(0.6, 2.66, -1.2, 0.2, 0.24, 0.2, '#ffe2a6', {
    glow: 0.6,
    motion: 'flicker',
    castShadow: false,
  });

  // A treasure chest washed up by the tide, holding Marlow’s pearl.
  const [cx, cz] = [-3.45, 1.85];
  b.box(cx, 0.22, cz, 0.8, 0.44, 0.5, '#8a5a2f');
  b.box(cx, 0.36, cz + 0.255, 0.82, 0.06, 0.02, '#c9a227', { metal: true });
  b.disc(cx, 0.5, cz - 0.12, 0.8, 0.08, 0.5, '#7a4a26', {
    turn: [0, -35, 90],
  });
  b.disc(cx - 0.15, 0.47, cz + 0.05, 0.16, 0.03, 0.16, '#e8bf3a', {
    metal: true,
  });
  b.disc(cx + 0.18, 0.48, cz + 0.08, 0.16, 0.03, 0.16, '#e8bf3a', {
    metal: true,
  });
  b.ball(cx + 0.02, 0.52, cz + 0.1, 0.14, 0.14, 0.14, '#fbf3ea', {
    rough: 0.1,
    glow: solved ? 0.4 : 0,
    id: 'pearl',
  });
  // A starfish and shells on the floor.
  b.plate(2.6, 0.02, 1.7, 0.44, 0.44, 0.03, '#f28c3a', {
    turn: [20, -90],
    outline: Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 + Math.PI / 2;
      const r = i % 2 ? 0.2 : 0.5;
      return [Math.cos(a) * r, Math.sin(a) * r] as const;
    }),
  });
  b.cone(1.9, 0.08, 1.85, 0.16, 0.16, 0.16, '#f3d8c4', { turn: [0, 0, 70] });
  b.ball(-2.3, 0.04, 1.8, 0.16, 0.08, 0.12, '#f7e1d0');

  // The lab bench, and Marlow’s barrel at its end.
  b.box(0, TOP - 0.05, 0, 6.6, 0.1, 1.7, WOOD, {
    print: { grid: [1, 4], face: 'top', ink: '#9c6f42' },
  });
  for (const x of [-3.1, 3.1])
    for (const z of [-0.7, 0.7])
      b.box(x, (TOP - 0.1) / 2, z, 0.1, TOP - 0.1, 0.1, WOOD_DARK);
  b.disc(BARREL[0], 0.4, BARREL[1], 0.7, 0.8, 0.7, '#9a6a3c', { taper: 0.9 });
  b.ring(BARREL[0], 0.62, BARREL[1], 0.7, 0.05, 0.7, '#5b4632');
  b.ring(BARREL[0], 0.18, BARREL[1], 0.74, 0.05, 0.74, '#5b4632');
}

/** Marlow on the barrel, turned towards the bench. */
function guide(b: Bench, outcome: ModelProps['outcome']) {
  b.solids.push(
    ...place(
      marlow(outcome === 'solved'),
      [BARREL[0], 0.8, BARREL[1]],
      1.15,
      35,
    ),
  );
}

const lit = (solids: Solid[], extra: Partial<Model3D> = {}): Model3D => ({
  solids,
  focus: [-0.3, 1.35, 0.1],
  distance: 6.2,
  sky: '#cfeaf2',
  horizon: '#fdf4e3',
  lighting: 'studio',
  lamps: [{ at: [0.6, 2.5, -0.8], color: '#ffe2b0', power: 1.4, reach: 5 }],
  shadowSpan: 4.5,
  ...extra,
});

function dissolve({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const time = dissolveTime(setup);
  const limit = Number(level.goal.limit);
  const done = tested && time <= limit;
  const heat = Number(setup.heat);
  const fine = setup.grains === 'fine';
  const stirred = setup.stir === 'stir';
  hut(b, outcome === 'solved');
  guide(b, outcome);

  // The hot plate: it only glows when it is warming the water above room heat.
  const bx = -0.85;
  b.box(bx, TOP + 0.06, 0, 1.2, 0.12, 1.0, '#4f5a64', { metal: true });
  b.disc(
    bx,
    TOP + 0.13,
    0,
    0.92,
    0.02,
    0.92,
    heat > 20 ? '#ff6a3d' : '#7d8790',
    {
      id: 'heater',
      glow: heat > 20 ? 0.2 + ((heat - 20) / 30) * 0.5 : 0,
    },
  );
  if (level.goal.top === 20)
    sign(b, [bx, TOP + 0.08, 0.62], [0.95, 0.3], 'Broken', {
      board: '#ffe7c2',
    });

  // The beaker of water and its sugar.
  const y0 = TOP + 0.14;
  b.disc(bx, y0 + 0.6, 0, 1.0, 1.2, 1.0, GLASS, { clear: 0.78, rough: 0.06 });
  b.ring(bx, y0 + 1.2, 0, 1.03, 0.04, 1.03, '#d4ecf3', { rough: 0.1 });
  b.disc(
    bx,
    y0 + 0.4,
    0,
    0.94,
    0.78,
    0.94,
    heat >= 40 ? WATER_WARM : WATER_COLD,
    {
      id: 'water',
      clear: 0.45,
      rough: 0.1,
    },
  );
  if (!done) {
    if (fine)
      spread(22, 0.36).forEach(([x, z], i) =>
        b.box(
          bx + x,
          y0 + 0.05 + (i % 3) * 0.05,
          z,
          0.07,
          0.07,
          0.07,
          '#ffffff',
          {
            id: `sugar${i}`,
            turn: [i * 37, 0],
          },
        ),
      );
    else
      spread(5, 0.26).forEach(([x, z], i) =>
        b.box(bx + x, y0 + 0.12, z, 0.21, 0.21, 0.21, '#ffffff', {
          id: `sugar${i}`,
          turn: [i * 23, 0],
        }),
      );
  }
  if (stirred) {
    // A wooden spoon in the water, and the swirl it makes.
    b.rod(bx + 0.12, y0 + 0.15, bx + 0.6, y0 + 1.75, 0.1, 0.07, '#8a5a2b');
    b.ball(bx + 0.1, y0 + 0.12, 0.1, 0.2, 0.1, 0.16, '#8a5a2b');
    b.ring(bx, y0 + 0.62, 0, 0.64, 0.03, 0.64, '#ffffff', {
      clear: 0.25,
      motion: 'pulse',
      castShadow: false,
    });
    b.ring(bx, y0 + 0.4, 0, 0.44, 0.03, 0.44, '#ffffff', {
      clear: 0.35,
      motion: 'pulse',
      castShadow: false,
    });
  }
  sign(
    b,
    [-2.45, TOP + 1.1, 0.05],
    [1.5, 0.66],
    `${fine ? 'Fine grains' : 'Large lumps'}\n${stirred ? 'Stirred' : 'Left still'}`,
    { letters: FAR, turn: FACE },
  );
  b.disc(-2.45, TOP + 0.38, 0.05, 0.06, 0.76, 0.06, WOOD_DARK);
  // The sugar tin the learner chose from.
  b.disc(-2.45, TOP + 0.03, 0.05, 0.4, 0.06, 0.4, '#c94f4f');

  // The thermometer: its red column rises in proportion to the temperature.
  const tx = 0.35;
  const column = (heat / 50) * 1.2;
  b.box(tx, TOP + 0.04, 0, 0.36, 0.08, 0.3, WOOD_DARK);
  b.disc(tx, TOP + 0.85, 0, 0.13, 1.45, 0.13, GLASS, {
    clear: 0.6,
    rough: 0.08,
  });
  b.ball(tx, TOP + 0.2, 0, 0.24, 0.24, 0.24, '#c23b32', { rough: 0.3 });
  b.disc(tx, TOP + 0.28 + column / 2, 0, 0.065, column, 0.065, '#c23b32', {
    id: 'mercury',
  });
  for (let t = 0; t <= 5; t++)
    b.box(tx + 0.09, TOP + 0.28 + (t / 5) * 1.2, 0.02, 0.07, 0.015, 0.02, INK);
  sign(b, [tx, TOP + 1.85, 0], [0.95, 0.34], `${heat} °C`);

  // The stopwatch: “?” until the experiment is run.
  const sx = 1.85;
  b.disc(sx, TOP + 1.0, 0, 1.42, 0.16, 1.42, '#01304c', { turn: [0, 90] });
  b.disc(sx, TOP + 1.0, 0.06, 1.24, 0.08, 1.24, '#ffffff', { turn: [0, 90] });
  b.disc(sx, TOP + 1.79, 0, 0.16, 0.14, 0.16, '#01304c');
  b.disc(sx, TOP + 1.89, 0, 0.3, 0.06, 0.3, '#c98500', { metal: true });
  b.box(sx, TOP + 0.15, 0, 0.6, 0.3, 0.3, '#01304c');
  b.box(
    sx,
    TOP + 1.12,
    0.11,
    0.86,
    0.44,
    0.02,
    done ? '#dff5e1' : tested ? '#fde2d8' : '#ffffff',
    {
      id: 'clock-face',
      print: { text: tested ? String(time) : '?', letters: 0.4, ink: INK },
    },
  );
  b.box(sx, TOP + 0.78, 0.11, 0.9, 0.26, 0.02, '#ffffff', {
    print: { text: 'seconds', letters: LETTERS, ink: INK },
  });
  sign(b, [sx, TOP + 2.35, 0], [2.05, 0.36], `Limit: ${limit} seconds`, {
    board: '#fff3d6',
  });

  // The story’s visitors: bees waiting for sugar water, or sleeping seal pups.
  if (level.goal.quiet) seals(b);
  else if (limit === 15 || limit === 20) bees(b);
  return lit(b.solids);
}

/** Two baby seals asleep in a basket on the floor, so nobody stirs. */
function seals(b: Bench) {
  const [x, z] = [-1.75, 1.6];
  b.disc(x, 0.12, z, 1.3, 0.24, 0.8, '#c79a63', { taper: 1.15, rough: 0.95 });
  b.ring(x, 0.25, z, 1.42, 0.07, 0.9, '#a87a48');
  for (const [i, side] of [-1, 1].entries()) {
    const sx = x + side * 0.28;
    b.pill(sx, 0.34, z, 0.28, 0.5, 0.26, '#d7dde2', {
      turn: [side * 20, 0, 90],
      id: `seal${i}`,
    });
    b.ball(sx + side * 0.22, 0.4, z + 0.06, 0.24, 0.22, 0.22, '#e3e8ec', {
      id: `seal-head${i}`,
    });
    b.box(sx + side * 0.22, 0.43, z + 0.17, 0.12, 0.015, 0.02, INK);
    b.ball(sx + side * 0.3, 0.39, z + 0.15, 0.05, 0.04, 0.04, INK);
  }
  b.disc(x + 1.0, 0.2, z, 0.05, 0.4, 0.05, WOOD_DARK);
  sign(b, [x + 1.0, 0.42, z + 0.04], [0.75, 0.34], 'Shh!', {
    board: '#e8f1ff',
  });
}

/** Two bees by the window, waiting for their sugar water. */
function bees(b: Bench) {
  for (const [x, y, z, yaw] of [
    [-2.7, 2.45, -1.3, 20],
    [-2.25, 2.7, -1.1, -15],
  ] as const) {
    const parts = bench();
    parts.ball(0, 0, 0, 0.78, 0.6, 0.58, '#f2b01e', { rough: 0.8 });
    for (const [bx, size] of [
      [-0.16, 0.56],
      [0.16, 0.52],
    ] as const)
      parts.ring(bx, 0, 0, size, 0.09, size, '#2b2118', { turn: [0, 0, 90] });
    parts.ball(-0.42, 0.04, 0, 0.36, 0.38, 0.38, '#2b2118');
    for (const side of [-1, 1])
      parts.ball(-0.02, 0.38, side * 0.28, 0.38, 0.05, 0.56, '#d8eefa', {
        clear: 0.3,
        rough: 0.1,
        turn: [0, side * -28, 0],
      });
    b.solids.push(...place(parts.solids, [x, y, z], 0.32, yaw));
  }
}

function mass({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const total = level.goal.total;
  const reading = Number(setup.reading);
  const solidMass = Number(level.goal.solid);
  const water = total === undefined ? Number(level.goal.water) : reading;
  const made = water + solidMass;
  const other = total === undefined ? reading : Number(total);
  // As in the flat picture the beam tips a quarter of a degree per gram of
  // difference, up to 12 degrees, but at least 6 so that any difference shows.
  const gap = made - other;
  const tilt =
    tested && gap !== 0
      ? Math.sign(gap) * Math.min(12, Math.max(6, Math.abs(gap) / 4))
      : 0;
  const name = String(level.goal.name);
  hut(b, outcome === 'solved');
  guide(b, outcome);

  // The beam balance: it stays level until the test, then the heavier side
  // goes down, as in the flat picture.
  const py = TOP + 1.95;
  const arm = 1.5;
  const hang = 1.1;
  const z0 = -0.15;
  const a = (tilt * Math.PI) / 180;
  b.box(0, TOP + 0.05, z0, 1.2, 0.1, 0.62, '#33475a', { metal: true });
  b.disc(0, TOP + 0.13, z0, 0.5, 0.06, 0.5, '#c98500', { metal: true });
  b.disc(0, (TOP + py) / 2, z0, 0.15, py - TOP, 0.15, '#33475a', {
    metal: true,
  });
  b.box(0, py, z0, 2 * arm + 0.2, 0.1, 0.12, '#c98500', {
    id: 'beam',
    metal: true,
    turn: [0, 0, tilt],
  });
  b.ball(0, py, z0, 0.22, 0.22, 0.22, '#33475a', { metal: true });
  // The pointer hangs from the pivot and swings with the beam.
  b.box(
    Math.sin(a) * 0.3,
    py - Math.cos(a) * 0.3,
    z0 + 0.1,
    0.04,
    0.5,
    0.03,
    '#c23b32',
    { id: 'pointer', turn: [0, 0, tilt] },
  );
  b.box(0, py - 0.58, z0 + 0.09, 0.56, 0.1, 0.02, '#ffffff', {
    print: { grid: [5, 1], ink: INK },
  });
  b.box(0, py - 0.58, z0 + 0.1, 0.03, 0.14, 0.02, INK);
  for (const side of [-1, 1]) {
    const ex = side * arm * Math.cos(a);
    const ey = py + side * arm * Math.sin(a);
    const pan = ey - hang;
    for (const [dx, dz] of [
      [-0.42, 0],
      [0.42, 0],
    ] as const)
      b.rod(ex, ey, ex + dx, pan + 0.03, z0 + dz, 0.018, '#5d7687');
    b.disc(ex, pan, z0, 0.95, 0.05, 0.95, '#9aa3ad', {
      id: `pan${side}`,
      metal: true,
    });
    if (side < 0) {
      // The jar of solution: water height in proportion to its mass, with the
      // dissolved solid still in it as specks too small to pick out.
      const h = (water / 160) * 0.48;
      b.disc(ex, pan + 0.3, z0, 0.5, 0.55, 0.5, GLASS, {
        id: 'jar',
        clear: 0.72,
        rough: 0.06,
      });
      b.ring(ex, pan + 0.57, z0, 0.52, 0.03, 0.52, '#d4ecf3', {
        id: 'jar-rim',
      });
      b.disc(ex, pan + 0.04 + h / 2, z0, 0.46, h, 0.46, WATER_COLD, {
        id: 'solution',
        clear: 0.3,
      });
      spread(10, 0.17).forEach(([x, z], i) =>
        b.ball(
          ex + x,
          pan + 0.08 + ((i * 0.37) % 1) * (h - 0.08),
          z0 + z,
          0.04,
          0.04,
          0.04,
          '#ffffff',
          { id: `speck${i}`, castShadow: false },
        ),
      );
    } else {
      // Brass weights, 10 g each, stacked to the mass on this side.
      for (let i = 0; i < other / 10; i++)
        b.disc(
          ex,
          pan + 0.045 + i * 0.036,
          z0,
          0.42,
          0.032,
          0.42,
          i % 2 ? '#d4ad35' : '#c9a227',
          { id: `weight${i}`, metal: true },
        );
    }
  }
  // Labels hang on the front of the bench, under each pan, so nothing hides
  // the balance.
  apron(
    b,
    -arm,
    [1.8, 0.66],
    `${water} g water\n+ ${solidMass} g ${name}`,
    '#fff8ec',
    0.26,
  );
  apron(b, arm - 0.1, [2.0, 0.36], `Weights: ${other} g`, '#fff3d6');
  sign(
    b,
    [0, py + 0.5, z0],
    [2.3, 0.38],
    !tested ? 'Will it balance?' : made === other ? 'Balanced' : 'Not balanced',
    { board: !tested ? '#fff8ec' : made === other ? '#dff5e1' : '#fde2d8' },
  );
  // Where the learner says the dissolved solid is.
  const label = NAMES[name] ?? name[0].toUpperCase() + name.slice(1);
  sign(
    b,
    [-2.85, TOP + 1.78, -0.35],
    [1.5, 0.66],
    `${label}:\n${setup.where === 'mixed' ? 'still there' : 'gone'}`,
    { board: '#e8f6f8', letters: FAR, turn: FACE },
  );
  b.disc(-2.85, TOP + 0.72, -0.35, 0.06, 1.44, 0.06, WOOD_DARK);
  b.disc(-2.85, TOP + 0.02, -0.35, 0.34, 0.04, 0.34, WOOD_DARK);
  return lit(b.solids, { focus: [-0.3, 1.45, 0.1] });
}

/** A label hung on the front edge of the bench, centred at x. */
function apron(
  b: Bench,
  x: number,
  size: readonly [number, number],
  text: string,
  board = '#fff8ec',
  letters = LETTERS,
) {
  sign(b, [x, TOP - 0.08 - size[1] / 2, 0.92], size, text, {
    board,
    letters,
  });
}

/** A heap of one material, as it looks in a jar or a dish. */
function heap(
  b: Bench,
  solid: string,
  x: number,
  y: number,
  z: number,
  id: string,
  s = 1,
) {
  const color = LOOKS[solid];
  if (solid === 'pebbles')
    for (const [i, [dx, dz, r]] of (
      [
        [-0.09, 0, 0.17],
        [0.09, 0.03, 0.15],
        [0, -0.08, 0.13],
      ] as const
    ).entries())
      b.ball(
        x + dx * s,
        y + r * 0.4 * s,
        z + dz * s,
        r * s,
        r * 0.8 * s,
        r * 0.9 * s,
        i % 2 ? '#a89c8c' : color,
        {
          id: `${id}-${i}`,
          rough: 0.8,
        },
      );
  else if (solid === 'iron') {
    b.ball(x, y + 0.03 * s, z, 0.3 * s, 0.1 * s, 0.26 * s, color, {
      id: `${id}-0`,
      metal: true,
      rough: 0.7,
    });
    for (const i of [1, 2])
      b.box(
        x + (i - 1.5) * 0.12 * s,
        y + 0.08 * s,
        z + 0.03 * s,
        0.12 * s,
        0.02 * s,
        0.02 * s,
        color,
        {
          id: `${id}-${i}`,
          metal: true,
          turn: [i * 70, 0, 18],
        },
      );
  } else if (solid === 'sand')
    b.ball(x, y + 0.04 * s, z, 0.34 * s, 0.14 * s, 0.3 * s, color, {
      id: `${id}-0`,
      rough: 0.95,
    });
  else {
    // Dry salt: a little white heap with cube crystals on it.
    b.ball(x, y + 0.03 * s, z, 0.28 * s, 0.1 * s, 0.24 * s, color, {
      id: `${id}-0`,
      rough: 0.5,
    });
    for (const i of [1, 2])
      b.box(
        x + (i - 1.5) * 0.1 * s,
        y + 0.09 * s,
        z,
        0.06 * s,
        0.06 * s,
        0.06 * s,
        color,
        {
          id: `${id}-${i}`,
          turn: [i * 30, 20],
          rough: 0.3,
        },
      );
  }
}

/** The learner’s chosen tool for a step, standing on the bench at x. */
function tool(b: Bench, step: string, x: number, z: number, n: number) {
  const id = `tool${n}`;
  const y = TOP;
  if (step === 'magnet') {
    for (const side of [-1, 1]) {
      b.box(x + side * 0.15, y + 0.3, z, 0.12, 0.42, 0.12, '#d63a2f', {
        id: `${id}-leg${side}`,
      });
      b.box(x + side * 0.15, y + 0.05, z, 0.125, 0.1, 0.125, '#c7ccd1', {
        id: `${id}-tip${side}`,
        metal: true,
      });
    }
    b.box(x, y + 0.56, z, 0.42, 0.12, 0.12, '#d63a2f', { id: `${id}-top` });
  } else if (step === 'sieve') {
    b.disc(x, y + 0.1, z, 0.55, 0.2, 0.55, '#5fb3a3', {
      id: `${id}-bowl`,
      taper: 1.3,
    });
    b.ring(x, y + 0.24, z, 0.66, 0.05, 0.66, '#9aa3ad', {
      id: `${id}-rim`,
      metal: true,
    });
    b.disc(x, y + 0.23, z, 0.6, 0.01, 0.6, '#c7ccd1', {
      id: `${id}-mesh`,
      metal: true,
      clear: 0.35,
    });
    b.box(x + 0.45, y + 0.25, z, 0.3, 0.04, 0.05, '#8a5a2b', {
      id: `${id}-handle`,
    });
  } else if (step === 'water') {
    b.disc(x, y + 0.25, z, 0.42, 0.5, 0.42, GLASS, {
      id: `${id}-jug`,
      clear: 0.7,
      taper: 0.85,
    });
    b.disc(x, y + 0.19, z, 0.38, 0.36, 0.38, WATER_COLD, {
      id: `${id}-water`,
      clear: 0.3,
    });
    b.ring(x - 0.22, y + 0.3, z, 0.24, 0.04, 0.24, GLASS, {
      id: `${id}-handle`,
      turn: [0, 90],
    });
    b.rod(x + 0.05, y + 0.1, x + 0.2, y + 0.7, z, 0.04, '#8a5a2b');
  } else if (step === 'filter') {
    b.disc(x, y + 0.2, z, 0.4, 0.4, 0.4, GLASS, {
      id: `${id}-flask`,
      clear: 0.7,
      taper: 0.55,
    });
    b.disc(x, y + 0.46, z, 0.06, 0.18, 0.06, GLASS, {
      id: `${id}-stem`,
      clear: 0.5,
    });
    b.cone(x, y + 0.7, z, 0.56, 0.42, 0.56, GLASS, {
      id: `${id}-funnel`,
      clear: 0.6,
      turn: [0, 180],
    });
    b.cone(x, y + 0.74, z, 0.46, 0.32, 0.46, '#ffffff', {
      id: `${id}-paper`,
      turn: [0, 180],
      rough: 0.95,
    });
  } else {
    // Evaporating dish on a stand over a small burner flame.
    b.disc(x, y + 0.06, z, 0.3, 0.12, 0.3, '#33475a', {
      id: `${id}-burner`,
      metal: true,
    });
    b.cone(x, y + 0.24, z, 0.14, 0.24, 0.14, '#ff9a3d', {
      id: `${id}-flame`,
      glow: 0.7,
      motion: 'flicker',
      castShadow: false,
    });
    b.ring(x, y + 0.44, z, 0.56, 0.04, 0.56, '#5d7687', {
      id: `${id}-stand`,
      metal: true,
    });
    b.disc(x, y + 0.5, z, 0.54, 0.1, 0.54, '#ffffff', {
      id: `${id}-dish`,
      taper: 1.5,
    });
    for (const side of [-1, 1])
      b.box(x + side * 0.26, y + 0.22, z, 0.03, 0.44, 0.03, '#5d7687', {
        metal: true,
      });
  }
}

/**
 * What is in the mixture jar, all jumbled together: a mound of the finest
 * solid with pieces of the others through it. Salt in water is dissolved, so
 * it shows only as specks spread through the water.
 */
function jarMix(
  b: Bench,
  solids: readonly string[],
  water: boolean,
  x: number,
  z: number,
) {
  const dissolved = water && solids.includes('salt');
  const dry = solids.filter((solid) => !(solid === 'salt' && water));
  const base = ['sand', 'salt', 'iron'].find((solid) => dry.includes(solid));
  const R = 0.4;
  const H = 0.16;
  const surface = (dx: number, dz: number) =>
    TOP + 0.02 + H * Math.sqrt(Math.max(0, 1 - (dx * dx + dz * dz) / (R * R)));
  if (base)
    b.ball(x, TOP + 0.02, z, 2 * R, 2 * H, 2 * R, LOOKS[base], {
      id: 'jar-mound',
      rough: 0.95,
      metal: base === 'iron',
    });
  for (const solid of dry) {
    if (solid === base) continue;
    const n = solid === 'pebbles' ? 4 : 8;
    const r = solid === 'pebbles' ? 0.3 : 0.32;
    const offset = ['iron', 'pebbles', 'sand', 'salt'].indexOf(solid) + 1;
    spread(n, r, offset).forEach(([dx, dz], i) => {
      const y = base ? surface(dx, dz) : TOP + 0.02;
      const id = `jar-${solid}-${i}`;
      if (solid === 'pebbles')
        b.ball(
          x + dx,
          y + 0.05,
          z + dz,
          0.2,
          0.15,
          0.17,
          i % 2 ? '#a89c8c' : LOOKS.pebbles,
          {
            id,
            rough: 0.8,
          },
        );
      else if (solid === 'iron')
        b.box(x + dx, y + 0.01, z + dz, 0.1, 0.02, 0.02, LOOKS.iron, {
          id,
          metal: true,
          turn: [i * 47, 0, 10],
        });
      else if (solid === 'salt')
        b.box(x + dx, y + 0.02, z + dz, 0.05, 0.05, 0.05, LOOKS.salt, {
          id,
          turn: [i * 31, 20],
        });
      else
        b.ball(x + dx, y + 0.01, z + dz, 0.12, 0.05, 0.1, LOOKS.sand, {
          id,
          rough: 0.95,
        });
    });
  }
  if (dissolved)
    spread(12, 0.36).forEach(([dx, dz], i) =>
      b.ball(
        x + dx,
        TOP + 0.24 + ((i * 0.41) % 1) * 0.52,
        z + dz,
        0.045,
        0.045,
        0.045,
        '#ffffff',
        { id: `jar-salt-${i}`, castShadow: false },
      ),
    );
}

function split({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const { piles, left, wet } = separate(level, setup);
  const mix = items(level.goal.mix);
  const inJar = tested ? (wet ? left : []) : mix;
  const water = tested ? wet : level.goal.wet === 'yes';
  const shown = tested ? piles.map((pile) => [...pile]) : [];
  // Once the water has gone, whatever is left in the jar is a pile as well.
  const all = tested && !wet && left.length ? [...shown, [...left]] : shown;
  hut(b, outcome === 'solved');
  guide(b, outcome);

  // The mixture jar.
  const jx = -2.45;
  b.disc(jx, TOP + 0.56, 0.05, 0.95, 1.12, 0.95, GLASS, {
    clear: 0.8,
    rough: 0.06,
  });
  b.ring(jx, TOP + 1.12, 0.05, 0.98, 0.04, 0.98, '#d4ecf3');
  if (water)
    b.disc(jx, TOP + 0.42, 0.05, 0.89, 0.78, 0.89, WATER_COLD, {
      id: 'jar-water',
      clear: 0.4,
      rough: 0.1,
    });
  jarMix(b, inJar, water, jx, 0.05);
  apron(
    b,
    jx,
    [1.5, 0.66],
    `${tested ? 'At the end' : 'Mixture'}\n${water ? 'with water' : 'dry'}`,
    '#e8f6f8',
    FAR,
  );

  // The plan: each chosen step’s tool along the back of the bench, its
  // number and name on a card above it.
  const steps = stepsOf(setup);
  // The far cards are wider with bigger letters, so every card reads about
  // the same size on screen; each stays over its own tool.
  const CARDS = [
    { x: -1.55, width: 1.5, letters: FAR },
    { x: -0.15, width: 1.3, letters: 0.25 },
    { x: 1.15, width: 1.2, letters: LETTERS },
    { x: 2.35, width: 1.2, letters: LETTERS },
  ] as const;
  steps.forEach((step, i) => {
    tool(b, step, -1.5 + i * 1.3, -0.42, i);
    const card = CARDS[i];
    sign(
      b,
      [card.x, TOP + 1.52, -0.42],
      [card.width, 0.74],
      `Step ${i + 1}\n${TOOL_NAMES[step]}`,
      { letters: card.letters },
    );
  });

  // A dish for each pile along the front, labelled on the bench’s edge.
  const count = tested ? all.length : mix.length;
  const gap = count <= 2 ? 1.75 : 1.0;
  const x0 = 0.35 - ((count - 1) * gap) / 2;
  for (let i = 0; i < count; i++) {
    const x = x0 + i * gap;
    b.disc(x, TOP + 0.025, 0.4, 0.82, 0.05, 0.66, '#ffffff', {
      id: `dish${i}`,
      rough: 0.3,
    });
    b.ring(x, TOP + 0.05, 0.4, 0.84, 0.04, 0.68, '#8fa3b0', { id: `rim${i}` });
  }
  if (tested)
    all.forEach((pile, i) => {
      const x = x0 + i * gap;
      pile.forEach((solid, k) =>
        heap(
          b,
          solid,
          x + (k - (pile.length - 1) / 2) * 0.22,
          TOP + 0.05,
          0.4 + (k % 2) * 0.06,
          `pile${i}-${solid}`,
          pile.length > 1 ? 0.85 : 1.25,
        ),
      );
      const names = pile.map((solid, k) =>
        k ? NAMES[solid].toLowerCase() : NAMES[solid],
      );
      apron(
        b,
        x,
        [gap - 0.12, pile.length > 1 ? 0.62 : 0.36],
        names.join(count <= 2 ? ', ' : '\n'),
        pile.length > 1 ? '#fde2d8' : '#ffffff',
      );
    });
  else
    apron(
      b,
      0.35,
      [3.0, 0.62],
      `Make ${mix.length} separate piles:\n${mix.map((solid) => NAMES[solid].toLowerCase()).join(', ')}`,
      '#fff3d6',
    );
  return lit(b.solids);
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'dissolve') return dissolve(props);
  if (props.level.mode === 'mass') return mass(props);
  return split(props);
}
