import { beamFromRight } from '@studytomy/game-engine/beam-keeper';
import type { Lamp, Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * The Beam Keeper in 3D: Starling Point harbour at dusk. A giant cream
 * protractor stands on the harbour wall, with the keeper's lamp at its vertex
 * and the beam turning across its two scales. Captain Wren keeps watch from
 * the wall, the lighthouse glows on the headland and the fleet waits at sea.
 *
 * The protractor is drawn in the plane of the screen, so every angle is shown
 * true. Its radius matches the flat picture: 200 flat units are R metres, so
 * the beam, the boat's distance and the arc keep the flat picture's sizes.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

/** The protractor's radius, in metres. */
const R = 2.2;
/** Metres for one unit of the flat picture, where the radius is 200. */
const U = R / 200;
/** Height of the harbour wall top, where the vertex sits. */
const VY = 1.85;
/** The yaw that turns the protractor square on to the starting camera. */
const FACE = 25;

const NAVY = '#102746';
const CREAM = '#fcf7e9';
const WALL = '#7d4327';
const STONE = '#5a6a83';
const STONE_DARK = '#46546c';
const SEA = '#0a526a';
const RIGHT_INK = '#064f79';
const LEFT_INK = '#9b340e';

const rad = (degrees: number) => (degrees * Math.PI) / 180;
/** A point at an angle (anticlockwise from the right) and radius from a centre. */
const polar = (
  [cx, cy]: readonly [number, number],
  angle: number,
  radius: number,
): [number, number] => [
  cx + radius * Math.cos(rad(angle)),
  cy + radius * Math.sin(rad(angle)),
];

/** Mixes a colour towards another, for the faded scale. */
function mix(a: string, b: string, t: number) {
  const channel = (hex: string, i: number) =>
    parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(channel(a, i) * (1 - t) + channel(b, i) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

/** A half-disc outline in metres, for a plate of size 1 centred on the vertex. */
function halfDisc(radius: number, below = 0): [number, number][] {
  const points: [number, number][] = [];
  for (let a = 0; a <= 180; a += 4)
    points.push([radius * Math.cos(rad(a)), radius * Math.sin(rad(a))]);
  if (below > 0) points.push([-radius, -below], [radius, -below]);
  return points;
}

/** A pie slice from one angle to another, in metres from the vertex. */
function slice(from: number, to: number, radius: number): [number, number][] {
  const points: [number, number][] = [[0, 0]];
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 3));
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    points.push([radius * Math.cos(rad(a)), radius * Math.sin(rad(a))]);
  }
  return points;
}

/** Captain Wren: a round brown wren in a captain's cap with a brass spyglass. */
function wren(happy: boolean): Solid[] {
  const b = bench();
  const BODY = '#95694a';
  b.ball(0, 0.32, 0, 0.56, 0.54, 0.5, BODY, { id: 'wren-body', rough: 0.85 });
  b.ball(0, 0.27, 0.13, 0.36, 0.36, 0.28, '#f2e1cd', {
    id: 'wren-belly',
    rough: 0.9,
  });
  b.ball(0, 0.66, 0.04, 0.38, 0.36, 0.36, BODY, { id: 'wren-head' });
  for (const side of [-1, 1]) {
    b.ball(side * 0.08, 0.69, 0.2, 0.07, 0.08, 0.04, '#172b3a', {
      id: `wren-eye${side}`,
      rough: 0.2,
    });
    b.ball(side * 0.08 + 0.015, 0.71, 0.222, 0.022, 0.022, 0.015, '#ffffff', {
      id: `wren-shine${side}`,
      glow: 0.2,
    });
    b.ball(side * 0.12, 0.61, 0.17, 0.07, 0.04, 0.03, '#e79a8a', {
      id: `wren-cheek${side}`,
    });
    // Wings: tucked in, or raised in a cheer when the boat is lit.
    b.ball(side * 0.27, happy ? 0.5 : 0.33, 0, 0.12, 0.34, 0.3, '#7e5636', {
      id: `wren-wing${side}`,
      turn: [0, 0, side * (happy ? -55 : 12)],
      rough: 0.85,
    });
    b.disc(side * 0.08, 0.05, 0.04, 0.03, 0.1, 0.03, '#e08a3a', {
      id: `wren-leg${side}`,
    });
    b.ball(side * 0.08, 0.01, 0.08, 0.09, 0.03, 0.12, '#e08a3a', {
      id: `wren-foot${side}`,
    });
  }
  b.cone(0, 0.63, 0.26, 0.07, 0.13, 0.07, '#f0a43a', {
    id: 'wren-beak',
    turn: [0, 90],
  });
  // A wren's tail is cocked straight up behind her.
  b.pill(0, 0.56, -0.25, 0.1, 0.36, 0.07, '#6b4a32', {
    id: 'wren-tail',
    turn: [0, -28],
  });
  // The captain's cap: crown, gold band and a glossy peak.
  b.disc(0, 0.9, 0.03, 0.3, 0.13, 0.3, '#01304c', {
    id: 'wren-cap',
    taper: 1.15,
    rough: 0.4,
  });
  b.disc(0, 0.85, 0.03, 0.31, 0.04, 0.31, '#f2a900', {
    id: 'wren-band',
    metal: true,
  });
  b.ball(0, 0.84, 0.17, 0.24, 0.035, 0.14, '#01304c', {
    id: 'wren-peak',
    rough: 0.3,
  });
  b.ball(0, 0.92, 0.18, 0.05, 0.05, 0.02, '#f2a900', {
    id: 'wren-badge',
    metal: true,
  });
  // The brass spyglass tucked under her wing.
  b.disc(0.2, 0.28, 0.2, 0.06, 0.3, 0.06, '#c9a227', {
    id: 'wren-glass',
    metal: true,
    taper: 0.75,
    turn: [30, 0, 70],
  });
  return b.solids;
}

/** A little fishing boat with a sail and a lantern, facing the front. */
function boat(
  b: Bench,
  [x, y, z]: V3,
  s: number,
  hull: string,
  lit: number,
  extra: Partial<Solid> = {},
  id?: string,
) {
  const tag = (part: string) => (id ? { id: `${id}-${part}` } : {});
  const HULL: [number, number][] = [
    [-0.5, 0.5],
    [0.5, 0.5],
    [0.3, -0.5],
    [-0.3, -0.5],
  ];
  const SAIL: [number, number][] = [
    [0, 0],
    [0, 1],
    [0.7, 0],
  ];
  b.plate(x, y - 0.18 * s, z - 0.02 * s, 1.06 * s, 0.32 * s, 0.2 * s, NAVY, {
    outline: HULL,
    ...extra,
    ...tag('keel'),
  });
  b.plate(x, y - 0.18 * s, z, s, 0.26 * s, 0.24 * s, hull, {
    outline: HULL,
    rough: 0.45,
    ...extra,
    ...tag('hull'),
  });
  b.box(x, y + 0.28 * s, z, 0.035 * s, 0.62 * s, 0.035 * s, NAVY, {
    ...extra,
    ...tag('mast'),
  });
  b.plate(
    x + 0.03 * s,
    y + 0.02 * s,
    z,
    0.56 * s,
    0.54 * s,
    0.02 * s,
    '#fff9dc',
    {
      outline: SAIL,
      ...extra,
      ...tag('sail'),
    },
  );
  b.ball(x, y, z + 0.06 * s, 0.11 * s, 0.11 * s, 0.11 * s, '#ffde76', {
    glow: lit,
    ...extra,
    ...tag('lantern'),
  });
}

/** The dusk backdrop: sea, headlands, lighthouse, cottage, moon and stars. */
function harbour(b: Bench, solved: boolean) {
  b.box(0, -0.15, -3.6, 18, 0.3, 13, SEA, { rough: 0.32 });
  // Light on the water: cool ripples and warm glints from the sunset.
  (
    [
      [-3.6, 1.1, 0.5, '#70c5cd'],
      [-1.2, 1.6, 0.36, '#70c5cd'],
      [1.4, 1.3, 0.44, '#fcca84'],
      [3.4, 1.7, 0.3, '#70c5cd'],
      [-2.4, -1.6, 0.6, '#fcca84'],
      [0.6, -2.2, 0.5, '#70c5cd'],
      [3.2, -1.4, 0.42, '#70c5cd'],
      [-4.4, -3.4, 0.7, '#fcca84'],
    ] as const
  ).forEach(([x, z, w, color]) =>
    b.box(x, 0.006, z, w, 0.012, 0.04, color, {
      motion: 'pulse',
      castShadow: false,
      glow: 0.25,
    }),
  );
  // Far headlands in two layers, as in the flat picture.
  b.ball(-5.5, -0.2, -9.5, 9, 3.4, 3, '#304971', { castShadow: false });
  b.ball(5, -0.2, -10, 10, 4, 3, '#304971', { castShadow: false });
  b.ball(-0.5, -0.2, -7.5, 7, 1.7, 2, '#173758', { castShadow: false });
  b.ball(6, -0.2, -7, 5, 2.4, 2, '#173758', { castShadow: false });

  // The lighthouse on its rocky point.
  const [lx, lz] = [-4.6, -3.2];
  b.ball(lx, 0.05, lz, 2.2, 0.9, 1.6, '#3b465c', { rough: 0.95 });
  b.ball(lx + 0.9, 0, lz + 0.5, 1.2, 0.6, 1, '#4a556c', { rough: 0.95 });
  b.disc(lx, 1.55, lz, 0.72, 2.3, 0.72, '#f9efce', { taper: 0.7 });
  b.disc(lx, 1.0, lz, 0.69, 0.3, 0.69, '#dc5742', { taper: 0.95 });
  b.disc(lx, 1.9, lz, 0.6, 0.3, 0.6, '#dc5742', { taper: 0.95 });
  b.disc(lx, 2.74, lz, 0.74, 0.07, 0.74, NAVY);
  b.disc(lx, 2.98, lz, 0.4, 0.42, 0.4, '#ffdf70', {
    glow: 0.8,
    sides: 8,
    motion: 'flicker',
  });
  b.cone(lx, 3.34, lz, 0.56, 0.32, 0.56, NAVY, { sides: 8 });
  b.ball(lx, 3.54, lz, 0.1, 0.1, 0.1, '#f2a900', { metal: true });
  // The keeper's cottage, its window lit for the evening.
  b.box(lx + 1.15, 0.62, lz + 0.15, 0.9, 0.5, 0.6, '#efe2c8');
  b.cone(lx + 1.15, 1.04, lz + 0.15, 1.05, 0.36, 0.78, '#b8473a', {
    sides: 4,
    turn: [45, 0],
  });
  b.box(lx + 1.15, 0.62, lz + 0.46, 0.22, 0.2, 0.02, '#ffd27a', { glow: 0.7 });
  b.box(lx + 1.5, 1.35, lz + 0.15, 0.02, 0.5, 0.02, NAVY);
  b.box(lx + 1.6, 1.52, lz + 0.15, 0.2, 0.12, 0.01, '#f2a900', {
    motion: 'sway',
  });

  // The fleet waits beyond the harbour wall, lanterns lit.
  boat(b, [1.4, 0.2, -4.2], 0.9, '#cf4533', 0.6, { motion: 'bob' });
  boat(b, [3.8, 0.2, -3.2], 0.8, '#2f7f6f', 0.6, { motion: 'bob' });
  boat(b, [-2.2, 0.2, -5.6], 0.75, '#e0a030', solved ? 0.8 : 0.5, {
    motion: 'bob',
  });

  // The last of the sunset glowing low behind the headlands, in soft bands.
  for (let i = 0; i < 6; i++)
    b.box(
      0,
      0.35 + i * 0.5,
      -12.5 - i * 0.01,
      40,
      0.56,
      0.1,
      mix('#ffab81', '#3d5a8c', i / 6),
      {
        glow: 0.5 - i * 0.07,
        castShadow: false,
      },
    );
  // A crescent moon and the first stars.
  b.ball(5.2, 4.2, -11, 0.9, 0.9, 0.3, '#ffefd0', {
    glow: 0.8,
    castShadow: false,
  });
  b.ball(4.96, 4.38, -10.8, 0.82, 0.82, 0.3, '#2c467a', { castShadow: false });
  (
    [
      [-6.5, 4.4],
      [-4.2, 3.7],
      [-1.8, 4.6],
      [0.8, 3.9],
      [2.6, 4.8],
      [3.6, 3.6],
      [-3, 5.1],
      [7.4, 3.8],
    ] as const
  ).forEach(([x, y], i) =>
    b.ball(
      x,
      y,
      -11.5,
      i % 3 ? 0.07 : 0.11,
      i % 3 ? 0.07 : 0.11,
      0.05,
      '#fff6d1',
      {
        glow: 0.9,
        castShadow: false,
      },
    ),
  );
}

/** The harbour wall along the starting ray, with the lamp's round bastion at its end. */
function wall(b: Bench, side: number) {
  const reach = 4.4;
  const mid = (side * reach) / 2;
  b.box(mid, (VY - 0.3) / 2, -0.45, reach, VY + 0.3, 0.84, STONE, {
    rough: 0.95,
    print: { grid: [9, 5], ink: STONE_DARK },
  });
  // The wall's top is the starting ray, drawn in the flat picture's brown.
  b.box(mid + side * 0.02, VY, -0.42, reach + 0.04, 0.08, 0.96, WALL, {
    rough: 0.7,
  });
  // The bastion under the vertex, where the lamp stands.
  b.disc(0, (VY - 0.3) / 2, -0.45, 0.9, VY + 0.3, 0.9, STONE_DARK, {
    rough: 0.95,
    sides: 8,
  });
  b.disc(0, VY - 0.05, -0.45, 0.98, 0.08, 0.98, '#6b4632', { sides: 8 });
  // Weed and a lifebuoy on the sea face.
  b.box(mid, 0.12, 0.0, reach, 0.16, 0.02, '#2f5f4a', { rough: 1 });
  b.ring(side * 3.75, 1.0, 0.02, 0.34, 0.07, 0.34, '#e04b3a', {
    turn: [0, 90],
  });
  b.ring(side * 3.75, 1.0, 0.03, 0.2, 0.02, 0.2, '#fff4e4', { turn: [0, 90] });
  sign(b, [side * 2.75, 1.05, 0.06], [1.3, 0.3], 'Harbour wall', {
    letters: 0.17,
  });
}

/** The giant protractor: its centre, turn and which zero is in use. */
function protractor(
  b: Bench,
  centre: readonly [number, number],
  turn: number,
  zero: string | undefined,
) {
  const [cx, cy] = centre;
  const at = (angle: number, radius: number) =>
    polar(centre, angle + turn, radius);
  const plateTurn = { turn: [0, 0, turn] as const };
  b.plate(cx, cy, -0.03, 1, 1, 0.04, NAVY, {
    outline: halfDisc(R + 0.035, 0.035),
    id: 'pro-rim',
    ...plateTurn,
  });
  b.plate(cx, cy, 0, 1, 1, 0.04, CREAM, {
    outline: halfDisc(R),
    id: 'pro-face',
    rough: 0.75,
    ...plateTurn,
  });
  b.plate(cx, cy, 0.024, 1, 1, 0.008, '#96bbc4', {
    outline: halfDisc(124 * U + 0.018),
    id: 'pro-inner-rim',
    ...plateTurn,
  });
  b.plate(cx, cy, 0.028, 1, 1, 0.008, '#d6edf1', {
    outline: halfDisc(124 * U),
    id: 'pro-inner',
    rough: 0.5,
    ...plateTurn,
  });
  // Marks every 5°, longer every 10°.
  for (let i = 0; i <= 36; i++) {
    const long = i % 2 === 0;
    const inner = (long ? 185 : 192) * U;
    const [x, y] = at(i * 5, (199 * U + inner) / 2);
    b.box(x, y, 0.03, 199 * U - inner, long ? 0.022 : 0.013, 0.012, '#203447', {
      id: `tick${i}`,
      turn: [0, 0, i * 5 + turn],
      castShadow: false,
    });
  }
  // The centre mark: a short line along the base and one straight up.
  const [ux, uy] = at(90, 0.065);
  b.box(cx, cy, 0.034, 0.22, 0.018, 0.01, '#172d45', {
    id: 'pro-mark-base',
    ...plateTurn,
  });
  b.box(ux, uy, 0.034, 0.018, 0.13, 0.01, '#172d45', {
    id: 'pro-mark-up',
    ...plateTurn,
  });
  // The two scales: the inner one counts up from the right, the outer one
  // from the left. The scale not in use fades, as in the flat picture.
  for (const scale of ['right', 'left'] as const) {
    const ink = scale === 'right' ? RIGHT_INK : LEFT_INK;
    const faded = zero !== undefined && zero !== scale;
    const radius = (scale === 'right' ? 143 : 172) * U;
    for (let i = 0; i <= 18; i++) {
      const value = scale === 'right' ? i * 10 : 180 - i * 10;
      const [px, py] = at(i * 10, radius);
      // The zeros and 180s sit just above the base line.
      const [lx, ly] =
        i === 0 || i === 18 ? polar([px, py], 90 + turn, 0.11) : [px, py];
      // Sized to read at least 10 px high on a 390 px phone at the start view.
      b.box(lx, ly, 0.036, 0.3, 0.2, 0.006, CREAM, {
        id: `${scale}-${i}`,
        print: {
          text: String(value),
          ink: faded ? mix(ink, CREAM, 0.55) : ink,
          letters: scale === 'right' ? 0.165 : 0.18,
        },
        castShadow: false,
        rough: 0.75,
      });
    }
  }
  // A glowing ring round the zero that is in use.
  if (zero === 'left' || zero === 'right') {
    const [zx, zy] = polar(
      at(zero === 'right' ? 0 : 180, (zero === 'right' ? 143 : 172) * U),
      90 + turn,
      0.11,
    );
    b.ring(
      zx,
      zy,
      0.045,
      0.32,
      0.026,
      0.32,
      zero === 'right' ? '#1f8fc9' : '#e0612a',
      {
        id: 'zero-ring',
        turn: [0, 90],
        glow: 0.5,
        castShadow: false,
      },
    );
  }
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const left = level.goal.ray === 'left';
  const side = left ? -1 : 1;
  const wallAngle = left ? 180 : 0;
  const angle = beamFromRight(level, setup);
  const reading = level.mode === 'read';
  const lining = level.mode === 'line-up';
  const solved = outcome === 'solved';
  const vertex: [number, number] = [0, VY];

  harbour(b, solved);
  wall(b, side);

  // The protractor: fixed on the vertex, or knocked loose while lining up.
  const turn = lining && setup.baseline === 'beam' ? (left ? -50 : 50) : 0;
  const slide = lining
    ? ({ middle: 100, end: 200 }[String(setup.centre)] ?? 0) * U * side
    : 0;
  const zero =
    setup.zero !== undefined
      ? String(setup.zero)
      : level.stage === 2
        ? String(level.goal.ray)
        : undefined;
  protractor(b, [slide, VY], turn, zero);

  // The angle: a teal slice from the wall to the beam.
  const span = Math.abs(angle - wallAngle);
  if (span >= 1) {
    b.plate(0, VY, 0.04, 1, 1, 0.006, '#0c6472', {
      outline: slice(wallAngle, angle, 47 * U + 0.03),
      id: 'arc-rim',
      glide: false,
      castShadow: false,
    });
    b.plate(0, VY, 0.044, 1, 1, 0.006, '#3fb3b8', {
      outline: slice(wallAngle, angle, 47 * U),
      id: 'arc',
      clear: 0.35,
      glide: false,
      castShadow: false,
    });
  }

  // The beam from the lamp. A turning beam pops to each new angle, so it
  // never seems to slide off its lamp.
  const length = reading ? 110 * U * Number(level.goal.length) : 207 * U;
  const long = reading && Number(level.goal.length) > 1;
  const [ex, ey] = polar(vertex, angle, length);
  const [mx, my] = polar(vertex, angle, length / 2);
  b.box(mx, my, 0.07, length, 0.05, 0.05, solved ? '#f29b13' : '#d34a18', {
    id: 'beam',
    turn: [0, 0, angle],
    glow: solved ? 0.8 : 0.35,
    glide: false,
    castShadow: false,
  });
  if (solved) {
    b.box(mx, my, 0.07, length, 0.16, 0.16, '#ffcb33', {
      id: 'beam-glow',
      turn: [0, 0, angle],
      glow: 0.6,
      clear: 0.72,
      glide: false,
      castShadow: false,
    });
  }
  // A short beam is followed to the scale with a dashed line.
  if (length < 200 * U) {
    const from = length + 0.03;
    const to = 200 * U;
    const dashes = Math.floor((to - from) / 0.1);
    for (let i = 0; i < dashes; i++) {
      const [dx, dy] = polar(vertex, angle, from + (i + 0.3) * 0.1);
      b.box(dx, dy, 0.066, 0.06, 0.022, 0.012, '#934216', {
        id: `dash${i}`,
        turn: [0, 0, angle],
        glide: false,
        castShadow: false,
      });
    }
  }

  // The lamp at the vertex, ringed in navy.
  b.ring(0, VY, 0.06, 0.2, 0.03, 0.2, NAVY, { turn: [0, 90], metal: true });
  b.ball(0, VY, 0.08, 0.15, 0.15, 0.1, '#ffcb3e', {
    glow: solved ? 0.9 : 0.6,
    castShadow: false,
  });

  // The boat on the beam: always when reading, and lit up once solved.
  if (reading || solved)
    boat(
      b,
      [ex, ey, 0.12],
      0.5,
      '#cf4533',
      solved ? 0.9 : 0.3,
      { glide: false, castShadow: false },
      'boat',
    );

  // What the learner has set that the picture cannot show as a place.
  if (reading)
    sign(
      b,
      [side * 1.15, 1.0, 0.06],
      [1.4, 0.6],
      `Reading: ${setup.reading}°\nZero on the ${setup.zero}`,
      { letters: 0.17 },
    );
  else if (lining)
    sign(
      b,
      [side * 1.15, 1.05, 0.06],
      [1.4, 0.32],
      `Zero on the ${setup.zero}`,
      {
        letters: 0.17,
      },
    );

  // Captain Wren keeps watch from a stone mooring post in front of the
  // lamp, with the keeper's rowing boat tied up beside her.
  const post = -side * 1.35;
  const pz = 0.95;
  b.disc(post, 0.35, pz, 0.56, 1.3, 0.56, STONE_DARK, {
    rough: 0.95,
    taper: 0.9,
  });
  b.disc(post, 1.02, pz, 0.6, 0.06, 0.6, '#6b4632');
  b.ring(post, 0.7, pz, 0.58, 0.05, 0.58, '#c9a46a', { rough: 0.9 });
  const row = post - side * 0.95;
  b.pill(row, 0.03, pz + 0.35, 0.34, 1.05, 0.34, '#e8dcc4', {
    turn: [0, 0, 90],
    motion: 'bob',
  });
  b.pill(row, 0.09, pz + 0.35, 0.24, 0.9, 0.24, '#7a4f2c', {
    turn: [0, 0, 90],
    motion: 'bob',
  });
  b.box(row, 0.19, pz + 0.35, 0.08, 0.03, 0.3, '#c58b52', { motion: 'bob' });
  b.solids.push(...place(wren(solved), [post, 1.05, pz], 0.9, side * 20));

  const lamps: Lamp[] = [
    { at: [-4.6, 3, -3.2], color: '#ffe3a0', power: 2.4, reach: 6 },
    { at: [0, VY + 0.6, 1.6], color: '#ffe6bf', power: 2.4, reach: 6 },
    { at: [side * 1.8, 0.7, 1.8], color: '#9fc4ff', power: 1.2, reach: 5 },
  ];

  // The whole harbour turns to face the camera's starting angle, so the
  // protractor is seen square on and every angle on it looks true.
  const spin = (p: V3): [number, number, number] => {
    const [x, y, z] = place(
      [{ shape: 'box', at: p, size: [0, 0, 0], color: NAVY }],
      [0, 0, 0],
      1,
      FACE,
    )[0].at;
    return [x, y, z];
  };
  return {
    solids: place(b.solids, [0, 0, 0], 1, FACE),
    focus: spin(
      lining
        ? [side * 1.3, VY + 0.35, 0.2]
        : long
          ? [side * 0.15, VY + 1.0, 0.3]
          : [side * 0.1, VY + 0.78, 0.3],
    ),
    distance: lining ? 6.6 : long ? 5.7 : 5.0,
    sky: '#0c1b3a',
    horizon: '#3d5a8c',
    lighting: 'stage',
    lamps: lamps.map((lamp) => ({ ...lamp, at: spin(lamp.at) })),
    shadowSpan: 5.5,
  };
}
