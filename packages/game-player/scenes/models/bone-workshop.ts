import { LIMBS, SLOTS, limbPosition } from '@studytomy/game-engine/bone-workshop';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { chair, stick, type V3 } from '../grade7-props';
import { bench } from '../physics-kit';
import { room, sign } from '../set-3d';
import { wasTested, type ModelProps } from '../../scene-kit';

/*
 * Clank’s Bone Workshop in 3D: a sunny robot workshop with springs, levers
 * and spare parts on the walls. Clank, a gentle robot on spring legs, tests a
 * limb on a stand (move), fits parts to a skeleton beside a board of jobs
 * (fit), or watches a child’s plan for food and activity at the lunch table
 * (plan). The limb is drawn as the rules say: a contracting muscle is short,
 * thick and red, a relaxed one long, thin and pale, and the lower bone only
 * swings at a hinge joint when exactly one muscle pulls.
 */

type Bench = ReturnType<typeof bench>;

const BONE = '#f6efdc';
const BONE_EDGE = '#d8c9a4';
const USED = '#ffd97a';
const RIB_USED = '#e9b23a';
const METAL = '#8fa3b0';
const METAL_DARK = '#5d7687';
const BRASS = '#c9a227';
const WOOD = '#a8743e';
const WOOD_DARK = '#6b4a2e';
const RED = '#c23b32';
const PALE = '#e6a59e';
const TENDON = '#e9d9c4';
const INK_RED = '#8f1d16';
const GREEN = '#1d6b3a';

/* ------------------------------------------------------------------ */
/* Clank                                                              */
/* ------------------------------------------------------------------ */

type Pose = 'rest' | 'cheer' | 'point';

/** Clank: a round, gentle robot on brass spring legs, facing +z. */
function clank(pose: Pose): Solid[] {
  const b = bench();
  for (const side of [-1, 1]) {
    b.ball(side * 0.13, 0.05, 0.03, 0.2, 0.1, 0.26, METAL_DARK, {
      id: `clank-foot${side}`,
    });
    for (let i = 0; i < 4; i++)
      b.ring(side * 0.13, 0.13 + i * 0.075, 0, 0.13, 0.03, 0.13, BRASS, {
        metal: true,
        id: `clank-spring${side}-${i}`,
      });
  }
  b.disc(0, 0.43, 0, 0.42, 0.06, 0.34, METAL_DARK, { id: 'clank-hips' });
  b.pill(0, 0.7, 0, 0.52, 0.6, 0.42, METAL, {
    metal: true,
    rough: 0.38,
    id: 'clank-body',
  });
  b.box(0, 0.66, 0.2, 0.26, 0.2, 0.03, '#e8eef2', { id: 'clank-panel' });
  b.disc(-0.06, 0.66, 0.22, 0.08, 0.02, 0.08, '#f2b01e', {
    turn: [0, 90],
    id: 'clank-dial',
  });
  b.ball(0.06, 0.68, 0.22, 0.05, 0.05, 0.03, '#ff7a6b', {
    glow: 0.5,
    id: 'clank-heart',
  });
  b.ball(0.06, 0.62, 0.22, 0.04, 0.04, 0.03, '#6fd38a', {
    glow: 0.4,
    id: 'clank-led',
  });
  // A bright yellow bow tie.
  for (const side of [-1, 1])
    b.cone(side * 0.06, 0.95, 0.18, 0.1, 0.1, 0.05, '#f2b01e', {
      turn: [0, 0, side * 90],
      id: `clank-bow${side}`,
    });
  b.disc(0, 0.98, 0, 0.14, 0.06, 0.14, METAL_DARK, { id: 'clank-neck' });
  b.ball(0, 1.17, 0, 0.5, 0.4, 0.42, METAL, {
    metal: true,
    rough: 0.35,
    id: 'clank-head',
  });
  b.ball(0, 1.17, 0.15, 0.38, 0.27, 0.14, '#22313d', {
    rough: 0.2,
    id: 'clank-face',
  });
  for (const side of [-1, 1]) {
    b.ball(side * 0.08, 1.2, 0.215, 0.085, 0.1, 0.03, '#8be9ff', {
      glow: 0.7,
      id: `clank-eye${side}`,
    });
    b.ball(side * 0.14, 1.11, 0.205, 0.05, 0.03, 0.02, '#ff9fb0', {
      glow: 0.3,
      id: `clank-cheek${side}`,
    });
    b.disc(side * 0.255, 1.17, 0, 0.1, 0.05, 0.1, BRASS, {
      metal: true,
      turn: [0, 0, 90],
      id: `clank-ear${side}`,
    });
  }
  b.ring(0, 1.105, 0.215, 0.09, 0.018, 0.04, '#8be9ff', {
    turn: [0, 90],
    glow: 0.5,
    id: 'clank-smile',
  });
  b.disc(0, 1.44, 0, 0.02, 0.16, 0.02, METAL_DARK, { id: 'clank-antenna' });
  b.ball(0, 1.53, 0, 0.07, 0.07, 0.07, '#ff5a4a', {
    glow: 0.6,
    motion: 'pulse',
    id: 'clank-bulb',
  });
  // Arms: down at rest, both up to cheer, or one pointing at the work.
  const hands: Record<Pose, [V3, V3]> = {
    rest: [
      [-0.38, 0.5, 0.08],
      [0.38, 0.5, 0.08],
    ],
    cheer: [
      [-0.46, 1.2, 0.08],
      [0.46, 1.2, 0.08],
    ],
    point: [
      [-0.38, 0.5, 0.08],
      [0.62, 0.92, 0.2],
    ],
  };
  hands[pose].forEach((hand, i) => {
    const side = i ? 1 : -1;
    const shoulder: V3 = [side * 0.29, 0.84, 0];
    b.ball(...shoulder, 0.12, 0.12, 0.12, METAL_DARK, {
      id: `clank-shoulder${side}`,
    });
    b.solids.push(
      stick(shoulder, hand, 0.09, METAL, {
        metal: true,
        id: `clank-arm${side}`,
        glide: false,
      }),
    );
    b.ring(hand[0], hand[1], hand[2], 0.13, 0.035, 0.13, BRASS, {
      metal: true,
      turn: [0, 90],
      id: `clank-hand${side}`,
      glide: false,
    });
  });
  return b.solids;
}

/* ------------------------------------------------------------------ */
/* The workshop                                                       */
/* ------------------------------------------------------------------ */

/** A coil spring standing up. */
function spring(b: Bench, x: number, y: number, z: number, turns = 5) {
  for (let i = 0; i < turns; i++)
    b.ring(x, y + i * 0.035, z, 0.09, 0.016, 0.09, BRASS, { metal: true });
}

/** A gear lying against the wall, facing the front. */
function gear(b: Bench, x: number, y: number, z: number, s: number) {
  b.disc(x, y, z, s, 0.04, s, METAL, {
    sides: 8,
    metal: true,
    turn: [0, 90],
    motion: 'spin',
  });
  b.disc(x, y, z + 0.025, s * 0.3, 0.03, s * 0.3, METAL_DARK, {
    turn: [0, 90],
  });
}

/**
 * The room: a sunny window onto green hills, a pegboard of tools, a shelf
 * of spare robot parts and a warm floor. Pale blue walls for the lab, or
 * cream walls and a wooden floor for the lunch corner.
 */
function workshop(b: Bench, kitchen: boolean) {
  room(
    b,
    7.6,
    4.4,
    3.1,
    kitchen
      ? { wall: '#fbf3e3', floor: '#c99a66', trim: '#e2c79c' }
      : { wall: '#e4f2f7', floor: '#c9dfe6', trim: '#b3d3de' },
  );
  // The window: sky, a sun, hills and a cross-shaped frame.
  const wx = -2.35;
  const wz = -2.18;
  b.box(wx, 1.85, wz, 1.5, 1.1, 0.02, '#a9dcf5', { glow: 0.35 });
  b.plate(wx, 1.52, wz + 0.02, 1.5, 0.44, 0.02, '#8cc56a', {
    outline: [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.1],
      [0.3, 0.4],
      [0.05, 0.1],
      [-0.2, 0.5],
      [-0.5, 0.05],
    ],
  });
  b.disc(wx + 0.42, 2.12, wz + 0.02, 0.24, 0.02, 0.24, '#ffe27a', {
    turn: [0, 90],
    glow: 0.8,
  });
  b.box(wx, 1.85, wz + 0.05, 1.62, 0.07, 0.06, '#ffffff');
  b.box(wx, 1.85, wz + 0.05, 0.07, 1.22, 0.06, '#ffffff');
  b.box(wx, 2.43, wz + 0.05, 1.62, 0.07, 0.06, '#ffffff');
  b.box(wx, 1.27, wz + 0.08, 1.7, 0.06, 0.16, '#ffffff');
  b.box(wx + 0.62, 1.34, wz + 0.11, 0.12, 0.1, 0.1, '#e2725b');
  b.ball(wx + 0.62, 1.45, wz + 0.11, 0.18, 0.16, 0.16, '#5da85c', {
    motion: 'sway',
  });
  // A patch of sunshine on the floor.
  b.box(wx + 0.5, 0.005, -0.9, 1.4, 0.01, 1.2, '#fff3c4', {
    clear: 0.55,
    glow: 0.3,
    castShadow: false,
    turn: [-18, 0],
  });

  // Pegboard with tools: a spanner, a hammer and a lever.
  const px = 2.4;
  const pz = -2.16;
  b.box(px, 1.75, pz, 1.6, 1.0, 0.04, '#d9b98a', {
    print: { grid: [10, 6], ink: '#c29a63' },
  });
  b.box(px - 0.5, 1.8, pz + 0.04, 0.06, 0.5, 0.03, METAL, { metal: true });
  b.ring(px - 0.5, 2.06, pz + 0.04, 0.14, 0.04, 0.14, METAL, {
    metal: true,
    turn: [0, 90],
  });
  b.box(px - 0.1, 1.75, pz + 0.04, 0.05, 0.5, 0.03, WOOD);
  b.box(px - 0.1, 2.0, pz + 0.05, 0.22, 0.09, 0.07, METAL_DARK, {
    metal: true,
  });
  b.box(px + 0.35, 1.72, pz + 0.04, 0.5, 0.05, 0.03, RED, {
    turn: [0, 0, 30],
  });
  b.ball(px + 0.13, 1.6, pz + 0.05, 0.08, 0.08, 0.05, '#f2b01e');
  spring(b, px + 0.6, 1.48, pz + 0.07, 6);

  // A shelf of spare robot parts.
  const sx = 0.6;
  const sz = -2.04;
  b.box(sx, 2.25, sz, 1.4, 0.05, 0.3, WOOD);
  for (const side of [-1, 1])
    b.box(sx + side * 0.6, 2.16, sz + 0.02, 0.05, 0.16, 0.24, WOOD_DARK);
  gear(b, sx - 0.45, 2.44, sz - 0.04, 0.3);
  gear(b, sx - 0.2, 2.38, sz + 0.02, 0.18);
  b.ball(sx + 0.15, 2.4, sz, 0.26, 0.22, 0.22, METAL, { metal: true });
  b.ball(sx + 0.1, 2.42, sz + 0.11, 0.05, 0.05, 0.02, '#8be9ff', {
    glow: 0.3,
  });
  b.ball(sx + 0.2, 2.42, sz + 0.11, 0.05, 0.05, 0.02, '#8be9ff', {
    glow: 0.3,
  });
  spring(b, sx + 0.48, 2.29, sz, 5);

  // A hanging lamp.
  b.disc(1.5, 2.95, -1.3, 0.02, 0.3, 0.02, METAL_DARK);
  b.cone(1.5, 2.72, -1.3, 0.42, 0.2, 0.42, '#2f86bd');
  b.ball(1.5, 2.62, -1.3, 0.12, 0.08, 0.12, '#fff1c2', { glow: 0.8 });
}

const lighting = (sky: string): Partial<Model3D> => ({
  sky,
  horizon: '#fff8ec',
  lighting: 'studio',
  lamps: [
    { at: [-2.35, 1.9, -1.4], color: '#ffe7b0', power: 1.3, reach: 4.5 },
    { at: [1.5, 2.5, -1.0], color: '#fff1d6', power: 1.1, reach: 4.5 },
  ],
  shadowSpan: 4,
});

/* ------------------------------------------------------------------ */
/* Move: the limb on its test stand                                   */
/* ------------------------------------------------------------------ */

/** A bone between two points: a round shaft with a double knob at each end. */
function bone(
  b: Bench,
  from: V3,
  to: V3,
  width: number,
  id: string,
  glide = true,
  color = BONE,
) {
  b.solids.push(stick(from, to, width, color, { id: `${id}-shaft`, glide }));
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  [from, to].forEach((end, e) =>
    [-1, 1].forEach((side) =>
      b.ball(
        end[0] + nx * side * width * 0.42,
        end[1] + ny * side * width * 0.42,
        end[2],
        width * 1.05,
        width * 1.05,
        width * 1.05,
        color,
        { id: `${id}-knob${e}${side}`, glide },
      ),
    ),
  );
}

function move({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  workshop(b, false);
  const limb = String(level.goal.limb);
  const arm = limb === 'elbow';
  const aim = String(level.goal.aim);
  // Before a test, the limb rests in the position it needs to leave.
  const rest = aim === 'bend' ? 0 : 1;
  const tested = wasTested(outcome);
  const moved = tested ? limbPosition(limb, setup) : rest;
  const bent = moved === null ? rest : moved;
  // The forearm folds up to the front; the lower leg swings back.
  const angle = bent === 0 ? 0 : arm ? 115 : -95;
  const a = (angle * Math.PI) / 180;

  // The stand: a base, a post behind and an arm holding the clamp.
  b.disc(0, 0.04, -0.1, 1.1, 0.08, 0.8, METAL_DARK, { metal: true });
  b.box(0, 1.15, -0.48, 0.12, 2.22, 0.12, METAL, { metal: true });
  // A blueprint board behind the limb, so the pale bones stand out.
  b.box(0, 1.32, -0.38, 1.6, 1.9, 0.04, '#2e5266', {
    print: { grid: [8, 10], ink: '#46708a' },
    rough: 0.9,
  });
  b.box(0, 2.22, -0.25, 0.14, 0.12, 0.58, METAL, { metal: true });
  b.box(0, 2.13, 0, 0.56, 0.14, 0.22, METAL, { metal: true, rough: 0.3 });
  for (const side of [-1, 1])
    b.disc(side * 0.2, 2.13, 0.12, 0.06, 0.03, 0.06, BRASS, {
      metal: true,
      turn: [0, 90],
    });
  sign(b, [0, 2.52, -0.2], [2.25, 0.3], `Goal: ${aim} the ${limb}`, {
    letters: 0.18,
    board: '#fff8ec',
    frame: METAL_DARK,
  });

  const top: V3 = [0, 2.04, 0];
  const joint: V3 = [0, 1.14, 0];
  const lower = arm ? 0.68 : 0.72;
  bone(b, top, [0, joint[1] + 0.06, 0], 0.11, 'upper');
  const d: V3 = [Math.sin(a), -Math.cos(a), 0];
  const n: V3 = [Math.cos(a), Math.sin(a), 0];
  const at = (s: number, t = 0): V3 => [
    joint[0] + d[0] * s + n[0] * t,
    joint[1] + d[1] * s + n[1] * t,
    0,
  ];
  const end = at(lower);
  bone(b, at(0.06), end, 0.1, 'lower', false);
  if (arm) {
    // A robot hand holding Clank’s cup.
    b.ball(...end, 0.15, 0.15, 0.15, METAL, {
      metal: true,
      id: 'hand',
      glide: false,
    });
    b.disc(end[0] + 0.12, end[1] + 0.03, 0.06, 0.12, 0.14, 0.12, '#e2725b', {
      id: 'cup',
      glide: false,
      taper: 1.15,
    });
    b.ring(end[0] + 0.2, end[1] + 0.03, 0.06, 0.08, 0.02, 0.06, '#e2725b', {
      turn: [0, 90, 90],
      id: 'cup-handle',
      glide: false,
    });
  } else {
    // A foot that points forward, along the front of the leg.
    const toe = at(lower + 0.02, 0.22);
    b.solids.push(
      stick(at(lower + 0.02, -0.04), toe, 0.1, METAL, {
        metal: true,
        id: 'foot',
        glide: false,
      }),
    );
    if (level.id === 'bw-move-3') {
      // The football: on its tee, or flying off once the leg kicks straight.
      const kicked = tested && moved === 0;
      b.cone(0.62, 0.17, 0.05, 0.16, 0.26, 0.16, '#f2b01e', { id: 'tee' });
      b.ball(
        kicked ? 1.15 : 0.62,
        kicked ? 0.95 : 0.43,
        kicked ? 0.1 : 0.05,
        0.26,
        0.26,
        0.26,
        '#ffffff',
        { id: 'ball', glide: false, rough: 0.5 },
      );
      b.ball(
        kicked ? 1.15 : 0.62,
        kicked ? 0.95 : 0.43,
        kicked ? 0.23 : 0.18,
        0.09,
        0.09,
        0.02,
        '#172b3a',
        { id: 'ball-patch', glide: false },
      );
    }
  }
  // A kneecap in front of the knee joint.
  if (!arm) {
    const k = a / 2;
    b.ball(
      Math.cos(k) * 0.1,
      joint[1] + Math.sin(k) * 0.1 - 0.02,
      0,
      0.09,
      0.1,
      0.08,
      BONE,
      { id: 'kneecap', glide: false },
    );
  }

  // The joint the learner chose.
  if (setup.joint === 'hinge') {
    b.disc(...joint, 0.2, 0.18, 0.2, '#f2b01e', {
      turn: [0, 90],
      id: 'joint',
      rough: 0.4,
    });
    b.disc(joint[0], joint[1], 0.1, 0.07, 0.04, 0.07, '#172b3a', {
      turn: [0, 90],
      id: 'joint-pin',
    });
  } else if (setup.joint === 'ball') {
    b.ball(joint[0], joint[1], 0.03, 0.27, 0.27, 0.27, '#6bb3d8', {
      id: 'joint',
      rough: 0.35,
    });
    b.ring(joint[0], joint[1] + 0.06, 0.03, 0.33, 0.06, 0.33, '#172b3a', {
      id: 'joint-pin',
    });
  } else {
    b.box(joint[0], joint[1], 0.02, 0.32, 0.24, 0.24, '#65717b', {
      id: 'joint',
      metal: true,
    });
    b.box(joint[0], joint[1], 0.145, 0.22, 0.04, 0.01, '#172b3a', {
      id: 'joint-pin',
    });
  }
  const jointName = {
    hinge: 'Hinge joint',
    ball: 'Ball-and-socket joint',
    fixed: 'Fixed joint',
  }[String(setup.joint)];
  // Big enough to read on a phone; “Ball-and-socket joint” takes two lines.
  sign(b, [-1.3, 0.8, 0.6], [1.5, 0.5], jointName ?? '', {
    letters: 0.19,
    turn: [25, 0],
    frame: METAL_DARK,
  });

  // The muscle pair: short, thick and red when it contracts.
  const muscle = (side: 1 | -1, state: unknown, key: string) => {
    const pulls = state === 'contract';
    const w = pulls ? 0.34 : 0.18;
    const h = pulls ? 0.5 : 0.76;
    const cx = side * 0.25;
    const cy = 1.62;
    b.ball(cx, cy, 0, w, h, pulls ? 0.28 : 0.16, pulls ? RED : PALE, {
      id: `${key}-muscle`,
      rough: 0.55,
    });
    // Tendons: up to the top of the upper bone, down across the joint.
    b.solids.push(
      stick([side * 0.06, 1.98, 0], [cx, cy + h / 2 - 0.02, 0], 0.035, TENDON, {
        id: `${key}-tendon-top`,
      }),
    );
    // The biceps and both thigh muscles hold the lower bone below the joint;
    // the triceps holds the point of the elbow, behind the joint.
    const grip = arm && side === -1 ? at(-0.07, -0.07) : at(0.14, side * 0.05);
    const from: V3 = [cx, cy - h / 2 + 0.02, 0];
    if (!arm && side === 1) {
      const k = a / 2;
      const cap: V3 = [
        Math.cos(k) * 0.1,
        joint[1] + Math.sin(k) * 0.1 - 0.02,
        0.02,
      ];
      b.solids.push(
        stick(from, cap, 0.035, TENDON, {
          id: `${key}-tendon-low`,
          glide: false,
        }),
        stick(cap, [grip[0], grip[1], 0.02], 0.035, TENDON, {
          id: `${key}-tendon-cap`,
          glide: false,
        }),
      );
    } else
      b.solids.push(
        stick(from, [grip[0], grip[1], 0.02], 0.035, TENDON, {
          id: `${key}-tendon-low`,
          glide: false,
        }),
      );
    // The labels stand forward of the stand so they read well on a phone;
    // the far (left) pair stands further forward to look the same size.
    const x = side * 1.5;
    const z = side === 1 ? 0.15 : 0.65;
    sign(b, [x, 2.02, z], [1.4, 0.5], LIMBS[limb][key as 'front'], {
      letters: 0.18,
      frame: METAL_DARK,
      turn: [25, 0],
    });
    sign(b, [x, 1.5, z], [0.95, 0.28], pulls ? 'contracts' : 'relaxes', {
      turn: [25, 0],
      letters: 0.18,
      ink: INK_RED,
      board: pulls ? '#ffe3df' : '#fff8ec',
      frame: pulls ? RED : METAL_DARK,
    });
  };
  muscle(1, setup.front, 'front');
  muscle(-1, setup.back, 'back');

  const solved = outcome === 'solved';
  b.solids.push(
    ...place(clank(solved ? 'cheer' : 'point'), [2.1, 0, 0.0], 0.85, -25),
  );
  return {
    solids: b.solids,
    focus: [0.2, 1.22, 0.15],
    distance: 4.6,
    ...lighting('#eef7fb'),
  };
}

/* ------------------------------------------------------------------ */
/* Fit: parts of the skeleton matched to jobs                         */
/* ------------------------------------------------------------------ */

/** The skeleton is built at the origin, then moved here and enlarged. */
const SX = 0;
const P = 0.14;
const SKX = -0.85;
const SK = 1.2;
const world = ([x, y, z]: V3): V3 => [SKX + SK * x, SK * y, SK * z];

/** Where each choosable part is, for the lines to the job cards. */
const SPOT: Readonly<Record<string, V3>> = {
  skull: [SX, P + 1.6, 0.17],
  ribs: [SX + 0.12, P + 1.18, 0.15],
  spine: [SX, P + 0.93, -0.05],
  marrow: [SX - 0.11, P + 0.54, 0.05],
  joints: [SX + 0.1, P + 0.72, 0.06],
};

function skeleton(b: Bench, used: readonly string[]) {
  const on = (part: string) => used.includes(part);
  const glow = (part: string) => (on(part) ? 0.18 : 0);
  // A classroom stand: a round foot, a pole and a hook to the skull.
  b.disc(SX, P / 2, -0.15, 0.8, P, 0.6, METAL_DARK, { metal: true });
  b.disc(SX, 1.0, -0.3, 0.05, 1.8, 0.05, METAL, { metal: true });
  b.box(SX, 1.88, -0.18, 0.04, 0.04, 0.26, METAL, { metal: true });
  b.box(SX, 1.0, -0.4, 1.3, 1.8, 0.04, '#2e5266', {
    print: { grid: [7, 10], ink: '#46708a' },
    rough: 0.9,
  });

  // Skull with eye holes, nose and teeth.
  const skull = on('skull') ? USED : BONE;
  b.ball(SX, P + 1.62, 0, 0.3, 0.32, 0.32, skull, {
    glow: glow('skull'),
    id: 'skull',
  });
  b.box(SX, P + 1.47, 0.03, 0.2, 0.1, 0.22, skull, {
    glow: glow('skull'),
    id: 'jaw',
  });
  for (const side of [-1, 1])
    b.ball(SX + side * 0.065, P + 1.62, 0.13, 0.08, 0.09, 0.06, '#172b3a', {
      id: `socket${side}`,
    });
  b.cone(SX, P + 1.545, 0.15, 0.04, 0.05, 0.03, '#172b3a', { id: 'nose' });
  b.box(SX, P + 1.49, 0.14, 0.14, 0.025, 0.01, BONE_EDGE, { id: 'teeth' });

  // Spine: a column of small bones down the back.
  const spine = on('spine') ? USED : BONE;
  for (let i = 0; i < 12; i++)
    // The lower back has bigger bones that show below the ribs.
    b.box(
      SX,
      P + 1.4 - i * 0.05,
      i > 7 ? -0.08 : -0.11,
      i > 7 ? 0.1 : 0.075,
      0.038,
      0.08,
      spine,
      {
        glow: glow('spine'),
        id: `vertebra${i}`,
      },
    );

  // Rib cage: hoops round the chest, joined at the breastbone.
  const ribs = on('ribs') ? RIB_USED : BONE;
  [0.34, 0.4, 0.42, 0.38].forEach((w, i) =>
    b.ring(SX, P + 1.31 - i * 0.075, 0.0, w, 0.03, 0.26, ribs, {
      turn: [0, 14],
      glow: glow('ribs'),
      id: `rib${i}`,
    }),
  );
  b.box(SX, P + 1.17, 0.13, 0.05, 0.24, 0.03, ribs, {
    glow: glow('ribs'),
    id: 'breastbone',
  });

  // Collar bones, arms, hips and legs, drawn in plain bone colour.
  const joint = on('joints') ? USED : BONE;
  const balls: V3[] = [];
  for (const side of [-1, 1]) {
    const x = (v: number) => SX + side * v;
    b.solids.push(
      stick([x(0.03), P + 1.39, 0.02], [x(0.2), P + 1.37, 0.0], 0.03, BONE),
    );
    const shoulder: V3 = [x(0.22), P + 1.34, 0];
    const elbow: V3 = [x(0.28), P + 1.03, 0.02];
    const wrist: V3 = [x(0.31), P + 0.76, 0.05];
    b.solids.push(stick(shoulder, elbow, 0.045, BONE));
    b.solids.push(stick(elbow, wrist, 0.04, BONE));
    b.ball(wrist[0], wrist[1] - 0.05, wrist[2], 0.07, 0.1, 0.04, BONE);
    // Hip bone.
    b.ball(x(0.1), P + 0.81, -0.02, 0.18, 0.16, 0.1, BONE, {
      turn: [0, 0, side * -20],
    });
    const hip: V3 = [x(0.1), P + 0.72, 0.02];
    const knee: V3 = [x(0.11), P + 0.38, 0.03];
    const ankle: V3 = [x(0.12), P + 0.06, 0.0];
    if (side === -1) {
      // The left thigh bone is cut away to show the marrow inside.
      b.solids.push(
        stick(hip, knee, 0.075, BONE, { clear: 0.55, id: 'femur-shell' }),
        stick(
          [hip[0], hip[1] - 0.05, hip[2]],
          [knee[0], knee[1] + 0.05, knee[2]],
          0.042,
          on('marrow') ? RED : '#efd9a8',
          { glow: on('marrow') ? 0.25 : 0, id: 'marrow' },
        ),
      );
    } else b.solids.push(stick(hip, knee, 0.065, BONE));
    b.solids.push(stick(knee, ankle, 0.055, BONE));
    b.box(x(0.12), P + 0.03, 0.07, 0.08, 0.04, 0.18, BONE);
    balls.push(shoulder, elbow, hip, knee);
  }
  balls.forEach((p, i) =>
    b.ball(...p, 0.075, 0.075, 0.075, joint, {
      glow: glow('joints'),
      id: `joint${i}`,
    }),
  );
}

function fit({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  workshop(b, false);
  const used = Object.values(setup).map(String);
  const sk = bench();
  skeleton(sk, used);
  b.solids.push(...place(sk.solids, [SKX, 0, 0], SK));
  const solved = outcome === 'solved';
  const slots = Object.entries(setup);
  // Cards fill the board from the top, as large as a phone needs.
  const gap = slots.length > 4 ? 0.47 : 0.5;
  const topCard = 2.18;
  // A job board standing on the floor, leaning back a little like an easel
  // and turned towards the view, so the lower cards read as well as the
  // upper ones. It is built upright at the origin, leant, then placed.
  const board: V3 = [1.2, 0, 0.35];
  const yaw = 22;
  const lean = -10;
  const leant = ([x, y, z]: V3): V3 => {
    const r = (lean * Math.PI) / 180;
    return [
      x,
      y * Math.cos(r) - z * Math.sin(r),
      y * Math.sin(r) + z * Math.cos(r),
    ];
  };
  const turned = (local: V3): V3 => {
    const [x, y, z] = leant(local);
    const r = (yaw * Math.PI) / 180;
    return [
      board[0] + x * Math.cos(r) + z * Math.sin(r),
      board[1] + y,
      board[2] + z * Math.cos(r) - x * Math.sin(r),
    ];
  };
  const jb = bench();
  jb.box(0, 1.4, -0.05, 2.3, 2.8, 0.05, '#7a4f2c');
  jb.box(0, 1.4, -0.02, 2.2, 2.7, 0.02, '#f3e3c8', { rough: 0.95 });
  // Feet, and a prop at the back that holds the lean.
  for (const side of [-1, 1])
    jb.box(side * 1.0, 0.03, 0, 0.12, 0.06, 0.5, WOOD_DARK);
  jb.box(0, 1.2, -0.25, 0.08, 2.3, 0.06, WOOD_DARK, { turn: [0, 12] });
  sign(jb, [0, 2.58, 0.03], [1.1, 0.2], 'Jobs', {
    letters: 0.15,
    board: '#ffd97a',
    frame: WOOD_DARK,
  });
  const cards: { slot: string; part: unknown; y: number }[] = [];
  slots.forEach(([slot, part], i) => {
    const y = topCard - i * gap;
    cards.push({ slot, part, y });
    sign(jb, [0, y, 0.04], [2.06, 0.4], `${SLOTS[slot]}:\n${partName(part)}`, {
      letters: 0.15,
      frame: solved ? GREEN : METAL_DARK,
      board: '#ffffff',
    });
  });
  b.solids.push(
    ...place(
      jb.solids.map((solid) => {
        const [ty = 0, tx = 0, tz = 0] = solid.turn ?? [];
        return {
          ...solid,
          at: leant(solid.at as V3),
          turn: [ty, tx + lean, tz],
        };
      }),
      board,
      1,
      yaw,
    ),
  );
  for (const { slot, part, y } of cards) {
    // A dashed line from the part to its card.
    const from = world(SPOT[String(part)] ?? SPOT.skull);
    const to = turned([-1.06, y, 0.06]);
    const dashes = 6;
    for (let k = 0; k < dashes; k++) {
      const t0 = k / dashes;
      const t1 = (k + 0.62) / dashes;
      const p = (t: number): V3 => [
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t,
        from[2] + (to[2] - from[2]) * t,
      ];
      b.solids.push(
        stick(p(t0), p(t1), 0.025, '#b54708', {
          id: `${slot}-dash${k}`,
          castShadow: false,
        }),
      );
    }
    b.ball(...from, 0.06, 0.06, 0.06, '#b54708', {
      id: `${slot}-dot`,
      castShadow: false,
    });
  }
  b.solids.push(
    ...place(clank(solved ? 'cheer' : 'rest'), [-1.95, 0, 0.6], 0.95, 30),
  );
  return {
    solids: b.solids,
    focus: [0.15, 1.34, 0.2],
    distance: 4.42,
    ...lighting('#eef7fb'),
  };
}

const PART_NAMES: Readonly<Record<string, string>> = {
  skull: 'Skull',
  ribs: 'Rib cage',
  spine: 'Spine',
  marrow: 'Bone marrow',
  joints: 'Joints',
};
const partName = (part: unknown) => PART_NAMES[String(part)] ?? String(part);

/* ------------------------------------------------------------------ */
/* Plan: food and activity                                            */
/* ------------------------------------------------------------------ */

const FOOD_NAMES: Readonly<Record<string, string>> = {
  yoghurt: 'Yoghurt',
  cheese: 'Cheese',
  fortified: 'Oat drink with added calcium',
  squash: 'Fruit squash',
  jelly: 'Jelly',
  water: 'Water',
  beans: 'Beans',
  egg: 'Egg',
  lentils: 'Lentils',
  cucumber: 'Cucumber',
  melon: 'Melon',
  lettuce: 'Lettuce',
};
const MOVE_NAMES: Readonly<Record<string, string>> = {
  skipping: 'Skipping',
  dancing: 'Dancing',
  running: 'Running about outside',
  reading: 'Reading',
  drawing: 'Drawing',
  film: 'Watching a film',
};
const FOOD_COLOUR: Readonly<Record<string, string>> = {
  yoghurt: '#ffffff',
  cheese: '#f4c542',
  fortified: '#efe3c8',
  squash: '#f08a3c',
  jelly: '#d9486b',
  water: '#9fd3ec',
  beans: '#b5542f',
  egg: '#ffffff',
  lentils: '#c9803a',
  cucumber: '#8fc06a',
  melon: '#f29b8a',
  lettuce: '#7dbb58',
};

/** One food or drink on a plate, centred at x on the table top. */
function food(b: Bench, kind: string, x: number, y: number, key: string) {
  const z = 0;
  const colour = FOOD_COLOUR[kind] ?? '#cccccc';
  b.disc(x, y + 0.012, z, 0.5, 0.024, 0.5, '#ffffff', { id: `${key}-plate` });
  b.ring(x, y + 0.03, z, 0.5, 0.025, 0.5, METAL, { id: `${key}-rim` });
  const id = (i: number | string) => ({ id: `${key}-${kind}-${i}` });
  if (['squash', 'water', 'fortified', 'yoghurt'].includes(kind)) {
    b.disc(x, y + 0.18, z, 0.19, 0.32, 0.19, '#eef6fa', {
      clear: 0.6,
      rough: 0.1,
      taper: 1.15,
      ...id('glass'),
    });
    b.disc(x, y + 0.13, z, 0.165, 0.21, 0.165, colour, {
      taper: 1.1,
      clear: kind === 'water' ? 0.35 : 0,
      ...id('drink'),
    });
    if (kind === 'fortified')
      // The carton it was poured from.
      b.box(
        x + 0.21,
        y + 0.14,
        z - 0.08,
        0.1,
        0.24,
        0.1,
        '#6fa86b',
        id('carton'),
      );
    if (kind === 'squash')
      b.ball(x + 0.09, y + 0.34, z, 0.08, 0.08, 0.02, '#f6c343', id('slice'));
    return;
  }
  if (kind === 'cheese') {
    b.disc(x, y + 0.1, z, 0.3, 0.16, 0.2, colour, {
      sides: 3,
      turn: [0, 90],
      ...id('wedge'),
    });
    for (const [dx, dy] of [
      [-0.04, 0.06],
      [0.04, 0.1],
    ])
      b.disc(x + dx, y + dy, z + 0.081, 0.035, 0.01, 0.035, '#d9a62a', {
        turn: [0, 90],
        ...id(`hole${dx}`),
      });
    return;
  }
  if (kind === 'egg') {
    b.ball(x, y + 0.04, z, 0.3, 0.04, 0.24, '#ffffff', id('white'));
    b.ball(x, y + 0.065, z, 0.11, 0.06, 0.11, '#f4b41a', id('yolk'));
    return;
  }
  if (kind === 'jelly') {
    b.disc(x, y + 0.1, z, 0.24, 0.16, 0.24, colour, {
      taper: 0.7,
      clear: 0.15,
      rough: 0.15,
      ...id('mound'),
    });
    return;
  }
  // Small pieces: beans, lentils, cucumber, melon or lettuce.
  const size =
    { lentils: 0.07, beans: 0.1, cucumber: 0.12, melon: 0.11, lettuce: 0.18 }[
      kind
    ] ?? 0.08;
  const count = kind === 'lettuce' ? 5 : kind === 'lentils' ? 12 : 9;
  for (let i = 0; i < count; i++) {
    const ring = i % 2 ? 0.08 : 0.15;
    const t = (i / count) * Math.PI * 2 + (i % 3) * 0.3;
    const px = x + Math.cos(t) * ring;
    const pz = z + Math.sin(t) * ring * 0.9;
    const py = y + 0.05 + (i % 3) * 0.012;
    if (kind === 'cucumber') {
      b.disc(px, py, pz, size, 0.025, size, colour, id(i));
    } else if (kind === 'melon')
      b.box(px, py + 0.01, pz, size, size * 0.8, size, colour, {
        turn: [i * 25, 0],
        ...id(i),
      });
    else
      b.ball(
        px,
        py,
        pz,
        size,
        size * (kind === 'lettuce' ? 0.35 : 0.6),
        size * 0.75,
        colour,
        {
          turn: [i * 37, 0],
          ...id(i),
        },
      );
  }
}

/** A child, about 1.2 m tall, facing +z, in the pose of the activity. */
function child(activity: string): Solid[] {
  const b = bench();
  const SKIN = '#c98f62';
  const SHIRT = '#2f86bd';
  const seated = !['skipping', 'dancing', 'running'].includes(activity);
  const lift =
    activity === 'skipping' ? 0.08 : activity === 'running' ? 0.04 : 0;
  type Limbs = { arms: [V3, V3][]; legs: [V3, V3][] };
  const poses: Record<string, Limbs> = {
    skipping: {
      arms: [
        [
          [-0.24, 0.72, 0.06],
          [-0.32, 0.6, 0.12],
        ],
        [
          [0.24, 0.72, 0.06],
          [0.32, 0.6, 0.12],
        ],
      ],
      legs: [
        [
          [-0.09, 0.3, 0.08],
          [-0.08, 0.06, 0.0],
        ],
        [
          [0.09, 0.32, 0.06],
          [0.1, 0.1, -0.06],
        ],
      ],
    },
    dancing: {
      arms: [
        [
          [-0.24, 1.0, 0],
          [-0.28, 1.2, 0],
        ],
        [
          [0.28, 0.82, 0],
          [0.44, 0.92, 0.04],
        ],
      ],
      legs: [
        [
          [-0.08, 0.3, 0],
          [-0.08, 0.05, 0],
        ],
        [
          [0.2, 0.34, 0.06],
          [0.32, 0.16, 0.08],
        ],
      ],
    },
    running: {
      arms: [
        [
          [-0.16, 0.72, 0.14],
          [-0.14, 0.82, 0.28],
        ],
        [
          [0.16, 0.72, -0.14],
          [0.14, 0.6, -0.24],
        ],
      ],
      legs: [
        [
          [-0.07, 0.34, 0.2],
          [-0.07, 0.1, 0.14],
        ],
        [
          [0.07, 0.28, -0.1],
          [0.07, 0.1, -0.3],
        ],
      ],
    },
    seated: {
      arms: [
        [
          [-0.16, 0.66, 0.12],
          [-0.1, 0.7, 0.28],
        ],
        [
          [0.16, 0.66, 0.12],
          [0.1, 0.7, 0.28],
        ],
      ],
      legs: [
        [
          [-0.08, 0.5, 0.3],
          [-0.08, 0.06, 0.32],
        ],
        [
          [0.08, 0.5, 0.3],
          [0.08, 0.06, 0.32],
        ],
      ],
    },
  };
  const pose = poses[seated ? 'seated' : activity];
  const hip = seated ? 0.5 : 0.56;
  const shoulder = seated ? 0.86 : 0.9;
  const head = shoulder + 0.2;
  if (seated) b.solids.push(...chair([0, 0, -0.05], '#8fb3a0'));
  // Body.
  b.pill(
    0,
    (hip + shoulder) / 2 + lift,
    0,
    0.28,
    shoulder - hip + 0.1,
    0.18,
    SHIRT,
    {
      id: 'child-shirt',
    },
  );
  b.box(
    0,
    hip + lift,
    seated ? 0.06 : 0,
    0.28,
    0.12,
    seated ? 0.3 : 0.18,
    '#33475a',
    {
      id: 'child-shorts',
    },
  );
  b.ball(0, head + lift, 0, 0.26, 0.28, 0.26, SKIN, { id: 'child-head' });
  b.ball(0, head + 0.07 + lift, -0.03, 0.28, 0.2, 0.27, '#3a2418', {
    id: 'child-hair',
  });
  for (const side of [-1, 1])
    b.ball(side * 0.05, head + lift, 0.12, 0.035, 0.04, 0.02, '#172b3a', {
      id: `child-eye${side}`,
    });
  b.ring(0, head - 0.06 + lift, 0.12, 0.06, 0.012, 0.03, '#7c3a2a', {
    turn: [0, 90],
    id: 'child-smile',
  });
  pose.arms.forEach(([elbow, hand], i) => {
    const side = i ? 1 : -1;
    const s: V3 = [side * 0.15, shoulder - 0.04 + lift, 0];
    const e: V3 = [elbow[0], elbow[1] + lift, elbow[2]];
    const h: V3 = [hand[0], hand[1] + lift, hand[2]];
    b.solids.push(
      stick(s, e, 0.07, SHIRT, { id: `child-arm${side}`, glide: false }),
      stick(e, h, 0.06, SKIN, { id: `child-forearm${side}`, glide: false }),
    );
    b.ball(...h, 0.07, 0.07, 0.07, SKIN, {
      id: `child-hand${side}`,
      glide: false,
    });
  });
  pose.legs.forEach(([knee, foot], i) => {
    const side = i ? 1 : -1;
    const hp: V3 = [side * 0.07, hip + lift, seated ? 0.06 : 0];
    const k: V3 = [knee[0], knee[1] + lift, knee[2]];
    const f: V3 = [foot[0], foot[1] + lift, foot[2]];
    b.solids.push(
      stick(hp, k, 0.09, seated ? '#33475a' : SKIN, {
        id: `child-thigh${side}`,
        glide: false,
      }),
      stick(k, f, 0.075, SKIN, { id: `child-shin${side}`, glide: false }),
    );
    b.ball(f[0], f[1] - 0.02, f[2] + 0.04, 0.1, 0.07, 0.16, '#c4523a', {
      id: `child-shoe${side}`,
      glide: false,
    });
  });
  if (activity === 'skipping') {
    // The rope, in an arc from hand to hand over the head.
    const pts: V3[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = (i / 8) * Math.PI;
      const r = 0.32 + 0.12 * Math.sin(t);
      pts.push([
        -Math.cos(t) * r,
        0.6 + lift + 0.82 * Math.sin(t),
        0.12 - 0.2 * Math.sin(t),
      ]);
    }
    for (let i = 0; i < 8; i++)
      b.solids.push(stick(pts[i], pts[i + 1], 0.025, RED, { id: `rope${i}` }));
  }
  if (seated) {
    const at: V3 = [0, 0.74, 0.32];
    if (activity === 'film') {
      b.box(...at, 0.34, 0.24, 0.03, '#33475a', { id: 'held', turn: [0, -15] });
      b.disc(at[0], at[1], at[2] + 0.025, 0.1, 0.01, 0.1, '#f2c94c', {
        sides: 3,
        turn: [0, 90, -90],
        glow: 0.5,
        id: 'held-mark',
      });
    } else if (activity === 'drawing') {
      b.box(...at, 0.32, 0.24, 0.02, '#fff6df', { id: 'held', turn: [0, -15] });
      b.plate(at[0], at[1] - 0.02, at[2] + 0.02, 0.24, 0.12, 0.01, '#5da85c', {
        outline: [
          [-0.5, -0.5],
          [-0.2, 0.4],
          [0.05, -0.1],
          [0.25, 0.5],
          [0.5, -0.5],
        ],
        id: 'held-mark',
      });
      b.ball(
        at[0] + 0.07,
        at[1] + 0.07,
        at[2] + 0.02,
        0.05,
        0.05,
        0.01,
        '#f2b01e',
        {
          id: 'held-sun',
        },
      );
    } else {
      b.box(...at, 0.36, 0.24, 0.03, '#fff6df', {
        id: 'held',
        turn: [0, -15],
        print: { grid: [2, 5], ink: '#8b7a5c' },
      });
      b.box(at[0], at[1], at[2] - 0.02, 0.38, 0.26, 0.02, '#c0392b', {
        id: 'held-mark',
        turn: [0, -15],
      });
    }
  }
  return b.solids;
}

function plan({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  workshop(b, true);
  const solved = outcome === 'solved';
  // Kitchen shelves with jars on the left wall area.
  b.box(-0.6, 2.1, -2.06, 1.5, 0.05, 0.28, WOOD);
  ['#f4c542', '#c0392b', '#7dbb58', '#f08a3c'].forEach((c, i) => {
    b.disc(-1.15 + i * 0.36, 2.25, -2.06, 0.16, 0.24, 0.16, '#eef6fa', {
      clear: 0.5,
    });
    b.disc(-1.15 + i * 0.36, 2.21, -2.06, 0.13, 0.14, 0.13, c);
    b.disc(-1.15 + i * 0.36, 2.39, -2.06, 0.17, 0.04, 0.17, WOOD_DARK);
  });
  // The lunch table.
  const ty = 0.78;
  b.box(-0.55, ty - 0.03, 0, 2.3, 0.06, 1.0, WOOD, { rough: 0.6 });
  b.box(-0.55, ty + 0.003, 0, 2.2, 0.004, 0.9, '#f5d6d0', {
    print: { grid: [8, 3], face: 'top', ink: '#e9a49a' },
  });
  for (const x of [-1.6, 0.5])
    for (const z of [-0.42, 0.42])
      b.box(x, (ty - 0.06) / 2, z, 0.08, ty - 0.06, 0.08, WOOD_DARK);
  food(b, String(setup.bone), -1.1, ty, 'bone');
  food(b, String(setup.muscle), 0.0, ty, 'muscle');
  const frame = solved ? GREEN : METAL_DARK;
  const boneName = FOOD_NAMES[String(setup.bone)] ?? String(setup.bone);
  const muscleName = FOOD_NAMES[String(setup.muscle)] ?? String(setup.muscle);
  // Cards lean back against the table, facing the view, with letters big
  // enough for a phone (“Oat drink with added calcium” takes three lines).
  sign(b, [-1.12, 0.4, 0.66], [1.25, 0.7], `For bones:\n${boneName}`, {
    letters: 0.175,
    turn: [0, -20],
    frame,
  });
  sign(b, [0.23, 0.4, 0.66], [1.25, 0.7], `For muscles:\n${muscleName}`, {
    letters: 0.175,
    turn: [0, -20],
    frame,
  });
  // The child doing the activity, on a little rug.
  const activity = String(setup.activity);
  b.disc(1.6, 0.01, 0.1, 1.4, 0.02, 1.1, '#e9c46a', { rough: 0.95 });
  b.ring(1.6, 0.025, 0.1, 1.3, 0.03, 1.0, '#c4523a');
  const running = activity === 'running';
  b.solids.push(
    ...place(child(activity), [1.6, 0.02, 0.0], 1, running ? 55 : -20),
  );
  // A floor sign in front of the rug, tilted up to face the view so it reads
  // well without hiding the child's feet.
  sign(
    b,
    [1.5, 0.17, 1.0],
    [1.25, 0.54],
    `Activity:\n${MOVE_NAMES[activity] ?? activity}`,
    { letters: 0.135, turn: [0, -58], frame },
  );
  b.solids.push(
    ...place(clank(solved ? 'cheer' : 'rest'), [-2.7, 0, 0.1], 0.9, 40),
  );
  return {
    solids: b.solids,
    focus: [-0.1, 0.36, 0.4],
    distance: 4.3,
    ...lighting('#fbf3e3'),
  };
}

export function model(props: ModelProps): Model3D {
  if (props.level.mode === 'move') return move(props);
  if (props.level.mode === 'plan') return plan(props);
  return fit(props);
}
