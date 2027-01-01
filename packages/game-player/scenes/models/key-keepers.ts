import { CREATURES, GROUPS, caught, trays } from '@studytomy/game-engine/key-keepers';
import { items } from '@studytomy/game-engine/level';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { bookshelf, posts, room, sign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * The Key Keepers in 3D: a small nature museum on the night before it opens,
 * lit by brass pendant lamps under a moonlit window. Quill the porcupine
 * keeps the displays with a lantern and a brass key. Every exhibit is built
 * from its real features, so its legs can be counted, its wings seen and its
 * covering told apart: glossy moist skin, matte fur and feathers, scaly
 * ridges and hard shells. The models are all display size, not to scale.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];
type Finish = Parameters<Bench['box']>[7];

const INK = '#172b3a';
const BRASS = '#c9a227';
const WOOD = '#7b5b36';
const NAVY = '#01304c';
const CREAM = '#fff8ec';

/** A pill (or a cone) laid from one point to another, for legs and fronds. */
function limb(
  b: Bench,
  from: V3,
  to: V3,
  width: number,
  color: string,
  finish: Finish = {},
  { depth = width, cone = false } = {},
) {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const length = Math.hypot(dx, dy, dz);
  const flat = Math.hypot(dx, dz);
  const tilt = (Math.atan2(flat, dy) * 180) / Math.PI;
  const yaw = flat > 1e-6 ? (Math.atan2(dz, -dx) * 180) / Math.PI : 0;
  (cone ? b.cone : b.pill)(
    (from[0] + to[0]) / 2,
    (from[1] + to[1]) / 2,
    (from[2] + to[2]) / 2,
    width,
    cone ? length : length + width,
    depth,
    color,
    { turn: [yaw, 0, tilt], ...finish },
  );
}

/** A dark eye with a small shine. */
function eye(b: Bench, id: string, x: number, y: number, z: number, s: number) {
  b.ball(x, y, z, s, s, s, INK, { id, rough: 0.15 });
  b.ball(
    x + s * 0.25,
    y + s * 0.25,
    z + Math.sign(z || 1) * s * 0.3,
    s * 0.35,
    s * 0.35,
    s * 0.35,
    '#ffffff',
    { id: `${id}s`, glow: 0.3 },
  );
}

/* ---------- The exhibits. Each stands on y = 0, about half a metre long. ---------- */

const FEATHER = { rough: 0.95 };
const FUR = { rough: 1 };
const MOIST = { rough: 0.12 };
const SCALY = { rough: 0.42 };
const SHELL = { rough: 0.28 };

function robin(b: Bench, n: string) {
  const back = '#7d6247';
  const breast = CREATURES.robin.colour;
  b.ball(0, 0.2, 0, 0.34, 0.24, 0.22, back, { id: `${n}body`, ...FEATHER });
  b.ball(0.07, 0.18, 0, 0.22, 0.19, 0.2, breast, {
    id: `${n}breast`,
    ...FEATHER,
  });
  b.ball(0.16, 0.32, 0, 0.17, 0.16, 0.15, back, { id: `${n}head`, ...FEATHER });
  b.ball(0.2, 0.29, 0, 0.11, 0.11, 0.15, breast, {
    id: `${n}face`,
    ...FEATHER,
  });
  b.cone(0.27, 0.315, 0, 0.035, 0.07, 0.035, '#3a2a1e', {
    id: `${n}beak`,
    turn: [0, 0, -90],
  });
  for (const side of [-1, 1]) {
    eye(b, `${n}eye${side}`, 0.21, 0.335, side * 0.065, 0.032);
    b.ball(-0.03, 0.22, side * 0.1, 0.24, 0.13, 0.05, '#5e4630', {
      id: `${n}wing${side}`,
      turn: [0, 0, 12],
      ...FEATHER,
    });
    limb(
      b,
      [0.02, 0.1, side * 0.04],
      [0.04, 0.005, side * 0.045],
      0.018,
      '#8a6a50',
      { id: `${n}leg${side}` },
    );
  }
  b.box(-0.21, 0.24, 0, 0.16, 0.03, 0.08, '#5e4630', {
    id: `${n}tail`,
    turn: [0, 0, 22],
  });
}

function penguin(b: Bench, n: string) {
  const dark = '#2a3a4a';
  b.ball(0, 0.25, 0, 0.24, 0.42, 0.22, CREATURES.penguin.colour, {
    id: `${n}body`,
    ...FEATHER,
  });
  b.ball(0.05, 0.23, 0, 0.17, 0.34, 0.17, '#f4f1e8', {
    id: `${n}belly`,
    ...FEATHER,
  });
  b.ball(0.01, 0.48, 0, 0.17, 0.16, 0.16, dark, { id: `${n}head`, ...FEATHER });
  b.cone(0.11, 0.47, 0, 0.035, 0.08, 0.035, '#e8953a', {
    id: `${n}beak`,
    turn: [0, 0, -90],
  });
  for (const side of [-1, 1]) {
    b.ball(0.05, 0.47, side * 0.065, 0.05, 0.03, 0.03, '#f2b01e', {
      id: `${n}cheek${side}`,
    });
    eye(b, `${n}eye${side}`, 0.06, 0.505, side * 0.06, 0.03);
    b.ball(0, 0.28, side * 0.12, 0.08, 0.26, 0.04, dark, {
      id: `${n}flipper${side}`,
      turn: [0, side * 8, 14],
      ...FEATHER,
    });
    limb(
      b,
      [0.02, 0.07, side * 0.05],
      [0.03, 0.02, side * 0.05],
      0.03,
      '#e8953a',
      {
        id: `${n}leg${side}`,
      },
    );
    b.ball(0.05, 0.012, side * 0.05, 0.08, 0.025, 0.05, '#e8953a', {
      id: `${n}foot${side}`,
    });
  }
}

function frog(b: Bench, n: string) {
  const skin = CREATURES.frog.colour;
  const light = '#6fb159';
  b.ball(0, 0.13, 0, 0.34, 0.19, 0.26, skin, { id: `${n}body`, ...MOIST });
  b.ball(0.05, 0.1, 0, 0.26, 0.12, 0.22, '#d9e8b4', {
    id: `${n}belly`,
    ...MOIST,
  });
  for (const side of [-1, 1]) {
    b.ball(0.1, 0.235, side * 0.07, 0.085, 0.085, 0.085, light, {
      id: `${n}bulge${side}`,
      ...MOIST,
    });
    b.ball(0.12, 0.25, side * 0.09, 0.05, 0.04, 0.045, '#f2c94c', {
      id: `${n}iris${side}`,
      rough: 0.1,
    });
    b.ball(0.135, 0.252, side * 0.1, 0.035, 0.022, 0.03, INK, {
      id: `${n}pupil${side}`,
      rough: 0.1,
    });
    // Folded back leg: thigh, then the long foot along the ground.
    b.ball(-0.08, 0.09, side * 0.13, 0.2, 0.1, 0.08, light, {
      id: `${n}thigh${side}`,
      turn: [0, 0, 10],
      ...MOIST,
    });
    limb(
      b,
      [-0.02, 0.02, side * 0.16],
      [-0.2, 0.015, side * 0.18],
      0.04,
      light,
      { id: `${n}foot${side}`, ...MOIST },
    );
    // Front leg.
    limb(b, [0.1, 0.09, side * 0.09], [0.15, 0.01, side * 0.12], 0.035, light, {
      id: `${n}arm${side}`,
      ...MOIST,
    });
  }
  b.ball(-0.04, 0.215, 0.03, 0.05, 0.02, 0.04, '#35662b', { id: `${n}spot1` });
  b.ball(-0.1, 0.19, -0.05, 0.04, 0.02, 0.04, '#35662b', { id: `${n}spot2` });
}

/** Newts and lizards share a long shape; skin, ridges and feet tell them apart. */
function longBody(b: Bench, n: string, scaly: boolean) {
  const skin = scaly ? CREATURES.lizard.colour : CREATURES.newt.colour;
  const dark = scaly ? '#46602e' : '#5d5126';
  const finish = scaly ? SCALY : MOIST;
  b.pill(0, 0.085, 0, 0.1, 0.36, 0.09, skin, {
    id: `${n}body`,
    turn: [0, 0, 90],
    ...finish,
  });
  if (!scaly)
    b.pill(0, 0.065, 0, 0.075, 0.3, 0.085, '#e58a3a', {
      id: `${n}belly`,
      turn: [0, 0, 90],
      ...MOIST,
    });
  b.ball(0.2, 0.095, 0, 0.13, 0.075, 0.085, skin, {
    id: `${n}head`,
    ...finish,
  });
  b.cone(
    -0.32,
    0.08,
    0,
    scaly ? 0.07 : 0.08,
    0.32,
    scaly ? 0.06 : 0.025,
    skin,
    {
      id: `${n}tail`,
      turn: [0, 0, 90],
      ...finish,
    },
  );
  if (scaly)
    for (let i = 0; i < 5; i++)
      b.cone(0.1 - i * 0.07, 0.14, 0, 0.03, 0.04, 0.03, dark, {
        id: `${n}ridge${i}`,
        sides: 4,
      });
  else
    for (const [x, z] of [
      [0.05, 0.03],
      [-0.07, -0.03],
    ])
      b.ball(x, 0.128, z, 0.035, 0.015, 0.035, dark, { id: `${n}spot${x}` });
  for (const side of [-1, 1]) {
    eye(b, `${n}eye${side}`, 0.23, 0.115, side * 0.035, 0.026);
    for (const x of [0.11, -0.11])
      limb(
        b,
        [x, 0.075, side * 0.04],
        [x + 0.035, 0.008, side * 0.12],
        0.028,
        scaly ? dark : skin,
        { id: `${n}leg${x}${side}`, ...finish },
      );
  }
}

function snake(b: Bench, n: string) {
  const skin = CREATURES.snake.colour;
  const dark = '#5c451f';
  // One long body in an S on the ground, tapering to the tail, neck raised.
  const count = 12;
  const at = (t: number): V3 => [
    -0.3 + t * 0.52,
    0.04 + Math.max(0, t - 0.8) * 0.45,
    Math.sin(t * Math.PI * 2.2) * 0.09,
  ];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const s = 0.035 + t * 0.045;
    const [x, y, z] = at(t);
    b.ball(
      x,
      y + s / 2 - 0.02,
      z,
      s * 1.6,
      s,
      s * 1.2,
      i % 3 === 1 ? dark : skin,
      {
        id: `${n}seg${i}`,
        ...SCALY,
      },
    );
  }
  const [hx, hy, hz] = at(1);
  b.ball(hx + 0.07, hy + 0.05, hz, 0.13, 0.065, 0.09, skin, {
    id: `${n}head`,
    ...SCALY,
  });
  for (const side of [-1, 1])
    eye(b, `${n}eye${side}`, hx + 0.09, hy + 0.07, hz + side * 0.038, 0.022);
  b.box(hx + 0.16, hy + 0.04, hz, 0.07, 0.008, 0.015, '#a3160f', {
    id: `${n}tongue`,
  });
}

function trout(b: Bench, n: string) {
  // A small tank, so the fish is shown in water.
  b.box(0, 0.02, 0, 0.56, 0.04, 0.24, '#d9c08a', { id: `${n}sand` });
  b.box(0, 0.305, 0, 0.58, 0.02, 0.26, '#5a7f8f', {
    id: `${n}rim`,
    metal: true,
  });
  b.box(0, 0.17, 0, 0.56, 0.26, 0.24, '#7cc4e4', {
    id: `${n}water`,
    clear: 0.55,
    rough: 0.05,
    castShadow: false,
  });
  b.ball(0, 0.16, 0, 0.36, 0.13, 0.085, CREATURES.trout.colour, {
    id: `${n}body`,
    ...SCALY,
  });
  b.ball(0.02, 0.135, 0, 0.3, 0.075, 0.08, '#dbe6e2', {
    id: `${n}belly`,
    ...SCALY,
  });
  b.ball(0, 0.165, 0, 0.32, 0.03, 0.09, '#d98a9a', {
    id: `${n}stripe`,
    ...SCALY,
  });
  b.plate(-0.22, 0.16, 0, 0.12, 0.14, 0.012, '#4d7894', {
    id: `${n}tailfin`,
    outline: [
      [0.5, 0.1],
      [-0.5, 0.5],
      [-0.25, 0],
      [-0.5, -0.5],
      [0.5, -0.1],
    ],
  });
  b.plate(-0.01, 0.235, 0, 0.1, 0.06, 0.01, '#4d7894', {
    id: `${n}fin`,
    outline: [
      [-0.5, -0.5],
      [-0.1, 0.5],
      [0.5, -0.5],
    ],
  });
  for (const side of [-1, 1])
    eye(b, `${n}eye${side}`, 0.13, 0.18, side * 0.03, 0.022);
  for (const [x, y] of [
    [-0.06, 0.2],
    [0.03, 0.195],
    [-0.12, 0.18],
  ])
    b.ball(x, y, 0.035, 0.018, 0.018, 0.012, '#2f4a5c', { id: `${n}dot${x}` });
}

function fox(b: Bench, n: string) {
  const coat = CREATURES.fox.colour;
  const sock = '#4a2a18';
  b.ball(0, 0.2, 0, 0.32, 0.15, 0.14, coat, { id: `${n}body`, ...FUR });
  b.ball(0.12, 0.19, 0, 0.1, 0.12, 0.11, '#fff3e2', {
    id: `${n}chest`,
    ...FUR,
  });
  b.ball(0.19, 0.29, 0, 0.13, 0.12, 0.12, coat, { id: `${n}head`, ...FUR });
  b.cone(0.27, 0.27, 0, 0.07, 0.11, 0.065, coat, {
    id: `${n}snout`,
    turn: [0, 0, -90],
    ...FUR,
  });
  b.ball(0.32, 0.27, 0, 0.025, 0.025, 0.025, INK, { id: `${n}nose` });
  b.ball(-0.22, 0.18, 0, 0.24, 0.085, 0.09, coat, {
    id: `${n}tail`,
    turn: [0, 0, -22],
    ...FUR,
  });
  b.ball(-0.33, 0.13, 0, 0.07, 0.055, 0.06, '#fff3e2', {
    id: `${n}tailtip`,
    ...FUR,
  });
  for (const side of [-1, 1]) {
    b.cone(0.17, 0.37, side * 0.04, 0.05, 0.07, 0.035, sock, {
      id: `${n}ear${side}`,
    });
    eye(b, `${n}eye${side}`, 0.24, 0.31, side * 0.045, 0.026);
    for (const x of [0.11, -0.1])
      limb(b, [x, 0.15, side * 0.045], [x, 0.01, side * 0.045], 0.04, sock, {
        id: `${n}leg${x}${side}`,
        ...FUR,
      });
  }
}

/** Built facing the front, with its wings spread on a museum mount. */
function bat(b: Bench, n: string) {
  const fur = CREATURES.bat.colour;
  const wing = '#4d3a33';
  b.disc(0, 0.01, -0.04, 0.12, 0.02, 0.12, '#3a2a20', { id: `${n}base` });
  b.disc(0, 0.11, -0.04, 0.012, 0.2, 0.012, '#3a2a20', {
    id: `${n}mount`,
    metal: true,
  });
  b.ball(0, 0.31, 0, 0.11, 0.17, 0.1, fur, { id: `${n}body`, ...FUR });
  b.ball(0, 0.43, 0.01, 0.1, 0.09, 0.09, fur, { id: `${n}head`, ...FUR });
  for (const side of [-1, 1]) {
    b.cone(side * 0.03, 0.5, 0, 0.04, 0.07, 0.025, fur, {
      id: `${n}ear${side}`,
      turn: [0, 0, side * -12],
    });
    eye(b, `${n}eye${side}`, side * 0.022, 0.44, 0.05, 0.018);
    b.plate(side * 0.2, 0.33, -0.005, 0.32, 0.22, 0.008, wing, {
      id: `${n}wing${side}`,
      outline: (
        [
          [-0.5, 0.3],
          [0.05, 0.5],
          [0.5, 0.42],
          [0.36, -0.12],
          [0.16, 0.04],
          [0.02, -0.38],
          [-0.18, -0.12],
          [-0.5, -0.32],
        ] as const
      ).map(([x, y]) => [side * x, y] as const),
    });
    limb(
      b,
      [side * 0.03, 0.24, 0],
      [side * 0.04, 0.16, 0.01],
      0.018,
      '#3a2a20',
      { id: `${n}leg${side}` },
    );
  }
}

function bee(b: Bench, n: string) {
  const dark = '#2b2118';
  b.ball(-0.07, 0.15, 0, 0.2, 0.14, 0.14, CREATURES.bee.colour, {
    id: `${n}abdomen`,
    rough: 0.85,
  });
  for (const x of [-0.04, -0.11])
    b.ring(x, 0.15, 0, 0.135, 0.028, 0.135, dark, {
      id: `${n}band${x}`,
      turn: [0, 0, 90],
    });
  b.cone(-0.185, 0.15, 0, 0.025, 0.04, 0.025, dark, {
    id: `${n}sting`,
    turn: [0, 0, 90],
  });
  b.ball(0.06, 0.16, 0, 0.1, 0.1, 0.1, '#c98a1a', { id: `${n}thorax`, ...FUR });
  b.ball(0.13, 0.165, 0, 0.07, 0.075, 0.075, dark, {
    id: `${n}head`,
    rough: 0.3,
  });
  for (const side of [-1, 1]) {
    limb(b, [0.15, 0.19, side * 0.015], [0.2, 0.25, side * 0.04], 0.01, dark, {
      id: `${n}feeler${side}`,
    });
    b.ball(0.01, 0.235, side * 0.065, 0.17, 0.015, 0.09, '#d8eefa', {
      id: `${n}wing${side}`,
      turn: [side * 18, 0, 8],
      clear: 0.35,
      rough: 0.1,
    });
    // Six legs: three on each side of the thorax.
    for (const [i, x] of [0.03, 0.06, 0.09].entries())
      limb(
        b,
        [x, 0.12, side * 0.035],
        [x + (i - 1) * 0.05, 0.004, side * 0.1],
        0.014,
        dark,
        { id: `${n}leg${i}${side}` },
      );
  }
}

/** A leg in two parts, up to a knee and down to the ground. */
function bentLeg(
  b: Bench,
  id: string,
  hip: V3,
  knee: V3,
  foot: V3,
  width: number,
  color: string,
  finish: Finish = {},
) {
  limb(b, hip, knee, width, color, { id: `${id}a`, ...finish });
  limb(b, knee, foot, width * 0.85, color, { id: `${id}b`, ...finish });
}

function ant(b: Bench, n: string) {
  const body = CREATURES.ant.colour;
  const finish = { rough: 0.3 };
  b.ball(-0.13, 0.1, 0, 0.16, 0.12, 0.12, body, {
    id: `${n}gaster`,
    ...finish,
  });
  b.ball(0.01, 0.1, 0, 0.12, 0.065, 0.065, body, {
    id: `${n}thorax`,
    ...finish,
  });
  b.ball(0.12, 0.12, 0, 0.09, 0.08, 0.085, body, { id: `${n}head`, ...finish });
  for (const side of [-1, 1]) {
    b.ball(0.14, 0.135, side * 0.035, 0.025, 0.025, 0.02, INK, {
      id: `${n}eye${side}`,
      rough: 0.1,
    });
    bentLeg(
      b,
      `${n}feeler${side}`,
      [0.15, 0.15, side * 0.02],
      [0.19, 0.22, side * 0.05],
      [0.25, 0.2, side * 0.07],
      0.012,
      body,
    );
    // Six legs, all from the thorax.
    for (const [i, x] of [-0.02, 0.01, 0.04].entries())
      bentLeg(
        b,
        `${n}leg${i}${side}`,
        [x, 0.09, side * 0.025],
        [x + (i - 1) * 0.04, 0.14, side * 0.08],
        [x + (i - 1) * 0.1, 0.004, side * 0.13],
        0.014,
        body,
      );
  }
}

/** Built facing the front: two body parts and eight bent legs. */
function spider(b: Bench, n: string) {
  const body = CREATURES.spider.colour;
  b.ball(0, 0.12, -0.11, 0.2, 0.17, 0.22, body, { id: `${n}abdomen`, ...FUR });
  b.ball(0, 0.1, 0.03, 0.13, 0.09, 0.13, '#4a3c52', {
    id: `${n}front`,
    ...FUR,
  });
  for (const side of [-1, 1]) {
    eye(b, `${n}eye${side}`, side * 0.025, 0.13, 0.085, 0.024);
    for (let i = 0; i < 4; i++) {
      const z = 0.07 - i * 0.04;
      const reach = (z + 0.01) * 1.9;
      bentLeg(
        b,
        `${n}leg${i}${side}`,
        [side * 0.05, 0.1, z],
        [side * 0.15, 0.2, z + reach * 0.4],
        [side * 0.24, 0.004, z + reach],
        0.016,
        body,
        FUR,
      );
    }
  }
}

function snail(b: Bench, n: string) {
  const foot = '#c9b48a';
  b.pill(0, 0.035, 0, 0.07, 0.4, 0.09, foot, {
    id: `${n}foot`,
    turn: [0, 0, 90],
    ...MOIST,
  });
  b.ball(0.17, 0.07, 0, 0.09, 0.09, 0.08, foot, { id: `${n}head`, ...MOIST });
  for (const side of [-1, 1]) {
    limb(b, [0.18, 0.1, side * 0.02], [0.22, 0.2, side * 0.04], 0.016, foot, {
      id: `${n}stalk${side}`,
      ...MOIST,
    });
    b.ball(0.22, 0.205, side * 0.04, 0.026, 0.026, 0.026, '#3a2a1e', {
      id: `${n}eye${side}`,
      rough: 0.1,
    });
  }
  b.ball(-0.03, 0.15, 0, 0.22, 0.22, 0.13, CREATURES.snail.colour, {
    id: `${n}shell`,
    ...SHELL,
  });
  for (const side of [-1, 1])
    for (const [i, s] of [0.15, 0.075].entries())
      b.ring(
        -0.03 - i * 0.012,
        0.15 + i * 0.01,
        side * 0.06,
        s,
        0.016,
        s,
        '#7a5428',
        {
          id: `${n}whorl${i}${side}`,
          turn: [0, 90],
          ...SHELL,
        },
      );
}

/** Built facing the front: two claws and eight walking legs make ten legs. */
function crab(b: Bench, n: string) {
  const shell = CREATURES.crab.colour;
  const dark = '#9c3a28';
  b.ball(0, 0.12, 0, 0.3, 0.1, 0.22, shell, { id: `${n}shell`, ...SHELL });
  for (const side of [-1, 1]) {
    limb(b, [side * 0.04, 0.15, 0.08], [side * 0.05, 0.22, 0.1], 0.016, dark, {
      id: `${n}stalk${side}`,
    });
    b.ball(side * 0.05, 0.225, 0.1, 0.03, 0.03, 0.03, INK, {
      id: `${n}eye${side}`,
      rough: 0.15,
    });
    // A claw is a leg too.
    limb(
      b,
      [side * 0.12, 0.12, 0.07],
      [side * 0.18, 0.13, 0.19],
      0.035,
      shell,
      { id: `${n}arm${side}`, ...SHELL },
    );
    b.ball(side * 0.19, 0.14, 0.24, 0.1, 0.07, 0.11, shell, {
      id: `${n}claw${side}`,
      ...SHELL,
    });
    for (let i = 0; i < 4; i++) {
      const z = 0.04 - i * 0.045;
      bentLeg(
        b,
        `${n}leg${i}${side}`,
        [side * 0.13, 0.11, z],
        [side * 0.24, 0.17, z * 1.2],
        [side * 0.3, 0.004, z * 1.4 - 0.01],
        0.024,
        dark,
        SHELL,
      );
    }
  }
}

function worm(b: Bench, n: string) {
  const skin = CREATURES.worm.colour;
  for (let i = 0; i < 8; i++) {
    const x = -0.26 + i * 0.07;
    b.ball(
      x,
      0.03,
      Math.sin(i * 0.8) * 0.05,
      0.1,
      0.055,
      0.06,
      i === 5 ? '#b0665f' : skin,
      {
        id: `${n}seg${i}`,
        ...MOIST,
      },
    );
  }
  b.ball(0.26, 0.035, Math.sin(8 * 0.8) * 0.05, 0.07, 0.05, 0.05, skin, {
    id: `${n}tip`,
    ...MOIST,
  });
}

function pot(b: Bench, n: string) {
  b.disc(0, 0.08, 0, 0.2, 0.16, 0.2, '#b5653a', { id: `${n}pot`, taper: 1.3 });
  b.disc(0, 0.165, 0, 0.27, 0.035, 0.27, '#c8794b', { id: `${n}rim` });
  b.disc(0, 0.18, 0, 0.23, 0.01, 0.23, '#5a3b26', { id: `${n}soil` });
}

function fern(b: Bench, n: string) {
  pot(b, n);
  const leaf = CREATURES.fern.colour;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const reach = i % 2 ? 0.2 : 0.16;
    limb(
      b,
      [Math.cos(a) * 0.03, 0.19, Math.sin(a) * 0.03],
      [Math.cos(a) * reach, 0.42 - (i % 2) * 0.06, Math.sin(a) * reach],
      0.08,
      i % 2 ? leaf : '#4f9a5a',
      { id: `${n}frond${i}`, rough: 0.8 },
      { depth: 0.02 },
    );
  }
  // A young frond still curled up, the way new fern leaves grow.
  b.ring(0, 0.37, 0, 0.06, 0.018, 0.06, '#5fae5e', {
    id: `${n}curl`,
    turn: [0, 90],
  });
  b.disc(0, 0.28, 0, 0.014, 0.18, 0.014, '#5fae5e', { id: `${n}curlstem` });
}

function daisy(b: Bench, n: string) {
  pot(b, n);
  const leaf = CREATURES.daisy.colour;
  for (const side of [-1, 1]) {
    b.ball(side * 0.07, 0.21, 0.02, 0.14, 0.03, 0.07, leaf, {
      id: `${n}leaf${side}`,
      turn: [side * 20, 0, side * -18],
    });
    const top: V3 = [side * 0.06, side > 0 ? 0.44 : 0.38, 0.01];
    limb(b, [0, 0.19, 0], top, 0.016, '#3f8248', { id: `${n}stem${side}` });
    b.disc(top[0], top[1], top[2] + 0.01, 0.15, 0.018, 0.15, '#ffffff', {
      id: `${n}petals${side}`,
      turn: [0, 70, 0],
      sides: 8,
    });
    b.ball(
      top[0],
      top[1] + 0.008,
      top[2] + 0.025,
      0.06,
      0.04,
      0.06,
      '#f2b01e',
      {
        id: `${n}centre${side}`,
      },
    );
  }
}

/** How each exhibit is built, and whether it was built facing the front. */
const EXHIBITS: Readonly<
  Record<string, { build: (b: Bench, n: string) => void; facing?: boolean }>
> = {
  robin: { build: robin },
  penguin: { build: penguin },
  frog: { build: frog },
  newt: { build: (b, n) => longBody(b, n, false) },
  lizard: { build: (b, n) => longBody(b, n, true) },
  snake: { build: snake },
  trout: { build: trout },
  fox: { build: fox },
  bat: { build: bat, facing: true },
  bee: { build: bee },
  ant: { build: ant },
  spider: { build: spider, facing: true },
  snail: { build: snail },
  crab: { build: crab, facing: true },
  worm: { build: worm },
  fern: { build: fern },
  daisy: { build: daisy },
};

/** An exhibit placed in the scene, turned a little towards the viewer. */
function exhibit(id: string, at: V3, scale: number): Solid[] {
  const b = bench();
  const kind = EXHIBITS[id] ?? EXHIBITS.robin;
  kind.build(b, `${id}-`);
  return place(b.solids, at, scale, kind.facing ? 18 : -28);
}

/* ---------- Quill, the museum hall and its labels ---------- */

/** Quill: a round porcupine in spectacles, with a lantern and the brass key. */
function quill(solved: boolean): Solid[] {
  const b = bench();
  const coat = '#7a5236';
  const face = '#e8cfa8';
  b.ball(0, 0.38, -0.02, 0.62, 0.64, 0.56, coat, { id: 'q-body', ...FUR });
  b.ball(0, 0.33, 0.14, 0.42, 0.48, 0.32, face, { id: 'q-belly', ...FUR });
  b.ball(0, 0.76, 0.08, 0.42, 0.38, 0.38, '#8a6040', { id: 'q-head', ...FUR });
  b.ball(0, 0.72, 0.24, 0.22, 0.17, 0.2, face, { id: 'q-snout', ...FUR });
  b.ball(0, 0.75, 0.34, 0.07, 0.055, 0.05, '#2a1a12', {
    id: 'q-nose',
    rough: 0.2,
  });
  for (const side of [-1, 1]) {
    eye(b, `q-eye${side}`, side * 0.085, 0.82, 0.25, 0.05);
    b.ring(side * 0.085, 0.82, 0.275, 0.11, 0.014, 0.11, BRASS, {
      id: `q-glass${side}`,
      turn: [0, 90],
      metal: true,
    });
    b.ball(side * 0.16, 0.93, 0.04, 0.08, 0.07, 0.05, '#6a4430', {
      id: `q-ear${side}`,
    });
    b.ball(side * 0.13, 0.04, 0.16, 0.14, 0.08, 0.18, '#5a3a26', {
      id: `q-foot${side}`,
    });
  }
  b.box(0, 0.82, 0.29, 0.06, 0.012, 0.012, BRASS, {
    id: 'q-bridge',
    metal: true,
  });
  // Quills: long cones fanning out over the back and the crown.
  const spines: [number, number, number][] = [];
  for (const [row, up] of [
    [0, 0.85],
    [1, 0.45],
    [2, 0.05],
  ] as const)
    for (let i = 0; i < 5; i++) {
      const a = ((i - 2) / 2) * 0.95;
      spines.push([Math.sin(a) * 0.9, up + row * 0.05, -0.55 - row * 0.1]);
    }
  spines.forEach(([dx, dy, dz], i) => {
    const length = Math.hypot(dx, dy, dz);
    const [ux, uy, uz] = [dx / length, dy / length, dz / length];
    const base: V3 = [ux * 0.22, 0.5 + uy * 0.24, -0.05 + uz * 0.2];
    limb(
      b,
      base,
      [base[0] + ux * 0.36, base[1] + uy * 0.36, base[2] + uz * 0.36],
      0.07,
      i % 2 ? '#f1e4c8' : '#3b2a1f',
      { id: `q-spine${i}`, rough: 0.5 },
      { cone: true },
    );
  });
  // The lantern in one paw, its flame flickering.
  limb(b, [0.24, 0.5, 0.1], [0.36, 0.38, 0.22], 0.09, coat, {
    id: 'q-arm1',
    ...FUR,
  });
  b.box(0.38, 0.27, 0.26, 0.15, 0.2, 0.15, '#fff2c6', {
    id: 'q-lantern',
    clear: 0.45,
    glow: 0.5,
  });
  b.ball(0.38, 0.27, 0.26, 0.06, 0.1, 0.06, '#ffb340', {
    id: 'q-flame',
    glow: 0.8,
    motion: 'flicker',
  });
  b.cone(0.38, 0.41, 0.26, 0.19, 0.09, 0.19, '#3a3a3a', {
    id: 'q-lid',
    metal: true,
    sides: 4,
    turn: [45, 0],
  });
  b.ring(0.38, 0.48, 0.26, 0.07, 0.012, 0.07, '#3a3a3a', {
    id: 'q-handle',
    turn: [0, 90],
    metal: true,
  });
  // The brass key: held up high once the display is sorted.
  const keyAt: V3 = solved ? [-0.34, 1.05, 0.2] : [-0.3, 0.42, 0.24];
  limb(
    b,
    [-0.22, 0.52, 0.1],
    [keyAt[0] + 0.02, keyAt[1] - 0.06, keyAt[2]],
    0.09,
    coat,
    {
      id: 'q-arm2',
      ...FUR,
    },
  );
  const keyGlow = solved ? 0.35 : 0.05;
  b.ring(keyAt[0], keyAt[1] + 0.08, keyAt[2], 0.11, 0.025, 0.11, BRASS, {
    id: 'q-keybow',
    turn: [0, 90],
    metal: true,
    glow: keyGlow,
  });
  b.box(keyAt[0], keyAt[1] - 0.06, keyAt[2], 0.025, 0.2, 0.025, BRASS, {
    id: 'q-keyshaft',
    metal: true,
    glow: keyGlow,
  });
  b.box(keyAt[0] + 0.035, keyAt[1] - 0.13, keyAt[2], 0.05, 0.04, 0.02, BRASS, {
    id: 'q-keybit',
    metal: true,
    glow: keyGlow,
  });
  return b.solids;
}

/** A tall arched window onto the night sky. */
function archWindow(b: Bench, x: number, moon: boolean) {
  const z = -2.725;
  b.box(x, 1.65, z, 1.0, 1.5, 0.04, '#d8c096');
  b.disc(x, 2.4, z - 0.005, 1.0, 0.04, 1.0, '#d8c096', { turn: [0, 90] });
  b.box(x, 1.65, z + 0.02, 0.82, 1.4, 0.03, '#1f3557', { glow: 0.25 });
  b.disc(x, 2.4, z + 0.015, 0.82, 0.03, 0.82, '#1f3557', {
    turn: [0, 90],
    glow: 0.25,
  });
  if (moon)
    b.ball(x + 0.2, 2.35, z + 0.05, 0.2, 0.2, 0.02, '#fff4cf', { glow: 0.8 });
}

/** The museum hall: floor, panelled wall, columns, lamps and a palm. */
function hall(b: Bench, banner = true) {
  room(b, 9, 5.5, 3.4, { wall: '#efe2c6', floor: '#b98a52', trim: WOOD });
  // A floor that runs on towards the viewer, and a side wall on the left.
  b.box(0, -0.06, 3.9, 9, 0.12, 2.3, '#b98a52');
  b.box(-4.55, 1.7, 0.4, 0.1, 3.4, 6.3, '#e8d9b8', { rough: 0.95 });
  b.box(0, 0.6, -2.735, 9, 1.2, 0.03, '#d9c49c', { rough: 0.9 });
  b.box(0, 1.21, -2.72, 9, 0.05, 0.06, WOOD);
  archWindow(b, -3.1, true);
  archWindow(b, 3.1, false);
  if (banner)
    sign(b, [0, 2.42, -2.68], [2.2, 0.5], 'Nature Museum\nOpens tomorrow', {
      board: '#7a2e2a',
      frame: BRASS,
      ink: '#fbefd6',
      letters: 0.17,
    });
  for (const x of [-3.95, 3.95]) {
    b.disc(x, 1.7, -2.35, 0.36, 3.4, 0.36, '#efe6d2', { sides: 8 });
    b.box(x, 3.3, -2.35, 0.5, 0.16, 0.5, '#d9c9a8');
  }
  for (const x of [-1.5, 1.5]) {
    b.disc(x, 3.25, -0.6, 0.015, 0.4, 0.015, '#3a3a3a');
    b.cone(x, 2.95, -0.6, 0.48, 0.28, 0.48, BRASS, { metal: true });
    b.ball(x, 2.8, -0.6, 0.14, 0.14, 0.14, '#ffe6a8', { glow: 0.8 });
  }
  // A potted palm in the corner, its fronds arching over.
  const [px, pz] = [3.35, -1.95];
  b.disc(px, 0.22, pz, 0.42, 0.44, 0.42, '#8e4f2f', { taper: 1.2 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const [cx, cz] = [Math.cos(a), Math.sin(a)];
    const bend: V3 = [px + cx * 0.32, 1.15 + (i % 2) * 0.15, pz + cz * 0.28];
    const tip: V3 = [px + cx * 0.75, 0.85 + (i % 2) * 0.1, pz + cz * 0.6];
    const leaf = i % 2 ? '#4f9a54' : '#3f8248';
    limb(
      b,
      [px, 0.45, pz],
      bend,
      0.15,
      leaf,
      { motion: 'sway' },
      { depth: 0.04 },
    );
    limb(b, bend, tip, 0.13, leaf, { motion: 'sway' }, { depth: 0.04 });
  }
}

const LAMPS: Model3D['lamps'] = [
  { at: [-1.5, 2.7, -0.6], color: '#ffd9a0', power: 2.6, reach: 7 },
  { at: [1.5, 2.7, -0.6], color: '#ffd9a0', power: 2.6, reach: 7 },
  { at: [0, 2.2, 2.6], color: '#fff1d8', power: 1.6, reach: 8 },
];

function frame(b: Bench, focus: V3, distance: number): Model3D {
  return {
    solids: b.solids,
    focus,
    distance,
    sky: '#16213a',
    horizon: '#2e4166',
    lighting: 'stage',
    lamps: LAMPS,
    shadowSpan: 4.5,
  };
}

/**
 * A small notice that says the exhibits are display models. Its letters, like
 * every word a learner reads, are sized to the camera distance so they stay
 * about 10 px tall on a phone. On the floor it stands on a low brass foot,
 * turned to face the viewer; on a wall it hangs flat.
 */
function scaleNote(
  b: Bench,
  [x, y, z]: V3,
  letters: number,
  { wall = false, turn = 0 } = {},
) {
  const [w, h] = [letters * 6.2, letters * 2.75];
  if (!wall)
    b.box(x, 0.03, z, w * 0.8, 0.06, 0.22, BRASS, {
      metal: true,
      turn: [turn, 0, 0],
    });
  sign(b, [x, wall ? y : 0.06 + h / 2, z], [w, h], 'Models not\nto scale', {
    letters,
    turn: [turn, 0, 0],
  });
}

function tick(b: Bench, at: V3, letters: number) {
  sign(b, at, [letters * 5.6, letters * 1.6], '✓ Sorted!', {
    board: '#e3f4e6',
    frame: '#1d6b3a',
    ink: '#1d6b3a',
    letters,
  });
}

/* ---------- Mode 1: the sorting net ---------- */

const LEGS: Readonly<Record<string, string>> = {
  any: 'any',
  0: 'none',
  2: 'two',
  4: 'four',
  6: 'six',
  8: 'eight',
};
const WINGS: Readonly<Record<string, string>> = {
  any: 'any',
  yes: 'has wings',
  no: 'no wings',
};
const yesNo = (value: unknown) => (value === 'yes' ? 'Yes' : 'No');

function netCase({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const distance = 5.7;
  const letters = 0.21;
  hall(b, false);
  const group = items(level.goal.group);
  const tested = outcome !== 'none';
  const inNet = tested ? caught(level, setup) : [];
  b.box(0, 0.006, 0.2, 6.2, 0.012, 2.0, '#8e3b36', { rough: 0.95 });
  // The rules board above the plinths: the question, then one card per rule.
  const rz = -1.1;
  const solved = outcome === 'solved';
  posts(b, 0, rz - 0.05, 4.5, 2.2, WOOD);
  sign(
    b,
    [0, 2.17, rz],
    [4.8, 0.6],
    solved
      ? '✓ Sorted! Glowing rings show what the net collected'
      : tested
        ? 'Glowing rings show what the net collected'
        : 'Net rules: which animals will it collect?',
    solved
      ? { board: '#e3f4e6', frame: '#1d6b3a', ink: '#1d6b3a', letters }
      : { letters },
  );
  // Each card is as wide as its longest word needs, so none is shrunk.
  const rules = [
    [-1.58, 1.62, `Backbone\n${yesNo(setup.backbone).toLowerCase()}`],
    [0, 1.18, `Legs\n${LEGS[String(setup.legs)] ?? setup.legs}`],
    [1.58, 1.62, `Wings\n${WINGS[String(setup.wings)] ?? setup.wings}`],
  ] as const;
  for (const [x, w, text] of rules)
    sign(b, [x, 1.42, rz], [w, 0.68], text, {
      board: NAVY,
      frame: BRASS,
      ink: '#ffffff',
      letters: letters * 1.2,
    });
  const gap = 1.12;
  group.forEach((id, i) => {
    const x = (i - (group.length - 1) / 2) * gap;
    b.disc(x, 0.26, 0.1, 0.62, 0.52, 0.62, '#e9dfcc', { sides: 8 });
    b.disc(x, 0.535, 0.1, 0.72, 0.05, 0.72, WOOD);
    b.box(x, 0.26, 0.45, 0.96, 0.36, 0.04, CREAM, {
      print: { text: CREATURES[id].name, letters: letters * 1.2 },
    });
    b.solids.push(...exhibit(id, [x, 0.56, 0.12], 1.4));
    if (inNet.includes(id)) {
      b.ring(x, 0.57, 0.1, 0.7, 0.04, 0.7, '#ffd34d', {
        id: `net-ring-${id}`,
        glow: 0.6,
        castShadow: false,
      });
      b.ball(x, 0.56, 0.1, 0.68, 1.3, 0.68, '#fff1b8', {
        id: `net-dome-${id}`,
        clear: 0.78,
        rough: 0.2,
        castShadow: false,
      });
    }
  });
  b.solids.push(...place(quill(solved), [-3.3, 0, 1.0], 0.95, 35));
  // A low floor plaque at the front, clear of the plinths and their names.
  scaleNote(b, [-1.5, 0, 1.95], letters, { turn: 25 });
  return frame(b, [0, 0.8, 0.1], distance);
}

/* ---------- Mode 2: the museum label ---------- */

const CLUE_TEXT: Readonly<Record<string, string>> = {
  feathers: 'Feathers',
  fur: 'Fur',
  scales: 'Dry scales, breathes air',
  moist: 'Smooth, moist skin',
  six: 'Six legs',
  shell: 'Hard outer shell',
  moves: 'It can move',
};

function labelCase({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  hall(b);
  const id = String(level.goal.group);
  b.box(-0.2, 0.006, 0.3, 5, 0.012, 2.2, '#8e3b36', { rough: 0.95 });
  bookshelf(b, -3.05, -2.4, 1.3, 3);
  // The glass display case.
  const cx = -0.7;
  b.box(cx, 0.4, -0.1, 1.5, 0.8, 1.0, WOOD);
  b.box(cx, 0.81, -0.1, 1.56, 0.04, 1.06, '#5b3a1e');
  b.box(cx, 0.835, -0.1, 1.4, 0.01, 0.9, '#dcebe1');
  b.box(cx, 1.47, -0.58, 1.4, 1.26, 0.02, '#dcebe1');
  b.box(cx, 1.47, -0.1, 1.44, 1.26, 0.94, '#e8f6fb', {
    clear: 0.88,
    rough: 0.05,
    castShadow: false,
  });
  b.box(cx, 2.12, -0.1, 1.5, 0.05, 1.0, BRASS, { metal: true });
  b.solids.push(...exhibit(id, [cx, 0.84, -0.05], 2.2));
  // Velvet rope in front of the case.
  for (const x of [cx - 0.8, cx + 0.8]) {
    b.disc(x, 0.02, 0.75, 0.24, 0.04, 0.24, BRASS, { metal: true });
    b.disc(x, 0.45, 0.75, 0.05, 0.86, 0.05, BRASS, { metal: true });
    b.ball(x, 0.9, 0.75, 0.1, 0.1, 0.1, BRASS, { metal: true });
  }
  b.box(cx, 0.78, 0.75, 1.55, 0.05, 0.05, '#8e1f2a', { rough: 0.9 });
  // The label the learner writes.
  const letters = 0.18;
  posts(b, 1.5, 0.05, 1.2, 0.8, WOOD);
  sign(
    b,
    [1.5, 1.38, 0.1],
    [2.1, 1.5],
    `${CREATURES[id].name}\nBackbone: ${yesNo(setup.backbone)}\nClue: ${
      CLUE_TEXT[String(setup.clue)] ?? String(setup.clue)
    }\nGroup: ${GROUPS[String(setup.class)] ?? String(setup.class)}`,
    { letters, frame: '#b99f77' },
  );
  b.solids.push(
    ...place(quill(outcome === 'solved'), [-2.7, 0, 1.0], 0.95, 40),
  );
  scaleNote(b, [-0.6, 0, 1.6], letters, { turn: 25 });
  if (outcome === 'solved') tick(b, [1.5, 2.45, 0.12], letters);
  return frame(b, [0.2, 1.05, 0.1], 5.0);
}

/* ---------- Mode 3: the branching key ---------- */

const SHORT: Readonly<Record<string, string>> = {
  backbone: 'Backbone?',
  feathers: 'Feathers?',
  fur: 'Fur?',
  wings: 'Wings?',
  six: 'Six legs?',
  plant: 'Plant?',
  flowers: 'Flowers?',
  moist: 'Moist skin?',
  shell: 'Hard shell?',
  pretty: 'Pretty?',
};
const asks = (question: unknown) => SHORT[String(question)] ?? 'Question';

/** Learner words on the key board: about 10 px tall on a phone. */
const KEY_LETTERS = 0.22;

function tag(b: Bench, x: number, y: number, z: number, yes: boolean) {
  b.box(x, y, z, 0.56, 0.31, 0.03, yes ? '#e3f1e3' : '#f6e0dc', {
    print: {
      text: yes ? 'Yes' : 'No',
      ink: yes ? '#1d6b3a' : '#a3160f',
      letters: KEY_LETTERS,
    },
  });
}

function keyBoard({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  hall(b, false);
  const group = items(level.goal.group);
  const tested = outcome !== 'none';
  const opinion = Object.values(setup).includes('pretty');
  const show = tested && !opinion;
  const out = trays(level, setup);
  const wide = 'yes' in setup;

  // The key board on the wall, with brass branches between the questions.
  const bz = -1.7;
  const face = bz + 0.06;
  b.box(0, 1.75, bz - 0.02, 5.5, 1.96, 0.06, WOOD);
  b.box(0, 1.75, bz + 0.02, 5.34, 1.8, 0.04, '#f6ecd8', { rough: 0.9 });
  sign(b, [0, 2.86, bz + 0.03], [1.6, 0.34], 'Our key', {
    board: '#7a2e2a',
    frame: BRASS,
    ink: '#fbefd6',
    letters: KEY_LETTERS,
  });
  const top: V3 = [0, 2.35, face];
  const yesNode: V3 = [-1.35, 1.5, face];
  const noNode: V3 = [wide ? 1.35 : 1.15, 1.5, face];
  const spots = wide ? [-2.0, -0.68, 0.68, 2.0] : [-1.35, -1.35, 0.42, 1.88];
  const floor = 0.6;
  const rod = (from: V3, to: V3) =>
    limb(b, from, to, 0.045, BRASS, { metal: true, castShadow: false });
  rod(top, wide ? yesNode : [spots[0], floor, face]);
  rod(top, noNode);
  if (wide) {
    rod(yesNode, [spots[0], floor, face]);
    rod(yesNode, [spots[1], floor, face]);
  }
  rod(noNode, [spots[2], floor, face]);
  rod(noNode, [spots[3], floor, face]);
  const node = (at: V3, text: string) =>
    sign(b, [at[0], at[1], at[2] + 0.04], [1.9, 0.38], text, {
      board: NAVY,
      frame: BRASS,
      ink: '#ffffff',
      letters: KEY_LETTERS * 1.2,
    });
  node(top, asks(setup.first));
  if (wide) node(yesNode, asks(setup.yes));
  node(noNode, asks(setup.no));
  // Yes and No on every branch, halfway along.
  const mid = (from: V3, to: V3, yes: boolean, lift = 0) =>
    tag(
      b,
      (from[0] + to[0]) / 2,
      (from[1] + to[1]) / 2 + lift,
      face + 0.05,
      yes,
    );
  if (wide) mid(top, yesNode, true);
  else mid(top, [spots[0], floor, face], true, 0.25);
  mid(top, noNode, false);
  if (wide) {
    mid(yesNode, [spots[0], floor, face], true);
    mid(yesNode, [spots[1], floor, face], false);
  }
  mid(noNode, [spots[2], floor, face], true);
  mid(noNode, [spots[3], floor, face], false);

  // The low bench with one tray at the end of every path.
  const tz = -1.25;
  b.box(0, 0.36, tz, 5.4, 0.06, 0.8, '#a8743e');
  for (const x of [-2.55, 2.55]) b.box(x, 0.17, tz, 0.08, 0.34, 0.7, WOOD);
  spots.forEach((x, i) => {
    if (!wide && i === 1) return;
    const w = wide ? 1.15 : i === 0 ? 1.5 : 1.3;
    b.box(x, 0.41, tz, w, 0.04, 0.66, CREAM, { id: `tray${i}` });
    b.box(x, 0.45, tz + 0.32, w, 0.07, 0.03, '#a8743e', { id: `tray${i}f` });
    b.box(x, 0.49, tz - 0.32, w, 0.16, 0.03, '#a8743e', { id: `tray${i}b` });
    for (const side of [-1, 1])
      b.box(x + (side * w) / 2, 0.47, tz, 0.03, 0.12, 0.66, '#a8743e', {
        id: `tray${i}s${side}`,
      });
    const inside = show
      ? wide || i > 1
        ? out[i]
        : [...out[0], ...out[1]]
      : [];
    const n = inside.length;
    inside.forEach((id, k) => {
      const scale = n > 1 ? Math.min(1.1, (w * 0.95) / (n * 0.62)) : 1.1;
      const x0 = x + (k - (n - 1) / 2) * ((w - 0.1) / n);
      b.solids.push(...exhibit(id, [x0, 0.43, tz + 0.02], scale));
    });
    if (opinion && tested)
      b.box(x, 0.8, tz + 0.05, 0.3, 0.3, 0.04, '#fff1ee', {
        id: `ask${i}`,
        print: { text: '?', ink: '#a3160f', letters: 0.24 },
      });
  });

  // The box they arrived in, waiting to be sorted.
  b.box(0, 0.006, 0.55, 5.4, 0.012, 1.4, '#8e3b36', { rough: 0.95 });
  b.box(0, 0.17, 0.45, 3.3, 0.34, 0.62, '#c8a06a', {
    print: {
      text: show ? 'All sent through the key' : 'To sort',
      letters: KEY_LETTERS,
      ink: '#5b3a1e',
    },
  });
  b.box(0, 0.345, 0.45, 3.2, 0.02, 0.54, '#e6cf8a', { rough: 1 });
  if (!show)
    group.forEach((id, i) => {
      const x = (i - (group.length - 1) / 2) * 0.74;
      b.solids.push(...exhibit(id, [x, 0.355, 0.42], 1.1));
    });

  b.solids.push(
    ...place(quill(outcome === 'solved'), [-3.25, 0, 0.15], 0.95, 40),
  );
  scaleNote(b, [1.95, 2.27, face + 0.03], KEY_LETTERS, { wall: true });
  if (outcome === 'solved') tick(b, [2.0, 2.86, -1.66], KEY_LETTERS);
  return frame(b, [0, 1.1, -0.65], 5.9);
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'net') return netCase(props);
  if (props.level.mode === 'label') return labelCase(props);
  return keyBoard(props);
}
