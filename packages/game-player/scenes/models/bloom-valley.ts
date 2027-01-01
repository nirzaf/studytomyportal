import type { Setup } from '@studytomy/game-engine/types';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { fir, flower, posts, sign, tree } from '../set-3d';
import { wasTested, type ModelProps } from '../../scene-kit';

/*
 * Bloom Valley in 3D: a wide green valley with a meadow, a river and a windy
 * hilltop, where Tilda the bumblebee helps the ranger follow a flowering
 * plant from pollen to seed to sprout. Her straw hive stands in the meadow.
 * The cut flower keeps the flat picture's layout (sepals, petals, stamens and
 * a carpel with stigma, style and an ovary of ovules, in true order from base
 * to tip), and every badge, setting and outcome the learner sees there is
 * shown here too.
 */

type Bench = ReturnType<typeof bench>;
type XY = readonly [number, number];
type Finish = Parameters<Bench['pill']>[7];

const SKY = '#a9d8f2';
const HORIZON = '#eef8ef';
const INK = '#172b3a';
const NAVY = '#01304c';
const SOIL = '#7a5a3a';
const GRASS = '#a2d483';
const GRASS_DARK = '#7dbb62';
const HILLTOP_GRASS = '#b9d98a';
const STEM = '#4b9a4f';
const LEAF = '#5fae58';
const PETAL = '#f2a3b8';
const PETAL_BACK = '#e48aa2';
const SEPAL = '#6fae55';
const FILAMENT = '#e8d9a0';
const ANTHER = '#f2b01e';
const POLLEN = '#ffd84d';
const CARPEL = '#a9cf7f';
const STIGMA = '#d6e89a';
const TUBE = '#b54708';
const WIND = '#6d8ba0';
const WATER = '#4aa3d6';
const STRAW = '#e2b65c';
const ROCK = '#9a978c';

/** Letters at least this tall read 10 px high on a phone at the start view. */
const WORDS = 0.3;

/** A rounded stalk between two points in the x–y plane. */
function stalk(
  b: Bench,
  [x1, y1]: XY,
  [x2, y2]: XY,
  z: number,
  width: number,
  color: string,
  finish: Finish = {},
) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  b.pill((x1 + x2) / 2, (y1 + y2) / 2, z, width, length + width, width, color, {
    turn: [0, 0, angle - 90],
    ...finish,
  });
}

/* ---------- Tilda ---------- */

/** Tilda: a round, fuzzy bumblebee dusted with pollen, in a ranger’s green scarf. Faces +x. */
function tilda(): Solid[] {
  const b = bench();
  const DARK = '#2b2118';
  b.ball(-0.05, 0, 0, 0.66, 0.54, 0.54, ANTHER, { id: 't-body', rough: 0.95 });
  b.ring(-0.2, 0, 0, 0.5, 0.08, 0.5, DARK, { id: 't-band1', turn: [0, 0, 90] });
  b.ring(0.02, 0, 0, 0.56, 0.08, 0.56, DARK, {
    id: 't-band2',
    turn: [0, 0, 90],
  });
  b.ball(-0.36, 0, 0, 0.17, 0.17, 0.17, DARK, { id: 't-tail' });
  b.ball(0.3, 0.05, 0, 0.34, 0.32, 0.34, DARK, { id: 't-head', rough: 0.85 });
  b.ring(0.16, 0, 0, 0.42, 0.08, 0.42, '#3f8a4d', {
    id: 't-scarf',
    turn: [0, 0, 90],
  });
  b.ball(0.22, -0.16, 0.12, 0.1, 0.12, 0.08, '#3f8a4d', { id: 't-knot' });
  for (const side of [-1, 1]) {
    b.ball(0.42, 0.11, side * 0.085, 0.12, 0.13, 0.1, '#ffffff', {
      id: `t-eye${side}`,
      rough: 0.2,
    });
    b.ball(0.475, 0.11, side * 0.09, 0.05, 0.065, 0.05, INK, {
      id: `t-pupil${side}`,
      rough: 0.1,
    });
    b.ball(0.44, 0, side * 0.13, 0.06, 0.05, 0.04, '#f7a8a0', {
      id: `t-cheek${side}`,
    });
    b.pill(0.36, 0.28, side * 0.06, 0.025, 0.22, 0.025, DARK, {
      id: `t-feeler${side}`,
      turn: [0, 0, -25],
    });
    b.ball(0.41, 0.39, side * 0.06, 0.065, 0.065, 0.065, DARK, {
      id: `t-tip${side}`,
    });
    b.ball(-0.04, 0.31, side * 0.2, 0.36, 0.04, 0.48, '#e6f4fb', {
      id: `t-wing${side}`,
      clear: 0.35,
      rough: 0.1,
      motion: 'sway',
      turn: [0, -side * 20, 0],
    });
    b.pill(0.12, -0.26, side * 0.11, 0.04, 0.14, 0.04, DARK, {
      id: `t-leg${side}`,
    });
    b.pill(-0.12, -0.26, side * 0.12, 0.04, 0.14, 0.04, DARK, {
      id: `t-hind${side}`,
    });
    // Pollen baskets on the back legs.
    b.ball(-0.12, -0.32, side * 0.13, 0.11, 0.1, 0.1, POLLEN, {
      id: `t-basket${side}`,
    });
  }
  (
    [
      [-0.1, 0.22, 0.14],
      [0.06, 0.24, -0.1],
      [-0.22, 0.12, 0.2],
      [0.1, -0.06, 0.25],
      [-0.06, -0.16, 0.21],
      [-0.26, 0.06, -0.21],
    ] as const
  ).forEach(([x, y, z], i) =>
    b.ball(x, y, z, 0.06, 0.06, 0.06, POLLEN, { id: `t-dust${i}` }),
  );
  return b.solids;
}

/** Tilda hovering at a place, facing the way given (degrees about the vertical). */
function tildaAt(b: Bench, at: Solid['at'], yaw = -130, scale = 1) {
  b.solids.push(...place(tilda(), at, scale, yaw));
}

/* ---------- The valley ---------- */

/** A soft cloud of three puffs that bobs a little in the sky. */
function cloud(b: Bench, x: number, y: number, z: number, s = 1) {
  const puff = { castShadow: false, motion: 'bob', rough: 1 } as const;
  b.ball(x, y, z, 1.2 * s, 0.5 * s, 0.6 * s, '#ffffff', puff);
  b.ball(
    x + 0.42 * s,
    y + 0.2 * s,
    z,
    0.8 * s,
    0.62 * s,
    0.56 * s,
    '#ffffff',
    puff,
  );
  b.ball(
    x - 0.4 * s,
    y + 0.12 * s,
    z,
    0.6 * s,
    0.44 * s,
    0.5 * s,
    '#f4f8fb',
    puff,
  );
}

/** Tilda’s home: a woven straw skep on a tree stump, with a little door. */
function skep(b: Bench, x: number, z: number, s = 1) {
  b.disc(x, 0.18 * s, z, 0.62 * s, 0.36 * s, 0.62 * s, '#8a5a2f', {
    taper: 0.9,
    rough: 0.95,
  });
  b.disc(x, 0.365 * s, z, 0.58 * s, 0.02 * s, 0.58 * s, '#d9b98a');
  b.ball(x, 0.66 * s, z, 0.62 * s, 0.72 * s, 0.62 * s, STRAW, { rough: 0.95 });
  [0.68, 0.64, 0.56, 0.42].forEach((w, i) =>
    b.ring(x, (0.44 + i * 0.13) * s, z, w * s, 0.09 * s, w * s, '#c99a45', {
      rough: 1,
    }),
  );
  b.ball(x, 0.47 * s, z + 0.27 * s, 0.16 * s, 0.13 * s, 0.1 * s, '#3b2a18');
}

/** A rock outcrop. */
function rock(b: Bench, x: number, z: number, s = 1) {
  b.ball(x, 0.12 * s, z, 0.7 * s, 0.42 * s, 0.55 * s, ROCK, { rough: 0.95 });
  b.ball(
    x + 0.3 * s,
    0.08 * s,
    z + 0.12 * s,
    0.38 * s,
    0.26 * s,
    0.34 * s,
    '#b0ada2',
    {
      rough: 0.95,
    },
  );
}

/** Wind-bent grass tufts. */
function tufts(b: Bench, at: readonly XY[], bend = 0) {
  at.forEach(([x, z], i) =>
    b.cone(x, 0.15, z, 0.14, 0.32, 0.14, i % 2 ? GRASS_DARK : '#6aa84f', {
      turn: [0, 0, bend],
      motion: bend ? 'sway' : undefined,
    }),
  );
}

type Look = 'meadow' | 'hilltop' | 'plain';

/**
 * The valley behind every outdoor scene: turf over soil, rolling hills with a
 * blue river winding along the valley floor, trees, Tilda’s hive and meadow
 * flowers. On the hilltop the grass is paler and the valley lies far below,
 * so the hills sit low and the trees look small.
 */
function valley(b: Bench, look: Look, { river = true } = {}) {
  const top = look === 'hilltop' ? HILLTOP_GRASS : GRASS;
  b.box(0, -0.14, 0, 10, 0.28, 5.4, SOIL, { rough: 0.95 });
  b.box(0, 0.01, 0, 10.04, 0.06, 5.44, top, { rough: 0.9 });
  const low = look === 'hilltop' ? 0.35 : 1;
  const hill = { castShadow: false, rough: 0.95 } as const;
  b.ball(-3.8, -0.4, -5.2, 6, 2.6 * low, 2.6, '#c3e0bf', hill);
  b.ball(1.2, -0.4, -5.8, 7, 3.2 * low, 2.8, '#a3cf95', hill);
  b.ball(5.6, -0.4, -5, 4.6, 2.2 * low, 2.4, '#b6d9a6', hill);
  if (river)
    // A river winding across the back of the valley floor.
    (
      [
        [-3.6, -2.15, 3.0, 6],
        [-0.9, -2.3, 2.8, -4],
        [1.9, -2.05, 3.0, 8],
        [4.3, -2.25, 2.0, -6],
      ] as const
    ).forEach(([x, z, w, yaw]) =>
      b.box(x, 0.05, z, w, 0.03, 0.42, '#7cc3e6', {
        turn: [yaw, 0],
        rough: 0.12,
        castShadow: false,
      }),
    );
  if (look === 'hilltop') {
    // Far below: small trees in the valley, and rocks on the crest.
    for (const [x, z] of [
      [-4.2, -3.9],
      [-2.9, -4.3],
      [3.2, -4.1],
      [4.4, -3.8],
    ] as const)
      fir(b, x, z, 0.35);
    rock(b, 3.4, -0.9, 1.1);
    rock(b, -4.2, 1.6, 0.8);
  } else {
    if (look === 'meadow') tree(b, -4.5, -1.4, 0.95);
    fir(b, 3.9, -1.5, 0.95);
    fir(b, 4.5, -0.8, 0.75);
    tree(b, 3.0, -2.9, 0.75, '#6aaa5a', '#4f9a54');
  }
  if (look === 'meadow') {
    skep(b, 2.6, -1.35, 0.9);
    (
      [
        [-3.9, 1.2, '#f7a8a0'],
        [-3.4, 1.85, '#ffd86b'],
        [3.7, 1.5, '#ffffff'],
        [4.2, 0.9, '#f7a8a0'],
        [-4.4, 0.4, '#ffffff'],
        [3.2, 2.0, '#c9a6e8'],
      ] as const
    ).forEach(([x, z, petal]) => flower(b, x, z, petal, 1.3));
  }
  cloud(b, -2.8, 2.6, -4.8, 1.1);
  cloud(b, 2.6, 2.85, -5.2, 1.3);
}

const outdoor = (
  solids: Solid[],
  focus: Model3D['focus'],
  distance: number,
): Model3D => ({
  solids,
  focus,
  distance,
  sky: SKY,
  horizon: HORIZON,
  lighting: 'day',
  shadowSpan: 4.5,
});

/* ---------- The cut flower ---------- */

/** A round name badge with a letter or number, with a thin line to its part. */
function badge(b: Bench, id: string, mark: string, [x, y]: XY, [px, py]: XY) {
  const z = 0.6;
  const dx = px - x;
  const dy = py - y;
  const length = Math.hypot(dx, dy);
  if (length > 0.4) {
    // The line starts at the badge’s rim and ends at the part.
    const from: XY = [x + (dx / length) * 0.34, y + (dy / length) * 0.34];
    const run = length - 0.34;
    b.box(
      from[0] + (dx * (run / length)) / 2,
      from[1] + (dy * (run / length)) / 2,
      (z + 0.15) / 2,
      run,
      0.03,
      0.03,
      NAVY,
      {
        id: `${id}-line`,
        turn: [0, 0, (Math.atan2(dy, dx) * 180) / Math.PI],
        castShadow: false,
      },
    );
    b.ball(px, py, 0.18, 0.07, 0.07, 0.07, NAVY, {
      id: `${id}-dot`,
      castShadow: false,
    });
  }
  b.box(x, y, z - 0.035, 0.64, 0.64, 0.03, '#ffffff', {
    id: `${id}-rim`,
    castShadow: false,
  });
  b.box(x, y, z, 0.52, 0.52, 0.04, NAVY, {
    id,
    rough: 0.5,
    castShadow: false,
    print: { text: mark, ink: '#ffffff', letters: 0.44 },
  });
}

/** Where each part’s badges sit, the way more badges step and the point of the part. */
const SPOTS: Readonly<Record<string, { at: XY; step: XY; part: XY }>> = {
  petal: { at: [-1.75, 2.7], step: [-0.62, -0.5], part: [-1.05, 2.0] },
  anther: { at: [-0.75, 2.8], step: [0, 0.72], part: [-0.66, 1.9] },
  filament: { at: [-1.5, 1.35], step: [-0.72, 0], part: [-0.56, 1.42] },
  sepal: { at: [-1.35, 0.5], step: [-0.72, 0], part: [-0.52, 0.78] },
  stigma: { at: [0.75, 2.8], step: [0.72, 0], part: [0.12, 2.2] },
  style: { at: [1.45, 1.6], step: [0.72, 0], part: [0.07, 1.65] },
  ovary: { at: [1.3, 0.72], step: [0.72, 0], part: [0.3, 1.0] },
};

/**
 * A flower cut in half from top to bottom: the front half is taken away, so
 * the stamens and the carpel (stigma, style and an ovary with its ovules)
 * stand in view in front of the back petals.
 */
function cutFlower(
  b: Bench,
  dx: number,
  marks: readonly (readonly [unknown, string])[],
  { pollen = false, tube = false } = {},
) {
  b.disc(dx, 0.42, 0, 0.14, 0.84, 0.14, STEM);
  b.ball(dx - 0.36, 0.34, 0.1, 0.64, 0.12, 0.3, STEM, { turn: [0, 0, -25] });
  b.ball(dx, 0.84, 0, 0.5, 0.24, 0.42, '#7fb85c');
  // Sepals: the green leaves under the petals that wrapped the bud.
  for (const side of [-1, 1])
    b.ball(dx + side * 0.38, 0.8, 0.08, 0.66, 0.16, 0.34, SEPAL, {
      turn: [0, 0, side * 22],
      rough: 0.8,
    });
  // Petals: the two cut halves open to the sides, with two more behind.
  const petal = (
    tilt: number,
    side: number,
    z: number,
    yaw: number,
    long: number,
    color: string,
  ) => {
    const a = (tilt * Math.PI) / 180;
    b.ball(
      dx + side * (0.12 + Math.sin(a) * long * 0.5),
      0.88 + Math.cos(a) * long * 0.5,
      z,
      0.8,
      long,
      0.09,
      color,
      { turn: [yaw, 0, -side * tilt], rough: 0.55 },
    );
  };
  for (const side of [-1, 1]) {
    petal(30, side, -0.45, side * 18, 1.75, PETAL_BACK);
    petal(50, side, -0.15, 0, 1.95, PETAL);
  }
  // Stamens: a filament that curves up to a dusty anther, on each side.
  for (const side of [-1, 1]) {
    const points: XY[] = [
      [dx + side * 0.14, 0.92],
      [dx + side * 0.5, 1.24],
      [dx + side * 0.66, 1.72],
    ];
    stalk(b, points[0], points[1], 0.14, 0.07, FILAMENT);
    stalk(b, points[1], points[2], 0.14, 0.07, FILAMENT);
    b.ball(dx + side * 0.66, 1.88, 0.14, 0.24, 0.36, 0.22, ANTHER, {
      rough: 0.95,
    });
    b.ball(dx + side * 0.59, 2.0, 0.24, 0.06, 0.06, 0.06, POLLEN);
    b.ball(dx + side * 0.74, 1.82, 0.24, 0.06, 0.06, 0.06, POLLEN);
  }
  // The carpel: a see-through ovary holding three ovules, the style and the stigma.
  b.ball(dx, 1.05, 0, 0.64, 0.58, 0.52, CARPEL, { clear: 0.45, rough: 0.3 });
  for (const [x, y] of [
    [-0.12, 1.1],
    [0, 0.97],
    [0.12, 1.1],
  ] as const)
    b.ball(dx + x, y, 0, 0.13, 0.13, 0.13, '#ffffff', { rough: 0.4 });
  b.disc(dx, 1.7, 0, 0.13, 0.9, 0.13, CARPEL, { clear: 0.35, rough: 0.3 });
  b.ball(dx, 2.18, 0, 0.44, 0.16, 0.38, STIGMA, { rough: 0.12 });
  if (pollen)
    for (const [x, z] of [
      [-0.1, 0.05],
      [0.06, 0.1],
      [0.12, -0.05],
      [-0.02, -0.08],
    ] as const)
      b.ball(dx + x, 2.27, z, 0.07, 0.07, 0.07, ANTHER, {
        id: `grain${x}`,
        glow: 0.2,
      });
  if (tube)
    // The pollen tube grows down inside the style to an ovule in the ovary.
    for (let i = 0; i < 9; i++)
      b.box(dx, 2.12 - i * 0.135, 0.02, 0.045, 0.08, 0.045, TUBE, {
        glow: 0.35,
        castShadow: false,
      });
  const count: Record<string, number> = {};
  for (const [key, mark] of marks) {
    const part = String(key);
    const spot = SPOTS[part];
    if (!spot) continue;
    const n = count[part] ?? 0;
    count[part] = n + 1;
    badge(
      b,
      `mark-${mark}`,
      mark,
      [dx + spot.at[0] + spot.step[0] * n, spot.at[1] + spot.step[1] * n],
      [dx + spot.part[0], spot.part[1]],
    );
  }
}

/** Glowing pollen grains along a curve, for a delivery that worked. */
function trail(
  b: Bench,
  from: Solid['at'],
  apex: Solid['at'],
  to: Solid['at'],
  count: number,
  color = POLLEN,
  size = 0.08,
) {
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const u = 1 - t;
    const at = [0, 1, 2].map(
      (k) => u * u * from[k] + 2 * u * t * apex[k] + t * t * to[k],
    ) as unknown as Solid['at'];
    b.ball(at[0], at[1], at[2], size, size, size, color, {
      id: `trail${i}`,
      glow: 0.45,
      castShadow: false,
    });
  }
}

/* ---------- Wind and pollen ---------- */

/** A wavy ribbon of moving air that blows towards +x, ending in an arrow tip. */
function breeze(
  b: Bench,
  x: number,
  y: number,
  z: number,
  length: number,
  id: string,
) {
  const steps = 6;
  let last: XY = [x, y];
  for (let i = 1; i <= steps; i++) {
    const px = x + (length * i) / steps;
    const next: XY = [px, y + Math.sin((i / steps) * Math.PI * 2) * 0.09];
    stalk(b, last, next, z, 0.055, WIND, {
      id: `${id}-${i}`,
      castShadow: false,
      clear: 0.15,
    });
    last = next;
  }
  b.cone(last[0] + 0.08, last[1], z, 0.14, 0.2, 0.14, WIND, {
    id: `${id}-tip`,
    turn: [0, 0, -90],
    castShadow: false,
  });
}

function winds(b: Bench, x: number, y: number, z = 0.3) {
  breeze(b, x, y, z, 1.9, 'wind0');
  breeze(b, x + 0.35, y - 0.36, z + 0.1, 1.7, 'wind1');
  breeze(b, x - 0.1, y - 0.72, z, 1.9, 'wind2');
}

/** Pollen blown downwind (+x) from a point, spreading out as it goes. */
function drift(b: Bench, [x, y, z]: Solid['at'], count = 9) {
  for (let i = 0; i < count; i++) {
    const t = (i + 1) / count;
    const spread = 0.12 + t * 0.55;
    b.ball(
      x + t * 2.1,
      y + Math.sin(i * 2.3) * spread + t * 0.9,
      z + Math.cos(i * 1.7) * spread * 0.6,
      0.085,
      0.085,
      0.085,
      POLLEN,
      { id: `drift${i}`, motion: 'bob', castShadow: false, glow: 0.2 },
    );
  }
}

/** A windsock on a pole, streaming away from the wind (towards +x). */
function windsock(b: Bench, x: number, z: number) {
  b.disc(x, 0.95, z, 0.06, 1.9, 0.06, '#8d99a3', { metal: true });
  ['#e85d4a', '#ffffff', '#e85d4a'].forEach((color, i) =>
    b.disc(
      x + 0.16 + i * 0.24,
      1.78 - i * 0.03,
      z,
      0.3 - i * 0.05,
      0.24,
      0.3 - i * 0.05,
      color,
      {
        turn: [0, 0, -90],
        taper: 0.82,
        motion: 'sway',
      },
    ),
  );
}

/* ---------- A whole flower ---------- */

/**
 * A whole flower facing the front, built to the learner’s design, standing
 * on the ground at the origin with its head 1.6 m up.
 */
function wholeFlower(setup: Setup, petalColor = '#d8569b'): Solid[] {
  const b = bench();
  const hy = 1.6;
  const bright = setup.petals === 'bright';
  const out = setup.stamens === 'dangling';
  b.disc(0, hy / 2, -0.05, 0.1, hy, 0.1, STEM);
  b.ball(0.38, 0.55, 0, 0.72, 0.14, 0.32, STEM, { turn: [0, 0, 28] });
  b.ball(-0.3, 0.32, 0, 0.5, 0.12, 0.26, STEM, { turn: [0, 0, -24] });
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 * Math.PI) / 180;
    const off = bright ? 0.44 : 0.22;
    b.ball(
      Math.sin(a) * off,
      hy + Math.cos(a) * off,
      -0.02,
      bright ? 0.47 : 0.2,
      bright ? 0.8 : 0.38,
      0.08,
      bright ? petalColor : '#8fb85f',
      { id: `petal${i}`, turn: [0, 0, -i * 60] },
    );
  }
  b.ball(0, hy, 0.02, 0.24, 0.24, 0.12, bright ? '#f6d36b' : '#a9c46f', {
    id: 'heart',
  });
  for (const side of [-1, 1]) {
    const points: XY[] = out
      ? [
          [side * 0.07, -0.04],
          [side * 0.55, -0.13],
          [side * 0.8, -0.49],
        ]
      : [
          [side * 0.04, -0.07],
          [side * 0.1, 0.05],
          [side * 0.156, 0.156],
        ];
    stalk(
      b,
      [points[0][0], hy + points[0][1]],
      [points[1][0], hy + points[1][1]],
      0.1,
      0.045,
      FILAMENT,
      { id: `fil${side}a` },
    );
    stalk(
      b,
      [points[1][0], hy + points[1][1]],
      [points[2][0], hy + points[2][1]],
      0.1,
      0.045,
      FILAMENT,
      { id: `fil${side}b` },
    );
    b.ball(
      out ? side * 0.8 : side * 0.156,
      hy + (out ? -0.58 : 0.2),
      0.12,
      0.16,
      0.24,
      0.14,
      ANTHER,
      { id: `anther${side}`, rough: 0.95 },
    );
  }
  if (setup.stigma === 'feathery') {
    // A large, feathery stigma: branches like a net to catch blowing pollen.
    const purple = '#9a6fb5';
    stalk(b, [0, hy - 0.04], [0, hy + 0.73], 0.14, 0.05, purple, {
      id: 'stigma-stalk',
    });
    (
      [
        [0.24, 0.22],
        [0.42, 0.22],
        [0.6, 0.18],
      ] as const
    ).forEach(([y, reach], i) => {
      for (const side of [-1, 1])
        stalk(
          b,
          [0, hy + y],
          [side * reach, hy + y + reach * 0.7],
          0.14,
          0.045,
          purple,
          { id: `feather${i}${side}` },
        );
    });
  } else {
    // A small, sticky stigma: glossy, so pollen brushed on it stays.
    b.ball(0, hy, 0.12, 0.2, 0.2, 0.16, STIGMA, {
      id: 'stigma-knob',
      rough: 0.1,
    });
  }
  if (setup.nectar === 'yes') {
    // Sweet scent rising, and a drop of nectar at the heart.
    for (const x of [-0.38, 0, 0.38]) {
      const top = x === 0 ? 0.98 : 0.91;
      const scent = { motion: 'bob', castShadow: false } as const;
      stalk(
        b,
        [x, hy + top],
        [x + 0.11, hy + top + 0.1],
        0.05,
        0.04,
        '#b5642a',
        { ...scent, id: `scent${x}a` },
      );
      stalk(
        b,
        [x + 0.11, hy + top + 0.1],
        [x, hy + top + 0.2],
        0.05,
        0.04,
        '#b5642a',
        { ...scent, id: `scent${x}b` },
      );
    }
    b.ball(0.07, hy - 0.08, 0.13, 0.07, 0.08, 0.06, '#f5b642', {
      id: 'nectar',
      clear: 0.25,
      rough: 0.05,
    });
  }
  return b.solids;
}

/** Where a whole flower stands and how large it is drawn. */
const BLOOM = { x: -0.35, z: 0, scale: 1.25 } as const;
const bloomAt = (x: number, y: number): Solid['at'] => [
  BLOOM.x + x * BLOOM.scale,
  y * BLOOM.scale,
  BLOOM.z + 0.15,
];

/* ---------- Scenes inside the flower ---------- */

function pollenScene({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const solved = outcome === 'solved';
  valley(b, 'meadow');
  cutFlower(
    b,
    0,
    [
      [setup.from, 'A'],
      [setup.to, 'B'],
    ],
    { pollen: solved },
  );
  if (solved) {
    // Pollen carried from an anther over to the stigma.
    trail(b, [-0.66, 2.05, 0.3], [-0.3, 2.85, 0.35], [0, 2.3, 0.1], 6);
    tildaAt(b, [1.75, 1.75, 0.7], -150, 0.85);
  } else tildaAt(b, [2.2, 1.15, 0.6], -135);
  sign(b, [-2.55, 0.8, 1.3], [2.3, 1.1], 'A: collect\nB: drop', {
    letters: 0.37,
  });
  return outdoor(b.solids, [-0.1, 1.45, 0.2], 6.2);
}

function tubeScene({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  valley(b, 'meadow');
  cutFlower(
    b,
    0,
    [
      [setup.one, '1'],
      [setup.two, '2'],
      [setup.three, '3'],
    ],
    { pollen: true, tube: outcome === 'solved' },
  );
  tildaAt(b, [2.7, 2.35, 0.2], -140, 0.85);
  sign(b, [-2.55, 0.8, 1.3], [2.6, 1.1], '1 to 3: the\ntube’s path', {
    letters: 0.36,
  });
  return outdoor(b.solids, [0, 1.45, 0.2], 6.2);
}

const JOBS: Readonly<Record<string, string>> = {
  protect: 'Protects',
  makes: 'Makes pollen',
  holds: 'Holds ovules',
  attract: 'Attracts',
  catches: 'Catches pollen',
};

function jobsScene({ setup }: ModelProps): Model3D {
  const b = bench();
  const entries = Object.entries(setup);
  valley(b, 'meadow');
  cutFlower(
    b,
    -0.9,
    entries.map(([, part], i) => [part, String(i + 1)]),
  );
  sign(
    b,
    [2.05, 2.35, 0.2],
    [2.5, 1.3],
    entries.map(([job], i) => `${i + 1} ${JOBS[job]}`).join('\n'),
    { letters: 0.28 },
  );
  b.disc(2.05, 0.8, 0.1, 0.1, 1.6, 0.1, '#8a5a2f');
  tildaAt(b, [1.0, 0.7, 1.2], -120, 0.8);
  return outdoor(b.solids, [0.2, 1.5, 0.1], 6.6);
}

/* ---------- Scenes with a whole flower ---------- */

function designScene({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const byWind = level.goal.by === 'wind';
  const solved = outcome === 'solved';
  valley(b, byWind ? 'hilltop' : 'meadow');
  b.solids.push(
    ...place(wholeFlower(setup), [BLOOM.x, 0, BLOOM.z], BLOOM.scale),
  );
  if (byWind) {
    winds(b, -3.3, 2.9);
    windsock(b, -3.2, -1.1);
    tufts(
      b,
      [
        [-2.0, 0.9],
        [-1.6, 1.5],
        [0.9, 1.2],
        [1.6, -0.6],
        [2.8, 1.3],
        [-2.9, 0.2],
      ],
      -18,
    );
    // Too windy for Tilda: she shelters behind a stone and watches.
    rock(b, -2.4, 1.1, 1.2);
    tildaAt(b, [-2.2, 0.55, 1.5], -70, 0.6);
    // Pollen lets go from the dangling anthers and blows downwind.
    if (solved) {
      drift(b, bloomAt(0.8, 1.0));
      // Some grains from another flower are caught in the feathery stigma.
      for (const [x, y] of [
        [-0.16, 1.98],
        [0.14, 2.14],
        [-0.1, 2.3],
      ] as const)
        b.ball(...bloomAt(x, y), 0.08, 0.08, 0.08, POLLEN, { glow: 0.2 });
    }
  } else if (solved) {
    // Tilda lands beside the heart and pollen brushes onto her fur.
    tildaAt(b, bloomAt(0.85, 1.5), -170, 0.8);
    trail(b, bloomAt(0.16, 1.8), bloomAt(0.4, 2.05), bloomAt(0.62, 1.7), 4);
  } else tildaAt(b, [1.5, 2.55, 0.4], -135);
  posts(b, 2.35, -0.05, 1.7, 1.1);
  sign(
    b,
    [2.35, 1.15, 0],
    [2.1, 0.95],
    byWind ? 'Pollinated\nby wind' : 'Pollinated\nby insects',
    { letters: WORDS },
  );
  return outdoor(b.solids, [0.25, 1.55, 0], 6.6);
}

function recordScene({ level }: ModelProps): Model3D {
  const b = bench();
  const bee = level.goal.bee !== undefined;
  valley(b, bee ? 'meadow' : 'hilltop');
  b.solids.push(
    ...place(
      wholeFlower(
        bee
          ? {
              petals: 'bright',
              nectar: 'yes',
              stamens: 'inside',
              stigma: 'sticky',
            }
          : {
              petals: 'small',
              nectar: 'no',
              stamens: 'dangling',
              stigma: 'feathery',
            },
        // The purple visitor: bright purple petals.
        '#a44fc0',
      ),
      [BLOOM.x, 0, BLOOM.z],
      BLOOM.scale,
    ),
  );
  if (bee) {
    // Tilda at the flower, carrying its pollen away on her fur.
    tildaAt(b, bloomAt(0.85, 1.7), -160, 0.85);
    trail(b, bloomAt(0.16, 1.8), bloomAt(0.4, 2.1), bloomAt(0.7, 1.9), 4);
  } else {
    winds(b, -3.3, 2.9);
    drift(b, bloomAt(0.8, 1.0));
    tufts(
      b,
      [
        [-2.0, 0.9],
        [0.9, 1.2],
        [1.7, -0.5],
        [2.8, 1.1],
        [-2.9, 0.2],
      ],
      -18,
    );
    windsock(b, -3.2, -1.1);
  }
  return outdoor(b.solids, [0.25, 1.55, 0], 6.4);
}

/* ---------- Seeds on the move ---------- */

const FEATURE_NAMES: Readonly<Record<string, string>> = {
  parachute: 'Fluffy parachute',
  hooks: 'Tiny hooks',
  husk: 'Floating husk',
  pod: 'Springy pod',
};
const CARRIER_NAMES: Readonly<Record<string, string>> = {
  wind: 'by the wind',
  animal: 'by an animal',
  water: 'by a river',
  burst: 'by the pod itself',
};

/** One seed, drawn large so its shape can be seen. Its middle is at the origin. */
function seed(feature: string): Solid[] {
  const b = bench();
  if (feature === 'parachute') {
    // A dandelion-style seed: a brown seed, a stalk and a crown of fluff.
    b.ball(0, -0.2, 0, 0.07, 0.16, 0.07, '#7b5233', { id: 'seed-core' });
    b.disc(0, 0, 0, 0.018, 0.28, 0.018, '#c8b48a', { id: 'seed-stalk' });
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 * Math.PI) / 180;
      b.pill(
        Math.cos(a) * 0.1,
        0.18,
        Math.sin(a) * 0.1,
        0.016,
        0.24,
        0.016,
        '#f4f1e8',
        {
          id: `seed-hair${i}`,
          turn: [-i * 45, 0, -55],
        },
      );
    }
    b.ball(0, 0.22, 0, 0.38, 0.1, 0.38, '#ffffff', {
      id: 'seed-fluff',
      clear: 0.5,
    });
  } else if (feature === 'hooks') {
    // A burr: a round seed covered in tiny hooked spines.
    b.ball(0, 0, 0, 0.22, 0.22, 0.22, '#9b6f3a', {
      id: 'seed-core',
      rough: 0.95,
    });
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4;
      const y = 1 - (2 * (i + 0.5)) / 12;
      const r = Math.sqrt(1 - y * y);
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      b.cone(x * 0.13, y * 0.13, z * 0.13, 0.05, 0.1, 0.05, '#6b4a22', {
        id: `seed-hook${i}`,
        turn: [
          (-Math.atan2(z, x) * 180) / Math.PI,
          0,
          -(Math.acos(y) * 180) / Math.PI,
        ],
      });
    }
  } else if (feature === 'husk') {
    // A coconut-like seed in a light, fibrous husk that floats.
    b.ball(0, 0, 0, 0.42, 0.3, 0.34, '#8a5a2b', { id: 'seed-core', rough: 1 });
    b.ring(0, 0, 0, 0.43, 0.03, 0.35, '#51310f', {
      id: 'seed-hair0',
      turn: [0, 0, 90],
    });
  } else {
    // A springy pod with its seeds in a row inside.
    b.ball(0, 0, 0, 0.6, 0.2, 0.22, '#7fae3f', { id: 'seed-core' });
    for (const x of [-0.15, 0, 0.15])
      b.ball(x, 0.03, 0.06, 0.1, 0.1, 0.1, '#c9de8a', { id: `seed-hook${x}` });
  }
  return b.solids;
}

/** A fox trotting past, facing -x. Its feet stand on the ground at the origin. */
function fox(): Solid[] {
  const b = bench();
  const FUR = '#e07a2e';
  b.pill(0, 0.55, 0, 0.36, 0.95, 0.34, FUR, { turn: [0, 0, 90], rough: 0.9 });
  b.ball(-0.05, 0.47, 0.02, 0.6, 0.22, 0.28, '#fbeee0');
  b.ball(-0.52, 0.78, 0, 0.36, 0.32, 0.32, FUR, { rough: 0.9 });
  b.cone(-0.74, 0.74, 0, 0.16, 0.24, 0.16, '#fbeee0', { turn: [0, 0, 90] });
  b.ball(-0.86, 0.75, 0, 0.06, 0.06, 0.06, INK);
  for (const side of [-1, 1]) {
    b.cone(-0.48, 0.99, side * 0.1, 0.12, 0.2, 0.08, FUR, {
      turn: [0, side * -10, 0],
    });
    b.ball(-0.64, 0.84, side * 0.1, 0.05, 0.06, 0.04, INK);
    b.pill(-0.32, 0.2, side * 0.1, 0.08, 0.42, 0.08, '#4a2c1c');
    b.pill(0.32, 0.2, side * 0.1, 0.08, 0.42, 0.08, '#4a2c1c');
  }
  b.pill(0.62, 0.62, 0, 0.2, 0.6, 0.2, FUR, { turn: [0, 0, 60] });
  b.ball(0.86, 0.75, 0, 0.16, 0.18, 0.16, '#fbeee0');
  return b.solids;
}

/** The parent plant the seeds grow on, with its flower, standing at x, z. */
function parent(b: Bench, x: number, z: number) {
  b.disc(x, 0.75, z, 0.09, 1.5, 0.09, STEM);
  b.ball(x - 0.26, 0.6, z, 0.52, 0.12, 0.24, LEAF, { turn: [0, 0, -30] });
  b.ball(x + 0.26, 0.9, z, 0.52, 0.12, 0.24, LEAF, { turn: [0, 0, 30] });
  b.cone(x, 1.58, z, 0.34, 0.24, 0.34, '#7fae5f', { turn: [0, 180, 0] });
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 * Math.PI) / 180;
    b.ball(
      x + Math.cos(a) * 0.17,
      1.76,
      z + Math.sin(a) * 0.17,
      0.24,
      0.12,
      0.24,
      '#d8569b',
    );
  }
  b.ball(x, 1.79, z, 0.16, 0.12, 0.16, '#ffd45c');
}

/** The hill the seed must cross: an ellipsoid. */
const HILL = { at: [1.0, -0.6, -0.9], half: [1.9, 1.45, 1.4] } as const;
function spreadScene({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const where = String(level.goal.place);
  const feature = String(setup.feature);
  const island = where === 'island';
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  valley(b, where === 'hill' ? 'hilltop' : 'plain', { river: !island });
  const [px, pz] = island ? [-2.4, -1.4] : [-2.3, -0.8];
  parent(b, px, pz);
  const hang: Solid['at'] = [px + 0.55, 1.35, pz + 0.1];
  let lands: Solid['at'];
  if (where === 'hill') {
    b.ball(
      ...HILL.at,
      HILL.half[0] * 2,
      HILL.half[1] * 2,
      HILL.half[2] * 2,
      GRASS_DARK,
      { rough: 0.95 },
    );
    tufts(
      b,
      [
        [0.2, -0.1],
        [1.6, 0.2],
        [0.6, -1.9],
        [-0.6, 0.9],
        [3.4, 1.2],
      ],
      -18,
    );
    winds(b, -2.6, 3.0, 0.2);
    lands = [3.0, 0.25, 0.7];
  } else if (island) {
    // A river flowing past the plant (towards +x) to an empty island.
    b.box(0, 0.045, 0.1, 10.04, 0.04, 1.7, '#3b8fc0', { rough: 0.1 });
    b.box(0, 0.07, 0.1, 10.04, 0.02, 1.5, WATER, { clear: 0.25, rough: 0.06 });
    for (const [x, z] of [
      [-2.2, 0.5],
      [-0.6, -0.2],
      [0.8, 0.55],
      [3.6, -0.3],
    ] as const)
      b.ring(x, 0.1, z, 0.46, 0.02, 0.2, '#d8f1fb', {
        motion: 'pulse',
        castShadow: false,
      });
    b.ball(2.3, 0.02, 0.1, 1.7, 0.36, 1.1, '#d9c27a', { rough: 0.95 });
    b.disc(2.6, 0.45, 0, 0.07, 0.6, 0.07, '#7b5b36', { taper: 0.7 });
    for (const side of [-1, 1])
      b.ball(2.6 + side * 0.2, 0.78, 0, 0.44, 0.08, 0.2, LEAF, {
        turn: [0, 0, side * 25],
      });
    lands = [1.75, 0.3, 0.25];
  } else {
    // The fox trots past every evening: towards the plant, then away with a burr in its fur.
    b.solids.push(
      ...place(
        fox(),
        solved ? [2.7, 0.04, 0.1] : [0.9, 0.04, 0],
        1.1,
        solved ? 180 : -10,
      ),
    );
    lands = [2.65, 0.66, 0.42];
  }
  // The seed: on the plant, dropped beside it when it cannot travel, or far away.
  const at: Solid['at'] = solved
    ? lands
    : tested
      ? [px + 0.6, 0.2, pz + 0.6]
      : hang;
  b.solids.push(...place(seed(feature), at, solved && !island ? 1.05 : 1.2));
  if (!tested)
    stalk(
      b,
      [px + 0.06, 1.5],
      [hang[0], hang[1] + 0.12],
      pz + 0.05,
      0.03,
      '#6f9a45',
      {
        id: 'seed-stem',
      },
    );
  if (solved) {
    // The way the seed went, away from its parent.
    if (where === 'hill')
      trail(
        b,
        [hang[0], hang[1] + 0.2, hang[2]],
        [0.7, 3.5, 0.3],
        [lands[0], lands[1] + 0.35, lands[2]],
        8,
        '#fff1b8',
        0.1,
      );
    else if (island)
      trail(
        b,
        [px + 0.9, 0.12, -0.5],
        [0, 0.12, -0.3],
        [lands[0] - 0.35, 0.12, lands[2]],
        7,
        '#ffffff',
        0.09,
      );
    else
      for (let i = 0; i < 6; i++)
        b.box(
          px + 1.0 + i * 0.62,
          0.045,
          0.02 + (i % 2) * 0.18,
          0.12,
          0.02,
          0.16,
          '#6b4a22',
          {
            id: `print${i}`,
            castShadow: false,
          },
        );
  }
  if (where === 'hill') tildaAt(b, [-3.45, 0.6, 1.35], -60, 0.75);
  else tildaAt(b, [px - 0.45, 2.35, pz + 0.6], -120, 0.75);
  sign(
    b,
    [0.6, 2.8, -1.6],
    [4.0, 0.68],
    {
      hill: 'A windy hill',
      island: 'A river, in still air',
      fox: 'A fox walks past',
    }[where] ?? '',
    { letters: 0.35 },
  );
  // A low board at the front, tipped back so it hides nothing behind it.
  const tip = { turn: [0, -32, 0] as const };
  sign(
    b,
    [-0.9, 0.5, 1.95],
    [2.9, 0.9],
    `${FEATURE_NAMES[feature] ?? ''}\n${CARRIER_NAMES[String(setup.carrier)] ?? ''}`,
    { letters: 0.28, ...tip },
  );
  sign(b, [1.5, 0.32, 1.8], [1.55, 0.36], 'Not to scale', {
    letters: 0.2,
    board: '#f1e6cf',
    ...tip,
  });
  return outdoor(b.solids, [0.1, 1.1, 0.2], 7.0);
}

/* ---------- Wake up, little seeds ---------- */

function sproutScene({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const dark = setup.light === 'dark';
  const damp = setup.water === 'damp';
  const sealed = setup.air === 'none';
  const warmth = Number(setup.warmth);
  const grown = outcome === 'solved';
  // A greenhouse corner: a wooden floor, glass panes and a potting bench.
  b.box(0, -0.06, 0, 5, 0.12, 3, '#d2ad7a', {
    print: { grid: [1, 9], face: 'top', ink: '#b88d58' },
  });
  b.box(0, 1.4, -1.5, 5, 2.8, 0.1, dark ? '#c9d9d0' : '#e3f4ea', {
    rough: 0.3,
    print: { grid: [6, 3], ink: '#8fb59b' },
  });
  b.box(0, 2.84, -1.45, 5.1, 0.1, 0.2, '#6b8f72');
  b.box(0, 0.8, -0.5, 3.6, 0.08, 1.4, '#a8743e');
  for (const x of [-1.7, 1.7])
    for (const z of [-1.1, 0.1]) b.box(x, 0.38, z, 0.08, 0.76, 0.08, '#6b3f17');
  for (const [x, s] of [
    [-1.9, 1],
    [2.0, 0.8],
  ] as const) {
    b.disc(x, 0.98, -1.05, 0.3 * s, 0.28 * s, 0.3 * s, '#c8693f', {
      taper: 0.75,
    });
    b.ball(x, 1.24, -1.05, 0.4 * s, 0.34 * s, 0.4 * s, LEAF);
  }
  // A watering can on the floor.
  b.disc(-2.05, 0.2, 0.35, 0.36, 0.4, 0.3, '#5d9ab8', { metal: true });
  stalk(b, [-1.9, 0.25], [-1.55, 0.5], 0.35, 0.06, '#5d9ab8', { metal: true });
  if (dark) {
    // The dark cupboard around the dish, its door swung open.
    b.box(0, 1.35, -1.05, 2.2, 1.1, 0.06, '#3d3128');
    for (const side of [-1, 1])
      b.box(side * 1.1, 1.35, -0.55, 0.06, 1.1, 1.0, '#5b4632');
    b.box(0, 1.92, -0.55, 2.26, 0.06, 1.06, '#5b4632');
    b.box(1.55, 1.35, 0.05, 0.9, 1.1, 0.05, '#6b5240', { turn: [-55, 0] });
  } else {
    // The sunny shelf by the window.
    b.box(0.6, 1.75, -1.44, 1.6, 1.0, 0.02, '#a9dcf5', { rough: 0.1 });
    b.ball(1.05, 2.0, -1.42, 0.34, 0.34, 0.02, '#ffc933', { glow: 0.6 });
  }
  // The dish of cotton wool, with six cress seeds on it.
  b.disc(0, 0.88, -0.45, 1.3, 0.08, 1.0, '#eef6fb', {
    clear: 0.35,
    rough: 0.1,
  });
  b.ring(0, 0.9, -0.45, 1.34, 0.05, 1.04, '#c6d3db', {
    clear: 0.2,
    rough: 0.1,
  });
  if (damp)
    b.disc(0, 0.9, -0.45, 1.22, 0.02, 0.92, '#8fc7e6', {
      id: 'water',
      clear: 0.35,
      rough: 0.05,
    });
  for (const [x, z] of [
    [-0.36, -0.55],
    [-0.12, -0.3],
    [0.14, -0.58],
    [0.38, -0.36],
    [-0.3, -0.25],
    [0.3, -0.62],
  ] as const)
    b.ball(x, 0.94, z, 0.34, 0.1, 0.28, damp ? '#cfe6f2' : '#ffffff', {
      rough: damp ? 0.35 : 1,
    });
  for (let i = 0; i < 6; i++) {
    const x = -0.5 + i * 0.2;
    const z = -0.45 + (i % 2 ? 0.08 : -0.08);
    b.ball(x, 1.0, z, 0.07, 0.05, 0.05, '#9a5a2a', { id: `seed${i}` });
    if (grown) {
      // Seedlings grow pale in the dark: leaves turn green only in light.
      const leaf = dark ? '#e3d977' : '#5fb064';
      b.disc(x, 1.2, z, 0.025, 0.38, 0.025, dark ? '#cfc98a' : STEM, {
        id: `shoot${i}`,
      });
      for (const side of [-1, 1])
        b.ball(x + side * 0.06, 1.4, z, 0.12, 0.04, 0.07, leaf, {
          id: `leaf${i}${side}`,
          turn: [0, 0, side * 20],
        });
    }
  }
  if (sealed) {
    // Sealed under a glass lid: no fresh air, so no oxygen gets in.
    b.pill(0, 1.15, -0.45, 1.45, 1.0, 1.12, '#dff0fa', {
      clear: 0.75,
      rough: 0.05,
    });
    b.ring(0, 0.9, -0.45, 1.46, 0.07, 1.14, '#5d7687', { metal: true });
  }
  // A thermometer: 0 to 100 °C over one metre, so the red column shows the temperature.
  const tx = -1.25;
  b.disc(tx, 0.9, 0.05, 0.12, 0.2, 0.12, '#6b3f17');
  b.pill(tx, 1.52, 0.05, 0.1, 1.14, 0.1, '#ffffff', {
    clear: 0.55,
    rough: 0.1,
  });
  b.ball(tx, 1.02, 0.05, 0.13, 0.13, 0.13, '#d63b2f');
  const column = Math.max(0.01, warmth / 100);
  b.disc(tx, 1.04 + column / 2, 0.05, 0.045, column, 0.045, '#d63b2f', {
    id: 'mercury',
  });
  for (let t = 0; t <= 100; t += 20)
    b.box(tx + 0.07, 1.04 + t / 100, 0.08, 0.06, 0.012, 0.012, INK);
  sign(b, [-1.25, 2.4, 0.05], [1.2, 0.5], `${warmth} °C`, { letters: 0.29 });
  sign(
    b,
    [0.4, 0.42, 0.55],
    [2.1, 0.46],
    wasTested(outcome) ? 'After five days' : 'Day 1',
    { letters: 0.25 },
  );
  tildaAt(b, [1.35, 1.15, 0], -120, 0.7);
  return {
    solids: b.solids,
    focus: [0, 1.2, -0.2],
    distance: 5.4,
    sky: dark ? '#2f3a47' : '#cfe8da',
    horizon: dark ? '#3d4a5a' : '#f2faf4',
    lighting: dark ? 'night' : 'studio',
    lamps: dark
      ? [{ at: [0.4, 1.7, 0.9], color: '#c7d9ff', power: 1.6, reach: 3.5 }]
      : [{ at: [1.0, 2.4, -0.6], color: '#fff1c4', power: 1.6, reach: 4 }],
  };
}

export function model(props: ModelProps): Model3D {
  switch (props.level.mode) {
    case 'pollen':
      return pollenScene(props);
    case 'tube':
      return tubeScene(props);
    case 'jobs':
      return jobsScene(props);
    case 'design':
      return designScene(props);
    case 'record':
      return recordScene(props);
    case 'spread':
      return spreadScene(props);
    default:
      return sproutScene(props);
  }
}
