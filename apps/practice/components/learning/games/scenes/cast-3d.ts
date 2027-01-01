import type { Solid } from '@/lib/three-d/model';
import { bench } from './physics-kit';

/*
 * The guides from the flat pictures, modelled for the 3D views. Each stands on
 * the ground at the origin, about 1.6 metres tall, and looks towards the front.
 */

type Bench = ReturnType<typeof bench>;
const INK = '#172b3a';

/** Moves, turns and scales a group of solids together. */
export function place(
  solids: readonly Solid[],
  at: Solid['at'],
  scale = 1,
  yaw = 0,
): Solid[] {
  const angle = (yaw * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return solids.map((solid) => {
    const [x, y, z] = solid.at;
    const [ty = 0, tx = 0, tz = 0] = solid.turn ?? [];
    return {
      ...solid,
      at: [
        at[0] + scale * (x * cos + z * sin),
        at[1] + scale * y,
        at[2] + scale * (z * cos - x * sin),
      ],
      size: [
        solid.size[0] * scale,
        solid.size[1] * scale,
        solid.size[2] * scale,
      ],
      turn: [ty + yaw, tx, tz],
    };
  });
}

type Egg = readonly [
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
];
/** How far forward the surface of an egg shape is at a point on its face. */
const front = ([cx, cy, cz, w, h, d]: Egg, x: number, y: number) =>
  cz +
  (d / 2) *
    Math.sqrt(
      Math.max(0, 1 - ((x - cx) / (w / 2)) ** 2 - ((y - cy) / (h / 2)) ** 2),
    );

/** Two dark eyes with a small shine, set on the face of a head. */
function eyes(
  b: Bench,
  head: Egg,
  { y, gap, size = 0.1 }: { y: number; gap: number; size?: number },
) {
  for (const x of [-gap, gap]) {
    const z = front(head, x, y);
    b.ball(x, y, z, size, size * 1.15, size * 0.6, INK, { rough: 0.2 });
    b.ball(
      x + size * 0.2,
      y + size * 0.25,
      z + size * 0.26,
      size * 0.3,
      size * 0.3,
      size * 0.2,
      '#ffffff',
      { glow: 0.2 },
    );
  }
}

/** Round glasses facing forward. */
function glasses(b: Bench, y: number, z: number, gap: number, color: string) {
  for (const x of [-gap, gap])
    b.ring(x, y, z, gap * 1.95, 0.045, gap * 1.95, color, {
      turn: [0, 90],
      metal: true,
    });
}

function bow(b: Bench, y: number, z: number, color: string) {
  for (const side of [-1, 1])
    b.cone(side * 0.1, y, z, 0.17, 0.18, 0.08, color, {
      turn: [0, 0, side * 90],
    });
  b.ball(0, y, z + 0.02, 0.08, 0.08, 0.07, color);
}

function owl({
  body,
  belly,
  wing,
  tufts,
}: {
  body: string;
  belly: string;
  wing: string;
  tufts: boolean;
}): Bench {
  const b = bench();
  const head: Egg = [0, 1.14, 0, 0.86, 0.72, 0.76];
  b.ball(0, 0.58, 0, 0.86, 1.1, 0.78, body, { rough: 0.85 });
  b.ball(0, 0.54, 0.1, 0.62, 0.86, 0.66, belly, { rough: 0.9 });
  b.ball(...head, body, { rough: 0.85 });
  for (const side of [-1, 1]) {
    b.ball(side * 0.43, 0.62, 0, 0.18, 0.76, 0.5, wing, {
      turn: [0, 0, side * 9],
      rough: 0.85,
    });
    b.ball(side * 0.18, 0.05, 0.22, 0.22, 0.1, 0.28, '#e8953a');
    if (tufts)
      b.cone(side * 0.32, 1.5, 0, 0.2, 0.36, 0.16, body, {
        turn: [0, 0, side * -24],
      });
    b.ball(side * 0.19, 1.18, 0.29, 0.34, 0.36, 0.2, '#ffffff');
    b.ball(side * 0.18, 1.18, 0.38, 0.15, 0.17, 0.08, INK, { rough: 0.2 });
    b.ball(side * 0.18 + 0.03, 1.22, 0.42, 0.045, 0.045, 0.03, '#ffffff', {
      glow: 0.2,
    });
  }
  b.cone(0, 1.03, 0.42, 0.13, 0.2, 0.13, '#f2b01e', { turn: [0, 118] });
  return b;
}

/** Aster, the brown owl who keeps the observatory. */
export function aster(): Solid[] {
  const b = owl({
    body: '#8a5f3c',
    belly: '#d9b98c',
    wing: '#6d4729',
    tufts: false,
  });
  b.ring(0, 0.86, 0.02, 0.86, 0.17, 0.78, '#2f8f83', { rough: 0.9 });
  b.pill(0.2, 0.66, 0.4, 0.15, 0.42, 0.08, '#2f8f83', {
    turn: [0, -8, 8],
    rough: 0.9,
  });
  return b.solids;
}

/** Mina, the purple owl who measures potions. */
export function mina(): Solid[] {
  const b = owl({
    body: '#7a5c9e',
    belly: '#c9b3e4',
    wing: '#5d4480',
    tufts: true,
  });
  glasses(b, 1.18, 0.44, 0.19, '#d99a1f');
  return b.solids;
}

/** A mole in the workshop: dark fur, a pink snout and big digging hands. */
function mole(): { b: Bench; head: Egg } {
  const b = bench();
  const head: Egg = [0, 1.14, 0, 0.72, 0.66, 0.66];
  b.ball(0, 0.56, 0, 0.8, 1.08, 0.7, '#54505c', { rough: 0.9 });
  b.ball(...head, '#65616e', { rough: 0.9 });
  b.ball(0, 1.05, 0.3, 0.34, 0.26, 0.34, '#d9a3a9');
  b.ball(0, 1.08, 0.47, 0.13, 0.1, 0.09, '#a9525f', { rough: 0.35 });
  eyes(b, head, { y: 1.24, gap: 0.17, size: 0.08 });
  for (const side of [-1, 1]) {
    b.pill(side * 0.42, 0.68, 0.12, 0.2, 0.52, 0.2, '#54505c', {
      turn: [0, -30, side * 24],
      rough: 0.9,
    });
    b.ball(side * 0.5, 0.47, 0.28, 0.24, 0.2, 0.16, '#e3b0b4');
    b.ball(side * 0.2, 0.06, 0.18, 0.28, 0.12, 0.36, '#e3b0b4');
  }
  return { b, head };
}

/** Milo, the mole behind the post office counter. */
export function milo(): Solid[] {
  const { b } = mole();
  b.disc(0, 1.47, -0.02, 0.62, 0.2, 0.6, '#2f6f8f', { taper: 1.1 });
  b.ball(0, 1.4, 0.24, 0.52, 0.07, 0.4, '#1f4f68');
  b.disc(0, 1.47, 0.3, 0.13, 0.03, 0.13, '#f2c14e', {
    turn: [0, 90],
    metal: true,
  });
  b.ball(0, 0.62, 0.1, 0.66, 0.78, 0.56, '#2f6f8f', { rough: 0.9 });
  for (const y of [0.5, 0.66, 0.82])
    b.ball(0, y, 0.38, 0.06, 0.06, 0.04, '#f2c14e', { metal: true });
  return b.solids;
}

/** Mabel, the mole smith, with goggles, apron and hammer. */
export function mabel(): Solid[] {
  const { b } = mole();
  b.ring(0, 1.38, 0, 0.68, 0.06, 0.62, '#4a2d18');
  for (const side of [-1, 1]) {
    b.ring(side * 0.15, 1.42, 0.27, 0.26, 0.06, 0.26, '#e0a526', {
      turn: [0, 72],
      metal: true,
    });
    b.disc(side * 0.15, 1.42, 0.27, 0.2, 0.03, 0.2, '#bfe3f2', {
      turn: [0, 72],
      rough: 0.1,
    });
  }
  b.ball(0, 0.54, 0.09, 0.64, 0.84, 0.6, '#9a6234', { rough: 0.95 });
  b.box(0, 0.42, 0.37, 0.34, 0.2, 0.06, '#7d4c26', { turn: [0, 6] });
  b.disc(0.56, 0.62, 0.36, 0.07, 0.62, 0.07, '#a9743f', { turn: [0, 24, -14] });
  b.box(0.64, 0.92, 0.49, 0.38, 0.18, 0.18, '#8b98a5', {
    turn: [0, 24, -14],
    metal: true,
  });
  return b.solids;
}

/** Mira, the meerkat architect, with a set-square hat. */
export function mira(): Solid[] {
  const b = bench();
  const head: Egg = [0, 1.26, 0, 0.56, 0.52, 0.52];
  b.ball(0, 0.6, 0, 0.54, 1.12, 0.48, '#c99b64', { rough: 0.9 });
  b.ball(0, 0.58, 0.08, 0.38, 0.9, 0.4, '#f0dcb8', { rough: 0.9 });
  b.ball(...head, '#cfa26c', { rough: 0.9 });
  b.ball(0, 1.18, 0.24, 0.26, 0.2, 0.26, '#f0dcb8');
  b.ball(0, 1.22, 0.38, 0.09, 0.07, 0.06, INK, { rough: 0.3 });
  for (const side of [-1, 1]) {
    b.ball(side * 0.14, 1.32, 0.19, 0.18, 0.19, 0.12, '#6b4a2f');
    b.ball(side * 0.27, 1.36, -0.04, 0.12, 0.16, 0.08, '#6b4a2f');
    b.pill(side * 0.25, 0.78, 0.16, 0.12, 0.44, 0.12, '#c99b64', {
      turn: [0, -38, side * 12],
    });
    b.ball(side * 0.14, 0.06, 0.12, 0.18, 0.12, 0.32, '#b8874f');
  }
  eyes(b, [0, 1.26, 0.06, 0.56, 0.52, 0.52], {
    y: 1.32,
    gap: 0.13,
    size: 0.08,
  });
  b.pill(0.24, 0.16, -0.22, 0.12, 0.52, 0.12, '#b8874f', { turn: [0, 0, -76] });
  b.pill(0.46, 0.36, -0.22, 0.11, 0.46, 0.11, '#6b4a2f', { turn: [0, 0, -8] });
  // The hat is a set square: one right angle, open in the middle.
  b.box(-0.02, 1.52, 0.02, 0.62, 0.07, 0.08, '#f2b01e');
  b.box(-0.29, 1.69, 0.02, 0.07, 0.4, 0.08, '#f2b01e');
  b.box(0.01, 1.7, 0.02, 0.68, 0.07, 0.08, '#f2b01e', { turn: [0, 0, -33] });
  return b.solids;
}

/** Bertie, the badger librarian, with gold glasses and a bow tie. */
export function bertie(): Solid[] {
  const b = bench();
  const head: Egg = [0, 1.18, 0, 0.7, 0.62, 0.64];
  b.ball(0, 0.58, 0, 0.78, 1.1, 0.68, '#3d434e', { rough: 0.9 });
  b.ball(0, 0.54, 0.08, 0.54, 0.86, 0.58, '#cfd5dc', { rough: 0.9 });
  b.ball(...head, '#f6f3ec', { rough: 0.9 });
  for (const side of [-1, 1]) {
    b.ball(side * 0.2, 1.24, 0.03, 0.2, 0.56, 0.6, '#2b303a', { rough: 0.9 });
    b.ball(side * 0.31, 1.46, -0.02, 0.18, 0.18, 0.1, '#2b303a');
    b.ball(side * 0.31, 1.47, 0.03, 0.1, 0.1, 0.05, '#f6f3ec');
    b.pill(side * 0.4, 0.66, 0.12, 0.18, 0.56, 0.18, '#3d434e', {
      turn: [0, -28, side * 18],
      rough: 0.9,
    });
    b.ball(side * 0.19, 0.06, 0.18, 0.26, 0.12, 0.34, '#2b303a');
    b.ball(side * 0.17, 1.22, 0.33, 0.1, 0.11, 0.04, '#ffffff');
    b.ball(side * 0.17, 1.22, 0.36, 0.055, 0.065, 0.03, INK, { rough: 0.2 });
  }
  glasses(b, 1.22, 0.36, 0.17, '#e0a526');
  b.ball(0, 1.07, 0.27, 0.26, 0.2, 0.22, '#f6f3ec');
  b.ball(0, 1.12, 0.38, 0.12, 0.09, 0.07, INK, { rough: 0.3 });
  bow(b, 0.9, 0.31, '#c0392b');
  return b.solids;
}

/** Flicker, the firefly detective, with a hat and a magnifying glass. */
export function flicker(): Solid[] {
  const b = bench();
  const head: Egg = [0, 1.24, 0.02, 0.5, 0.48, 0.46];
  b.ball(0, 0.42, -0.02, 0.5, 0.68, 0.5, '#ffd94d', { glow: 0.75 });
  for (const y of [0.32, 0.5]) b.ring(0, y, -0.02, 0.51, 0.04, 0.51, '#d99a1f');
  b.ball(0, 0.84, 0, 0.44, 0.5, 0.42, '#8f2b33', { rough: 0.85 });
  bow(b, 1.0, 0.21, '#f2b01e');
  b.ball(...head, '#f7dcae', { rough: 0.8 });
  eyes(b, head, { y: 1.27, gap: 0.11, size: 0.09 });
  b.ball(0, 1.15, 0.23, 0.12, 0.03, 0.03, '#8f2b33');
  b.disc(0, 1.42, 0.02, 0.62, 0.05, 0.6, '#2b3240');
  b.disc(0, 1.55, 0.02, 0.38, 0.24, 0.38, '#2b3240', { taper: 0.88 });
  b.ring(0, 1.47, 0.02, 0.42, 0.05, 0.42, '#c0392b');
  for (const side of [-1, 1]) {
    b.ball(side * 0.46, 1.0, -0.2, 0.72, 0.34, 0.05, '#cfe8f5', {
      clear: 0.35,
      rough: 0.15,
      turn: [side * 14, 0, side * 24],
    });
    b.ball(side * 0.36, 0.74, -0.2, 0.5, 0.24, 0.05, '#cfe8f5', {
      clear: 0.35,
      rough: 0.15,
      turn: [side * 14, 0, side * -16],
    });
    b.pill(side * 0.26, 0.78, 0.12, 0.09, 0.36, 0.09, '#5d1b22', {
      turn: [0, -44, side * 30],
    });
  }
  b.ring(0.46, 0.76, 0.36, 0.32, 0.05, 0.32, '#d99a1f', {
    turn: [0, 90],
    metal: true,
  });
  b.disc(0.46, 0.76, 0.36, 0.25, 0.02, 0.25, '#dff2fa', {
    turn: [0, 90],
    clear: 0.5,
    rough: 0.08,
  });
  b.disc(0.38, 0.55, 0.36, 0.05, 0.22, 0.05, '#7b5233', { turn: [0, 0, -20] });
  return b.solids;
}

/** Bram, the beaver bridge builder, with a tool belt and a flat tail. */
export function bram(): Solid[] {
  const b = bench();
  const head: Egg = [0, 1.18, 0, 0.7, 0.62, 0.62];
  b.ball(0.4, 0.2, -0.34, 0.46, 0.12, 0.8, '#5d3d24', { turn: [38, 14] });
  b.ball(0, 0.58, 0, 0.84, 1.08, 0.74, '#9a6234', { rough: 0.9 });
  b.ball(0, 0.56, 0.09, 0.58, 0.8, 0.64, '#d9b080', { rough: 0.9 });
  b.ball(...head, '#a56b3a', { rough: 0.9 });
  b.ball(0, 1.06, 0.25, 0.4, 0.28, 0.28, '#d9b080');
  b.ball(0, 1.16, 0.38, 0.15, 0.11, 0.09, INK, { rough: 0.3 });
  b.box(0, 0.93, 0.36, 0.14, 0.15, 0.05, '#ffffff', { rough: 0.3 });
  b.box(0, 0.93, 0.388, 0.012, 0.14, 0.006, '#9aa6b2');
  eyes(b, head, { y: 1.28, gap: 0.16, size: 0.09 });
  for (const side of [-1, 1]) {
    b.ball(side * 0.28, 1.44, -0.02, 0.2, 0.2, 0.1, '#7d4c26');
    b.pill(side * 0.44, 0.68, 0.12, 0.2, 0.54, 0.2, '#9a6234', {
      turn: [0, -32, side * 18],
      rough: 0.9,
    });
    b.ball(side * 0.2, 0.06, 0.2, 0.28, 0.12, 0.38, '#5d3d24');
  }
  b.ring(0, 0.4, 0.02, 0.86, 0.12, 0.78, '#4a2d18');
  b.box(0, 0.4, 0.42, 0.16, 0.14, 0.05, '#e0a526', { metal: true });
  return b.solids;
}

/** Hazel, the hedgehog gardener, with a watering can. */
export function hazel(): Solid[] {
  const b = bench();
  const face: Egg = [0, 1.06, 0.12, 0.6, 0.56, 0.52];
  b.ball(0, 0.74, -0.08, 0.98, 1.36, 0.76, '#6b4a2f', { rough: 0.95 });
  // Rows of spines fan out behind the face.
  const spines: readonly (readonly [number, number, number])[] = [
    [7, 0.66, 0.02],
    [8, 0.6, -0.22],
    [6, 0.44, -0.38],
  ];
  for (const [count, reach, z] of spines)
    for (let i = 0; i < count; i++) {
      const angle = -108 + (216 * i) / (count - 1);
      const a = (angle * Math.PI) / 180;
      b.cone(
        Math.sin(a) * reach * 0.86,
        0.82 + Math.cos(a) * reach,
        z,
        0.17,
        0.36,
        0.15,
        i % 2 ? '#4f3420' : '#86603c',
        { turn: [0, z < -0.3 ? -34 : z < -0.1 ? -16 : 0, -angle] },
      );
    }
  b.ball(0, 0.52, 0.14, 0.62, 0.84, 0.6, '#f0d9b5', { rough: 0.9 });
  b.ball(...face, '#f3e2c7', { rough: 0.9 });
  b.cone(0, 1.0, 0.44, 0.24, 0.26, 0.22, '#f3e2c7', { turn: [0, 90] });
  b.ball(0, 1.0, 0.57, 0.11, 0.1, 0.1, INK, { rough: 0.25 });
  eyes(b, face, { y: 1.13, gap: 0.14, size: 0.09 });
  for (const side of [-1, 1]) {
    b.ball(side * 0.25, 1.28, 0.1, 0.16, 0.17, 0.09, '#c99b74');
    b.pill(side * 0.36, 0.6, 0.3, 0.14, 0.4, 0.14, '#f0d9b5', {
      turn: [0, -52, side * 16],
    });
    b.ball(side * 0.18, 0.06, 0.3, 0.24, 0.12, 0.32, '#c99b74');
  }
  b.disc(0.52, 0.5, 0.52, 0.3, 0.3, 0.3, '#3a86c8', { taper: 0.86 });
  b.disc(0.74, 0.55, 0.56, 0.06, 0.34, 0.06, '#3a86c8', {
    turn: [0, 0, -52],
  });
  b.ring(0.52, 0.68, 0.52, 0.28, 0.04, 0.28, '#2b6a9e', { turn: [0, 90] });
  return b.solids;
}

/** Pippa, the pigeon who runs the punctuation post. */
export function pippa(): Solid[] {
  const b = bench();
  const head: Egg = [0, 1.22, 0.06, 0.54, 0.52, 0.52];
  b.ball(0, 0.62, 0, 0.8, 1.02, 0.84, '#8d99ae', { rough: 0.85 });
  b.ball(0, 0.62, 0.12, 0.58, 0.8, 0.68, '#c5cedb', { rough: 0.9 });
  b.ball(...head, '#a3afc2', { rough: 0.85 });
  b.ring(0, 0.98, 0.05, 0.6, 0.15, 0.58, '#2e7d6b', { rough: 0.9 });
  b.cone(0, 1.16, 0.38, 0.13, 0.24, 0.12, '#f2a81e', { turn: [0, 100] });
  eyes(b, head, { y: 1.27, gap: 0.15, size: 0.09 });
  for (const side of [-1, 1]) {
    b.ball(side * 0.4, 0.62, -0.06, 0.16, 0.72, 0.62, '#6f7c92', {
      turn: [0, 10, side * 8],
      rough: 0.85,
    });
    b.disc(side * 0.15, 0.09, 0.08, 0.05, 0.2, 0.05, '#e08a2e');
    b.ball(side * 0.15, 0.03, 0.16, 0.18, 0.06, 0.26, '#e08a2e');
  }
  b.box(0, 0.4, -0.5, 0.34, 0.07, 0.5, '#5d6a80', { turn: [0, -26] });
  b.disc(0, 1.5, 0.04, 0.5, 0.16, 0.48, '#c0392b', { taper: 1.08 });
  b.ball(0, 1.44, 0.26, 0.42, 0.06, 0.32, '#8f1f14');
  // Satchel and letter.
  b.box(0.08, 0.74, 0.43, 0.06, 0.62, 0.03, '#7b4a22', { turn: [0, -4, 38] });
  b.box(0.38, 0.4, 0.36, 0.38, 0.3, 0.16, '#a86f3d', { turn: [22, 0] });
  b.box(0.39, 0.56, 0.35, 0.26, 0.2, 0.03, '#fffdf6', { turn: [22, 0, 6] });
  return b.solids;
}

/** Polly, the parrot printer. She stands on the ground or on a perch. */
export function polly(): Solid[] {
  const b = bench();
  const head: Egg = [0, 1.18, 0.04, 0.6, 0.58, 0.58];
  b.ball(0, 0.6, 0, 0.68, 1.02, 0.64, '#2e9e5b', { rough: 0.8 });
  b.ball(0, 0.58, 0.1, 0.46, 0.8, 0.52, '#8fd98f', { rough: 0.85 });
  b.ball(...head, '#35b567', { rough: 0.8 });
  for (const [x, turn, height] of [
    [-0.14, 24, 0.42],
    [0, 0, 0.52],
    [0.14, -24, 0.42],
  ])
    b.ball(x, 1.6, -0.02, 0.13, height, 0.12, '#e08a1e', {
      turn: [0, -10, turn],
    });
  for (const side of [-1, 1]) {
    b.ball(side * 0.17, 1.24, 0.23, 0.25, 0.27, 0.16, '#ffffff');
    b.ball(side * 0.17, 1.24, 0.31, 0.11, 0.13, 0.06, INK, { rough: 0.2 });
    b.ball(side * 0.35, 0.64, -0.02, 0.15, 0.76, 0.46, '#1f7a42', {
      turn: [0, 8, side * 9],
      rough: 0.8,
    });
    b.ball(side * 0.14, 0.05, 0.12, 0.16, 0.1, 0.26, '#e08a2e');
  }
  b.ball(0, 1.12, 0.34, 0.2, 0.22, 0.2, '#f2b01e', { rough: 0.35 });
  b.cone(0, 1.0, 0.41, 0.13, 0.18, 0.12, '#d98a1f', { turn: [0, 170] });
  b.box(0, 0.12, -0.28, 0.24, 0.66, 0.07, '#d98a1f', { turn: [0, 24] });
  b.box(0.1, 0.16, -0.32, 0.12, 0.6, 0.06, '#3a86c8', { turn: [0, 24, 8] });
  bow(b, 0.88, 0.31, '#7b5ea7');
  return b.solids;
}

/** Cleo, the chameleon painter, with a curled tail and a brush. */
export function cleo(): Solid[] {
  const b = bench();
  b.ball(0, 0.58, 0, 0.7, 1.08, 0.64, '#3cb371', { rough: 0.7 });
  b.ball(0, 1.18, 0.03, 0.76, 0.58, 0.66, '#4fc583', { rough: 0.7 });
  b.cone(0, 1.52, -0.12, 0.46, 0.36, 0.3, '#2e9e5b', { turn: [0, -26] });
  for (const side of [-1, 1]) {
    // Chameleons have cone-shaped eyelids that turn on their own.
    b.ball(side * 0.25, 1.3, 0.18, 0.3, 0.3, 0.3, '#2e9e5b');
    b.ball(side * 0.26, 1.31, 0.29, 0.18, 0.18, 0.12, '#f3e08a');
    b.ball(side * 0.26, 1.31, 0.35, 0.09, 0.1, 0.04, INK, { rough: 0.2 });
    b.pill(side * 0.36, 0.66, 0.16, 0.15, 0.48, 0.15, '#3cb371', {
      turn: [0, -42, side * 24],
    });
    b.ball(side * 0.18, 0.06, 0.16, 0.26, 0.12, 0.34, '#2e9e5b');
  }
  b.ball(0, 1.06, 0.34, 0.34, 0.035, 0.05, '#1f6e40');
  b.ball(0, 0.54, 0.1, 0.52, 0.76, 0.54, '#fff8ec', { rough: 0.9 });
  for (const [x, y, color] of [
    [-0.1, 0.62, '#e74c3c'],
    [0.1, 0.5, '#2e8fb8'],
    [-0.05, 0.36, '#f2b01e'],
  ] as const)
    b.ball(
      x,
      y,
      front([0, 0.54, 0.1, 0.52, 0.76, 0.54], x, y),
      0.12,
      0.11,
      0.04,
      color,
    );
  // The tail curls into a flat spiral at the side.
  b.pill(0.3, 0.2, -0.22, 0.17, 0.52, 0.17, '#2e9e5b', { turn: [0, 0, -62] });
  b.ring(0.66, 0.48, -0.24, 0.56, 0.14, 0.56, '#2e9e5b', { turn: [0, 90] });
  b.ring(0.66, 0.48, -0.24, 0.28, 0.1, 0.28, '#3cb371', { turn: [0, 90] });
  b.disc(-0.52, 0.72, 0.34, 0.045, 0.66, 0.045, '#a9743f', {
    turn: [0, 18, 14],
  });
  b.cone(-0.61, 1.1, 0.45, 0.1, 0.18, 0.1, '#e74c3c', { turn: [0, 18, 14] });
  return b.solids;
}

/** Sam, the seal harbour master, with a sailor hat and a clipboard. */
export function sam(): Solid[] {
  const b = bench();
  const head: Egg = [0, 1.2, 0.12, 0.64, 0.58, 0.6];
  b.ball(0, 0.56, 0, 0.82, 1.12, 0.78, '#8397ac', { rough: 0.55 });
  b.ball(0, 0.26, -0.26, 0.62, 0.42, 0.9, '#8397ac', { rough: 0.55 });
  b.ball(0, 0.54, 0.12, 0.58, 0.88, 0.64, '#dbe4ec', { rough: 0.6 });
  b.ball(...head, '#93a7bb', { rough: 0.55 });
  for (const side of [-1, 1]) {
    b.ball(side * 0.09, 1.08, 0.39, 0.2, 0.17, 0.16, '#dbe4ec');
    b.ball(side * 0.46, 0.34, 0.16, 0.5, 0.1, 0.28, '#6d8197', {
      turn: [side * -20, 0, side * -34],
    });
    b.ball(side * 0.18, 0.12, -0.72, 0.26, 0.09, 0.36, '#6d8197', {
      turn: [side * -24, 0],
    });
    for (const lift of [-1, 1])
      b.box(side * 0.27, 1.08 + lift * 0.02, 0.44, 0.24, 0.01, 0.01, INK, {
        turn: [side * 24, 0, side * lift * 8],
      });
  }
  b.ball(0, 1.17, 0.45, 0.13, 0.09, 0.08, INK, { rough: 0.2 });
  eyes(b, head, { y: 1.28, gap: 0.16, size: 0.11 });
  b.disc(0, 1.48, 0.08, 0.6, 0.12, 0.58, '#ffffff', { taper: 1.12 });
  b.ring(0, 1.43, 0.08, 0.61, 0.05, 0.59, '#2f6f8f');
  b.box(0.46, 0.72, 0.42, 0.36, 0.46, 0.04, '#a9743f', { turn: [-14, -12] });
  b.box(0.46, 0.71, 0.45, 0.3, 0.38, 0.02, '#fffdf6', {
    turn: [-14, -12],
    print: { text: '✓\n✓\n✓', letters: 0.1, ink: '#2e7d32' },
  });
  return b.solids;
}

/** Felix, the fox who runs the festival, with a headband and a tape measure. */
export function felix(): Solid[] {
  const b = bench();
  const head: Egg = [0, 1.16, 0, 0.74, 0.62, 0.6];
  b.ball(0.46, 0.42, -0.24, 0.34, 0.76, 0.34, '#e2703a', {
    turn: [0, 20, -34],
    rough: 0.9,
  });
  b.ball(0.65, 0.68, -0.32, 0.22, 0.32, 0.22, '#fff3e0', {
    turn: [0, 20, -34],
  });
  b.ball(0, 0.54, 0, 0.68, 1.02, 0.6, '#e8843f', { rough: 0.9 });
  b.ball(0, 0.52, 0.08, 0.44, 0.78, 0.5, '#fff3e0', { rough: 0.9 });
  b.ball(...head, '#e8843f', { rough: 0.9 });
  b.cone(0, 1.05, 0.34, 0.32, 0.34, 0.26, '#fff3e0', { turn: [0, 90] });
  b.ball(0, 1.05, 0.52, 0.11, 0.09, 0.09, INK, { rough: 0.25 });
  eyes(b, head, { y: 1.2, gap: 0.17, size: 0.09 });
  b.ring(0, 1.33, 0, 0.66, 0.1, 0.55, '#2e7d32', { rough: 0.9 });
  for (const side of [-1, 1]) {
    b.cone(side * 0.23, 1.58, -0.02, 0.26, 0.42, 0.16, '#e8843f', {
      turn: [0, 0, side * -10],
    });
    b.cone(side * 0.23, 1.55, 0.05, 0.14, 0.28, 0.06, '#6b3a1e', {
      turn: [0, 0, side * -10],
    });
    b.pill(side * 0.34, 0.68, 0.12, 0.16, 0.5, 0.16, '#e8843f', {
      turn: [0, -34, side * 18],
      rough: 0.9,
    });
    b.ball(side * 0.17, 0.06, 0.14, 0.22, 0.12, 0.32, '#6b3a1e');
  }
  b.disc(0.36, 0.46, 0.36, 0.28, 0.1, 0.28, '#f2b01e', { turn: [0, 90] });
  b.disc(0.36, 0.46, 0.42, 0.1, 0.04, 0.1, INK, { turn: [0, 90] });
  return b.solids;
}

/** Mira’s bee, hovering. Its middle is at the origin. */
export function bee(): Solid[] {
  const b = bench();
  b.ball(0, 0, 0, 0.78, 0.6, 0.58, '#f2b01e', { rough: 0.8 });
  for (const [x, size] of [
    [-0.16, 0.56],
    [0.03, 0.62],
    [0.21, 0.52],
  ])
    b.ring(x, 0, 0, size, 0.09, size, '#2b2118', { turn: [0, 0, 90] });
  b.ball(-0.42, 0.04, 0, 0.36, 0.38, 0.38, '#2b2118', { rough: 0.6 });
  b.cone(0.45, 0, 0, 0.12, 0.2, 0.12, '#2b2118', { turn: [0, 0, -90] });
  for (const side of [-1, 1]) {
    b.ball(-0.52, 0.09, side * 0.12, 0.09, 0.13, 0.1, '#ffffff', {
      rough: 0.2,
    });
    b.disc(-0.52, 0.28, side * 0.08, 0.025, 0.2, 0.025, '#2b2118', {
      turn: [0, side * 18, 28],
    });
    b.ball(-0.02, 0.38, side * 0.28, 0.38, 0.05, 0.56, '#d8eefa', {
      clear: 0.3,
      rough: 0.1,
      turn: [0, side * -28, 0],
    });
  }
  return b.solids;
}
