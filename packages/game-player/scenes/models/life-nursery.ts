import { STAGES } from '@studytomy/game-engine/life-nursery';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { bush, fir, flower, sign as plainSign, tree } from '../set-3d';
import { textWidth, type ModelProps } from '../../scene-kit';

/*
 * The Life Cycle Nursery in 3D: a nature nursery with a glass butterfly
 * house, a pond, a field fence and a nest box on an old tree. Life cycles
 * stand on tree-stump plinths along a gravel growing track, joined by orange
 * arrows, with a nursery label above each stage. Newborns are shown in a
 * cut-away diorama of the home the learner chose (pond, field or nest), and
 * the food match is laid on a kitchen table. Morph, a wise old newt in round
 * spectacles and a red scarf, keeps watch.
 *
 * Stage models are not to scale with one another (an egg is drawn far larger
 * than life so it can be seen), and the boards say so.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const INK = '#172b3a';
const SOLVED = '#1d6b3a';
const RIM = '#7b5b36';
const ARROW = '#b54708';
const SKY = '#bfe4f7';
const HAZE = '#f3fbf4';
const GRASS = '#a2d483';
const GRASS_DARK = '#7dbb62';
const LEAF = '#6fae55';
const LEAF_DARK = '#4f8a3c';
const BARK = '#7b5233';
const WATER = '#5da9cf';
const WOOL = '#fffdf6';
const FACE = '#4a4038';

/** A lens-shaped leaf, as shares of the plate's width and height. */
const LEAF_SHAPE: readonly (readonly [number, number])[] = [
  [-0.5, 0],
  [-0.36, 0.26],
  [-0.12, 0.44],
  [0.14, 0.42],
  [0.36, 0.26],
  [0.5, 0],
  [0.36, -0.26],
  [0.14, -0.42],
  [-0.12, -0.44],
  [-0.36, -0.26],
];
/** A butterfly's fore- and hindwing on one side: x along the body, y outward. */
const WING: readonly (readonly [number, number])[] = [
  [-0.05, -0.5],
  [0.3, -0.5],
  [0.5, 0.28],
  [0.38, 0.5],
  [0.08, 0.4],
  [-0.06, 0.08],
  [-0.38, 0.3],
  [-0.5, 0.02],
  [-0.38, -0.36],
];
/** A long narrow dragonfly wing. */
const BLADE: readonly (readonly [number, number])[] = [
  [-0.2, -0.5],
  [0.2, -0.5],
  [0.5, -0.2],
  [0.5, 0.3],
  [0.2, 0.5],
  [-0.3, 0.45],
  [-0.5, 0.1],
  [-0.45, -0.3],
];
/** A tadpole's tail fin, joined at the right and tapering to the left. */
const FIN: readonly (readonly [number, number])[] = [
  [0.5, 0.42],
  [0.1, 0.34],
  [-0.3, 0.16],
  [-0.5, 0.02],
  [-0.5, -0.02],
  [-0.3, -0.16],
  [0.1, -0.34],
  [0.5, -0.42],
];

/** A sign whose board grows to fit its words at the given letter height. */
function sign(
  b: Bench,
  at: V3,
  text: string,
  letters: number,
  {
    width,
    frame,
    board,
    ink,
    turn,
  }: {
    width?: number;
    frame?: string;
    board?: string;
    ink?: string;
    turn?: Solid['turn'];
  } = {},
) {
  const lines = text.split('\n');
  const w =
    width ??
    Math.max(...lines.map((line) => textWidth(line, letters))) * 1.12 +
      letters * 1.1;
  const h = lines.length * letters * 1.3 + letters * 0.9;
  plainSign(b, at, [w, h], text, { letters, frame, board, ink, turn });
  return [w, h] as const;
}

/** Builds a group of solids on its own bench, about its own origin. */
function group(draw: (b: Bench) => void): Solid[] {
  const b = bench();
  draw(b);
  return b.solids;
}

/** Gives every solid in a group a stable name, so it glides between pictures. */
const tag = (solids: readonly Solid[], prefix: string): Solid[] =>
  solids.map((solid, i) => ({ ...solid, id: `${prefix}${i}` }));

/**
 * Turns a whole diorama to face the camera's usual angle, so a long row of
 * stages and their labels stands square to the learner and every label reads
 * at the same size.
 */
function square(solids: readonly Solid[], focus: V3, yaw = 25) {
  const [x, y, z] = place(
    [{ shape: 'box', at: focus, size: [0, 0, 0], color: '' }],
    [0, 0, 0],
    1,
    yaw,
  )[0].at;
  return { solids: place(solids, [0, 0, 0], 1, yaw), focus: [x, y, z] as V3 };
}

const leaf = (
  b: Bench,
  x: number,
  y: number,
  z: number,
  w: number,
  l: number,
  color = LEAF,
  yaw = 0,
) => {
  b.plate(x, y, z, w, l, 0.025, color, {
    outline: LEAF_SHAPE,
    turn: [yaw, -90, 0],
  });
  b.box(x, y + 0.015, z, w * 0.9, 0.012, 0.018, LEAF_DARK, {
    turn: [yaw, 0, 0],
  });
};

/* ---------- Morph the newt: about a metre long, facing +x ---------- */

function morph(happy = false): Solid[] {
  return group((b) => {
    const SKIN = '#7d8b45';
    const DARK = '#56632c';
    const BELLY = '#f08a2c';
    b.pill(0, 0.2, 0, 0.3, 0.8, 0.28, SKIN, { turn: [0, 0, 90] });
    b.ball(0.02, 0.12, 0, 0.64, 0.14, 0.24, BELLY);
    b.cone(-0.62, 0.18, 0, 0.2, 0.6, 0.08, SKIN, { turn: [0, 0, 90] });
    b.cone(-0.6, 0.12, 0, 0.08, 0.5, 0.06, BELLY, { turn: [0, 0, 92] });
    b.ball(0.46, 0.3, 0, 0.32, 0.24, 0.28, SKIN);
    b.ball(0.55, 0.25, 0, 0.18, 0.12, 0.22, '#93a15a');
    b.box(0.62, 0.24, 0, 0.02, 0.016, 0.14, DARK, {
      turn: [0, 0, happy ? 0 : 6],
    });
    for (const side of [-1, 1]) {
      b.ball(0.52, 0.41, side * 0.08, 0.1, 0.1, 0.1, '#ffffff');
      b.ball(0.56, 0.415, side * 0.085, 0.055, 0.055, 0.055, INK);
      b.ring(0.6, 0.41, side * 0.085, 0.14, 0.018, 0.14, '#c9a227', {
        metal: true,
        turn: [0, 0, 90],
      });
      for (const x of [-0.22, 0.22]) {
        b.pill(x, 0.07, side * 0.16, 0.08, 0.16, 0.08, SKIN, {
          turn: [0, side * 30, 0],
        });
        b.ball(x + 0.03, 0.015, side * 0.2, 0.1, 0.03, 0.08, DARK);
      }
    }
    b.box(0.6, 0.42, 0, 0.02, 0.02, 0.05, '#c9a227', { metal: true });
    for (const [x, z] of [
      [-0.2, 0.06],
      [0.0, -0.07],
      [0.16, 0.05],
      [-0.38, -0.03],
    ] as const)
      b.ball(x, 0.34, z, 0.07, 0.03, 0.07, DARK);
    // A knitted red scarf.
    b.ring(0.3, 0.27, 0, 0.32, 0.07, 0.34, '#c23b32', { turn: [0, 0, 90] });
    b.box(0.34, 0.14, 0.15, 0.06, 0.18, 0.05, '#c23b32', {
      turn: [0, 0, -12],
    });
  });
}

/* ---------- Life-cycle stages: each sits on a stump top at the origin ---------- */

/** A shallow dish of pond water, for stages that live in water. */
const dish = (b: Bench) => {
  b.disc(0, 0.06, 0, 0.82, 0.12, 0.82, WATER, { clear: 0.35, rough: 0.1 });
  b.disc(0, 0.005, 0, 0.8, 0.01, 0.8, '#c9ad78');
};

function egg(b: Bench, animal: string) {
  if (animal === 'locust') {
    // A locust lays a pod of eggs in the soil. The pod is cut open.
    b.ball(0, 0.04, 0, 0.66, 0.24, 0.52, '#a9794a');
    b.ball(0, 0.13, 0.06, 0.4, 0.08, 0.3, '#6b4a22');
    [-0.12, -0.04, 0.04, 0.12, -0.08, 0.0, 0.08].forEach((x, i) =>
      b.ball(
        x,
        0.16 + (i > 3 ? 0.04 : 0),
        0.06 - (i > 3 ? 0.07 : 0),
        0.06,
        0.14,
        0.06,
        '#fff6d8',
        {
          turn: [0, 0, 14],
        },
      ),
    );
    return;
  }
  if (animal === 'dragonfly') dish(b);
  const base = animal === 'dragonfly' ? 0.13 : 0.02;
  leaf(b, 0, base, 0, 0.66, 0.42, LEAF, -15);
  if (animal === 'ladybird') {
    // Ladybirds lay little clusters of upright yellow eggs.
    for (const [x, z] of [
      [-0.06, -0.04],
      [0.02, -0.06],
      [0.1, -0.02],
      [-0.03, 0.04],
      [0.05, 0.04],
      [-0.1, 0.02],
    ] as const)
      b.ball(x, base + 0.07, z, 0.065, 0.12, 0.065, '#f4c430', { rough: 0.4 });
  } else if (animal === 'beetle') {
    for (const [x, z] of [
      [-0.06, 0],
      [0.04, -0.04],
      [0.06, 0.06],
    ] as const)
      b.ball(x, base + 0.06, z, 0.08, 0.11, 0.08, '#f4ecd0', { rough: 0.4 });
  } else
    b.ball(0, base + 0.08, 0, 0.12, 0.15, 0.12, '#fbfbf2', { rough: 0.35 });
}

function larva(b: Bench, grub: boolean) {
  leaf(b, 0, 0.02, 0, 0.8, 0.46, LEAF, 8);
  const colors = grub ? ['#4e5470', '#5c627e'] : ['#86b93c', '#9ccc4f'];
  for (let i = 0; i < 6; i++)
    b.ball(
      -0.27 + i * 0.09,
      0.1 + (i % 2 ? 0.02 : 0),
      0,
      0.13,
      0.13,
      0.13,
      colors[i % 2],
    );
  if (grub)
    // A ladybird larva's orange spots.
    for (const x of [-0.09, 0.09])
      for (const z of [-0.04, 0.04])
        b.ball(x, 0.17, z, 0.04, 0.03, 0.04, '#f08a2c');
  b.ball(0.29, 0.11, 0, 0.12, 0.12, 0.12, grub ? '#2d3146' : '#5d8a2a');
  for (const side of [-1, 1]) {
    b.ball(0.33, 0.13, side * 0.04, 0.03, 0.03, 0.03, INK);
    if (!grub)
      b.box(0.31, 0.2, side * 0.035, 0.012, 0.1, 0.012, INK, {
        turn: [0, side * 12, -20],
      });
  }
}

function pupa(b: Bench) {
  b.disc(-0.26, 0.32, 0, 0.05, 0.64, 0.05, BARK);
  b.disc(0, 0.64, 0, 0.045, 0.62, 0.045, BARK, { turn: [0, 0, 90] });
  leaf(b, 0.2, 0.66, 0.06, 0.26, 0.16, LEAF_DARK, 30);
  b.box(0.02, 0.6, 0, 0.02, 0.06, 0.02, '#5f4a1c');
  b.ball(0.02, 0.42, 0, 0.17, 0.36, 0.16, '#9b7f3f', { rough: 0.5 });
  b.ring(0.02, 0.45, 0, 0.165, 0.016, 0.155, '#5f4a1c');
  b.ring(0.02, 0.37, 0, 0.15, 0.016, 0.14, '#5f4a1c');
}

function nymph(b: Bench, animal: string) {
  if (animal === 'dragonfly') dish(b);
  const y = animal === 'dragonfly' ? 0.2 : 0.14;
  const body = '#8a8146';
  for (const x of [-0.08, 0.04, 0.14])
    for (const side of [-1, 1])
      b.box(x, y - 0.05, side * 0.12, 0.025, 0.025, 0.2, INK, {
        turn: [(x - 0.03) * 160 * side, 0, 0],
      });
  b.ball(-0.05, y, 0, 0.46, 0.14, 0.2, body);
  b.ball(0.18, y + 0.01, 0, 0.14, 0.12, 0.16, body);
  b.ball(0.29, y + 0.02, 0, 0.13, 0.12, 0.17, body);
  for (const side of [-1, 1]) {
    b.ball(0.32, y + 0.06, side * 0.06, 0.05, 0.05, 0.05, INK);
    // Wing buds: short flaps, not yet wings.
    b.plate(0.06, y + 0.07, side * 0.04, 0.16, 0.06, 0.015, '#6f6834', {
      turn: [side * 10, -80, 0],
    });
  }
  for (const x of [-0.22, -0.12])
    b.ring(x, y, 0, 0.03, 0.012, 0.2, '#6f6834', { turn: [0, 0, 90] });
}

function butterfly(b: Bench, y: number) {
  b.pill(0, y, 0, 0.05, 0.3, 0.05, INK, { turn: [0, 0, 90] });
  b.ball(0.16, y + 0.01, 0, 0.06, 0.06, 0.06, INK);
  for (const side of [-1, 1]) {
    const up = [0, 0.866, -0.5 * side] as const;
    const at = [0, y + 0.1, side * 0.15] as const;
    b.plate(at[0], at[1], at[2], 0.46, 0.36, 0.012, '#7a3208', {
      outline: WING,
      turn: [0, side * 60, 0],
    });
    b.plate(
      at[0] + up[0] * 0.008,
      at[1] + up[1] * 0.008,
      at[2] + up[2] * 0.008,
      0.4,
      0.3,
      0.012,
      '#e8772e',
      { outline: WING, turn: [0, side * 60, 0] },
    );
    b.box(0.22, y + 0.06, side * 0.03, 0.012, 0.14, 0.012, INK, {
      turn: [0, side * 15, -40],
    });
  }
}

function adult(b: Bench, animal: string) {
  if (animal === 'butterfly') {
    b.disc(-0.02, 0.16, 0, 0.03, 0.32, 0.03, '#3f8248');
    leaf(b, -0.08, 0.14, 0.06, 0.22, 0.12, LEAF, 40);
    b.ball(-0.02, 0.34, 0, 0.26, 0.1, 0.26, '#b07cc6');
    b.ball(-0.02, 0.38, 0, 0.1, 0.06, 0.1, '#ffd45c');
    butterfly(b, 0.48);
    return;
  }
  if (animal === 'dragonfly') {
    b.disc(-0.22, 0.3, -0.05, 0.035, 0.6, 0.035, '#5f8a3a');
    b.cone(-0.22, 0.66, -0.05, 0.05, 0.14, 0.05, '#7a5a2a');
    const y = 0.5;
    b.pill(-0.08, y, 0, 0.055, 0.56, 0.055, '#2f7f8a', { turn: [0, 0, 90] });
    b.ball(0.23, y, 0, 0.12, 0.1, 0.1, '#2f7f8a');
    for (const side of [-1, 1]) {
      b.ball(0.31, y + 0.02, side * 0.045, 0.08, 0.08, 0.08, '#1d4f5a', {
        rough: 0.3,
      });
      for (const [x, sweep] of [
        [0.24, 8],
        [0.12, -8],
      ] as const)
        b.plate(x, y + 0.03, side * 0.22, 0.1, 0.4, 0.008, '#cfe6f5', {
          outline: BLADE,
          clear: 0.45,
          rough: 0.15,
          turn: [side * sweep, side * 86, 0],
        });
    }
    return;
  }
  if (animal === 'locust') {
    const y = 0.16;
    b.pill(-0.02, y, 0, 0.14, 0.5, 0.13, '#8aa53a', { turn: [0, 0, 90] });
    b.ball(0.24, y + 0.03, 0, 0.13, 0.15, 0.12, '#8aa53a');
    b.box(-0.06, y + 0.07, 0, 0.46, 0.03, 0.12, '#c9b36a', {
      turn: [0, 0, -6],
    });
    for (const side of [-1, 1]) {
      b.ball(0.28, y + 0.07, side * 0.05, 0.04, 0.04, 0.04, INK);
      b.box(0.33, y + 0.13, side * 0.03, 0.01, 0.18, 0.01, '#4f6118', {
        turn: [0, side * 15, -45],
      });
      // Long hind legs, folded for jumping.
      b.box(-0.08, y + 0.05, side * 0.08, 0.3, 0.045, 0.045, '#6f8a2a', {
        turn: [0, 0, 28],
      });
      b.box(-0.12, y - 0.05, side * 0.09, 0.26, 0.03, 0.03, '#4f6118', {
        turn: [0, 0, -18],
      });
      b.box(0.12, y - 0.08, side * 0.07, 0.025, 0.14, 0.025, '#4f6118');
    }
    return;
  }
  if (animal === 'frog') {
    frog(b, false);
    return;
  }
  // A ladybird (red, spotted) or another beetle (purple), on a leaf.
  const ladybird = animal === 'ladybird';
  leaf(b, 0, 0.02, 0, 0.74, 0.46, LEAF, -10);
  const [a, h, c, y0] = [0.22, 0.13, 0.18, 0.05];
  for (const x of [-0.08, 0.04, 0.14])
    for (const side of [-1, 1])
      b.box(x, 0.05, side * 0.2, 0.025, 0.025, 0.12, INK);
  b.ball(0, y0, 0, a * 2, h * 2, c * 2, ladybird ? '#c9302a' : '#5a3b7a', {
    rough: 0.25,
  });
  b.ball(0.22, 0.07, 0, 0.14, 0.11, 0.17, INK);
  b.box(0, y0 + h - 0.004, 0, a * 1.5, 0.012, 0.012, INK);
  if (ladybird)
    for (const [x, z] of [
      [-0.1, 0.08],
      [-0.1, -0.08],
      [0.06, 0.1],
      [0.06, -0.1],
      [0.12, 0.03],
      [-0.02, 0.0],
    ] as const) {
      const top =
        y0 + h * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (z / c) ** 2));
      b.ball(x, top, z, 0.07, 0.025, 0.07, INK);
    }
  else
    b.ball(-0.02, y0 + h * 0.8, 0.06, 0.12, 0.05, 0.06, '#8a6fb0', {
      rough: 0.15,
    });
}

function frog(b: Bench, froglet: boolean) {
  const s = froglet ? 0.72 : 1;
  const G = '#5c9a4a';
  const D = '#3f7a30';
  if (froglet)
    b.cone(-0.26 * s, 0.1 * s, 0, 0.08, 0.2, 0.05, G, { turn: [0, 0, 92] });
  b.ball(0, 0.13 * s, 0, 0.44 * s, 0.24 * s, 0.36 * s, G);
  b.ball(0.02 * s, 0.08 * s, 0, 0.36 * s, 0.1 * s, 0.3 * s, '#c9d98a');
  for (const side of [-1, 1]) {
    b.ball(
      -0.1 * s,
      0.07 * s,
      side * 0.17 * s,
      0.24 * s,
      0.12 * s,
      0.12 * s,
      D,
    );
    b.ball(
      0.01 * s,
      0.02 * s,
      side * 0.24 * s,
      0.16 * s,
      0.03 * s,
      0.08 * s,
      D,
    );
    b.pill(
      0.15 * s,
      0.06 * s,
      side * 0.12 * s,
      0.05 * s,
      0.14 * s,
      0.05 * s,
      D,
    );
    b.ball(
      0.12 * s,
      0.25 * s,
      side * 0.08 * s,
      0.11 * s,
      0.11 * s,
      0.11 * s,
      G,
    );
    b.ball(
      0.15 * s,
      0.27 * s,
      side * 0.085 * s,
      0.06 * s,
      0.06 * s,
      0.06 * s,
      INK,
    );
  }
  b.box(0.21 * s, 0.13 * s, 0, 0.02 * s, 0.014 * s, 0.2 * s, D);
}

function stageModel(stage: string, animal: string): Solid[] {
  return group((b) => {
    switch (stage) {
      case 'egg':
        return egg(b, animal);
      case 'larva':
      case 'grub':
        return larva(b, stage === 'grub');
      case 'pupa':
        return pupa(b);
      case 'nymph':
        return nymph(b, animal);
      case 'spawn': {
        dish(b);
        // Frogspawn: black eggs inside clear jelly, floating in a clump.
        const at = [
          [0, 0],
          [0.15, 0],
          [-0.15, 0],
          [0.075, 0.13],
          [-0.075, 0.13],
          [0.075, -0.13],
          [-0.075, -0.13],
        ] as const;
        for (const [x, z] of at) {
          b.ball(x, 0.15, z, 0.15, 0.14, 0.15, '#dcecf5', {
            clear: 0.45,
            rough: 0.1,
          });
          b.ball(x, 0.15, z, 0.045, 0.045, 0.045, INK);
        }
        return;
      }
      case 'tadpole':
        dish(b);
        return tadpole(b, 0.1);
      case 'froglet':
        dish(b);
        b.disc(-0.04, 0.125, 0.02, 0.48, 0.012, 0.44, '#4f9a4a');
        // The froglet sits on a lily pad.
        b.solids.push(
          ...place(
            group((g) => frog(g, true)),
            [0, 0.13, 0],
          ),
        );
        return;
      case 'baby':
      case 'child':
      case 'teen':
      case 'grown':
        b.solids.push(
          ...place(
            person(stage),
            [0, 0, 0.04],
            { baby: 0.41, child: 0.57, teen: 0.7, grown: 0.8 }[stage],
            0,
          ),
        );
        return;
      default:
        return adult(b, animal);
    }
  });
}

function tadpole(b: Bench, y: number, s = 1) {
  b.plate(-0.2 * s, y, 0, 0.36 * s, 0.14 * s, 0.02 * s, FACE, { outline: FIN });
  b.ball(0.03 * s, y, 0, 0.22 * s, 0.15 * s, 0.17 * s, FACE);
  for (const side of [-1, 1]) {
    b.ball(
      0.09 * s,
      y + 0.035 * s,
      side * 0.055 * s,
      0.045 * s,
      0.045 * s,
      0.03 * s,
      '#ffffff',
    );
    b.ball(
      0.1 * s,
      y + 0.035 * s,
      side * 0.065 * s,
      0.022 * s,
      0.022 * s,
      0.02 * s,
      INK,
    );
  }
}

/** A person one metre tall facing the front; the stage sets the shape. */
function person(stage: string): Solid[] {
  return group((b) => {
    const SKIN = '#b97e54';
    const HAIR = '#3a2418';
    const shirt = {
      baby: '#f2b01e',
      child: '#c23b32',
      teen: '#3f7fb5',
      grown: '#3d8a5a',
    }[stage]!;
    const baby = stage === 'baby';
    const head = { baby: 0.34, child: 0.26, teen: 0.22, grown: 0.2 }[stage]!;
    const legs = { baby: 0.3, child: 0.4, teen: 0.45, grown: 0.47 }[stage]!;
    const top = 1 - head * 0.95;
    for (const side of [-1, 1]) {
      b.pill(
        side * 0.065,
        legs / 2,
        0,
        0.11,
        legs,
        0.11,
        baby ? '#fff3d6' : '#33475a',
      );
      b.ball(
        side * 0.07,
        0.025,
        0.03,
        0.12,
        0.05,
        0.17,
        baby ? SKIN : '#7b3f22',
      );
      b.pill(
        side * 0.19,
        (legs + top) / 2 + 0.02,
        0,
        0.075,
        (top - legs) * 0.95,
        0.075,
        SKIN,
        {
          turn: [0, 0, side * 14],
        },
      );
    }
    b.pill(0, (legs + top) / 2, 0, 0.3, top - legs + 0.08, 0.2, shirt);
    const hy = top + head * 0.45;
    b.ball(0, hy, 0, head, head, head, SKIN);
    if (baby) b.ball(0.02, hy + head * 0.46, 0.04, 0.06, 0.05, 0.06, HAIR);
    else
      b.ball(
        0,
        hy + head * 0.14,
        -head * 0.06,
        head * 1.06,
        head * 0.8,
        head * 1.02,
        HAIR,
      );
    for (const side of [-1, 1])
      b.ball(
        side * head * 0.2,
        hy - head * 0.02,
        head * 0.46,
        0.03,
        0.035,
        0.02,
        INK,
      );
    b.box(0, hy - head * 0.22, head * 0.45, head * 0.28, 0.014, 0.012, INK);
  });
}

/* ---------- The growing track ---------- */

const stageLabel = (stage: string) => STAGES[stage].replace(' (', '\n(');

function arrow(
  b: Bench,
  x1: number,
  x2: number,
  y: number,
  z: number,
  id: string,
) {
  const len = Math.max(0.05, x2 - x1 - 0.16);
  b.box(x1 + len / 2, y, z, len, 0.07, 0.11, ARROW, { id: `${id}a` });
  b.cone(x2 - 0.09, y, z, 0.22, 0.18, 0.22, ARROW, {
    turn: [0, 0, -90],
    id: `${id}h`,
  });
}

function track(
  b: Bench,
  stages: readonly string[],
  animal: string,
  {
    y0,
    z,
    step,
    solved,
    labels,
    prefix,
    letters = 0.2,
    scale = 1,
    radius = 0.45,
  }: {
    y0: number;
    z: number;
    step: number;
    solved: boolean;
    labels: 'full' | 'short' | false;
    prefix: string;
    letters?: number;
    scale?: number;
    radius?: number;
  },
) {
  const first = -((stages.length - 1) * step) / 2;
  const d = radius * 2;
  b.box(
    0,
    y0 + 0.015,
    z,
    (stages.length - 1) * step + d + 0.4,
    0.03,
    d + 0.25,
    '#dcc596',
    {
      rough: 1,
    },
  );
  stages.forEach((stage, i) => {
    const x = first + i * step;
    b.disc(x, y0 + 0.17, z, d, 0.34, d, '#8a5a35', {
      taper: 0.92,
      rough: 0.95,
    });
    b.disc(x, y0 + 0.342, z, d - 0.1, 0.012, d - 0.1, '#ecd6a8');
    b.ring(x, y0 + 0.345, z, d - 0.04, 0.06, d - 0.04, solved ? SOLVED : RIM, {
      id: `${prefix}rim${i}`,
    });
    b.solids.push(
      ...tag(
        place(stageModel(stage, animal), [x, y0 + 0.35, z], scale, 0),
        `${prefix}${i}-${stage}-`,
      ),
    );
    const frame = solved ? SOLVED : '#8a5a2f';
    if (labels === 'full') {
      b.disc(x, y0 + 0.75, z - radius - 0.05, 0.05, 1.5, 0.05, BARK);
      sign(b, [x, y0 + 1.6, z - radius - 0.05], stageLabel(stage), letters, {
        width: step - 0.1,
        frame,
      });
    } else if (labels === 'short') {
      // A plaque lying back on the ground in front of the stump.
      sign(
        b,
        [x, y0 + 0.12, z + radius + 0.32],
        SHORT[stage] ?? STAGES[stage],
        letters,
        {
          width: step - 0.32,
          frame,
          turn: [0, -55],
        },
      );
    }
    if (i > 0)
      arrow(
        b,
        x - step + radius + 0.02,
        x - radius - 0.02,
        y0 + 0.12,
        z + 0.05,
        `${prefix}arrow${i}`,
      );
  });
}

const SHORT: Readonly<Record<string, string>> = {
  egg: 'Egg',
  grub: 'Larva',
  larva: 'Larva',
  pupa: 'Pupa',
  nymph: 'Nymph',
  adult: 'Adult',
};

/* ---------- The nursery grounds behind the track ---------- */

function hills(b: Bench, colors = ['#c3e0bf', '#a3cf95', '#b4d6b3']) {
  b.ball(-5, -0.6, -7, 9, 3.4, 3.4, colors[0], { castShadow: false });
  b.ball(2.5, -0.8, -8, 11, 4.2, 3.6, colors[1], { castShadow: false });
  b.ball(8, -0.5, -6.5, 6, 2.8, 3, colors[2], { castShadow: false });
}

function butterflyHouse(b: Bench, x: number, z: number) {
  b.box(x, 0.15, z, 1.9, 0.3, 1.3, '#c9a27a');
  b.box(x, 0.88, z, 1.8, 1.16, 1.2, '#e4f6f7', { clear: 0.6, rough: 0.08 });
  b.cone(x, 1.73, z, 2.62, 0.56, 1.75, '#e4f6f7', {
    sides: 4,
    turn: [45, 0],
    clear: 0.55,
    rough: 0.08,
  });
  for (const dx of [-0.9, 0.9])
    for (const dz of [-0.6, 0.6])
      b.box(x + dx, 0.88, z + dz, 0.05, 1.16, 0.05, '#ffffff');
  b.box(x, 1.47, z + 0.6, 1.84, 0.05, 0.05, '#ffffff');
  b.ball(x - 0.3, 0.55, z, 0.7, 0.5, 0.6, '#5fae58');
  b.ball(x + 0.4, 0.5, z + 0.1, 0.5, 0.4, 0.5, '#b07cc6');
  b.plate(x - 0.1, 1.0, z + 0.3, 0.16, 0.12, 0.01, '#e8772e', {
    outline: WING,
    motion: 'bob',
  });
  b.plate(x + 0.5, 1.15, z - 0.1, 0.14, 0.1, 0.01, '#f2b01e', {
    outline: WING,
    motion: 'bob',
  });
}

function nestTree(b: Bench, x: number, z: number) {
  tree(b, x, z, 1.35);
  b.box(x, 1.0, z + 0.2, 0.34, 0.42, 0.26, '#b98a58');
  b.box(x, 1.25, z + 0.22, 0.42, 0.05, 0.34, '#7b5b36', { turn: [0, 12, 0] });
  b.disc(x, 1.08, z + 0.34, 0.1, 0.02, 0.1, '#3a2418', { turn: [0, 90, 0] });
}

function fence(b: Bench, x: number, z: number, length: number, yaw = 0) {
  const r = (yaw * Math.PI) / 180;
  const n = Math.max(2, Math.round(length / 0.9) + 1);
  for (let i = 0; i < n; i++) {
    const t = -length / 2 + (i * length) / (n - 1);
    b.box(
      x + Math.cos(r) * t,
      0.35,
      z - Math.sin(r) * t,
      0.09,
      0.7,
      0.09,
      '#9a744a',
    );
  }
  for (const y of [0.32, 0.56])
    b.box(x, y, z, length, 0.07, 0.04, '#b08a5a', { turn: [yaw, 0, 0] });
}

function pond(b: Bench, x: number, z: number) {
  b.disc(x, 0.012, z, 2.6, 0.03, 1.5, '#6fb7da', { rough: 0.1 });
  [
    [-1.2, 0.2],
    [-0.6, 0.66],
    [0.4, 0.7],
    [1.2, 0.3],
  ].forEach(([dx, dz], i) =>
    b.ball(
      x + dx,
      0.05,
      z + dz,
      0.3,
      0.14,
      0.24,
      i % 2 ? '#9aa3a8' : '#838d93',
    ),
  );
  b.disc(x - 0.4, 0.035, z - 0.1, 0.36, 0.01, 0.32, '#4f9a4a');
  b.disc(x + 0.5, 0.035, z + 0.2, 0.3, 0.01, 0.26, '#4f9a4a');
  for (const [dx, h] of [
    [1.25, 0.9],
    [1.4, 0.7],
    [-1.3, 0.8],
  ] as const)
    b.cone(x + dx, h / 2, z - 0.4, 0.08, h, 0.08, '#2f8a72', {
      motion: 'sway',
    });
}

function grounds(b: Bench, { butterflyHouse: house = true } = {}) {
  b.box(0, -0.1, 0, 15, 0.2, 10, GRASS, { rough: 0.95 });
  hills(b);
  if (house) butterflyHouse(b, -3.6, -2.9);
  pond(b, 0.4, -3.1);
  fence(b, 3.0, -2.5, 2.2, -20);
  nestTree(b, 4.8, -3.2);
  fir(b, -6, -4.2, 1.3);
  fir(b, 6.6, -4.6, 1.2);
  tree(b, -1.6, -4.6, 1.1);
  bush(b, -2.2, -2.3, 1.1);
  bush(b, 2.0, -3.6, 1.0, '#4f9a54');
  flower(b, -4.6, 1.4, '#f7a8a0');
  flower(b, 4.4, 1.6, '#ffd86b');
  flower(b, -1.8, -1.6, '#ffffff');
}

/* ---------- Mode: put a life cycle in order ---------- */

/** Props beside the track that belong to each animal's own story. */
function accent(b: Bench, animal: string, x: number) {
  if (animal === 'human') {
    // The family album, open on a picnic rug, photos fallen out beside it.
    b.box(x, 0.02, 0.9, 1.3, 0.03, 1.0, '#e6a6a0', {
      print: { grid: [5, 4], face: 'top', ink: '#f6d6cf' },
    });
    for (const side of [-1, 1])
      b.box(x + side * 0.24, 0.07, 0.9, 0.46, 0.06, 0.6, '#fffaf0', {
        turn: [0, 0, side * -4],
      });
    b.box(x, 0.06, 0.9, 1.0, 0.05, 0.64, '#7a3f22');
    b.box(x - 0.24, 0.105, 0.9, 0.3, 0.01, 0.22, '#9cc3d9');
    b.box(x + 0.26, 0.105, 0.86, 0.3, 0.01, 0.22, '#f2c58a');
    b.box(x + 0.5, 0.04, 1.32, 0.26, 0.01, 0.2, '#b8d8a0', {
      turn: [30, 0, 0],
    });
    return;
  }
  if (animal === 'frog') {
    // A mossy log by the pond.
    b.disc(x, 0.2, 0.7, 0.4, 1.3, 0.4, '#7b5b36', { turn: [20, 0, 90] });
    b.disc(x - 0.58, 0.2, 0.92, 0.34, 0.02, 0.34, '#c8a774', {
      turn: [20, 0, 90],
    });
    b.ball(x + 0.1, 0.38, 0.68, 0.7, 0.1, 0.3, '#7fb85c', { turn: [20, 0, 0] });
    return;
  }
  if (animal === 'dragonfly') {
    for (const [dx, dz, h] of [
      [0, 0.6, 1.1],
      [0.18, 0.8, 0.9],
      [-0.16, 0.9, 1.3],
      [0.1, 1.1, 0.8],
    ] as const)
      b.cone(x + dx, h / 2, dz, 0.09, h, 0.09, '#3f8a5a', { motion: 'sway' });
    b.cone(x - 0.16, 1.3, 0.9, 0.06, 0.2, 0.06, '#7a5a2a');
    return;
  }
  if (animal === 'butterfly') {
    // A buddleia bush full of nectar.
    b.ball(x, 0.36, 0.7, 0.9, 0.7, 0.8, '#4f9a54');
    for (const [dx, dy, dz] of [
      [-0.2, 0.7, 0.8],
      [0.15, 0.78, 0.6],
      [0.3, 0.6, 0.95],
      [-0.32, 0.52, 1.0],
    ] as const)
      b.cone(x + dx, dy, dz, 0.14, 0.3, 0.14, '#8a5fb8', { turn: [0, 0, 180] });
    return;
  }
  // A ladybird's rose bush.
  bush(b, x, 0.7, 1.2, '#4f8a3c');
  for (const [dx, dz] of [
    [-0.1, 0.9],
    [0.25, 0.78],
  ] as const)
    b.ball(x + dx, 0.4, dz, 0.16, 0.14, 0.16, '#e0566a');
}

function cycle({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const solved = outcome === 'solved';
  const animal = String(level.goal.animal);
  const stages = Object.keys(level.start).map((key) => String(setup[key]));
  const step = stages.length === 4 ? 1.85 : 2.2;
  const half = ((stages.length - 1) * step) / 2;
  grounds(b);
  accent(b, animal, -half - 1.35);
  track(b, stages, animal, {
    y0: 0,
    z: 0,
    step,
    solved,
    labels: 'full',
    prefix: 's',
    letters: 0.24,
    scale: 1.6,
    radius: 0.6,
  });
  sign(b, [-half + 0.9, 0.3, 1.55], 'Not to scale', 0.2, {
    frame: '#8a5a2f',
    turn: [0, -14],
  });
  b.solids.push(
    ...tag(place(morph(solved), [half - 0.15, 0, 1.65], 1, -115), 'morph'),
  );
  return {
    ...square(b.solids, [0.1, 0.75, -0.15]),
    distance: 6.2,
    sky: SKY,
    horizon: HAZE,
    lighting: 'day',
    shadowSpan: 5,
  };
}

/* ---------- Mode: beetle or locust ---------- */

function compare({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const solved = outcome === 'solved';
  const line = (value: unknown) => [
    'egg',
    ...(value === 'nymph' ? ['nymph'] : ['grub', 'pupa']),
    'adult',
  ];
  b.box(0, -0.1, 0, 14, 0.2, 10, GRASS, { rough: 0.95 });
  hills(b);
  fir(b, -5.2, -4.2, 1.3);
  tree(b, -3.6, -4.0, 1.2);
  nestTree(b, 3.8, -3.8);
  // A raised, stone-faced terrace for the locust's dry field.
  b.box(0, 0.45, -1.6, 8.2, 0.9, 2.2, '#c9b98a', { rough: 1 });
  b.box(0, 0.91, -1.6, 8.22, 0.04, 2.22, '#b9c97a', { rough: 1 });
  b.box(0, 0.45, -0.49, 8.24, 0.9, 0.04, '#a8a191', {
    print: { grid: [12, 3], ink: '#8a8272' },
    rough: 1,
  });
  const step = 1.6;
  const row = {
    step,
    solved,
    labels: 'short',
    scale: 1.3,
    radius: 0.5,
  } as const;
  track(b, line(setup.beetle), 'beetle', {
    ...row,
    y0: 0,
    z: 0.75,
    prefix: 'b',
    letters: 0.28,
  });
  track(b, line(setup.locust), 'locust', {
    ...row,
    y0: 0.93,
    z: -1.6,
    prefix: 'l',
    letters: 0.34,
  });
  const frame = solved ? SOLVED : '#8a5a2f';
  sign(b, [-3.6, 0.75, 0.85], 'Beetle', 0.28, { frame, width: 1.3 });
  b.disc(-3.6, 0.22, 0.82, 0.06, 0.44, 0.06, BARK);
  sign(b, [-3.6, 1.67, -1.5], 'Locust', 0.28, { frame, width: 1.3 });
  b.disc(-3.6, 1.15, -1.53, 0.06, 0.44, 0.06, BARK);
  const clue = {
    egg: 'It has an egg',
    adult: 'It has an adult',
    pupa: 'It has a pupa',
  }[String(setup.clue)];
  sign(b, [0.3, 2.7, -2.3], `Clue: ${clue}`, 0.36, { frame });
  sign(b, [3.45, 0.5, -0.43], 'Not to\nscale', 0.26, { frame: '#8a5a2f' });
  b.solids.push(
    ...tag(place(morph(solved), [3.2, 0, 1.65], 0.95, -115), 'morph'),
  );
  return {
    ...square(b.solids, [0, 0.85, -0.2]),
    distance: 7.5,
    sky: SKY,
    horizon: HAZE,
    lighting: 'day',
    shadowSpan: 5,
  };
}

/* ---------- Mode: care for a newborn ---------- */

function sheep(): Solid[] {
  return group((b) => {
    for (const [x, z] of [
      [-0.24, -0.12],
      [-0.24, 0.12],
      [0.22, -0.12],
      [0.22, 0.12],
    ] as const) {
      b.pill(x, 0.18, z, 0.08, 0.38, 0.08, FACE);
      b.ball(x + 0.01, 0.015, z, 0.09, 0.04, 0.09, '#2d2620');
    }
    b.ball(0, 0.5, 0, 0.8, 0.44, 0.5, WOOL, { rough: 0.95 });
    for (const [x, y, z, s] of [
      [-0.22, 0.62, 0.1, 0.34],
      [0.12, 0.66, -0.08, 0.36],
      [0.2, 0.54, 0.17, 0.3],
      [-0.3, 0.48, -0.15, 0.3],
    ] as const)
      b.ball(x, y, z, s, s * 0.9, s, WOOL, { rough: 0.95 });
    b.ball(-0.43, 0.54, 0, 0.12, 0.12, 0.12, WOOL);
    b.ball(0.45, 0.64, 0, 0.24, 0.26, 0.2, FACE);
    b.ball(0.55, 0.57, 0, 0.15, 0.14, 0.14, FACE);
    b.ball(0.42, 0.77, 0, 0.18, 0.1, 0.18, WOOL);
    for (const side of [-1, 1]) {
      b.pill(0.41, 0.7, side * 0.13, 0.05, 0.16, 0.07, FACE, {
        turn: [0, side * 75, 0],
      });
      b.ball(0.53, 0.68, side * 0.075, 0.05, 0.05, 0.04, '#ffffff');
      b.ball(0.55, 0.68, side * 0.08, 0.025, 0.025, 0.02, INK);
    }
  });
}

function chick(): Solid[] {
  return group((b) => {
    const PINK = '#e3a893';
    b.ball(0, 0.22, 0, 0.5, 0.42, 0.44, PINK);
    b.ball(0, 0.55, 0.03, 0.4, 0.38, 0.38, PINK);
    for (const side of [-1, 1]) {
      b.ball(side * 0.25, 0.26, 0, 0.12, 0.2, 0.16, '#c98a75');
      b.ball(side * 0.11, 0.66, 0.15, 0.06, 0.06, 0.04, INK);
    }
    // Beak wide open, begging: a yellow gape with a red mouth inside.
    b.disc(0, 0.55, 0.2, 0.26, 0.05, 0.3, '#ffd23f', {
      sides: 4,
      turn: [0, 90, 0],
    });
    b.disc(0, 0.55, 0.225, 0.13, 0.03, 0.16, '#d9534f', {
      sides: 4,
      turn: [0, 90, 0],
    });
    for (const [x, tilt] of [
      [-0.07, 18],
      [0, 0],
      [0.07, -18],
    ] as const)
      b.box(x, 0.78, 0.0, 0.015, 0.1, 0.015, '#8d8f96', {
        turn: [0, -10, tilt],
      });
  });
}

/** A parent blue tit with a caterpillar in its beak, facing +x. */
function blueTit(): Solid[] {
  return group((b) => {
    b.ball(0, 0.2, 0, 0.36, 0.26, 0.24, '#f2d43a');
    b.ball(-0.02, 0.26, 0, 0.34, 0.18, 0.22, '#8aa05e');
    for (const side of [-1, 1])
      b.ball(-0.05, 0.24, side * 0.1, 0.26, 0.12, 0.06, '#4f86c6');
    b.box(-0.25, 0.25, 0, 0.2, 0.04, 0.09, '#4f86c6', { turn: [0, 0, 15] });
    b.ball(0.15, 0.34, 0, 0.18, 0.17, 0.17, '#ffffff');
    b.ball(0.14, 0.4, 0, 0.17, 0.08, 0.165, '#3a78c8');
    b.box(0.17, 0.35, 0, 0.12, 0.025, 0.176, '#1f2a44');
    b.cone(0.255, 0.34, 0, 0.05, 0.07, 0.05, '#3a3a3a', { turn: [0, 0, -90] });
    b.pill(0.29, 0.335, 0, 0.045, 0.18, 0.045, '#86b93c', { turn: [0, 90, 0] });
    for (const side of [-1, 1])
      b.box(0.02, 0.05, side * 0.04, 0.015, 0.12, 0.015, '#5a5a66');
  });
}

/** The newborn, built about its own origin and turned three-quarters to the camera. */
function young(kind: string): Solid[] {
  if (kind === 'tadpole')
    return place(
      group((b) => tadpole(b, 0.22, 3)),
      [0, 0, 0],
      1,
      -40,
    );
  if (kind === 'lamb') return place(sheep(), [0, 0, 0], 0.8, -40);
  return place(chick(), [0, 0, 0], 1.25, 20);
}

function pondHome(b: Bench) {
  const [W, D, BED] = [4.4, 2.4, -0.8];
  // Banks around a cut-away pond, the front face open like a museum diorama.
  b.box(0, BED - 0.25, -0.3, W + 2.4, 0.4, D + 0.4, '#a98c58');
  b.box(0, BED - 0.03, -0.3, W, 0.06, D, '#c9ad78');
  b.box(0, BED / 2, -0.3, W, -BED, D, '#7fc3e3', {
    clear: 0.74,
    rough: 0.08,
  });
  b.box(0, -0.005, -0.3, W, 0.01, D, '#8fd0ea', { clear: 0.7, rough: 0.05 });
  for (const side of [-1, 1]) {
    b.box(
      side * (W / 2 + 0.6),
      BED / 2 - 0.05,
      -0.3,
      1.2,
      -BED + 0.1,
      D + 0.4,
      '#8a6a4a',
    );
    b.box(side * (W / 2 + 0.6), 0.03, -0.3, 1.24, 0.06, D + 0.44, GRASS);
  }
  const back = -0.3 - D / 2 - 0.8;
  b.box(0, BED / 2 - 0.05, back, W + 2.4, -BED + 0.1, 1.6, '#8a6a4a');
  b.box(0, 0.03, back, W + 2.44, 0.06, 1.64, GRASS);
  b.box(0, -0.4, -7, 20, 0.8, 8, GRASS_DARK, { rough: 1 });
  [-1.8, -0.9, 0.6, 1.5, 1.95].forEach((x, i) =>
    b.ball(
      x,
      BED + 0.06,
      0.3 - (i % 3) * 0.7,
      0.36,
      0.16,
      0.3,
      i % 2 ? '#9aa3a8' : '#838d93',
    ),
  );
  // Pond weed rising from the bed, the tadpole's food: a stem with leaves.
  for (const [x, z, h] of [
    [-1.6, -0.5, 0.7],
    [-1.25, 0.2, 0.55],
    [1.3, -0.5, 0.75],
    [0.4, -1.1, 0.65],
  ] as const) {
    b.pill(x, BED + h / 2, z, 0.035, h, 0.035, '#2f7a4a', { motion: 'sway' });
    for (let k = 1; k <= 3; k++)
      b.pill(
        x + (k % 2 ? 0.07 : -0.07),
        BED + (h * k) / 4,
        z,
        0.05,
        0.2,
        0.03,
        '#3f9a5a',
        {
          turn: [0, 0, k % 2 ? -50 : 50],
          motion: 'sway',
        },
      );
  }
  for (const [x, z] of [
    [-1.2, -1.0],
    [1.5, -1.1],
    [-1.75, 0.5],
  ] as const) {
    b.disc(x, 0.02, z, 0.6, 0.02, 0.5, '#4f9a4a');
  }
  b.ball(-1.2, 0.08, -1.0, 0.18, 0.1, 0.18, '#f4b6c8');
  for (const [x, h] of [
    [-2.7, 1.2],
    [-2.5, 0.9],
    [2.6, 1.3],
    [2.85, 1.0],
  ] as const)
    b.cone(x, h / 2, -1.4, 0.1, h, 0.1, '#3f8a5a', { motion: 'sway' });
  hills(b, ['#b8dcc0', '#9cc98e', '#b0d4ac']);
  tree(b, -3.8, -3.4, 1.2);
  fir(b, 3.6, -3.6, 1.3);
  bush(b, 1.8, -2.4, 1.1);
}

function fieldHome(b: Bench, mother: boolean) {
  b.box(0, -0.1, 0, 14, 0.2, 10, GRASS, { rough: 0.95 });
  hills(b);
  fence(b, -2.4, -1.4, 3.6, 0);
  fence(b, -4.2, 0.2, 3.0, 90);
  tree(b, 3.6, -2.6, 1.4);
  fir(b, -5.4, -3.6, 1.2);
  b.ball(-0.6, -0.2, -3.6, 3.2, 1.2, 1.8, GRASS_DARK, { castShadow: false });
  for (const [x, z, c] of [
    [-1.2, 1.3, '#f7a8a0'],
    [1.0, 1.5, '#ffd86b'],
    [2.4, 0.9, '#ffffff'],
    [-2.6, 1.0, '#ffd86b'],
    [0.2, -1.6, '#f7a8a0'],
  ] as const)
    flower(b, x, z, c, 0.9);
  // A hay rack by the fence.
  b.box(-2.6, 0.32, -1.0, 0.9, 0.36, 0.4, '#e6c66a', { rough: 1 });
  if (mother)
    b.solids.push(...tag(place(sheep(), [1.4, 0, -0.5], 1.15, -55), 'mother'));
}

function nestHome(b: Bench) {
  b.box(0, -0.1, 0, 14, 0.2, 10, '#a5cd88', { rough: 0.95 });
  hills(b, ['#b4d6b3', '#8fc08f', '#a5cd98']);
  for (const [x, z, s] of [
    [-4.6, -3.4, 1.4],
    [-2.6, -4.2, 1.2],
    [2.2, -4.4, 1.3],
    [4.8, -3.2, 1.2],
  ] as const)
    fir(b, x, z, s, '#2f7050');
  // An old oak trunk with a nest box, and a low branch carrying the nest.
  b.disc(-3.0, 1.3, -1.2, 0.7, 2.6, 0.7, BARK, { taper: 0.8 });
  b.ball(-3.0, 2.8, -1.2, 2.2, 1.4, 1.8, '#4f9a54');
  b.ball(-2.0, 2.6, -1.0, 1.6, 1.1, 1.4, '#5fae58');
  b.box(-3.0, 1.75, -0.78, 0.44, 0.54, 0.3, '#b98a58');
  b.box(-3.0, 2.06, -0.74, 0.54, 0.06, 0.42, '#7b5b36', { turn: [0, 14, 0] });
  b.disc(-3.0, 1.86, -0.62, 0.12, 0.02, 0.12, '#3a2418', { turn: [0, 90, 0] });
  b.disc(-0.4, 0.55, -0.3, 0.3, 5.4, 0.3, BARK, { turn: [0, 0, 84] });
  b.disc(2.2, 0.75, -0.6, 0.18, 1.4, 0.18, BARK, { turn: [30, 0, 70] });
  for (const [x, y, z, yaw] of [
    [2.8, 0.95, -0.4, 20],
    [-1.8, 0.62, 0.0, -30],
    [2.0, 0.78, -0.2, 60],
  ] as const)
    leaf(b, x, y, z, 0.5, 0.3, '#5fae58', yaw);
  // The nest: a woven cup lined with soft moss and feathers.
  b.disc(0, 0.82, 0, 1.0, 0.36, 1.0, '#a97b4b', { taper: 1.3, rough: 1 });
  b.ring(0, 1.0, 0, 1.34, 0.2, 1.34, '#b98a58', { rough: 1 });
  b.disc(0, 0.97, 0, 1.06, 0.03, 1.06, '#d9c39a', { rough: 1 });
  for (const yaw of [10, 70, 130])
    b.box(0, 1.02, 0, 1.5, 0.025, 0.025, '#8a6436', { turn: [yaw, 0, 8] });
  bush(b, 2.6, 1.2, 0.9, '#4f9a54');
  flower(b, -1.6, 1.4, '#d9c3f0');
  flower(b, 1.4, 1.5, '#ffffff');
}

function care({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const solved = outcome === 'solved';
  const kind = String(level.goal.young);
  const home = String(setup.place);
  let at: V3 = [0, 0, 0.3];
  if (home === 'pond') {
    pondHome(b);
    at = kind === 'tadpole' ? [solved ? 0.7 : 0.1, -0.45, 0.2] : [0, -0.4, 0.2];
  } else if (home === 'field') {
    fieldHome(b, kind === 'lamb');
    at = kind === 'lamb' && solved ? [0.5, 0, 0.35] : [-0.2, 0, 0.6];
  } else {
    nestHome(b);
    at = [0, kind === 'tadpole' ? 0.98 : 0.9, 0.05];
  }
  b.solids.push(
    ...tag(
      place(
        young(kind),
        at,
        1,
        kind === 'lamb' && solved && home === 'field' ? 10 : 0,
      ),
      'young',
    ),
  );
  if (solved && kind === 'chick' && home === 'nest')
    b.solids.push(
      ...tag(place(blueTit(), [0.6, 1.1, -0.4], 1.3, 160), 'parent'),
    );
  if (solved && kind === 'tadpole' && home === 'pond')
    [0.12, 0.3, 0.46].forEach((dy, i) =>
      b.ball(
        1.1,
        -0.36 + dy,
        0.1,
        0.06 - i * 0.012,
        0.06 - i * 0.012,
        0.06 - i * 0.012,
        '#e6f6fc',
        {
          clear: 0.3,
          motion: 'bob',
        },
      ),
    );
  // The care card hangs from a little wooden arch at the back of the home.
  const food = { milk: 'milk', weed: 'pond plants', insects: 'insects' }[
    String(setup.feeding)
  ];
  const zArch = home === 'pond' ? -1.95 : -1.6;
  const frame = solved ? SOLVED : '#5d7687';
  const top = home === 'pond' ? 2.2 : 2.62;
  for (const side of [-1, 1])
    b.disc(side * 1.95, top / 2, zArch, 0.1, top, 0.1, '#8a5a2f');
  b.box(0, top, zArch, 4.2, 0.12, 0.14, '#8a5a2f');
  sign(
    b,
    [0, top - 0.66, zArch + 0.05],
    `Breathes with ${setup.breathing}\nFood: ${food}`,
    0.27,
    {
      frame,
      width: 3.5,
    },
  );
  b.solids.push(
    ...tag(
      place(
        morph(solved),
        home === 'pond' ? [2.75, 0.06, 0.55] : [-1.75, 0, 1.0],
        home === 'pond' ? 0.8 : 0.95,
        home === 'pond' ? -115 : -30,
      ),
      'morph',
    ),
  );
  const woods = home === 'nest';
  return {
    solids: b.solids,
    focus:
      home === 'pond'
        ? [0.2, 0.35, 0]
        : home === 'nest'
          ? [0, 1.2, -0.3]
          : [0.2, 0.9, -0.35],
    distance: home === 'pond' ? 5.4 : 5.0,
    sky: woods ? '#d3edd8' : SKY,
    horizon: woods ? '#f4faea' : HAZE,
    lighting: 'day',
    shadowSpan: 4.5,
  };
}

/* ---------- Mode: food for growing ---------- */

function food(b: Bench, kind: string, x: number, y: number, z: number) {
  if (kind === 'carbohydrate') {
    // Pasta tubes.
    for (const [dx, dz, yaw] of [
      [-0.18, -0.12, 20],
      [0.12, -0.18, -35],
      [-0.22, 0.08, -20],
      [0.04, 0.0, 60],
      [0.22, 0.04, 15],
      [-0.06, 0.2, 5],
      [0.16, 0.2, -30],
      [-0.02, -0.05, -70],
    ] as const)
      b.disc(
        x + dx,
        y + 0.04 + (dx === 0.04 ? 0.05 : 0),
        z + dz,
        0.07,
        0.2,
        0.07,
        '#f2c65a',
        {
          turn: [yaw, 0, 90],
          rough: 0.5,
        },
      );
    return;
  }
  if (kind === 'protein') {
    // Red kidney beans.
    for (let n = 0; n < 14; n++) {
      const a = n * 2.4;
      const r = 0.05 + 0.24 * Math.sqrt(n / 14);
      b.ball(
        x + Math.cos(a) * r,
        y + 0.035 + (n < 4 ? 0.03 : 0),
        z + Math.sin(a) * r,
        0.1,
        0.06,
        0.065,
        '#b5542f',
        {
          turn: [n * 53, 0, 0],
          rough: 0.3,
        },
      );
    }
    return;
  }
  // Vegetables: broccoli, a carrot and peas.
  b.disc(x - 0.14, y + 0.07, z - 0.04, 0.07, 0.14, 0.07, '#b9d98b');
  for (const [dx, dy, dz] of [
    [-0.2, 0.17, -0.06],
    [-0.1, 0.18, 0.0],
    [-0.14, 0.22, -0.1],
  ] as const)
    b.ball(x + dx, y + dy, z + dz, 0.14, 0.12, 0.14, '#4f9a4a', {
      rough: 0.95,
    });
  b.cone(x + 0.12, y + 0.05, z - 0.12, 0.09, 0.34, 0.09, '#ef8a34', {
    turn: [30, 0, -90],
  });
  b.ball(x + 0.32, y + 0.05, z - 0.04, 0.05, 0.08, 0.05, '#5fae58');
  for (const [dx, dz] of [
    [0.02, 0.14],
    [0.1, 0.2],
    [0.18, 0.12],
    [0.06, 0.26],
    [0.16, 0.26],
  ] as const)
    b.ball(x + dx, y + 0.035, z + dz, 0.07, 0.07, 0.07, '#8fc75a');
}

function meal({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const solved = outcome === 'solved';
  // The nursery kitchen: striped wall, window onto the pond, a laid table.
  b.box(0, -0.06, 0, 8, 0.12, 5, '#e4c795', {
    print: { grid: [1, 12], face: 'top', ink: '#cda972' },
  });
  b.box(0, 1.6, -1.55, 8, 3.2, 0.1, '#fff6e6', {
    print: { grid: [22, 1], ink: '#fce8cb' },
    rough: 0.95,
  });
  b.box(0, 0.09, -1.48, 8, 0.18, 0.06, '#efd3a6');
  b.box(-3.0, 1.95, -1.49, 1.2, 0.9, 0.02, '#bfe4f7');
  b.ball(-3.1, 1.7, -1.48, 0.9, 0.36, 0.02, '#7dbb62');
  b.box(-3.0, 1.95, -1.47, 1.3, 0.07, 0.04, '#efd3a6');
  b.box(-3.0, 1.95, -1.47, 0.07, 1.0, 0.04, '#efd3a6');
  // A shelf of jars.
  b.box(3.1, 2.75, -1.38, 1.4, 0.06, 0.3, '#a8743e');
  ['#e0a030', '#6fae55', '#b5542f'].forEach((c, i) => {
    b.disc(2.65 + i * 0.45, 2.93, -1.38, 0.22, 0.3, 0.22, c);
    b.disc(2.65 + i * 0.45, 3.1, -1.38, 0.24, 0.05, 0.24, '#8a5a2f');
  });
  b.disc(-3.6, 0.5, -1.1, 0.4, 1.0, 0.4, '#c97a4a', { taper: 0.75 });
  b.ball(-3.6, 1.25, -1.1, 0.7, 0.6, 0.6, '#5fae58');
  // The table.
  b.box(0, 0.76, -0.1, 6.4, 0.08, 1.6, '#fff3ee', {
    print: { grid: [16, 4], face: 'top', ink: '#f0c4b8' },
  });
  for (const x of [-2.9, 2.9])
    for (const z of [-0.7, 0.5]) b.box(x, 0.36, z, 0.1, 0.72, 0.1, '#8a5a2f');
  const needs: Readonly<Record<string, string>> = {
    repair: 'Grow and repair',
    energy: 'Energy',
    gut: 'Stay healthy',
  };
  const words: Readonly<Record<string, string>> = {
    fibre: 'vegetables',
    protein: 'beans',
    carbohydrate: 'pasta',
  };
  Object.entries(setup).forEach(([need, item], i) => {
    const x = -2 + i * 2;
    const plateZ = 0.05;
    b.disc(x, 0.82, plateZ, 1.42, 0.04, 1.42, '#ffffff', { rough: 0.3 });
    b.disc(x, 0.845, plateZ, 1.12, 0.012, 1.12, '#f4f7f8', { rough: 0.3 });
    b.ring(x, 0.845, plateZ, 1.44, 0.06, 1.44, solved ? SOLVED : '#8fa3b0', {
      id: `rim${i}`,
    });
    b.solids.push(
      ...tag(
        place(
          group((g) => food(g, String(item), 0, 0, 0)),
          [x, 0.85, plateZ],
          1.4,
          0,
        ),
        `food${i}-${item}-`,
      ),
    );
    const frame = solved ? SOLVED : '#8a5a2f';
    sign(b, [x, 2.15, -1.42], needs[need], 0.25, { width: 1.95, frame });
    sign(b, [x, 1.5, -1.42], words[String(item)], 0.25, {
      width: 1.6,
      frame,
      ink: '#8a3503',
      board: '#fff1df',
    });
  });
  b.solids.push(
    ...tag(place(morph(solved), [-2.55, 0, 0.95], 0.9, -40), 'morph'),
  );
  return {
    ...square(b.solids, [0, 1.25, -0.2]),
    distance: 5.6,
    sky: '#fbeedc',
    horizon: '#fff7ea',
    lighting: 'studio',
    lamps: [{ at: [0, 2.8, 0.6], color: '#ffe2b0', power: 1.4, reach: 5 }],
  };
}

export function model(props: ModelProps): Model3D {
  switch (props.level.mode) {
    case 'cycle':
      return cycle(props);
    case 'compare':
      return compare(props);
    case 'meal':
      return meal(props);
    default:
      return care(props);
  }
}
