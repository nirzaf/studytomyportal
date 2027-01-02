import {
  net,
  observation,
  reference,
  weight,
} from '@studytomy/game-engine/slipstream-station';
import type { Setup } from '@studytomy/game-engine/types';
import type { Lamp, Model3D, Solid } from '../../three-d/model';
import { bench } from '../physics-kit';
import { sign } from '../set-3d';
import { textWidth, type ModelProps } from '../../scene-kit';

/*
 * Slipstream Station in 3D: a harbour research station on a quay at dusk.
 * The sea, a lighthouse, a container crane and a moored rescue boat sit
 * behind the quay; each mode's apparatus stands big and central on a teal
 * deck. Force arrows in the winch mode share one scale (ARROW metres per
 * newton). Resistance and drag are shown only in words or as direction
 * arrows marked "not to scale", and every result appears only after a trial.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const SKY = '#0c213c';
const HORIZON = '#197378';
const QUAY = '#2a4550';
const QUAY_LINE = '#1d333c';
const SEA = '#0f3a4c';
const DECK = '#377275';
const DECK_EDGE = '#1b3a48';
const CABINET = '#173a4a';
const SCREEN = '#0d2637';
const STEEL = '#a9c2c0';
const DARK_STEEL = '#4d777c';
const BRASS = '#d4ad6c';
const GOLD = '#ffb35b';
const GOLD_LIGHT = '#fff0b0';
const GOLD_DARK = '#a9582c';
const PALE = '#e9f5ec';
const MINT = '#90e5d5';
const AMBER = '#ffd17c';
const POINTER = '#dc632c';
const LEFT = '#82dded';
const RIGHT = '#ffbd73';
const SILHOUETTE = '#142c3b';
const LAMP_GLOW = '#ffe2a1';

/** Force arrows: metres of arrow for each newton, the same for both pulls. */
const ARROW = 0.28;
/** Spring scale: metres of stretch for each newton. */
const STRETCH = 0.24;
/** The frontal diameter every flow body shares. */
const BODY = 0.65;

const deg = (radians: number) => (radians * 180) / Math.PI;

/** A straight rod between two points in space. */
function line(
  b: Bench,
  from: V3,
  to: V3,
  width: number,
  color: string,
  extra: Partial<Pick<Solid, 'id' | 'metal' | 'castShadow' | 'glow'>> = {},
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

type Way = 'left' | 'right' | 'up' | 'down';
/** An arrow whose tip is exactly `length` metres from its tail. */
function arrow(
  b: Bench,
  [x, y, z]: V3,
  way: Way,
  length: number,
  color: string,
  id: string,
  width = 0.1,
) {
  if (length <= 0) return;
  const head = Math.min(0.26, length * 0.45);
  const shaft = length - head;
  const [ux, uy] = {
    left: [-1, 0],
    right: [1, 0],
    up: [0, 1],
    down: [0, -1],
  }[way];
  const finish = { castShadow: false, glow: 0.3, rough: 0.35 };
  if (shaft > 0.001)
    b.box(
      x + (ux * shaft) / 2,
      y + (uy * shaft) / 2,
      z,
      ux ? shaft : width,
      uy ? shaft : width,
      width,
      color,
      { id: `${id}-shaft`, ...finish },
    );
  b.cone(
    x + ux * (shaft + head / 2),
    y + uy * (shaft + head / 2),
    z,
    width * 2.6,
    head,
    width * 2.6,
    color,
    {
      id: `${id}-head`,
      turn: [0, 0, { up: 0, down: 180, left: 90, right: -90 }[way]],
      ...finish,
    },
  );
}

/** Where the camera starts (set by each mode), so far boards get larger letters. */
let eye: V3 | null = null;
/** The stage's start view: 25 degrees round, 22 degrees down (stage-3d START). */
function look(focus: V3, distance: number) {
  const yaw = (25 * Math.PI) / 180;
  const pitch = (22 * Math.PI) / 180;
  eye = [
    focus[0] + distance * Math.cos(pitch) * Math.sin(yaw),
    focus[1] + distance * Math.sin(pitch),
    focus[2] + distance * Math.cos(pitch) * Math.cos(yaw),
  ];
}
/** Letters at least 0.035 of their distance from the camera: 10 px on a phone. */
function readable(at: V3, letters: number) {
  if (!eye) return letters;
  const d = Math.hypot(at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]);
  return Math.max(letters, Math.ceil(d * 0.035 * 100) / 100);
}

/**
 * A printed board sized to its words, so the printer never shrinks letters
 * below `letters`. Returns its width and height.
 */
function board(
  b: Bench,
  at: V3,
  text: string,
  letters: number,
  {
    ink = PALE,
    face = SCREEN,
    frame = BRASS,
    tilt = 0,
    yaw = 0,
    width = 0,
    glow,
  }: {
    ink?: string;
    face?: string;
    frame?: string;
    tilt?: number;
    yaw?: number;
    width?: number;
    glow?: number;
  } = {},
) {
  letters = readable(at, letters);
  const lines = text.split('\n');
  const widest = Math.max(...lines.map((words) => textWidth(words, letters)));
  const w = Math.max(width, (widest * 1.15) / 0.9 + 0.16);
  const h = (lines.length * letters * 1.18) / 0.9 + 0.12;
  sign(b, at, [w, h], text, {
    board: face,
    frame,
    ink,
    letters,
    turn: tilt || yaw ? [yaw, tilt] : undefined,
    glow,
  });
  return { w, h };
}

/** Breaks a sentence into lines that fit a board of the given width. */
function wrap(text: string, letters: number, width: number) {
  // A wider allowance than board() uses, so the printer never re-wraps.
  const limit = ((width - 0.16) * 0.9) / 1.3;
  const lines: string[] = [];
  let current = '';
  for (const word of text.split(' ')) {
    const longer = current ? `${current} ${word}` : word;
    if (current && textWidth(longer, letters) > limit) {
      lines.push(current);
      current = word;
    } else current = longer;
  }
  return [...lines, current].join('\n');
}

/** The trial log: a prompt before testing, the observation after. */
function log(
  b: Bench,
  at: V3,
  width: number,
  letters: number,
  text: string,
  tested: boolean,
  tilt = 0,
  yaw = 0,
) {
  letters = readable(at, letters);
  return board(b, at, wrap(text, letters, width), letters, {
    yaw,
    width,
    ink: tested ? PALE : '#abe0dc',
    frame: tested ? MINT : '#4d8185',
    glow: tested ? 0.35 : 0,
    tilt,
  });
}

/* ---------- The harbour ---------- */

const QUAY_LAMPS: readonly V3[] = [
  [-7, 0, -2.25],
  [3.9, 0, -2.25],
  [-6.4, 0, 2.4],
];

/**
 * The quay, the sea and everything on the skyline, placed for the camera's
 * start view, which looks in from the front right.
 */
function harbour(b: Bench) {
  // Quay slabs, the stone wall and a glowing safety line at the edge.
  b.box(0, -0.15, 0.4, 26, 0.3, 6.2, QUAY, {
    rough: 0.85,
    print: { grid: [13, 3], face: 'top', ink: QUAY_LINE },
  });
  b.box(0, -0.75, -2.78, 26, 1.2, 0.16, '#1f343d', { rough: 0.9 });
  b.box(0, 0.03, -2.58, 26, 0.06, 0.12, '#f9bd68', { glow: 0.45 });
  // The sea, with gentle ripples that pulse.
  b.box(0, -0.95, -14.5, 80, 0.1, 24, SEA, { rough: 0.62 });
  for (const [x, z, w] of [
    [-1.8, -5.2, 2.4],
    [3.4, -7.4, 3],
    [-7.5, -9.5, 3.4],
  ] as const)
    b.ring(x, -0.88, z, w, 0.03, w * 0.28, '#4fb3b5', {
      glow: 0.3,
      motion: 'pulse',
      castShadow: false,
    });
  // Distant headlands, dark against the teal horizon.
  b.ball(-14, -0.9, -25, 24, 4.6, 4, '#123a48', { castShadow: false });
  b.ball(12, -0.9, -26, 20, 3.4, 4, '#15424f', { castShadow: false });

  // A lighthouse on its rock, lamp lit.
  const [lx, ly, lz] = [-20, -0.9, -19];
  b.ball(lx, ly, lz, 3.2, 1.4, 2.4, '#1d3440', { castShadow: false });
  b.disc(lx, ly + 2.2, lz, 0.95, 3.2, 0.95, '#e9efe8', { taper: 0.66 });
  b.disc(lx, ly + 2.4, lz, 0.82, 0.42, 0.82, '#d2473c', { taper: 0.93 });
  b.disc(lx, ly + 4.05, lz, 0.5, 0.42, 0.5, '#fff2a8', {
    glow: 1.2,
    motion: 'flicker',
  });
  b.cone(lx, ly + 4.45, lz, 0.72, 0.38, 0.72, '#d2473c');

  // A container crane on its pier, boom reaching out over the water.
  const [cx, cz] = [2.6, -13];
  b.box(cx, -0.6, cz, 5, 0.5, 2.4, '#1d3440');
  for (const x of [cx - 1.1, cx + 1.1])
    for (const z of [cz - 0.7, cz + 0.7])
      b.box(x, 1.05, z, 0.2, 2.8, 0.2, SILHOUETTE, { metal: true });
  b.box(cx - 1.4, 2.55, cz, 8, 0.34, 0.55, SILHOUETTE, { metal: true });
  b.box(cx + 0.2, 2.98, cz, 1.4, 0.55, 1.2, '#1b3a4d', { metal: true });
  line(b, [cx - 4.6, 2.4, cz], [cx - 4.6, 1.1, cz], 0.035, '#56707c');
  b.ball(cx + 0.2, 3.35, cz, 0.22, 0.22, 0.22, '#ff8a4a', { glow: 1.1 });

  // The moored rescue boat, tied to a bollard.
  const [bx, by, bz] = [-6.4, -0.72, -3.7];
  b.pill(bx, by, bz, 0.55, 2.7, 0.95, '#e8772e', { turn: [0, 0, 90] });
  b.box(bx, by + 0.26, bz, 2.3, 0.06, 0.86, '#f4efe4');
  b.box(bx - 0.25, by + 0.58, bz, 0.9, 0.58, 0.7, '#f4efe4');
  b.box(bx - 0.25, by + 0.66, bz + 0.36, 0.72, 0.2, 0.02, '#ffe7a8', {
    glow: 0.8,
  });
  b.disc(bx + 0.2, by + 1.25, bz, 0.05, 1.3, 0.05, '#dfe3e6', { metal: true });
  b.box(bx + 0.42, by + 1.72, bz, 0.42, 0.24, 0.02, '#d2473c', {
    motion: 'sway',
  });
  for (const x of [-7.6, -3.2]) {
    b.disc(x, 0.16, -2.35, 0.24, 0.32, 0.24, '#2c3a44', { metal: true });
    b.disc(x, 0.34, -2.35, 0.34, 0.06, 0.34, '#2c3a44', { metal: true });
  }
  line(b, [-7.6, 0.26, -2.35], [bx - 1.1, by + 0.3, bz], 0.04, '#c9a66b');

  // Quay lamps.
  for (const [x, , z] of QUAY_LAMPS) {
    b.disc(x, 1.5, z, 0.1, 3, 0.1, '#2e4a56', { metal: true, taper: 0.7 });
    b.box(x, 3.02, z, 0.5, 0.08, 0.2, '#2e4a56', { metal: true });
    b.ball(x, 2.9, z, 0.3, 0.26, 0.3, LAMP_GLOW, { glow: 1.1 });
  }

  // A few early stars low in the sky band.
  for (const [x, y, z, r] of [
    [-38, 2.1, -28, 0.2],
    [-29, 2.5, -28, 0.14],
    [-21, 1.9, -28, 0.18],
    [-12, 2.4, -28, 0.13],
    [-4, 2.0, -28, 0.17],
    [5, 2.35, -28, 0.15],
  ] as const)
    b.ball(x, y, z, r, r, r, '#f4f8dd', { glow: 1.4, castShadow: false });
}

/** The finished scene with the harbour's sky, lighting and lamps. */
function finish(
  b: Bench,
  focus: V3,
  distance: number,
  instrument: Lamp,
  shadowSpan: number,
): Model3D {
  return {
    solids: b.solids,
    focus,
    distance,
    lighting: 'stage',
    sky: SKY,
    horizon: HORIZON,
    haze: true,
    lamps: [
      ...QUAY_LAMPS.map(([x, , z]): Lamp => ({
        at: [x, 2.75, z],
        color: '#ffc877',
        power: 2.6,
        reach: 9,
      })),
      instrument,
    ],
    shadowSpan,
  };
}

/** A teal deck with a dark plinth and brass studs. */
function deck(b: Bench, x: number, z: number, w: number, d: number) {
  b.box(x, 0.06, z, w + 0.2, 0.12, d + 0.2, DECK_EDGE, { rough: 0.5 });
  b.box(x, 0.17, z, w, 0.1, d, DECK, { rough: 0.45 });
  for (const side of [-1, 1])
    b.disc(
      x + side * (w / 2 - 0.2),
      0.235,
      z + d / 2 - 0.2,
      0.14,
      0.03,
      0.14,
      BRASS,
      {
        metal: true,
      },
    );
}

const TOP = 0.22;
const letterSize = (distance: number) =>
  Math.max(0.27, Math.ceil(distance * 0.035 * 100) / 100);

/* ---------- Gravity gantry ---------- */

function gantry({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  harbour(b);
  const distance = 7.5;
  const focus: V3 = [0.5, 1.95, 0.2];
  look(focus, distance);
  const L = letterSize(distance);
  const tested = outcome !== 'none';
  const reading = weight(setup);
  const payload = Math.max(0, Math.min(3, Math.round(Number(setup.payload))));
  const Z = -0.5;
  deck(b, 0.3, Z + 0.15, 8.2, 2.5);

  // The gantry frame.
  const GX = -1.1;
  for (const side of [-1, 1]) {
    b.box(GX + side * 1.55, 2.06, Z, 0.16, 3.68, 0.2, STEEL, {
      metal: true,
      rough: 0.32,
    });
    b.box(GX + side * 1.55, TOP + 0.05, Z, 0.42, 0.1, 0.52, BRASS, {
      metal: true,
    });
    line(
      b,
      [GX + side * 1.55, 3.2, Z],
      [GX + side * 0.9, 3.78, Z],
      0.08,
      STEEL,
      { metal: true },
    );
  }
  b.box(GX, 3.98, Z, 3.5, 0.5, 0.26, '#22495a', {
    metal: true,
    print: {
      text: 'Gravity gantry',
      ink: AMBER,
      letters: readable([GX, 3.98, Z], L),
    },
  });

  // The spring scale: the spring hangs on the right, its graduated plate to
  // the left. A heavier load stretches the spring, so the pointer moves down.
  const SX = GX + 0.35; // spring axis
  const zero = 3.2; // pointer height with no load
  const at = (newtons: number) => zero - newtons * STRETCH;
  const low = at(reading);
  const front = Z + 0.12;
  line(b, [SX, 3.73, front], [SX, 3.52, front], 0.04, STEEL, { metal: true });
  b.disc(SX, 3.48, front, 0.3, 0.08, 0.3, BRASS, { metal: true });
  b.box(SX - 0.62, 2.3, Z, 1.44, 2.4, 0.08, '#e7ece1', { rough: 0.4 });
  for (let v = 0; v <= 6; v++) {
    const major = v % 2 === 0;
    b.box(
      SX - (major ? 0.5 : 0.44),
      at(v),
      Z + 0.05,
      major ? 0.26 : 0.14,
      major ? 0.035 : 0.022,
      0.02,
      '#224450',
    );
    if (major)
      b.box(SX - 0.86, at(v), Z + 0.05, 0.4, 0.5, 0.02, '#e7ece1', {
        print: {
          text: String(v),
          letters: readable([SX - 0.86, at(v), Z], L),
        },
      });
  }
  b.box(SX - 0.86, at(6) - 0.5, Z + 0.05, 0.4, 0.5, 0.02, '#e7ece1', {
    print: {
      text: 'N',
      ink: POINTER,
      letters: readable([SX - 0.86, at(6) - 0.5, Z], L),
    },
  });
  const coils = 7;
  for (let i = 0; i < coils; i++) {
    const y = 3.42 - ((3.42 - low - 0.04) * i) / (coils - 1);
    b.ring(SX, y, front, 0.26, 0.035, 0.26, '#cfdece', {
      id: `coil-${i}`,
      metal: true,
    });
  }
  b.box(SX - 0.17, low, Z + 0.1, 0.34, 0.05, 0.05, POINTER, {
    id: 'pointer',
    glow: 0.35,
  });
  b.cone(SX - 0.39, low, Z + 0.1, 0.12, 0.1, 0.12, POINTER, {
    id: 'pointer-tip',
    turn: [0, 0, 90],
    glow: 0.35,
  });

  // Identical payload blocks hang from the hook, linked one below another.
  line(b, [SX, low, front], [SX, low - 0.3, front], 0.04, STEEL, {
    id: 'hook',
    metal: true,
  });
  for (let i = 0; i < payload; i++) {
    const top = low - 0.3 - i * 0.42;
    b.box(SX, top - 0.17, front, 0.6, 0.34, 0.46, GOLD, {
      id: `payload-${i}`,
      rough: 0.4,
      glow: 0.06,
    });
    b.box(SX, top - 0.1, front + 0.235, 0.5, 0.05, 0.02, GOLD_LIGHT, {
      id: `payload-stripe-${i}`,
      glow: 0.2,
    });
    if (i > 0)
      line(b, [SX, top + 0.08, front], [SX, top, front], 0.04, BRASS, {
        id: `payload-link-${i}`,
        metal: true,
      });
  }

  // The learner's proposed gravity arrow, a fixed-length direction marker.
  // Its tail sits beside the top block, kept clear of the deck and label.
  const beside = Math.min(1.75, Math.max(1.0, low - 0.47));
  const tail: V3 = [SX + 0.78, beside, Z + 0.45];
  const way: Way =
    setup.arrow === 'down' ? 'down' : setup.arrow === 'up' ? 'up' : 'right';
  arrow(b, tail, way, 0.65, AMBER, 'proposed', 0.11);
  b.ball(...tail, 0.12, 0.12, 0.12, AMBER, { id: 'proposed-tail' });
  board(b, [SX + 1.6, 2.9, Z + 0.35], 'Proposed\narrow', L, { ink: AMBER });

  // The instrument console: reading, selected unit and target.
  const CX = 2.75;
  const CZ = Z - 0.1;
  b.box(CX, 1.82, CZ, 2.05, 3.2, 0.5, CABINET, { metal: true, rough: 0.5 });
  b.box(CX, 3.45, CZ, 2.15, 0.06, 0.6, BRASS, { metal: true });
  const screens: [string, string][] = [
    [`Reading\n${reading} N`, AMBER],
    [`Unit\n${String(setup.unit)}`, MINT],
    [`Target\n${Number(level.goal.target)} N`, PALE],
  ];
  screens.forEach(([text, ink], i) => {
    const at: V3 = [CX, 2.8 - i * 0.98, CZ + 0.27];
    const letters = readable(at, L);
    b.box(...at, 1.78, (2 * letters * 1.18) / 0.9 + 0.1, 0.04, SCREEN, {
      print: { text, ink, letters },
      glow: 0.15,
    });
  });
  for (const [dx, color] of [
    [-0.55, MINT],
    [0.55, AMBER],
  ] as const)
    b.disc(CX + dx, 3.52, CZ + 0.15, 0.14, 0.08, 0.14, color, { glow: 1 });

  // The trial log on a low lectern at the front, turned towards the viewer.
  log(
    b,
    [0.2, 0.6, 1.6],
    5.2,
    L,
    tested
      ? observation(level, setup)
      : 'Set the apparatus · predict · run the trial',
    tested,
    -35,
    25,
  );

  return finish(
    b,
    focus,
    distance,
    { at: [0.4, 3.4, 2.2], color: '#92eadd', power: 1.1, reach: 8 },
    5,
  );
}

/* ---------- Opposed winches ---------- */

function winches({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  harbour(b);
  const distance = 8;
  const focus: V3 = [0.1, 1.4, 0.2];
  look(focus, distance);
  const L = letterSize(distance);
  const tested = outcome !== 'none';
  const left = Number(setup.left);
  const right = Number(setup.right);
  const E = 3.3; // winch drums
  deck(b, 0, 0.1, 2 * E + 1.9, 2.4);

  // Rails and sleepers.
  for (const z of [-0.35, 0.35])
    b.box(0, 0.28, z, 2 * E - 0.2, 0.08, 0.08, STEEL, {
      metal: true,
      rough: 0.22,
    });
  for (let i = 0; i < 8; i++)
    b.box(
      -E + 0.35 + (i * (2 * E - 0.7)) / 7,
      0.245,
      0,
      0.14,
      0.05,
      1,
      DARK_STEEL,
    );

  // The winches at each end, each with its lamp in the arrow's colour.
  for (const side of [-1, 1]) {
    b.box(side * (E + 0.55), 0.82, 0, 0.7, 1.2, 1.1, '#325565', {
      metal: true,
      rough: 0.45,
    });
    b.disc(side * E, 0.72, 0, 0.52, 0.8, 0.52, '#b8bdab', {
      turn: [0, 90, 0],
      metal: true,
      rough: 0.3,
    });
    b.disc(side * E, 0.72, 0.42, 0.24, 0.04, 0.24, GOLD_DARK, {
      turn: [0, 90, 0],
      metal: true,
    });
    b.ball(side * (E + 0.55), 1.55, 0, 0.2, 0.2, 0.2, side < 0 ? LEFT : RIGHT, {
      glow: 1,
    });
  }

  // The trolley: already rolling right. After a trial it has moved along the
  // rail by an illustrative amount; a rightward resultant speeds it up, a
  // leftward one slows it (it keeps moving right over this short stretch).
  const start = -1.75;
  const v = 1.7;
  const a = 0.27 * net(setup);
  const spot = (t: number) => start + v * t + 0.5 * a * t * t;
  const x = tested ? spot(1) : start;
  b.box(x, 0.68, 0, 1.2, 0.36, 0.78, GOLD, {
    id: 'trolley-body',
    metal: true,
    rough: 0.35,
  });
  b.box(x, 0.96, 0, 0.66, 0.2, 0.55, '#9bbab9', {
    id: 'trolley-cab',
    metal: true,
  });
  for (const side of [-1, 1])
    b.box(x + side * 0.63, 0.66, 0, 0.06, 0.22, 0.62, BRASS, {
      id: `trolley-bumper-${side}`,
      metal: true,
    });
  let w = 0;
  for (const dx of [-0.4, 0.4])
    for (const z of [-0.35, 0.35])
      b.disc(x + dx, 0.49, z, 0.34, 0.08, 0.34, '#142b3d', {
        id: `trolley-wheel-${w++}`,
        turn: [0, 90, 0],
      });
  b.ball(x, 1.1, 0, 0.14, 0.12, 0.14, AMBER, { id: 'trolley-beacon', glow: 1 });
  line(b, [-E, 0.98, 0], [x - 0.66, 0.72, 0], 0.03, '#d3dec9', {
    id: 'cable-left',
  });
  line(b, [E, 0.98, 0], [x + 0.66, 0.72, 0], 0.03, '#d3dec9', {
    id: 'cable-right',
  });

  // Force arrows on one scale; a zero pull draws no arrow. The labels ride
  // above their arrows.
  const y = 1.72;
  b.ball(x, y, 0, 0.13, 0.13, 0.13, PALE, { id: 'force-origin' });
  arrow(b, [x - 0.08, y, 0], 'left', left * ARROW, LEFT, 'force-left');
  arrow(b, [x + 0.08, y, 0], 'right', right * ARROW, RIGHT, 'force-right');
  const tagY = y + 0.55;
  const leftTag = `Left ${left} N`;
  const rightTag = `Right ${right} N`;
  const half = (words: string) =>
    ((textWidth(words, L) * 1.15) / 0.9 + 0.16) / 2;
  board(b, [x - 0.1 - half(leftTag), tagY, 0], leftTag, L, {
    ink: LEFT,
    frame: LEFT,
  });
  board(b, [x + 0.1 + half(rightTag), tagY, 0], rightTag, L, {
    ink: RIGHT,
    frame: RIGHT,
  });

  // After a trial: short glowing posts beside the rail where the trolley was
  // at equal moments, closer together when it slows, further apart when it
  // speeds up.
  if (tested)
    for (let i = 0; i < 5; i++)
      b.disc(spot(i / 4), 0.45, 0.66, 0.07, 0.46, 0.07, GOLD_LIGHT, {
        glow: 0.8,
        castShadow: false,
      });

  // Front lecterns: the story's starting condition and how to read arrows.
  const tilt = -62;
  board(b, [-3.1, 0.36, 1.25], 'Already\nrolling right', L, { tilt });
  board(
    b,
    [1.55, 0.36, 1.12],
    tested ? 'One arrow scale\nIllustrative motion' : 'One arrow scale',
    L,
    { tilt },
  );
  // The trial log at the back.
  for (const px of [-3.5, 3.5])
    b.disc(px, 1.6, -1.5, 0.1, 3, 0.1, DARK_STEEL, { metal: true });
  log(
    b,
    [0, 3.2, -1.45],
    7.4,
    L,
    tested
      ? observation(level, setup)
      : 'Set the apparatus · predict · run the trial',
    tested,
  );

  return finish(
    b,
    focus,
    distance,
    { at: [0, 4, 2.8], color: '#92eadd', power: 1, reach: 9 },
    5,
  );
}

/* ---------- Twin comparison bays ---------- */

const BAY_X = 2.05;
const BAY_Z = -0.35;
const BENCH = 0.62;

/** Contact rig: a loaded pad on a test strip, pulled by a small winch. */
function contactRig(b: Bench, cx: number, s: Setup, key: string) {
  const z = BAY_Z + 0.1;
  const surface = String(s.surface);
  if (surface === 'rough') {
    b.box(cx, 0.27, z, 3, 0.1, 0.9, '#4f6b73', { rough: 0.95 });
    for (let i = 0; i < 9; i++)
      b.box(cx - 1.36 + i * 0.34, 0.335, z, 0.09, 0.035, 0.88, '#2d4852', {
        rough: 0.95,
      });
  } else if (surface === 'oil') {
    b.box(cx, 0.27, z, 3, 0.1, 0.9, '#d5b65b', { metal: true, rough: 0.12 });
    b.box(cx, 0.326, z, 2.96, 0.012, 0.86, '#fff1b8', {
      clear: 0.45,
      rough: 0.02,
      castShadow: false,
    });
    for (const dx of [-1.05, 1.1])
      b.ball(cx + dx, 0.33, z + 0.22, 0.26, 0.05, 0.16, '#ffe08a', {
        rough: 0.03,
        metal: true,
      });
  } else {
    b.box(cx, 0.27, z, 3, 0.1, 0.9, '#d2ddd8', { metal: true, rough: 0.1 });
  }
  const px = cx - 0.3;
  b.box(px, 0.335, z, 1.12, 0.03, 0.8, BRASS, {
    id: `${key}-pad-face`,
    metal: true,
  });
  b.box(px, 0.47, z, 1.1, 0.24, 0.78, '#395667', {
    id: `${key}-pad`,
    metal: true,
    rough: 0.4,
  });
  // Stacked load weights: one, two or three identical discs.
  const load = { low: 1, normal: 2, high: 3 }[String(s.pressure)] ?? 0;
  b.disc(px, 0.92, z, 0.07, 0.66, 0.07, STEEL, {
    id: `${key}-post`,
    metal: true,
  });
  for (let i = 0; i < load; i++)
    b.disc(
      px,
      0.68 + i * 0.22,
      z,
      0.86,
      0.18,
      0.86,
      i % 2 ? '#e7bd6a' : '#f4d488',
      {
        id: `${key}-load-${i}`,
        metal: true,
        rough: 0.3,
      },
    );
  // The pulling winch at the right-hand end.
  b.box(cx + 1.35, 0.5, z, 0.4, 0.56, 0.6, '#325565', { metal: true });
  b.disc(cx + 1.35, 0.62, z + 0.34, 0.3, 0.06, 0.3, BRASS, {
    turn: [0, 90, 0],
    metal: true,
  });
  line(b, [px + 0.55, 0.47, z], [cx + 1.15, 0.6, z], 0.03, '#d3dec9', {
    id: `${key}-cable`,
  });
  b.ball(cx + 1.35, 0.86, z, 0.12, 0.12, 0.12, MINT, { glow: 1 });
}

/** Grip rig: a boot standing on a dry or wet test tile. */
function gripRig(b: Bench, cx: number, s: Setup, key: string) {
  const z = BAY_Z + 0.1;
  const wet = s.ground === 'wet';
  const sole = String(s.sole);
  b.box(cx, 0.29, z, 2.8, 0.14, 1.3, wet ? '#4fa9b6' : '#b6b9a5', {
    rough: wet ? 0.3 : 0.92,
    print: { grid: [4, 2], face: 'top', ink: wet ? '#2f7f8c' : '#8e9180' },
  });
  const ground = wet ? 0.385 : 0.36;
  if (wet) {
    b.box(cx, 0.372, z, 2.72, 0.022, 1.22, '#9fe6ef', {
      clear: 0.55,
      rough: 0.03,
      castShadow: false,
    });
    for (const [dx, dz] of [
      [-1.15, 0.42],
      [-0.9, -0.45],
      [1.05, 0.48],
      [1.2, -0.3],
      [0.15, 0.55],
    ] as const)
      b.ball(cx + dx, 0.39, z + dz, 0.13, 0.06, 0.13, '#d6f6f4', {
        clear: 0.25,
        rough: 0.02,
        glow: 0.15,
      });
  }
  // The sole: plain is flat; worn has shallow lugs; grooved has deep ones.
  const lugs = sole === 'grooved' ? 0.08 : sole === 'worn' ? 0.025 : 0;
  const base = 0.14 - lugs;
  b.box(cx, ground + lugs + base / 2, z, 1.7, base, 0.62, '#2b3b42', {
    id: `${key}-sole`,
    rough: 0.8,
  });
  if (lugs) {
    const gap = sole === 'grooved' ? 0.08 : 0.04;
    const n = 7;
    const lw = (1.66 - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++)
      b.box(
        cx - 0.83 + lw / 2 + i * (lw + gap),
        ground + lugs / 2,
        z,
        lw,
        lugs,
        0.62,
        sole === 'grooved' ? '#24343a' : '#46565c',
        { id: `${key}-lug-${i}`, rough: 0.85 },
      );
    if (sole === 'grooved' && wet)
      for (let i = 1; i < 6; i += 2)
        b.box(
          cx - 0.83 + i * (lw + gap) - gap / 2,
          0.388,
          z + 0.5,
          0.035,
          0.008,
          0.36,
          '#e0fbf4',
          { glow: 0.45, castShadow: false },
        );
  }
  const top = ground + 0.14;
  b.box(cx, top + 0.025, z, 1.72, 0.05, 0.64, GOLD_LIGHT, {
    id: `${key}-midsole`,
  });
  b.pill(cx, top + 0.26, z, 0.42, 1.66, 0.6, GOLD, {
    id: `${key}-upper`,
    turn: [0, 0, 90],
    rough: 0.5,
  });
  b.ball(cx + 0.58, top + 0.2, z, 0.44, 0.34, 0.6, GOLD_DARK, {
    id: `${key}-toe`,
    rough: 0.5,
  });
  b.disc(cx - 0.42, top + 0.72, z, 0.54, 0.8, 0.54, '#e89a45', {
    id: `${key}-shaft`,
    rough: 0.55,
  });
  b.ring(cx - 0.42, top + 1.12, z, 0.58, 0.07, 0.58, GOLD_DARK, {
    id: `${key}-collar`,
  });
}

/** Flow rig: a glass tunnel with flow entering from the right. */
function flowRig(
  b: Bench,
  cx: number,
  s: Setup,
  key: string,
  tested: boolean,
  L: number,
) {
  const z = BAY_Z;
  const water = s.medium === 'water';
  const cy = 0.88;
  const roof = 1.38;
  b.box(cx, 0.3, z, 3.3, 0.16, 1.2, '#2b4f5c', { metal: true, rough: 0.4 });
  b.box(cx, cy, z, 3.2, 1.0, 1.1, '#c8ecf2', { clear: 0.84, rough: 0.04 });
  if (water)
    b.box(cx, cy - 0.02, z, 3.14, 0.92, 1.04, '#36b5b8', {
      clear: 0.58,
      rough: 0.05,
      castShadow: false,
    });
  for (const dz of [-0.55, 0.55])
    b.box(cx, roof, z + dz, 3.22, 0.05, 0.05, STEEL, { metal: true });
  // Inlet fan on the right, outlet grille on the left.
  b.disc(cx + 1.74, cy, z, 0.92, 0.26, 0.92, '#1b3443', {
    turn: [0, 0, 90],
    metal: true,
  });
  b.disc(cx + 1.88, cy, z, 0.28, 0.06, 0.28, BRASS, {
    turn: [0, 0, 90],
    metal: true,
  });
  b.box(cx - 1.66, cy, z, 0.1, 1.0, 1.1, '#24404f', {
    print: { grid: [1, 6], ink: '#5d8a95' },
    metal: true,
  });
  // Flow lines entering from the right, clear of the body.
  const flow = water ? '#aef0ea' : '#eef8f2';
  for (const [y, dz] of [
    [cy, 0.44],
    [cy, -0.44],
    [cy - 0.38, 0],
    [cy + 0.38, 0],
  ] as const) {
    b.box(cx, y, z + dz, 2.9, 0.025, 0.025, flow, {
      glow: 0.4,
      castShadow: false,
    });
    b.cone(cx + 1.32, y, z + dz, 0.17, 0.28, 0.17, flow, {
      turn: [0, 0, 90],
      glow: 0.4,
      castShadow: false,
    });
  }
  // The test body: every shape shares the same circular frontal diameter.
  const finish = { turn: [0, 0, 90] as const, metal: true, rough: 0.3 };
  if (s.shape === 'blunt')
    b.disc(cx, cy, z, BODY, 1.3, BODY, GOLD, {
      id: `body-${key}-blunt`,
      ...finish,
    });
  else if (s.shape === 'capsule')
    b.pill(cx, cy, z, BODY, 1.3, BODY, GOLD, {
      id: `body-${key}-capsule`,
      ...finish,
    });
  else {
    // Rounded nose faces the incoming flow (right); the point trails left.
    b.ball(cx + 0.3, cy, z, BODY, BODY, BODY, GOLD, {
      id: `body-${key}-nose`,
      ...finish,
    });
    b.cone(cx - 0.2, cy, z, BODY, 1, BODY, GOLD, {
      id: `body-${key}-tail`,
      ...finish,
    });
  }
  b.disc(cx, 0.47, z, 0.05, 0.18, 0.05, STEEL, { metal: true });
  if (tested) {
    arrow(b, [cx - 0.75, cy, z], 'left', 0.6, AMBER, `${key}-drag`, 0.09);
    // The words lie on the roof, tipped up towards the viewer; slightly
    // larger letters make up for the slant.
    const big = L * 1.15;
    const tall = (2 * big * 1.18) / 0.9 + 0.12;
    const tilt = -72;
    board(
      b,
      [cx, roof + (tall / 2) * Math.cos((-tilt * Math.PI) / 180) + 0.05, z],
      'Drag direction,\nnot to scale',
      big,
      { ink: AMBER, tilt },
    );
  }
}

function spec(mode: string, s: Setup) {
  if (mode === 'contact')
    return `${{ smooth: 'Smooth', rough: 'Textured', oil: 'Lubricated' }[String(s.surface)] ?? ''}\n${{ low: 'Low load', normal: 'Reference load', high: 'High load' }[String(s.pressure)] ?? ''}`;
  if (mode === 'grip')
    return `${{ plain: 'Plain sole', worn: 'Worn tread', grooved: 'Grooved tread' }[String(s.sole)] ?? ''}\n${s.ground === 'wet' ? 'Wet tile' : 'Dry tile'}`;
  return `${{ blunt: 'Blunt body', capsule: 'Rounded body', tapered: 'Tapered body' }[String(s.shape)] ?? ''}\n${s.medium === 'water' ? 'In water' : 'In air'}\n${{ low: 'Low speed', medium: 'Medium speed', high: 'High speed' }[String(s.speed)] ?? ''}`;
}

function twins({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  harbour(b);
  const distance = 8.5;
  const focus: V3 = [0.2, 1.95, 0];
  look(focus, distance);
  const L = letterSize(distance);
  const tested = outcome !== 'none';
  const lift = BENCH - TOP;
  const bays: [number, Setup, string, string, string][] = [
    [-BAY_X, reference(level), 'Reference', MINT, 'ref'],
    [BAY_X, setup, 'Your test', AMBER, 'test'],
  ];
  for (const [cx, s, title, colour, key] of bays) {
    // A raised bench with a lit trim in the bay's colour.
    b.box(cx, (BENCH - 0.1) / 2, BAY_Z, 3.9, BENCH - 0.1, 2.2, DECK_EDGE, {
      rough: 0.5,
    });
    b.box(cx, BENCH - 0.13, BAY_Z + 1.11, 3.9, 0.03, 0.02, colour, {
      glow: 0.8,
    });
    // The rig, built at deck height and raised onto the bench.
    const r = bench();
    deck(r, cx, BAY_Z, 3.8, 2.1);
    if (level.mode === 'contact') contactRig(r, cx, s, key);
    else if (level.mode === 'grip') gripRig(r, cx, s, key);
    else flowRig(r, cx, s, key, tested, L);
    for (const solid of r.solids)
      b.solids.push({
        ...solid,
        at: [solid.at[0], solid.at[1] + lift, solid.at[2]],
      });
    // The bay's settings on a board behind it.
    // The bay's title and settings on boards behind it.
    const words = spec(level.mode, s);
    const lines = words.split('\n').length;
    const back = BAY_Z - 1.45;
    const base = level.mode === 'flow' ? 2.15 : 1.95;
    const letters = readable([cx, base + 1, back], L);
    const h = (lines * letters * 1.18) / 0.9 + 0.12;
    board(b, [cx, base + h / 2, back], words, letters, { frame: colour });
    const th = (letters * 1.18) / 0.9 + 0.12;
    board(b, [cx, base + h + 0.12 + th / 2, back], title, letters, {
      ink: colour,
      frame: colour,
    });
    for (const side of [-1, 1])
      b.disc(cx + side * 1.2, 1.0, back - 0.06, 0.07, 2, 0.07, DARK_STEEL, {
        metal: true,
      });
  }
  // The trial log on a low lectern at the front, turned towards the viewer.
  const at: V3 = [-0.55, 0.42, 1.75];
  const logLetters = readable(at, L);
  log(
    b,
    at,
    6.2,
    logLetters,
    tested
      ? observation(level, setup)
      : 'Set the apparatus · predict · run the trial',
    tested,
    -40,
    15,
  );

  return finish(
    b,
    focus,
    distance,
    { at: [0, 4, 2.6], color: '#92eadd', power: 1.2, reach: 9 },
    5.5,
  );
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'weight') return gantry(props);
  if (props.level.mode === 'vector') return winches(props);
  return twins(props);
}
