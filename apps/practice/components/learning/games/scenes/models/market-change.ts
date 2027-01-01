import type { Model3D, Solid } from '@/lib/three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign } from '../set-3d';
import { textWidth, type ModelProps } from '../../scene-kit';

/*
 * Sami's Market Stall in 3D: a striped stall in a sandstone souq, with a
 * wind tower and palms behind it. The money the learner builds hangs on the
 * stall's back board, facing the front so every piece can be counted: green
 * 10 QAR notes in rows of three, gold 1 QAR coins in rows of five, each with
 * its value printed on it. Missing-number puzzles stand on a brass balance
 * on the counter, which tips only once the money is checked, as in the flat
 * picture. Sami, the orange market cat in a red fez, keeps the stall.
 */

type Bench = ReturnType<typeof bench>;

const INK = '#172b3a';
const WOOD = '#a9743f';
const WOOD_DARK = '#7a4f2c';
const RED = '#e2574c';
const CREAM = '#fff3e0';
const NOTE = '#4d7d3e';
const COIN = '#f2c14e';
const COIN_INK = '#6b4a0c';
const SAND = '#e8c596';
/** The camera distance, and the smallest letters a phone can read at it. */
const DISTANCE = 6.5;
const LETTERS = 0.23;
/** The counter top, and the back board that carries the money. */
const TOP = 0.91;
const BOARD_Z = -0.7;
const ROW = 0.39;
/** Letters on the notes and coins, a little larger again for counting. */
const VALUE = 0.25;
/** How far the whole stall turns to face the default camera, in degrees. */
const TURN = 12;
const FIRST_ROW = 2.47;
const NOTES_X = -1.3;
const COINS_X = 1.25;

/** A sign whose board is made just big enough for its words at full size. */
function label(
  b: Bench,
  at: readonly [number, number, number],
  text: string,
  {
    letters = LETTERS,
    width = 0,
    board = '#fff8ec',
    frame = '#8a5a2f',
    ink = INK,
    turn,
  }: {
    letters?: number;
    width?: number;
    board?: string;
    frame?: string;
    ink?: string;
    turn?: Solid['turn'];
  } = {},
) {
  const lines = text.split('\n');
  const w = Math.max(
    width,
    Math.max(...lines.map((line) => textWidth(line, letters))) / 0.82 + 0.12,
  );
  const h = Math.max(1.45 * letters, 1.36 * lines.length * letters) + 0.03;
  sign(b, at, [w, h], text, { letters, board, frame, ink, turn });
}

/** Sami: a round orange market cat in a red fez and a teal neckerchief. */
function sami(): Solid[] {
  const b = bench();
  const FUR = '#e8a04c';
  const FACE = '#f2b56b';
  const PALE = '#fbe3c0';
  b.ball(0, 0.42, 0, 0.62, 0.72, 0.54, FUR, { id: 'sami-body', rough: 0.9 });
  b.ball(0, 0.4, 0.13, 0.4, 0.52, 0.34, PALE, { id: 'sami-belly' });
  b.ball(0, 0.98, 0.02, 0.62, 0.52, 0.5, FACE, { id: 'sami-head' });
  b.ball(0, 0.9, 0.2, 0.28, 0.17, 0.16, '#fff1dc', { id: 'sami-muzzle' });
  b.ball(0, 0.955, 0.28, 0.07, 0.05, 0.04, '#e0707a', { id: 'sami-nose' });
  for (const side of [-1, 1]) {
    b.ball(side * 0.12, 1.04, 0.2, 0.13, 0.15, 0.07, '#ffffff', {
      id: `sami-eye${side}`,
    });
    b.ball(side * 0.12, 1.035, 0.235, 0.075, 0.1, 0.03, INK, {
      id: `sami-pupil${side}`,
      rough: 0.2,
    });
    b.cone(side * 0.19, 1.25, 0, 0.2, 0.26, 0.12, FUR, {
      id: `sami-ear${side}`,
      turn: [0, 0, side * -16],
    });
    b.cone(side * 0.19, 1.24, 0.045, 0.1, 0.15, 0.04, '#f4a0a8', {
      id: `sami-inner${side}`,
      turn: [0, 0, side * -16],
    });
    b.box(side * 0.2, 0.9, 0.24, 0.2, 0.012, 0.012, '#fff8ec', {
      id: `sami-whisker${side}`,
      turn: [0, 0, side * 10],
      castShadow: false,
    });
    b.pill(side * 0.29, 0.5, 0.12, 0.15, 0.38, 0.15, FUR, {
      id: `sami-arm${side}`,
      turn: [0, 0, side * 22],
      rough: 0.9,
    });
    b.ball(side * 0.15, 0.05, 0.17, 0.19, 0.1, 0.26, PALE, {
      id: `sami-paw${side}`,
    });
  }
  b.pill(0.34, 0.32, -0.22, 0.13, 0.5, 0.13, FUR, {
    id: 'sami-tail',
    turn: [0, 24, -48],
  });
  b.pill(0.55, 0.64, -0.3, 0.12, 0.4, 0.12, '#d98c3a', {
    id: 'sami-tail-tip',
    turn: [0, 10, -12],
  });
  b.ring(0, 0.76, 0.01, 0.5, 0.08, 0.44, '#2f8f83', { id: 'sami-scarf' });
  b.disc(0, 1.3, 0, 0.26, 0.17, 0.26, '#c0392b', {
    id: 'sami-fez',
    taper: 0.78,
  });
  b.ball(0.1, 1.33, 0.08, 0.06, 0.08, 0.06, COIN, { id: 'sami-tassel' });
  return b.solids;
}

/** The souq behind the stall: a sandstone wall, doors, a wind tower, palms. */
function souq(b: Bench) {
  b.box(0, -0.05, 0, 16, 0.1, 10, '#e3c592', {
    print: { grid: [16, 10], face: 'top', ink: '#d2b07a' },
    rough: 0.95,
  });
  b.box(0, 1.7, -3.4, 16, 3.4, 0.4, SAND, { rough: 0.95 });
  b.box(0, 3.45, -3.4, 16.1, 0.12, 0.5, '#d9b07a');
  for (const x of [-5, -1.7, 1.7, 5]) {
    b.box(x, 0.9, -3.18, 1.1, 1.8, 0.05, '#6b4423');
    b.disc(x, 1.8, -3.18, 1.1, 0.05, 1.1, '#6b4423', { turn: [0, 90] });
  }
  for (let x = -6; x <= 6; x += 1.5)
    b.disc(x, 3.1, -3.0, 0.1, 0.5, 0.1, '#7b5233', { turn: [0, 90] });
  // A barjeel wind tower rising above the wall.
  b.box(-3.6, 4.3, -3.7, 1.3, 1.8, 1.3, '#efd3a6', { rough: 0.95 });
  for (const x of [-3.9, -3.3])
    b.box(x, 4.45, -3.04, 0.2, 1.0, 0.03, '#6b4423');
  b.box(-3.6, 5.25, -3.7, 1.45, 0.12, 1.45, '#d9b07a');
  // Date palms.
  for (const [x, z, s] of [
    [-4.6, -2.3, 1],
    [4.7, -2.5, 1.1],
  ] as const) {
    b.disc(x, 1.6 * s, z, 0.24 * s, 3.2 * s, 0.24 * s, '#8a6a4a', {
      taper: 0.6,
      rough: 0.95,
    });
    b.ball(x, 3.2 * s, z, 0.34 * s, 0.26 * s, 0.34 * s, '#8a5a2f');
    for (let i = 0; i < 6; i++)
      b.ball(
        x + Math.sin((i * Math.PI) / 3) * 0.55 * s,
        3.2 * s,
        z + Math.cos((i * Math.PI) / 3) * 0.55 * s,
        1.3 * s,
        0.07,
        0.34 * s,
        i % 2 ? '#3f8a4a' : '#4f9a54',
        { turn: [i * 60 + 90, 0, -22], motion: 'sway' },
      );
  }
  // A neighbour's stall, further along the souq.
  for (const z of [-1.0, -2.2]) b.disc(5.6, 1.3, z, 0.08, 2.6, 0.08, WOOD_DARK);
  for (let i = 0; i < 4; i++)
    b.box(
      4.85 + i * 0.5,
      2.65,
      -1.6,
      0.5,
      0.05,
      1.5,
      i % 2 ? CREAM : '#2f8f83',
    );
  b.box(5.6, 0.45, -1.6, 2, 0.9, 1, '#b8834a');
  // A crate of oranges on the ground.
  b.box(3.6, 0.2, 1.1, 0.6, 0.4, 0.45, '#c9965a', {
    print: { grid: [1, 3], ink: '#8a5a2f' },
  });
  b.ball(3.6, 0.44, 1.1, 0.5, 0.18, 0.36, '#f28c28');
}

/** The stall: counter, rug, posts, striped awning, lanterns and goods. */
function stall(b: Bench) {
  b.box(0, 0.44, 0, 5.6, 0.88, 0.9, WOOD);
  b.box(0, TOP - 0.03, 0, 5.8, 0.06, 1.0, '#8f5d2f');
  b.box(0, 0.48, 0.46, 5.2, 0.7, 0.02, '#b8322c', {
    print: { grid: [12, 3], ink: '#e8b64c' },
  });
  for (const [x, z, top] of [
    [-2.95, 0.6, 4.0],
    [2.95, 0.6, 4.0],
    [-2.95, -0.85, 4.35],
    [2.95, -0.85, 4.35],
  ] as const)
    b.disc(x, top / 2, z, 0.1, top, 0.1, WOOD_DARK);
  // The awning: eight stripes sloping down to the front, with a scalloped edge.
  for (let i = 0; i < 8; i++) {
    const x = -2.73 + i * 0.78;
    b.box(x, 4.2, -0.18, 0.78, 0.05, 1.72, i % 2 ? RED : CREAM, {
      turn: [0, 12],
    });
    b.plate(x, 3.88, 0.67, 0.78, 0.26, 0.03, i % 2 ? CREAM : RED, {
      outline: [
        [-0.5, 0.5],
        [0.5, 0.5],
        [0.5, -0.05],
        [0.3, -0.38],
        [0, -0.5],
        [-0.3, -0.38],
        [-0.5, -0.05],
      ],
    });
  }
  // Brass lanterns with warm glass, hanging at the sides.
  for (const x of [-3.05, 3.05]) {
    b.disc(x, 3.5, 0.3, 0.02, 0.9, 0.02, INK);
    b.disc(x, 2.9, 0.3, 0.2, 0.3, 0.2, '#ffd27a', {
      sides: 6,
      glow: 0.5,
      clear: 0.15,
    });
    b.cone(x, 3.13, 0.3, 0.26, 0.16, 0.26, '#c9a227', {
      sides: 6,
      metal: true,
    });
  }
  // Rolled rugs leaning on the left post, scarves on the right.
  b.disc(-3.25, 0.75, -0.45, 0.2, 1.5, 0.2, '#2f5a8f', { turn: [0, -8, -8] });
  b.disc(-3.35, 0.7, -0.05, 0.18, 1.4, 0.18, '#b54708', { turn: [0, 6, -10] });
  b.box(2.95, 3.5, 0.05, 0.05, 0.05, 1.8, WOOD_DARK);
  ['#7a5ea8', '#2f8f83', '#f2b01e'].forEach((color, i) =>
    b.box(3.0, 3.0, -0.5 + i * 0.5, 0.03, 0.95, 0.34, color, {
      motion: 'sway',
    }),
  );
  // Goods at each end of the counter: dates, honey and spices.
  b.disc(-2.45, TOP + 0.06, 0.1, 0.38, 0.12, 0.38, '#c97a3a', { taper: 1.35 });
  b.ball(-2.45, TOP + 0.13, 0.1, 0.46, 0.16, 0.46, '#5b2d14', { rough: 0.5 });
  for (const x of [-1.95, -1.65]) {
    b.disc(x, TOP + 0.13, 0.2, 0.2, 0.26, 0.2, '#e39a1f', {
      clear: 0.2,
      rough: 0.2,
    });
    b.disc(x, TOP + 0.28, 0.2, 0.22, 0.05, 0.22, '#c0392b');
  }
  ['#c0392b', '#f2b01e', '#e2703a'].forEach((color, i) => {
    const x = 1.75 + i * 0.36;
    b.disc(x, TOP + 0.05, 0.2, 0.26, 0.1, 0.26, '#8a5a2f', { taper: 1.3 });
    b.cone(x, TOP + 0.2, 0.2, 0.28, 0.24, 0.28, color, { rough: 0.95 });
  });
}

/** The money on the back board: notes in rows of three, coins in rows of five. */
function money(b: Bench, tens: number, ones: number) {
  b.box(0, 2.33, BOARD_Z - 0.03, 5.1, 2.68, 0.06, '#8a5a2f');
  b.box(0, 2.33, BOARD_Z, 4.96, 2.54, 0.04, '#fff6e2', { rough: 0.9 });
  label(b, [NOTES_X, 2.86, BOARD_Z + 0.05], `10 QAR notes: ${tens}`);
  label(b, [COINS_X, 2.86, BOARD_Z + 0.05], `1 QAR coins: ${ones}`);
  for (let i = 0; i < tens; i++)
    b.box(
      NOTES_X + ((i % 3) - 1) * 0.62,
      FIRST_ROW - Math.floor(i / 3) * ROW,
      BOARD_Z + 0.03,
      0.56,
      0.35,
      0.02,
      NOTE,
      {
        id: `note${i}`,
        print: { text: '10', letters: VALUE, ink: '#ffffff' },
        rough: 0.8,
      },
    );
  for (let i = 0; i < ones; i++) {
    const x = COINS_X + ((i % 5) - 2) * 0.4;
    const y = FIRST_ROW - Math.floor(i / 5) * ROW;
    b.disc(x, y, BOARD_Z + 0.04, 0.37, 0.04, 0.37, COIN, {
      id: `coin${i}`,
      turn: [0, 90],
      rough: 0.4,
    });
    b.box(x, y, BOARD_Z + 0.065, 0.12, 0.35, 0.01, COIN, {
      id: `coin${i}-face`,
      print: { text: '1', letters: VALUE, ink: COIN_INK },
      rough: 0.4,
    });
  }
}

/** The equation as a brass balance: level until tested, then the heavier side dips. */
function balance(b: Bench, equation: string, missing: number, tested: boolean) {
  const sides = equation.replace('□', String(missing)).split(' = ');
  const [left, right] = sides.map((side) => {
    const [first, op, second] = side.split(' ');
    return Number(first) + (op === '+' ? 1 : -1) * Number(second ?? 0);
  });
  // Tipped a little more than the flat picture's 5 degrees, so it shows in perspective.
  const tilt = tested ? Math.sign(right - left) * 8 : 0;
  const a = (-tilt * Math.PI) / 180;
  const pivot: [number, number] = [0, TOP + 0.17];
  const z = 0.12;
  b.disc(0, TOP + 0.02, z, 0.42, 0.04, 0.42, '#c9a227', { metal: true });
  b.cone(0, TOP + 0.1, z, 0.22, 0.14, 0.16, '#6b4423', { sides: 3 });
  // A dial with a pointer that stands straight up only when the sides match.
  b.disc(0, pivot[1] + 0.2, z - 0.06, 0.34, 0.02, 0.34, '#fff6e2', {
    turn: [0, 90],
  });
  b.box(
    pivot[0] - Math.sin(a) * 0.17,
    pivot[1] + Math.cos(a) * 0.17,
    z - 0.04,
    0.03,
    0.3,
    0.02,
    '#b54708',
    { id: 'pointer', turn: [0, 0, -tilt] },
  );
  b.box(pivot[0], pivot[1], z, 2.1, 0.05, 0.08, INK, {
    id: 'beam',
    turn: [0, 0, -tilt],
  });
  sides.forEach((side, i) => {
    const arm = i ? 0.78 : -0.78;
    const at = (along: number, up: number): [number, number, number] => [
      pivot[0] + Math.cos(a) * along - Math.sin(a) * up,
      pivot[1] + Math.sin(a) * along + Math.cos(a) * up,
      z,
    ];
    b.box(...at(arm, 0.04), 0.5, 0.03, 0.3, '#c9a227', {
      id: `pan${i}`,
      turn: [0, 0, -tilt],
      metal: true,
    });
    label(b, at(arm, 0.24), side, {
      board: '#fff6e2',
      frame: '#b54708',
      turn: [0, 0, -tilt],
    });
  });
}

const METHOD: Record<string, string> = {
  'count-up': 'Count up',
  'add-together': 'Add together',
  'swap-digits': 'Swap digits',
};

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const tens = Number(setup.tens);
  const ones = Number(setup.ones);
  const built = tens * 10 + ones;
  const { goal } = level;
  const headline =
    level.mode === 'add'
      ? `${goal.a} QAR + ${goal.b} QAR`
      : level.mode === 'subtract'
        ? goal.compare
          ? `Lamps: ${goal.price} QAR and ${goal.paid} QAR`
          : `Price ${goal.price} QAR · Paid ${goal.paid} QAR`
        : String(goal.equation);

  souq(b);
  stall(b);
  label(b, [0, 3.34, BOARD_Z + 0.05], headline, { letters: 0.27, width: 2.6 });
  money(b, tens, ones);

  // The learner's plan and the tray total on the front of the counter.
  const plan =
    'bridge' in setup
      ? `Add ${setup.bridge} first`
      : 'method' in setup
        ? METHOD[String(setup.method)]
        : '';
  if (plan) label(b, [-1.35, 0.5, 0.52], plan, { width: 1.7 });
  label(
    b,
    [1.35, 0.5, 0.52],
    tested ? `Tray: ${built} QAR` : 'Your money tray',
    {
      width: 2.05,
    },
  );

  if (level.mode === 'inverse')
    balance(b, String(goal.equation), Number(setup.missing), tested);

  b.solids.push(...place(sami(), [-3.05, 0, 1.05], 1.15, 15));
  if (outcome === 'solved')
    // The golden coin Sami hands out for exact change.
    b.disc(-3.05, 1.95, 1.05, 0.34, 0.05, 0.34, '#f5c542', {
      id: 'golden-coin',
      turn: [0, 90],
      glow: 0.35,
      metal: true,
      motion: 'spin',
    });

  return {
    // The stall turns a little toward the camera, so the far end of the
    // money board is not foreshortened on a phone.
    solids: place(b.solids, [0, 0, 0], 1, TURN),
    focus: [0, 1.78, -0.2],
    distance: DISTANCE,
    sky: '#8fd0f0',
    horizon: '#fde6c4',
    lighting: 'day',
    shadowSpan: 4.5,
  };
}
