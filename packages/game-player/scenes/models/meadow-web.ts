import { LIVING, chainOf, links } from '@studytomy/game-engine/meadow-web';
import { items } from '@studytomy/game-engine/level';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { stick, type V3 } from '../grade7-props';
import { bench } from '../physics-kit';
import { flower, sign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Meadow Web Keepers in 3D: Bramble Meadow, with the pond, the oak tree and
 * the berry hedge behind a row of keeper's stakes. Each stake carries a name
 * plaque with a small model of the living thing on top, laid out exactly like
 * the flat picture's cards, and feeding arrows run from each food to its
 * eater. Bramble the hedgehog keeps watch from the front.
 */

type Bench = ReturnType<typeof bench>;

const INK = '#172b3a';
const WOOD = '#8a5a2f';
const GOLD = '#a66a00';
const SOLVED = '#1d6b3a';
const NAVY = '#01304c';
const WATER = '#5aa9cf';
const GRASS = '#a2d483';
const GRASS_DARK = '#7dbb62';
const BERRY = '#7a2c62';
const LEAF_DARK = '#3f7a3a';

/* ---------- The living things, each about half a metre tall, facing +x ---------- */

function clover(b: Bench) {
  const heads: readonly V3[] = [
    [-0.06, 0.3, 0.02],
    [0.1, 0.22, -0.04],
  ];
  for (const [x, y, z] of heads) {
    b.disc(x, y / 2, z, 0.025, y, 0.025, '#3b7a3f');
    for (const a of [90, 210, 330]) {
      const r = (a * Math.PI) / 180;
      b.ball(
        x + Math.cos(r) * 0.065,
        y + 0.01,
        z + Math.sin(r) * 0.065,
        0.13,
        0.035,
        0.11,
        '#4b9a4f',
        { turn: [-a, 0, 12] },
      );
    }
  }
  b.disc(-0.15, 0.17, 0.04, 0.02, 0.34, 0.02, '#3b7a3f');
  b.ball(-0.15, 0.37, 0.04, 0.11, 0.12, 0.11, '#f3e6ee', { rough: 0.9 });
}

function grass(b: Bench) {
  const blades: readonly (readonly [number, number, number, string])[] = [
    [-0.16, 0.34, 18, '#7fae3f'],
    [-0.09, 0.46, 8, '#6a9a32'],
    [-0.02, 0.52, -2, '#7fae3f'],
    [0.05, 0.42, -12, '#8dbb4a'],
    [0.11, 0.48, -6, '#6a9a32'],
    [0.17, 0.32, -22, '#7fae3f'],
    [0.0, 0.3, 26, '#8dbb4a'],
  ];
  blades.forEach(([x, h, tilt, color], i) =>
    b.cone(x, h / 2, i % 2 ? 0.04 : -0.03, 0.06, h, 0.03, color, {
      turn: [0, 0, tilt],
      motion: 'sway',
    }),
  );
}

function berries(b: Bench) {
  b.solids.push(stick([-0.18, 0.02, 0], [0.08, 0.44, 0], 0.03, '#5b6b2e'));
  b.ball(-0.12, 0.2, 0.06, 0.16, 0.04, 0.1, '#4b7a35', { turn: [20, 0, 30] });
  b.ball(0.12, 0.34, -0.04, 0.16, 0.04, 0.1, '#4b7a35', {
    turn: [-20, 0, -30],
  });
  const fruit: readonly V3[] = [
    [0.0, 0.3, 0.04],
    [-0.1, 0.32, 0.02],
    [0.06, 0.42, 0.03],
    [-0.04, 0.42, -0.02],
    [-0.04, 0.2, 0.05],
  ];
  fruit.forEach(([x, y, z], i) =>
    b.ball(x, y, z, 0.11, 0.12, 0.11, i === 4 ? '#b8455a' : BERRY, {
      rough: 0.4,
    }),
  );
}

/** An oak leaf outline with its rounded lobes, as shares of width and height. */
const OAK_LEAF: readonly (readonly [number, number])[] = (() => {
  const half: [number, number][] = [
    [0, 0.5],
    [0.14, 0.44],
    [0.2, 0.34],
    [0.12, 0.27],
    [0.32, 0.2],
    [0.38, 0.08],
    [0.2, 0.02],
    [0.36, -0.08],
    [0.32, -0.2],
    [0.14, -0.22],
    [0.2, -0.32],
    [0.1, -0.4],
    [0.03, -0.42],
    [0.02, -0.5],
  ];
  return [
    ...half,
    ...half
      .slice()
      .reverse()
      .map(([x, y]): [number, number] => [-x - 0.0001, y]),
  ];
})();

function oak(b: Bench) {
  b.solids.push(stick([0, 0, 0], [0, 0.18, 0], 0.03, '#6b4a2e'));
  b.plate(-0.1, 0.3, 0, 0.26, 0.38, 0.02, '#6f8f3a', {
    outline: OAK_LEAF,
    turn: [0, 0, 28],
  });
  b.plate(0.11, 0.32, 0.03, 0.26, 0.4, 0.02, '#7f9f44', {
    outline: OAK_LEAF,
    turn: [0, 0, -24],
  });
  b.plate(0.0, 0.38, -0.04, 0.24, 0.36, 0.02, '#5e7d30', {
    outline: OAK_LEAF,
  });
}

function pondweed(b: Bench) {
  for (const [x, z, lean] of [
    [-0.08, 0.02, 1],
    [0.09, -0.03, -1],
  ] as const) {
    for (let i = 0; i < 4; i++) {
      const side = (i % 2 ? -1 : 1) * lean;
      b.pill(
        x + side * 0.025,
        0.07 + i * 0.1,
        z,
        0.045,
        0.14,
        0.045,
        '#2f8a72',
        {
          turn: [0, 0, side * 22],
          motion: 'sway',
        },
      );
    }
    b.ball(x - 0.06 * lean, 0.25, z + 0.02, 0.1, 0.03, 0.06, '#3fa184', {
      turn: [0, 0, 24 * lean],
    });
  }
}

function snail(b: Bench) {
  b.pill(0.02, 0.05, 0, 0.1, 0.46, 0.12, '#d9b98c', { turn: [0, 0, 90] });
  b.ball(-0.04, 0.2, 0, 0.3, 0.28, 0.22, '#a5793f', { rough: 0.45 });
  b.ring(-0.04, 0.2, 0.0, 0.2, 0.035, 0.2, '#6f4c20', { turn: [0, 90] });
  b.ball(-0.04, 0.2, 0.1, 0.07, 0.07, 0.05, '#6f4c20');
  for (const z of [-0.03, 0.03]) {
    b.solids.push(stick([0.2, 0.08, z], [0.25, 0.22, z * 2], 0.02, '#c9a777'));
    b.ball(0.25, 0.23, z * 2, 0.04, 0.04, 0.04, INK, { rough: 0.2 });
  }
}

function caterpillar(b: Bench) {
  for (let i = 0; i < 6; i++) {
    const x = -0.26 + i * 0.09;
    const y = 0.08 + Math.sin(i * 1.1) * 0.035;
    b.ball(x, y, 0, 0.12, 0.12, 0.11, i % 2 ? '#86b93c' : '#76a832', {
      rough: 0.7,
    });
  }
  b.ball(0.28, 0.12, 0, 0.13, 0.13, 0.12, '#5f8f26');
  b.ball(0.33, 0.14, 0.04, 0.03, 0.03, 0.02, INK, { rough: 0.2 });
  for (const z of [-0.03, 0.03])
    b.solids.push(stick([0.28, 0.18, z], [0.32, 0.26, z * 2], 0.012, INK));
}

function tadpole(b: Bench) {
  b.ball(0.06, 0.08, 0, 0.2, 0.15, 0.16, '#4a4038', { rough: 0.35 });
  b.cone(-0.13, 0.08, 0, 0.12, 0.26, 0.025, '#5a5048', {
    turn: [0, 0, 90],
    clear: 0.15,
  });
  for (const z of [-0.06, 0.06]) {
    b.ball(0.12, 0.11, z, 0.04, 0.04, 0.03, '#ffffff', { glow: 0.15 });
    b.ball(0.13, 0.11, z * 1.15, 0.02, 0.02, 0.015, INK);
  }
}

function larva(b: Bench) {
  b.pill(-0.08, 0.08, 0, 0.1, 0.34, 0.11, '#7d7440', { turn: [0, 0, 90] });
  b.ball(0.12, 0.08, 0, 0.12, 0.09, 0.12, '#6c6436');
  b.ball(0.21, 0.09, 0, 0.1, 0.08, 0.14, '#7d7440');
  for (const z of [-0.055, 0.055])
    b.ball(0.24, 0.11, z, 0.05, 0.05, 0.04, '#2d3a2a', { rough: 0.2 });
  for (const x of [0.06, 0.12, 0.18])
    for (const side of [-1, 1])
      b.solids.push(
        stick(
          [x, 0.07, side * 0.05],
          [x + (x - 0.12) * 1.2, 0.0, side * 0.16],
          0.014,
          '#4d4628',
        ),
      );
}

function rabbit(b: Bench) {
  const fur = '#9b7b5e';
  b.ball(-0.04, 0.15, 0, 0.32, 0.25, 0.22, fur, { rough: 0.9 });
  b.ball(-0.07, 0.06, 0, 0.26, 0.1, 0.2, '#8a6b50');
  b.ball(0.14, 0.26, 0, 0.17, 0.16, 0.15, fur, { rough: 0.9 });
  for (const z of [-0.035, 0.035])
    b.pill(0.1, 0.42, z, 0.05, 0.2, 0.035, fur, { turn: [0, z * 300, 18] });
  b.ball(-0.2, 0.17, 0, 0.09, 0.09, 0.09, '#ffffff', { rough: 0.95 });
  b.ball(0.18, 0.29, 0.065, 0.035, 0.04, 0.02, INK, { rough: 0.2 });
  b.ball(0.225, 0.25, 0, 0.03, 0.025, 0.03, '#e79a9a');
  b.ball(0.1, 0.04, 0.05, 0.08, 0.05, 0.06, '#8a6b50');
}

function fox(b: Bench) {
  const coat = '#c8662b';
  b.pill(-0.02, 0.22, 0, 0.15, 0.36, 0.15, coat, { turn: [0, 0, 90] });
  b.ball(0.12, 0.2, 0.0, 0.12, 0.14, 0.12, '#f6efe6');
  b.ball(0.2, 0.3, 0, 0.16, 0.14, 0.14, coat);
  b.cone(0.31, 0.28, 0, 0.08, 0.13, 0.08, coat, { turn: [0, 0, -90] });
  b.ball(0.375, 0.28, 0, 0.03, 0.03, 0.03, INK);
  for (const z of [-0.045, 0.045]) {
    b.cone(0.18, 0.4, z, 0.06, 0.09, 0.04, coat, { turn: [0, 0, -8] });
    b.ball(0.25, 0.32, z * 1.4, 0.025, 0.03, 0.02, INK, { rough: 0.2 });
  }
  for (const [x, z] of [
    [0.1, 0.04],
    [0.1, -0.04],
    [-0.13, 0.04],
    [-0.13, -0.04],
  ] as const)
    b.disc(x, 0.08, z, 0.035, 0.16, 0.035, '#3a2a22');
  b.pill(-0.26, 0.24, 0, 0.09, 0.26, 0.09, coat, { turn: [0, 0, 58] });
  b.ball(-0.37, 0.31, 0, 0.08, 0.08, 0.08, '#f6efe6');
}

type BirdLook = {
  body: string;
  belly: string;
  wing: string;
  beak: string;
  legs: string;
  size: number;
  /** Extra marks: thrush spots, hawk bars, blue tit cap and cheeks, heron neck. */
  kind: 'thrush' | 'bluetit' | 'hawk' | 'heron';
};

function bird(b: Bench, look: BirdLook) {
  const s = look.size;
  const heron = look.kind === 'heron';
  const legTop = heron ? 0.3 : 0.1;
  const bodyY = legTop + 0.1 * s;
  for (const z of [-0.035, 0.035])
    b.disc(0.0, legTop / 2, z, 0.018, legTop, 0.018, look.legs);
  b.ball(-0.02, bodyY, 0, 0.3 * s, 0.2 * s, 0.18 * s, look.body, {
    rough: 0.8,
  });
  b.ball(
    0.04 * s,
    bodyY - 0.02 * s,
    0.0,
    0.2 * s,
    0.15 * s,
    0.17 * s,
    look.belly,
    {
      rough: 0.9,
    },
  );
  for (const z of [-1, 1])
    b.ball(
      -0.05 * s,
      bodyY + 0.02 * s,
      z * 0.08 * s,
      0.24 * s,
      0.11 * s,
      0.05 * s,
      look.wing,
      {
        turn: [0, 0, 12],
      },
    );
  b.box(
    -0.2 * s,
    bodyY + 0.02 * s,
    0,
    0.16 * s,
    0.03 * s,
    0.09 * s,
    look.wing,
    {
      turn: [0, 0, heron ? 10 : 24],
    },
  );
  const head: V3 = heron
    ? [0.16, bodyY + 0.28, 0]
    : [0.13 * s, bodyY + 0.1 * s, 0];
  if (heron) {
    b.solids.push(
      stick(
        [0.06, bodyY + 0.04, 0],
        [head[0], head[1] - 0.03, 0],
        0.05,
        look.body,
      ),
    );
    b.box(head[0] - 0.08, head[1] + 0.02, 0, 0.12, 0.015, 0.015, INK, {
      turn: [0, 0, -16],
    });
  }
  const hs = heron ? 0.1 : 0.13 * s;
  b.ball(head[0], head[1], 0, hs, hs * 0.95, hs * 0.9, look.body, {
    rough: 0.8,
  });
  const beakLong = heron ? 0.16 : look.kind === 'hawk' ? 0.07 : 0.06 * s;
  b.cone(
    head[0] + hs / 2 + beakLong / 2 - 0.01,
    head[1] - 0.005,
    0,
    beakLong * 0.42,
    beakLong,
    beakLong * 0.4,
    look.beak,
    {
      turn: [0, 0, look.kind === 'hawk' ? -110 : -90],
    },
  );
  for (const z of [-1, 1]) {
    b.ball(
      head[0] + hs * 0.18,
      head[1] + hs * 0.12,
      z * hs * 0.4,
      0.028,
      0.03,
      0.02,
      INK,
      {
        rough: 0.2,
      },
    );
    if (look.kind === 'bluetit')
      b.ball(
        head[0] + hs * 0.05,
        head[1] - hs * 0.1,
        z * hs * 0.32,
        hs * 0.5,
        hs * 0.4,
        hs * 0.3,
        '#ffffff',
      );
  }
  if (look.kind === 'bluetit')
    b.ball(
      head[0] - 0.005,
      head[1] + hs * 0.3,
      0,
      hs * 0.9,
      hs * 0.45,
      hs * 0.85,
      '#2f6fb0',
    );
  if (look.kind === 'thrush')
    for (const [x, y, z] of [
      [0.1, 0.0, 0.05],
      [0.08, -0.04, -0.04],
      [0.12, -0.05, 0.03],
      [0.06, 0.03, -0.06],
    ] as const)
      b.ball(x * s, bodyY + y * s, z * s, 0.03, 0.03, 0.02, '#5a3e24');
  if (look.kind === 'hawk')
    for (const y of [0.02, -0.03])
      b.box(0.11 * s, bodyY + y * s, 0, 0.02, 0.015, 0.13 * s, '#8b6a50');
}

const BIRDS: Record<string, BirdLook> = {
  thrush: {
    body: '#8d6b45',
    belly: '#f2e2c0',
    wing: '#7a5a38',
    beak: '#e39a2d',
    legs: '#c07a1f',
    size: 1.1,
    kind: 'thrush',
  },
  bluetit: {
    body: '#3f86c4',
    belly: '#f3d23a',
    wing: '#3576b0',
    beak: '#3a3a3a',
    legs: '#5d6b7a',
    size: 0.95,
    kind: 'bluetit',
  },
  hawk: {
    body: '#6b5140',
    belly: '#efe2cc',
    wing: '#5a4232',
    beak: '#e3b02d',
    legs: '#e3b02d',
    size: 1.45,
    kind: 'hawk',
  },
  heron: {
    body: '#8299ab',
    belly: '#e9eef2',
    wing: '#6f8597',
    beak: '#e39a2d',
    legs: '#c07a1f',
    size: 1.3,
    kind: 'heron',
  },
};

const FIGURES: Record<string, (b: Bench) => void> = {
  clover,
  grass,
  berries,
  oak,
  pondweed,
  snail,
  caterpillar,
  tadpole,
  larva,
  rabbit,
  fox,
};
const inWater = (id: string) => ['pondweed', 'tadpole', 'larva'].includes(id);

function figure(id: string): Solid[] {
  const b = bench();
  if (id in BIRDS) bird(b, BIRDS[id]);
  else FIGURES[id](b);
  return b.solids;
}

/* ---------- Bramble the hedgehog, about 0.6 m long, facing +x ---------- */

function bramble(): Solid[] {
  const b = bench();
  const spine = ['#4f3420', '#86603c', '#5e3f26'];
  b.ball(-0.06, 0.28, 0, 0.78, 0.52, 0.62, '#6b4a2f', { rough: 0.95 });
  // Spines fan out of the dome and sweep backwards.
  let n = 0;
  for (const u of [-0.32, -0.14, 0.04])
    for (const phi of [-62, -22, 22, 62]) {
      const p = (phi * Math.PI) / 180;
      const at: V3 = [
        -0.06 + u,
        0.28 + Math.cos(p) * 0.26 * Math.sqrt(1 - (u / 0.42) ** 2),
        Math.sin(p) * 0.31 * Math.sqrt(1 - (u / 0.42) ** 2),
      ];
      const dir: V3 = [-0.7 + u, Math.cos(p), Math.sin(p)];
      const tip: V3 = [
        at[0] + dir[0] * 0.14,
        at[1] + dir[1] * 0.14,
        at[2] + dir[2] * 0.14,
      ];
      const rod = stick(at, tip, 0.1, spine[n++ % 3]);
      b.solids.push({
        ...rod,
        shape: 'cone',
        size: [0.1, 0.2, 0.1],
        rough: 0.9,
      });
    }
  for (const z of [-0.14, 0, 0.14]) {
    const at: V3 = [-0.42, 0.26, z];
    b.solids.push({
      ...stick(at, [-0.56, 0.2, z * 1.3], 0.1, spine[n++ % 3]),
      shape: 'cone',
      size: [0.1, 0.18, 0.1],
    });
  }
  b.ball(0.24, 0.22, 0, 0.32, 0.3, 0.34, '#f0d9b5', { rough: 0.9 });
  b.cone(0.43, 0.2, 0, 0.16, 0.2, 0.15, '#f0d9b5', { turn: [0, 0, -90] });
  b.ball(0.535, 0.2, 0, 0.06, 0.055, 0.06, INK, { rough: 0.25 });
  for (const z of [-1, 1]) {
    b.ball(0.35, 0.3, z * 0.1, 0.07, 0.08, 0.05, INK, { rough: 0.15 });
    b.ball(0.37, 0.32, z * 0.12, 0.025, 0.025, 0.02, '#ffffff', { glow: 0.25 });
    b.ball(0.2, 0.39, z * 0.13, 0.08, 0.08, 0.05, '#c99b74');
    b.ball(0.22, 0.03, z * 0.14, 0.11, 0.06, 0.09, '#c99b74');
    b.ball(-0.24, 0.03, z * 0.15, 0.11, 0.06, 0.09, '#c99b74');
  }
  // A green keeper's scarf and an acorn-cup hat.
  b.ring(0.14, 0.22, 0, 0.4, 0.07, 0.44, '#2e8b57', { turn: [0, 0, 90] });
  b.box(0.17, 0.12, 0.2, 0.06, 0.14, 0.03, '#2e8b57', { turn: [0, 0, 14] });
  b.ball(0.2, 0.47, 0, 0.26, 0.13, 0.26, '#b07d45', { rough: 0.95 });
  b.disc(0.2, 0.55, 0, 0.03, 0.08, 0.03, '#6b4a2e');
  return b.solids;
}

/* ---------- The meadow ---------- */

function meadow(b: Bench) {
  // Turf.
  b.box(0, -0.1, 0, 9.6, 0.2, 6.4, '#7a5a3a');
  b.box(0, -0.02, 0, 9.64, 0.08, 6.44, GRASS, { rough: 0.95 });
  // Distant hills, so the sky is never empty.
  b.ball(-4, -0.5, -6, 7, 3, 3, '#c3e0bf', { castShadow: false });
  b.ball(1.5, -0.6, -6.8, 8, 3.4, 3, '#b4d8a8', { castShadow: false });
  b.ball(5.6, -0.5, -5.6, 6, 2.6, 3, '#a3cf95', { castShadow: false });
  // Two soft clouds.
  for (const [x, y, z, s] of [
    [-0.6, 3.0, -5, 1],
    [2.4, 3.3, -5.4, 0.8],
  ] as const) {
    b.ball(x, y, z, 1.1 * s, 0.5 * s, 0.5 * s, '#ffffff', {
      castShadow: false,
    });
    b.ball(x + 0.5 * s, y + 0.18 * s, z, 0.8 * s, 0.6 * s, 0.5 * s, '#ffffff', {
      castShadow: false,
    });
    b.ball(x - 0.5 * s, y - 0.04, z, 0.7 * s, 0.4 * s, 0.45 * s, '#f6fbff', {
      castShadow: false,
    });
  }
  // The berry hedge along the back.
  for (let i = 0; i < 5; i++) {
    const x = -1.9 + i * 1.0;
    b.ball(
      x,
      0.42,
      -2.5 + (i % 2) * 0.12,
      1.25,
      0.95,
      0.8,
      i % 2 ? '#4f8a3c' : LEAF_DARK,
      {
        rough: 0.95,
      },
    );
  }
  for (const [x, y, z] of [
    [-2.1, 0.55, -2.08],
    [-1.5, 0.75, -2.12],
    [-0.8, 0.5, -2.06],
    [-0.1, 0.7, -2.0],
    [0.6, 0.45, -2.1],
    [1.2, 0.8, -2.06],
    [1.8, 0.55, -2.0],
    [2.3, 0.7, -2.12],
  ] as const)
    b.ball(x, y, z, 0.12, 0.12, 0.12, BERRY, { rough: 0.4 });
  // The old oak tree behind the pond, on the right.
  const [ox, oz] = [3.7, -3.0];
  b.disc(ox, 0.9, oz, 0.42, 1.8, 0.42, '#6b4a2e', { taper: 0.6 });
  b.solids.push(
    stick([ox, 1.4, oz], [ox - 0.6, 2.1, oz + 0.1], 0.12, '#6b4a2e'),
  );
  b.ball(ox + 0.4, 2.3, oz - 0.1, 1.5, 1.2, 1.3, '#5e7d30', { rough: 0.95 });
  b.ball(ox - 0.5, 2.4, oz + 0.1, 1.4, 1.1, 1.2, '#6f8f3a', { rough: 0.95 });
  b.ball(ox, 2.95, oz - 0.05, 1.3, 1.0, 1.2, '#7f9f44', { rough: 0.95 });
  b.ball(ox - 0.8, 1.95, oz + 0.4, 0.1, 0.12, 0.1, '#9c6b2f');
  b.ball(ox - 0.8, 2.01, oz + 0.4, 0.11, 0.05, 0.11, '#6b4a2e');
  // The pond on the right, with stones, lily pads and reeds.
  b.disc(3.6, 0.03, -1.1, 2.2, 0.04, 1.5, '#2f6f8f');
  b.disc(3.6, 0.06, -1.1, 2.1, 0.04, 1.4, WATER, { clear: 0.3, rough: 0.1 });
  b.ring(3.4, 0.09, -1.0, 0.6, 0.015, 0.4, '#d8f1fb', {
    clear: 0.4,
    motion: 'pulse',
    castShadow: false,
  });
  for (const [x, z] of [
    [2.7, -0.6],
    [4.3, -0.5],
    [2.5, -1.4],
  ] as const)
    b.ball(x, 0.07, z, 0.3, 0.16, 0.24, '#8c8a80');
  b.disc(3.9, 0.09, -1.3, 0.34, 0.015, 0.3, '#4f9a54');
  b.ball(3.9, 0.12, -1.3, 0.1, 0.07, 0.1, '#f7a8a0');
  for (const [x, z, h] of [
    [4.5, -1.6, 0.9],
    [4.65, -1.4, 0.75],
    [4.35, -1.75, 0.65],
  ] as const) {
    b.disc(x, h / 2, z, 0.025, h, 0.025, '#5f8f3a', { motion: 'sway' });
    b.pill(x, h - 0.08, z, 0.06, 0.18, 0.06, '#7a4f2c', { motion: 'sway' });
  }
  // Meadow flowers.
  flower(b, -2.6, 2.2, '#f7a8a0', 0.9);
  flower(b, 1.4, 2.1, '#ffd86b', 0.9);
  flower(b, 2.9, 1.5, '#ffffff', 0.9);
}

/* ---------- Cards, arrows and badges ---------- */

/*
 * Every name, card and sign prints at least LETTERS tall (0.035 of the camera
 * distance), so it reads at 10 px or more on a 390 px phone. Plaques are wide
 * enough that the longest one-word name (Caterpillar) or state (Stays same)
 * never has to shrink, and grow a line for each longer name that wraps.
 */
const DISTANCE = 5.7;
const LETTERS = 0.2;
const PLAQUE_W = 1.28;
const lineCount = (text: string) =>
  text.split('\n').reduce((n, part) => n + (part.length > 11 ? 2 : 1), 0);
const plaqueHigh = (lines: number) => 0.08 + lines * 0.24;
/** Flat picture row (58 top, 162 bottom) to a plaque height in the meadow. */
const rowY = (y: number) => 0.78 + ((162 - y) / 104) * 1.27;

type CardLook = 'plain' | 'lit' | 'faded';

function stake(
  b: Bench,
  key: string,
  id: string,
  [x, y, z]: V3,
  look: CardLook,
  text: string,
  lines = lineCount(text),
) {
  const h = plaqueHigh(lines);
  const board =
    look === 'lit' ? '#fff3c4' : look === 'faded' ? '#e6ecef' : '#fff8ec';
  const frame = look === 'lit' ? GOLD : look === 'faded' ? '#8a9aa6' : WOOD;
  // A stake standing behind another card uses two posts at its ends, clear of
  // the card in front.
  const posts = z < 0 ? [-0.5, 0.5] : [0];
  posts.forEach((dx, i) =>
    b.disc(
      x + dx,
      (y - h / 2) / 2,
      z - 0.04,
      0.07,
      y - h / 2,
      0.07,
      '#7b5233',
      {
        id: `${key}-post${i}`,
      },
    ),
  );
  b.box(x, y, z - 0.035, PLAQUE_W + 0.08, h + 0.08, 0.06, frame, {
    id: `${key}-frame`,
    glow: look === 'lit' ? 0.25 : 0,
  });
  b.box(x, y, z, PLAQUE_W, h, 0.05, board, {
    id: `${key}-board`,
    rough: 0.85,
    print: {
      text,
      letters: LETTERS,
      ink: look === 'faded' ? '#5d7687' : INK,
    },
  });
  const top = y + h / 2 + 0.04;
  b.disc(
    x,
    top + 0.03,
    z - 0.02,
    0.7,
    0.06,
    0.44,
    inWater(id) ? WATER : GRASS_DARK,
    {
      id: `${key}-base`,
      clear: inWater(id) ? 0.25 : 0,
      rough: inWater(id) ? 0.15 : 0.9,
    },
  );
  const fig = place(
    figure(id),
    [x, top + (inWater(id) ? 0.02 : 0.06), z - 0.02],
    1.1,
    -24,
  );
  b.solids.push(
    ...fig.map((solid, i) => ({
      ...solid,
      id: `${key}-${id}-${i}`,
      ...(look === 'faded' ? { clear: 0.6, motion: undefined } : {}),
    })),
  );
  return h;
}

function arrow(
  b: Bench,
  from: V3,
  to: V3,
  color: string,
  {
    glow = 0,
    dashed = false,
    key,
  }: { glow?: number; dashed?: boolean; key: string },
) {
  const d: V3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const length = Math.hypot(...d) || 1;
  const u: V3 = [d[0] / length, d[1] / length, d[2] / length];
  const head = 0.2;
  const neck: V3 = [
    to[0] - u[0] * head,
    to[1] - u[1] * head,
    to[2] - u[2] * head,
  ];
  const pieces = dashed ? 3 : 1;
  for (let i = 0; i < pieces; i++) {
    const a = i / pieces;
    const e = dashed ? (i + 0.6) / pieces : 1;
    const p = (t: number): V3 => [
      from[0] + (neck[0] - from[0]) * t,
      from[1] + (neck[1] - from[1]) * t,
      from[2] + (neck[2] - from[2]) * t,
    ];
    b.solids.push(
      stick(p(a), p(e), 0.055, color, {
        glow,
        id: `${key}-shaft${i}`,
        castShadow: false,
      }),
    );
  }
  const tip = stick(neck, to, 0.16, color, {
    glow,
    id: `${key}-head`,
    castShadow: false,
  });
  b.solids.push({ ...tip, shape: 'cone' });
}

/** Where an arrow leaves or meets a card, trimmed to the plaque's edge. */
function trim(at: V3, toward: V3, extra = 0): V3 {
  const dx = toward[0] - at[0];
  const dy = toward[1] - at[1];
  const far = Math.hypot(dx, dy) || 1;
  const ux = dx / far;
  const uy = dy / far;
  const r = 1 / Math.hypot(ux / (PLAQUE_W / 2 + 0.08), uy / 0.38) + extra;
  return [at[0] + ux * r, at[1] + uy * r, at[2] + 0.06];
}

function badge(
  b: Bench,
  key: string,
  [x, y, z]: V3,
  way: string,
  solved: boolean,
) {
  const color = solved ? SOLVED : NAVY;
  b.disc(x, y, z, 0.32, 0.05, 0.32, color, {
    id: `${key}-badge`,
    turn: [0, 90],
    castShadow: false,
  });
  b.ring(x, y, z + 0.005, 0.34, 0.03, 0.34, '#ffffff', {
    id: `${key}-badge-rim`,
    turn: [0, 90],
    castShadow: false,
  });
  if (way === 'same')
    for (const dy of [-0.035, 0.035])
      b.box(x, y + dy, z + 0.035, 0.16, 0.04, 0.02, '#ffffff', {
        id: `${key}-mark${dy > 0 ? 1 : 0}`,
        castShadow: false,
      });
  else {
    const up = way === 'up' ? 1 : -1;
    b.cone(x, y + up * 0.045, z + 0.035, 0.16, 0.1, 0.03, '#ffffff', {
      id: `${key}-mark1`,
      turn: [0, 0, up > 0 ? 0 : 180],
      castShadow: false,
    });
    b.box(x, y - up * 0.04, z + 0.035, 0.06, 0.09, 0.02, '#ffffff', {
      id: `${key}-mark0`,
      castShadow: false,
    });
  }
}

const SCENE = {
  sky: '#bfe4f7',
  horizon: '#f3fbf4',
  lighting: 'day' as const,
  sun: [2.5, 5, 3] as const,
  shadowSpan: 4.5,
};

function keeper(b: Bench, solved: boolean) {
  b.solids.push(...place(bramble(), [-2.5, 0.04, 1.3], 1.05, -38));
  // The acorn Bramble keeps for every finished level.
  if (solved) {
    b.ball(-1.95, 0.1, 1.75, 0.14, 0.17, 0.14, '#c08a3e', {
      id: 'acorn',
      glow: 0.2,
    });
    b.ball(-1.95, 0.19, 1.75, 0.16, 0.07, 0.16, '#6b4a2e', { id: 'acorn-cup' });
  }
  // Front signs stand nearer the camera, so slightly smaller letters still
  // read as large as the plaques. This one keeps clear of the learner's cards.
  sign(b, [2.7, 0.4, 0.95], [1.14, 0.27], 'Not to scale', {
    letters: 0.18,
  });
  b.disc(2.7, 0.14, 0.91, 0.05, 0.28, 0.05, WOOD);
}

/** The diagram is built along x, then turned to face the starting camera. */
const FACE = 25;
function show(world: Bench, diagram: Bench): Model3D {
  return {
    ...SCENE,
    solids: [...world.solids, ...place(diagram.solids, [0, 0, 0.1], 1, FACE)],
    focus: [0.2, 1.2, 0.3],
    distance: DISTANCE,
  };
}

/* ---------- Chain mode ---------- */

function chainScene({ setup, outcome }: ModelProps): Model3D {
  const world = bench();
  meadow(world);
  const b = bench();
  keeper(b, outcome === 'solved');
  const tested = outcome !== 'none';
  const order = chainOf(setup);
  const step = order.length === 4 ? 1.76 : 2.2;
  const xOf = (i: number) => (i - (order.length - 1) / 2) * step;
  const lines = Math.max(...order.map((id) => lineCount(LIVING[id].name)));
  const h = plaqueHigh(lines);
  const good = order.map((id, i) =>
    i === 0
      ? LIVING[id].eats.length === 0
      : LIVING[id].eats.includes(order[i - 1]),
  );
  const reached =
    good.indexOf(false) === -1 ? order.length : good.indexOf(false);
  const y = 0.95;
  order.forEach((id, i) => {
    const x = xOf(i);
    stake(
      b,
      `s${i}`,
      id,
      [x, y, 0],
      tested && i < reached ? 'lit' : 'plain',
      LIVING[id].name,
      lines,
    );
    if (i > 0) {
      const lit = tested && i < reached;
      arrow(
        b,
        [xOf(i - 1) + PLAQUE_W / 2 + 0.04, y, 0.06],
        [x - PLAQUE_W / 2 - 0.06, y, 0.06],
        lit ? GOLD : INK,
        { glow: lit ? 0.35 : 0, dashed: tested && i >= reached, key: `a${i}` },
      );
    }
  });
  // Sunlight supplies the producer; it is not a feeding arrow.
  const sx = xOf(0);
  const sun: V3 = [sx, 2.62, -0.2];
  b.ball(...sun, 0.42, 0.42, 0.42, '#ffc933', {
    glow: 0.8,
    castShadow: false,
    id: 'sun',
  });
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 * Math.PI) / 180;
    b.cone(
      sun[0] + Math.cos(a) * 0.36,
      sun[1] + Math.sin(a) * 0.36,
      sun[2],
      0.08,
      0.14,
      0.04,
      '#f4a81c',
      {
        turn: [0, 0, i * 45 - 90],
        glow: 0.4,
        castShadow: false,
      },
    );
  }
  sign(b, [sx + 1.12, 2.62, -0.2], [1.0, 0.32], 'Sunlight', {
    letters: LETTERS,
  });
  if (tested && good[0])
    for (const dx of [-0.16, 0, 0.16])
      b.solids.push(
        stick(
          [sx + dx * 0.7, sun[1] - 0.25, -0.15],
          [sx + dx * 1.6, y + h / 2 + 0.75, -0.05],
          0.06,
          '#f4b52c',
          {
            glow: 0.6,
            clear: 0.35,
            castShadow: false,
            id: `beam${dx}`,
          },
        ),
      );
  sign(b, [0, 0.46, 1.4], [1.8, 0.5], 'Each arrow means\n“is eaten by”', {
    letters: 0.18,
  });
  b.disc(-0.6, 0.1, 1.36, 0.05, 0.2, 0.05, WOOD);
  b.disc(0.6, 0.1, 1.36, 0.05, 0.2, 0.05, WOOD);
  return show(world, b);
}

/* ---------- Web modes: feeding roles and predictions ---------- */

const DIET: Record<string, string> = {
  plants: 'Herbivore',
  animals: 'Carnivore',
  both: 'Omnivore',
};
const HUNT: Record<string, string> = {
  predator: 'Predator',
  prey: 'Prey',
  both: 'Predator and prey',
};
const WAY: Record<string, string> = {
  up: 'Goes up',
  same: 'Stays same',
  down: 'Goes down',
};

function webScene({ level, setup, outcome }: ModelProps): Model3D {
  const world = bench();
  meadow(world);
  const b = bench();
  keeper(b, outcome === 'solved');
  const solved = outcome === 'solved';
  const web = items(level.goal.web);
  const feeding = links(level);
  const plants = web.filter((id) => LIVING[id].eats.length === 0);
  const eaters = web.filter((id) => LIVING[id].eats.length > 0);
  const top = eaters.filter((id) => !feeding.some(([food]) => food === id));
  const middle = eaters.filter((id) => !top.includes(id));
  // The same columns as the flat picture, so every arrow runs left to right.
  const columns = [
    plants,
    ...(middle.length > 1 ? middle.map((id) => [id]) : [middle]),
    top,
  ].filter((column) => column.length);
  const clear = plants.length > 1 && middle.length > 1;
  const at = new Map<string, V3>();
  // Columns spread wider when there are four, so every arrow keeps a shaft.
  const half = columns.length >= 4 ? 2.85 : 2.45;
  columns.forEach((column, i) => {
    const x =
      columns.length === 1 ? 0 : -half + (i * 2 * half) / (columns.length - 1);
    column.forEach((id, n) =>
      at.set(id, [
        x,
        rowY(
          column.length > 1
            ? 58 + n * 104
            : i === 1 && plants.length > 1
              ? clear
                ? 58
                : top.length > 1
                  ? 92
                  : 110
              : 110,
        ),
        // In a column of two, the upper stake stands just behind the lower one.
        column.length > 1 ? (n === 0 ? -0.14 : 0.1) : 0,
      ]),
    );
  });
  const predicting = level.mode === 'predict';
  for (const id of web) {
    const p = at.get(id) ?? [0, 1, 0];
    const way = setup[id];
    const active = id === level.goal.animal || id === level.goal.animal2;
    const gone = id === level.goal.gone;
    const text =
      way !== undefined
        ? `${LIVING[id].name}\n${WAY[String(way)]}`
        : gone
          ? `${LIVING[id].name}\nGone`
          : LIVING[id].name;
    const h = stake(
      b,
      id,
      id,
      p,
      active ? 'lit' : gone ? 'faded' : 'plain',
      text,
    );
    if (predicting && way !== undefined)
      badge(
        b,
        id,
        [p[0] + PLAQUE_W / 2 - 0.08, p[1] + h / 2 + 0.36, p[2] + 0.1],
        String(way),
        solved,
      );
  }
  feeding.forEach(([food, eater]) => {
    const a = at.get(food) ?? [0, 0, 0];
    const e = at.get(eater) ?? [0, 0, 0];
    arrow(b, trim(a, e), trim(e, a, 0.04), INK, { key: `${food}-${eater}` });
  });
  if (level.goal.gone !== undefined)
    sign(
      b,
      [0, 0.4, 1.4],
      [1.8, 0.3],
      `${LIVING[level.goal.gone].name}: gone`,
      {
        letters: 0.18,
        board: '#fde8e4',
      },
    );
  else {
    // The learner's card for each animal, on a board at the front.
    const animals = [level.goal.animal, level.goal.animal2].filter(
      (id): id is string => typeof id === 'string',
    );
    animals.forEach((id, i) => {
      const x = (i - (animals.length - 1) / 2) * 1.8;
      const diet = DIET[String(setup[`diet${i + 1}`])] ?? '?';
      const hunt = HUNT[String(setup[`hunt${i + 1}`])] ?? '?';
      sign(
        b,
        [x, 0.46, 1.4],
        [1.66, 0.72],
        `${LIVING[id].name}’s card\n${diet}\n${hunt}`,
        {
          letters: 0.17,
          board: solved ? '#e2f4e6' : '#fff3c4',
          frame: solved ? SOLVED : GOLD,
        },
      );
      for (const side of [-0.6, 0.6])
        b.disc(x + side, 0.05, 1.36, 0.06, 0.1, 0.06, WOOD);
    });
  }
  return show(world, b);
}

export function model(props: ModelProps): Model3D {
  return props.level.mode === 'chain' ? chainScene(props) : webScene(props);
}
