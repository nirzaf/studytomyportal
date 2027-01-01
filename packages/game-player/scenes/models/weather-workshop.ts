import {
  MATERIALS,
  dryingTime,
  plungerStop,
} from '@studytomy/game-engine/weather-workshop';
import type { Lamp, Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * The Weather Workshop in 3D: a wooden deck on a cloud high above a rainbow,
 * where Gale the weather balloon makes weather by hand. Each machine shows the
 * learner's settings and, once tested, its result: a scanner by a sealed jar,
 * a syringe whose plunger only moves into air, a towel on a washing line with
 * a windsock and an hour track, droplets on a cold glass, a kettle by a cold
 * window, and a small landscape for the water cycle.
 */

type Bench = ReturnType<typeof bench>;
type V2 = readonly [number, number];

const INK = '#172b3a';
const NAVY = '#01304c';
const GREEN = '#1d6b3a';
const WATER = '#4aa3d6';
const STEEL = '#8fa3b0';
const SLATE = '#5d7687';
const DECK = '#d7b88b';
const DECK_LINE = '#bf9a67';
const CLOUD = '#ffffff';
const CLOUD_SHADE = '#e6eef6';
const BALLOON = '#e2574c';
const STRIPE = '#ffd9a0';
const BASKET = '#a97b4b';
const BRASS = '#c9a227';
const AMBER = '#ffb000';
const OK = '#5fd08a';

/** Evenly spread points in a box that do not look like rows. */
function spread(
  count: number,
  [x, y, z]: readonly [number, number, number],
  [w, h, d]: readonly [number, number, number],
) {
  return Array.from(
    { length: count },
    (_, i) =>
      [
        x + (((0.5 + i * 0.7549) % 1) - 0.5) * w,
        y + (((0.5 + i * 0.5698) % 1) - 0.5) * h,
        z + (((0.5 + i * 0.4142) % 1) - 0.5) * d,
      ] as const,
  );
}

/** A label board in the scanner's navy, or green once the machine runs. */
function tag(
  b: Bench,
  at: Solid['at'],
  size: V2,
  text: string,
  { solved = false, letters = 0.13 } = {},
) {
  sign(b, at, size, text, {
    board: solved ? GREEN : NAVY,
    frame: solved ? '#124a27' : '#0a2233',
    ink: '#ffffff',
    letters,
  });
}

/** Gale: a red weather balloon with a cream stripe and a basket of tools. */
function gale(): Solid[] {
  const b = bench();
  // The wicker basket, with a spanner, a furled umbrella and a spare cloud.
  b.box(0, 0.14, 0, 0.38, 0.28, 0.32, BASKET, {
    id: 'gale-basket',
    rough: 0.95,
    print: { grid: [5, 3], ink: '#7e5630' },
  });
  b.ring(0, 0.28, 0, 0.44, 0.05, 0.38, '#7e5630', { id: 'gale-rim' });
  b.box(-0.1, 0.38, 0.03, 0.03, 0.24, 0.03, '#9aa3ad', {
    id: 'gale-spanner',
    metal: true,
    turn: [0, 0, 14],
  });
  b.ring(-0.13, 0.5, 0.03, 0.09, 0.03, 0.09, '#9aa3ad', {
    id: 'gale-spanner-head',
    metal: true,
    turn: [0, 90],
  });
  b.cone(0.1, 0.42, 0.02, 0.1, 0.3, 0.1, WATER, {
    id: 'gale-umbrella',
    turn: [0, 0, -12],
  });
  b.ball(0.02, 0.34, -0.08, 0.16, 0.1, 0.12, CLOUD, { id: 'gale-cloud' });
  // Four ropes up to the balloon.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box(sx * 0.18, 0.46, sz * 0.12, 0.014, 0.36, 0.014, '#6b4a2e', {
        id: `gale-rope${sx}${sz}`,
        turn: [0, 0, sx * -6],
      });
  b.disc(0, 0.66, 0, 0.12, 0.1, 0.12, '#b8433a', {
    id: 'gale-neck',
    taper: 1.8,
  });
  // The balloon, its stripe and a little cap.
  b.ball(0, 1.02, 0, 0.74, 0.8, 0.74, BALLOON, {
    id: 'gale-body',
    rough: 0.38,
  });
  b.ball(0, 1.02, 0, 0.27, 0.81, 0.755, STRIPE, {
    id: 'gale-stripe',
    rough: 0.38,
  });
  b.disc(0, 1.42, 0, 0.16, 0.04, 0.16, '#b8433a', { id: 'gale-cap' });
  // A face: shiny eyes, rosy cheeks and a smile across the stripe.
  const surface = (x: number, y: number, a: number, c: number) =>
    c * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - ((y - 1.02) / 0.4) ** 2));
  for (const side of [-1, 1]) {
    const x = side * 0.2;
    const z = surface(x, 1.08, 0.37, 0.37);
    b.ball(x, 1.08, z - 0.01, 0.08, 0.1, 0.05, INK, {
      id: `gale-eye${side}`,
      rough: 0.2,
    });
    b.ball(x + 0.015, 1.105, z + 0.012, 0.025, 0.025, 0.015, '#ffffff', {
      id: `gale-shine${side}`,
      glow: 0.3,
    });
    const cx = side * 0.25;
    b.ball(
      cx,
      0.96,
      surface(cx, 0.96, 0.37, 0.37) - 0.01,
      0.09,
      0.05,
      0.03,
      '#f59a8c',
      {
        id: `gale-cheek${side}`,
      },
    );
  }
  for (let i = 0; i < 5; i++) {
    const x = -0.07 + i * 0.035;
    const y = 0.9 + 0.028 * (x / 0.07) ** 2;
    b.ball(
      x,
      y,
      surface(x, y, 0.135, 0.3775) - 0.004,
      0.028,
      0.028,
      0.02,
      INK,
      {
        id: `gale-smile${i}`,
      },
    );
  }
  return b.solids;
}

/** The cloud the workshop stands on: a plank deck over soft white puffs. */
function island(b: Bench, w = 6.4, d = 3.2) {
  b.box(0, -0.07, 0, w, 0.14, d, DECK, {
    rough: 0.8,
    print: { grid: [Math.round(w / 0.4), 1], face: 'top', ink: DECK_LINE },
  });
  b.box(0, -0.17, 0, w + 0.06, 0.06, d + 0.06, '#a97b4b');
  for (let i = 0; i < 7; i++) {
    const x = -w / 2 + 0.3 + (i * (w - 0.6)) / 6;
    const s = 0.9 + ((i * 3) % 4) * 0.12;
    b.ball(
      x,
      -0.42,
      d / 2 - 0.1,
      1.2 * s,
      0.7 * s,
      0.9 * s,
      i % 2 ? CLOUD : CLOUD_SHADE,
      {
        rough: 0.95,
      },
    );
  }
  for (const side of [-1, 1])
    b.ball(side * (w / 2 + 0.1), -0.4, 0, 1.0, 0.7, d * 0.9, CLOUD, {
      rough: 0.95,
    });
  b.ball(0, -0.75, -0.2, w * 0.9, 0.9, d * 0.9, CLOUD_SHADE, { rough: 0.95 });
}

/** Far cloud banks and a rainbow, so the sky behind is never empty. */
function skyline(b: Bench, rainbow = true) {
  for (const [x, y, z, w] of [
    [-5.2, -0.2, -6.5, 4.2],
    [-1.6, -0.5, -7.4, 5.2],
    [2.6, -0.3, -6.8, 4.6],
    [5.8, 0.0, -6.0, 3.4],
  ] as const)
    b.ball(x, y, z, w, w * 0.42, 1.8, CLOUD, {
      castShadow: false,
      rough: 1,
    });
  if (!rainbow) return;
  ['#e2574c', '#f2a93b', '#f5d94e', '#6cc08b', '#4aa3d6', '#8b6fc4'].forEach(
    (color, i) =>
      b.ring(-3.2, -2.2, -9.5, 9 - i * 0.36, 0.22, 9 - i * 0.36, color, {
        turn: [0, 90],
        castShadow: false,
        glow: 0.08,
      }),
  );
}

/** The workshop's back wall, with brass portholes onto the sky. */
function wall(b: Bench, color: string, h = 2.5, z = -1.5) {
  b.box(0, h / 2, z, 6.4, h, 0.12, color, { rough: 0.95 });
  b.box(0, 0.08, z + 0.07, 6.4, 0.16, 0.04, '#bfd1dc');
  b.box(0, h + 0.04, z + 0.02, 6.5, 0.1, 0.2, '#a97b4b');
  for (const x of [-2.4, 2.4]) {
    b.disc(x, 1.75, z + 0.07, 0.62, 0.02, 0.62, '#a9dcf5', {
      turn: [0, 90],
      glow: 0.25,
    });
    b.ring(x, 1.75, z + 0.08, 0.72, 0.08, 0.72, BRASS, {
      turn: [0, 90],
      metal: true,
    });
    b.ball(x + 0.08, 1.68, z + 0.09, 0.34, 0.14, 0.02, CLOUD, {
      castShadow: false,
    });
  }
}

/** A sturdy workbench with its top at the given height. */
function workbench(
  b: Bench,
  x: number,
  z: number,
  w: number,
  d: number,
  top = 0.8,
) {
  b.box(x, top - 0.04, z, w, 0.08, d, '#a8743e', { rough: 0.7 });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box(
        x + sx * (w / 2 - 0.1),
        (top - 0.08) / 2,
        z + sz * (d / 2 - 0.1),
        0.08,
        top - 0.08,
        0.08,
        '#6b3f17',
      );
  b.box(x, 0.18, z, w - 0.2, 0.04, d - 0.2, '#8a5a2f');
}

/** An arrow along a line in the picture plane: a rod with a cone tip. */
function arrow(b: Bench, [x, y]: V2, [x2, y2]: V2, z: number, color: string) {
  const angle = Math.atan2(y2 - y, x2 - x);
  const tip = 0.16;
  const ex = x2 - Math.cos(angle) * tip;
  const ey = y2 - Math.sin(angle) * tip;
  b.rod(x, y, ex, ey, z, 0.05, color);
  b.cone(
    (ex + x2) / 2 + Math.cos(angle) * 0.0,
    (ey + y2) / 2,
    z,
    0.14,
    tip,
    0.14,
    color,
    {
      turn: [0, 0, (angle * 180) / Math.PI - 90],
    },
  );
}

/** A puffy cloud of a few spheres. */
function puff(
  b: Bench,
  x: number,
  y: number,
  z: number,
  s: number,
  color = CLOUD,
) {
  b.ball(x, y, z, 0.9 * s, 0.5 * s, 0.6 * s, color, { rough: 0.95 });
  b.ball(
    x - 0.36 * s,
    y - 0.06 * s,
    z + 0.05 * s,
    0.6 * s,
    0.38 * s,
    0.5 * s,
    color,
    {
      rough: 0.95,
    },
  );
  b.ball(x + 0.38 * s, y - 0.05 * s, z, 0.62 * s, 0.4 * s, 0.5 * s, color, {
    rough: 0.95,
  });
  b.ball(
    x + 0.08 * s,
    y + 0.2 * s,
    z - 0.04 * s,
    0.56 * s,
    0.42 * s,
    0.46 * s,
    color,
    {
      rough: 0.95,
    },
  );
}

const indoorLight = (extra: Lamp[] = []): Partial<Model3D> => ({
  sky: '#bfe3f7',
  horizon: '#fbeef2',
  lighting: 'studio',
  lamps: [
    { at: [0, 2.6, 1.0], color: '#ffe8c4', power: 1.3, reach: 5 },
    ...extra,
  ],
  shadowSpan: 3.6,
});

/** The scanner and a sealed jar of the level's material. */
function scan({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const id = String(level.goal.material);
  const it = MATERIALS[id];
  skyline(b);
  island(b);
  wall(b, '#eef6fa');
  workbench(b, 0, -0.35, 5.0, 1.3);
  const top = 0.8;

  // The sealed jar, with whatever behaves like the material inside.
  const jx = -1.65;
  const jz = -0.3;
  const jh = 1.0;
  b.disc(jx, top + 0.02, jz, 0.84, 0.04, 0.84, '#cfe7ee', { clear: 0.3 });
  b.disc(jx, top + jh / 2 + 0.02, jz, 0.8, jh, 0.8, '#eef8fc', {
    clear: 0.78,
    rough: 0.06,
  });
  b.disc(jx, top + jh + 0.07, jz, 0.7, 0.1, 0.7, STEEL, {
    metal: true,
  });
  b.disc(jx, top + jh + 0.03, jz, 0.74, 0.03, 0.74, SLATE, { metal: true });
  if (id === 'juice' || id === 'oil') {
    // A liquid settles into the bottom of the jar and takes its shape.
    b.disc(
      jx,
      top + 0.04 + 0.2,
      jz,
      0.76,
      0.4,
      0.76,
      id === 'oil' ? '#e8bd3a' : '#ef8b3b',
      {
        clear: 0.12,
        rough: 0.15,
      },
    );
  }
  if (id === 'air')
    // Gas particles are far apart and spread through the whole jar.
    spread(14, [jx, top + 0.04 + jh / 2, jz], [0.6, jh - 0.16, 0.6]).forEach(
      ([x, y, z], i) =>
        b.ball(x, y, z, 0.07, 0.07, 0.07, '#6d8ba0', { id: `air${i}` }),
    );
  if (id === 'grain') {
    // One grain, seen up close: a tiny rock that keeps its own shape.
    b.disc(jx, top + 0.24, jz + 0.05, 0.5, 0.36, 0.42, '#dcb673', {
      sides: 6,
      taper: 0.7,
      turn: [20, 8, 14],
      rough: 0.95,
    });
    b.disc(jx + 0.08, top + 0.44, jz + 0.06, 0.24, 0.1, 0.2, '#c9a061', {
      sides: 5,
      turn: [50, -12, 0],
      rough: 0.95,
    });
    // A magnifying glass lies on the bench beside the jar.
    b.ring(jx + 0.75, top + 0.03, jz + 0.35, 0.36, 0.04, 0.36, '#3a2a1e');
    b.disc(jx + 0.75, top + 0.03, jz + 0.35, 0.3, 0.01, 0.3, '#dff3f8', {
      clear: 0.6,
    });
    b.box(jx + 1.0, top + 0.03, jz + 0.5, 0.26, 0.04, 0.05, '#3a2a1e', {
      turn: [-30, 0],
    });
    sign(b, [jx, top + jh + 0.45, jz], [1.5, 0.28], 'Seen up close', {
      letters: 0.19,
    });
  }
  sign(b, [-1.5, 0.55, 0.36], [1.9, 0.28], it.name, { letters: 0.19 });

  // The scanner console: a beam on the jar and a screen of three settings.
  // The screen is wide enough for its rows to read on a phone.
  const sx = 0.75;
  const sw = 2.8;
  const eye = sx - sw / 2 - 0.06;
  b.box(sx, top + 0.78, -0.6, sw, 1.56, 0.32, '#0a2233', { rough: 0.4 });
  b.box(sx, top + 0.78, -0.43, sw - 0.14, 1.42, 0.02, NAVY, { rough: 0.3 });
  b.disc(sx, top + 1.64, -0.6, 0.05, 0.16, 0.05, SLATE, { metal: true });
  b.ball(sx, top + 1.74, -0.6, 0.1, 0.1, 0.1, tested ? OK : '#ff7a59', {
    glow: 0.6,
    motion: 'pulse',
  });
  b.disc(eye, top + 0.42, -0.45, 0.2, 0.14, 0.2, SLATE, {
    turn: [0, 0, 90],
    metal: true,
  });
  b.cone(
    (eye - 0.06 + jx + 0.3) / 2,
    top + 0.42,
    -0.4,
    0.7,
    eye - 0.06 - (jx + 0.3),
    0.7,
    '#7fe0ff',
    {
      turn: [0, 0, -90],
      glow: 0.35,
      clear: 0.82,
      castShadow: false,
    },
  );
  tag(b, [sx, top + 1.33, -0.4], [1.2, 0.28], 'Scanner', { letters: 0.19 });
  const rows = [
    [
      'Shape',
      { own: 'its own', container: 'the container’s', fills: 'fills it all' }[
        String(setup.shape)
      ] ?? '',
      setup.shape === it.shape,
    ],
    ['Flows', String(setup.flow), setup.flow === it.flow],
    ['Squashes', String(setup.squash), setup.squash === it.squash],
  ] as const;
  rows.forEach(([name, value, right], i) => {
    const y = top + 0.95 - i * 0.34;
    sign(b, [sx - 0.17, y, -0.38], [2.3, 0.28], `${name}: ${value}`, {
      board: '#0e4a70',
      frame: '#0a2233',
      ink: '#ffffff',
      letters: 0.19,
    });
    b.ball(
      sx + 1.2,
      y,
      -0.36,
      0.16,
      0.16,
      0.1,
      tested ? (right ? OK : AMBER) : '#3b5568',
      {
        id: `light${i}`,
        glow: tested ? 0.55 : 0,
      },
    );
  });

  b.solids.push(...place(gale(), [2.5, 0.75, 0.25], 0.95, -15));
  return {
    solids: b.solids,
    focus: [0.05, 1.2, -0.1],
    distance: 5.4,
    ...indoorLight(),
  };
}

/** A sealed syringe on the bench, with a springy chair waiting for it. */
function syringe({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const air = setup.contents === 'air';
  const stop = tested ? plungerStop(setup) : 20;
  const chosen = Number(setup.plunger);
  skyline(b);
  island(b);
  wall(b, '#eef6fa');
  workbench(b, -0.3, -0.35, 5.0, 1.3);
  const top = 0.8;
  // 0.105 m of barrel for each millilitre, measured from the sealed nozzle.
  const k = 0.105;
  const x0 = -2.15;
  const y = top + 0.45;
  const z = -0.3;
  const along = (ml: number) => x0 + ml * k;
  const barrel = 0.54;

  // Cradles, nozzle and its sealed cap.
  for (const x of [along(3), along(17)]) {
    b.box(x, top + 0.1, z, 0.12, 0.2, 0.36, '#6b3f17');
    b.box(x, top + 0.18, z, 0.16, 0.06, 0.5, '#8a5a2f');
  }
  b.disc(x0 - 0.16, y, z, 0.14, 0.3, 0.14, '#dff3f8', {
    turn: [0, 0, 90],
    clear: 0.5,
  });
  b.box(x0 - 0.36, y, z, 0.12, 0.2, 0.2, '#c23b32', { rough: 0.5 });
  // The barrel, with a flange at the open end.
  b.disc(
    along(10.6),
    y,
    z,
    barrel,
    along(21.2) - x0 + 0.04,
    barrel,
    '#f4fbff',
    {
      turn: [0, 0, 90],
      clear: 0.8,
      rough: 0.06,
    },
  );
  b.box(along(21.3), y, z, 0.05, 0.8, 0.3, '#cfe2ec', { rough: 0.3 });

  // What is sealed inside fills the barrel up to the plunger.
  const fill = stop * k;
  const mid = x0 + fill / 2;
  if (setup.contents === 'water')
    b.disc(mid, y, z, barrel - 0.04, fill, barrel - 0.04, WATER, {
      id: 'contents',
      turn: [0, 0, 90],
      clear: 0.15,
      rough: 0.15,
    });
  else if (setup.contents === 'wood')
    b.disc(mid, y, z, barrel - 0.04, fill, barrel - 0.04, '#c08a4c', {
      id: 'contents',
      turn: [0, 0, 90],
      rough: 0.95,
    });
  else {
    b.disc(mid, y, z, barrel - 0.05, fill, barrel - 0.05, '#eef6fb', {
      id: 'contents',
      turn: [0, 0, 90],
      clear: 0.75,
    });
    // The same ten particles, pushed closer together as the space shrinks.
    spread(10, [mid, y, z], [fill - 0.12, barrel - 0.2, barrel - 0.2]).forEach(
      ([px, py, pz], i) =>
        b.ball(px, py, pz, 0.06, 0.06, 0.06, '#6d8ba0', { id: `air${i}` }),
    );
  }
  // The plunger: rubber head, rod and thumb pad.
  const head = x0 + fill + 0.04;
  b.disc(head, y, z, barrel - 0.03, 0.08, barrel - 0.03, '#33475a', {
    id: 'plunger-head',
    turn: [0, 0, 90],
    rough: 0.5,
  });
  b.box(head + 0.04 + 0.95, y, z, 1.9, 0.09, 0.09, STEEL, {
    id: 'plunger-rod',
    metal: true,
  });
  b.disc(head + 1.95, y, z, 0.5, 0.05, 0.5, '#33475a', {
    id: 'plunger-pad',
    turn: [0, 0, 90],
  });

  // Scale marks every 5 ml on the barrel, numbered underneath.
  for (const ml of [5, 10, 15, 20]) {
    b.box(along(ml), y - 0.12, z + barrel / 2 + 0.005, 0.02, 0.24, 0.01, INK);
    sign(b, [along(ml), top + 0.1, 0.38], [0.4, 0.3], String(ml), {
      letters: 0.21,
    });
  }
  sign(b, [along(12.5), top - 0.34, 0.38], [1.4, 0.3], 'millilitres', {
    letters: 0.21,
  });
  // Where the learner will push the plunger to.
  b.ring(along(chosen), y, z, barrel + 0.12, 0.05, barrel + 0.12, AMBER, {
    id: 'target-ring',
    turn: [0, 0, 90],
    glow: 0.3,
    clear: 0.2,
  });
  sign(b, [along(chosen), y + 0.52, z], [1.6, 0.3], `Push to ${chosen} ml`, {
    board: '#fff3d6',
    letters: 0.21,
  });
  sign(
    b,
    [0.2, 2.24, -1.38],
    [3.4, 0.34],
    tested && !air
      ? 'The plunger will not move!'
      : `Target: ${level.goal.target} ml`,
    { letters: 0.24, board: tested && !air ? '#ffe2d9' : '#fff8ec' },
  );

  // Gale's chair, waiting for its springy cushion.
  const cx = 2.65;
  b.box(cx, 0.42, 0.2, 0.8, 0.12, 0.7, '#3a78a8');
  b.box(cx, 0.85, -0.12, 0.8, 0.8, 0.12, '#3a78a8');
  b.ball(
    cx,
    0.54,
    0.22,
    0.7,
    0.16,
    0.6,
    outcome === 'solved' ? '#ffd45c' : '#d7e2ea',
    {
      id: 'cushion',
    },
  );
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box(cx + sx * 0.34, 0.18, 0.2 + sz * 0.28, 0.07, 0.36, 0.07, '#6b3f17');
  b.solids.push(...place(gale(), [2.5, 1.05, 0.75], 0.8, -15));
  return {
    solids: b.solids,
    focus: [0.1, 1.05, 0],
    distance: 6.0,
    ...indoorLight(),
  };
}

/** A windsock whose sock droops in still air and streams out in wind. */
function windsock(b: Bench, x: number, z: number, wind: string) {
  const pole = 2.0;
  b.disc(x, pole / 2, z, 0.06, pole, 0.06, SLATE, { metal: true });
  b.ball(x, pole + 0.04, z, 0.09, 0.09, 0.09, BRASS, { metal: true });
  const droop = { still: 178, breeze: 135, strong: 96 }[wind] ?? 178;
  const a = (droop * Math.PI) / 180;
  const yaw = 40;
  const t = (yaw * Math.PI) / 180;
  const flat: V2 = [Math.sin(a), Math.cos(a)];
  const dir = [flat[0] * Math.cos(t), flat[1], -flat[0] * Math.sin(t)] as const;
  const mouth = [x + 0.06, pole - 0.06, z] as const;
  const length = 0.85;
  const turn = [yaw, 0, -droop] as const;
  b.cone(
    mouth[0] + (dir[0] * length) / 2,
    mouth[1] + (dir[1] * length) / 2,
    mouth[2] + (dir[2] * length) / 2,
    0.32,
    length,
    0.32,
    '#ef6a3a',
    { id: 'sock', turn, motion: wind === 'still' ? undefined : 'sway' },
  );
  b.ring(mouth[0], mouth[1], mouth[2], 0.34, 0.05, 0.34, '#ffffff', {
    id: 'sock-ring',
    turn,
  });
}

/** The soggy towel on a washing line in the open air of the cloud. */
function dry({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const hours = dryingTime(setup);
  const limit = Number(level.goal.limit);
  const done = outcome === 'solved';
  const open = setup.spread === 'open';
  const warmth = String(setup.warmth);
  const wind = String(setup.wind);
  const sky =
    warmth === 'cold' ? '#d3dee8' : warmth === 'mild' ? '#dcedf7' : '#fdeec5';
  skyline(b, warmth !== 'cold');
  island(b);

  // Warmth: a big sun, a small sun, or a grey cloud over it.
  if (warmth === 'cold') {
    puff(b, -2.3, 3.0, -1.0, 0.9, '#c4cfda');
  } else {
    const s = warmth === 'hot' ? 0.9 : 0.55;
    b.ball(-2.4, 3.0, -1.2, s, s, s, '#ffc933', {
      id: 'sun',
      glow: 0.7,
      motion: 'pulse',
    });
  }

  // The washing line between two posts.
  const left = -1.6;
  const right = 1.9;
  const line = 2.0;
  for (const x of [left, right]) {
    b.disc(x, line / 2, -0.2, 0.1, line + 0.1, 0.1, '#7b5b36');
    b.box(x, line + 0.04, -0.2, 0.3, 0.06, 0.08, '#7b5b36');
  }
  b.box((left + right) / 2, line, -0.2, right - left, 0.018, 0.018, '#f3efe6');

  // The towel hangs from the line and swings back in the wind.
  const w = open ? 1.7 : 0.8;
  const h = open ? 1.1 : 0.5;
  const lift = { still: 0, breeze: 14, strong: 34 }[wind] ?? 0;
  const angle = (lift * Math.PI) / 180;
  const tx = -1.15 + w / 2;
  const ty = line - (h / 2) * Math.cos(angle);
  const tz = -0.2 - (h / 2) * Math.sin(angle);
  b.box(tx, ty, tz, w, h, open ? 0.025 : 0.08, done ? '#ffb7a1' : '#d9705a', {
    id: 'towel',
    turn: [0, lift, 0],
    rough: 0.98,
    print: open
      ? { grid: [1, 8], ink: done ? '#f5a08a' : '#c4604b' }
      : undefined,
    motion: wind === 'still' ? undefined : 'sway',
  });
  if (!open)
    // Fold lines across the folded towel.
    for (const f of [-1, 1])
      b.box(
        tx,
        ty + f * (h / 6) * Math.cos(angle),
        tz + 0.045 * Math.cos(angle) + f * (h / 6) * Math.sin(angle),
        w + 0.01,
        0.02,
        0.01,
        '#8f3b2a',
        {
          id: `fold${f}`,
          turn: [0, lift, 0],
        },
      );
  for (const f of [0.15, 0.85])
    b.box(-1.15 + w * f, line - 0.02, -0.18, 0.05, 0.14, 0.06, '#f2a900', {
      id: `peg${f}`,
    });
  // Drips under a wet towel, gathering in a puddle on the deck.
  const bottom = line - h * Math.cos(angle);
  const bz = -0.2 - h * Math.sin(angle);
  if (!done) {
    const n = open ? 7 : 4;
    for (let i = 0; i < n; i++)
      b.ball(
        -1.15 + ((i + 0.5) * w) / n,
        bottom - 0.14 - (i % 2) * 0.16,
        bz,
        0.075,
        0.12,
        0.075,
        WATER,
        {
          id: `drip${i}`,
          clear: 0.1,
          rough: 0.1,
        },
      );
    b.disc(tx, 0.005, bz, w * 0.8, 0.01, 0.5, WATER, {
      id: 'puddle',
      clear: 0.3,
      rough: 0.05,
    });
  }

  // Wind: streaks of moving air and the windsock.
  const streaks = wind === 'strong' ? 6 : wind === 'breeze' ? 2 : 0;
  for (let i = 0; i < streaks; i++)
    b.pill(
      -1.3 + (i % 2) * 0.45,
      0.9 + i * 0.2,
      0.95 - (i % 3) * 0.15,
      0.06,
      0.8,
      0.06,
      '#6d8ba0',
      {
        id: `streak${i}`,
        turn: [-40, 0, 90],
        clear: 0.15,
        castShadow: false,
      },
    );
  windsock(b, 2.65, 0.3, wind);
  // A wicker laundry basket waiting for the dry towel.
  b.disc(1.15, 0.16, 0.45, 0.62, 0.32, 0.46, BASKET, {
    taper: 1.15,
    rough: 0.95,
  });
  b.ring(1.15, 0.33, 0.45, 0.7, 0.05, 0.53, '#7e5630');
  b.box(1.1, 0.33, 0.45, 0.42, 0.06, 0.3, '#f3efe6', { rough: 0.98 });

  // The weather settings, and the goal or the drying time.
  const names = {
    warmth: { cold: 'Cold', mild: 'Mild', hot: 'Hot' }[warmth],
    wind: { still: 'Still air', breeze: 'Light breeze', strong: 'Strong wind' }[
      wind
    ],
    spread: open ? 'Opened out' : 'Folded up',
  };
  sign(
    b,
    [-2.3, 0.7, 1.0],
    [1.5, 0.86],
    `${names.warmth}\n${names.wind}\n${names.spread}`,
    {
      letters: 0.21,
      turn: [20, 0],
    },
  );
  b.box(-2.3, 0.13, 0.96, 0.08, 0.26, 0.08, '#7b5b36');
  sign(
    b,
    [0.2, 2.6, -0.2],
    [2.4, 0.32],
    tested
      ? `This takes ${hours} ${hours === 1 ? 'hour' : 'hours'}`
      : `Dry it in ${limit} ${limit === 1 ? 'hour' : 'hours'}`,
    { letters: 0.21, board: done ? '#dff5e6' : '#fff8ec' },
  );
  // Once tested, an hour track: one tile for each hour, the goal in green.
  if (tested) {
    const x0 = -1.35;
    const tile = 0.2;
    // Far enough back that even the longest track stays in view on a phone.
    const tz = 1.0;
    b.box(
      x0 + (limit * tile) / 2,
      0.012,
      tz,
      limit * tile,
      0.024,
      0.3,
      '#5fd08a',
    );
    for (let i = 0; i < hours; i++)
      b.box(
        x0 + (i + 0.5) * tile,
        0.07,
        tz,
        tile - 0.03,
        0.12,
        0.3,
        i < limit ? WATER : '#d9705a',
        {
          id: `hour${i}`,
        },
      );
    // The key stands just behind the start of the track, clear of every tile.
    sign(b, [x0 + 0.85, 0.4, tz - 0.27], [1.16, 0.3], '1 = 1 hour', {
      letters: 0.21,
    });
  }

  b.solids.push(...place(gale(), [-2.65, 1.15, -0.6], 0.95, 15));
  return {
    solids: b.solids,
    focus: [0, 1.2, 0.1],
    distance: 6.0,
    sky,
    horizon: warmth === 'hot' ? '#fff6e0' : '#f2f6fa',
    lighting: 'day',
    shadowSpan: 4,
  };
}

/** Droplets on demand: chosen air beside a glass of chosen temperature. */
function mirror({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const drops = outcome === 'solved';
  const damp = setup.air === 'damp';
  const temp = Number(setup.glass);
  const cold = Number(level.goal.cold);
  skyline(b);
  island(b);
  wall(b, '#eee8f3');

  // The air: water vapour particles, or none in dry air.
  if (damp)
    spread(14, [-1.1, 1.35, 0.1], [1.5, 1.3, 0.9]).forEach(([x, y, z], i) =>
      b.ball(x, y, z, 0.07, 0.07, 0.07, '#8fb6cc', { id: `vapour${i}` }),
    );
  sign(
    b,
    [-1.1, damp ? 2.32 : 2.3, -0.3],
    damp ? [2.0, 0.58] : [1.4, 0.3],
    damp ? 'Water vapour\n(too small to see)' : 'Dry air',
    { letters: 0.21 },
  );
  // An air pump that blows the chosen air at the glass.
  b.box(-1.1, 0.25, -0.3, 1.0, 0.5, 0.6, '#7a5ea8', { rough: 0.5 });
  b.disc(-1.1, 0.25, 0.02, 0.36, 0.04, 0.36, '#3a2a55', { turn: [0, 90] });
  for (const turn of [45, -45])
    b.box(-1.1, 0.25, 0.05, 0.3, 0.04, 0.02, '#c9b8e8', { turn: [0, 0, turn] });

  // The glass pane in a steel frame, cold blue or warm peach.
  const gx = 0.75;
  const gy = 1.15;
  const gw = 1.3;
  const gh = 1.7;
  b.box(gx, gy, 0, gw, gh, 0.05, temp <= cold ? '#cfe8f7' : '#fbe6d2', {
    id: 'glass',
    clear: 0.45,
    rough: 0.05,
  });
  for (const side of [-1, 1]) {
    b.box(gx + side * (gw / 2 + 0.04), gy, 0, 0.08, gh + 0.16, 0.1, SLATE, {
      metal: true,
    });
    b.box(gx, gy + side * (gh / 2 + 0.04), 0, gw + 0.16, 0.08, 0.1, SLATE, {
      metal: true,
    });
  }
  b.box(gx, 0.12, 0, 1.0, 0.24, 0.5, SLATE, { metal: true });
  sign(b, [gx, 0.2, 0.3], [0.76, 0.3], 'Glass', { letters: 0.21 });
  if (drops)
    spread(24, [gx, gy, 0.045], [gw - 0.14, gh - 0.16, 0]).forEach(
      ([x, y, z], i) => {
        const s = 0.045 + (i % 3) * 0.015;
        b.ball(x, y, z, s, s * 1.2, s * 0.6, WATER, {
          id: `drop${i}`,
          clear: 0.1,
          rough: 0.08,
        });
      },
    );

  // The thermometer: the red column shows the glass temperature, 0 to 50 °C.
  const tx = 2.2;
  const base = 0.5;
  const scale = 1.6 / 50;
  b.box(tx, 1.3, -0.12, 0.5, 2.0, 0.05, '#ffffff', { rough: 0.6 });
  b.disc(tx, base + 0.85, 0, 0.12, 1.75, 0.12, '#f4fbff', { clear: 0.5 });
  b.disc(
    tx,
    base + (temp * scale) / 2,
    0.0,
    0.065,
    temp * scale,
    0.065,
    '#c23b32',
    {
      id: 'mercury',
      glow: 0.15,
    },
  );
  b.ball(tx, base - 0.05, 0, 0.24, 0.24, 0.24, '#c23b32', { glow: 0.15 });
  for (const t of [10, 20, 30, 40, 50])
    b.box(tx - 0.12, base + t * scale, -0.08, 0.1, 0.012, 0.02, INK);
  b.box(tx + 0.1, base + cold * scale, 0.0, 0.3, 0.025, 0.16, '#3a78a8');
  sign(b, [tx + 0.58, base + cold * scale, 0.0], [0.64, 0.3], `${cold} °C`, {
    board: '#dff0fb',
    letters: 0.21,
  });
  sign(b, [tx, 0.24, 0.32], [0.72, 0.3], `${temp} °C`, {
    letters: 0.21,
  });

  b.solids.push(...place(gale(), [-2.55, 0.55, 0.75], 0.9, 15));
  return {
    solids: b.solids,
    focus: [0, 1.2, 0],
    distance: 5.9,
    ...indoorLight(),
    sky: '#d9d0ec',
    horizon: '#f6eef6',
  };
}

/** The kettle by a cold window: clear gap, white mist and drops. */
function kettle({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const solved = outcome === 'solved';
  skyline(b);
  island(b);
  wall(b, '#eef6fa');
  workbench(b, -0.9, -0.45, 3.4, 1.1);
  const top = 0.8;
  const kx = -1.45;
  const kz = -0.45;
  // How much bigger than life-size the kettle is drawn, so it reads clearly.
  const S = 1.35;
  // The hob ring with flickering flames.
  b.disc(kx, top + 0.03, kz, 0.62 * S, 0.06, 0.62 * S, '#33475a', {
    metal: true,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.cone(
      kx + Math.cos(a) * 0.24 * S,
      top + 0.13,
      kz + Math.sin(a) * 0.24 * S,
      0.08,
      0.15,
      0.08,
      '#4f8fff',
      { glow: 0.7, motion: 'flicker', castShadow: false },
    );
  }
  // The kettle: body, lid, knob, handle and spout.
  const ky = top + 0.08;
  b.disc(kx, ky + 0.26 * S, kz, 0.72 * S, 0.52 * S, 0.72 * S, STEEL, {
    metal: true,
    taper: 0.72,
  });
  b.disc(kx, ky + 0.55 * S, kz, 0.4 * S, 0.06 * S, 0.4 * S, '#a9bac6', {
    metal: true,
  });
  b.ball(kx, ky + 0.62 * S, kz, 0.1 * S, 0.08 * S, 0.1 * S, INK);
  b.ring(kx, ky + 0.68 * S, kz, 0.5 * S, 0.06 * S, 0.5 * S, INK, {
    turn: [0, 90],
  });
  const spout = 40;
  const sa = (spout * Math.PI) / 180;
  const sLen = 0.45 * S;
  const sx0 = kx + 0.28 * S;
  const sy0 = ky + 0.2 * S;
  b.disc(
    sx0 + (Math.cos(sa) * sLen) / 2,
    sy0 + (Math.sin(sa) * sLen) / 2,
    kz,
    0.14 * S,
    sLen,
    0.14 * S,
    STEEL,
    { metal: true, taper: 0.5, turn: [0, 0, spout - 90] },
  );
  const tip: V2 = [sx0 + Math.cos(sa) * sLen, sy0 + Math.sin(sa) * sLen];
  // 1: the clear gap at the spout, marked with a dashed outline only.
  const dir: V2 = [Math.cos(sa), Math.sin(sa)];
  for (let i = 0; i < 3; i++)
    for (const side of [-1, 1]) {
      const d0 = 0.06 + i * 0.14;
      b.rod(
        tip[0] + dir[0] * d0 + side * 0.07,
        tip[1] + dir[1] * d0 - side * 0.07,
        tip[0] + dir[0] * (d0 + 0.07) + side * 0.07,
        tip[1] + dir[1] * (d0 + 0.07) - side * 0.07,
        kz,
        0.02,
        '#7b8c99',
      );
    }
  const gap: V2 = [tip[0] + dir[0] * 0.22, tip[1] + dir[1] * 0.22];
  // 2: the white mist, further from the spout, where the vapour has cooled.
  const mist: V2 = [
    tip[0] + dir[0] * 0.95 + 0.1,
    tip[1] + dir[1] * 0.95 + 0.05,
  ];
  spread(9, [mist[0], mist[1], kz], [0.9, 0.5, 0.4]).forEach(([x, y, z], i) => {
    const s = 0.26 + (i % 3) * 0.08;
    b.ball(x, y, z, s * 1.2, s, s, '#ffffff', {
      clear: 0.15,
      rough: 1,
      castShadow: false,
    });
  });

  // 3: the cold window, with drops of water on the glass.
  const wx = 1.35;
  const wy = 1.45;
  const wz = -1.42;
  b.box(wx, wy, wz, 1.5, 1.6, 0.04, '#bfdcec', { glow: 0.15, rough: 0.1 });
  for (const side of [-1, 1]) {
    b.box(wx + side * 0.79, wy, wz + 0.03, 0.1, 1.7, 0.08, '#7b5b36');
    b.box(wx, wy + side * 0.82, wz + 0.03, 1.68, 0.1, 0.08, '#7b5b36');
  }
  b.box(wx, wy, wz + 0.03, 0.05, 1.6, 0.06, '#7b5b36');
  b.box(wx, wy - 0.9, wz + 0.12, 1.8, 0.06, 0.24, '#7b5b36');
  b.ball(wx - 0.3, wy - 0.55, wz - 0.05, 0.6, 0.25, 0.04, '#ffffff', {
    castShadow: false,
  });
  spread(18, [wx, wy, wz + 0.03], [1.36, 1.44, 0]).forEach(([x, y, z], i) =>
    b.ball(
      x,
      y,
      z,
      0.05 + (i % 3) * 0.012,
      0.06 + (i % 3) * 0.014,
      0.03,
      WATER,
      {
        clear: 0.1,
        rough: 0.08,
      },
    ),
  );

  // Number tags with the learner's labels for each place.
  const names: Record<string, string> = {
    vapour: 'Water vapour',
    drops: 'Tiny drops',
    ice: 'Ice',
  };
  tag(
    b,
    [gap[0] + 0.6, top + 0.32, kz + 0.45],
    [1.7, 0.3],
    `1 ${names[String(setup.gap)]}`,
    {
      solved,
      letters: 0.2,
    },
  );
  tag(
    b,
    [mist[0] - 0.2, mist[1] + 0.5, kz + 0.2],
    [1.7, 0.3],
    `2 ${names[String(setup.mist)]}`,
    {
      solved,
      letters: 0.2,
    },
  );
  tag(
    b,
    [wx + 0.5, wy + 1.05, wz + 0.15],
    [1.7, 0.3],
    `3 ${names[String(setup.window)]}`,
    {
      solved,
      letters: 0.2,
    },
  );
  sign(
    b,
    [-1.1, 0.42, 0.15],
    [3.0, 0.56],
    solved
      ? '1 water vapour, 2 tiny drops,\n3 drops of water'
      : '1 clear gap, 2 white mist,\n3 cold window',
    { letters: 0.2 },
  );

  b.solids.push(...place(gale(), [2.45, 0.75, 0.3], 0.9, -15));
  return {
    solids: b.solids,
    focus: [0, 1.25, -0.2],
    distance: 5.6,
    ...indoorLight([
      {
        at: [kx, top + 0.3, kz + 0.3],
        color: '#7fb0ff',
        power: 0.8,
        reach: 1.6,
      },
    ]),
  };
}

/** The rain machine: hills, sea, a cloud and the learner's three stages. */
function loop({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const solved = outcome === 'solved';
  const hills = level.goal.from === 'hills';
  skyline(b);
  island(b);
  // The landscape on a plinth.
  b.box(0, 0.12, -0.2, 5.8, 0.24, 2.4, '#8a6a4a', { rough: 0.95 });
  b.box(-1.3, 0.26, -0.2, 3.2, 0.04, 2.4, '#9cc07a');
  b.cone(-1.9, 1.12, -0.5, 2.2, 1.7, 1.6, '#8fae6c', { rough: 0.9 });
  b.cone(-1.9, 1.7, -0.5, 0.9, 0.55, 0.66, '#c3d6a4', { rough: 0.9 });
  b.cone(-0.9, 0.7, -0.9, 1.4, 0.9, 1.0, '#a3bf80', { rough: 0.9 });
  // The sea, with gentle ripples.
  b.box(1.45, 0.2, -0.2, 2.9, 0.14, 2.4, '#2f6f8f');
  b.box(1.45, 0.3, -0.2, 2.9, 0.1, 2.4, WATER, { clear: 0.2, rough: 0.1 });
  [
    [0.7, 0.4],
    [1.8, -0.5],
    [2.4, 0.6],
  ].forEach(([x, z]) =>
    b.ring(x, 0.36, z, 0.5, 0.02, 0.3, '#d8f1fb', {
      motion: 'pulse',
      castShadow: false,
    }),
  );
  // A river from the hill down to the sea.
  const river: V2[] = [
    [-1.75, 0.45],
    [-1.4, 0.75],
    [-0.9, 0.55],
    [-0.4, 0.85],
    [0.0, 0.7],
  ];
  river.slice(1).forEach(([x, z], i) => {
    const [px, pz] = river[i];
    b.box(
      (x + px) / 2,
      0.29,
      (z + pz) / 2,
      Math.hypot(x - px, z - pz) + 0.1,
      0.03,
      0.16,
      WATER,
      {
        turn: [(-Math.atan2(z - pz, x - px) * 180) / Math.PI, 0],
      },
    );
  });
  // The Sun and the cloud.
  b.ball(2.5, 3.0, -0.8, 0.6, 0.6, 0.6, '#ffc933', {
    glow: 0.7,
    motion: 'pulse',
  });
  puff(b, 0.2, 2.5, -0.3, 1.45);

  if (hills) {
    // A rain cloud over the hills, with rain falling straight down.
    puff(b, -1.95, 2.75, -0.4, 1.05, '#c9d3de');
    for (let i = 0; i < 7; i++)
      b.box(
        -2.55 + i * 0.2,
        2.25 - (i % 2) * 0.2,
        -0.2 + (i % 3) * 0.12,
        0.035,
        0.45,
        0.035,
        WATER,
        {
          castShadow: false,
        },
      );
  } else {
    // Arrows show the way one drop goes: up from the sea, to the cloud, to the hill.
    arrow(b, [1.7, 0.45], [1.7, 1.3], 0.4, '#b54708');
    arrow(b, [1.65, 1.95], [1.2, 2.35], -0.2, '#b54708');
    arrow(b, [-0.8, 2.5], [-1.45, 2.2], -0.2, '#b54708');
  }

  const names: Record<string, string> = {
    evaporate: 'evaporates',
    condense: 'condenses',
    rain: 'rain falls',
    flow: 'flows to sea',
  };
  const spots: readonly (readonly [number, number, number])[] = hills
    ? [
        [-1.2, 1.05, 0.9],
        [1.7, 1.15, 0.7],
        [0.0, 1.85, 0.45],
      ]
    : [
        [1.85, 1.6, 0.7],
        [0.0, 1.85, 0.45],
        [-1.95, 2.25, 0.4],
      ];
  [setup.one, setup.two, setup.three].forEach((step, i) =>
    tag(b, spots[i], [1.7, 0.3], `${i + 1}. ${names[String(step)]}`, {
      solved,
      letters: 0.21,
    }),
  );
  sign(
    b,
    [0.3, 0.28, 1.04],
    [3.0, 0.3],
    hills ? 'Rain is falling on the hills' : 'The Sun warms the sea',
    { letters: 0.21 },
  );
  b.solids.push(...place(gale(), [-2.75, 0.45, 1.05], 0.85, 15));
  return {
    solids: b.solids,
    focus: [0, 1.3, 0],
    distance: 6.0,
    sky: '#a9dcf5',
    horizon: '#eef7fb',
    lighting: 'day',
    shadowSpan: 4,
  };
}

export function model(props: ModelProps): Model3D {
  switch (props.level.mode) {
    case 'scan':
      return scan(props);
    case 'syringe':
      return syringe(props);
    case 'mirror':
      return mirror(props);
    case 'kettle':
      return kettle(props);
    case 'loop':
      return loop(props);
    default:
      return dry(props);
  }
}
