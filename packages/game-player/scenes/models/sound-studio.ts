import { PATHS, pitchOf } from '@studytomy/game-engine/sound-studio';
import type { Lamp, Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Echo's Sound Studio in 3D: a cosy recording studio inside a cave, with rock
 * walls, a moonlit opening, fairy lights and foam panels. Echo the bat, in
 * mint headphones, works the desk. Each mode puts its own apparatus on the
 * studio floor: a scaled string on a sounding board with a wave monitor, a
 * bell sending sound through a tank of particles, a rack of four equal race
 * paths, the drum-to-ear journey and two wave monitors for labelling sounds.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const INK = '#172b3a';
const ROCK = '#2d2548';
const ROCK_LIGHT = '#3d3263';
const ROCK_DARK = '#221c3a';
const WOOD = '#c98d50';
const WOOD_DARK = '#8f5a2b';
const SCREEN = '#120e22';
const WAVE = '#8be0b5';
const TRAIL = '#c8501e';
const PARTICLE = '#33566d';
const GOLD = '#f2b01e';
const SKIN = '#e2b48e';
const TINT: Readonly<Record<string, string>> = {
  steel: '#c4ced6',
  water: '#a9d6ee',
  air: '#eef6fb',
  empty: '#1c2733',
};
/** Share of a lane's length between particles, as in the flat picture. */
const SPACING: Readonly<Record<string, number>> = {
  steel: 14,
  water: 21,
  air: 38,
};

/** Letters 0.04 of the camera distance read over 10 px high on a phone. */
const lettersFor = (distance: number) => distance * 0.04;

/** A repeatable scatter, so a gas or liquid looks the same in every picture. */
const jitter = (i: number, salt: number) => {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

/** A printed board with a stable id, so it glides when its place changes. */
function tag(
  b: Bench,
  id: string,
  [x, y, z]: V3,
  [w, h]: readonly [number, number],
  text: string,
  {
    letters,
    board = '#fff8ec',
    ink = INK,
    frame = WOOD_DARK,
  }: { letters: number; board?: string; ink?: string; frame?: string },
) {
  b.box(x, y, z - 0.035, w + 0.08, h + 0.08, 0.05, frame, {
    id: `${id}-frame`,
  });
  b.box(x, y, z, w, h, 0.05, board, {
    id,
    rough: 0.85,
    print: { text, letters, ink },
  });
}

/**
 * A wave drawn as one flat band: so many cycles across its width, with peaks
 * this high, like the trace on a studio monitor.
 */
function wave(
  b: Bench,
  id: string,
  [x, y, z]: V3,
  width: number,
  cycles: number,
  peak: number,
  color = WAVE,
) {
  const thick = 0.045;
  const height = 2 * peak + thick;
  const points = Math.max(48, Math.round(cycles * 14));
  const line = (offset: number) =>
    Array.from({ length: points + 1 }, (_, i) => {
      const at = i / points;
      return [
        at - 0.5,
        (Math.sin(at * cycles * 2 * Math.PI) * peak + offset) / height,
      ] as const;
    });
  b.plate(x, y, z, width, height, 0.02, color, {
    id,
    glow: 0.55,
    castShadow: false,
    outline: [...line(thick / 2), ...line(-thick / 2).reverse()],
  });
}

/** Echo: a round young bat in mint headphones, about 1.3 m tall, facing +z. */
function echo(flying: boolean): Solid[] {
  const b = bench();
  const fur = '#7d6aa8';
  const wing = '#4a3b73';
  b.ball(0, 0.45, 0, 0.52, 0.62, 0.46, fur, { id: 'echo-body' });
  b.ball(0, 0.42, 0.13, 0.32, 0.4, 0.24, '#c9b8e8', { id: 'echo-belly' });
  b.ball(0, 0.92, 0, 0.52, 0.46, 0.46, fur, { id: 'echo-head' });
  for (const side of [-1, 1]) {
    b.cone(side * 0.16, 1.22, -0.02, 0.17, 0.34, 0.1, fur, {
      id: `echo-ear${side}`,
      turn: [0, 0, -side * 12],
    });
    b.cone(side * 0.16, 1.2, 0.02, 0.09, 0.22, 0.04, '#f0a8c0', {
      id: `echo-inner${side}`,
      turn: [0, 0, -side * 12],
    });
    b.ball(side * 0.09, 0.95, 0.19, 0.12, 0.14, 0.07, '#ffffff', {
      id: `echo-eye${side}`,
    });
    b.ball(side * 0.09, 0.94, 0.225, 0.06, 0.07, 0.03, INK, {
      id: `echo-pupil${side}`,
    });
    b.ball(side * 0.15, 0.85, 0.18, 0.07, 0.04, 0.03, '#f0a8c0', {
      id: `echo-cheek${side}`,
    });
    b.cone(side * 0.035, 0.79, 0.205, 0.03, 0.05, 0.02, '#ffffff', {
      id: `echo-fang${side}`,
      turn: [0, 0, 180],
    });
    // Scalloped wings: spread wide in flight, folded at the sides on the ground.
    const spread = flying ? 0.62 : 0.4;
    b.plate(
      side * spread,
      flying ? 0.7 : 0.5,
      -0.03,
      flying ? 0.8 : 0.5,
      0.56,
      0.03,
      wing,
      {
        id: `echo-wing${side}`,
        turn: [side * (flying ? 8 : 22), 0, flying ? side * 10 : 0],
        outline: (
          [
            [-0.5, 0.42],
            [0.5, 0.5],
            [0.46, -0.02],
            [0.3, -0.4],
            [0.16, -0.16],
            [0, -0.46],
            [-0.16, -0.2],
            [-0.34, -0.42],
            [-0.5, -0.2],
          ] as const
        ).map(([px, py]) => [side * px, py] as const),
      },
    );
    // Headphones: a band over the head and a cup on each side.
    b.rod(side * 0.13, 1.16, side * 0.27, 0.98, 0, 0.05, '#2a2040');
    b.disc(side * 0.27, 0.92, 0, 0.16, 0.08, 0.16, WAVE, {
      id: `echo-cup${side}`,
      turn: [0, 0, 90],
    });
    b.disc(side * 0.24, 1.05, 0, 0.03, 0.05, 0.03, '#2a2040');
    b.ball(side * 0.12, 0.08, 0.06, 0.12, 0.08, 0.14, '#5d4b88', {
      id: `echo-foot${side}`,
    });
  }
  b.box(0, 1.17, 0, 0.28, 0.05, 0.06, '#2a2040', { id: 'echo-band' });
  return b.solids;
}

/** The cave studio: rock walls, a moonlit opening, foam, lights and a rug. */
function cave(b: Bench, { wide = 11, back = -2.1, onAir = true } = {}): Lamp[] {
  const front = 2.6;
  b.box(0, -0.06, (front + back) / 2, wide, 0.12, front - back, '#4f4470', {
    rough: 0.95,
  });
  b.disc(0.2, 0.01, 0.55, 5.4, 0.02, 3.2, '#8b3a52', { rough: 1 });
  b.ring(0.2, 0.025, 0.55, 5.1, 0.03, 2.9, '#d9a441', { castShadow: false });
  // The back wall, with rocky bulges that round its top into a cave.
  b.box(0, 2.1, back - 0.1, wide, 4.2, 0.2, ROCK, { rough: 1 });
  for (const [x, y, w, h, c] of [
    [-4.3, 1.4, 1.8, 3.6, ROCK_LIGHT],
    [4.3, 1.5, 1.8, 3.8, ROCK_LIGHT],
    [-3.2, 4.1, 3.2, 1.4, ROCK_DARK],
    [0, 4.4, 4.4, 1.4, ROCK_LIGHT],
    [3.3, 4.1, 3.2, 1.5, ROCK_DARK],
  ] as const)
    b.ball(x, y, back + 0.05, w, h, 0.9, c, { rough: 1, castShadow: false });
  // Stalactites hang from the roof of the cave.
  for (const [x, s] of [
    [-2.6, 0.5],
    [-1.9, 0.32],
    [1.4, 0.42],
    [2.2, 0.28],
    [-0.6, 0.26],
  ] as const)
    b.cone(x, 3.7 - s / 2, back + 0.3, s * 0.45, s, s * 0.45, '#4b3f73', {
      turn: [0, 180],
      castShadow: false,
    });
  // An opening in the rock with the moon outside.
  b.disc(3.0, 2.75, back + 0.01, 1.2, 0.02, 1.2, '#15234a', {
    turn: [0, 90],
    castShadow: false,
  });
  b.ball(3.15, 2.85, back + 0.05, 0.42, 0.42, 0.1, '#f4ecc8', {
    glow: 0.7,
    castShadow: false,
  });
  for (const [x, y] of [
    [2.65, 3.05],
    [2.8, 2.45],
    [3.4, 2.5],
  ] as const)
    b.ball(x, y, back + 0.03, 0.04, 0.04, 0.02, '#ffffff', { glow: 0.8 });
  // Foam panels for a quiet recording room.
  for (const x of [-3.0, -1.9])
    b.box(x, 2.3, back + 0.03, 0.9, 1.2, 0.08, '#4b3f73', {
      print: { grid: [3, 4], ink: '#332a55' },
      rough: 1,
    });
  // Fairy lights strung across the rock.
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = -3.6 + t * 5.6;
    const y =
      3.35 - Math.sin(t * Math.PI) * 0.35 - Math.sin(t * Math.PI * 2) * 0.08;
    b.ball(
      x,
      y,
      back + 0.12,
      0.08,
      0.1,
      0.08,
      ['#ffd65c', '#8be0b5', '#ff9ec7'][i % 3],
      {
        glow: 0.7,
        castShadow: false,
      },
    );
  }
  // An ON AIR light over the studio.
  if (onAir)
    sign(b, [0.2, 3.1, back + 0.08], [0.8, 0.26], 'ON AIR', {
      board: '#c8323c',
      frame: '#5a1a20',
      ink: '#ffffff',
      glow: 0.4,
      letters: 0.16,
    });
  return [
    { at: [0, 3.2, 2], color: '#ffd9a0', power: 3.2, reach: 9 },
    { at: [3, 2.8, back + 0.6], color: '#9fb8ff', power: 1.2, reach: 5 },
    { at: [-3, 2.2, 0.6], color: '#c9a0ff', power: 1.2, reach: 6 },
  ];
}

/** A studio speaker cabinet for the corner. */
function speaker(b: Bench, x: number, z: number, s = 1) {
  b.box(x, 0.55 * s, z, 0.6 * s, 1.1 * s, 0.5 * s, '#1f1a30');
  for (const [y, r] of [
    [0.8, 0.34],
    [0.35, 0.22],
  ] as const) {
    b.disc(x, y * s, z + 0.25 * s, r * s, 0.03, r * s, '#5b5478', {
      turn: [0, 90],
    });
    b.disc(
      x,
      y * s,
      z + 0.27 * s,
      r * 0.35 * s,
      0.03,
      r * 0.35 * s,
      '#8a83a8',
      {
        turn: [0, 90],
      },
    );
  }
}

/** The particles of a material in a box, in the flat picture's counts. */
function particles(
  b: Bench,
  id: string,
  material: string,
  [x, y, z]: V3,
  width: number,
  height: number,
  units: number,
) {
  const gap = SPACING[material];
  if (gap === undefined) return;
  // Counts as in the flat picture, whose boxes measure `units` per metre here.
  const across = Math.floor((width * units - 8) / gap);
  const down = Math.max(
    1,
    Math.floor((height * units - 6) / Math.min(gap, 24)),
  );
  const step = width / across;
  const rise = height / down;
  const size = Math.min(0.15, step * 0.92, rise * 0.92);
  for (let c = 0; c < across; c++)
    for (let r = 0; r < down; r++) {
      const n = c * down + r;
      // A solid keeps a regular lattice; a liquid and a gas are jumbled.
      const loose =
        material === 'steel' ? 0 : material === 'water' ? 0.35 : 0.6;
      b.ball(
        x - width / 2 + step * (c + 0.5 + jitter(n, 1) * loose),
        y - height / 2 + rise * (r + 0.5 + jitter(n, 2) * loose * 0.7),
        z + jitter(n, 3) * 0.1,
        size,
        size,
        size,
        PARTICLE,
        { id: `${id}-p${n}`, castShadow: false },
      );
    }
}

/** A see-through tank of one material, with its particles inside. */
function tank(
  b: Bench,
  id: string,
  material: string,
  [x, y, z]: V3,
  [w, h, d]: V3,
  units: number,
) {
  const empty = material === 'empty';
  b.box(x, y, z, w, h, d, TINT[material], {
    id: `${id}-tank`,
    clear: empty ? 0.15 : material === 'air' ? 0.7 : 0.5,
    rough: material === 'steel' ? 0.3 : 0.15,
    metal: material === 'steel',
    castShadow: false,
  });
  particles(b, id, material, [x, y, z + d * 0.18], w - 0.1, h - 0.08, units);
  for (const side of [-1, 1])
    b.box(x + (side * w) / 2, y, z, 0.06, h + 0.06, d + 0.06, '#2a2040', {
      id: `${id}-cap${side}`,
    });
}

/** A brass bell on a stand, with the mallet resting or striking. */
function bell(
  b: Bench,
  x: number,
  z: number,
  struck: boolean,
  ringing: boolean,
) {
  b.box(x, 0.06, z, 0.8, 0.12, 0.6, WOOD_DARK);
  for (const side of [-1, 1])
    b.box(x + side * 0.34, 0.75, z, 0.07, 1.3, 0.07, WOOD_DARK);
  b.box(x, 1.42, z, 0.78, 0.07, 0.08, WOOD_DARK);
  b.disc(x, 0.95, z, 0.56, 0.62, 0.56, GOLD, {
    taper: 0.55,
    metal: true,
    rough: 0.25,
  });
  b.ball(x, 1.26, z, 0.32, 0.22, 0.32, GOLD, { metal: true, rough: 0.25 });
  b.disc(x, 1.36, z, 0.05, 0.1, 0.05, '#5b3a1e');
  b.ring(x, 0.66, z, 0.6, 0.05, 0.6, '#d99a0e', { metal: true });
  b.ball(x, 0.6, z, 0.1, 0.1, 0.1, INK);
  // The mallet: lying by the stand, or swung against the bell.
  if (struck) {
    b.box(x + 0.5, 0.95, z + 0.2, 0.6, 0.05, 0.05, '#7b5b36', {
      id: 'mallet-handle',
      turn: [0, 0, 35],
    });
    b.ball(x + 0.28, 0.82, z + 0.2, 0.14, 0.14, 0.14, '#c0503f', {
      id: 'mallet-head',
    });
  } else {
    b.box(x + 0.2, 0.15, z + 0.42, 0.6, 0.05, 0.05, '#7b5b36', {
      id: 'mallet-handle',
    });
    b.ball(x - 0.1, 0.17, z + 0.42, 0.14, 0.14, 0.14, '#c0503f', {
      id: 'mallet-head',
    });
  }
  // A struck bell vibrates: rings of sound spread out around it.
  if (ringing)
    [0.85, 1.15].forEach((size, i) =>
      b.ring(x, 0.95, z, size, 0.03, size, '#b54708', {
        id: `bell-ring${i}`,
        motion: 'pulse',
        castShadow: false,
        glow: 0.3,
      }),
    );
}

/** An ear, facing left towards the sound, with its canal to the eardrum. */
function ear(b: Bench, [x, y, z]: V3, s = 1) {
  const outline = [
    [-0.1, -0.5],
    [-0.32, -0.3],
    [-0.44, 0.0],
    [-0.42, 0.26],
    [-0.28, 0.44],
    [0.0, 0.5],
    [0.26, 0.42],
    [0.4, 0.2],
    [0.36, -0.04],
    [0.2, -0.18],
    [0.12, -0.34],
    [0.06, -0.5],
  ] as const;
  b.plate(x, y, z, 0.8 * s, 1.1 * s, 0.14 * s, SKIN, {
    outline,
    turn: [-35, 0],
  });
  b.ring(
    x + 0.03 * s,
    y + 0.05 * s,
    z + 0.08 * s,
    0.5 * s,
    0.06 * s,
    0.6 * s,
    '#c99a74',
    {
      turn: [-35, 90],
    },
  );
  b.disc(
    x + 0.05 * s,
    y - 0.05 * s,
    z + 0.09 * s,
    0.16 * s,
    0.03,
    0.16 * s,
    '#5a3426',
    {
      turn: [-35, 90],
    },
  );
  b.disc(
    x + 0.055 * s,
    y - 0.05 * s,
    z + 0.1 * s,
    0.09 * s,
    0.03,
    0.09 * s,
    '#f0a8c0',
    {
      turn: [-35, 90],
    },
  );
}

function studio(b: Bench, lamps: Lamp[], focus: V3, distance: number): Model3D {
  return {
    solids: b.solids,
    focus,
    distance,
    sky: '#1d1833',
    horizon: '#3d3263',
    lighting: 'stage',
    lamps,
    shadowSpan: 4.5,
  };
}

/* ---------------------------------------------------------------- String */

function stringModel({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const lamps = cave(b);
  const distance = 6.6;
  const L = lettersFor(distance);
  const tested = outcome !== 'none';
  const cm = Number(setup.length);
  const note = pitchOf(setup);
  const tight = setup.tightness;
  const top = level.start.tightness === undefined ? 5 : 10;
  const target = Number(level.goal.pitch);
  // Drawn to scale: 1 cm of string is 6.5 cm of the scene.
  const scale = 0.065;
  const x0 = -1.75;
  const len = cm * scale;

  // The sounding board on its stand.
  b.box(0, 0.42, 0, 3.9, 0.08, 0.9, WOOD_DARK);
  for (const sx of [-1.8, 1.8]) b.box(sx, 0.2, 0, 0.1, 0.4, 0.7, '#5f3a1a');
  b.box(0, 0.75, 0, 3.9, 0.6, 0.7, WOOD, { rough: 0.5 });
  b.disc(0, 1.06, 0, 0.42, 0.02, 0.42, '#4b2c12');
  b.ring(0, 1.065, 0, 0.5, 0.04, 0.5, '#f0c48a', { castShadow: false });
  // A ruler along the front edge, with a mark every 10 cm.
  b.box(x0 + 1.625, 0.92, 0.37, 3.25, 0.12, 0.03, '#f3ecdf', {
    print: { grid: [5, 1], ink: '#8f5a2b' },
  });
  // The tuning peg at the fixed end, turned further when the string is tight.
  b.disc(x0 - 0.2, 1.12, 0, 0.12, 0.24, 0.12, '#3a2a1e');
  b.box(x0 - 0.2, 1.28, 0, 0.26, 0.08, 0.05, '#f3ecdf', {
    id: 'peg',
    turn: [tight === 'tight' ? 70 : 0, 0],
  });
  // The fixed bridge and the sliding bridge that sets the length.
  b.box(x0, 1.1, 0, 0.08, 0.2, 0.5, '#f3ecdf');
  b.box(x0 + len, 1.1, 0, 0.08, 0.2, 0.5, '#f3ecdf', { id: 'bridge' });
  b.box(x0 + len + 0.2, 1.08, 0, 0.3, 0.06, 0.5, '#f3ecdf', {
    id: 'bridge-foot',
  });
  const thick = tight === 'loose' ? 0.05 : 0.032;
  b.box(x0 + len / 2, 1.2, 0, len, thick, thick, '#ffffff', {
    id: 'string',
    glow: 0.35,
    rough: 0.3,
  });
  // The rest of the string, past the bridge, is damped and does not sound.
  b.box(
    (x0 + len + 1.95) / 2,
    1.16,
    0,
    Math.max(0.01, 1.95 - x0 - len),
    0.012,
    0.012,
    '#9aa3ad',
    {
      id: 'string-rest',
    },
  );
  if (tested) {
    // A plucked string swings mainly as one loop; a harder pluck swings wider.
    const swing =
      { gentle: 0.07, medium: 0.15, hard: 0.27 }[String(setup.pluck)] ?? 0.1;
    const lens = Array.from({ length: 33 }, (_, i) => {
      const t = i / 32;
      return [t - 0.5, 0.5 * (1 - (2 * t - 1) ** 2)] as const;
    });
    b.plate(x0 + len / 2, 1.2, 0, len, swing * 2, 0.02, '#ffffff', {
      id: 'swing',
      clear: 0.65,
      glow: 0.3,
      castShadow: false,
      outline: [...lens, ...lens.map(([px, py]) => [-px, -py] as const)],
    });
  }
  tag(b, 'length', [x0 + len / 2, 1.64, 0], [1.4, 0.42], `${cm} cm`, {
    letters: L,
    board: '#fff8ec',
  });

  // The monitor on the wall, with the sound wave once the string is plucked.
  b.box(0, 2.45, -1.6, 3.9, 1.05, 0.12, '#2a2040');
  b.box(0, 2.45, -1.52, 3.7, 0.9, 0.04, SCREEN, {
    glow: 0.05,
    print: tested
      ? undefined
      : { text: 'Pluck to see the sound wave', letters: L, ink: '#cfc7ea' },
  });
  if (tested)
    wave(
      b,
      'string-wave',
      [0, 2.45, -1.48],
      3.5,
      Math.max(1, note) * 2,
      { gentle: 0.08, medium: 0.19, hard: 0.36 }[String(setup.pluck)] ?? 0.12,
    );

  // The note strip: green marks the target, yellow the note played.
  const stripW = 4.0;
  const cell = stripW / top;
  for (let i = 0; i < top; i++) {
    const n = i + 1;
    const played = tested && n === note;
    const goal = n === target;
    const x = -stripW / 2 + (i + 0.5) * cell;
    if (goal)
      b.box(x, 0.32, 1.0, cell - 0.01, 0.5, 0.05, WAVE, {
        id: `key-ring${n}`,
        glow: 0.3,
      });
    b.box(
      x,
      0.32,
      1.04,
      cell - 0.08,
      0.42,
      0.06,
      played ? '#ffd65c' : goal ? '#3f7f63' : '#4a4166',
      {
        id: `key${n}`,
        glow: played ? 0.3 : 0,
        print: { text: String(n), letters: L, ink: played ? INK : '#ffffff' },
      },
    );
  }
  // A plaque on the sounding board explains the colours.
  sign(b, [0, 0.64, 0.4], [3.6, 0.4], 'Green key: target note', {
    letters: L * 0.95,
    board: '#1f3b30',
    ink: '#bff0d6',
    frame: '#d9a441',
  });
  sign(b, [-stripW / 2 - 0.55, 0.32, 1.04], [0.9, 0.4], 'Low', { letters: L });
  sign(b, [stripW / 2 + 0.6, 0.32, 1.04], [1.0, 0.4], 'High', { letters: L });

  // What the learner has set that the string alone does not show, on a post
  // at Echo's mixing desk.
  b.disc(2.85, 0.75, 0.3, 0.08, 1.5, 0.08, '#2a2040');
  b.box(2.85, 0.05, 0.3, 0.6, 0.1, 0.5, '#2a2040');
  sign(b, [2.85, 1.5, 0.35], [1.3, 0.66], `Pluck:\n${String(setup.pluck)}`, {
    letters: L * 0.85,
  });
  if (tight)
    sign(
      b,
      [2.85, 0.95, 0.35],
      [1.3, 0.34],
      tight === 'tight' ? 'Tight' : 'Loose',
      {
        letters: L * 0.85,
        board: tight === 'tight' ? '#fff1c7' : '#fff8ec',
      },
    );
  speaker(b, 3.6, -1.3);
  b.solids.push(
    ...place(
      echo(outcome === 'solved'),
      [-3.3, outcome === 'solved' ? 1.3 : 0, 0.3],
      0.9,
      30,
    ),
  );
  return studio(b, lamps, [0.1, 1.15, 0], distance);
}

/* ---------------------------------------------------------------- Travel */

function travelModel({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const lamps = cave(b);
  const distance = 6.6;
  const L = lettersFor(distance);
  const tested = outcome !== 'none';
  const path = String(setup.path);
  const struck = setup.source === 'struck';
  const works = struck && PATHS[path].speed > 0;
  const whale = level.goal.listener === 'whale';

  bell(b, -2.55, 0, struck, struck && tested);
  b.box(-0.15, 0.18, 0, 2.9, 0.36, 0.9, '#3a2f5c');
  tank(b, 'path', path, [-0.15, 0.85, 0], [2.7, 0.9, 0.7], 210 / 2.7);
  tag(b, 'path-name', [-0.15, 1.98, -0.1], [2.9, 0.8], PATHS[path].name, {
    letters: L,
  });
  if (tested && works) {
    b.box(-0.35, 0.18, 0.5, 2.0, 0.08, 0.06, '#b54708', {
      id: 'arrow',
      glow: 0.2,
    });
    b.cone(0.75, 0.18, 0.5, 0.24, 0.24, 0.1, '#b54708', {
      id: 'arrow-head',
      turn: [0, 0, -90],
      glow: 0.2,
    });
  }

  if (whale) {
    // Her end of the path is under the sea.
    const x = 2.35;
    b.box(x, 0.85, 0, 1.5, 1.7, 1.0, '#3f93bd', {
      clear: 0.45,
      rough: 0.1,
      castShadow: false,
    });
    b.box(x, 0.12, 0, 1.46, 0.2, 0.96, '#e2cd97');
    b.box(x, 1.66, 0, 1.52, 0.08, 1.02, '#8fd0ec', {
      clear: 0.3,
      motion: 'pulse',
    });
    for (const [dx, h] of [
      [0.45, 0.6],
      [0.58, 0.4],
      [-0.5, 0.45],
    ] as const)
      b.pill(x + dx, 0.22 + h / 2, 0.25, 0.07, h, 0.07, '#2f7d5a', {
        motion: 'sway',
      });
    // The whale, nose towards the bell, with her tail curling up.
    const w = x - 0.12;
    b.ball(w, 0.85, 0.05, 0.86, 0.5, 0.5, '#4d7f9e', { id: 'whale' });
    b.ball(w - 0.02, 0.75, 0.12, 0.66, 0.26, 0.38, '#a9c8dc');
    b.cone(w + 0.48, 0.92, 0.05, 0.24, 0.3, 0.12, '#4d7f9e', {
      turn: [0, 0, -65],
    });
    b.plate(w + 0.66, 1.06, 0.05, 0.26, 0.24, 0.06, '#4d7f9e', {
      outline: [
        [-0.5, -0.3],
        [0.5, 0.5],
        [0.15, 0.0],
        [0.5, -0.5],
      ],
    });
    b.ball(w - 0.26, 0.92, 0.27, 0.09, 0.09, 0.06, '#ffffff');
    b.ball(w - 0.26, 0.92, 0.3, 0.045, 0.045, 0.02, INK);
    b.box(w + 0.35, 0.72, 0.29, 0.14, 0.03, 0.02, '#35617d');
    for (const [dx, dy, s] of [
      [-0.45, 1.3, 0.07],
      [-0.35, 1.45, 0.05],
    ] as const)
      b.ball(x + dx, dy, 0.3, s, s, s, '#d8f1fb', { motion: 'bob' });
  } else {
    // A long steel rail leads to Echo's ear, pressed against it.
    b.box(2.0, 0.55, 0, 1.6, 0.14, 0.18, '#aeb8c2', { metal: true });
    b.box(2.0, 0.45, 0, 1.6, 0.06, 0.34, '#aeb8c2', { metal: true });
    ear(b, [2.35, 1.2, 0.0], 0.9);
  }
  sign(
    b,
    [2.5, 2.45, -0.2],
    [1.9, 0.8],
    whale ? 'Under\nthe sea' : 'Ear on a\nsolid rail',
    {
      letters: L,
    },
  );
  if (tested && !works)
    tag(b, 'silence', [2.5, 3.08, -0.2], [1.6, 0.42], 'No sound', {
      letters: L,
      board: '#1c2733',
      ink: '#ffffff',
      frame: '#0d141b',
    });
  b.solids.push(
    ...place(
      echo(outcome === 'solved'),
      [-3.5, outcome === 'solved' ? 1.5 : 0, 0.9],
      0.8,
      30,
    ),
  );
  return studio(b, lamps, [0.3, 1.2, 0], distance);
}

/* ------------------------------------------------------------------ Race */

function raceModel({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const lamps = cave(b, { onAir: false });
  const distance = 7.6;
  const L = lettersFor(distance);
  const tested = outcome !== 'none';
  const lanes = ['air', 'water', 'steel', 'empty'];
  const start = -2.6;
  const long = 4.4;
  const label = 0.44;

  // The rack that holds four paths of equal length.
  for (const x of [start - 0.15, start + long + 0.15])
    b.box(x, 1.85, -0.25, 0.1, 3.7, 0.1, '#5f3a1a');
  // The tapper at the start sends a tap down every path at once.
  b.box(start - 0.06, 1.62, 0.05, 0.1, 3.0, 0.12, '#c0503f', {
    glow: tested ? 0.25 : 0,
  });
  lanes.forEach((id, i) => {
    const y = 3.0 - i * 0.9;
    const { speed } = PATHS[id];
    tank(b, id, id, [start + long / 2, y, 0], [long, 0.34, 0.4], 432 / long);
    sign(
      b,
      [start + 1.1, y + 0.42, 0.26],
      [2.2, label],
      PATHS[id].name.split(' with')[0],
      {
        letters: L,
      },
    );
    // A microphone at the far end listens for the sound.
    b.disc(start + long + 0.28, y, 0.05, 0.06, 0.22, 0.06, '#2a2040', {
      turn: [0, 0, 90],
    });
    b.ball(start + long + 0.45, y, 0.05, 0.16, 0.16, 0.16, '#9aa3ad', {
      metal: true,
    });
    const picks = [
      setup.fast === id ? 'first' : '',
      setup.slow === id ? 'last' : '',
      setup.silent === id ? 'silent' : '',
    ].filter(Boolean);
    if (picks.length) {
      // The learner's picks, beside the lane's name.
      const text = `You chose ${picks.join(' + ')}`;
      const w = Math.min(2.75, text.length * 0.175);
      tag(
        b,
        `pick-${id}`,
        [start + 2.35 + w / 2, y + 0.42, 0.26],
        [w, label],
        text,
        {
          letters: L * 0.9,
          board: '#efe6ff',
          ink: '#50337a',
          frame: '#50337a',
        },
      );
    }
    if (tested && speed > 0) {
      // How far the sound got in the same time, to scale against steel.
      const reach = (long - 0.1) * (speed / PATHS.steel.speed);
      const x = start + 0.05;
      b.box(x + reach / 2, y, 0.24, reach, 0.12, 0.03, '#ffffff', {
        id: `trail-edge-${id}`,
      });
      b.box(x + reach / 2, y, 0.26, reach, 0.08, 0.03, TRAIL, {
        id: `trail-${id}`,
        glow: 0.35,
      });
      b.ball(x + reach, y, 0.27, 0.14, 0.14, 0.06, '#fff2ab', {
        id: `trail-end-${id}`,
        glow: 0.5,
      });
    }
    if (tested && speed === 0)
      tag(b, 'no-sound', [start + long / 2, y, 0.26], [1.8, 0.42], 'No sound', {
        letters: L,
        board: '#1c2733',
        ink: '#ffffff',
        frame: '#0d141b',
      });
  });
  sign(
    b,
    [start + long / 2, 4.15, -0.2],
    tested ? [5.2, 0.46] : [4.2, 0.86],
    tested
      ? 'Sound travel in the same time'
      : 'Which path will carry\nthe sound furthest?',
    { letters: L },
  );
  b.solids.push(
    ...place(
      echo(outcome === 'solved'),
      [-3.6, outcome === 'solved' ? 1.2 : 0, 0.9],
      0.85,
      30,
    ),
  );
  return studio(b, lamps, [0.1, 2.05, 0], distance);
}

/* ----------------------------------------------------------------- Steps */

function stepsModel({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const lamps = cave(b);
  const distance = 6.6;
  const L = lettersFor(distance);
  const spots: Readonly<Record<string, number>> = {
    vibrate: -2.2,
    pass: 0,
    ear: 2.2,
  };

  // The drum, with a stick resting on its skin.
  const dx = -2.2;
  b.disc(dx, 0.45, 0, 1.0, 0.7, 1.0, '#b5542f', { id: 'drum' });
  b.ring(dx, 0.78, 0, 1.04, 0.06, 1.04, '#f3ecdf');
  b.ring(dx, 0.12, 0, 1.04, 0.06, 1.04, '#f3ecdf');
  b.disc(dx, 0.81, 0, 0.98, 0.02, 0.98, '#f3ecdf', { id: 'drum-skin' });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.rod(
      dx + Math.cos(a) * 0.5,
      0.15,
      dx + Math.cos(a + 0.6) * 0.5,
      0.75,
      Math.sin(a) * 0.5,
      0.025,
      '#f0c48a',
    );
  }
  b.box(dx + 0.25, 1.05, 0.1, 0.6, 0.05, 0.05, '#7b5b36', {
    turn: [0, 0, -40],
  });
  // Air particles between the drum and the ear, spread out as in a gas.
  for (let i = 0; i < 24; i++)
    b.ball(
      (jitter(i, 4) + 0.5) * 2.4 - 1.2,
      0.35 + (jitter(i, 5) + 0.5) * 1.3,
      jitter(i, 6) * 0.8,
      0.1,
      0.1,
      0.1,
      '#6d8ba0',
      { castShadow: false },
    );
  ear(b, [2.2, 0.95, 0], 1);

  sign(b, [-2.2, 1.6, 0.1], [1.9, 0.42], 'Drum skin', { letters: L });
  sign(b, [0, 2.15, 0.1], [2.5, 0.42], 'Air particles', { letters: L });
  sign(b, [2.2, 1.9, 0.1], [1.6, 0.42], 'Eardrum', { letters: L });

  // The learner's numbered steps, placed under what each one describes.
  const order = [setup.one, setup.two, setup.three].map(String);
  order.forEach((step, i) => {
    const count = order.filter((item) => item === step).length;
    const same = order.slice(0, i).filter((item) => item === step).length;
    const x = (spots[step] ?? 0) + (same - (count - 1) / 2) * 0.7;
    const color = outcome === 'solved' ? '#1d6b3a' : '#01304c';
    b.disc(x, 0.42, 1.0, 0.64, 0.06, 0.64, color, {
      id: `step${i}-token`,
      turn: [0, 90],
    });
    b.ring(x, 0.42, 1.03, 0.64, 0.04, 0.64, '#ffffff', {
      id: `step${i}-rim`,
      turn: [0, 90],
    });
    b.box(x, 0.42, 1.04, 0.42, 0.42, 0.02, color, {
      id: `step${i}`,
      print: { text: String(i + 1), letters: L * 1.15, ink: '#ffffff' },
    });
  });
  if (outcome === 'solved')
    [-1.1, 0, 1.1].forEach((x, i) =>
      b.ring(x, 1.0, 0, 0.5, 0.03, 0.5, '#ffd65c', {
        id: `pass${i}`,
        turn: [0, 0, 90],
        glow: 0.4,
        motion: 'pulse',
        castShadow: false,
      }),
    );
  speaker(b, 3.7, -1.3);
  b.solids.push(
    ...place(
      echo(outcome === 'solved'),
      [3.5, outcome === 'solved' ? 1.3 : 0, -0.6],
      0.85,
      -30,
    ),
  );
  return studio(b, lamps, [0, 1.0, 0.2], distance);
}

/* ----------------------------------------------------------------- Scope */

/** Small figures for each sound being labelled, about 0.7 m tall. */
function figureSolids(name: string): Solid[] {
  const b = bench();
  const [x, y, z] = [0, 0, 0];
  figure(b, name, x, y, z);
  return b.solids;
}

function figure(b: Bench, name: string, x: number, y: number, z: number) {
  switch (name) {
    case 'mouse':
      b.ball(x, y + 0.2, z, 0.5, 0.36, 0.34, '#9aa3ad');
      b.ball(x - 0.27, y + 0.28, z, 0.26, 0.24, 0.24, '#9aa3ad');
      for (const side of [-1, 1])
        b.disc(
          x - 0.27,
          y + 0.45,
          z + side * 0.1,
          0.16,
          0.03,
          0.16,
          '#f0a8c0',
          { turn: [0, 90] },
        );
      b.ball(x - 0.4, y + 0.27, z, 0.05, 0.05, 0.05, '#f0a8c0');
      b.ball(x - 0.33, y + 0.33, z + 0.1, 0.04, 0.04, 0.03, INK);
      b.rod(x + 0.24, y + 0.15, x + 0.5, y + 0.35, z, 0.025, '#f0a8c0');
      return;
    case 'thunder':
      for (const [dx, dy, s] of [
        [-0.2, 0.72, 0.42],
        [0.12, 0.8, 0.5],
        [0.36, 0.7, 0.36],
      ] as const)
        b.ball(x + dx, y + dy, z, s, s * 0.8, s * 0.8, '#b9b4d0', {
          castShadow: false,
        });
      b.plate(x + 0.05, y + 0.3, z + 0.15, 0.3, 0.5, 0.04, '#ffd65c', {
        glow: 0.6,
        outline: [
          [0.1, 0.5],
          [-0.35, -0.02],
          [0.0, -0.02],
          [-0.15, -0.5],
          [0.4, 0.1],
          [0.05, 0.1],
          [0.3, 0.5],
        ],
      });
      return;
    case 'whistle':
      b.disc(x, y + 0.3, z, 0.18, 0.5, 0.18, '#c4ced6', {
        turn: [0, 0, 90],
        metal: true,
      });
      b.ball(x + 0.22, y + 0.24, z, 0.34, 0.34, 0.3, '#c4ced6', {
        metal: true,
      });
      b.ring(x - 0.3, y + 0.42, z, 0.18, 0.03, 0.18, '#c0503f', {
        turn: [0, 90],
      });
      return;
    case 'purr':
      b.ball(x, y + 0.22, z, 0.48, 0.42, 0.38, '#e39a4a');
      b.ball(x - 0.05, y + 0.52, z + 0.05, 0.34, 0.3, 0.3, '#e39a4a');
      for (const side of [-1, 1]) {
        b.cone(
          x - 0.05 + side * 0.11,
          y + 0.7,
          z + 0.05,
          0.1,
          0.14,
          0.06,
          '#e39a4a',
        );
        b.box(
          x - 0.05 + side * 0.07,
          y + 0.53,
          z + 0.2,
          0.07,
          0.015,
          0.01,
          INK,
        );
      }
      b.pill(x + 0.28, y + 0.12, z + 0.1, 0.08, 0.36, 0.08, '#c97a30', {
        turn: [0, 80, 0],
      });
      return;
    default:
      b.ball(x, y + 0.15, z, 0.24, 0.18, 0.18, INK);
      b.box(x + 0.1, y + 0.4, z, 0.04, 0.5, 0.04, INK);
  }
}

function scopeModel({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const lamps = cave(b);
  const distance = 7.0;
  const L = lettersFor(distance);
  (['A', 'B'] as const).forEach((side, i) => {
    const high = setup[`pitch${side}`] === 'high';
    const loud = setup[`volume${side}`] === 'loud';
    const x = -1.45 + i * 2.9;
    const name = String(level.goal[side.toLowerCase()]);
    // A monitor on a stand: closer waves for higher, taller waves for louder.
    b.box(x, 0.55, -0.6, 0.1, 1.1, 0.1, '#2a2040');
    b.box(x, 0.03, -0.6, 0.8, 0.06, 0.5, '#2a2040');
    b.box(x, 1.75, -0.6, 2.7, 1.2, 0.12, '#2a2040');
    b.box(x, 1.75, -0.52, 2.52, 1.04, 0.04, SCREEN, { glow: 0.05 });
    wave(
      b,
      `wave-${side}`,
      [x, 1.75, -0.48],
      2.36,
      high ? 14 : 4,
      loud ? 0.4 : 0.11,
    );
    sign(
      b,
      [x, 2.72, -0.6],
      [1.9, 0.44],
      name[0].toUpperCase() + name.slice(1),
      {
        letters: L,
      },
    );
    // The sound's own figure on a drum-shaped pedestal in front.
    const fx = x + (i ? 1.3 : -1.3);
    b.disc(fx, 0.2, 0.5, 0.7, 0.4, 0.7, '#c0503f');
    b.ring(fx, 0.4, 0.5, 0.72, 0.04, 0.72, '#f3ecdf');
    b.solids.push(...place(figureSolids(name), [fx, 0.42, 0.5], 1.3, 0));
  });
  sign(b, [-1.2, 0.48, 1.7], [2.3, 0.8], 'Closer waves:\nhigher', {
    letters: L * 0.9,
  });
  sign(b, [1.2, 0.48, 1.7], [2.3, 0.8], 'Taller waves:\nlouder', {
    letters: L * 0.9,
  });
  b.solids.push(
    ...place(
      echo(outcome === 'solved'),
      [3.7, outcome === 'solved' ? 1.0 : 0, -0.9],
      0.85,
      -30,
    ),
  );
  return studio(b, lamps, [0.2, 1.3, 0.1], distance);
}

export function model(props: ModelProps): Model3D {
  switch (props.level.mode) {
    case 'string':
      return stringModel(props);
    case 'travel':
      return travelModel(props);
    case 'race':
      return raceModel(props);
    case 'steps':
      return stepsModel(props);
    default:
      return scopeModel(props);
  }
}
