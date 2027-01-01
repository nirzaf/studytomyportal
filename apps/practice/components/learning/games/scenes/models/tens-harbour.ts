import type { Model3D, Solid } from '@/lib/three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * The Tens Harbour in 3D: a sunny stone quay with a ferry and cargo boats
 * moored behind it, a lighthouse on the headland, and Noor the seal in her
 * sailor cap. Every crate can be counted: a ten-crate is a long crate of ten
 * one-crate compartments, so it is exactly as long as ten one-crates in a
 * row, and one-crates stack five to a row, ten to a pallet.
 */

type Bench = ReturnType<typeof bench>;

const INK = '#172b3a';
const SEA = '#58a9cf';
const SEA_DEEP = '#3f93bd';
const FOAM = '#e4f5fb';
const STONE = '#c9b99a';
const STONE_DARK = '#9d8c6e';
const PAVING = '#e2d3b2';
const TEN = '#9c6322';
const TEN_LINE = '#5f3810';
const ONE = '#f2c14e';
const PALLET = '#c58b52';
const RED = '#e2574c';
const ORANGE = '#b54708';
const BLUE = '#2f6f8f';
const GREEN = '#2e9e5b';
/** The quay's paved top. */
const QUAY = 0.3;

/** Noor: a round harbour seal in a sailor cap and red neckerchief, facing +x. */
function noor(): Solid[] {
  const b = bench();
  const body = '#8aa5b5';
  const light = '#a8bfcc';
  const flipper = '#718b9b';
  b.ball(-0.08, 0.2, 0, 0.78, 0.4, 0.46, body, { id: 'noor-body' });
  b.ball(0.18, 0.4, 0, 0.4, 0.5, 0.4, body, { id: 'noor-chest' });
  b.ball(0.2, 0.36, 0, 0.3, 0.36, 0.3, '#c7d6de', { id: 'noor-belly' });
  b.ball(0.28, 0.7, 0, 0.34, 0.32, 0.32, light, { id: 'noor-head' });
  b.ball(0.43, 0.66, 0, 0.16, 0.12, 0.17, '#5b7180', { id: 'noor-snout' });
  b.ball(0.51, 0.68, 0, 0.06, 0.05, 0.07, INK, { id: 'noor-nose' });
  for (const side of [-1, 1]) {
    b.ball(0.4, 0.76, side * 0.09, 0.06, 0.07, 0.05, INK, {
      id: `noor-eye${side}`,
    });
    b.ball(0.42, 0.775, side * 0.1, 0.02, 0.02, 0.02, '#ffffff', {
      id: `noor-glint${side}`,
    });
    b.ball(0.26, 0.05, side * 0.2, 0.26, 0.05, 0.12, flipper, {
      id: `noor-flipper${side}`,
      turn: [side * 25, 0],
    });
    b.ball(-0.5, 0.07, side * 0.08, 0.24, 0.04, 0.13, flipper, {
      id: `noor-tail${side}`,
      turn: [side * 30, 0],
    });
  }
  // A white sailor cap with a navy band, and a red neckerchief.
  b.disc(0.27, 0.87, 0, 0.27, 0.06, 0.27, '#ffffff', { id: 'noor-cap' });
  b.disc(0.27, 0.84, 0, 0.29, 0.035, 0.29, '#23486b', { id: 'noor-band' });
  b.ball(0.27, 0.91, 0, 0.08, 0.06, 0.08, RED, { id: 'noor-pom' });
  b.cone(0.3, 0.5, 0, 0.3, 0.14, 0.38, RED, {
    id: 'noor-scarf',
    turn: [0, 0, 180],
  });
  return b.solids;
}

/** Distant hills, a lighthouse on its rock and a sailing boat, so the sky is never empty. */
function headland(b: Bench, lit: boolean, z = -6.5) {
  b.ball(-4.6, -0.4, z, 6, 2.4, 2.6, '#8fc46e', { castShadow: false });
  b.ball(-0.6, -0.6, z - 0.8, 6.5, 2.6, 2.4, '#a6d38a', { castShadow: false });
  b.ball(4.4, -0.4, z + 0.2, 5, 2.2, 2.4, '#95c97a', { castShadow: false });
  // Little white houses on the hill.
  for (const [x, y, c] of [
    [-5.0, 0.55, '#fff4e0'],
    [-4.3, 0.62, '#ffe1c7'],
    [-0.9, 0.55, '#fff4e0'],
  ] as const) {
    b.box(x, y, z + 0.9, 0.34, 0.26, 0.26, c, { castShadow: false });
    b.cone(x, y + 0.2, z + 0.9, 0.4, 0.16, 0.3, '#c0503f', {
      sides: 4,
      turn: [45, 0],
      castShadow: false,
    });
  }
  // The lighthouse, red and white, whose lamp shines once a boat is loaded.
  const lx = 3.4;
  const lz = z + 2.6;
  b.ball(lx, -0.05, lz, 1.5, 0.6, 1.2, '#8c8a80', { castShadow: false });
  b.disc(lx, 0.55, lz, 0.5, 0.6, 0.5, '#ffffff', { taper: 0.88 });
  b.disc(lx, 1.05, lz, 0.44, 0.4, 0.44, RED, { taper: 0.88 });
  b.disc(lx, 1.45, lz, 0.39, 0.4, 0.39, '#ffffff', { taper: 0.88 });
  b.disc(lx, 1.7, lz, 0.5, 0.06, 0.5, INK);
  b.disc(lx, 1.85, lz, 0.3, 0.26, 0.3, '#fff2b0', {
    glow: lit ? 0.8 : 0.15,
    clear: 0.15,
    motion: lit ? 'pulse' : undefined,
  });
  b.cone(lx, 2.08, lz, 0.42, 0.22, 0.42, RED);
  // A small sailing boat out at sea.
  b.box(-2.4, 0.08, z + 2.4, 0.7, 0.14, 0.24, '#ffffff');
  b.plate(-2.38, 0.5, z + 2.4, 0.5, 0.62, 0.02, '#ffe9a8', {
    outline: [
      [-0.5, -0.5],
      [0.5, -0.5],
      [-0.5, 0.5],
    ],
    motion: 'sway',
  });
  // Two gulls.
  for (const [x, y] of [
    [-1.2, 2.6],
    [1.2, 2.9],
  ] as const) {
    b.ball(x, y, z + 3, 0.16, 0.08, 0.08, '#ffffff', {
      motion: 'bob',
      castShadow: false,
    });
    b.box(x, y + 0.03, z + 3, 0.42, 0.02, 0.1, '#eef3f6', {
      motion: 'bob',
      castShadow: false,
    });
  }
}

/** The sea from the far hills to the given edge, with a few soft ripples. */
function sea(b: Bench, front: number, width = 30) {
  const back = -8;
  const depth = front - back;
  b.box(0, -0.35, (front + back) / 2, width, 0.5, depth, SEA_DEEP, {
    castShadow: false,
  });
  b.box(0, -0.05, (front + back) / 2, width, 0.1, depth, SEA, {
    rough: 0.15,
    clear: 0.2,
    castShadow: false,
  });
  for (const [x, z, w] of [
    [-3.2, -2.6, 0.6],
    [2.6, -3.2, 0.7],
    [-0.6, -4.4, 0.5],
  ] as const)
    b.ring(x, 0.01, z, w, 0.02, w * 0.4, FOAM, {
      motion: 'pulse',
      castShadow: false,
    });
}

/** The stone quay we stand on: stone blocks in front, paving on top, bollards at the water. */
function quay(b: Bench, front: number, back: number) {
  const depth = front - back;
  const z = (front + back) / 2;
  b.box(0, QUAY / 2 - 0.35, z, 8, QUAY + 0.7, depth, STONE, {
    print: { grid: [20, 3], ink: STONE_DARK },
    rough: 0.95,
  });
  b.box(0, QUAY - 0.02, z, 8.02, 0.04, depth + 0.02, PAVING, {
    print: { grid: [16, 4], face: 'top', ink: '#cdbb95' },
    rough: 0.9,
  });
  // The dark coping stones along the water's edge.
  b.box(0, QUAY + 0.02, back + 0.08, 8.04, 0.08, 0.16, STONE_DARK);
  for (const x of [-3, -1.6, 2.3, 3.5]) {
    b.disc(x, QUAY + 0.12, back + 0.2, 0.16, 0.2, 0.16, INK, { metal: true });
    b.disc(x, QUAY + 0.23, back + 0.2, 0.22, 0.04, 0.22, INK, { metal: true });
  }
}

/** A red and white lifebuoy on its post. */
function lifebuoy(b: Bench, x: number, z: number) {
  b.box(x, QUAY + 0.4, z, 0.08, 0.8, 0.08, '#8a5a2f');
  b.ring(x, QUAY + 0.55, z + 0.06, 0.4, 0.09, 0.4, RED, { turn: [0, 90] });
  b.ring(x, QUAY + 0.55, z + 0.07, 0.3, 0.02, 0.3, '#ffffff', {
    turn: [0, 90],
  });
}

/**
 * Ten-crates in a tower and one-crates stacked five to a row, ten to a
 * pallet, standing on the quay from the given left edge. Each ten-crate is
 * printed with its ten compartments, each exactly one one-crate wide.
 */
function crates(
  b: Bench,
  left: number,
  z: number,
  tens: number,
  ones: number,
  unit: number,
  gap: number,
): { tensAt: number; onesAt: number } {
  const long = unit * 10;
  const tensAt = left + long / 2;
  // The ten-crate pallet.
  b.box(tensAt, QUAY + 0.025, z, long + 0.1, 0.05, unit + 0.1, PALLET, {
    id: 'ten-pallet',
  });
  for (let i = 0; i < tens; i++)
    b.box(
      tensAt,
      QUAY + 0.05 + unit * (i + 0.5),
      z,
      long - 0.01,
      unit - 0.008,
      unit - 0.01,
      TEN,
      {
        id: `ten${i}`,
        print: { grid: [10, 1], ink: TEN_LINE },
        rough: 0.8,
      },
    );
  const onesLeft = left + long + gap;
  const onesAt = onesLeft + (unit * 5) / 2;
  const layer = unit * 2 + 0.05;
  for (let g = 0; g === 0 || g * 10 < ones; g++)
    b.box(
      onesAt,
      QUAY + 0.025 + g * layer,
      z,
      unit * 5 + 0.08,
      0.05,
      unit + 0.08,
      PALLET,
      { id: `one-pallet${g}` },
    );
  for (let i = 0; i < ones; i++) {
    const g = Math.floor(i / 10);
    const row = Math.floor((i % 10) / 5);
    b.box(
      onesLeft + unit * ((i % 5) + 0.5),
      QUAY + 0.05 + g * layer + unit * (row + 0.5),
      z,
      unit * 0.88,
      unit * 0.88,
      unit * 0.88,
      ONE,
      { id: `one${i}`, rough: 0.7 },
    );
  }
  return { tensAt, onesAt };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** A board on the front of the quay, under the crates it counts. */
function plaque(
  b: Bench,
  x: number,
  front: number,
  [w, h]: readonly [number, number],
  text: string,
  letters: number,
  options: { board?: string; frame?: string } = {},
) {
  sign(b, [x, QUAY - 0.3, front + 0.06], [w, h], text, {
    letters,
    frame: '#23486b',
    ...options,
  });
}

/** A ferry moored behind the quay, with a funnel that puffs once loaded. */
function ferry(b: Bench, x: number, z: number, sailing: boolean) {
  b.box(x, 0.2, z, 3.4, 0.5, 1.0, '#23486b');
  b.box(x, 0.47, z, 3.44, 0.06, 1.04, '#ffffff');
  b.cone(x + 1.9, 0.2, z, 0.5, 0.5, 1.0, '#23486b', {
    sides: 3,
    turn: [0, 0, -90],
  });
  b.box(x - 0.2, 0.78, z, 2.2, 0.56, 0.8, '#ffffff');
  b.box(x - 0.2, 0.86, z + 0.405, 2.0, 0.16, 0.02, '#9fd3ea', {
    print: { grid: [8, 1], ink: '#ffffff' },
  });
  b.box(x - 0.2, 1.1, z, 2.3, 0.06, 0.9, RED);
  b.disc(x + 0.6, 1.35, z, 0.26, 0.44, 0.26, RED, { taper: 0.9 });
  b.disc(x + 0.6, 1.6, z, 0.27, 0.08, 0.27, INK);
  if (sailing)
    for (const [dx, y, s] of [
      [0.62, 1.86, 0.24],
      [0.72, 2.1, 0.3],
    ] as const)
      b.ball(x + dx, y, z, s, s, s, '#f4f6f8', {
        motion: 'bob',
        castShadow: false,
      });
}

const SKY = {
  sky: '#8fd0f0',
  horizon: '#eef9fb',
  lighting: 'day' as const,
};

function partition({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tens = Number(setup.tens);
  const ones = Number(setup.ones);
  const target = Number(level.goal.target);
  const tested = outcome !== 'none';
  const solved = outcome === 'solved';
  const front = 0.95;
  const back = -0.7;
  headland(b, solved);
  sea(b, back);
  quay(b, front, back);
  ferry(b, 0.2, -1.55, solved);
  lifebuoy(b, -2.55, -0.45);

  const unit = 0.17;
  const { tensAt, onesAt } = crates(b, -2.15, -0.05, tens, ones, unit, 0.3);
  plaque(b, tensAt, front, [1.0, 0.34], plural(tens, 'ten'), 0.24);
  plaque(b, onesAt, front, [1.0, 0.34], plural(ones, 'one'), 0.24);
  // "Each big crate = 10", on the ten-crates' pallet end.
  sign(
    b,
    [tensAt, QUAY + 0.05 + unit * tens + 0.42, -0.05],
    [1.3, 0.62],
    'Each crate\nholds 10',
    { letters: 0.24, frame: TEN_LINE },
  );

  // The order board by Noor: the target, and the total once checked.
  const bx = 1.75;
  b.disc(bx - 0.45, QUAY + 0.6, -0.35, 0.07, 1.2, 0.07, '#8a5a2f');
  b.disc(bx + 0.45, QUAY + 0.6, -0.35, 0.07, 1.2, 0.07, '#8a5a2f');
  sign(
    b,
    [bx, QUAY + 1.3, -0.3],
    [1.2, tested ? 0.62 : 0.34],
    tested ? `Target ${target}\nBuilt ${tens * 10 + ones}` : `Target ${target}`,
    {
      letters: 0.22,
      frame: solved ? GREEN : tested ? ORANGE : '#23486b',
    },
  );
  b.solids.push(...place(noor(), [1.75, QUAY, 0.45], 0.75, -110));
  return {
    solids: b.solids,
    focus: [-0.35, 0.95, 0],
    distance: 5.3,
    shadowSpan: 4,
    ...SKY,
  };
}

/** A cargo boat with its number on the wheelhouse; the picked one turns orange. */
function boat(
  b: Bench,
  x: number,
  z: number,
  side: string,
  number: number,
  chosen: boolean,
) {
  const hull = chosen ? ORANGE : BLUE;
  b.box(x, 0.22, z, 1.6, 0.44, 0.9, hull, { id: `${side}-hull` });
  b.box(x, 0.46, z, 1.64, 0.05, 0.94, '#ffffff', { id: `${side}-rail` });
  b.cone(x + 0.95, 0.22, z, 0.44, 0.3, 0.9, hull, {
    id: `${side}-bow`,
    sides: 3,
    turn: [0, 0, -90],
  });
  b.box(x - 0.25, 0.8, z - 0.05, 0.96, 0.64, 0.62, '#ffffff', {
    id: `${side}-cabin`,
  });
  b.box(x - 0.25, 1.16, z - 0.05, 1.06, 0.06, 0.7, hull, {
    id: `${side}-roof`,
  });
  sign(b, [x - 0.25, 0.8, z + 0.3], [0.86, 0.5], String(number), {
    letters: 0.4,
    frame: INK,
  });
  // The mast with its pennant; the picked boat flies a big flag.
  b.disc(x + 0.4, 1.05, z, 0.05, 1.2, 0.05, INK, { id: `${side}-mast` });
  if (chosen)
    sign(b, [x - 0.25, 1.52, z], [1.25, 0.4], 'Your pick', {
      letters: 0.29,
      board: '#fff3e0',
      frame: RED,
    });
  else
    b.plate(x + 0.61, 1.55, z, 0.38, 0.2, 0.02, RED, {
      id: `${side}-pennant`,
      outline: [
        [-0.5, -0.5],
        [0.5, 0],
        [-0.5, 0.5],
      ],
      motion: 'sway',
    });
}

function compare({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const left = Number(level.goal.left);
  const right = Number(level.goal.right);
  const tens = Number(setup.tens);
  const ones = Number(setup.ones);
  const solved = outcome === 'solved';
  const front = 0.95;
  const back = -0.55;
  headland(b, solved);
  sea(b, back);
  quay(b, front, back);
  boat(b, -0.3, -1.45, 'left', left, setup.bigger === 'left');
  boat(b, 1.85, -1.45, 'right', right, setup.bigger === 'right');

  const unit = 0.14;
  const { tensAt, onesAt } = crates(b, -2.8, 0.2, tens, ones, unit, 0.28);
  plaque(b, tensAt, front, [0.95, 0.34], plural(tens, 'ten'), 0.24);
  plaque(b, onesAt + 0.25, front, [0.95, 0.34], plural(ones, 'one'), 0.24);
  if (solved) {
    const big = Math.max(left, right);
    const small = Math.min(left, right);
    sign(b, [0.8, 2.15, -1.45], [1.3, 0.4], `${big} > ${small}`, {
      letters: 0.28,
      frame: GREEN,
    });
  }
  b.solids.push(...place(noor(), [0.95, QUAY, 0.45], 0.75, -120));
  return {
    solids: b.solids,
    focus: [-0.1, 0.95, -0.4],
    distance: 5.7,
    shadowSpan: 4,
    ...SKY,
  };
}

/** How far along x the jetty line runs for each step of 1. */
const STEP = 0.052;
const X0 = -2.6;
const DECK = 0.62;

function line({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const pos = Number(setup.position);
  const near = Number(setup.nearest);
  const tested = outcome !== 'none';
  const solved = outcome === 'solved';
  headland(b, solved, -6);
  sea(b, 4.5);
  const length = STEP * 100;
  const mid = X0 + length / 2;
  // The jetty: piles in the water, a plank deck, and a fascia ruled in ones.
  b.box(mid, DECK - 0.05, 0, length + 0.5, 0.1, 0.7, '#b98350', {
    print: { grid: [1, 6], face: 'top', ink: '#9a6a3c' },
  });
  b.box(mid, DECK - 0.15, 0.33, length + 0.5, 0.1, 0.04, '#a9743f', {
    print: { grid: [100, 1], ink: '#6b4423' },
  });
  for (let i = 0; i <= 10; i += 2)
    for (const z of [-0.28, 0.28])
      b.disc(
        X0 + i * 10 * STEP,
        DECK / 2 - 0.2,
        z,
        0.1,
        DECK + 0.2,
        0.1,
        '#6b4423',
      );
  // The tens, printed on plaques hung along the front of the jetty.
  for (let i = 0; i <= 10; i++) {
    const x = X0 + i * 10 * STEP;
    b.box(x, DECK + 0.06, 0.3, 0.04, 0.12, 0.04, INK);
    sign(b, [x, DECK - 0.42, 0.42], [0.46, 0.32], String(i * 10), {
      letters: 0.24,
      frame: '#6b4423',
    });
  }
  // The nearest-ten flag, planted on the deck.
  const fx = X0 + near * STEP;
  b.disc(fx, DECK + 0.55, -0.12, 0.05, 1.1, 0.05, ORANGE, { id: 'flag-pole' });
  b.plate(fx + 0.22, DECK + 0.95, -0.12, 0.44, 0.28, 0.02, RED, {
    id: 'flag',
    outline: [
      [-0.5, -0.5],
      [0.5, 0],
      [-0.5, 0.5],
    ],
    motion: 'sway',
  });
  sign(b, [fx, DECK + 1.32, -0.12], [0.9, 0.32], `Flag ${near}`, {
    letters: 0.22,
    frame: RED,
    board: '#fff3e0',
  });
  // The buoy, parked on the line at its number.
  const px = X0 + pos * STEP;
  b.ball(px, DECK + 0.17, 0.12, 0.3, 0.3, 0.3, ONE, { id: 'buoy', rough: 0.4 });
  b.ring(px, DECK + 0.17, 0.12, 0.31, 0.06, 0.31, RED, { id: 'buoy-band' });
  b.cone(px, DECK + 0.02, 0.12, 0.14, 0.06, 0.14, INK, { id: 'buoy-foot' });
  sign(b, [px, DECK + 0.58, 0.2], [0.5, 0.32], String(pos), {
    letters: 0.24,
    frame: INK,
    board: '#fff8d6',
  });
  // A caption board behind the jetty, as in the flat picture.
  const caption = solved
    ? `${pos} is nearest to ${near}`
    : tested
      ? 'Check the buoy and flag'
      : 'Jetty line 0 to 100';
  b.disc(mid - 1.45, 1.35, -1.6, 0.06, 2.7, 0.06, '#8a5a2f');
  b.disc(mid + 1.45, 1.35, -1.6, 0.06, 2.7, 0.06, '#8a5a2f');
  sign(b, [mid, 2.55, -1.58], [3.0, 0.4], caption, {
    letters: 0.26,
    frame: solved ? GREEN : tested ? ORANGE : '#23486b',
  });
  // Noor on a rock at the start of the jetty.
  b.ball(X0 - 0.75, 0.05, 0.4, 0.9, 0.5, 0.8, '#8c8a80');
  b.solids.push(...place(noor(), [X0 - 0.75, 0.25, 0.4], 0.7, -60));
  return {
    solids: b.solids,
    focus: [-0.3, 1.05, 0],
    distance: 5.9,
    shadowSpan: 4.5,
    ...SKY,
  };
}

/**
 * Turns the whole diorama towards the opening camera, so the labels along
 * the quay and the jetty face the learner instead of running away at a slant.
 */
function turned(scene: Model3D, yaw: number): Model3D {
  const [fx = 0, fy = 0, fz = 0] = scene.focus ?? [];
  const [focus] = place(
    [{ shape: 'box', at: [fx, fy, fz], size: [0, 0, 0], color: INK }],
    [0, 0, 0],
    1,
    yaw,
  );
  return {
    ...scene,
    solids: place(scene.solids, [0, 0, 0], 1, yaw),
    focus: focus.at,
  };
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'compare') return turned(compare(props), 14);
  if (props.level.mode === 'line') return turned(line(props), 20);
  return turned(partition(props), 12);
}
