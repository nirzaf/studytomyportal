import { greenhouseRescue, HABITATS } from '@studytomy/game-engine/greenhouse-rescue';
import type { Value } from '@studytomy/game-engine/types';
import { rotation, type Model3D, type Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign, tree } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * Greenhouse Rescue in 3D: a sunlit Victorian-style glasshouse where Sprig,
 * the robot gardener with a watering-can arm, helps rebuild plants whose
 * labels blew away. Build and label levels show a glass-fronted cut-away of
 * the desert or pond room, with the model plant drawn to the flat picture's
 * proportions (1 px = 1.2 cm): a long stalk reaches the pond surface, a thin
 * or thick stem does not. Prediction levels show the potting bench and the
 * three room doors.
 */

type Bench = ReturnType<typeof bench>;
type Mood = 'none' | 'happy' | 'think';

/** Metres for each pixel of the flat picture's plant. */
const S = 0.012;
/** The glasshouse floor. Habitat soil tops sit at y = 0. */
const F = -0.62;
/** Pond water depth, from the mud to the surface (116 px in the flat picture). */
const DEPTH = 116 * S;
/** Half the width and half the depth of the habitat display tank. */
const HW = 1.75;
const HD = 0.6;

const INK = '#172b3a';
const STEM = '#4a9a55';
const STEM_DARK = '#22592c';
const RIB = '#2f7a3c';
const LEAF = '#5cb06a';
const VEIN = '#b5e3b4';
const ROOT = '#f0dcae';
const WILT = {
  stem: '#a59a48',
  dark: '#7d6f32',
  rib: '#8a7c3a',
  leaf: '#b8a852',
};
const FRAME = '#f4f7f2';
const GLASS = '#dff2ee';
const POT = '#b8582b';

/* Rotations ---------------------------------------------------------------- */

type Quaternion = [number, number, number, number];
const deg = (radians: number) => (radians * 180) / Math.PI;

/** Turn angles [Y, X, Z] for a quaternion, as the stage applies them. */
function toTurn([x, y, z, w]: Quaternion): [number, number, number] {
  const m13 = 2 * (x * z + y * w);
  const m33 = 1 - 2 * (x * x + y * y);
  const m21 = 2 * (x * y + z * w);
  const m22 = 1 - 2 * (x * x + z * z);
  const m23 = 2 * (y * z - x * w);
  const m31 = 2 * (x * z - y * w);
  const m11 = 1 - 2 * (y * y + z * z);
  const clamped = Math.max(-1, Math.min(1, m23));
  const ax = Math.asin(-clamped);
  if (Math.abs(clamped) < 0.9999999)
    return [deg(Math.atan2(m13, m33)), deg(ax), deg(Math.atan2(m21, m22))];
  return [deg(Math.atan2(-m31, m11)), deg(ax), 0];
}

/** Tilts a group of solids in the picture plane about a pivot (degrees, anticlockwise). */
function tilt(
  solids: readonly Solid[],
  pivot: readonly [number, number],
  degrees: number,
  shift: readonly [number, number] = [0, 0],
): Solid[] {
  const a = (degrees * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const qz: Quaternion = [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
  return solids.map((solid) => {
    const [x, y, z] = solid.at;
    const dx = x - pivot[0];
    const dy = y - pivot[1];
    const q = (rotation(solid.turn) ?? [0, 0, 0, 1]) as Quaternion;
    const [ax, ay, az, aw] = qz;
    const [bx, by, bz, bw] = q;
    const composed: Quaternion = [
      aw * bx + ax * bw + ay * bz - az * by,
      aw * by - ax * bz + ay * bw + az * bx,
      aw * bz + ax * by - ay * bx + az * bw,
      aw * bw - ax * bx - ay * by - az * bz,
    ];
    return {
      ...solid,
      at: [
        pivot[0] + dx * c - dy * s + shift[0],
        pivot[1] + dx * s + dy * c + shift[1],
        z,
      ],
      turn: degrees ? toTurn(composed) : solid.turn,
    };
  });
}

/* The model plant ---------------------------------------------------------- */

/** The long, bendy stalk from the flat picture: a gentle S up to 118 px. */
function stalkAt(t: number): [number, number] {
  const u = 1 - t;
  return [
    60 * t * u * (2 * t - 1) * S,
    (3 * u * u * t * 40 + 3 * u * t * t * 80 + t * t * t * 118) * S,
  ];
}

interface PlantLook {
  stem: Value;
  leaf: Value;
  roots?: Value;
  wilt?: boolean;
  bloom?: boolean;
  /** Front of the plant, along z, where its cut-away parts are drawn. */
  z?: number;
}

/**
 * A model plant built from its parts, with the base of the stem at the
 * origin. Parts above the ground and below it are kept apart so a test can
 * tilt the shoot while the roots stay in the soil.
 */
function plant({ stem, leaf, roots, wilt = false, bloom = false }: PlantLook) {
  const up = bench();
  const down = bench();
  const green = wilt ? WILT.stem : STEM;
  const dark = wilt ? WILT.dark : STEM_DARK;
  const leafy = wilt ? WILT.leaf : LEAF;
  const top = (stem === 'long' ? 118 : 72) * S;

  // Roots, drawn on the plane of the cut-away.
  const root = (pts: readonly (readonly [number, number])[], key: string) =>
    pts.slice(1).forEach(([x2, y2], i) => {
      const [x, y] = pts[i];
      down.box(
        (x + x2) / 2,
        (y + y2) / 2,
        0,
        Math.hypot(x2 - x, y2 - y) + 0.03,
        0.065,
        0.065,
        ROOT,
        {
          id: `root-${key}-${i}`,
          turn: [0, 0, deg(Math.atan2(y2 - y, x2 - x))],
          rough: 0.9,
        },
      );
    });
  const px = (x: number, y: number) => [x * S, -y * S] as const;
  if (roots === 'wide') {
    for (const side of [-1, 1]) {
      // M0 0 C20 8 60 6 84 10, sampled.
      const curve = [0, 0.25, 0.5, 0.75, 1].map((t) => {
        const u = 1 - t;
        const x = 3 * u * u * t * 20 + 3 * u * t * t * 60 + t * t * t * 84;
        const y = 3 * u * u * t * 8 + 3 * u * t * t * 6 + t * t * t * 10;
        return px(side * x, y);
      });
      root(curve, `w${side}`);
      root([px(0, 0), px(side * 34, 12)], `s${side}`);
    }
  } else if (roots === 'mud') {
    root([px(0, 0), px(0, 26)], 'main');
    for (const side of [-1, 1]) root([px(0, 8), px(side * 14, 26)], `m${side}`);
  } else {
    root([px(0, 0), px(0, 16)], 'main');
    for (const side of [-1, 1]) root([px(0, 4), px(side * 14, 16)], `m${side}`);
  }

  // The stem.
  if (stem === 'thick') {
    up.pill(0, 44 * S, 0, 44 * S, 88 * S, 0.45, green, {
      id: 'stem',
      rough: 0.55,
    });
    for (const x of [-0.17, 0, 0.17])
      up.pill(
        x,
        44 * S,
        0.2 - Math.abs(x) * 0.35,
        0.05,
        0.9,
        0.05,
        wilt ? WILT.rib : RIB,
        {
          id: `rib${x}`,
        },
      );
    up.pill(-0.13, 0.82, 0.17, 0.04, 0.18, 0.03, '#a9dba6', {
      id: 'shine',
      turn: [0, 0, -20],
    });
    // A window shows the water kept inside the stem.
    up.pill(0, 31 * S, 0.215, 0.26, 0.56, 0.05, '#e3f5fc', {
      id: 'window',
      rough: 0.2,
    });
    up.pill(0, 25 * S, 0.235, 0.21, 0.36, 0.04, '#5bb4e0', {
      id: 'water',
      rough: 0.15,
    });
  } else if (stem === 'long') {
    for (let i = 0; i < 8; i++) {
      const [x, y] = stalkAt(i / 8);
      const [x2, y2] = stalkAt((i + 1) / 8);
      up.box(
        (x + x2) / 2,
        (y + y2) / 2,
        0,
        0.075,
        Math.hypot(x2 - x, y2 - y) + 0.03,
        0.075,
        dark,
        {
          id: `stalk${i}`,
          turn: [0, 0, -deg(Math.atan2(x2 - x, y2 - y))],
        },
      );
    }
  } else {
    up.disc(0, top / 2, 0, 0.05, top, 0.05, dark, { id: 'stalk0' });
  }

  // The leaves.
  if (leaf === 'spines') {
    const edge = (stem === 'thick' ? 21 : 2) * S;
    for (let i = 0; i < 5; i++) {
      const h = (stem === 'long' ? 110 : 64) - i * 14;
      const t = (h * S) / top;
      const bend = stem === 'long' ? 60 * t * (1 - t) * (2 * t - 1) * S : 0;
      for (const side of [-1, 1])
        for (const [dx, dy] of [
          [13, 6],
          [14, -2],
        ] as const) {
          const len = Math.hypot(dx, dy) * S;
          const angle = Math.atan2(dy, side * dx);
          up.cone(
            bend + side * edge + (Math.cos(angle) * len) / 2,
            h * S + (Math.sin(angle) * len) / 2,
            0,
            0.03,
            len,
            0.03,
            '#f4ecc8',
            { id: `spine${i}${side}${dx}`, turn: [0, 0, deg(angle) - 90] },
          );
        }
      if (stem === 'thick')
        for (const x of [-0.19, 0.19])
          up.cone(x, h * S + 0.04, 0.24, 0.025, 0.14, 0.025, '#f4ecc8', {
            id: `spinef${i}${x}`,
            turn: [0, 90, 0],
          });
    }
  } else {
    const y = stem === 'thick' ? 88 * S : top;
    const x = 0;
    up.disc(x, y, 0, 124 * S, 0.07, 0.74, leafy, {
      id: 'leaf',
      rough: 0.5,
    });
    up.box(x - 0.05, y + 0.04, 0, 1.1, 0.012, 0.03, VEIN, { id: 'vein0' });
    for (const side of [-1, 1])
      up.box(x + side * 0.3, y + 0.04, 0.14, 0.4, 0.012, 0.025, VEIN, {
        id: `vein${side}`,
        turn: [side * 30, 0, 0],
      });
    if (leaf === 'air')
      [
        [-0.48, 0.18],
        [-0.24, 0.18],
        [0, 0.18],
        [0.24, 0.18],
        [0.48, 0.18],
        [-0.36, -0.18],
        [-0.12, -0.18],
        [0.12, -0.18],
        [0.36, -0.18],
      ].forEach(([bx, bz], i) =>
        up.ball(x + bx, y - 0.1, bz, 0.17, 0.12, 0.17, '#ffffff', {
          id: `air${i}`,
          rough: 0.15,
        }),
      );
  }

  // A flower when the plant thrives in its room.
  if (bloom) {
    const y = stem === 'thick' ? 88 * S + 0.06 : top + 0.06;
    const petal = leaf === 'air' ? '#fbe3f0' : '#ff7eb6';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      up.ball(
        Math.cos(a) * 0.09,
        y + 0.06,
        Math.sin(a) * 0.09,
        0.14,
        0.08,
        0.09,
        petal,
        { id: `petal${i}`, turn: [-deg(a), 0, 25] },
      );
    }
    up.ball(0, y + 0.09, 0, 0.09, 0.07, 0.09, '#ffd45c', {
      id: 'flower-heart',
      glow: 0.15,
    });
  }
  return { above: up.solids, below: down.solids };
}

/** Moves a group of solids along z, so the plant sits on the cut-away plane. */
const atZ = (solids: readonly Solid[], z: number, x = 0, y = 0): Solid[] =>
  solids.map((s) => ({ ...s, at: [s.at[0] + x, s.at[1] + y, s.at[2] + z] }));

/* Sprig, the robot gardener ------------------------------------------------ */

/** A galvanised watering can with its spout along -x, centred on the origin. */
function can(): Solid[] {
  const b = bench();
  b.disc(0, 0, 0, 0.24, 0.24, 0.24, '#9fb8c6', {
    id: 'can-body',
    metal: true,
    taper: 0.86,
  });
  b.disc(0, 0.125, 0, 0.2, 0.02, 0.2, '#7f98a6', {
    id: 'can-lid',
    metal: true,
  });
  b.ring(0.02, 0.18, 0, 0.18, 0.025, 0.04, '#5f7886', {
    id: 'can-handle',
    turn: [0, 90, 0],
    metal: true,
  });
  b.box(-0.22, 0.05, 0, 0.28, 0.035, 0.035, '#8fa8b6', {
    id: 'can-spout',
    turn: [0, 0, -35],
    metal: true,
  });
  b.disc(-0.35, 0.13, 0, 0.08, 0.03, 0.08, '#6f8896', {
    id: 'can-rose',
    turn: [0, 0, 55],
    metal: true,
  });
  return b.solids;
}

/** Sprig, facing the front, about 1.3 m tall with its sprout antenna. */
function sprig({ pour = false, point = false, mood = 'none' as Mood }) {
  const b = bench();
  const body = '#a9c4d6';
  const trim = '#35506b';
  // Wheels and base.
  for (const side of [-1, 1])
    b.disc(side * 0.27, 0.15, 0, 0.3, 0.08, 0.3, '#2a3d50', {
      id: `sprig-wheel${side}`,
      turn: [0, 0, 90],
    });
  b.box(0, 0.17, 0, 0.46, 0.14, 0.36, trim, { id: 'sprig-base' });
  b.pill(0, 0.64, 0, 0.66, 0.8, 0.52, body, { id: 'sprig-body', rough: 0.4 });
  // Face screen, eyes, cheeks and smile.
  b.pill(0, 0.76, 0.24, 0.3, 0.5, 0.05, '#eef6fb', {
    id: 'sprig-screen',
    turn: [0, 0, 90],
    rough: 0.25,
  });
  const happy = mood === 'happy';
  for (const side of [-1, 1]) {
    b.ball(side * 0.1, 0.79, 0.27, 0.075, happy ? 0.04 : 0.095, 0.03, INK, {
      id: `sprig-eye${side}`,
    });
    b.ball(side * 0.18, 0.69, 0.25, 0.07, 0.04, 0.02, '#f4a6a0', {
      id: `sprig-cheek${side}`,
    });
  }
  b.box(0, 0.68, 0.27, happy ? 0.15 : 0.1, 0.025, 0.02, INK, {
    id: 'sprig-mouth',
  });
  // Gardener's apron with a trowel in the pocket.
  b.box(0, 0.42, 0.22, 0.44, 0.24, 0.03, '#3f9b57', { id: 'sprig-apron' });
  b.box(0.1, 0.4, 0.24, 0.14, 0.1, 0.02, '#2f7a45', { id: 'sprig-pocket' });
  b.box(0.12, 0.5, 0.245, 0.03, 0.12, 0.02, '#8a5a2f', { id: 'sprig-trowel' });
  // Antenna with a sprouting seedling and a mood light.
  b.disc(0, 1.12, 0, 0.025, 0.2, 0.025, trim, { id: 'sprig-mast' });
  b.ball(
    0,
    1.22,
    0,
    0.08,
    0.08,
    0.08,
    mood === 'happy' ? '#6fdc8c' : mood === 'think' ? '#f2b84b' : '#d8e4ea',
    {
      id: 'sprig-light',
      glow: mood === 'none' ? 0 : 0.6,
    },
  );
  for (const side of [-1, 1])
    b.ball(side * 0.07, 1.3, 0, 0.12, 0.05, 0.07, '#3f9b57', {
      id: `sprig-sprout${side}`,
      turn: [0, 0, side * 35],
      motion: 'sway',
    });
  // Left arm (towards +x): a gripper, raised to point or cheer.
  const raised = point || happy;
  b.pill(0.4, raised ? 0.92 : 0.56, raised ? 0.06 : 0, 0.08, 0.36, 0.08, trim, {
    id: 'sprig-arm-l',
    turn: [0, 0, raised ? -35 : 18],
  });
  b.ball(
    raised ? 0.5 : 0.45,
    raised ? 1.08 : 0.4,
    raised ? 0.08 : 0,
    0.12,
    0.12,
    0.12,
    '#f2a900',
    {
      id: 'sprig-hand',
    },
  );
  // Right arm (towards -x): the watering can.
  const hand: [number, number] = pour ? [-0.95, 1.0] : [-0.45, 0.42];
  const shoulder: [number, number] = [-0.32, 0.72];
  const len = Math.hypot(hand[0] - shoulder[0], hand[1] - shoulder[1]);
  b.box(
    (hand[0] + shoulder[0]) / 2,
    (hand[1] + shoulder[1]) / 2,
    0.04,
    len,
    0.08,
    0.08,
    trim,
    {
      id: 'sprig-arm-r',
      turn: [
        0,
        0,
        deg(Math.atan2(hand[1] - shoulder[1], hand[0] - shoulder[0])),
      ],
    },
  );
  const tilted = tilt(can(), [0, 0], pour ? 30 : -8);
  b.solids.push(...atZ(tilted, 0.06, hand[0] - 0.08, hand[1] - 0.12));
  // Where the rose of the can sits, for the shower drops.
  const [rx, ry] = tilt(
    [{ shape: 'box', at: [-0.35, 0.13, 0], size: [0, 0, 0], color: '' }],
    [0, 0],
    pour ? 30 : -8,
  )[0].at;
  return {
    solids: b.solids,
    rose: [rx + hand[0] - 0.08, ry + hand[1] - 0.12] as const,
  };
}

/** Puts Sprig in the scene and says where the can's rose is. */
function placeSprig(
  b: Bench,
  at: readonly [number, number, number],
  yaw: number,
  look: Parameters<typeof sprig>[0],
) {
  const scale = 1.2;
  const { solids, rose } = sprig(look);
  b.solids.push(...place(solids, at, scale, yaw));
  const a = (yaw * Math.PI) / 180;
  return [
    at[0] + scale * rose[0] * Math.cos(a),
    at[1] + scale * rose[1],
    at[2] - scale * rose[0] * Math.sin(a),
  ] as const;
}

/* The glasshouse ----------------------------------------------------------- */

/** Floor, a knee wall, tall panes onto a garden, potting shelves and lost labels. */
function glasshouse(b: Bench, back = -2.0) {
  // The garden outside, seen through the glass.
  b.ball(-3.6, F - 0.4, back - 3.2, 6, 2.6, 2.6, '#a6d38a', {
    castShadow: false,
  });
  b.ball(2.4, F - 0.5, back - 3.6, 7, 3.0, 2.8, '#95c97a', {
    castShadow: false,
  });
  b.ball(6, F - 0.4, back - 3, 4, 2.2, 2.4, '#b2da98', { castShadow: false });
  const trees = b.solids.length;
  tree(b, -2.2, back - 1.6, 1.1);
  tree(b, 3.1, back - 1.9, 1.3, '#5aa55e', '#468a4e');
  for (const t of b.solids.slice(trees))
    Object.assign(t, { at: [t.at[0], t.at[1] + F, t.at[2]] });
  // Floor tiles.
  b.box(0, F - 0.05, 0.4, 10, 0.1, 5.4, '#d2ad7a', {
    print: { grid: [14, 8], face: 'top', ink: '#b88d58' },
    rough: 0.8,
  });
  // A low stone wall, then tall panes in white frames.
  b.box(0, F + 0.28, back, 10, 0.56, 0.22, '#cfd8cc', { rough: 0.95 });
  b.box(0, F + 0.58, back + 0.02, 10.05, 0.06, 0.28, FRAME);
  const top = F + 3.5;
  const paneH = top - (F + 0.6);
  for (let i = 0; i < 6; i++) {
    const x = -4.25 + i * 1.7;
    b.box(x, F + 0.6 + paneH / 2, back, 1.64, paneH, 0.03, GLASS, {
      clear: 0.62,
      rough: 0.08,
      castShadow: false,
    });
  }
  for (let i = 0; i <= 6; i++)
    b.box(
      -5.1 + i * 1.7,
      F + 0.6 + paneH / 2,
      back + 0.02,
      0.07,
      paneH,
      0.08,
      FRAME,
    );
  b.box(0, F + 2.2, back + 0.02, 10, 0.05, 0.07, FRAME);
  b.box(0, top, back + 0.04, 10.1, 0.12, 0.16, FRAME);
  // Labels the wind blew onto the floor.
  for (const [x, z, yaw] of [
    [-3.2, 1.6, 30],
    [3.4, 1.9, -50],
    [-0.6, 2.2, 75],
  ] as const) {
    b.box(x, F + 0.01, z, 0.34, 0.02, 0.1, '#fffaf0', { turn: [yaw, 0] });
    b.box(
      x + 0.22 * Math.cos((yaw * Math.PI) / 180),
      F + 0.01,
      z - 0.22 * Math.sin((yaw * Math.PI) / 180),
      0.12,
      0.02,
      0.04,
      '#fffaf0',
      { turn: [yaw, 0] },
    );
  }
}

/** A potting shelf against the wall with seedlings in clay pots. */
function shelf(b: Bench, x: number, back = -2.0) {
  const z = back + 0.35;
  for (const side of [-1, 1])
    b.box(x + side * 0.6, F + 0.55, z, 0.06, 1.1, 0.4, '#8a5a2f');
  for (const y of [0.45, 1.05]) b.box(x, F + y, z, 1.3, 0.05, 0.42, '#a8743e');
  [-0.38, 0, 0.38].forEach((dx, i) => {
    b.disc(x + dx, F + 1.16, z, 0.2, 0.18, 0.2, POT, { taper: 1.25 });
    b.ball(
      x + dx,
      F + 1.3,
      z,
      0.16 + i * 0.03,
      0.12,
      0.14,
      ['#5da85c', '#4f9a54', '#6cb86a'][i],
      {
        motion: 'sway',
      },
    );
  });
  b.box(x - 0.2, F + 0.53, z, 0.6, 0.1, 0.34, '#6f4a2c');
  for (const dx of [-0.38, -0.2, -0.02])
    b.ball(x + dx, F + 0.62, z, 0.1, 0.06, 0.1, '#7cc36a');
  b.disc(x + 0.35, F + 0.6, z, 0.2, 0.2, 0.2, POT, { taper: 1.25 });
}

/* Build and label scenes --------------------------------------------------- */

const verdict = (props: ModelProps) =>
  props.outcome === 'none'
    ? undefined
    : greenhouseRescue.evaluate(props.level, props.setup);

const statusWords: Readonly<Record<string, string>> = {
  'runs-dry': 'Ran dry',
  'loses-water': 'Lost too much water',
  'misses-rain': 'Missed the rain',
  'too-short': 'Leaf can’t reach the light',
  'leaf-sinks': 'The leaf sank',
  'drifts-away': 'Drifted away',
};

const FEATURE_WORDS: Readonly<Record<string, string>> = {
  thick: 'A thick stem',
  spines: 'Small, thin spines',
  air: 'Air spaces under the leaf',
};
const DOES_ONE: Readonly<Record<string, string>> = {
  store: 'stores water',
  float: 'helps the leaf float',
  save: 'loses less water',
};
const DOES_MANY: Readonly<Record<string, string>> = {
  store: 'store water',
  float: 'help the leaf float',
  save: 'lose less water',
};
const WHEN: Readonly<Record<string, string>> = {
  dry: 'when rain is rare',
  light: 'so it can reach light at the surface',
  dark: 'when there is no light',
};

/** Where the plant stands, front to back: near the glass so its roots show. */
const PZ = 0.24;

/** A layer of soil: solid behind the plant, see-through in front of it. */
function soil(b: Bench, from: number, to: number, color: string) {
  const back = PZ - 0.1;
  b.box(
    0,
    (from + to) / 2,
    (back - HD) / 2,
    HW * 2,
    to - from,
    back + HD,
    color,
    {
      rough: 0.95,
    },
  );
  b.box(
    0,
    (from + to) / 2,
    (back + HD) / 2,
    HW * 2,
    to - from,
    HD - back,
    color,
    {
      clear: 0.8,
      rough: 0.95,
      castShadow: false,
    },
  );
}

/** The desert room's cut-away: sand behind a glass front, a heat sun, dunes. */
function desertRoom(b: Bench, wet: boolean) {
  b.box(0, F + 0.06, 0, HW * 2 + 0.16, 0.12, HD * 2 + 0.16, '#6f4a2c');
  const deep = -F - 0.12;
  const band = wet ? 0.16 : 0.22;
  // Sand, cut away along the plant so its roots show through the front.
  soil(b, -deep, -band, '#dda75b');
  soil(b, -band, 0, wet ? '#9a6a38' : '#c58d47');
  b.box(
    0,
    -0.01,
    (PZ - 0.1 - HD) / 2,
    HW * 2,
    0.02,
    PZ - 0.1 + HD,
    wet ? '#a77440' : '#e2b26a',
    {
      rough: 1,
    },
  );
  // Ripples, stones and a dune at the back of the room.
  b.ball(-1.0, -0.02, -0.42, 1.4, 0.24, 0.4, '#e8bd78', { castShadow: false });
  b.ball(0.9, -0.02, -0.46, 1.6, 0.3, 0.36, '#e3b46c', { castShadow: false });
  for (const [x, z, s] of [
    [-1.4, 0.3, 0.14],
    [1.3, 0.35, 0.18],
    [1.5, -0.1, 0.1],
    [-0.7, 0.45, 0.08],
  ] as const)
    b.ball(x, s * 0.25, z, s * 1.4, s * 0.8, s, '#a8957d', { rough: 0.9 });
  // The glass front and its frame.
  b.box(0, -deep / 2, HD + 0.01, HW * 2, deep, 0.02, GLASS, {
    clear: 0.88,
    rough: 0.05,
    castShadow: false,
  });
  for (const x of [-HW, HW])
    for (const z of [-HD, HD])
      b.box(x, -deep / 2, z, 0.06, deep + 0.02, 0.06, '#e9efe9', {
        metal: true,
      });
  for (const z of [-HD, HD])
    b.box(0, 0.0, z, HW * 2 + 0.06, 0.05, 0.06, '#e9efe9', { metal: true });
  // The room's hot sun lamp.
  b.ball(1.7, 2.25, -1.2, 0.46, 0.46, 0.46, '#ffd45c', {
    glow: 0.75,
    castShadow: false,
  });
  b.ring(1.7, 2.25, -1.2, 0.72, 0.03, 0.72, '#ffe58a', {
    glow: 0.5,
    turn: [0, 90, 0],
    castShadow: false,
    motion: 'pulse',
  });
}

/** The pond room's cut-away: a deep glass tank, mud, dim deep water, bright surface. */
function pondRoom(b: Bench) {
  b.box(0, F + 0.06, 0, HW * 2 + 0.16, 0.12, HD * 2 + 0.16, '#6f4a2c');
  const deep = -F - 0.12;
  soil(b, -deep, 0, '#7b5a3c');
  b.box(0, -0.01, (PZ - 0.1 - HD) / 2, HW * 2, 0.02, PZ - 0.1 + HD, '#6a4c31', {
    rough: 1,
  });
  for (const [x, z, s] of [
    [-1.3, 0.25, 0.12],
    [1.2, 0.4, 0.15],
    [0.7, -0.35, 0.1],
  ] as const)
    b.ball(x, s * 0.3, z, s * 1.4, s * 0.8, s, '#8c8a80');
  // Deep water is darker than the water near the light at the top.
  const low = 0.78;
  b.box(0, low / 2, 0, HW * 2, low, HD * 2, '#5fa8cc', {
    clear: 0.6,
    rough: 0.1,
    castShadow: false,
  });
  b.box(0, low + (DEPTH - low) / 2, 0, HW * 2, DEPTH - low, HD * 2, '#8fd0ec', {
    clear: 0.62,
    rough: 0.1,
    castShadow: false,
  });
  b.box(0, DEPTH, 0, HW * 2, 0.015, HD * 2, '#d8f3fc', {
    clear: 0.45,
    rough: 0.05,
    castShadow: false,
  });
  [
    [-1.2, 0.2],
    [1.1, -0.25],
  ].forEach(([x, z]) =>
    b.ring(x, DEPTH + 0.02, z, 0.36, 0.015, 0.36, '#ffffff', {
      motion: 'pulse',
      castShadow: false,
    }),
  );
  // Reeds in the back corner and a little fish.
  [-1.5, -1.35, -1.58].forEach((x, i) => {
    const h = 1.9 + i * 0.12;
    b.disc(x, h / 2, -0.45 + i * 0.07, 0.03, h, 0.03, '#6f8f3a', {
      motion: 'sway',
    });
    b.pill(x, h - 0.1, -0.45 + i * 0.07, 0.07, 0.24, 0.07, '#7a4a2b', {
      motion: 'sway',
    });
  });
  b.ball(0.95, 0.5, -0.2, 0.22, 0.12, 0.08, '#f08a3c', { motion: 'bob' });
  b.cone(1.1, 0.5, -0.2, 0.1, 0.1, 0.04, '#e0702a', {
    turn: [0, 0, -90],
    motion: 'bob',
  });
  // Tank frame.
  const tall = DEPTH + 0.22;
  for (const x of [-HW, HW])
    for (const z of [-HD, HD])
      b.box(
        x,
        (tall + F + 0.12) / 2,
        z,
        0.06,
        tall - F - 0.12,
        0.06,
        '#e9efe9',
        {
          metal: true,
        },
      );
  for (const z of [-HD, HD])
    b.box(0, tall, z, HW * 2 + 0.06, 0.05, 0.06, '#e9efe9', { metal: true });
  for (const x of [-HW, HW])
    b.box(x, tall, 0, 0.06, 0.05, HD * 2, '#e9efe9', { metal: true });
  // Sunlight over the room.
  b.ball(1.8, 2.35, -1.2, 0.46, 0.46, 0.46, '#ffd45c', {
    glow: 0.75,
    castShadow: false,
  });
}

function habitatScene(props: ModelProps): Model3D {
  const { level, setup } = props;
  const { goal } = level;
  const b = bench();
  const build = level.mode === 'build';
  const habitat = build
    ? String(goal.habitat)
    : goal.feature === 'air'
      ? 'pond'
      : 'desert';
  const pond = habitat === 'pond';
  const parts = build
    ? { stem: setup.stem, leaf: setup.leaf, roots: setup.roots }
    : pond
      ? { stem: 'long', leaf: 'air', roots: 'mud' }
      : { stem: 'thick', leaf: 'spines', roots: 'wide' };
  const result = verdict(props);
  const thriving = result?.ok === true;
  const failed = result?.ok === false && build;
  const why = result && !result.ok ? result.misconception : '';
  const shower = build && !pond && 'roots' in level.start;

  glasshouse(b);
  shelf(b, -3.7);
  if (pond) pondRoom(b);
  else desertRoom(b, shower);

  // The plant, tilted or moved when a test shows a part does not fit.
  const { above, below } = plant({
    ...parts,
    wilt: failed && why !== 'drifts-away',
    bloom: thriving,
  });
  let shoot = above;
  let roots = below;
  if (failed && why === 'drifts-away') {
    shoot = tilt(above, [0, 0], -14, [0.55, 0.16]);
    roots = tilt(below, [0, 0], -14, [0.55, 0.16]);
  } else if (failed)
    shoot = tilt(
      above,
      [0, 0],
      pond ? (why === 'leaf-sinks' ? -38 : -22) : -24,
    );
  b.solids.push(...atZ([...shoot, ...roots], PZ));

  // Room labels.
  sign(b, [-2.0, 2.2, -1.86], [1.7, 0.36], pond ? 'Pond room' : 'Desert room', {
    letters: 0.18,
    board: pond ? '#dff1fa' : '#fbeccc',
    frame: '#2f6d4a',
  });
  if (pond) {
    sign(b, [-1.25, DEPTH - 0.16, HD + 0.06], [0.62, 0.2], 'Surface', {
      letters: 0.13,
    });
    sign(b, [-1.25, -0.24, HD + 0.06], [0.5, 0.2], 'Mud', { letters: 0.13 });
  } else if (shower) {
    sign(b, [-1.15, -0.08, HD + 0.06], [0.82, 0.18], 'Wet top soil', {
      letters: 0.11,
    });
    sign(b, [-1.15, -0.36, HD + 0.06], [0.82, 0.18], 'Dry soil below', {
      letters: 0.11,
    });
  } else
    sign(b, [-1.2, -0.25, HD + 0.06], [0.66, 0.2], 'Dry soil', {
      letters: 0.13,
    });

  // Sprig, with the watering can as a short shower in the desert.
  const mood: Mood = !result ? 'none' : result.ok ? 'happy' : 'think';
  const rose =
    level.mode === 'explain'
      ? placeSprig(b, [-2.45, F, 0.45], 22, { mood })
      : placeSprig(b, [2.45, F, 0.35], -18, { pour: shower, mood });
  if (shower)
    [
      [-0.05, 0.12],
      [-0.2, 0.26],
      [0.08, 0.32],
      [-0.32, 0.44],
      [-0.12, 0.52],
      [0.02, 0.62],
      [-0.26, 0.7],
    ].forEach(([dx, drop]) => {
      const y = rose[1] - drop * (rose[1] - 0.04);
      if (y > 0.04)
        b.ball(
          rose[0] + dx - drop * 0.25,
          y,
          rose[2] - 0.1 + dx,
          0.045,
          0.08,
          0.045,
          '#5bb4e0',
          {
            id: `drop${drop}`,
            rough: 0.1,
            castShadow: false,
          },
        );
    });

  // The test result, on a card hung from the roof.
  if (result && build) {
    const y = pond ? DEPTH + 0.62 : 1.95;
    for (const side of [-1, 1])
      b.box(-0.2 + side * 0.8, y + 0.9, -0.1, 0.015, 1.6, 0.015, '#8a8f8a', {
        castShadow: false,
      });
    sign(
      b,
      [-0.2, y, -0.1],
      [1.9, 0.32],
      result.ok
        ? pond
          ? '✓ It floats!'
          : '✓ Thriving!'
        : (statusWords[why] ?? 'Try again'),
      {
        letters: 0.15,
        board: result.ok ? '#e6f7e9' : '#fdeee0',
        frame: result.ok ? '#2f8f4e' : '#c46b2b',
      },
    );
  }

  if (level.mode === 'explain') {
    // The new plant label, written from the learner's choices.
    const feature = String(setup.feature);
    const does =
      (feature === 'thick' ? DOES_ONE : DOES_MANY)[String(setup.benefit)] ?? '';
    const text = `${FEATURE_WORDS[feature] ?? ''}\n${does}\n${WHEN[String(setup.condition)] ?? ''}`;
    const lx = 2.85;
    const lz = 0.55;
    const yaw = 24;
    const ca = Math.cos((yaw * Math.PI) / 180);
    const sa = Math.sin((yaw * Math.PI) / 180);
    for (const side of [-1, 1])
      b.disc(
        lx + side * 0.6 * ca,
        F + 0.6,
        lz - side * 0.6 * sa - 0.05,
        0.08,
        1.2,
        0.08,
        '#8a5a2f',
      );
    sign(b, [lx, F + 1.5, lz], [1.6, 0.9], text, {
      letters: 0.14,
      board: '#fffaf0',
      frame: thriving ? '#2f8f4e' : '#3f9b57',
      glow: thriving ? 0.25 : 0,
      turn: [yaw, 0],
    });
    b.box(lx - 0.02 * sa, F + 2.1, lz - 0.02 * ca, 1.0, 0.24, 0.05, '#3f9b57', {
      turn: [yaw, 0],
      print: {
        text: thriving ? '✓ New label' : 'New label',
        ink: '#ffffff',
        letters: 0.14,
      },
    });
    // A marker on the plant part the label is about.
    const spot: Readonly<Record<string, readonly [number, number, number]>> =
      pond
        ? { air: [0.75, DEPTH - 0.16, PZ + 0.2] }
        : { thick: [0.45, 0.4, PZ + 0.18], spines: [0.6, 0.78, PZ] };
    const at = spot[feature];
    if (at) {
      b.cone(at[0] + 0.15, at[1], at[2], 0.18, 0.3, 0.18, '#f2a900', {
        id: 'marker-tip',
        turn: [0, 0, 90],
        glow: 0.35,
        castShadow: false,
      });
      b.box(at[0] + 0.5, at[1], at[2], 0.42, 0.07, 0.07, '#f2a900', {
        id: 'marker-tail',
        glow: 0.35,
        castShadow: false,
      });
    }
  } else
    // A blank label waiting for the plant: the old one blew away.
    sign(b, [-2.35, F + 0.75, 0.75], [0.36, 0.3], '?', {
      letters: 0.2,
      board: '#fffaf0',
      frame: '#8a5a2f',
    });
  if (level.mode !== 'explain')
    b.disc(-2.35, F + 0.3, 0.73, 0.05, 0.6, 0.05, '#8a5a2f');

  return {
    solids: b.solids,
    focus: level.mode === 'explain' ? [0.4, 0.6, 0.2] : [0.3, 0.55, 0.2],
    distance: level.mode === 'explain' ? 6.6 : 6.0,
    sky: '#bfe6f5',
    horizon: '#eef8f0',
    lighting: 'day',
    shadowSpan: 4.5,
  };
}

/* Prediction scene --------------------------------------------------------- */

/** One room seen through its doorway, with props that belong to it. */
function doorway(
  b: Bench,
  x: number,
  id: keyof typeof HABITATS,
  picked: boolean,
  back: number,
) {
  const w = 1.45;
  const h = 2.1;
  const z = back + 0.55;
  const glow = picked ? '#f2a900' : FRAME;
  const fill = { desert: '#f4d9a0', pond: '#9fd4ec', woodland: '#b5d3a4' }[id];
  // Back of the alcove and its floor.
  b.box(x, F + h / 2, back + 0.12, w, h, 0.05, fill, { rough: 0.9 });
  if (id === 'desert') {
    b.box(x, F + 0.05, z - 0.25, w, 0.1, 0.8, '#e2b26a');
    b.ball(x - 0.3, F + 0.1, back + 0.3, 0.9, 0.4, 0.3, '#e8bd78');
    b.ball(x + 0.35, F + 0.1, back + 0.35, 0.8, 0.5, 0.3, '#d9a75a');
    b.ball(x + 0.4, F + 1.6, back + 0.2, 0.3, 0.3, 0.1, '#ffd45c', {
      glow: 0.6,
      castShadow: false,
    });
    b.ball(x - 0.3, F + 0.16, z, 0.18, 0.1, 0.14, '#a8957d');
  } else if (id === 'pond') {
    b.box(x, F + 0.05, z - 0.25, w, 0.1, 0.8, '#7b5a3c');
    b.box(x, F + 0.32, z - 0.25, w, 0.44, 0.8, '#7fc3e2', {
      clear: 0.45,
      castShadow: false,
    });
    b.ring(x + 0.2, F + 0.55, z - 0.2, 0.3, 0.015, 0.3, '#ffffff', {
      motion: 'pulse',
      castShadow: false,
    });
    for (const dx of [-0.45, -0.32])
      b.disc(x + dx, F + 0.7, back + 0.3, 0.03, 1.2, 0.03, '#6f8f3a', {
        motion: 'sway',
      });
    b.pill(x - 0.45, F + 1.25, back + 0.3, 0.07, 0.24, 0.07, '#7a4a2b', {
      motion: 'sway',
    });
  } else {
    b.box(x, F + 0.05, z - 0.25, w, 0.1, 0.8, '#6f9a4f');
    const before = b.solids.length;
    tree(b, x + 0.15, back + 0.4, 0.75, '#4f8a4a', '#3f7840');
    for (const s of b.solids.slice(before))
      Object.assign(s, { at: [s.at[0], s.at[1] + F + 0.1, s.at[2]] });
    for (const dx of [-0.45, -0.2])
      b.cone(x + dx, F + 0.24, z - 0.1, 0.24, 0.3, 0.24, '#3f7f45', {
        motion: 'sway',
      });
    b.box(x, F + 1.9, back + 0.16, w, 0.4, 0.02, '#7d9e6c', { clear: 0.3 });
  }
  // The door frame, gold for the learner's pick.
  for (const side of [-1, 1])
    b.box(x + (side * (w + 0.08)) / 2, F + h / 2, z, 0.1, h, 0.12, glow, {
      id: `door-${id}${side}`,
      glow: picked ? 0.35 : 0,
    });
  b.box(x, F + h + 0.05, z, w + 0.18, 0.12, 0.14, glow, {
    id: `door-${id}-top`,
    glow: picked ? 0.35 : 0,
  });
  const name = HABITATS[id].split(' ').at(-1)!;
  const title = name[0].toUpperCase() + name.slice(1);
  sign(
    b,
    [x, F + h + 0.38, z + 0.04],
    [picked ? 1.5 : 1.2, 0.34],
    picked ? `My pick: ${title}` : title,
    {
      letters: 0.15,
      board: fill,
      frame: picked ? '#f2a900' : '#8aa0b3',
      glow: picked ? 0.3 : 0,
    },
  );
}

/** The thick, water-storing leaves of the rocky-ledge plant. */
function rosette(): Solid[] {
  const b = bench();
  [-52, -17, 18, 53].forEach((turn, i) => {
    const a = ((turn + 8) * Math.PI) / 180;
    const x = Math.sin(a) * 0.4;
    const y = Math.cos(a) * 0.4;
    b.ball(x, y, 0, 0.32, 0.86, 0.26, '#5cb06a', {
      id: `fat-leaf${i}`,
      turn: [0, 0, -(turn + 8)],
    });
    b.ball(x * 1.0, y * 1.0, 0.11, 0.13, 0.5, 0.06, '#7cc7e8', {
      id: `fat-water${i}`,
      turn: [0, 0, -(turn + 8)],
    });
  });
  return b.solids;
}

function predictScene(props: ModelProps): Model3D {
  const { level, setup } = props;
  const b = bench();
  const back = -2.0;
  glasshouse(b, back);
  const result = verdict(props);
  const picked = String(setup.habitat);
  const doors = [
    ['desert', -1.0],
    ['pond', 0.5],
    ['woodland', 2.0],
  ] as const;
  for (const [id, x] of doors) doorway(b, x, id, picked === id, back);

  // The potting bench against the glass, with the mystery plant.
  const bx = -2.75;
  const bz = back + 0.62;
  const top = F + 0.88;
  b.box(bx, top - 0.04, bz, 1.9, 0.08, 0.8, '#a8743e', { rough: 0.6 });
  for (const sx of [-0.88, 0.88])
    for (const sz of [-0.33, 0.33])
      b.box(bx + sx, F + 0.42, bz + sz, 0.07, 0.84, 0.07, '#7b4f2e');
  b.box(bx, F + 0.22, bz, 1.8, 0.04, 0.7, '#8a5a2f');
  for (const dx of [-0.75, -0.5, 0.7])
    b.disc(bx + dx, F + 0.33, bz - 0.05, 0.2, 0.18, 0.2, POT, { taper: 1.25 });
  b.box(bx - 0.1, F + 0.3, bz + 0.1, 0.4, 0.12, 0.3, '#6f4a2c');
  const px = bx + 0.5;
  const pz = bz + 0.1;
  b.disc(px, top + 0.22, pz, 0.46, 0.44, 0.46, POT, {
    taper: 1.3,
    rough: 0.8,
  });
  b.ring(px, top + 0.44, pz, 0.64, 0.07, 0.64, '#a04a22');
  b.disc(px, top + 0.42, pz, 0.54, 0.02, 0.54, '#5b3a22');
  sign(b, [px, top + 0.22, pz + 0.3], [0.24, 0.24], '?', {
    letters: 0.18,
    board: '#fffaf0',
    frame: '#6b2f12',
  });
  const clue = String(level.goal.clue);
  const parts =
    clue === 'air-spaces'
      ? { stem: 'thin', leaf: 'air' }
      : clue === 'long-stalk'
        ? { stem: 'long', leaf: 'flat' }
        : clue === 'water-stem'
          ? { stem: 'thick', leaf: 'spines' }
          : undefined;
  const shoot = parts ? plant(parts).above : rosette();
  b.solids.push(...place(shoot, [px, top + 0.43, pz], 0.66, 0));

  // A chalkboard on an easel: the learner's clue and how sure they are.
  const control = greenhouseRescue
    .controls(level, setup)
    .find((c) => c.key === 'clue');
  const clueText =
    control && control.kind === 'choice'
      ? (control.options.find((o) => o.value === String(setup.clue))?.label ??
        '')
      : '';
  const ex = -2.9;
  const ez = 0.1;
  const yaw = 22;
  const ca = Math.cos((yaw * Math.PI) / 180);
  const sa = Math.sin((yaw * Math.PI) / 180);
  for (const side of [-1, 1])
    b.box(
      ex + side * 0.72 * ca,
      F + 0.85,
      ez - side * 0.72 * sa - 0.04,
      0.06,
      1.7,
      0.06,
      '#8a5a2f',
      {
        turn: [yaw, -6],
      },
    );
  sign(b, [ex, F + 1.38, ez], [1.5, 0.98], `My clue:\n${clueText}`, {
    letters: 0.17,
    board: '#2e4a3c',
    frame: '#8a5a2f',
    ink: '#f7f3e8',
    turn: [yaw, 0],
  });
  sign(
    b,
    [ex, F + 0.66, ez],
    [1.5, 0.36],
    setup.strength === 'proves' ? 'It proves' : 'It suggests',
    {
      letters: 0.2,
      board: '#2e4a3c',
      frame: '#8a5a2f',
      ink: setup.strength === 'proves' ? '#ffc7a6' : '#c9f2c9',
      turn: [yaw, 0],
    },
  );

  // Sprig waits by the learner's chosen door.
  const door = doors.find(([id]) => id === picked)?.[1] ?? -0.75;
  const mood: Mood = !result ? 'none' : result.ok ? 'happy' : 'think';
  placeSprig(b, [door + (picked === 'woodland' ? -0.5 : 0.5), F, -0.5], -20, {
    point: true,
    mood,
  });

  return {
    solids: b.solids,
    focus: [-0.4, 0.75, -0.7],
    distance: 6.4,
    sky: '#bfe6f5',
    horizon: '#eef8f0',
    lighting: 'day',
    shadowSpan: 5,
  };
}

export function model(props: ModelProps): Model3D {
  return props.level.mode === 'predict'
    ? predictScene(props)
    : habitatScene(props);
}
