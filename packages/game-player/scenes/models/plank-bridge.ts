import { plankLength } from '@studytomy/game-engine/plank-bridge';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign as plainSign, tree } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Plank Bridge Builders in 3D: Mosswick Gorge, a mossy stream between two
 * banks with treehouses, where Pip the otter lays a plank cut from a board.
 * The gorge is drawn to the fraction it stands for: the whole board would
 * reach from the near edge across 3 metres of the scene.
 */

type Bench = ReturnType<typeof bench>;

/**
 * A sign drawn half as large again as its design size, so its words read at
 * least 10 px high on a 390 px phone at the start view.
 */
function sign(
  b: Bench,
  at: Parameters<typeof plainSign>[1],
  [w, h]: readonly [number, number],
  text: string,
  options: { letters?: number } = {},
) {
  plainSign(b, at, [w * 1.5, h * 1.5], text, {
    ...options,
    letters: (options.letters ?? 0.12) * 1.5,
  });
}

const WOOD = '#d98a3d';
const WOOD_DARK = '#b86f2c';
const BARK = '#6b3f17';
const MOSS = '#7fb85c';
const MOSS_DARK = '#5f9a45';
const ROCK = '#8c8a80';
const WATER = '#4aa3cf';
/** How long the whole board would be, in scene metres. */
const SPAN = 3;
/** The near edge of the gorge, where every plank starts. */
const NEAR = -1.5;
const BANK = 0.5;

/** Pip: a round otter in a yellow hard hat with a tool belt, facing +x. */
function pip(): Solid[] {
  const b = bench();
  b.pill(0, 0.26, 0, 0.3, 0.46, 0.26, '#8f5a36', { id: 'pip-body' });
  b.ball(0.02, 0.24, 0.1, 0.18, 0.26, 0.1, '#f3dcc0', { id: 'pip-belly' });
  b.ball(0, 0.58, 0, 0.26, 0.24, 0.24, '#8f5a36', { id: 'pip-head' });
  b.ball(0, 0.53, 0.11, 0.13, 0.08, 0.06, '#f3dcc0', { id: 'pip-snout' });
  b.ball(0, 0.56, 0.14, 0.05, 0.04, 0.03, '#2a1a12', { id: 'pip-nose' });
  for (const side of [-1, 1]) {
    b.ball(side * 0.06, 0.62, 0.11, 0.035, 0.035, 0.02, '#172b3a', {
      id: `pip-eye${side}`,
    });
    b.ball(side * 0.11, 0.69, -0.01, 0.07, 0.06, 0.04, '#7a4a2b', {
      id: `pip-ear${side}`,
    });
  }
  b.ball(0, 0.7, 0, 0.27, 0.12, 0.27, '#f2a900', {
    id: 'pip-hat',
    rough: 0.35,
  });
  b.disc(0, 0.66, 0, 0.32, 0.025, 0.32, '#f2a900', { id: 'pip-brim' });
  b.box(0, 0.2, 0, 0.32, 0.05, 0.28, '#3a2a1e', { id: 'pip-belt' });
  b.box(0.15, 0.17, 0.06, 0.05, 0.12, 0.04, '#c9a227', {
    id: 'pip-ruler',
    metal: true,
  });
  b.pill(-0.14, 0.08, -0.12, 0.08, 0.36, 0.08, '#7a4a2b', {
    id: 'pip-tail',
    turn: [0, 70, 0],
  });
  return b.solids;
}

/** A mossy bank: earth, moss on top, and a few round stones at the edge. */
function bank(b: Bench, from: number, to: number) {
  const w = to - from;
  const x = (from + to) / 2;
  b.box(x, BANK / 2 - 0.2, 0, w, BANK + 0.4, 2.6, '#8a6a4a', { rough: 0.95 });
  b.box(x, BANK - 0.14, 0, w + 0.01, 0.12, 2.61, '#6f5238', { rough: 0.95 });
  b.box(x, BANK + 0.02, 0, w + 0.02, 0.06, 2.62, MOSS, { rough: 0.9 });
  const edge = from > NEAR ? from : to;
  for (const [z, s] of [
    [-0.9, 0.22],
    [-0.35, 0.16],
    [0.55, 0.2],
    [1.05, 0.14],
  ] as const)
    b.ball(edge, BANK - 0.1 - s, z, s * 1.4, s, s * 1.2, ROCK);
}

/** A treehouse on a stout trunk, with a little flag that sways. */
function treehouse(b: Bench, x: number, z: number, roof: string) {
  b.disc(x, 0.9, z, 0.24, 1.8, 0.24, '#7b5233', { taper: 0.75 });
  b.ball(x - 0.25, 2.05, z, 0.9, 0.7, 0.8, MOSS_DARK);
  b.ball(x + 0.3, 2.15, z + 0.1, 0.8, 0.66, 0.7, MOSS);
  b.box(x, 1.45, z + 0.18, 0.6, 0.42, 0.5, '#c58b52');
  b.box(x, 1.45, z + 0.44, 0.16, 0.24, 0.02, '#5b3a1e');
  b.cone(x, 1.82, z + 0.18, 0.86, 0.34, 0.74, roof, {
    sides: 4,
    turn: [45, 0],
  });
  b.disc(x + 0.3, 2.1, z + 0.18, 0.02, 0.36, 0.02, '#5b3a1e');
  b.box(x + 0.39, 2.22, z + 0.18, 0.16, 0.1, 0.01, '#e85d4a', {
    motion: 'sway',
  });
}

/** Soft hills and firs behind the gorge, so the sky is never empty. */
function valley(b: Bench) {
  b.ball(-3.2, -0.3, -4.2, 5, 2.2, 2.4, '#a6d38a', { castShadow: false });
  b.ball(1.6, -0.4, -4.8, 6, 2.6, 2.6, '#95c97a', { castShadow: false });
  b.ball(5, -0.3, -4, 4, 1.8, 2.2, '#b2da98', { castShadow: false });
  for (const [x, z, s] of [
    [-4.2, -3.2, 0.9],
    [-1.2, -3.6, 1.1],
    [0.4, -3.3, 0.8],
    [3.6, -3.4, 1],
  ] as const) {
    b.disc(x, 0.15 * s, z, 0.14 * s, 0.3 * s, 0.14 * s, '#6b4a2e');
    b.cone(x, 0.7 * s, z, 0.8 * s, 1 * s, 0.8 * s, '#3f7f55', {
      castShadow: false,
    });
  }
}

/** Grassy tufts and ferns that sway a little. */
function ferns(b: Bench, at: readonly (readonly [number, number])[]) {
  at.forEach(([x, z], i) =>
    b.cone(x, BANK + 0.12, z, 0.16, 0.26, 0.16, i % 2 ? MOSS : '#4f8a3c', {
      motion: 'sway',
    }),
  );
}

/** Water that runs between the banks, with soft ripples. */
function stream(b: Bench, from: number, to: number) {
  const w = Math.max(0.05, to - from);
  const x = (from + to) / 2;
  b.box(x, -0.36, 0, w, 0.08, 2.6, '#2f6f8f');
  b.box(x, -0.16, 0, w, 0.3, 2.6, WATER, { clear: 0.25, rough: 0.12 });
  [-0.8, 0.1, 0.9].forEach((z, i) =>
    b.ring(
      x + (i - 1) * w * 0.18,
      0.0,
      z,
      Math.min(w * 0.5, 0.4),
      0.02,
      0.18,
      '#d8f1fb',
      {
        motion: 'pulse',
        castShadow: false,
      },
    ),
  );
}

/** A plank of equal pieces, laid along x from its start. */
function plank(
  b: Bench,
  start: number,
  pieces: number,
  piece: number,
  y: number,
  tilt = 0,
) {
  const a = (tilt * Math.PI) / 180;
  for (let i = 0; i < pieces; i++) {
    const along = (i + 0.5) * piece;
    b.box(
      start + Math.cos(a) * along,
      y + Math.sin(a) * along,
      0,
      piece - 0.012,
      0.07,
      0.5,
      i % 2 ? WOOD_DARK : WOOD,
      { id: `plank${i}`, turn: [0, 0, tilt] },
    );
  }
}

function build({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const parts = Number(level.goal.parts);
  const cut = Number(setup.cut);
  const take = Number(setup.take);
  const edge = NEAR + (SPAN * Number(level.goal.above)) / parts;
  const post = NEAR + (SPAN * Number(level.goal.below)) / parts;
  const piece = SPAN / cut;
  const length = take * piece;

  valley(b);
  bank(b, -3.4, NEAR);
  bank(b, edge, 3.4);
  stream(b, NEAR, edge);
  ferns(b, [
    [-2.9, -0.9],
    [-2.3, 1.0],
    [2.7, -1.0],
    [3.0, 0.8],
  ]);
  treehouse(b, -2.9, -1.05, '#c0503f');
  treehouse(b, 2.7, -0.8, '#3a78a8');
  tree(b, 3.4, 0.9, 0.7);

  // The far post the plank must stop short of: a stump with its fraction.
  b.disc(post, BANK + 0.35, -0.05, 0.16, 0.7, 0.16, '#5b4632', { taper: 0.85 });
  b.disc(post, BANK + 0.71, -0.05, 0.18, 0.03, 0.18, '#9c7b56');
  sign(
    b,
    [post, BANK + 1.05, -0.05],
    [0.42, 0.26],
    `${level.goal.below}/${parts}`,
    {
      letters: 0.16,
    },
  );
  // The far edge the plank must reach past.
  sign(
    b,
    [edge + 0.3, BANK + 0.3, 1.15],
    [0.42, 0.26],
    `${level.goal.above}/${parts}`,
    {
      letters: 0.16,
    },
  );

  // The board on the sawhorse: its pieces, with the laid ones gone.
  b.box(-2.75, 0.38 + BANK, -0.25, 0.06, 0.7, 0.5, BARK, { turn: [0, 0, 12] });
  b.box(-2.25, 0.38 + BANK, -0.25, 0.06, 0.7, 0.5, BARK, { turn: [0, 0, -12] });
  const board = 1.4 / cut;
  for (let i = 0; i < cut; i++)
    if (i >= take)
      b.box(
        -3.2 + (i + 0.5) * board,
        0.76 + BANK,
        -0.25,
        board - 0.01,
        0.05,
        0.3,
        '#fff0d8',
        {
          id: `board${i}`,
        },
      );
  sign(b, [-2.5, 1.18 + BANK, -0.25], [0.8, 0.26], `${cut} equal pieces`, {
    letters: 0.14,
  });

  // The plank: held up while it is planned, laid once tested.
  const tested = outcome !== 'none';
  const short = take <= Number(level.goal.above);
  const long = take >= Number(level.goal.below);
  if (take > 0) {
    if (!tested) plank(b, NEAR - 0.02, take, piece, BANK + 0.42);
    else if (outcome !== 'solved' && short)
      // Too short: it cannot reach the far bank and tips into the stream.
      plank(b, NEAR - 0.02, take, piece, BANK + 0.02, -18);
    else if (outcome !== 'solved' && long)
      // Too long: it rides up on the post and will not lie flat.
      plank(
        b,
        NEAR - 0.02,
        take,
        piece,
        BANK + 0.06,
        (Math.atan2(0.7, post - NEAR) * 180) / Math.PI,
      );
    else plank(b, NEAR - 0.02, take, piece, BANK + 0.065);
  }
  sign(
    b,
    [NEAR + Math.max(length, 0.6) / 2, BANK + 0.95, -0.55],
    [0.9, 0.24],
    `${take}/${cut} of the board`,
    {
      letters: 0.12,
    },
  );

  // Pip waits on the near bank, then crosses once the plank fits.
  const crossed = outcome === 'solved';
  b.solids.push(
    ...place(
      pip(),
      crossed
        ? [Math.min(edge + 0.35, 3), BANK + 0.05, 0.1]
        : [-2.1, BANK + 0.05, 0.75],
      0.9,
      crossed ? 20 : 70,
    ),
  );
  return {
    solids: b.solids,
    focus: [0, 0.6, 0],
    distance: 6.4,
    sky: '#a9dcf5',
    horizon: '#e7f6ee',
    lighting: 'day',
    shadowSpan: 4,
  };
}

function order({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const steps = Object.keys(level.start);
  const parts = Number(level.goal.parts);
  valley(b);
  bank(b, -3, 3);
  ferns(b, [
    [-2.5, -0.9],
    [2.5, 1.0],
    [-2.2, 1.0],
  ]);
  treehouse(b, 2.4, -0.9, '#3a78a8');
  tree(b, -2.6, -0.9, 0.8);
  const width = 3.2 / steps.length;
  steps.forEach((key, i) => {
    const value = Number(setup[key]);
    const height = (value / parts) * 1.6;
    const x = -1.6 + (i + 0.5) * width;
    b.box(
      x,
      BANK + height / 2,
      0,
      width - 0.08,
      height,
      0.7,
      i % 2 ? WOOD_DARK : WOOD,
      {
        id: `step${i}`,
      },
    );
    sign(b, [x, BANK + height + 0.22, 0.2], [0.5, 0.24], `${value}/${parts}`, {
      letters: 0.15,
    });
  });
  b.solids.push(...place(pip(), [-2.1, BANK + 0.05, 0.4], 0.9, 60));
  return {
    solids: b.solids,
    focus: [0, 1.2, 0],
    distance: 5.6,
    sky: '#a9dcf5',
    horizon: '#e7f6ee',
    lighting: 'day',
  };
}

function workshop({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { goal } = level;
  const long = Number(goal.long);
  const parts = Number(goal.parts);
  const scale = 3 / long;
  const take = Number(setup.take);
  const marker = Number(goal.gap ?? goal.beat);
  // A workshop floor and back wall with a window onto the gorge.
  b.box(0, -0.05, 0, 5, 0.1, 3, '#c99a64', {
    print: { grid: [1, 8], face: 'top', ink: '#a87a48' },
  });
  b.box(0, 1.3, -1.5, 5, 2.6, 0.1, '#f3e3c8', { rough: 0.95 });
  b.box(1.4, 1.6, -1.44, 1.2, 0.8, 0.02, '#a9dcf5');
  b.box(1.4, 1.6, -1.43, 1.26, 0.06, 0.03, BARK);
  b.box(1.4, 1.6, -1.43, 0.06, 0.86, 0.03, BARK);
  b.ball(1.2, 1.4, -1.42, 0.5, 0.3, 0.02, MOSS_DARK);
  // Tools on the wall.
  b.box(-1.8, 1.7, -1.43, 0.7, 0.04, 0.03, BARK);
  b.box(-2.0, 1.5, -1.42, 0.06, 0.34, 0.03, '#9aa3ad', { metal: true });
  b.box(-1.6, 1.5, -1.42, 0.24, 0.1, 0.03, '#9aa3ad', { metal: true });
  // The bench.
  b.box(0, 0.78, -0.2, 3.6, 0.08, 1.3, '#a8743e');
  for (const x of [-1.7, 1.7])
    for (const z of [-0.75, 0.35]) b.box(x, 0.37, z, 0.08, 0.74, 0.08, BARK);
  const x0 = -1.5;
  (['short', 'long'] as const).forEach((which, row) => {
    const length = Number(goal[which]) * scale;
    const piece = length / parts;
    const chosen = setup.board === which;
    const z = -0.6 + row * 0.5;
    for (let i = 0; i < parts; i++) {
      const laid = chosen && i < take;
      b.box(
        x0 + (i + 0.5) * piece,
        0.86,
        z,
        piece - 0.012,
        0.06,
        0.3,
        laid ? WOOD : '#fff0d8',
        {
          id: `${which}${i}`,
          glow: laid ? 0.08 : 0,
        },
      );
    }
    sign(
      b,
      [x0 + length + 0.42, 0.98, z],
      [0.66, 0.2],
      `${goal[which]} cm${chosen ? ' ✓' : ''}`,
      {
        letters: 0.1,
      },
    );
  });
  // The gap (or Pip's plank) to beat, as a blue bar along the bench front.
  b.box(
    x0 + (marker * scale) / 2,
    0.86,
    0.3,
    marker * scale,
    0.05,
    0.08,
    '#1f6f94',
  );
  b.box(x0 + marker * scale, 1.0, -0.15, 0.02, 0.32, 1.0, '#1f6f94', {
    clear: 0.4,
  });
  sign(
    b,
    [-1.25, 1.45, -1.0],
    [1.1, 0.22],
    'gap' in goal ? `Gap: ${marker} cm` : `Pip’s plank: ${marker} cm`,
    { letters: 0.12 },
  );
  sign(
    b,
    [0.65, 1.45, -1.0],
    [1.1, 0.22],
    `Yours: ${plankLength(level, setup)} cm`,
    {
      letters: 0.12,
    },
  );
  b.solids.push(...place(pip(), [2.3, 0.02, -0.75], 0.9, -40));
  return {
    solids: b.solids,
    focus: [0, 0.85, -0.1],
    distance: 5.6,
    sky: '#fbeedc',
    horizon: '#fff7ea',
    lighting: 'studio',
    lamps: [{ at: [0, 2.3, 0.4], color: '#ffe2b0', power: 1.4, reach: 4 }],
  };
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'build') return build(props);
  if (props.level.mode === 'order') return order(props);
  return workshop(props);
}
