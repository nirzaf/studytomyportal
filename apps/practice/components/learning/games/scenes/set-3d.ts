import type { Print, Solid } from '@/lib/three-d/model';
import type { bench } from './physics-kit';

/*
 * Scenery shared by the 3D views: grounds, rooms, trees and printed signs.
 * Every helper adds solids to a bench, with sizes in metres.
 */

type Bench = ReturnType<typeof bench>;
const WOOD = '#8a5a2f';

/** A board facing the front with words on it, in a slightly larger frame. */
export function sign(
  b: Bench,
  [x, y, z]: Solid['at'],
  [w, h]: readonly [number, number],
  text: string,
  {
    board = '#fff8ec',
    frame = WOOD,
    turn,
    glow,
    ...print
  }: {
    board?: string;
    frame?: string;
    turn?: Solid['turn'];
    glow?: number;
  } & Omit<Print, 'text'> = {},
) {
  // The frame sits just behind the board, along the way the board faces.
  const [yaw = 0] = turn ?? [];
  const back = (yaw * Math.PI) / 180;
  b.box(
    x - Math.sin(back) * 0.035,
    y,
    z - Math.cos(back) * 0.035,
    w + 0.1,
    h + 0.1,
    0.06,
    frame,
    { turn, glow },
  );
  b.box(x, y, z, w, h, 0.05, board, {
    turn,
    print: { ...print, text },
    rough: 0.85,
  });
}

/** Two posts that hold a sign or board up from the ground. */
export function posts(
  b: Bench,
  x: number,
  z: number,
  span: number,
  height: number,
  color = WOOD,
) {
  for (const side of [-1, 1])
    b.disc(x + (side * span) / 2, height / 2, z, 0.1, height, 0.1, color);
}

/** Layered turf with a soft edge. */
export function lawn(b: Bench, w: number, d: number, color = '#8cc56a') {
  b.box(0, -0.1, 0, w, 0.2, d, '#7a5a3a');
  b.box(0, -0.02, 0, w + 0.04, 0.08, d + 0.04, color);
}

/** A round tree: trunk and three leafy clouds. */
export function tree(
  b: Bench,
  x: number,
  z: number,
  s = 1,
  leaf = '#4f9a54',
  dark = '#3f8248',
) {
  b.disc(x, 0.4 * s, z, 0.2 * s, 0.8 * s, 0.2 * s, '#7b5233', { taper: 0.7 });
  b.ball(x - 0.2 * s, 1.05 * s, z, 0.78 * s, 0.72 * s, 0.74 * s, dark);
  b.ball(
    x + 0.24 * s,
    1.12 * s,
    z + 0.06 * s,
    0.74 * s,
    0.7 * s,
    0.7 * s,
    leaf,
  );
  b.ball(x, 1.45 * s, z, 0.72 * s, 0.66 * s, 0.7 * s, leaf);
}

/** A pointed fir. */
export function fir(b: Bench, x: number, z: number, s = 1, leaf = '#2f7050') {
  b.disc(x, 0.18 * s, z, 0.16 * s, 0.36 * s, 0.16 * s, '#6b4a2e');
  b.cone(x, 0.75 * s, z, 0.95 * s, 0.9 * s, 0.95 * s, leaf);
  b.cone(x, 1.25 * s, z, 0.7 * s, 0.8 * s, 0.7 * s, leaf);
}

export function bush(b: Bench, x: number, z: number, s = 1, leaf = '#5da85c') {
  b.ball(x, 0.16 * s, z, 0.6 * s, 0.44 * s, 0.46 * s, leaf);
  b.ball(
    x + 0.24 * s,
    0.13 * s,
    z + 0.08 * s,
    0.42 * s,
    0.34 * s,
    0.36 * s,
    leaf,
  );
}

/** A flower on a stem, about knee high. */
export function flower(b: Bench, x: number, z: number, petal: string, s = 1) {
  b.disc(x, 0.13 * s, z, 0.025 * s, 0.26 * s, 0.025 * s, '#3f8248');
  b.ball(x, 0.28 * s, z, 0.16 * s, 0.1 * s, 0.16 * s, petal);
  b.ball(x, 0.31 * s, z, 0.07 * s, 0.07 * s, 0.07 * s, '#ffd45c');
}

/** A floor with boards and a back wall with a skirting board. */
export function room(
  b: Bench,
  w: number,
  d: number,
  h: number,
  { wall, floor, trim }: { wall: string; floor: string; trim: string },
) {
  b.box(0, -0.06, 0, w, 0.12, d, floor, {
    print: {
      grid: [1, Math.max(2, Math.round(d / 0.34))],
      face: 'top',
      ink: trim,
    },
  });
  b.box(0, h / 2, -d / 2 - 0.05, w, h, 0.1, wall, { rough: 0.95 });
  b.box(0, 0.09, -d / 2 + 0.03, w, 0.18, 0.06, trim);
  b.box(0, h + 0.03, -d / 2 - 0.03, w + 0.08, 0.08, 0.18, trim);
}

/** A shelf filled with book spines. It uses one solid for each book. */
export function bookshelf(
  b: Bench,
  x: number,
  z: number,
  w: number,
  shelves: number,
  wood = '#7a4f2c',
) {
  const colours = ['#c0392b', '#2f7f6f', '#7a5ea8', '#e0a030', '#3a78a8'];
  const gap = 0.5;
  const high = shelves * gap + 0.08;
  b.box(x, high / 2, z - 0.16, w, high, 0.05, '#5b3a1e');
  for (const side of [-1, 1])
    b.box(x + (side * w) / 2, high / 2, z, 0.07, high, 0.38, wood);
  for (let s = 0; s <= shelves; s++)
    b.box(x, 0.04 + s * gap, z, w, 0.06, 0.38, wood);
  for (let s = 0; s < shelves; s++) {
    let at = x - w / 2 + 0.1;
    for (let i = 0; at < x + w / 2 - 0.14; i++) {
      const wide = 0.08 + ((i * 7 + s * 3) % 4) * 0.02;
      const tall = 0.28 + ((i * 5 + s * 2) % 4) * 0.035;
      b.box(
        at + wide / 2,
        0.07 + s * gap + tall / 2,
        z + 0.01,
        wide,
        tall,
        0.26,
        colours[(i * 2 + s) % 5],
      );
      at += wide + 0.012;
    }
  }
}
