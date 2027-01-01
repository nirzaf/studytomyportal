import { HULLS, boatSpeed, fallTime } from '@studytomy/game-engine/sky-sea-rescue';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign as plainSign, posts, room } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Sky and Sea Rescue in 3D: Pelly's rescue station on a cliff. The drop tower
 * stands on the cliff top, the lifeboat runs in the harbour below, the raft
 * and anchor float in a cut-away slice of harbour water, and the store room
 * holds the newton-meter, the logbook desk, the lamp shelf and the trials
 * chart. Force arrows share one scale (ARROW metres per newton), so their
 * lengths can be compared, just as in the flat picture.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const INK = '#172b3a';
const DOWN = '#a3160f';
const UP = '#0b4f7a';
const SEA = '#3b8fc2';
const SEA_FAR = '#4a9bc9';
const SAND = '#e6cf9c';
const GRASS = '#8cc56a';
const ROCK = '#a08f78';
const ROCK_DARK = '#85765f';
const CRATE = '#c99a5b';
const WOOD = '#a97b4b';
const WOOD_DARK = '#7a5a3a';
const VEST = '#ff7a1a';
const CANOPY = '#e2574c';
const STEEL = '#7b8894';
const BOAT = '#e8772e';
const LETTERS = 0.24;
/** The smallest letters that read 10 px high on a phone at these distances. */
const MIN_LETTERS = 0.22;
/** Force arrows: metres of arrow for each newton. */
const ARROW = 0.12;
/** The lifeboat lane: metres travelled for each unit of speed. */
const RUN = 0.7;
/** The lifeboat is drawn larger than its lane, so its front shape shows. */
const BOAT_SCALE = 1.25;

const deg = (radians: number) => (radians * 180) / Math.PI;

/** A printed sign with letters large enough to read on a phone. */
function tag(
  b: Bench,
  at: V3,
  size: readonly [number, number],
  text: string,
  {
    ink = INK,
    board,
    frame,
    letters = LETTERS,
  }: { ink?: string; board?: string; frame?: string; letters?: number } = {},
) {
  // Letters never smaller than the phone minimum, and a board grown to fit
  // them, so the printer never has to shrink the words.
  const px = Math.max(letters, MIN_LETTERS);
  const lines = text.split('\n');
  const longest = Math.max(...lines.map((words) => words.length));
  const w = Math.max(size[0], (longest * px * 0.6) / 0.9 + 0.08);
  const h = Math.max(size[1], (lines.length * px * 1.18) / 0.9 + 0.04);
  plainSign(b, at, [w, h], text, { ink, board, frame, letters: px });
}

/** A straight rod between two points in space. */
function line(
  b: Bench,
  from: V3,
  to: V3,
  width: number,
  color: string,
  extra: Partial<Pick<Solid, 'id' | 'metal' | 'castShadow'>> = {},
) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  const length = Math.hypot(dx, dy, dz);
  if (length < 1e-4) return;
  b.box(
    (from[0] + to[0]) / 2,
    (from[1] + to[1]) / 2,
    (from[2] + to[2]) / 2,
    length,
    width,
    width,
    color,
    {
      turn: [
        deg(Math.atan2(-dz, dx)),
        0,
        deg(Math.atan2(dy, Math.hypot(dx, dz))),
      ],
      ...extra,
    },
  );
}

type Way = 'up' | 'down' | 'left';
/** A force arrow of an exact length, from its tail in the given direction. */
function arrow(
  b: Bench,
  [x, y, z]: V3,
  way: Way,
  length: number,
  color: string,
  id: string,
) {
  if (length <= 0) return;
  const head = Math.min(0.18, length * 0.6);
  const shaft = length - head;
  const [ux, uy] = { up: [0, 1], down: [0, -1], left: [-1, 0] }[way];
  const finish = { castShadow: false, rough: 0.4, glow: 0.12 };
  if (shaft > 0.001)
    b.box(
      x + (ux * shaft) / 2,
      y + (uy * shaft) / 2,
      z,
      ux ? shaft : 0.08,
      uy ? shaft : 0.08,
      0.08,
      color,
      { id: `${id}-shaft`, ...finish },
    );
  b.cone(
    x + ux * (shaft + head / 2),
    y + uy * (shaft + head / 2),
    z,
    0.22,
    head,
    0.22,
    color,
    {
      id: `${id}-head`,
      turn: [0, 0, { up: 0, down: 180, left: 90 }[way]],
      ...finish,
    },
  );
}

/** Two arrows on one scale from the same point, with their labels. */
function forces(b: Bench, at: V3, up: number, down: number, label = 0.62) {
  const [x, y, z] = at;
  b.ball(x, y, z, 0.1, 0.1, 0.1, INK, { castShadow: false });
  arrow(b, at, 'up', up * ARROW, UP, 'up');
  arrow(b, at, 'down', down * ARROW, DOWN, 'down');
  tag(b, [x + label, y + 0.32, z], [0.98, 0.3], `${up} N up`, {
    ink: UP,
    board: '#eef6fc',
    frame: UP,
  });
  tag(b, [x + label, y - 0.32, z], [1.14, 0.3], `${down} N down`, {
    ink: DOWN,
    board: '#fdf0ee',
    frame: DOWN,
  });
}

/** Pelly: a round white pelican in an orange rescue vest, facing the front. */
function pelly(): Solid[] {
  const b = bench();
  const W = '#f7f4ee';
  const BEAK = '#f2a21e';
  for (const side of [-1, 1]) {
    b.disc(side * 0.11, 0.12, 0, 0.05, 0.22, 0.05, BEAK);
    b.ball(side * 0.12, 0.03, 0.08, 0.17, 0.06, 0.26, BEAK);
    b.ball(side * 0.29, 0.62, -0.03, 0.14, 0.52, 0.4, W, {
      turn: [0, 0, side * 8],
      rough: 0.85,
    });
    b.ball(side * 0.31, 0.42, -0.1, 0.11, 0.24, 0.28, '#59646e');
    b.ball(side * 0.085, 1.2, 0.15, 0.065, 0.07, 0.04, INK, { rough: 0.2 });
    b.ball(side * 0.085 + 0.013, 1.215, 0.168, 0.02, 0.02, 0.01, '#ffffff');
  }
  b.ball(0, 0.56, 0, 0.56, 0.72, 0.5, W, { rough: 0.85 });
  b.ball(0, 0.5, 0.012, 0.6, 0.5, 0.54, VEST, { rough: 0.5 });
  b.ring(0, 0.52, 0.012, 0.61, 0.05, 0.55, '#f4f46a', { glow: 0.2 });
  b.box(0.12, 0.58, 0.252, 0.11, 0.11, 0.02, '#ffffff');
  b.box(0.12, 0.58, 0.264, 0.08, 0.024, 0.01, '#d62f2f');
  b.box(0.12, 0.58, 0.264, 0.024, 0.08, 0.01, '#d62f2f');
  b.pill(0, 0.98, 0.02, 0.15, 0.34, 0.15, W, { rough: 0.85 });
  b.ball(0, 1.16, 0.03, 0.3, 0.28, 0.3, W, { rough: 0.85 });
  b.ball(0, 1.31, -0.01, 0.1, 0.12, 0.14, '#f2d8a0');
  b.cone(0, 1.11, 0.43, 0.11, 0.58, 0.07, BEAK, { turn: [0, 90, 0] });
  b.ball(0, 1.02, 0.36, 0.14, 0.15, 0.42, '#f7c65a');
  return b.solids;
}

/* ---------- Settings ---------- */

/** A lighthouse, white with red bands and a glowing lamp. */
function lighthouse(b: Bench, x: number, y: number, z: number, s = 1) {
  b.disc(x, y + 0.8 * s, z, 0.42 * s, 1.6 * s, 0.42 * s, '#f7f4ee', {
    taper: 0.72,
  });
  for (const h of [0.45, 1.05])
    b.disc(
      x,
      y + h * s,
      z,
      (0.42 - h * 0.07) * s,
      0.2 * s,
      (0.42 - h * 0.07) * s,
      '#d2473c',
      {
        taper: 0.95,
      },
    );
  b.disc(x, y + 1.72 * s, z, 0.26 * s, 0.24 * s, 0.26 * s, '#fff2a8', {
    glow: 0.6,
  });
  b.cone(x, y + 1.96 * s, z, 0.34 * s, 0.26 * s, 0.34 * s, '#d2473c');
}

/** The little rescue station hut with its red roof. */
function hut(b: Bench, x: number, y: number, z: number, s = 1) {
  b.box(x, y + 0.45 * s, z, 1.2 * s, 0.9 * s, 0.9 * s, '#f4efe4');
  b.cone(x, y + 1.12 * s, z, 1.55 * s, 0.5 * s, 1.2 * s, '#c0503f', {
    sides: 4,
    turn: [45, 0],
  });
  b.box(
    x - 0.25 * s,
    y + 0.32 * s,
    z + 0.46 * s,
    0.26 * s,
    0.6 * s,
    0.02,
    '#c0503f',
  );
  b.box(
    x + 0.25 * s,
    y + 0.55 * s,
    z + 0.46 * s,
    0.32 * s,
    0.26 * s,
    0.02,
    '#8fd0f0',
  );
}

/** A windsock on a pole that sways in the sea breeze. */
function windsock(b: Bench, x: number, z: number, y = 0) {
  b.disc(x, y + 0.9, z, 0.05, 1.8, 0.05, '#dfe3e6', { metal: true });
  b.cone(x + 0.3, y + 1.72, z, 0.2, 0.55, 0.2, VEST, {
    turn: [0, 0, 95],
    motion: 'sway',
  });
}

/** Cliff top for the drop tower: grass, the station, and the sea below. */
function cliffTop(b: Bench) {
  b.box(0, -0.12, 0.2, 7.2, 0.24, 3.8, '#7a5a3a');
  b.box(0, -0.02, 0.2, 7.24, 0.06, 3.84, GRASS);
  b.box(0, -1.6, -1.8, 7.2, 3.2, 0.4, ROCK, { rough: 0.95 });
  b.box(0, -3, -14, 70, 0.1, 24, SEA_FAR, { rough: 0.2 });
  b.ball(-4.6, -2.7, -8, 6, 3.2, 3.4, '#9bb77e', { castShadow: false });
  b.ball(5.6, -2.9, -10, 8, 3.6, 3.4, '#8fb07a', { castShadow: false });
  lighthouse(b, 4.4, -1.35, -9.6, 1.1);
  hut(b, -2.7, 0, -1.0);
  windsock(b, 3.2, -1.5);
  for (const [x, z] of [
    [-3.2, 1.3],
    [3.2, 1.4],
    [-0.9, -1.3],
    [1.2, -1.4],
  ] as const)
    b.cone(x, 0.1, z, 0.2, 0.22, 0.2, '#5f9a45', { motion: 'sway' });
}

/** A low green headland with the rescue station on top. */
function headland(b: Bench, x: number, z: number, top: number) {
  b.ball(x, 0, z, 6.5, top * 2, 2.8, ROCK, { rough: 0.95, castShadow: false });
  b.ball(x + 2.4, 0, z + 0.5, 3.2, top * 1.3, 2, ROCK_DARK, {
    rough: 0.95,
    castShadow: false,
  });
  b.ball(x, top - 0.12, z, 3.0, 0.4, 1.3, GRASS, { castShadow: false });
  hut(b, x - 0.2, top - 0.02, z, 0.8);
  windsock(b, x + 1.0, z + 0.2, top - 0.1);
}

/** The harbour: water, a stone quay, the cliff with the station, a jetty. */
function harbour(b: Bench) {
  b.box(0, -0.16, 0.2, 9, 0.3, 4.8, SEA, { rough: 0.15 });
  b.box(0, -0.2, -16, 70, 0.1, 26, SEA_FAR, { rough: 0.2 });
  b.box(0, 0.15, -2.4, 9, 0.9, 0.8, '#b3a894', { rough: 0.9 });
  b.box(0, 0.62, -2.4, 9.02, 0.06, 0.82, '#cfc6b4');
  for (const x of [-1.8, 0.2, 2.2]) {
    b.disc(x, 0.75, -2.15, 0.16, 0.2, 0.16, '#33475a', { metal: true });
    b.disc(x, 0.86, -2.15, 0.22, 0.04, 0.22, '#33475a', { metal: true });
  }
  headland(b, -2.2, -5.2, 1.6);
  lighthouse(b, 3.9, 0.65, -2.4, 1.1);
  // A wooden jetty on the left, where Pelly stands.
  b.box(-3.7, 0.24, 0, 1.1, 0.08, 4.2, WOOD, {
    print: { grid: [1, 10], face: 'top', ink: WOOD_DARK },
  });
  for (const z of [-1.6, -0.2, 1.2])
    for (const x of [-4.2, -3.2])
      b.disc(x, 0.05, z, 0.12, 0.5, 0.12, WOOD_DARK);
}

/** A cut-away slice of harbour water, with sand, rocks and weed. */
function seaSlice(b: Bench, surface: number) {
  const W = 4.6;
  b.box(0, 0.05, 0, W, 0.1, 1.8, SAND);
  b.box(0, (surface + 0.1) / 2, 0, W, surface - 0.1, 1.8, SEA, {
    clear: 0.5,
    rough: 0.08,
    castShadow: false,
  });
  b.box(0, surface, 0, W, 0.02, 1.8, '#8fd3ee', {
    clear: 0.35,
    castShadow: false,
  });
  for (const side of [-1, 1])
    b.box(
      side * (W / 2 + 0.3),
      surface / 2 + 0.05,
      0,
      0.6,
      surface + 0.3,
      2,
      ROCK,
      {
        rough: 0.95,
      },
    );
  b.box(0, surface - 0.08, -7, 70, 0.1, 12, SEA_FAR, { rough: 0.2 });
  headland(b, -3.4, -6.5, surface + 0.7);
  lighthouse(b, 4.3, surface - 0.08, -5, 1.1);
  for (const [x, z, s] of [
    [-1.9, -0.5, 0.16],
    [1.8, 0.4, 0.2],
    [1.2, -0.6, 0.13],
  ] as const)
    b.ball(x, 0.1 + s * 0.4, z, s * 1.6, s, s * 1.3, ROCK_DARK);
  for (const [x, z] of [
    [-1.6, -0.3],
    [1.6, -0.5],
    [2.0, 0.2],
  ] as const)
    b.cone(x, 0.4, z, 0.12, 0.6, 0.12, '#3f8a5c', { motion: 'sway' });
}

/** The store room: boards, a window onto the sea, lifebuoys and rope. */
function storeRoom(b: Bench, lampX = 0) {
  room(b, 6.4, 3.4, 3.1, {
    wall: '#e9dcc3',
    floor: '#b98b5a',
    trim: WOOD_DARK,
  });
  const back = -1.69;
  b.box(2.2, 1.95, back, 1.3, 0.5, 0.02, '#8fd0f0');
  b.box(2.2, 1.55, back, 1.3, 0.34, 0.02, SEA);
  b.box(2.2, 1.75, back + 0.02, 1.4, 0.06, 0.03, WOOD_DARK);
  b.box(2.2, 1.75, back + 0.02, 0.06, 0.9, 0.03, WOOD_DARK);
  b.box(2.2, 2.22, back + 0.02, 1.42, 0.06, 0.04, WOOD_DARK);
  b.box(2.2, 1.36, back + 0.02, 1.42, 0.08, 0.08, WOOD_DARK);
  // A red and white lifebuoy on the wall.
  b.ring(-2.55, 2.05, back + 0.08, 0.7, 0.16, 0.7, '#d62f2f', {
    turn: [0, 90, 0],
  });
  for (const a of [45, 135, 225, 315]) {
    const r = (a * Math.PI) / 180;
    b.box(
      -2.55 + Math.cos(r) * 0.27,
      2.05 + Math.sin(r) * 0.27,
      back + 0.1,
      0.12,
      0.17,
      0.17,
      '#ffffff',
      {
        turn: [0, 0, a + 90],
      },
    );
  }
  // Crossed oars.
  line(b, [-1.7, 1.3, back + 0.06], [-0.9, 2.6, back + 0.06], 0.06, WOOD);
  line(b, [-0.9, 1.3, back + 0.08], [-1.7, 2.6, back + 0.08], 0.06, WOOD);
  // Coiled rope on the floor.
  for (let i = 0; i < 3; i++)
    b.ring(
      2.6,
      0.05 + i * 0.07,
      -1.05,
      0.62 - i * 0.05,
      0.07,
      0.62 - i * 0.05,
      '#c9a66b',
    );
  // The ceiling lamp.
  b.disc(lampX, 2.85, -0.3, 0.02, 0.5, 0.02, INK);
  b.cone(lampX, 2.55, -0.3, 0.5, 0.22, 0.5, '#2f6f5f');
  b.ball(lampX, 2.45, -0.3, 0.16, 0.12, 0.16, '#fff2c4', { glow: 0.7 });
}

const ROOM_LIGHT = {
  sky: '#f3e6cf',
  horizon: '#fff6e6',
  lighting: 'studio' as const,
  lamps: [
    { at: [0, 2.35, -0.3] as V3, color: '#ffe2b0', power: 1.4, reach: 5 },
  ],
};

const OUTDOOR = {
  sky: '#8fd0f0',
  horizon: '#e6f4f7',
  lighting: 'day' as const,
};

/* ---------- Drop tower ---------- */

/** The parcel and its parachute, with the crate's centre at height cy. */
function parcel(
  b: Bench,
  cy: number,
  open: boolean,
  d: number,
  word: string,
  z: number,
) {
  b.box(0, cy, z, 0.46, 0.32, 0.36, CRATE, {
    id: 'crate',
    print: { text: word, letters: 0.1 },
  });
  b.box(0, cy + 0.165, z, 0.48, 0.02, 0.38, '#8a5a2f', { id: 'crate-lid' });
  const top = cy + 0.17;
  if (open) {
    const rim = top + 0.42;
    const cc = rim + 0.18 * d;
    b.cone(0, cc, z, d, 0.36 * d, d, CANOPY, {
      id: 'canopy-open',
      sides: 8,
      rough: 0.5,
    });
    b.cone(
      0,
      cc + 0.18 * d - 0.085 * d + 0.012,
      z,
      0.45 * d,
      0.17 * d,
      0.45 * d,
      '#ffffff',
      {
        id: 'canopy-top',
        sides: 8,
        rough: 0.5,
      },
    );
    let i = 0;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        line(
          b,
          [sx * 0.34 * d, rim, z + sz * 0.34 * d],
          [sx * 0.16, top, z + sz * 0.12],
          0.014,
          '#3a3a3a',
          { id: `string${i++}`, castShadow: false },
        );
  } else {
    b.pill(0, top + 0.3, z, 0.14, 0.58, 0.14, CANOPY, { id: 'canopy-folded' });
    b.disc(0, top + 0.3, z, 0.16, 0.05, 0.16, '#8f1d16', { id: 'canopy-tie' });
    line(b, [0, top + 0.02, z], [0, top + 0.06, z], 0.02, '#3a3a3a');
  }
}

function drop({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const open = setup.canopy === 'open';
  const area = Number(setup.area);
  const time = fallTime(setup);
  const min = Number(level.goal.min);
  const max = Number(level.goal.max);
  cliffTop(b);

  // The drop tower: a steel lattice with an arm over the landing pad.
  const TX = -1.35;
  const H = 2.75;
  const Z = 0.2;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box(TX + sx * 0.28, H / 2, Z + sz * 0.28, 0.07, H, 0.07, STEEL, {
        metal: true,
      });
  for (const y of [0.9, 1.8, H])
    for (const sz of [-1, 1])
      b.box(TX, y, Z + sz * 0.28, 0.62, 0.05, 0.05, STEEL, { metal: true });
  for (const [y0, y1] of [
    [0, 0.9],
    [0.9, 1.8],
    [1.8, H],
  ] as const) {
    line(
      b,
      [TX - 0.28, y0, Z + 0.28],
      [TX + 0.28, y1, Z + 0.28],
      0.035,
      STEEL,
      { metal: true },
    );
    line(
      b,
      [TX + 0.28, y0, Z + 0.28],
      [TX - 0.28, y1, Z + 0.28],
      0.035,
      STEEL,
      { metal: true },
    );
  }
  b.box(TX, H + 0.04, Z, 0.75, 0.06, 0.75, '#5d6975', { metal: true });
  b.box((TX + 0.2) / 2, H + 0.12, Z, 0.2 - TX, 0.1, 0.12, '#f2b01e');
  b.disc(0, H + 0.02, Z, 0.12, 0.08, 0.12, INK, { metal: true });
  // The landing pad with its target rings.
  b.disc(0, 0.03, Z, 1.3, 0.05, 1.3, '#f2d34a');
  b.ring(0, 0.06, Z, 0.9, 0.05, 0.9, '#d62f2f', { castShadow: false });
  b.ring(0, 0.06, Z, 0.4, 0.05, 0.4, '#d62f2f', { castShadow: false });

  // The parachute: open canopies spread wider as the area grows, so the
  // canopy's area (not its width) is in proportion to the area chosen.
  const d = 0.5 * Math.sqrt(area / 10);
  const word = max > 90 ? 'EGGS' : 'PARCEL';
  const rest = 0.22;
  const hang = H - 0.08 - (open ? 0.36 * d + 0.42 : 0.62) - 0.17;
  parcel(b, tested ? rest : hang, open, d, word, Z);

  // The timer and the target.
  const solved = outcome === 'solved';
  posts(b, 1.95, -0.58, 1.0, 1.3, WOOD_DARK);
  tag(
    b,
    [1.95, 1.62, -0.5],
    [1.5, 0.66],
    `Fall time\n${tested ? (time / 10).toFixed(1) : '?'} s`,
    {
      letters: 0.24,
      board: !tested ? '#ffffff' : solved ? '#e0f5d8' : '#fde6da',
    },
  );
  tag(
    b,
    [1.95, 0.78, -0.5],
    [1.6, 0.6],
    max > 90
      ? `Target\n${(min / 10).toFixed(1)} s or more`
      : `Target\n${(min / 10).toFixed(1)} to ${(max / 10).toFixed(1)} s`,
  );
  tag(
    b,
    [TX, 0.62, Z + 0.62],
    [1.36, 0.34],
    `${area} cm²\n${open ? 'Open' : 'Folded'}`,
    {
      letters: 0.19,
    },
  );

  b.solids.push(...place(pelly(), [-2.55, 0.02, 0.9], 0.85, 35));
  return {
    solids: b.solids,
    focus: [0.1, 1.35, 0],
    distance: 6,
    ...OUTDOOR,
    shadowSpan: 4,
  };
}

/* ---------- Lifeboat ---------- */

/** The lifeboat, facing +x, with its front shape and a wake for its power. */
function lifeboat(hull: string, power: number): Solid[] {
  const b = bench();
  const x = 0;
  const z = 0;
  b.box(x, 0.06, z, 1.0, 0.32, 0.56, BOAT, { id: 'boat-hull', rough: 0.45 });
  b.box(x, -0.07, z, 1.01, 0.06, 0.57, '#ffffff', { id: 'boat-line' });
  const bow = x + 0.5;
  if (hull === 'flat')
    b.box(bow + 0.03, 0.06, z, 0.06, 0.34, 0.58, '#b85a1f', { id: 'bow-flat' });
  else {
    const round = hull === 'round';
    const outline: [number, number][] = round
      ? Array.from({ length: 9 }, (_, i) => {
          const a = -Math.PI / 2 + (i * Math.PI) / 8;
          return [-0.5 + Math.cos(a), Math.sin(a) * 0.5];
        })
      : [
          [-0.5, -0.5],
          [0.5, 0],
          [-0.5, 0.5],
        ];
    const length = round ? 0.28 : 0.62;
    b.plate(bow + length / 2, 0.06, z, length, 0.56, 0.32, BOAT, {
      id: round ? 'bow-round' : 'bow-point',
      outline,
      turn: [0, 90, 0],
      rough: 0.45,
    });
  }
  b.box(x - 0.1, 0.36, z, 0.44, 0.28, 0.4, '#ffffff', { id: 'boat-cabin' });
  b.box(x - 0.1, 0.4, z, 0.45, 0.08, 0.41, '#1f4f6f', { id: 'boat-window' });
  b.box(x - 0.1, 0.52, z, 0.5, 0.04, 0.46, '#1f6f94', { id: 'boat-roof' });
  b.disc(x - 0.2, 0.7, z, 0.02, 0.3, 0.02, INK, { id: 'boat-mast' });
  b.box(x - 0.56, 0.12, z, 0.14, 0.3, 0.22, '#33475a', {
    id: 'boat-motor',
    metal: true,
  });
  for (let i = 0; i < power; i++)
    b.ring(
      x - 0.78 - i * 0.2,
      0.01,
      z,
      0.2 + i * 0.08,
      0.03,
      0.4 + i * 0.12,
      '#ffffff',
      {
        id: `wake${i}`,
        motion: 'pulse',
        castShadow: false,
      },
    );
  return b.solids;
}

/** A post on the quay that holds a sign. */
function quayPost(b: Bench, x: number) {
  b.disc(x, 0.95, -2.25, 0.08, 0.7, 0.08, WOOD_DARK);
}

function hullRun({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const hull = String(setup.hull);
  const power = Number(setup.power);
  const speed = boatSpeed(setup);
  const target = Number(level.goal.speed);
  harbour(b);
  const X0 = -2.35;
  const Z = 0.35;
  const at = tested ? X0 + speed * RUN : X0;

  // Finish buoys where a boat at the target speed arrives.
  const finish = X0 + target * RUN;
  for (const z of [Z - 0.75, Z + 0.75]) {
    b.ball(finish, 0.08, z, 0.26, 0.3, 0.26, '#f2b01e');
    b.disc(finish, 0.35, z, 0.03, 0.4, 0.03, INK);
  }
  b.box(finish + 0.12, 0.5, Z + 0.75, 0.22, 0.14, 0.01, '#d62f2f', {
    motion: 'sway',
  });
  b.disc(finish, 0.75, Z - 0.75, 0.04, 0.9, 0.04, INK);
  tag(b, [finish, 1.45, Z - 0.75], [1.4, 0.56], `Target\nspeed ${target}`);
  // The start line.
  b.ball(X0, 0.06, Z - 0.75, 0.2, 0.22, 0.2, '#ffffff');

  b.solids.push(...place(lifeboat(hull, power), [at, 0, Z], BOAT_SCALE));

  const shown = Math.round(speed * 100) / 100;
  quayPost(b, 1.8);
  tag(
    b,
    [1.8, 1.75, -2.2],
    [1.8, 0.9],
    `${HULLS[hull].name}\nPower ${power}\nSpeed ${tested ? shown : '?'}`,
    { letters: 0.21 },
  );

  if (tested) {
    const drag = HULLS[hull].drag;
    const tip =
      at +
      BOAT_SCALE *
        (0.5 + (hull === 'point' ? 0.62 : hull === 'round' ? 0.28 : 0.06));
    arrow(b, [tip, 0.2, Z + 0.6], 'left', drag * 0.28, DOWN, 'drag');
    tag(b, [tip - 0.7, 0.28, Z + 1.3], [1.8, 0.28], 'Water resistance', {
      ink: DOWN,
      board: '#fdf0ee',
      frame: DOWN,
    });
  }

  b.solids.push(...place(pelly(), [-3.7, 0.28, -0.6], 0.8, 30));
  return {
    solids: b.solids,
    focus: [-0.25, 0.6, 0],
    distance: 6,
    ...OUTDOOR,
    shadowSpan: 4,
  };
}

/* ---------- Balance ---------- */

/** The logbook on a desk. Returns the book's centre height. */
function desk(b: Bench, x: number) {
  b.box(x, 0.78, 0, 2.0, 0.08, 0.9, WOOD);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box(x + sx * 0.9, 0.37, sz * 0.36, 0.08, 0.74, 0.08, WOOD_DARK);
  b.box(x - 0.75, 0.86, -0.25, 0.08, 0.08, 0.08, '#2f6f5f');
  return 0.82 + 0.08;
}

function logbook(b: Bench, x: number, y: number) {
  b.box(x, y, 0, 0.8, 0.16, 0.56, '#3f7fb5', {
    id: 'load',
    print: { text: 'LOGBOOK', face: 'top', ink: '#ffffff', letters: 0.1 },
  });
  b.box(x + 0.01, y, 0, 0.78, 0.11, 0.565, '#fffaf0', { id: 'load-pages' });
}

/** A wall shelf unit. Returns the height the lamp stands on. */
function shelf(b: Bench, x: number) {
  for (const sx of [-1, 1])
    b.box(x + sx * 0.75, 0.6, -0.2, 0.06, 1.2, 0.6, WOOD_DARK);
  for (const y of [0.1, 0.55, 1.03]) b.box(x, y, -0.2, 1.56, 0.06, 0.62, WOOD);
  b.box(x - 0.4, 0.75, -0.25, 0.4, 0.34, 0.36, CRATE);
  b.box(x + 0.35, 0.3, -0.25, 0.5, 0.34, 0.4, CRATE);
  return 1.06;
}

function rescueLamp(b: Bench, x: number, floor: number) {
  b.disc(x, floor + 0.04, -0.1, 0.36, 0.08, 0.36, '#f2b01e', { id: 'load' });
  b.disc(x, floor + 0.24, -0.1, 0.26, 0.32, 0.26, '#fff2b0', {
    id: 'load-glass',
    glow: 0.55,
    clear: 0.15,
  });
  for (const a of [45, 135, 225, 315]) {
    const r = (a * Math.PI) / 180;
    b.box(
      x + Math.cos(r) * 0.13,
      floor + 0.24,
      -0.1 + Math.sin(r) * 0.13,
      0.03,
      0.32,
      0.03,
      '#f2b01e',
      {
        id: `load-bar${a}`,
      },
    );
  }
  b.cone(x, floor + 0.5, -0.1, 0.4, 0.2, 0.4, '#f2b01e', { id: 'load-top' });
  b.ring(x, floor + 0.64, -0.1, 0.12, 0.025, 0.12, INK, {
    id: 'load-handle',
    turn: [0, 90, 0],
  });
  return floor + 0.3;
}

/** A supply raft of five logs with a red crate, centred at the surface. */
function raft(b: Bench, x: number, y: number) {
  for (let i = 0; i < 5; i++)
    b.pill(x - 0.56 + i * 0.28, y + 0.05, 0, 0.26, 1.0, 0.26, WOOD, {
      id: `load-log${i}`,
      turn: [0, 90, 0],
    });
  b.box(x, y + 0.32, 0, 0.56, 0.38, 0.5, '#e2574c', { id: 'load' });
  b.box(x, y + 0.32, 0, 0.58, 0.06, 0.52, '#ffffff', { id: 'load-band' });
}

function balance({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const object = String(level.goal.object);
  const down = Number(level.goal.down);
  const up = Number(setup.up);
  const tested = outcome !== 'none';
  // Once tested, an unbalanced load starts to move the way the longer arrow
  // points, as in the flat picture.
  const shift = tested ? Math.max(-0.2, Math.min(0.2, (up - down) * 0.04)) : 0;
  if (object === 'raft') {
    const surface = 1.55;
    seaSlice(b, surface);
    raft(b, 0.5, surface + 0.04 + shift);
    forces(b, [0.5, surface + 0.05, 1.05], up, down, -0.95);
    b.solids.push(...place(pelly(), [-2.6, surface + 0.3, 0.1], 0.75, 30));
    return {
      solids: b.solids,
      focus: [0, 1.3, 0.3],
      distance: 5.4,
      ...OUTDOOR,
    };
  }
  storeRoom(b);
  const x = -0.3;
  let centre: number;
  if (object === 'book') {
    centre = desk(b, x);
    logbook(b, x, centre + Math.max(-0.08, shift));
  } else {
    const top = shelf(b, x);
    centre =
      rescueLamp(b, x, top + Math.max(-0.08, shift)) - Math.max(-0.08, shift);
  }
  forces(b, [x, centre, 0.52], up, down, -0.95);
  b.solids.push(...place(pelly(), [1.35, 0, 0.55], 0.9, 20));
  return {
    solids: b.solids,
    focus: [-0.3, 1.15, 0.2],
    distance: 5,
    ...ROOM_LIGHT,
  };
}

/* ---------- Newton-meter ---------- */

function scale({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const mass = Number(setup.mass);
  const unit = String(setup.unit);
  storeRoom(b);
  const X = -0.55;
  const Z = 0.3;
  // The beam and the newton-meter: a clear tube with a spring inside.
  b.box(0, 2.82, Z, 6.4, 0.16, 0.22, WOOD_DARK);
  b.ring(X, 2.7, Z, 0.14, 0.035, 0.14, INK, { turn: [0, 90, 0], metal: true });
  const top = 2.6;
  const bottom = 1.55;
  b.disc(X, top + 0.03, Z, 0.32, 0.06, 0.32, '#c23b32');
  b.disc(X, (top + bottom) / 2, Z, 0.3, top - bottom, 0.3, '#eef6fa', {
    clear: 0.55,
    rough: 0.15,
  });
  b.disc(X, bottom - 0.03, Z, 0.32, 0.06, 0.32, '#c23b32');
  b.box(X + 0.22, (top + bottom) / 2 - 0.02, Z, 0.1, 0.9, 0.12, '#ffffff', {
    print: { grid: [1, 8] },
  });
  // The spring stretches in step with the load's weight (10 N per kg).
  const stretch = tested ? mass * 0.05 : 0;
  const rest = 0.32;
  const pointer = top - 0.04 - rest - stretch;
  const coils = 8;
  for (let i = 0; i < coils; i++)
    b.ring(
      X,
      top - 0.04 - ((i + 0.5) * (rest + stretch)) / coils,
      Z,
      0.2,
      0.025,
      0.2,
      '#9aa3ad',
      {
        id: `coil${i}`,
        metal: true,
      },
    );
  b.box(X + 0.1, pointer, Z, 0.26, 0.03, 0.06, '#c23b32', { id: 'pointer' });
  const hook = pointer - 0.8;
  b.disc(X, (pointer + hook) / 2, Z, 0.03, pointer - hook, 0.03, '#5d6975', {
    id: 'rod',
    metal: true,
  });
  b.ring(X, hook, Z, 0.16, 0.035, 0.16, INK, {
    id: 'hook',
    turn: [0, 90, 0],
    metal: true,
  });
  // The crate: the same wood, so its volume grows in step with its mass.
  const s = 0.36 * Math.cbrt(mass);
  const cy = hook - 0.09 - s / 2;
  for (const side of [-1, 1])
    line(
      b,
      [X, hook - 0.07, Z],
      [X + side * s * 0.4, cy + s / 2, Z],
      0.02,
      '#5a4a3a',
      {
        id: `sling${side}`,
      },
    );
  b.box(X, cy, Z, s, s, s, CRATE, {
    id: 'crate',
    print: { text: `${mass} kg`, letters: 0.19 },
  });

  // The reading board on its stand.
  const RX = 1.0;
  b.disc(RX, 0.7, -0.15, 0.08, 1.4, 0.08, WOOD_DARK);
  b.disc(RX, 0.03, -0.15, 0.6, 0.06, 0.4, WOOD_DARK);
  tag(b, [RX, 2.25, -0.1], [1.7, 0.32], 'Newton-meter', { letters: 0.2 });
  tag(
    b,
    [RX, 1.76, -0.1],
    [1.7, 0.5],
    tested ? `${mass * 10} ${unit}` : `? ${unit}`,
    {
      letters: 0.34,
      board: '#ffffff',
    },
  );
  tag(b, [RX, 1.1, -0.1], [2.1, 0.32], `Target weight:\n${level.goal.weight}`, {
    letters: 0.19,
  });
  b.solids.push(...place(pelly(), [2.15, 0, 0.55], 0.85, -10));
  return {
    solids: b.solids,
    focus: [0.3, 1.4, 0.2],
    distance: 5.2,
    ...ROOM_LIGHT,
  };
}

/* ---------- Moon ---------- */

function moon({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const mass = Number(level.goal.mass);
  room(b, 6.4, 3.4, 3.1, {
    wall: '#dfe7ee',
    floor: '#9aa6b2',
    trim: '#56657a',
  });
  const Y = 0.5;
  const EARTH_PULL = 0.9;
  // Gravity on the Moon is about one sixth of Earth's, drawn to that scale.
  const MOON_PULL = EARTH_PULL / 6;
  for (const [i, x] of [
    [0, -1.35],
    [1, 1.35],
  ] as const) {
    const moonSide = i === 1;
    b.box(x, Y / 2, 0, 2.4, Y, 1.5, moonSide ? '#6c7682' : '#8a6a4a');
    b.box(x, Y + 0.03, 0, 2.42, 0.06, 1.52, moonSide ? '#b9bfc4' : GRASS);
    b.box(x, Y + 1.0, -0.78, 2.4, 2.0, 0.06, moonSide ? '#1c2733' : '#cfe6f5');
    const crate = 0.56;
    b.box(x - 0.3, Y + 0.06 + crate / 2, 0.1, crate, crate, crate, CRATE, {
      id: `crate${i}`,
      print: {
        text: !moonSide || setup.massThere === 'same' ? `${mass} kg` : 'less?',
        letters: 0.2,
      },
    });
    const pull =
      !moonSide || setup.weightThere === 'same' ? EARTH_PULL : MOON_PULL;
    arrow(
      b,
      [x + 0.35, Y + 1.0, 0.1],
      'down',
      pull,
      moonSide ? '#ff7a66' : DOWN,
      `pull${i}`,
    );
  }
  // Earth's sky: clouds and a sun. The Moon's sky: stars and a far Earth.
  for (const [x, y] of [
    [-2.0, 1.9],
    [-1.55, 2.05],
  ] as const)
    b.ball(x, y, -0.72, 0.5, 0.26, 0.06, '#ffffff', { castShadow: false });
  b.ball(-0.5, 2.1, -0.72, 0.3, 0.3, 0.06, '#ffd45c', {
    glow: 0.5,
    castShadow: false,
  });
  for (const [x, y] of [
    [0.5, 1.2],
    [0.9, 2.2],
    [1.6, 1.7],
    [2.35, 2.25],
    [2.45, 1.85],
    [1.2, 1.5],
  ] as const)
    b.ball(x, y, -0.74, 0.05, 0.05, 0.02, '#ffffff', {
      glow: 0.8,
      castShadow: false,
    });
  b.solids.push({
    shape: 'sphere',
    at: [2.3, 1.3, -0.7],
    size: [0.34, 0.34, 0.34],
    color: '#3a78c8',
    surface: 'earth',
    castShadow: false,
  });
  for (const [x, z, s] of [
    [0.55, 0.45, 0.3],
    [1.85, -0.4, 0.4],
    [2.2, 0.5, 0.22],
  ] as const)
    b.disc(x, Y + 0.065, z, s, 0.015, s, '#9ba2a8', { castShadow: false });
  // A small lander on the Moon.
  b.cone(0.55, Y + 0.3, -0.35, 0.3, 0.36, 0.3, '#dfe3e6', { metal: true });
  for (const sx of [-1, 1])
    line(
      b,
      [0.55 + sx * 0.08, Y + 0.2, -0.35],
      [0.55 + sx * 0.2, Y + 0.06, -0.35],
      0.025,
      '#c9a227',
      { metal: true },
    );

  tag(b, [-1.35, 2.25, -0.72], [1.1, 0.34], 'Earth', { letters: 0.24 });
  tag(b, [1.35, 2.27, -0.72], [1.1, 0.34], 'Moon', {
    letters: 0.24,
    ink: '#ffffff',
    board: '#2c3a4a',
    frame: '#8a97a6',
  });
  tag(b, [-1.35, 0.42, 0.86], [2.2, 0.32], 'Arrow:\npull of gravity', {
    letters: 0.19,
  });
  tag(
    b,
    [1.35, 0.42, 0.86],
    [2.2, 0.32],
    outcome === 'solved' ? 'Weaker pull,\nsame mass' : 'Your\nprediction',
    { letters: 0.19 },
  );
  tag(b, [1.1, 1.78, -0.72], [1.8, 0.32], `Mass unit: ${setup.unit}`, {
    letters: 0.19,
  });
  b.solids.push(...place(pelly(), [0.05, 0, 1.45], 0.62, 10));
  return {
    solids: b.solids,
    focus: [0, 1.2, 0],
    distance: 5.3,
    ...ROOM_LIGHT,
  };
}

/* ---------- Trials chart ---------- */

const READINGS = [
  ['a', 2.1],
  ['b', 2.0],
  ['c', 0.6],
] as const;
const PLANS: Record<string, string> = {
  average: 'Mix it in',
  biggest: 'Use biggest',
  repeat: 'Test again',
};

function trials({ setup }: ModelProps): Model3D {
  const b = bench();
  storeRoom(b, 2.3);
  // A chart board on legs with a ledge: each bar's height is its fall time.
  const base = 0.72;
  const per = 0.55;
  const bx = -0.45;
  const BZ = -0.95;
  b.box(bx, 1.7, BZ, 3.5, 2.1, 0.06, '#fbfdff');
  b.box(bx, 1.7, BZ - 0.03, 3.62, 2.22, 0.04, WOOD_DARK);
  for (const sx of [-1, 1])
    b.box(bx + sx * 1.7, 0.6, BZ - 0.06, 0.08, 1.2, 0.08, WOOD_DARK);
  for (let n = 0; n <= 2; n++) {
    b.box(
      bx + 0.2,
      base + n * per,
      BZ + 0.04,
      3.0,
      0.02,
      0.01,
      n ? '#9fb3c4' : INK,
    );
    tag(b, [bx - 1.55, base + n * per, BZ + 0.05], [0.3, 0.3], String(n));
  }
  const LZ = BZ + 0.38;
  b.box(bx + 0.2, base - 0.03, LZ, 3.0, 0.06, 0.66, WOOD);
  for (const sx of [-1, 1])
    b.box(
      bx + 0.2 + sx * 1.4,
      (base - 0.06) / 2,
      LZ,
      0.08,
      base - 0.06,
      0.6,
      WOOD_DARK,
    );
  READINGS.forEach(([id, value], i) => {
    const x = bx - 0.45 + i * 0.95;
    const picked = setup.odd === id;
    const h = value * per;
    b.box(x, base + h / 2, LZ, 0.5, h, 0.4, picked ? '#f2a35e' : '#4aa3d6', {
      id: `bar${i}`,
      glow: picked ? 0.15 : 0,
    });
    tag(b, [x, base + h + 0.3, LZ], [0.7, 0.32], value.toFixed(1), {
      board: picked ? '#fde9d6' : undefined,
      frame: picked ? '#8a3503' : undefined,
    });
    tag(b, [x, base - 0.3, LZ + 0.36], [0.8, 0.3], `Drop ${i + 1}`, {
      letters: 0.22,
    });
  });
  tag(b, [bx + 0.2, 2.58, BZ + 0.05], [3.0, 0.32], 'Fall time in seconds', {
    letters: 0.22,
  });
  // The plan on an easel board.
  const px = -2.5;
  line(b, [px - 0.35, 0, 0.3], [px - 0.1, 1.6, 0.15], 0.05, WOOD_DARK);
  line(b, [px + 0.35, 0, 0.3], [px + 0.1, 1.6, 0.15], 0.05, WOOD_DARK);
  tag(b, [px, 1.25, 0.25], [1.5, 0.66], `Plan:\n${PLANS[String(setup.next)]}`);
  b.solids.push(...place(pelly(), [1.9, 0, 0.3], 0.9, 15));
  return {
    solids: b.solids,
    focus: [-0.1, 1.3, -0.3],
    distance: 5.3,
    ...ROOM_LIGHT,
  };
}

/* ---------- Sinking anchor ---------- */

function anchor(b: Bench, x: number, y: number, z: number) {
  const C = '#33475a';
  const f = { metal: true };
  b.box(x, y, z, 0.08, 0.8, 0.08, C, { id: 'anchor-shank', ...f });
  b.ring(x, y + 0.47, z, 0.16, 0.045, 0.16, C, {
    id: 'anchor-ring',
    turn: [0, 90, 0],
    ...f,
  });
  b.box(x, y + 0.28, z, 0.46, 0.07, 0.07, C, { id: 'anchor-stock', ...f });
  line(b, [x, y - 0.4, z], [x - 0.3, y - 0.18, z], 0.08, C, {
    id: 'anchor-arm-l',
    ...f,
  });
  line(b, [x, y - 0.4, z], [x + 0.3, y - 0.18, z], 0.08, C, {
    id: 'anchor-arm-r',
    ...f,
  });
  for (const side of [-1, 1])
    b.cone(x + side * 0.32, y - 0.12, z, 0.13, 0.18, 0.08, C, {
      id: `anchor-fluke${side}`,
      turn: [0, 0, -side * 20],
      ...f,
    });
}

function sink({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const surface = 2.2;
  seaSlice(b, surface);
  const ax = -0.75;
  const sinks = outcome === 'solved';
  const ay = sinks ? 0.52 : 1.3;
  // The dinghy above, holding the anchor on a rope.
  b.box(ax, surface + 0.08, 0, 0.9, 0.2, 0.44, BOAT);
  b.box(ax, surface + 0.19, 0, 0.92, 0.03, 0.46, '#ffffff');
  line(b, [ax, surface + 0.08, 0], [ax, ay + 0.47, 0], 0.025, '#c9a66b', {
    id: 'rope',
  });
  anchor(b, ax, ay, 0);
  forces(b, [0.45, 1.3, 1.0], Number(setup.up), Number(setup.down), 1.05);
  tag(
    b,
    [1.25, surface + 0.5, 0.3],
    [2.6, 0.34],
    `Prediction:\nit ${setup.motion}`,
    {
      letters: 0.2,
    },
  );
  b.solids.push(...place(pelly(), [-2.6, surface + 0.3, 0], 0.75, 30));
  return {
    solids: b.solids,
    focus: [0, 1.45, 0.3],
    distance: 5.6,
    ...OUTDOOR,
  };
}

export function model(props: ModelProps): Model3D {
  switch (props.level.mode) {
    case 'drop':
      return drop(props);
    case 'hull':
      return hullRun(props);
    case 'balance':
      return balance(props);
    case 'scale':
      return scale(props);
    case 'moon':
      return moon(props);
    case 'trials':
      return trials(props);
    default:
      return sink(props);
  }
}
