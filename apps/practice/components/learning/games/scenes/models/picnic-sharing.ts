import type { Model3D, Solid } from '@/lib/three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { bush, flower, lawn, posts, sign, tree } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * The Picnic Sharing Blanket in 3D: a gingham blanket on a summer meadow,
 * where Mabel the field mouse, in her straw sun hat, shares berries onto
 * plates and packs bread rolls into paper bags. Every berry and every roll
 * is its own solid, laid out in rows of five like a ten frame, so a child can
 * count exactly the numbers the game sets.
 */

type Bench = ReturnType<typeof bench>;

const INK = '#172b3a';
const BERRY = '#7b2d8b';
const ROLL = '#d99a4e';
const BAG = '#f7e3b0';
const BAG_INK = '#7a4a1a';
const RED = '#e2574c';
/** The blanket's size, in metres. */
const WIDE = 4.6;
const DEEP = 3;
const TOP = 0.03;
/** The tallest letters may be: 0.035 of the camera distance, for phones. */
const DISTANCE = 4.8;
const LETTERS = 0.21;
/** Where the grid of plates or bags is centred across the blanket. */
const MIDDLE = -0.2;
/** How far each plate tips towards the front, in degrees. */
const TILT = 22;
const COS = Math.cos((TILT * Math.PI) / 180);
const SIN = Math.sin((TILT * Math.PI) / 180);

/** A card with printed words, one solid, standing and leaning back a little. */
function card(
  b: Bench,
  [x, y, z]: readonly [number, number, number],
  [w, h]: readonly [number, number],
  text: string,
  id: string,
) {
  b.box(x, y, z, w, h, 0.03, '#fffdf6', {
    id,
    turn: [0, -22],
    print: { text, letters: LETTERS, ink: INK },
    rough: 0.85,
  });
}

/** A signboard on two posts behind the blanket. */
function board(b: Bench, x: number, w: number, text: string, glow = 0) {
  posts(b, x, -1.9, w - 0.3, 0.82, '#8a5a2f');
  sign(b, [x, 0.98, -1.86], [w, 0.34], text, {
    letters: 0.23,
    board: '#fff8ec',
    frame: '#8a5a2f',
    glow,
  });
}

/** Mabel: a round field mouse in a straw sun hat, facing the front. */
function mabel(happy: boolean): Solid[] {
  const b = bench();
  const FUR = '#b8a89a';
  const FACE = '#cbbcab';
  const PINK = '#f2b8c6';
  const TAIL = '#d99aab';
  b.ball(0, 0.25, 0, 0.42, 0.46, 0.38, FUR, { id: 'm-body', rough: 0.9 });
  b.ball(0, 0.23, 0.1, 0.27, 0.32, 0.2, '#efe2d3', { id: 'm-belly' });
  b.ball(0, 0.58, 0.03, 0.36, 0.31, 0.33, FACE, { id: 'm-head', rough: 0.9 });
  b.ball(0, 0.54, 0.18, 0.16, 0.12, 0.16, FACE, { id: 'm-snout' });
  b.ball(0, 0.555, 0.265, 0.055, 0.05, 0.05, RED, { id: 'm-nose', rough: 0.3 });
  for (const side of [-1, 1]) {
    b.ball(side * 0.075, 0.625, 0.165, 0.055, 0.065, 0.035, INK, {
      id: `m-eye${side}`,
      rough: 0.2,
    });
    b.ball(side * 0.085, 0.64, 0.18, 0.018, 0.018, 0.01, '#ffffff', {
      id: `m-glint${side}`,
    });
    b.ball(side * 0.13, 0.55, 0.15, 0.06, 0.04, 0.03, '#f4a9b8', {
      id: `m-cheek${side}`,
    });
    // Big round ears that poke up through the hat brim.
    b.disc(side * 0.16, 0.8, -0.02, 0.22, 0.035, 0.22, FACE, {
      id: `m-ear${side}`,
      turn: [side * -12, 90],
    });
    b.disc(side * 0.16, 0.8, 0.0, 0.14, 0.02, 0.14, PINK, {
      id: `m-inner${side}`,
      turn: [side * -12, 90],
    });
    // Whiskers.
    b.box(side * 0.14, 0.545, 0.23, 0.16, 0.008, 0.008, '#8a7a6c', {
      id: `m-whisker${side}`,
      turn: [side * 12, 0, side * 8],
      castShadow: false,
    });
    // Arms: raised in a cheer once the shares are fair.
    b.pill(side * 0.17, 0.33, happy ? 0.16 : 0.1, 0.08, 0.2, 0.08, FUR, {
      id: `m-arm${side}`,
      turn: happy ? [0, 55, side * 35] : [0, 0, side * 20],
    });
    b.ball(side * 0.1, 0.03, 0.12, 0.12, 0.05, 0.17, TAIL, {
      id: `m-foot${side}`,
    });
  }
  // A long curly pink tail.
  b.pill(0.05, 0.08, -0.26, 0.05, 0.3, 0.05, TAIL, {
    id: 'm-tail1',
    turn: [0, 75, 10],
  });
  b.pill(0.14, 0.16, -0.42, 0.045, 0.22, 0.045, TAIL, {
    id: 'm-tail2',
    turn: [30, 20, -30],
  });
  // The straw sun hat with a red ribbon and a daisy.
  b.disc(0, 0.72, 0.0, 0.44, 0.02, 0.42, '#efcf85', {
    id: 'm-brim',
    turn: [0, -8],
    rough: 0.9,
  });
  b.ball(0, 0.75, -0.01, 0.2, 0.14, 0.2, '#efcf85', {
    id: 'm-crown',
    rough: 0.9,
  });
  b.disc(0, 0.755, -0.01, 0.205, 0.035, 0.205, RED, { id: 'm-ribbon' });
  b.ball(0.08, 0.77, 0.08, 0.07, 0.03, 0.07, '#ffffff', {
    id: 'm-daisy',
    turn: [0, 60],
  });
  b.ball(0.08, 0.775, 0.095, 0.03, 0.02, 0.03, '#ffd45c', {
    id: 'm-daisy-eye',
    turn: [0, 60],
  });
  // A strawberry to celebrate a fair picnic.
  if (happy) {
    b.cone(0, 0.36, 0.27, 0.16, 0.19, 0.16, '#e8364a', {
      id: 'm-berry',
      turn: [0, 180],
      rough: 0.35,
    });
    b.cone(0, 0.47, 0.27, 0.12, 0.05, 0.12, '#3f9a45', {
      id: 'm-berry-top',
      sides: 5,
    });
  }
  return b.solids;
}

/** Grass, hills, trees and flowers around the blanket, so the sky is framed. */
function meadow(b: Bench, busy: boolean) {
  lawn(b, 11, 8, '#93cb80');
  b.ball(-4.2, -0.6, -5.2, 7, 2.8, 3, '#a9d98f', { castShadow: false });
  b.ball(1.5, -0.8, -6, 8, 3.4, 3.2, '#8fc878', { castShadow: false });
  b.ball(5.6, -0.6, -5, 5.6, 2.6, 2.8, '#b5df9c', { castShadow: false });
  tree(b, -3.7, -2.7, 1.15);
  tree(b, 3.9, -3.1, 0.9, '#5aa85c', '#468a4c');
  if (busy) return;
  bush(b, -3.3, 2.2, 0.9);
  bush(b, 3.6, -1.6, 0.8, '#6ab865');
  flower(b, -2.9, 1.7, '#f6d7d7');
  flower(b, 3.0, 1.8, '#ffffff');
  flower(b, 2.9, -2.2, '#f7a1b5');
  // Lemonade in a glass jug beside the basket.
  b.disc(-2.9, 0.22, -0.55, 0.26, 0.44, 0.26, '#e9f6fb', {
    clear: 0.55,
    rough: 0.08,
  });
  b.disc(-2.9, 0.16, -0.55, 0.22, 0.3, 0.22, '#f8e16c', { rough: 0.3 });
}

/** The gingham blanket: white, pink stripes both ways, and a red hem. */
function blanket(b: Bench) {
  b.box(0, TOP / 2, 0, WIDE, TOP, DEEP, '#fffaf5', { rough: 0.95 });
  const column = WIDE / 8;
  const row = DEEP / 6;
  for (let c = 1; c < 8; c += 2)
    b.box(
      -WIDE / 2 + (c + 0.5) * column,
      TOP + 0.002,
      0,
      column,
      0.004,
      DEEP,
      '#f6cccc',
      {
        rough: 0.95,
        castShadow: false,
      },
    );
  for (let r = 1; r < 6; r += 2)
    b.box(
      0,
      TOP + 0.006,
      -DEEP / 2 + (r + 0.5) * row,
      WIDE,
      0.004,
      row,
      '#e98f8f',
      {
        clear: 0.55,
        rough: 0.95,
        castShadow: false,
      },
    );
  for (const side of [-1, 1]) {
    b.box(0, TOP + 0.005, (side * DEEP) / 2, WIDE + 0.06, 0.02, 0.06, RED, {
      castShadow: false,
    });
    b.box((side * WIDE) / 2, TOP + 0.005, 0, 0.06, 0.02, DEEP, RED, {
      castShadow: false,
    });
  }
}

/** A wicker picnic basket on the grass, with its lid propped open. */
function basket(b: Bench) {
  b.box(-2.95, 0.2, 0.55, 0.62, 0.4, 0.42, '#c58b52', {
    print: { grid: [7, 4], ink: '#8a5a2f' },
    rough: 0.95,
  });
  b.box(-2.95, 0.46, 0.33, 0.66, 0.2, 0.04, '#b87c45', {
    turn: [0, -35],
    print: { grid: [7, 2], ink: '#8a5a2f' },
  });
  b.ring(-2.95, 0.42, 0.55, 0.5, 0.04, 0.5, '#8a5a2f', { turn: [0, 90] });
  b.box(-2.95, 0.41, 0.6, 0.5, 0.03, 0.3, '#f6cccc');
}

/**
 * Places for the groups: rows of five, the first row at the back. Each row in
 * front sits half a place to the left, so its place cards stand in the gaps
 * and never hide a plate behind.
 */
function grid(count: number, pitch: number): [number, number][] {
  const rows = Math.ceil(count / 5);
  const zs =
    rows <= 1 ? [0.5] : rows === 2 ? [-0.5, 0.96] : [-0.78, 0.14, 1.06];
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / 5);
    const inRow = Math.min(5, count - row * 5);
    const shift = rows > 1 && row % 2 ? 0.5 : 0;
    return [MIDDLE + ((i % 5) - (inRow - 1) / 2 - shift) * pitch, zs[row]];
  });
}

/**
 * Plates of berries on little cake stands, each berry counted, with the count
 * on a place card at the back of the plate, so no card hides a berry.
 */
function plates(b: Bench, count: number, each: number) {
  const rims = count * each <= 100;
  const lift = 0.3;
  grid(count, 0.72).forEach(([x, z], i) => {
    b.disc(x, TOP + lift / 2, z, 0.2, lift, 0.2, '#dfe8ee', {
      id: `stand${i}`,
      taper: 0.45,
      rough: 0.25,
    });
    // The plate tips towards the front, as on a display stand, so every row
    // of berries can be seen and counted from the picnic.
    const top = TOP + lift + 0.02;
    const tip = (dz: number, up: number): [number, number] => [
      top + up * COS - dz * SIN,
      z + dz * COS + up * SIN,
    ];
    const [py, pz] = tip(0, 0);
    b.disc(x, py, pz, 0.54, 0.04, 0.54, '#ffffff', {
      id: `plate${i}`,
      taper: 1.24,
      rough: 0.25,
      turn: [0, TILT],
    });
    if (rims) {
      const [ry, rz] = tip(0, 0.025);
      b.ring(x, ry, rz, 0.67, 0.022, 0.67, '#8aa5b5', {
        id: `rim${i}`,
        rough: 0.3,
        turn: [0, TILT],
      });
    }
    const rows = Math.ceil(each / 5);
    for (let j = 0; j < each; j++) {
      const [by, bz] = tip((Math.floor(j / 5) - (rows - 1) / 2) * 0.13, 0.062);
      b.ball(
        x + ((j % 5) - (Math.min(each, 5) - 1) / 2) * 0.1,
        by,
        bz,
        0.088,
        0.082,
        0.088,
        BERRY,
        { id: `berry${i}-${j}`, rough: 0.3 },
      );
    }
    // A place card at the back of the plate, behind its own berries.
    const [cy, cz] = tip(-0.36, 0.17);
    card(b, [x, cy, cz], [0.4, 0.3], String(each), `card${i}`);
  });
}

/** Paper bags of rolls, each roll counted, with the count printed on the bag. */
function bags(b: Bench, count: number, each: number) {
  const rims = count * each <= 110;
  grid(count, 0.68).forEach(([x, z], i) => {
    b.box(x, TOP + 0.15, z, 0.62, 0.3, 0.34, BAG, {
      id: `bag${i}`,
      print: { text: String(each), letters: LETTERS, ink: BAG_INK },
      rough: 0.95,
    });
    // The paper folded down round the open top.
    if (rims)
      b.box(x, TOP + 0.28, z, 0.64, 0.06, 0.36, '#e6c98c', {
        id: `fold${i}`,
        rough: 0.95,
      });
    const rows = Math.ceil(each / 5);
    for (let j = 0; j < each; j++)
      b.ball(
        x + ((j % 5) - (Math.min(each, 5) - 1) / 2) * 0.112,
        // A back row sits a little higher, leaning on the front row.
        TOP + 0.33 + (rows > 1 && j < 5 ? 0.05 : 0),
        z + (Math.floor(j / 5) - (rows - 1) / 2) * 0.15,
        0.106,
        0.085,
        0.135,
        ROLL,
        { id: `roll${i}-${j}`, rough: 0.7 },
      );
  });
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const solved = outcome === 'solved';
  const statement = level.mode === 'statement';
  const share = level.mode === 'share';
  const count = Number(
    statement ? setup.groups : share ? setup.plates : setup.bags,
  );
  const each = Number(
    statement ? setup.perGroup : share ? setup.perPlate : setup.bagSize,
  );
  const busy = count * each > 110;

  meadow(b, busy);
  blanket(b);
  basket(b);

  if (statement) {
    board(b, -0.85, 2.5, `${String(setup.statement)}${solved ? ' ✓' : ''}`);
    if (count > 0) board(b, 1.42, 1.6, `${count} groups of ${each}`);
  } else {
    const total = Number(level.goal.total);
    board(
      b,
      -0.85,
      2.5,
      share ? `${total} berries to share` : `${total} rolls to pack`,
    );
    board(
      b,
      1.42,
      1.6,
      // As in the flat picture, the learner's total shows once it is checked.
      outcome === 'none'
        ? 'Make it fair and equal'
        : `Your total: ${Number(share ? setup.shared : setup.packed)}${solved ? ' ✓' : ''}`,
    );
  }

  if (count === 0)
    sign(
      b,
      [MIDDLE, 0.36, 0.3],
      [2.3, 0.34],
      statement
        ? 'Build the checking groups'
        : share
          ? 'Put out some plates'
          : 'Put out some bags',
      { letters: LETTERS, turn: [0, -12] },
    );
  else if (share || statement) plates(b, count, each);
  else bags(b, count, each);

  b.solids.push(...place(mabel(solved), [2.05, TOP, 0.95], 0.85, -35));

  return {
    solids: b.solids,
    focus: [0, 0.32, 0.15],
    distance: DISTANCE,
    sky: '#a9dcf5',
    horizon: '#eaf7e4',
    lighting: 'day',
    shadowSpan: 3.6,
  };
}
