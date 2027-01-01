import {
  OBJECTS,
  circuit,
  circuitTown,
  glowReading,
} from '@studytomy/game-engine/circuit-town';
import { items } from '@studytomy/game-engine/level';
import type { Level, Setup } from '@studytomy/game-engine/types';
import type { Lamp, Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Lights On in Circuit Town in 3D: a tiny model town on a wooden tabletop at
 * festival sunset, where Lumi the firefly helps wire its street lamps.
 * Circuits are drawn as one loop on the table with the cells, lamps, switch
 * and gap piece the learner set, and a festival board shows the glow meter
 * as a bar from 0 to 3 (the game's simple model: cells shared between lamps).
 */

type Bench = ReturnType<typeof bench>;

const INK = '#172b3a';
const WIRE = '#a85a26';
const WIRE_LIT = '#f0a35e';
const TABLE = '#c99a64';
const TABLE_LINE = '#b1814e';
const BULB_GLOW = '#ffd84d';
const CELL = '#33475a';
const GOLD = '#f2b01e';
const HOLDER = '#8fa3b0';
const POST = '#2f5d50';
const BOARD = '#2b3a55';

/** Piece colours from the flat picture. */
const COLOURS: Readonly<Record<string, string>> = {
  copper: '#c8743a',
  spoon: '#b7c3cc',
  foil: '#d5dde2',
  key: '#a9b5be',
  straw: '#ef7fa0',
  ruler: '#f0c33c',
  stick: '#a97b4b',
  band: '#8a5bb0',
  rod: '#cfeef5',
};
const METALS = new Set(['copper', 'spoon', 'foil', 'key']);

/** The words a control shows for a value, such as “Dry your hands first”. */
function optionLabel(level: Level, setup: Setup, key: string) {
  const control = circuitTown
    .controls(level, setup)
    .find((item) => item.key === key);
  if (control?.kind !== 'choice') return String(setup[key]);
  return (
    control.options.find((option) => option.value === setup[key])?.label ??
    String(setup[key])
  );
}

/**
 * A label card leaning back on the table like a place card, so it reads from
 * the camera without hiding the circuit behind it.
 */
function card(
  b: Bench,
  [x, z]: readonly [number, number],
  [w, h]: readonly [number, number],
  text: string,
  {
    letters = 0.27,
    ink = INK,
    board = '#fff8ec',
    tilt = 62,
  }: { letters?: number; ink?: string; board?: string; tilt?: number } = {},
) {
  const t = (tilt * Math.PI) / 180;
  const y = 0.04 + (Math.cos(t) * (h + 0.1)) / 2;
  // The frame sits just behind the board, along the board's own facing.
  const [ny, nz] = [Math.sin(t), Math.cos(t)];
  b.box(x, y - ny * 0.03, z - nz * 0.03, w + 0.1, h + 0.1, 0.05, '#8a5a2f', {
    turn: [0, -tilt],
  });
  b.box(x, y, z, w, h, 0.05, board, {
    turn: [0, -tilt],
    print: { text, ink, letters },
    rough: 0.85,
  });
}

/** Lumi: a round firefly with a glowing tail, big eyes and a red scarf, facing +z. */
function lumi(): Solid[] {
  const b = bench();
  b.ball(0, 0.3, -0.2, 0.44, 0.42, 0.52, '#fff07a', {
    id: 'lumi-tail',
    glow: 0.65,
    motion: 'pulse',
  });
  b.ring(0, 0.32, -0.03, 0.4, 0.05, 0.4, '#e0b93a', {
    id: 'lumi-band',
    turn: [0, 90, 0],
  });
  b.ball(0, 0.38, 0.05, 0.34, 0.34, 0.32, '#34466e', { id: 'lumi-body' });
  b.ring(0, 0.5, 0.08, 0.34, 0.07, 0.32, '#e2553d', { id: 'lumi-scarf' });
  b.box(0.1, 0.42, 0.23, 0.07, 0.16, 0.03, '#e2553d', {
    id: 'lumi-scarf-end',
    turn: [0, 0, -12],
  });
  b.ball(0, 0.66, 0.12, 0.42, 0.4, 0.38, '#46598a', { id: 'lumi-head' });
  for (const side of [-1, 1]) {
    b.ball(side * 0.095, 0.69, 0.28, 0.14, 0.16, 0.07, '#ffffff', {
      id: `lumi-eye${side}`,
      rough: 0.3,
    });
    b.ball(side * 0.09, 0.68, 0.315, 0.075, 0.09, 0.03, INK, {
      id: `lumi-pupil${side}`,
      rough: 0.2,
    });
    b.ball(side * 0.075, 0.71, 0.33, 0.028, 0.028, 0.01, '#ffffff', {
      id: `lumi-shine${side}`,
    });
    b.ball(side * 0.16, 0.6, 0.26, 0.07, 0.045, 0.02, '#ff9bb0', {
      id: `lumi-cheek${side}`,
    });
    b.disc(side * 0.09, 0.92, 0.1, 0.022, 0.28, 0.022, '#2a3550', {
      id: `lumi-antenna${side}`,
      turn: [0, 0, -side * 22],
    });
    b.ball(side * 0.145, 1.05, 0.1, 0.08, 0.08, 0.08, '#d8ff6a', {
      id: `lumi-tip${side}`,
      glow: 0.6,
    });
    b.ball(side * 0.27, 0.56, -0.12, 0.46, 0.06, 0.24, '#dff3ff', {
      id: `lumi-wing${side}`,
      clear: 0.45,
      rough: 0.12,
      turn: [side * 22, 0, side * 28],
    });
    b.ball(side * 0.22, 0.44, -0.18, 0.32, 0.05, 0.18, '#dff3ff', {
      id: `lumi-wing-low${side}`,
      clear: 0.45,
      rough: 0.12,
      turn: [side * 30, 0, side * -8],
    });
  }
  b.box(0, 0.58, 0.29, 0.07, 0.018, 0.02, INK, { id: 'lumi-smile' });
  return b.solids;
}

/** A wire along x or z at table height. */
function wire(
  b: Bench,
  [x1, z1]: readonly [number, number],
  [x2, z2]: readonly [number, number],
  color: string,
  y = 0.05,
) {
  const w = Math.abs(x2 - x1);
  const d = Math.abs(z2 - z1);
  if (w + d < 0.005) return;
  b.box((x1 + x2) / 2, y, (z1 + z2) / 2, w + 0.06, 0.06, d + 0.06, color, {
    rough: 0.45,
  });
}

/** A 1.5-volt cell lying down, its + end (gold cap and button) towards -z or -x. */
function cell(
  b: Bench,
  x: number,
  z: number,
  key: string,
  along: 'z' | 'x',
  length = 0.42,
) {
  const turn: Solid['turn'] = along === 'z' ? [0, 90, 0] : [0, 0, 90];
  const at = (t: number): [number, number] =>
    along === 'z' ? [x, z + t] : [x + t, z];
  const y = 0.115;
  b.disc(...spread(at(0.03), y), 0.21, length - 0.06, 0.21, CELL, {
    id: `${key}-body`,
    turn,
  });
  b.disc(...spread(at(-length / 2 + 0.07), y), 0.215, 0.12, 0.215, GOLD, {
    id: `${key}-cap`,
    turn,
  });
  b.disc(...spread(at(-length / 2), y), 0.08, 0.05, 0.08, '#d9dfe4', {
    id: `${key}-button`,
    turn,
    metal: true,
  });
}
const spread = ([x, z]: [number, number], y: number) => [x, y, z] as const;

/** A bulb in a glass globe; glow is the game's glow value (0 when off). */
function bulb(
  b: Bench,
  x: number,
  y: number,
  z: number,
  glow: number,
  key: string,
  size = 0.26,
) {
  const lit = glow > 0;
  const g = Math.min(glow, 3);
  b.ball(x, y, z, size, size, size, lit ? '#ffe98a' : '#eef2f5', {
    id: `${key}-globe`,
    clear: lit ? 0.15 : 0.45,
    rough: 0.1,
    glow: lit ? 0.22 + g * 0.14 : 0,
  });
  b.ring(
    x,
    y - size * 0.05,
    z,
    size * 0.34,
    0.018,
    size * 0.34,
    lit ? '#ff9a2e' : INK,
    {
      id: `${key}-filament`,
      turn: [0, 90, 0],
      glow: lit ? 0.8 : 0,
    },
  );
  b.disc(x, y - size * 0.55, z, size * 0.48, size * 0.3, size * 0.48, HOLDER, {
    id: `${key}-cap`,
    metal: true,
  });
  // The halo grows with the glow, as in the flat picture.
  const halo = lit ? size * (1.35 + g * 0.55) : 0.001;
  b.ball(x, y, z, halo, halo, halo, BULB_GLOW, {
    id: `${key}-halo`,
    clear: 0.78,
    glow: 0.55,
    castShadow: false,
  });
}

/** One object from the testing box, lying along x with its middle at the origin given. */
function piece(
  b: Bench,
  id: string,
  x: number,
  y: number,
  z: number,
  long = 0.86,
) {
  const color = COLOURS[id];
  const metal = METALS.has(id);
  const s = long / 0.86;
  if (id === 'copper') {
    // A bent copper wire.
    const points = [-0.43, -0.22, 0, 0.22, 0.43].map(
      (t, i) => [x + t * s, z + (i % 2 ? 0.06 : -0.06) * s] as const,
    );
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, z1] = points[i];
      const [x2, z2] = points[i + 1];
      const angle = (Math.atan2(-(z2 - z1), x2 - x1) * 180) / Math.PI;
      b.box(
        (x1 + x2) / 2,
        y + 0.02,
        (z1 + z2) / 2,
        Math.hypot(x2 - x1, z2 - z1) + 0.04,
        0.055,
        0.055,
        color,
        {
          turn: [angle, 0],
          metal,
        },
      );
    }
    return;
  }
  if (id === 'spoon') {
    b.box(x - 0.12 * s, y + 0.02, z, 0.6 * s, 0.03, 0.08 * s, color, { metal });
    b.ball(x + 0.28 * s, y + 0.035, z, 0.3 * s, 0.07, 0.19 * s, color, {
      metal,
    });
    return;
  }
  if (id === 'key') {
    b.ring(x - 0.3 * s, y + 0.025, z, 0.24 * s, 0.045, 0.24 * s, color, {
      metal,
    });
    b.box(x + 0.08 * s, y + 0.025, z, 0.52 * s, 0.04, 0.07 * s, color, {
      metal,
    });
    b.box(
      x + 0.22 * s,
      y + 0.025,
      z + 0.06 * s,
      0.06 * s,
      0.04,
      0.07 * s,
      color,
      { metal },
    );
    b.box(
      x + 0.32 * s,
      y + 0.025,
      z + 0.05 * s,
      0.06 * s,
      0.04,
      0.05 * s,
      color,
      { metal },
    );
    return;
  }
  if (id === 'foil') {
    // A crumpled strip of foil.
    [-0.28, 0, 0.28].forEach((t, i) =>
      b.box(x + t * s, y + 0.02, z, 0.31 * s, 0.025, 0.26 * s, color, {
        metal,
        rough: 0.4,
        turn: [i * 9 - 9, 0, (i - 1) * 7],
      }),
    );
    return;
  }
  if (id === 'band') {
    b.ring(x, y + 0.025, z, 0.84 * s, 0.045, 0.22 * s, color, { rough: 0.8 });
    return;
  }
  if (id === 'ruler') {
    b.box(x, y + 0.015, z, 0.86 * s, 0.03, 0.16 * s, color, {
      print: { grid: [16, 1], face: 'top', ink: INK },
    });
    return;
  }
  // Straw, stick and glass rod: long thin cylinders, thicker than the wire.
  const thick = id === 'stick' ? 0.12 : 0.1;
  b.disc(x, y + thick / 2, z, thick, 0.86 * s, thick, color, {
    turn: [0, 0, 90],
    taper: id === 'stick' ? 0.75 : 1,
    clear: id === 'rod' ? 0.45 : 0,
    rough: id === 'rod' ? 0.08 : id === 'stick' ? 0.9 : 0.4,
  });
  if (id === 'straw')
    for (const t of [-0.25, 0, 0.25])
      b.ring(
        x + t * s,
        y + thick / 2,
        z,
        thick + 0.006,
        0.025,
        thick + 0.006,
        '#ffffff',
        {
          turn: [0, 0, 90],
        },
      );
  if (id === 'stick') {
    // Knots and a little side twig, so it reads as wood.
    for (const t of [-0.22, 0.18])
      b.ball(
        x + t * s,
        y + thick * 0.55,
        z + 0.03,
        0.06,
        0.05,
        0.06,
        '#7a5230',
        { rough: 0.95 },
      );
    b.disc(x + 0.08 * s, y + thick / 2, z - 0.09, 0.04, 0.18, 0.04, color, {
      turn: [0, 90, 35],
      rough: 0.9,
    });
  }
}

/** Two crocodile clips that hold the gap piece. */
function clips(b: Bench, x: number, z: number, half: number) {
  b.box(x - half, 0.07, z, 0.13, 0.08, 0.1, '#d23b36', { rough: 0.5 });
  b.box(x + half, 0.07, z, 0.13, 0.08, 0.1, '#2b2f36', { rough: 0.5 });
}

/** A little model house with a pyramid roof, door and two windows. */
function house(
  b: Bench,
  x: number,
  z: number,
  w: number,
  h: number,
  wall: string,
  roof: string,
  window: string,
) {
  b.box(x, h / 2, z, w, h, w * 0.9, wall);
  b.cone(x, h + w * 0.28, z, w * 1.25, w * 0.56, w * 1.15, roof, {
    sides: 4,
    turn: [45, 0],
  });
  b.box(x, h * 0.2, z + w * 0.45 + 0.005, w * 0.22, h * 0.38, 0.02, '#7a4a2b');
  for (const side of [-1, 1])
    b.box(
      x + side * w * 0.26,
      h * 0.66,
      z + w * 0.45 + 0.005,
      w * 0.2,
      w * 0.2,
      0.02,
      window,
    );
}

/** The tabletop, the wall behind it with windows onto the sky, and the floor below. */
function tabletop(b: Bench, lit: boolean) {
  b.box(0, -1.62, -0.4, 14, 0.1, 9, '#8f6a45', { rough: 0.9 });
  b.box(0, 1.0, -2.75, 12, 5.3, 0.1, lit ? '#5a5478' : '#f3e2c4', {
    rough: 0.95,
  });
  b.box(0, -0.09, -0.2, 7.6, 0.18, 5.0, TABLE, {
    print: { grid: [1, 11], face: 'top', ink: TABLE_LINE },
    rough: 0.7,
  });
  for (const x of [-3.5, 3.5]) b.box(x, -0.85, 2.05, 0.2, 1.5, 0.2, '#9c6b3c');
  for (const x of [-3.1, 3.1]) {
    const y = 2.15;
    b.box(x, y, -2.68, 1.5, 1.2, 0.04, lit ? '#1f2a4d' : '#f7a66b', {
      glow: lit ? 0.05 : 0.25,
    });
    b.box(x, y - 0.3, -2.67, 1.5, 0.6, 0.04, lit ? '#2d3a66' : '#ffd29a', {
      glow: lit ? 0.05 : 0.3,
    });
    b.box(x, y, -2.64, 1.62, 0.08, 0.06, '#fff4e2');
    b.box(x, y, -2.64, 0.08, 1.32, 0.06, '#fff4e2');
    b.box(x, y - 0.66, -2.62, 1.8, 0.08, 0.14, '#fff4e2');
  }
  // The sun sets in one window; at night the moon is up instead.
  b.disc(
    3.35,
    lit ? 2.45 : 2.05,
    -2.655,
    0.32,
    0.02,
    0.32,
    lit ? '#f3f0d8' : '#ffef9a',
    {
      turn: [0, 90, 0],
      glow: 0.5,
      castShadow: false,
    },
  );
}

/** The houses of Circuit Town along the back of the table. */
function town(b: Bench) {
  house(b, -3.1, -1.85, 0.62, 0.62, '#f4d6a0', '#c0503f', '#3d4d6b');
  house(b, -2.3, -2.05, 0.7, 0.9, '#cfe6ef', '#3a78a8', '#3d4d6b');
  house(b, 2.3, -2.05, 0.66, 0.82, '#f6c9c4', '#7a5ea8', '#3d4d6b');
  house(b, 3.1, -1.85, 0.6, 0.58, '#d9ecc6', '#c0503f', '#3d4d6b');
  // Little round trees.
  for (const [x, z] of [
    [-2.75, -1.35],
    [2.75, -1.4],
  ] as const) {
    b.disc(x, 0.12, z, 0.06, 0.24, 0.06, '#7b5233');
    b.ball(x, 0.36, z, 0.32, 0.36, 0.32, '#4f9a54');
  }
}

/** A string of festival flags, swaying a little. */
function bunting(b: Bench, from: number, to: number, y: number, z: number) {
  const colours = ['#e2553d', '#f2b01e', '#3a9bd5', '#7bc05b', '#c86bb0'];
  const count = 9;
  b.box((from + to) / 2, y + 0.08, z, to - from, 0.015, 0.015, '#fff4e2');
  for (let i = 0; i < count; i++) {
    const x = from + ((i + 0.5) * (to - from)) / count;
    b.plate(x, y - 0.04, z, 0.2, 0.22, 0.02, colours[i % colours.length], {
      outline: [
        [-0.5, 0.5],
        [0.5, 0.5],
        [0, -0.5],
      ],
      motion: 'sway',
    });
  }
}

/** A landmark from the level's story, beside the loop. */
function landmark(b: Bench, id: string) {
  if (id === 'ct-circuit-2') {
    // The bandstand.
    const [x, z] = [-2.35, -1.0];
    b.disc(x, 0.06, z, 0.9, 0.12, 0.9, '#f4efe4', { sides: 6 });
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      b.disc(
        x + Math.cos(a) * 0.36,
        0.42,
        z + Math.sin(a) * 0.36,
        0.04,
        0.62,
        0.04,
        '#fff8ec',
      );
    }
    b.cone(x, 0.92, z, 1.0, 0.4, 1.0, '#c0503f', { sides: 6 });
    b.disc(x, 0.2, z, 0.18, 0.14, 0.18, '#3a78a8');
  }
  if (id === 'ct-circuit-3') {
    // The little bridge over a ribbon of stream.
    const [x, z] = [2.7, -0.55];
    b.box(x, 0.01, z, 0.5, 0.02, 1.1, '#4aa3cf', { rough: 0.15 });
    b.box(x - 0.3, 0.12, z, 0.34, 0.05, 0.36, '#b98a5b', { turn: [0, 0, 22] });
    b.box(x + 0.3, 0.12, z, 0.34, 0.05, 0.36, '#b98a5b', { turn: [0, 0, -22] });
    b.box(x, 0.19, z, 0.32, 0.05, 0.36, '#b98a5b');
    for (const side of [-1, 1])
      b.box(x, 0.3, z + side * 0.17, 0.9, 0.04, 0.03, '#7a4a2b');
  }
  if (id === 'ct-circuits-review') {
    // The clock tower.
    const [x, z] = [2.75, -0.7];
    b.box(x, 0.8, z, 0.5, 1.6, 0.5, '#e8d2a6');
    b.cone(x, 1.82, z, 0.72, 0.44, 0.72, '#3a78a8', {
      sides: 4,
      turn: [45, 0],
    });
    b.disc(x, 1.3, z + 0.26, 0.34, 0.03, 0.34, '#fff8ec', { turn: [0, 90, 0] });
    b.box(x, 1.35, z + 0.285, 0.025, 0.12, 0.01, INK);
    b.box(x + 0.04, 1.3, z + 0.285, 0.1, 0.022, 0.01, INK);
    b.box(x, 0.2, z + 0.26, 0.16, 0.34, 0.02, '#7a4a2b');
  }
  if (id === 'ct-bonus') {
    // The grand arch over the street lamps.
    for (const side of [-1, 1]) {
      b.box(side * 1.35, 0.6, -1.05, 0.22, 1.2, 0.22, '#f4efe4');
      b.disc(side * 1.35, 1.27, -1.05, 0.2, 0.14, 0.2, GOLD, { metal: true });
    }
    b.box(0, 1.27, -1.05, 2.9, 0.14, 0.2, '#f4efe4');
    b.ring(0, 1.27, -1.05, 1.0, 0.08, 0.2, '#c0503f', { turn: [0, 90, 0] });
  }
}

/** The circuit: one loop laid out on the table, as in the flat picture. */
function loop({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const made = circuit(level, setup);
  const tested = outcome !== 'none';
  const shown = tested ? made.glow : 0;
  const lit = shown > 0;
  const wireColour = lit ? WIRE_LIT : WIRE;
  const [x0, x1, zb, zf] = [-1.5, 1.5, -0.95, 0.35];

  tabletop(b, lit);
  town(b);
  landmark(b, level.id);

  // Cells on the left side, in a row, all facing the same way.
  const length = 0.38;
  const zc = -0.3;
  const stack = made.cells * length;
  const back = made.cells ? zc - stack / 2 : zc - 0.2;
  const front = made.cells ? zc + stack / 2 : zc + 0.2;
  for (let i = 0; i < made.cells; i++)
    cell(
      b,
      x0,
      zc + (i - (made.cells - 1) / 2) * length,
      `cell${i}`,
      'z',
      length,
    );
  if (!made.cells)
    for (const z of [back, front])
      b.disc(x0, 0.05, z, 0.03, 0.06, 0.03, '#e0a06a', {
        turn: [0, 90, 0],
        metal: true,
      });
  wire(b, [x0, zb], [x0, back], wireColour);
  wire(b, [x0, front], [x0, zf], wireColour);

  // The street lamps along the back.
  wire(b, [x0, zb], [x1, zb], wireColour);
  const lamps: Lamp[] = [];
  for (let i = 0; i < made.lamps; i++) {
    const x = (i - (made.lamps - 1) / 2) * 0.8;
    b.box(x, 0.07, zb, 0.24, 0.14, 0.24, HOLDER, {
      id: `lamp${i}-base`,
      metal: true,
    });
    b.disc(x, 0.43, zb, 0.07, 0.62, 0.07, POST, { id: `lamp${i}-post` });
    bulb(b, x, 0.97, zb, shown, `lamp${i}`, 0.34);
    b.cone(x, 1.22, zb, 0.3, 0.13, 0.3, POST, { id: `lamp${i}-hat` });
    if (lit)
      lamps.push({
        at: [x, 1.0, zb + 0.2],
        color: '#ffd98a',
        power: 0.5 + shown * 0.55,
        reach: 3,
      });
  }

  // The switch on the right: the lever rests on the far contact when closed.
  const open = made.switch === 'open';
  wire(b, [x1, zb], [x1, -0.6], wireColour);
  wire(b, [x1, 0.1], [x1, zf], wireColour);
  b.box(x1, 0.03, -0.25, 0.34, 0.05, 0.84, '#5d7687');
  for (const z of [-0.6, 0.1])
    b.disc(x1, 0.1, z, 0.11, 0.12, 0.11, GOLD, { metal: true });
  const angle = open ? 50 : 0;
  const a = (angle * Math.PI) / 180;
  b.box(
    x1,
    0.17 + 0.32 * Math.sin(a),
    0.1 - 0.32 * Math.cos(a),
    0.05,
    0.04,
    0.66,
    '#c9d2d8',
    {
      id: 'lever',
      turn: [0, angle, 0],
      metal: true,
      glide: false,
    },
  );
  b.ball(
    x1,
    0.19 + 0.68 * Math.sin(a),
    0.1 - 0.68 * Math.cos(a),
    0.11,
    0.11,
    0.11,
    '#d23b36',
    {
      id: 'lever-knob',
      glide: false,
    },
  );

  // The gap at the front, filled with the chosen piece.
  wire(b, [x0, zf], [-0.52, zf], wireColour);
  wire(b, [0.52, zf], [x1, zf], wireColour);
  clips(b, 0, zf, 0.5);
  piece(b, made.bridge, 0, 0.02, zf);

  // Labels along the front, as in the flat picture.
  card(
    b,
    [x0 - 0.2, 1.6],
    [1.1, 0.4],
    `${made.cells} ${made.cells === 1 ? 'cell' : 'cells'}`,
  );
  card(b, [0, 1.65], [1.5, 0.68], OBJECTS[made.bridge].name);
  card(b, [x1 + 0.2, 1.6], [1.15, 0.4], open ? 'Open' : 'Closed');

  // The festival glow meter: a bar from 0 to 3 with the target marked.
  const meterZ = -1.5;
  for (const side of [-1, 1])
    b.disc(side * 1.75, 1.3, meterZ - 0.05, 0.09, 2.6, 0.09, POST);
  b.box(0, 1.92, meterZ - 0.06, 3.6, 1.4, 0.08, BOARD, { rough: 0.6 });
  b.box(0, 1.92, meterZ - 0.1, 3.7, 1.5, 0.04, GOLD);
  sign(
    b,
    [0, 2.32, meterZ],
    [2.9, 0.46],
    tested
      ? `Glow meter: ${glowReading(shown)}`
      : `Target glow: ${level.goal.want}`,
    { letters: 0.33 },
  );
  const unit = 0.85;
  const start = -1.275;
  b.box(0, 1.82, meterZ, 2.72, 0.17, 0.04, '#141c2c');
  const fill = Math.max(0.001, Math.min(shown, 3) * unit);
  b.box(start + fill / 2, 1.82, meterZ + 0.03, fill, 0.13, 0.05, BULB_GLOW, {
    id: 'meter-fill',
    glow: lit ? 0.6 : 0,
  });
  for (let k = 0; k <= 3; k++) {
    b.box(start + k * unit, 1.82, meterZ + 0.04, 0.03, 0.26, 0.04, '#ffffff');
    b.box(start + k * unit, 1.49, meterZ, 0.42, 0.4, 0.03, BOARD, {
      print: { text: String(k), ink: '#ffffff', letters: 0.32 },
    });
  }
  const target = start + Number(level.goal.want) * unit;
  b.cone(target, 1.97, meterZ + 0.04, 0.16, 0.12, 0.06, '#ff6b4a', {
    turn: [0, 0, 180],
  });
  b.box(target, 1.82, meterZ + 0.06, 0.035, 0.3, 0.03, '#ff6b4a');
  bunting(b, -1.75, 1.75, 2.85, meterZ - 0.05);

  // Lumi hovers at the front left, beside the cells.
  b.solids.push(...place(lumi(), [-2.75, 0.35, 0.55], 1.1, 30));

  return {
    solids: b.solids,
    focus: [0.1, 0.7, 0.1],
    distance: 6.3,
    sky: lit ? '#1d2540' : '#f6c89a',
    horizon: lit ? '#3b3560' : '#fde7cf',
    lighting: lit ? 'stage' : 'studio',
    lamps: lit
      ? lamps
      : [{ at: [0, 3, 1.5], color: '#ffd7a8', power: 0.6, reach: 7 }],
    shadowSpan: 4,
  };
}

/** The testing table: each object in its own test circuit with a cell and a lamp. */
function testing({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const objects = items(level.goal.objects);
  const step = objects.length > 3 ? 1.5 : 1.65;
  const lamps: Lamp[] = [];
  tabletop(b, false);
  town(b);
  objects.forEach((id, i) => {
    const x = (i - (objects.length - 1) / 2) * step;
    // The test lamp shows the truth: it lights only through a conductor.
    const glow = tested && OBJECTS[id].conducts ? 1 : 0;
    const wc = glow ? WIRE_LIT : WIRE;
    b.box(x, 0.02, -0.08, 1.34, 0.04, 1.25, '#efe0c2', { rough: 0.85 });
    cell(b, x - 0.27, -0.5, `cell${i}`, 'x', 0.45);
    b.box(x + 0.3, 0.09, -0.5, 0.24, 0.14, 0.24, HOLDER, { metal: true });
    b.disc(x + 0.3, 0.25, -0.5, 0.05, 0.2, 0.05, POST);
    bulb(b, x + 0.3, 0.5, -0.5, glow, `test${i}`, 0.32);
    if (glow)
      lamps.push({
        at: [x + 0.3, 0.6, -0.3],
        color: '#ffd98a',
        power: 1.2,
        reach: 2,
      });
    // The loop: cell, lamp, then down to the clips and through the object.
    wire(b, [x - 0.05, -0.5], [x + 0.18, -0.5], wc);
    wire(b, [x + 0.42, -0.5], [x + 0.56, -0.5], wc);
    wire(b, [x + 0.56, -0.5], [x + 0.56, 0.35], wc);
    wire(b, [x - 0.5, -0.5], [x - 0.56, -0.5], wc);
    wire(b, [x - 0.56, -0.5], [x - 0.56, 0.35], wc);
    wire(b, [x - 0.56, 0.35], [x - 0.5, 0.35], wc);
    wire(b, [x + 0.5, 0.35], [x + 0.56, 0.35], wc);
    clips(b, x, 0.35, 0.46);
    piece(b, id, x, 0.04, 0.35, 0.8);
    sign(b, [x, 1.25, -0.62], [1.38, 0.46], optionLabel(level, setup, id), {
      letters: 0.3,
      ink: '#5b2500',
    });
    card(b, [x, 1.7], [1.36, 0.66], OBJECTS[id].name);
  });
  b.solids.push(...place(lumi(), [0.05, 1.75, -1.55], 0.95, 0));
  return {
    solids: b.solids,
    focus: [0, 0.62, 0.3],
    distance: 6.1,
    sky: '#f6c89a',
    horizon: '#fde7cf',
    lighting: tested ? 'stage' : 'studio',
    lamps: [
      ...lamps.slice(0, 3),
      {
        at: [0, 3, 1.5],
        color: '#ffe2b8',
        power: tested ? 0.9 : 0.5,
        reach: 7,
      },
    ],
    shadowSpan: 4,
  };
}

/** The appliances from the flat picture, standing on the counter at the origin. */
function appliance(b: Bench, id: string, x: number, y: number, z: number) {
  if (id === 'torch') {
    b.disc(x - 0.15, y + 0.1, z, 0.18, 0.5, 0.18, CELL, { turn: [0, 0, 90] });
    b.disc(x + 0.18, y + 0.12, z, 0.24, 0.18, 0.24, HOLDER, {
      turn: [0, 0, -90],
      taper: 0.7,
      metal: true,
    });
    b.disc(x + 0.275, y + 0.12, z, 0.2, 0.02, 0.2, '#fff6c2', {
      turn: [0, 0, 90],
      glow: 0.8,
    });
    b.box(x - 0.2, y + 0.2, z, 0.1, 0.04, 0.06, '#c23b32');
    // The beam: light from the torch.
    b.cone(x + 0.8, y + 0.12, z, 0.7, 1.0, 0.7, '#ffe98a', {
      turn: [0, 0, 90],
      clear: 0.7,
      glow: 0.5,
      castShadow: false,
    });
    return;
  }
  if (id === 'toaster') {
    b.box(x, y + 0.22, z, 0.62, 0.44, 0.36, '#c9d5dd', {
      metal: true,
      rough: 0.35,
    });
    for (const dz of [-0.07, 0.07]) {
      b.box(x, y + 0.445, z + dz, 0.4, 0.01, 0.05, '#ff7a2e', { glow: 0.6 });
      b.box(x, y + 0.5, z + dz, 0.3, 0.2, 0.035, '#d9a25e', { rough: 0.9 });
    }
    b.box(x + 0.33, y + 0.3, z, 0.05, 0.05, 0.1, INK);
    // Heat rising.
    for (const dx of [-0.12, 0.04, 0.2])
      b.pill(x + dx, y + 0.8, z, 0.03, 0.18, 0.03, '#c23b32', {
        turn: [0, 0, 18],
        motion: 'sway',
      });
    return;
  }
  if (id === 'radio') {
    b.box(x, y + 0.24, z, 0.7, 0.46, 0.3, '#b5542f');
    b.disc(x - 0.15, y + 0.24, z + 0.15, 0.3, 0.02, 0.3, '#f3ecdf', {
      turn: [0, 90, 0],
    });
    b.disc(x - 0.15, y + 0.24, z + 0.165, 0.1, 0.02, 0.1, INK, {
      turn: [0, 90, 0],
    });
    b.box(x + 0.17, y + 0.33, z + 0.155, 0.24, 0.1, 0.01, '#f3ecdf');
    for (const dx of [0.1, 0.24])
      b.disc(x + dx, y + 0.15, z + 0.16, 0.08, 0.04, 0.08, GOLD, {
        turn: [0, 90, 0],
      });
    b.disc(x + 0.22, y + 0.66, z - 0.05, 0.02, 0.48, 0.02, '#9aa3ad', {
      turn: [0, 0, -25],
      metal: true,
    });
    // Sound spreading out from the speaker.
    for (const [r, i] of [
      [0.34, 0],
      [0.52, 1],
    ] as const)
      b.ring(x - 0.15, y + 0.24, z + 0.22 + i * 0.1, r, 0.022, r, '#3a9bd5', {
        turn: [0, 90, 0],
        motion: 'pulse',
        castShadow: false,
      });
    return;
  }
  // The fan.
  b.disc(x, y + 0.03, z, 0.4, 0.06, 0.3, '#eef6fb');
  b.disc(x, y + 0.3, z, 0.06, 0.5, 0.06, INK);
  b.ring(x, y + 0.66, z, 0.7, 0.04, 0.7, '#eef6fb', {
    turn: [0, 90, 0],
    metal: true,
  });
  for (const turn of [0, 120, 240])
    b.ball(x, y + 0.66, z + 0.02, 0.14, 0.28, 0.02, '#4aa3d6', {
      turn: [0, 0, turn],
    });
  b.disc(x, y + 0.66, z + 0.03, 0.1, 0.06, 0.1, INK, { turn: [0, 90, 0] });
}

/** The safety scene: a room in a Circuit Town house, with the chosen appliance. */
function home({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const id = String(setup.appliance);
  const act = String(setup.action);
  const mains = id !== 'torch';
  // Room: wall, floor and a counter with cupboards.
  b.box(0, -0.06, 0, 7.5, 0.12, 4.4, '#b98a5b', {
    print: { grid: [1, 11], face: 'top', ink: '#9f6d39' },
  });
  b.box(0, 1.5, -2, 7.5, 3.2, 0.1, '#f6efe2', { rough: 0.95 });
  b.box(0, 0.08, -1.93, 7.5, 0.16, 0.06, '#d9bd92');
  b.box(-0.4, 0.44, -1.2, 3.2, 0.88, 1.0, '#e8d2a6');
  b.box(-0.4, 0.9, -1.2, 3.3, 0.06, 1.08, '#8a5a2f', { rough: 0.5 });
  for (const dx of [-1.2, -0.4, 0.4, 1.2]) {
    b.box(-0.4 + dx, 0.44, -0.69, 0.74, 0.7, 0.02, '#f2e2bf');
    b.ball(-0.4 + dx + 0.26, 0.6, -0.67, 0.05, 0.05, 0.03, GOLD, {
      metal: true,
    });
  }
  // A shelf with jars, and a window onto the festival sunset.
  b.box(-0.9, 2.15, -1.82, 2.2, 0.05, 0.3, '#8a5a2f');
  for (const [x, c] of [
    [-1.7, '#c0503f'],
    [-1.4, '#3a9bd5'],
    [-0.4, '#7bc05b'],
  ] as const)
    b.disc(x, 2.3, -1.82, 0.16, 0.24, 0.16, c);
  b.box(2.7, 1.75, -1.94, 1.1, 1.0, 0.03, '#f7a66b', { glow: 0.25 });
  b.box(2.7, 1.55, -1.93, 1.1, 0.4, 0.03, '#ffd29a', { glow: 0.3 });
  b.box(2.7, 1.75, -1.92, 1.2, 0.06, 0.05, '#fff4e2');
  b.box(2.7, 1.75, -1.92, 0.06, 1.1, 0.05, '#fff4e2');
  b.box(2.7, 1.2, -1.85, 1.35, 0.06, 0.24, '#fff4e2');

  // The job: a story prop for each need.
  const need = String(level.goal.need);
  if (need === 'light') {
    // The dark cupboard under the stairs, its door open, with Lumi's map inside.
    b.box(-2.9, 0.8, -1.55, 0.95, 1.6, 0.7, '#3b2a22');
    b.box(-2.9, 0.8, -1.18, 0.75, 1.4, 0.04, '#1c130f');
    b.box(-2.2, 0.8, -0.95, 0.05, 1.45, 0.72, '#7a4a2b', { turn: [35, 0] });
    b.box(-2.9, 0.05, -1.3, 0.34, 0.02, 0.26, '#f3e3c8', {
      print: { grid: [3, 2], face: 'top', ink: '#c0503f' },
    });
  }
  if (need === 'heat') {
    // The baker's bread, waiting for toast.
    b.ball(-1.6, 1.02, -1.2, 0.55, 0.22, 0.32, '#d9a25e', { rough: 0.9 });
    b.ball(-1.2, 1.0, -1.3, 0.4, 0.17, 0.26, '#c98a45', { rough: 0.9 });
  }
  if (need === 'sound')
    // Music notes hang in the air, waiting for a tune.
    for (const [x, y] of [
      [-1.7, 1.55],
      [-1.35, 1.8],
    ] as const) {
      b.ball(x, y, -1.4, 0.12, 0.09, 0.06, INK);
      b.box(x + 0.055, y + 0.15, -1.4, 0.025, 0.3, 0.025, INK);
    }

  // The appliance on the counter.
  const [ax, top, az] = [-0.5, 0.93, -1.2];
  const appliances = bench();
  appliance(appliances, id, 0, 0, 0);
  b.solids.push(...place(appliances.solids, [ax, top, az], 1.5));

  // Its cable runs to the wall socket; where it ends depends on the action.
  const [sx, sy, sz] = [0.9, 1.35, -1.93];
  const plugged = mains && act !== 'adult' && act !== 'plug';
  b.box(sx, sy, sz, 0.36, 0.32, 0.04, '#ffffff', { rough: 0.4 });
  for (const dx of [-0.06, 0.06])
    b.box(sx + dx, sy - 0.02, sz + 0.025, 0.04, 0.11, 0.01, INK);
  b.box(
    sx + 0.12,
    sy + 0.1,
    sz + 0.03,
    0.06,
    0.06,
    0.02,
    plugged ? '#e2553d' : '#c9d2d8',
  );
  if (mains) {
    b.box(
      (ax + 0.3 + sx) / 2,
      top + 0.015,
      -1.62,
      sx - ax - 0.3,
      0.03,
      0.03,
      INK,
    );
    if (act === 'adult') {
      // Switched off and unplugged: the plug rests on the counter.
      b.box(sx, top + 0.07, -1.5, 0.16, 0.14, 0.12, '#ffffff');
    } else if (act === 'plug') {
      // Held by its case and drawn straight out of the socket.
      b.box(sx, top + 0.2, -1.78, 0.03, 0.38, 0.03, INK);
      b.box(sx, sy - 0.05, -1.75, 0.16, 0.14, 0.16, '#ffffff');
    } else if (act === 'cord') {
      // Yanked by the cable: the cable is pulled tight and the plug tilts out.
      b.rod(sx - 0.55, top + 0.02, sx, sy - 0.08, -1.78, 0.03, INK);
      b.box(sx, sy, -1.84, 0.16, 0.14, 0.12, '#ffffff', { turn: [0, 0, 20] });
    } else {
      b.box(sx, (top + sy) / 2, -1.9, 0.03, sy - top, 0.03, INK);
      b.box(sx, sy, -1.87, 0.16, 0.14, 0.1, '#ffffff');
    }
  }
  // The chosen action, as a small prop.
  const height =
    { torch: 0.33, toaster: 0.66, radio: 0.72, fan: 0.09 }[id] ?? 0.5;
  if (act === 'dry')
    b.box(0.5, top + 0.04, -1.0, 0.44, 0.08, 0.3, '#7bc05b', { rough: 0.95 });
  if (act === 'wet')
    for (const [dx, dy] of [
      [0, 0.02],
      [0.1, 0.24],
      [-0.08, 0.42],
    ] as const)
      b.ball(
        0.5 + dx,
        top + dy,
        -0.95,
        0.09,
        dy ? 0.13 : 0.02,
        dy ? 0.09 : 0.3,
        '#3a9bd5',
        {
          clear: 0.25,
          rough: 0.1,
        },
      );
  if (act === 'water' || act === 'away') {
    const [x, y, z] =
      act === 'water'
        ? [ax + (id === 'fan' ? 0.3 : 0), top + height, az]
        : [2.9, 1.23, -1.85];
    b.disc(x, y + 0.13, z, 0.16, 0.26, 0.16, '#cfeef5', {
      clear: 0.35,
      rough: 0.1,
    });
    b.disc(x, y + 0.1, z, 0.13, 0.18, 0.13, '#e2553d', { clear: 0.2 });
  }
  if (act === 'poke')
    b.box(ax + 0.35, top + 0.95, az - 0.1, 0.62, 0.04, 0.06, '#b7c3cc', {
      metal: true,
      turn: [0, 0, -40],
    });

  // Signs: what we need, what the learner chose to do, and whether it is safe.
  sign(b, [1.95, 2.5, -1.88], [1.5, 0.38], 'We need', { letters: 0.26 });
  sign(b, [1.95, 2.02, -1.88], [1.5, 0.5], need, {
    letters: 0.38,
    ink: '#8a3503',
  });
  card(b, [-0.6, 0.35], [2.5, 0.74], optionLabel(level, setup, 'action'));
  const safe = tested && act === String(level.solution.action);
  card(
    b,
    [1.85, 0.35],
    [1.8, 0.74],
    safe ? 'Safe choice' : 'Think: is it safe?',
    {
      board: safe ? '#dff3d2' : '#fff8ec',
    },
  );

  b.solids.push(...place(lumi(), [1.75, 1.0, -0.55], 0.95, -25));
  return {
    solids: b.solids,
    focus: [0.15, 0.85, -0.3],
    distance: 5.5,
    sky: '#f6c89a',
    horizon: '#fde7cf',
    lighting: 'studio',
    lamps: [{ at: [0, 2.6, 0.6], color: '#ffe2b8', power: 1.0, reach: 6 }],
  };
}

/** The wire workshop: a big cut-away model of the wire the learner designs. */
function workshop({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const core = String(setup.core);
  const sleeve = String(setup.sleeve);
  b.box(0, -0.06, 0, 7, 0.12, 4, '#cda06c', {
    print: { grid: [1, 10], face: 'top', ink: '#b1814e' },
  });
  b.box(0, 1.5, -2, 7, 3.2, 0.1, '#f8efdf', { rough: 0.95 });
  b.box(0, 0.08, -1.93, 7, 0.16, 0.06, '#d9bd92');
  // Pegboard with tools.
  b.box(-1.6, 1.7, -1.93, 1.8, 1.0, 0.03, '#d9bd92', {
    print: { grid: [9, 5], ink: '#c4a577' },
  });
  b.box(-2.1, 1.7, -1.9, 0.06, 0.5, 0.03, '#d23b36');
  b.box(-1.7, 1.75, -1.9, 0.28, 0.06, 0.03, '#9aa3ad', { metal: true });
  b.box(-1.7, 1.6, -1.9, 0.06, 0.3, 0.03, '#9aa3ad', { metal: true });
  b.ring(-1.15, 1.7, -1.9, 0.3, 0.05, 0.3, '#c8743a', {
    turn: [0, 90, 0],
    metal: true,
  });
  // The workbench.
  b.box(0, 0.8, -0.5, 4.4, 0.1, 1.5, '#a8743e');
  for (const x of [-2.05, 2.05])
    for (const z of [-1.1, 0.1]) b.box(x, 0.37, z, 0.1, 0.74, 0.1, '#6b3f17');
  // Spools of real wire at the back of the bench.
  for (const [x, c] of [
    [-1.75, '#e2553d'],
    [-1.25, '#3a78a8'],
  ] as const) {
    b.disc(x, 1.0, -1.05, 0.36, 0.3, 0.36, '#b98a5b');
    b.disc(x, 1.0, -1.05, 0.3, 0.26, 0.3, c);
  }

  // The cut-away wire: the core pokes out of the sleeve at the left.
  const y = 1.15;
  const z = -0.45;
  b.disc(0.15, y, z, 0.6, 1.8, 0.6, COLOURS[sleeve], {
    id: 'sleeve',
    turn: [0, 0, 90],
    metal: METALS.has(sleeve),
    rough: METALS.has(sleeve) ? 0.35 : 0.5,
  });
  b.disc(0, y, z, 0.24, 3.1, 0.24, COLOURS[core], {
    id: 'core',
    turn: [0, 0, 90],
    metal: METALS.has(core),
    clear: core === 'rod' ? 0.35 : 0,
    rough: core === 'stick' ? 0.9 : METALS.has(core) ? 0.3 : 0.6,
  });
  // A ring of the core showing in the cut end of the sleeve.
  for (const end of [-0.75, 1.05])
    b.ring(end, y, z, 0.6, 0.03, 0.6, INK, { turn: [0, 0, 90] });
  if (tested && OBJECTS[core].conducts) {
    // Electricity arriving along the core: a small spark at its end.
    const bolt: readonly (readonly [number, number])[] = [
      [-1.75, 1.6],
      [-1.6, 1.42],
      [-1.72, 1.36],
      [-1.57, 1.22],
    ];
    for (let i = 0; i < bolt.length - 1; i++)
      b.rod(
        bolt[i][0],
        bolt[i][1],
        bolt[i + 1][0],
        bolt[i + 1][1],
        z,
        0.04,
        '#ffb020',
        0.8,
      );
  }
  card(b, [-1.05, 0.6], [1.9, 0.74], `Inside:\n${OBJECTS[core].name}`, {
    letters: 0.26,
  });
  card(b, [1.15, 0.6], [2.1, 0.74], `Outside:\n${OBJECTS[sleeve].name}`, {
    letters: 0.26,
  });
  sign(b, [0.2, 2.45, -1.9], [3.6, 0.44], 'It must be safe to touch', {
    letters: 0.28,
  });
  b.solids.push(...place(lumi(), [2.4, 0.9, -0.3], 0.85, -35));
  return {
    solids: b.solids,
    focus: [0.1, 0.95, -0.25],
    distance: 5.6,
    sky: '#f6c89a',
    horizon: '#fde7cf',
    lighting: 'studio',
    lamps: [{ at: [0, 2.6, 0.8], color: '#ffe2b8', power: 1.0, reach: 6 }],
  };
}

export function model(props: ModelProps): Model3D {
  const { mode } = props.level;
  if (mode === 'circuit') return loop(props);
  if (mode === 'sort') return testing(props);
  if (mode === 'home') return home(props);
  return workshop(props);
}
