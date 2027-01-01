import { LABELS, NAMES } from '@studytomy/game-engine/quilt-quarters';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { spool } from '../grade7-props';
import { sign as plainSign } from '../set-3d';
import { wasTested, type ModelProps } from '../../scene-kit';

/*
 * The Quilt Quarters in 3D: Rosa's sewing room. A patchwork quilt hangs on a
 * wooden quilt stand on her big sewing table, cut into exactly the pieces the
 * learner sets (equal, or one big and the rest small), with the coloured
 * patches in the story's cloth. Button shares are sewn onto button cards, one
 * card for each pile, four buttons to a row so every button can be counted.
 */

type Bench = ReturnType<typeof bench>;

const INK = '#172b3a';
const PLAIN = '#fffdf6';
const BINDING = '#b9770e';
const TABLE = '#c98f58';
const WALL = '#f6e4cf';
const FEATHER = '#5b8e7d';
const WING = '#3f6d5e';
/** Each cloth, with a thread colour that reads on it (as the flat picture). */
const CLOTH: Readonly<Record<string, string>> = {
  red: '#c0392b',
  blue: '#2f6fb2',
  gold: '#f2b01e',
};
const BUTTONS = ['#c0392b', '#2f6fb2', '#2e7d32', '#f2b01e'];

/** Letters at least 0.035 of the camera distance, so they read on a phone. */
const LETTERS = 0.24;

function sign(
  b: Bench,
  at: Solid['at'],
  size: readonly [number, number],
  text: string,
  options: { letters?: number; ink?: string; board?: string } = {},
) {
  plainSign(b, at, size, text, {
    frame: BINDING,
    letters: options.letters ?? LETTERS,
    ink: options.ink,
    board: options.board,
  });
}

/** Rosa: a round tailor bird in gold spectacles with a tape-measure scarf, facing +z. */
function rosa(cheer: boolean): Solid[] {
  const b = bench();
  b.ball(0, 0.42, 0, 0.56, 0.6, 0.5, FEATHER, { id: 'rosa-body' });
  b.ball(0, 0.36, 0.13, 0.38, 0.42, 0.28, '#d7ecdf', { id: 'rosa-belly' });
  b.ball(0, 0.84, 0.03, 0.4, 0.38, 0.38, FEATHER, { id: 'rosa-head' });
  b.cone(0, 1.06, -0.03, 0.1, 0.16, 0.06, WING, {
    id: 'rosa-crest',
    turn: [0, -20, 0],
  });
  b.cone(0, 0.8, 0.26, 0.1, 0.17, 0.1, '#f2b01e', {
    id: 'rosa-beak',
    turn: [0, 90, 0],
  });
  for (const side of [-1, 1]) {
    b.ball(side * 0.085, 0.88, 0.18, 0.1, 0.1, 0.06, '#ffffff', {
      id: `rosa-eye${side}`,
    });
    b.ball(side * 0.085, 0.88, 0.21, 0.05, 0.055, 0.03, INK, {
      id: `rosa-pupil${side}`,
    });
    b.ring(side * 0.085, 0.88, 0.225, 0.14, 0.018, 0.14, '#c9a227', {
      id: `rosa-lens${side}`,
      turn: [0, 90, 0],
      metal: true,
    });
    b.ball(side * 0.14, 0.79, 0.15, 0.07, 0.045, 0.03, '#f4a6a0', {
      id: `rosa-cheek${side}`,
    });
    // Wings rest at her sides, and fly up to clap when the quilt is fair.
    b.ball(
      side * (cheer ? 0.36 : 0.29),
      cheer ? 0.64 : 0.44,
      0.01,
      0.13,
      0.42,
      0.3,
      WING,
      { id: `rosa-wing${side}`, turn: [0, 0, side * (cheer ? -50 : 12)] },
    );
    b.disc(side * 0.09, 0.08, 0.02, 0.04, 0.16, 0.04, BINDING, {
      id: `rosa-leg${side}`,
    });
    b.ball(side * 0.09, 0.015, 0.07, 0.12, 0.03, 0.15, BINDING, {
      id: `rosa-foot${side}`,
    });
  }
  b.box(0, 0.88, 0.235, 0.05, 0.014, 0.014, '#c9a227', {
    id: 'rosa-bridge',
    metal: true,
  });
  b.cone(0, 0.3, -0.29, 0.22, 0.3, 0.08, WING, {
    id: 'rosa-tail',
    turn: [0, -115, 0],
  });
  // A yellow tape measure worn as a scarf, with one end hanging down.
  b.ring(0, 0.65, 0.02, 0.42, 0.05, 0.38, '#f2c84b', { id: 'rosa-scarf' });
  b.box(0.11, 0.5, 0.2, 0.06, 0.26, 0.015, '#f2c84b', {
    id: 'rosa-tape',
    turn: [0, 0, 8],
  });
  return b.solids;
}

/** The sewing room: table, wallpapered wall, window onto the street, shelf and bunting. */
function room(b: Bench) {
  // The big sewing table is the floor of the diorama.
  b.box(0, -0.06, 0.3, 9, 0.12, 3.8, TABLE, { rough: 0.5 });
  b.box(0, -0.2, 2.18, 9, 0.2, 0.06, '#a8743e');
  // Striped wallpaper and a skirting rail.
  b.box(0, 1.7, -1.65, 10, 3.6, 0.1, WALL, {
    rough: 0.95,
    print: { grid: [24, 1], ink: '#efd3b6' },
  });
  b.box(0, 0.06, -1.58, 10, 0.12, 0.06, '#a8743e');
  // A window onto Rosa's street, with little houses and soft curtains.
  const wx = 2.3;
  const wy = 2.05;
  b.box(wx, wy, -1.59, 1.5, 1.15, 0.03, '#bfe3f5');
  b.ball(wx - 0.3, wy - 0.62, -1.575, 1.2, 0.5, 0.02, '#9fd08a', {
    castShadow: false,
  });
  for (const [dx, w, h, wall, roof] of [
    [-0.38, 0.34, 0.34, '#f4c6a0', '#c0503f'],
    [0.05, 0.3, 0.46, '#fbe3a8', '#3a78a8'],
    [0.44, 0.34, 0.3, '#d9c3e8', '#5b8e7d'],
  ] as const) {
    b.box(wx + dx, wy - 0.42 + h / 2, -1.57, w, h, 0.02, wall, {
      castShadow: false,
    });
    b.cone(wx + dx, wy - 0.42 + h + 0.09, -1.57, w + 0.08, 0.18, 0.03, roof, {
      sides: 4,
      turn: [45, 0],
      castShadow: false,
    });
  }
  b.box(wx, wy, -1.55, 1.6, 0.07, 0.06, '#fff8ec');
  b.box(wx, wy, -1.55, 0.07, 1.25, 0.06, '#fff8ec');
  b.box(wx, wy + 0.6, -1.55, 1.66, 0.08, 0.08, '#fff8ec');
  b.box(wx, wy - 0.6, -1.52, 1.72, 0.08, 0.14, '#fff8ec');
  for (const side of [-1, 1])
    b.box(wx + side * 0.86, wy - 0.02, -1.5, 0.26, 1.32, 0.06, '#e9a7a0', {
      print: { grid: [2, 4], ink: '#f7d7cf' },
    });
  // A shelf of fabric bolts and thread on the left.
  const sx = -3;
  b.box(sx, 1.72, -1.42, 1.5, 0.06, 0.38, '#a8743e');
  for (const side of [-1, 1])
    b.box(sx + side * 0.6, 1.6, -1.52, 0.06, 0.2, 0.2, '#7b4f2e');
  ['#7a5ea8', '#e0a030', '#2f7f6f', '#e9a7a0', '#3a78a8'].forEach((c, i) =>
    b.box(sx - 0.55 + i * 0.27, 1.99, -1.42, 0.22, 0.48, 0.3, c, {
      rough: 0.9,
    }),
  );
  // Patchwork bunting strung across the wall.
  b.box(-0.3, 3.08, -1.5, 7.6, 0.015, 0.015, '#8a5a2f', { castShadow: false });
  ['#c0392b', '#f2b01e', '#2f6fb2', '#5b8e7d', '#e9a7a0', '#7a5ea8'].forEach(
    (c, i) =>
      b.plate(-3.7 + i * 1.36, 2.92, -1.5, 0.34, 0.3, 0.01, c, {
        outline: [
          [-0.5, 0.5],
          [0.5, 0.5],
          [0, -0.5],
        ],
        castShadow: false,
      }),
  );
}

/** A teal sewing machine at the back left of the table. */
function sewingMachine(b: Bench, x: number, z: number) {
  const body = '#7fb7b0';
  b.box(x, 0.06, z, 1, 0.12, 0.46, body, { rough: 0.35 });
  b.box(x + 0.32, 0.36, z, 0.26, 0.5, 0.34, body, { rough: 0.35 });
  b.box(x - 0.05, 0.66, z, 0.96, 0.2, 0.32, body, { rough: 0.35 });
  b.box(x - 0.44, 0.48, z, 0.2, 0.26, 0.28, body, { rough: 0.35 });
  b.box(x - 0.44, 0.31, z + 0.05, 0.02, 0.12, 0.02, '#c9ccd2', { metal: true });
  b.disc(x + 0.5, 0.56, z, 0.34, 0.06, 0.34, '#e8e2d6', { turn: [0, 0, 90] });
  b.box(x, 0.66, z + 0.165, 0.5, 0.05, 0.01, '#f2c84b', { metal: true });
  b.solids.push(...spool([x + 0.12, 0.76, z], '#c0392b', 0.18));
}

/** A tomato pincushion with pale pearl pins (never mistaken for buttons), scissors and spools on the table. */
function notions(b: Bench) {
  const PX = -3.05;
  const PZ = 0.8;
  b.ball(PX, 0.1, PZ, 0.28, 0.2, 0.28, '#d8473b');
  b.cone(PX, 0.22, PZ, 0.12, 0.07, 0.12, '#3f8248');
  for (const [dx, dz, c] of [
    [-0.07, 0.03, '#f7c6d0'],
    [0.06, -0.05, '#f4f1ea'],
    [0.02, 0.08, '#f4f1ea'],
  ] as const) {
    b.box(PX + dx, 0.24, PZ + dz, 0.012, 0.14, 0.012, '#c9ccd2', {
      metal: true,
    });
    b.ball(PX + dx, 0.31, PZ + dz, 0.04, 0.04, 0.04, c);
  }
  // Scissors, open, lying at the front left.
  b.box(-2.45, 0.02, 1.1, 0.5, 0.02, 0.05, '#c9ccd2', {
    turn: [18, 0],
    metal: true,
  });
  b.box(-2.45, 0.03, 1.1, 0.5, 0.02, 0.05, '#c9ccd2', {
    turn: [-18, 0],
    metal: true,
  });
  for (const dz of [-0.09, 0.09])
    b.ring(-2.15, 0.02, 1.1 + dz, 0.16, 0.035, 0.12, '#e0a030');
  b.solids.push(
    ...spool([2.95, 0, -0.75], '#2f6fb2'),
    ...spool([3.2, 0, -0.55], '#e0a030'),
  );
  // A stack of folded fabric on the back right.
  ['#d9c3e8', '#9fd0c8', '#fbe3a8'].forEach((c, i) =>
    b.box(3.05, 0.05 + i * 0.1, -1.15, 0.6, 0.09, 0.42, c, {
      turn: [i * 6 - 6, 0],
      rough: 0.9,
    }),
  );
}

const QUILT_W = 2.6;
const QUILT_H = 1.35;
const QUILT_X = -0.4;
const QUILT_Y = 0.5;
const RAIL = QUILT_Y + QUILT_H + 0.12;

/**
 * The quilt on its stand: one piece for each cut, the same widths as the flat
 * picture (equal, or one wide piece and the rest sharing what is left).
 */
function quilt(
  b: Bench,
  pieces: number,
  even: boolean,
  shaded: number,
  fabric: string,
) {
  const x0 = QUILT_X - QUILT_W / 2;
  // Quilt stand: feet, uprights, a rail with round knobs.
  for (const side of [-1, 1]) {
    const px = QUILT_X + side * (QUILT_W / 2 + 0.22);
    b.box(px, 0.04, 0, 0.12, 0.08, 0.6, '#7b4f2e');
    b.disc(px, (RAIL + 0.1) / 2, 0, 0.08, RAIL + 0.1, 0.08, '#8a5a2f', {
      taper: 0.85,
    });
    b.ball(px, RAIL + 0.16, 0, 0.13, 0.13, 0.13, '#e0a030', { metal: true });
  }
  b.disc(QUILT_X, RAIL, 0, 0.07, QUILT_W + 0.5, 0.07, '#8a5a2f', {
    turn: [0, 0, 90],
  });
  // Binding and a dark backing, so each seam shows as a clear line.
  b.box(
    QUILT_X,
    QUILT_Y + QUILT_H / 2,
    -0.03,
    QUILT_W + 0.16,
    QUILT_H + 0.16,
    0.03,
    BINDING,
  );
  b.box(
    QUILT_X,
    QUILT_Y + QUILT_H / 2,
    -0.01,
    QUILT_W,
    QUILT_H,
    0.02,
    '#3a3f4a',
  );
  // Two loops hang the quilt from the rail.
  for (const side of [-0.3, 0.3])
    b.box(
      QUILT_X + side * QUILT_W,
      RAIL - 0.09,
      -0.01,
      0.1,
      0.2,
      0.02,
      BINDING,
    );

  const big = pieces === 2 ? 0.68 : 0.52;
  const widths = Array.from({ length: pieces }, (_, i) =>
    even
      ? QUILT_W / pieces
      : i === 0
        ? QUILT_W * big
        : (QUILT_W * (1 - big)) / Math.max(1, pieces - 1),
  );
  const seam = 0.028;
  let left = x0;
  widths.forEach((width, i) => {
    const cx = left + width / 2;
    left += width;
    const coloured = i < shaded;
    b.box(
      cx,
      QUILT_Y + QUILT_H / 2,
      0.01,
      width - seam,
      QUILT_H - seam,
      0.03,
      coloured ? fabric : PLAIN,
      { id: `patch${i}`, rough: 0.92 },
    );
    // Three white buttons sewn on each coloured patch, as in the flat picture.
    if (coloured)
      for (let k = 0; k < 3; k++)
        b.disc(
          cx,
          QUILT_Y + QUILT_H * (0.86 - k * 0.19),
          0.03,
          0.11,
          0.025,
          0.11,
          '#ffffff',
          { id: `patch${i}-dot${k}`, turn: [0, 90, 0], rough: 0.3 },
        );
    // A sewn-in name tag with the piece's number.
    b.box(cx, QUILT_Y + 0.22, 0.03, 0.26, 0.32, 0.012, '#fff8ec', {
      id: `tag${i}`,
      print: { text: `${i + 1}`, letters: LETTERS },
    });
  });
}

function scene(): { b: Bench } {
  const b = bench();
  room(b);
  sewingMachine(b, -2.75, -0.75);
  notions(b);
  return { b };
}

function finish(
  b: Bench,
  cheer: boolean,
  at: Solid['at'],
  yaw: number,
  focus: Model3D['focus'],
  distance: number,
): Model3D {
  b.solids.push(...place(rosa(cheer), at, 1, yaw));
  return {
    solids: b.solids,
    focus,
    distance,
    sky: '#f8e7d2',
    horizon: '#fff6ea',
    lighting: 'studio',
    lamps: [{ at: [0.4, 2.9, 1.6], color: '#ffe6c2', power: 1.3, reach: 7 }],
    shadowSpan: 4,
  };
}

function equalParts({ setup, outcome }: ModelProps): Model3D {
  const { b } = scene();
  const pieces = Math.max(1, Math.min(6, Number(setup.pieces) || 1));
  const even = setup.sizes === 'even';
  quilt(b, pieces, even, 1, CLOTH.red);
  sign(
    b,
    [QUILT_X, RAIL + 0.52, 0],
    [2.7, 0.66],
    `${pieces} pieces,\n${even ? 'all the same size' : 'not the same size'}`,
  );
  sign(
    b,
    [QUILT_X, 0.42, 0.8],
    [3.2, 0.66],
    `One piece is:\n${NAMES[String(setup.name)] ?? ''}`,
  );
  const solved = wasTested(outcome) && outcome === 'solved';
  if (solved)
    sign(b, [1.85, 1.6, 0.3], [1.5, 0.4], 'Fair shares!', {
      ink: '#2e7d32',
    });
  return finish(b, solved, [1.85, 0, 0.3], -25, [0.15, 1.3, 0.2], 5.1);
}

function shapeParts({ level, setup, outcome }: ModelProps): Model3D {
  const { b } = scene();
  const parts = Math.max(1, Math.min(6, Number(setup.parts) || 1));
  const shaded = Math.max(0, Math.min(parts, Number(setup.shaded) || 0));
  const fabric = CLOTH[String(level.goal.cloth ?? 'red')] ?? CLOTH.red;
  quilt(b, parts, true, shaded, fabric);
  sign(
    b,
    [QUILT_X, RAIL + 0.52, 0],
    [2.7, 0.66],
    `${shaded} coloured of\n${parts} equal patches`,
  );
  sign(
    b,
    [QUILT_X, 0.38, 0.8],
    [2.2, 0.56],
    `Fraction: ${LABELS[String(setup.label)] ?? ''}`,
    { letters: 0.3 },
  );
  // A roll of the story's cloth beside Rosa.
  b.disc(1.3, 0.13, -0.55, 0.26, 0.9, 0.26, fabric, {
    turn: [0, 0, 90],
    rough: 0.9,
  });
  const solved = outcome === 'solved';
  return finish(b, solved, [1.85, 0, 0.3], -25, [0.15, 1.3, 0.2], 5.1);
}

/** Button cards: one card per pile, buttons sewn four to a row. */
function shareButtons({ level, setup, outcome }: ModelProps): Model3D {
  const { b } = scene();
  const groups = Math.max(1, Math.min(5, Number(setup.groups) || 1));
  const each = Math.max(0, Math.min(12, Number(setup.each) || 0));
  const total = Number(level.goal.total) || 0;
  const gap = 0.98;
  const centre = -0.95;
  const cardW = 0.86;
  const cardH = 0.74;
  const pitch = 0.19;
  // A green cutting mat under the button cards.
  b.box(centre, 0.01, 0.45, 5.3, 0.02, 1.7, '#3f8f6b', {
    rough: 0.7,
    print: { grid: [20, 6], face: 'top', ink: '#7dbf9c' },
  });
  for (let pile = 0; pile < groups; pile++) {
    const x = centre + (pile - (groups - 1) / 2) * gap;
    // A wooden block with the pile's count, the card standing on it.
    b.box(x, 0.38, 0.1, 0.92, 0.72, 0.24, '#f5deb3', {
      id: `pile${pile}`,
      print: { text: `Pile ${pile + 1}:\n${each}`, letters: 0.27 },
    });
    b.box(x, 0.78 + cardH / 2, 0.04, cardW, cardH, 0.025, '#fff8ec', {
      id: `card${pile}`,
    });
    for (let k = 0; k < each; k++)
      b.ring(
        x + ((k % 4) - 1.5) * pitch,
        0.78 + cardH - 0.14 - Math.floor(k / 4) * (pitch + 0.03),
        0.065,
        0.15,
        0.05,
        0.15,
        BUTTONS[k % 4],
        { id: `button${pile}-${k}`, turn: [0, 90, 0], rough: 0.35 },
      );
  }
  sign(
    b,
    [centre, 2.1, -0.45],
    [3.9, 0.72],
    `${total} buttons to share fairly\n${groups} equal piles`,
  );
  if ('left' in setup) {
    // The button tin, labelled with the learner's count for what stays inside.
    b.box(2.1, 0.22, -0.6, 1.0, 0.44, 0.5, '#8fb4c9', {
      metal: true,
      rough: 0.4,
      print: { text: `Tin: ${setup.left}`, letters: 0.27, ink: '#ffffff' },
    });
    b.box(2.1, 0.47, -0.6, 1.04, 0.06, 0.54, '#6f97ad', { metal: true });
  }
  const solved = outcome === 'solved';
  // Rosa perches on the tin lid when there is one.
  const perch: Solid['at'] =
    'left' in setup ? [2.1, 0.5, -0.62] : [1.95, 0, -0.6];
  return finish(b, solved, perch, -30, [-0.35, 1.2, 0], 5.5);
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'equal') return equalParts(props);
  if (props.level.mode === 'shape') return shapeParts(props);
  return shareButtons(props);
}
