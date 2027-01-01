import {
  mixObservation,
  reaction,
  rustObservation,
  undoObservation,
} from '@studytomy/game-engine/undo-machine';
import type { Lamp, Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { bush, sign as plainSign } from '../set-3d';
import type { ModelProps } from '../../scene-kit';

/*
 * The Undo Machine in 3D: an inventor's kitchen with a huge brass machine.
 * Its window shows the material before and after the lever is pulled, the
 * test bench holds the balloon and rust experiments, and the machine's iron
 * wheel stands out in the rain for the coating test. Tock, a patient
 * clockwork tortoise with a wind-up key, watches every test.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const BRASS = '#c99a45';
const BRASS_DARK = '#7a5716';
const BRASS_LIGHT = '#e6c27a';
const COPPER = '#b8673a';
const CREAM = '#fdfaf2';
const NAVY = '#01304c';
const INK = '#172b3a';
const GLASS = '#e8f5fb';
const STEEL = '#8c99a4';
const RUST = '#b5541c';
const RUST_FLAKE = '#e07b35';
const FLAME = '#f28a1c';
const SMOKE = '#8b949b';

/** A printed board in a frame, with letters given in metres. */
function sign(
  b: Bench,
  at: V3,
  size: readonly [number, number],
  text: string,
  letters: number,
  options: { board?: string; frame?: string; ink?: string } = {},
) {
  plainSign(b, at, size, text, { letters, ...options });
}

/** A flame: an orange cone with a yellow heart that flickers. */
function flame(b: Bench, x: number, y: number, z: number, s = 1) {
  b.cone(x, y + 0.13 * s, z, 0.16 * s, 0.3 * s, 0.16 * s, FLAME, {
    glow: 0.7,
    motion: 'flicker',
    castShadow: false,
  });
  b.cone(x, y + 0.1 * s, z + 0.01, 0.08 * s, 0.17 * s, 0.08 * s, '#ffd45c', {
    glow: 0.8,
    motion: 'flicker',
    castShadow: false,
  });
}

/** Soft puffs that rise from something hot. */
function puffs(
  b: Bench,
  x: number,
  y: number,
  z: number,
  color: string,
  count = 3,
  s = 1,
) {
  for (let i = 0; i < count; i++)
    b.ball(
      x + (i % 2 ? 0.05 : -0.04) * s,
      y + i * 0.13 * s,
      z,
      (0.1 + i * 0.04) * s,
      (0.09 + i * 0.03) * s,
      (0.1 + i * 0.04) * s,
      color,
      { clear: 0.35 + i * 0.12, motion: 'bob', castShadow: false },
    );
}

/** Tock: a clockwork tortoise with a brass shell, spectacles and a wind-up key. Faces +z. */
function tock(): Solid[] {
  const b = bench();
  const skin = '#9cc07a';
  for (const [x, z] of [
    [-0.19, 0.15],
    [0.19, 0.15],
    [-0.19, -0.15],
    [0.19, -0.15],
  ] as const)
    b.disc(x, 0.07, z, 0.13, 0.14, 0.13, skin, { id: `tock-leg${x}${z}` });
  b.disc(0, 0.15, 0, 0.6, 0.06, 0.52, '#a88b4a', { id: 'tock-belly' });
  b.ball(0, 0.25, 0, 0.64, 0.46, 0.58, BRASS, {
    id: 'tock-shell',
    metal: true,
    rough: 0.38,
  });
  b.ring(0, 0.16, 0, 0.66, 0.05, 0.6, BRASS_DARK, {
    id: 'tock-rim',
    metal: true,
  });
  // Hexagonal plates on the shell, like the scutes of a real tortoise.
  b.disc(0, 0.47, 0, 0.22, 0.03, 0.2, '#a67c2e', {
    id: 'tock-plate0',
    sides: 6,
    metal: true,
  });
  [0, 90, 180, 270].forEach((yaw, i) => {
    const a = (yaw * Math.PI) / 180;
    b.disc(
      Math.sin(a) * 0.21,
      0.4,
      Math.cos(a) * 0.19,
      0.18,
      0.03,
      0.16,
      '#a67c2e',
      { id: `tock-plate${i + 1}`, sides: 6, metal: true, turn: [yaw, 38] },
    );
  });
  // The wind-up key turns while Tock ticks.
  b.disc(0, 0.53, -0.08, 0.035, 0.14, 0.035, BRASS_DARK, {
    id: 'tock-key-rod',
    metal: true,
  });
  // A butterfly key: two brass loops either side of the stem.
  for (const side of [-1, 1])
    b.ring(side * 0.1, 0.66, -0.08, 0.15, 0.035, 0.17, BRASS_LIGHT, {
      id: `tock-key${side}`,
      metal: true,
      turn: [0, 90],
    });
  b.ball(0, 0.61, -0.08, 0.07, 0.07, 0.07, BRASS_LIGHT, {
    id: 'tock-key-boss',
    metal: true,
  });
  // Head, eyes and round brass spectacles.
  b.pill(0, 0.25, 0.3, 0.13, 0.2, 0.13, skin, {
    id: 'tock-neck',
    turn: [0, 50],
  });
  b.ball(0, 0.34, 0.4, 0.26, 0.24, 0.26, skin, { id: 'tock-head' });
  for (const side of [-1, 1]) {
    b.ball(side * 0.06, 0.38, 0.5, 0.075, 0.08, 0.05, '#ffffff', {
      id: `tock-eye${side}`,
    });
    b.ball(side * 0.06, 0.38, 0.525, 0.04, 0.045, 0.02, INK, {
      id: `tock-pupil${side}`,
    });
    b.ring(side * 0.06, 0.38, 0.535, 0.11, 0.015, 0.11, BRASS_DARK, {
      id: `tock-glass${side}`,
      metal: true,
      turn: [0, 90],
    });
    b.ball(side * 0.1, 0.32, 0.5, 0.05, 0.03, 0.02, '#f2a0a0', {
      id: `tock-cheek${side}`,
    });
  }
  b.box(0, 0.3, 0.525, 0.07, 0.015, 0.01, INK, { id: 'tock-smile' });
  b.cone(0, 0.14, -0.33, 0.07, 0.12, 0.07, skin, {
    id: 'tock-tail',
    turn: [0, -100],
  });
  // A little gear on the shell's side.
  b.disc(0.31, 0.27, 0.05, 0.12, 0.03, 0.12, BRASS_LIGHT, {
    id: 'tock-gear',
    sides: 8,
    metal: true,
    turn: [0, 0, 90],
  });
  return b.solids;
}

/** The kitchen: tiled floor, a wall with a window, counters, shelves, pans and a clock. */
function kitchen(b: Bench) {
  const back = -2.3;
  // Floor of warm tiles and the back wall with a tiled splashback.
  b.box(0, -0.06, -0.2, 9, 0.12, 5, '#d9c4a0', {
    print: { grid: [18, 10], face: 'top', ink: '#c2a97f' },
    rough: 0.8,
  });
  b.box(0, 1.6, back - 0.05, 9, 3.2, 0.1, '#f2dfbd', { rough: 0.95 });
  b.box(0, 1.15, back + 0.01, 9, 0.6, 0.02, '#f8f3e8', {
    print: { grid: [30, 3], ink: '#d9cbb0' },
  });
  b.box(0, 0.08, back + 0.03, 9, 0.16, 0.06, '#8a5a2f');
  b.box(0, 3.15, back + 0.03, 9, 0.1, 0.1, '#8a5a2f');
  // Counters along the wall, with cupboard doors and knobs.
  for (const [x0, x1] of [
    [-4.4, -1.6],
    [1.6, 4.4],
  ] as const) {
    const x = (x0 + x1) / 2;
    const w = x1 - x0;
    b.box(x, 0.43, back + 0.32, w, 0.86, 0.6, '#5f8f86', {
      print: { grid: [Math.round(w / 0.7), 1], ink: '#4b766e' },
    });
    b.box(x, 0.9, back + 0.33, w + 0.04, 0.06, 0.66, '#e9dcc4', {
      rough: 0.4,
    });
    for (let k = x0 + 0.35; k < x1; k += 0.7)
      b.ball(k + 0.25, 0.62, back + 0.63, 0.04, 0.04, 0.03, BRASS, {
        metal: true,
      });
  }
  // A window onto the garden.
  b.box(-2.9, 2.0, back + 0.01, 1.3, 1.0, 0.02, '#a9dcf5');
  b.ball(-3.1, 1.55, back + 0.02, 1.4, 0.6, 0.02, '#8cc56a', {
    castShadow: false,
  });
  b.ball(-2.4, 1.6, back + 0.025, 0.6, 0.55, 0.02, '#4f9a54', {
    castShadow: false,
  });
  for (const [w, h, x, y] of [
    [1.42, 0.08, -2.9, 2.5],
    [1.42, 0.08, -2.9, 1.5],
    [0.08, 1.08, -3.56, 2.0],
    [0.08, 1.08, -2.24, 2.0],
    [0.05, 1.0, -2.9, 2.0],
  ] as const)
    b.box(x, y, back + 0.05, w, h, 0.06, '#ffffff');
  b.box(-2.9, 1.47, back + 0.1, 1.5, 0.05, 0.16, '#ffffff');
  b.disc(-2.65, 1.56, back + 0.1, 0.14, 0.14, 0.14, '#c0503f', { taper: 0.8 });
  b.ball(-2.65, 1.72, back + 0.1, 0.24, 0.2, 0.2, '#5da85c', {
    motion: 'sway',
  });
  // Shelf with jars on the right.
  b.box(2.9, 2.0, back + 0.15, 2.2, 0.05, 0.3, '#8a5a2f');
  [
    ['#e8c77a', 0.3],
    ['#d9486b', 0.24],
    ['#8cc8ea', 0.34],
    ['#f2efe6', 0.28],
    ['#a3c46b', 0.26],
  ].forEach(([color, h], i) => {
    const x = 2.1 + i * 0.38;
    const tall = Number(h);
    b.disc(x, 2.03 + tall / 2, back + 0.16, 0.2, tall, 0.2, String(color), {
      clear: 0.15,
      rough: 0.3,
    });
    b.disc(x, 2.04 + tall, back + 0.16, 0.18, 0.04, 0.18, '#b78952');
  });
  // Copper pans hanging from a rail.
  b.box(2.9, 2.75, back + 0.1, 2.0, 0.04, 0.04, BRASS_DARK, { metal: true });
  [2.3, 2.85, 3.4].forEach((x, i) => {
    const r = 0.3 + i * 0.05;
    b.disc(x, 2.45 - r / 2, back + 0.1, r, 0.04, r, COPPER, {
      metal: true,
      turn: [0, 90],
    });
    b.box(x, 2.6 - i * 0.02, back + 0.1, 0.04, 0.3, 0.02, '#5b3a1e');
  });
  // The wall clock: Tock's tick-tock.
  b.disc(0, 2.65, back + 0.03, 0.56, 0.06, 0.56, BRASS_DARK, {
    metal: true,
    turn: [0, 90],
  });
  b.disc(0, 2.65, back + 0.07, 0.48, 0.03, 0.48, CREAM, { turn: [0, 90] });
  b.box(0, 2.71, back + 0.09, 0.02, 0.14, 0.01, INK);
  b.box(0.06, 2.65, back + 0.09, 0.13, 0.02, 0.01, INK, {
    turn: [0, 0, 20],
  });
}

interface MachineOptions {
  x: number;
  z: number;
  /** The window width and how many windows sit side by side. */
  window: number;
  count: number;
  pillar: number;
  /** Heights: top of the bottom band, top of the window, top of the top band. */
  low: number;
  high: number;
  top: number;
  /** Whether its gears are turning, and the colour of its status bulb. */
  running: boolean;
  bulb?: string;
  smoke?: boolean;
}

/**
 * The brass Undo Machine: a body with glass-fronted chambers, a domed top,
 * a funnel, turning gears, copper pipes and a status bulb. Returns the
 * centre of each chamber's floor.
 */
function machine(b: Bench, o: MachineOptions): V3[] {
  const depth = 1.0;
  const width = o.count * o.window + (o.count + 1) * o.pillar;
  const front = o.z + depth / 2;
  const left = o.x - width / 2;
  // Feet and plinth.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.ball(
        o.x + sx * (width / 2 - 0.12),
        0.06,
        o.z + sz * 0.36,
        0.16,
        0.12,
        0.16,
        BRASS_DARK,
        { metal: true },
      );
  b.box(o.x, 0.15, o.z, width + 0.12, 0.1, depth + 0.1, BRASS_DARK, {
    metal: true,
  });
  // Bottom band, top band, pillars and the cream back of each chamber.
  b.box(o.x, (0.2 + o.low) / 2, o.z, width, o.low - 0.2, depth, BRASS, {
    metal: true,
    rough: 0.36,
  });
  b.box(o.x, (o.high + o.top) / 2, o.z, width, o.top - o.high, depth, BRASS, {
    metal: true,
    rough: 0.36,
  });
  const centres: V3[] = [];
  for (let i = 0; i <= o.count; i++) {
    const px = left + o.pillar / 2 + i * (o.window + o.pillar);
    b.box(
      px,
      (o.low + o.high) / 2,
      o.z,
      o.pillar,
      o.high - o.low,
      depth,
      BRASS,
      {
        metal: true,
        rough: 0.36,
      },
    );
  }
  for (let i = 0; i < o.count; i++) {
    const cx = left + o.pillar + o.window / 2 + i * (o.window + o.pillar);
    const cy = (o.low + o.high) / 2;
    const h = o.high - o.low;
    centres.push([cx, o.low, o.z + 0.08]);
    b.box(cx, cy, o.z - depth / 2 + 0.06, o.window, h, 0.04, CREAM, {
      rough: 0.9,
    });
    b.box(
      cx,
      o.low + 0.01,
      o.z + 0.05,
      o.window,
      0.02,
      depth - 0.12,
      '#efe4cf',
    );
    b.box(
      cx,
      o.high - 0.03,
      o.z + 0.05,
      o.window * 0.8,
      0.03,
      0.06,
      '#fff3d0',
      {
        glow: 0.5,
        castShadow: false,
      },
    );
    // The glass front and its riveted frame.
    b.box(cx, cy, front + 0.005, o.window, h, 0.02, GLASS, {
      clear: 0.9,
      rough: 0.04,
      castShadow: false,
    });
    for (const [w, hh, dx, dy] of [
      [o.window + 0.12, 0.07, 0, h / 2],
      [o.window + 0.12, 0.07, 0, -h / 2],
      [0.07, h + 0.12, -o.window / 2, 0],
      [0.07, h + 0.12, o.window / 2, 0],
    ] as const)
      b.box(cx + dx, cy + dy, front + 0.03, w, hh, 0.05, BRASS_DARK, {
        metal: true,
      });
    for (const dx of [-1, 1])
      for (const dy of [-1, 1])
        b.ball(
          cx + (dx * o.window) / 2,
          cy + (dy * h) / 2,
          front + 0.06,
          0.06,
          0.06,
          0.04,
          BRASS_LIGHT,
          { metal: true },
        );
  }
  // Domed top, funnel and gears.
  b.disc(o.x, o.top, o.z, 0.7, width - 0.3, 0.7, BRASS_LIGHT, {
    metal: true,
    rough: 0.3,
    turn: [0, 0, 90],
  });
  const funnel = left + 0.35;
  b.disc(funnel, o.top + 0.45, o.z - 0.1, 0.22, 0.5, 0.22, BRASS_DARK, {
    metal: true,
    taper: 0.7,
  });
  b.disc(funnel, o.top + 0.72, o.z - 0.1, 0.32, 0.08, 0.32, BRASS, {
    metal: true,
    taper: 1.3,
  });
  if (o.smoke) puffs(b, funnel, o.top + 0.9, o.z - 0.1, '#5c6166', 3, 1.3);
  const gearX = o.x + width / 2 - 0.55;
  for (const [dx, s] of [
    [0, 0.5],
    [0.34, 0.32],
  ] as const) {
    for (const yaw of [0, 22.5])
      b.disc(gearX + dx, o.top + 0.38, o.z + 0.05, s, 0.07, s, BRASS_LIGHT, {
        id: `gear${dx}-${yaw}`,
        metal: true,
        sides: 8,
        turn: [yaw, 0],
        motion: o.running ? 'spin' : undefined,
      });
    b.disc(gearX + dx, o.top + 0.3, o.z + 0.05, 0.06, 0.1, 0.06, BRASS_DARK, {
      metal: true,
    });
  }
  // Status bulb in a little cage.
  const bulbX = o.x;
  b.disc(bulbX, o.top + 0.38, o.z + 0.1, 0.16, 0.08, 0.16, BRASS_DARK, {
    metal: true,
  });
  b.ball(bulbX, o.top + 0.52, o.z + 0.1, 0.2, 0.22, 0.2, o.bulb ?? '#e7e1d2', {
    id: 'bulb',
    glow: o.bulb ? 0.75 : 0,
    rough: 0.2,
  });
  b.ring(bulbX, o.top + 0.52, o.z + 0.1, 0.24, 0.02, 0.24, BRASS_DARK, {
    metal: true,
  });
  // Copper pipes down the left side.
  b.disc(
    left - 0.07,
    (0.3 + o.top) / 2,
    o.z + 0.2,
    0.08,
    o.top - 0.3,
    0.08,
    COPPER,
    {
      metal: true,
    },
  );
  b.disc(
    left - 0.07,
    (0.3 + o.top) / 2,
    o.z - 0.2,
    0.08,
    o.top - 0.3,
    0.08,
    COPPER,
    {
      metal: true,
    },
  );
  b.disc(left - 0.07, o.top, o.z, 0.08, 0.48, 0.08, COPPER, {
    metal: true,
    turn: [0, 90],
  });
  return centres;
}

/** The lever on the machine's right side: upright, or pulled forward once tested. */
function lever(b: Bench, x: number, y: number, z: number, pulled: boolean) {
  const length = 0.95;
  const tilt = pulled ? 40 : 0;
  const a = (tilt * Math.PI) / 180;
  b.disc(x, y, z, 0.2, 0.12, 0.2, BRASS_DARK, {
    metal: true,
    turn: [0, 0, 90],
  });
  b.disc(
    x + 0.05,
    y + (Math.cos(a) * length) / 2,
    z + (Math.sin(a) * length) / 2,
    0.07,
    length,
    0.07,
    '#33475a',
    { id: 'lever-arm', metal: true, turn: [0, tilt], glide: false },
  );
  b.ball(
    x + 0.05,
    y + Math.cos(a) * length,
    z + Math.sin(a) * length,
    0.17,
    0.17,
    0.17,
    '#c0392b',
    { id: 'lever-knob', rough: 0.3, glide: false },
  );
}

const KITCHEN: Pick<Model3D, 'sky' | 'horizon' | 'lighting'> = {
  sky: '#f3e3c6',
  horizon: '#fff6e8',
  lighting: 'studio',
};
const PENDANT: Lamp = {
  at: [0.4, 3.0, 0.6],
  color: '#ffe2b0',
  power: 1.2,
  reach: 7,
};

/* ------------------------------------------------------------------------ */
/* Undo: the material in the machine's window.                              */
/* ------------------------------------------------------------------------ */

const ACTION_WORDS: Record<string, string> = {
  cool: 'Cool',
  warm: 'Warm',
  evaporate: 'Evaporate',
  none: 'Stop',
};
const CHANGE_NAMES: Record<string, string> = {
  ice: 'Melted ice',
  salt: 'Salt in water',
  butter: 'Hard butter',
  toast: 'Burnt toast',
  chocolate: 'Melted chocolate',
};

/** Each material before the change is undone, and after. Sits on [x, y, z]. */
function material(b: Bench, [x, y, z]: V3, change: string, undone: boolean) {
  // A dark steel tray, so white salt and clear ice stand out against it.
  b.disc(x, y + 0.03, z, 1.1, 0.06, 0.72, '#5d7687', {
    metal: true,
    rough: 0.35,
  });
  const top = y + 0.06;
  switch (change) {
    case 'ice':
      if (undone)
        // The same water, frozen: ice takes about 9% more room than the
        // puddle's water, so the cube's volume is a little larger.
        b.box(x, top + 0.145, z, 0.29, 0.29, 0.29, '#cfeef9', {
          id: 'ice',
          clear: 0.3,
          rough: 0.08,
          turn: [20, 0],
        });
      else
        b.ball(x, top + 0.02, z, 1.0, 0.07, 0.62, '#6bb7e0', {
          id: 'puddle',
          clear: 0.25,
          rough: 0.06,
        });
      return;
    case 'salt':
      // A glass jug: the salt is hidden in the water until the water evaporates.
      b.disc(x, top + 0.26, z, 0.42, 0.52, 0.42, GLASS, {
        clear: 0.78,
        rough: 0.05,
      });
      b.disc(x + 0.24, top + 0.44, z, 0.1, 0.06, 0.1, GLASS, {
        clear: 0.7,
        turn: [0, 0, -50],
      });
      b.ring(x - 0.26, top + 0.3, z, 0.2, 0.04, 0.24, GLASS, {
        clear: 0.6,
        turn: [0, 90],
      });
      if (undone) {
        b.cone(x, top + 0.06, z, 0.34, 0.1, 0.34, '#ffffff', {
          id: 'salt',
          rough: 0.95,
        });
        for (const [dx, dz] of [
          [-0.1, 0.06],
          [0.08, -0.06],
          [0.12, 0.08],
        ] as const)
          b.box(x + dx, top + 0.03, z + dz, 0.035, 0.035, 0.035, '#ffffff', {
            turn: [30, 20],
          });
      } else
        b.disc(x, top + 0.19, z, 0.39, 0.36, 0.39, '#8cc8ea', {
          id: 'brine',
          clear: 0.3,
          rough: 0.06,
        });
      return;
    case 'butter':
      if (undone)
        b.ball(x, top + 0.06, z, 0.56, 0.14, 0.4, '#ffe48a', {
          id: 'butter-soft',
          rough: 0.35,
        });
      else
        b.box(x, top + 0.11, z, 0.5, 0.22, 0.3, '#ffd75c', {
          id: 'butter-hard',
          rough: 0.55,
        });
      b.box(x + 0.3, top + 0.02, z + 0.2, 0.4, 0.015, 0.05, '#c9ced3', {
        metal: true,
        turn: [-25, 0],
      });
      return;
    case 'chocolate':
      if (undone)
        b.box(x, top + 0.04, z, 0.46, 0.08, 0.26, '#5a3020', {
          id: 'choc-bar',
          print: { grid: [4, 2], face: 'top', ink: '#3b1f0e' },
        });
      else
        b.ball(x, top + 0.02, z, 0.6, 0.05, 0.4, '#6b3d22', {
          id: 'choc-puddle',
          rough: 0.2,
        });
      return;
    default:
      // Burnt toast: black right through, with smoke still rising.
      b.box(x, top + 0.21, z, 0.42, 0.4, 0.08, '#3a2a20', {
        id: 'toast',
        rough: 0.95,
        turn: [-10, 0],
      });
      b.disc(x, top + 0.41, z, 0.42, 0.08, 0.16, '#3a2a20', {
        rough: 0.95,
        turn: [-10, 0, 90],
      });
      b.box(x + 0.007, top + 0.22, z + 0.045, 0.32, 0.3, 0.01, '#5a4232', {
        rough: 0.95,
        turn: [-10, 0],
      });
      puffs(b, x - 0.14, top + 0.42, z + 0.1, SMOKE, 2, 0.75);
      puffs(b, x + 0.15, top + 0.38, z + 0.1, SMOKE, 2, 0.65);
  }
}

function undoScene({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const change = String(level.goal.change);
  const observation = undoObservation(level, setup);
  const undone = tested && observation.undone;
  const action = String(setup.action);
  const jammed = tested && observation.label === 'Jammed!';
  const ran = tested && action !== 'none';
  kitchen(b);
  const [chamber] = machine(b, {
    x: 0,
    z: -0.8,
    window: 1.4,
    count: 1,
    pillar: 0.5,
    low: 0.62,
    high: 1.42,
    top: 1.78,
    running: ran && !jammed,
    bulb: !tested
      ? undefined
      : undone
        ? '#4cc36a'
        : jammed
          ? '#e0443a'
          : '#f2b13a',
    smoke: jammed,
  });
  material(b, chamber, change, undone);
  // What the machine is doing once the lever is pulled: frost or heat.
  if (ran && !jammed) {
    const [cx, cy, cz] = chamber;
    if (action === 'cool')
      for (const dx of [-0.62, 0.62])
        b.box(cx + dx, cy + 0.4, cz - 0.1, 0.05, 0.7, 0.5, '#bfe8ff', {
          glow: 0.6,
          castShadow: false,
        });
    else
      b.ring(cx, cy + 0.02, cz, 1.0, 0.04, 0.7, '#ff7a2a', {
        glow: 0.7,
        castShadow: false,
      });
    if (undone && action === 'evaporate')
      puffs(b, cx, cy + 0.55, cz, '#ffffff', 3);
  }
  // Dial on the left pillar, pointing at the chosen setting.
  const dialAngle =
    { cool: 50, warm: 15, evaporate: -20, none: -55 }[action] ?? 0;
  b.disc(-0.95, 1.05, -0.28, 0.36, 0.05, 0.36, BRASS_DARK, {
    metal: true,
    turn: [0, 90],
  });
  b.disc(-0.95, 1.05, -0.25, 0.3, 0.02, 0.3, CREAM, { turn: [0, 90] });
  b.box(-0.95, 1.1, -0.235, 0.02, 0.12, 0.01, '#c0392b', {
    id: 'needle',
    turn: [0, 0, dialAngle],
  });
  lever(b, 1.37, 0.85, -0.6, tested);
  // Plaques: the change, the setting and the learner's answer.
  sign(b, [0, 1.6, -0.27], [1.7, 0.27], CHANGE_NAMES[change] ?? change, 0.19, {
    board: '#f6e7c1',
    frame: BRASS_DARK,
  });
  sign(b, [0, 2.75, -0.75], [1.9, 0.36], `Set: ${ACTION_WORDS[action]}`, 0.24, {
    frame: BRASS_DARK,
    ink: '#8a3503',
  });
  sign(
    b,
    [0, 0.42, -0.27],
    [1.85, 0.29],
    setup.made === 'new' ? 'Something new' : 'Nothing new',
    0.19,
    { board: NAVY, frame: BRASS_DARK, ink: '#ffffff' },
  );
  if (tested)
    sign(b, [1.75, 2.15, -0.5], [1.35, 0.38], observation.label, 0.25, {
      frame: BRASS_DARK,
      ink: undone ? '#1e7a3a' : jammed ? '#b42318' : INK,
    });
  b.solids.push(...place(tock(), [-1.6, 0, 0.3], 1.4, 25));
  return {
    solids: b.solids,
    focus: [0.1, 1.3, -0.5],
    distance: 4.9,
    ...KITCHEN,
    lamps: [
      PENDANT,
      {
        at: [chamber[0], 1.3, chamber[2]],
        color: '#fff1d6',
        power: 0.8,
        reach: 1.6,
      },
    ],
  };
}

/* ------------------------------------------------------------------------ */
/* The test bench: mixing and rusting.                                      */
/* ------------------------------------------------------------------------ */

const TABLE = 0.86;
function table(b: Bench) {
  b.box(0, TABLE - 0.04, -0.3, 2.8, 0.08, 1.3, '#b98a55', {
    print: { grid: [6, 1], face: 'top', ink: '#a3764a' },
  });
  for (const x of [-1.3, 1.3])
    for (const z of [-0.85, 0.25])
      b.disc(x, (TABLE - 0.08) / 2, z, 0.09, TABLE - 0.08, 0.09, '#7a4f2c', {
        taper: 0.75,
      });
}

/** A label hung on the table's front edge, so it never hides the glassware. */
function apronLabel(b: Bench, x: number, text: string, lines = 1) {
  const h = lines === 1 ? 0.3 : 0.52;
  sign(b, [x, TABLE - 0.08 - h / 2, 0.41], [1.2, h], text, 0.19);
}

const LIQUID_COLOURS: Record<string, string> = {
  water: '#8cc8ea',
  vinegar: '#ecd9a4',
  oil: '#e8bd3a',
};
const LIQUID_NAMES: Record<string, string> = {
  water: 'Water',
  vinegar: 'Vinegar',
  oil: 'Cooking oil',
};
const POWDER_NAMES: Record<string, string> = {
  salt: 'Salt',
  sugar: 'Sugar',
  bicarb: 'Bicarbonate of soda',
  sand: 'Sand',
};

function mixScene({ setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const result = reaction(setup);
  const gas = tested && result === 'gas';
  const dissolved = tested && result === 'dissolves';
  const liquid = String(setup.liquid);
  const powder = String(setup.powder);
  kitchen(b);
  table(b);
  const [fx, fz] = [0, -0.3];
  const y = TABLE;
  // A conical flask: wide glass body, narrow neck.
  b.disc(fx, y + 0.24, fz, 0.62, 0.48, 0.62, GLASS, {
    clear: 0.8,
    rough: 0.04,
    taper: 0.34,
  });
  b.disc(fx, y + 0.6, fz, 0.2, 0.26, 0.2, GLASS, { clear: 0.8, rough: 0.04 });
  b.ring(fx, y + 0.73, fz, 0.24, 0.035, 0.24, GLASS, { clear: 0.6 });
  b.disc(fx, y + 0.12, fz, 0.58, 0.22, 0.58, LIQUID_COLOURS[liquid], {
    id: 'liquid',
    clear: 0.3,
    rough: 0.08,
    taper: 0.72,
  });
  // The powder stays in sight unless it dissolved or reacted.
  if (!dissolved && !gas)
    b.cone(
      fx,
      y + 0.04,
      fz,
      0.34,
      0.07,
      0.34,
      powder === 'sand' ? '#d9a441' : '#ffffff',
      {
        id: 'powder',
        rough: 0.95,
      },
    );
  if (gas) {
    b.disc(fx, y + 0.25, fz, 0.42, 0.05, 0.42, '#fbfaf5', {
      clear: 0.15,
      rough: 0.9,
    });
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4;
      const r = 0.06 + (i % 4) * 0.05;
      b.ball(
        fx + Math.cos(a) * r,
        y + 0.05 + (i % 5) * 0.04,
        fz + Math.sin(a) * r,
        0.035 + (i % 3) * 0.01,
        0.035 + (i % 3) * 0.01,
        0.035 + (i % 3) * 0.01,
        '#ffffff',
        { clear: 0.3, motion: 'bob', castShadow: false },
      );
    }
    for (let i = 0; i < 3; i++)
      b.ball(
        fx + (i - 1) * 0.04,
        y + 0.42 + i * 0.07,
        fz,
        0.04,
        0.04,
        0.04,
        '#ffffff',
        {
          clear: 0.35,
          motion: 'bob',
          castShadow: false,
        },
      );
  }
  // The balloon on the neck: blown up only by a new gas.
  b.disc(fx, y + 0.77, fz, 0.23, 0.07, 0.23, '#b8325a', { id: 'balloon-neck' });
  if (gas)
    b.ball(fx, y + 1.08, fz, 0.6, 0.62, 0.6, '#d9486b', {
      id: 'balloon',
      rough: 0.25,
    });
  else
    b.pill(fx + 0.1, y + 0.86, fz, 0.12, 0.26, 0.12, '#d9486b', {
      id: 'balloon',
      rough: 0.35,
      turn: [0, 0, -60],
    });
  // The chosen liquid's jug and the chosen powder's tub, each labelled.
  b.disc(-0.9, y + 0.2, -0.45, 0.3, 0.4, 0.3, GLASS, {
    clear: 0.75,
    rough: 0.05,
  });
  b.disc(-0.9, y + 0.14, -0.45, 0.27, 0.26, 0.27, LIQUID_COLOURS[liquid], {
    id: 'jug-liquid',
    clear: 0.3,
  });
  b.disc(0.9, y + 0.13, -0.45, 0.32, 0.26, 0.32, '#f4efe4', { rough: 0.6 });
  b.cone(
    0.9,
    y + 0.29,
    -0.45,
    0.26,
    0.08,
    0.26,
    powder === 'sand' ? '#d9a441' : '#ffffff',
    {
      id: 'tub-powder',
      rough: 0.95,
    },
  );
  b.box(0.98, y + 0.32, -0.42, 0.06, 0.02, 0.24, '#c9ced3', {
    metal: true,
    turn: [20, 0, 20],
  });
  apronLabel(b, -0.9, LIQUID_NAMES[liquid]);
  apronLabel(
    b,
    0.9,
    powder === 'bicarb' ? 'Bicarbonate\nof soda' : POWDER_NAMES[powder],
    powder === 'bicarb' ? 2 : 1,
  );
  sign(
    b,
    [-1.35, 2.2, -1.2],
    [1.9, 0.36],
    tested ? mixObservation(setup).label : 'Ready to mix',
    0.24,
    { frame: BRASS_DARK, ink: gas ? '#1e7a3a' : INK },
  );
  b.solids.push(...place(tock(), [1.95, 0, -0.55], 1.4, -20));
  return {
    solids: b.solids,
    focus: [0.2, 1.15, -0.35],
    distance: 4.7,
    ...KITCHEN,
    lamps: [PENDANT],
  };
}

const METAL_NAMES: Record<string, string> = {
  iron: 'Iron nail',
  copper: 'Copper coin',
  plastic: 'Plastic peg',
};

function rustScene({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const observation = rustObservation(level, setup);
  const rusty = tested && observation.rusty;
  const wet = setup.water === 'wet';
  const sealed = setup.air === 'sealed';
  const metal = String(setup.metal);
  kitchen(b);
  table(b);
  const [jx, jz] = [0, -0.3];
  const y = TABLE;
  // A tall glass jar, water in the bottom when wet, a lid when the air is sealed out.
  b.disc(jx, y + 0.36, jz, 0.62, 0.72, 0.62, GLASS, {
    clear: 0.82,
    rough: 0.04,
  });
  b.disc(jx, y + 0.01, jz, 0.64, 0.02, 0.64, '#cfe7e4', { clear: 0.4 });
  if (wet)
    b.disc(jx, y + 0.17, jz, 0.58, 0.32, 0.58, '#a9d6ee', {
      id: 'water',
      clear: 0.35,
      rough: 0.06,
    });
  if (sealed)
    b.disc(jx, y + 0.76, jz, 0.68, 0.08, 0.68, '#7b5b36', {
      id: 'lid',
      rough: 0.6,
    });
  else
    [-0.22, 0, 0.22].forEach((dx, i) => {
      b.disc(jx + dx, y + 1.08, jz, 0.04, 0.24, 0.04, '#6d8ba0', {
        id: `air${i}`,
        castShadow: false,
      });
      b.cone(jx + dx, y + 0.92, jz, 0.11, 0.12, 0.11, '#6d8ba0', {
        id: `air-tip${i}`,
        turn: [0, 180],
        castShadow: false,
      });
    });
  // The object, leaning in the jar.
  const oy = y + 0.36;
  if (metal === 'iron') {
    b.disc(jx, oy, jz, 0.07, 0.56, 0.07, rusty ? RUST : STEEL, {
      id: 'nail',
      metal: !rusty,
      rough: rusty ? 0.95 : 0.3,
      turn: [0, 0, -20],
    });
    b.disc(jx + 0.1, oy + 0.27, jz, 0.19, 0.04, 0.19, rusty ? RUST : STEEL, {
      id: 'nail-head',
      metal: !rusty,
      rough: rusty ? 0.95 : 0.3,
      turn: [0, 0, -20],
    });
    b.cone(jx - 0.1, oy - 0.31, jz, 0.07, 0.1, 0.07, rusty ? RUST : STEEL, {
      id: 'nail-tip',
      metal: !rusty,
      turn: [0, 180, 20],
    });
    if (rusty)
      for (let i = 0; i < 7; i++) {
        const t = -0.22 + i * 0.075;
        b.ball(
          jx - t * Math.sin((20 * Math.PI) / 180) + (i % 2 ? 0.02 : -0.02),
          oy + t * Math.cos((20 * Math.PI) / 180),
          jz + 0.02,
          0.055,
          0.04,
          0.05,
          RUST_FLAKE,
          { rough: 1 },
        );
      }
  } else if (metal === 'copper')
    b.disc(jx, y + 0.18, jz, 0.3, 0.03, 0.3, '#c8743a', {
      id: 'coin',
      metal: true,
      rough: 0.3,
      turn: [0, 80],
    });
  else {
    for (const dx of [-0.035, 0.035])
      b.box(jx + dx, oy - 0.05, jz, 0.05, 0.5, 0.06, '#e2574c', {
        rough: 0.4,
        turn: [0, 0, -12],
      });
    b.ball(jx + 0.02, oy + 0.02, jz, 0.14, 0.06, 0.08, '#c9ced3', {
      metal: true,
    });
  }
  apronLabel(b, -0.9, METAL_NAMES[metal]);
  apronLabel(
    b,
    0.9,
    `${wet ? 'Water' : 'No water'}\n${sealed ? 'No air' : 'Air'}`,
    2,
  );
  sign(
    b,
    [-1.35, 2.2, -1.2],
    [1.9, 0.36],
    tested ? observation.label : 'Will it rust?',
    0.24,
    { frame: BRASS_DARK, ink: rusty ? RUST : INK },
  );
  // Tock's own orange, flaky gear on the bench: the rust that started it all.
  b.disc(-0.95, y + 0.03, -0.65, 0.3, 0.05, 0.3, RUST, {
    sides: 8,
    rough: 0.95,
  });
  b.disc(-0.95, y + 0.03, -0.65, 0.3, 0.05, 0.3, '#a9491a', {
    sides: 8,
    rough: 0.95,
    turn: [22.5, 0],
  });
  b.solids.push(...place(tock(), [1.95, 0, -0.55], 1.4, -20));
  return {
    solids: b.solids,
    focus: [0.2, 1.15, -0.35],
    distance: 4.7,
    ...KITCHEN,
    lamps: [PENDANT],
  };
}

/* ------------------------------------------------------------------------ */
/* Save the machine: the iron wheel out in the rain.                        */
/* ------------------------------------------------------------------------ */

function protectScene({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const tested = outcome !== 'none';
  const observation = rustObservation(level, setup);
  const rusty = tested && observation.rusty;
  const coat = String(setup.coat);
  const painted = coat === 'paint';
  const iron = painted ? '#2d7fb8' : rusty ? RUST : '#7b8894';
  // A wet garden behind the inventor's house.
  b.box(0, -0.08, 0, 9, 0.16, 6, '#6f8f4e', { rough: 0.95 });
  b.box(0, 0.005, 0.3, 3.4, 0.02, 2.2, '#7a6b50', { rough: 0.9 });
  for (const [x, z, s] of [
    [-1.3, 0.9, 0.5],
    [1.2, 1.1, 0.4],
    [0.5, -0.6, 0.35],
  ] as const) {
    b.ball(x, 0.02, z, s * 1.6, 0.02, s, '#8fb2c8', {
      clear: 0.3,
      rough: 0.05,
    });
    b.ring(x, 0.04, z, s * 0.9, 0.012, s * 0.55, '#d8eef8', {
      motion: 'pulse',
      castShadow: false,
    });
  }
  // The house wall with a window and the kitchen door.
  b.box(0, 1.6, -2.6, 9, 3.2, 0.2, '#e8d2ad', { rough: 0.95 });
  b.box(0, 3.3, -2.45, 9.2, 0.2, 0.5, '#8a4b38');
  b.box(-2.4, 1.0, -2.48, 1.0, 2.0, 0.06, '#5f8f86');
  b.ball(-2.1, 1.0, -2.43, 0.07, 0.07, 0.05, BRASS, { metal: true });
  b.box(2.5, 1.8, -2.48, 1.3, 0.95, 0.04, '#ffe9b8', { glow: 0.35 });
  b.box(2.5, 1.8, -2.45, 1.38, 0.06, 0.06, '#ffffff');
  b.box(2.5, 1.8, -2.45, 0.06, 1.0, 0.06, '#ffffff');
  bush(b, -3.6, -1.9, 1.3);
  bush(b, 3.8, -1.8, 1.1, '#4f9a54');
  bush(b, -3.9, 0.8, 0.9);
  // Rain clouds and falling rain.
  for (const [x, y, s] of [
    [-2.6, 3.9, 1.6],
    [-0.4, 4.1, 2.0],
    [1.9, 3.95, 1.7],
  ] as const)
    b.ball(x, y, -1.4, s * 1.4, s * 0.55, s * 0.7, '#8e9ba6', {
      castShadow: false,
    });
  // Rain falls behind the signs and the wheel, so it never crosses a word.
  for (let i = 0; i < 28; i++) {
    const x = -3.4 + ((i * 2.37) % 6.8);
    const z = -2.3 + ((i * 1.31) % 1.4);
    const yy = 0.6 + ((i * 0.83) % 2.8);
    b.box(x, yy, z, 0.025, 0.26, 0.025, '#4aa3d6', {
      clear: 0.3,
      turn: [0, 0, 12],
      castShadow: false,
    });
  }
  // The brass machine's back, and its iron wheel on an axle stand.
  b.box(0, 0.9, -1.4, 2.4, 1.6, 0.9, BRASS, { metal: true, rough: 0.36 });
  b.disc(0, 1.7, -1.4, 0.7, 2.1, 0.7, BRASS_LIGHT, {
    metal: true,
    rough: 0.3,
    turn: [0, 0, 90],
  });
  b.disc(-0.85, 2.25, -1.5, 0.22, 0.5, 0.22, BRASS_DARK, {
    metal: true,
    taper: 0.7,
  });
  for (const dx of [-1, 1])
    b.box(dx * 0.32, 0.75, -0.35, 0.14, 1.5, 0.18, BRASS_DARK, { metal: true });
  b.disc(0, 1.3, -0.35, 0.1, 0.8, 0.1, BRASS_DARK, {
    metal: true,
    turn: [0, 0, 90],
  });
  const cy = 1.3;
  const cz = -0.2;
  b.ring(0, cy, cz, 1.7, 0.16, 1.7, iron, {
    id: 'wheel-rim',
    metal: !rusty,
    rough: rusty ? 0.95 : painted ? 0.35 : 0.4,
    turn: [0, 90],
  });
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 * Math.PI) / 180;
    b.box(
      Math.sin(a) * 0.4,
      cy + Math.cos(a) * 0.4,
      cz,
      0.07,
      0.72,
      0.07,
      iron,
      {
        id: `wheel-spoke${i}`,
        metal: !rusty,
        rough: rusty ? 0.95 : 0.4,
        turn: [0, 0, -i * 45],
      },
    );
  }
  b.disc(0, cy, cz, 0.3, 0.16, 0.3, '#33475a', { metal: true, turn: [0, 90] });
  if (rusty)
    for (let i = 0; i < 12; i++) {
      const a = i * 0.52;
      b.ball(
        Math.cos(a) * 0.78,
        cy + Math.sin(a) * 0.78,
        cz + 0.07,
        0.09,
        0.09,
        0.06,
        RUST_FLAKE,
        {
          rough: 1,
        },
      );
    }
  else if (painted)
    // Raindrops bead on the paint and cannot reach the iron.
    for (let i = 0; i < 6; i++) {
      const a = 0.3 + i * 1.05;
      b.ball(
        Math.cos(a) * 0.79,
        cy + Math.sin(a) * 0.79,
        cz + 0.09,
        0.05,
        0.06,
        0.04,
        '#d8eef8',
        {
          clear: 0.3,
          rough: 0.05,
        },
      );
    }
  else if (coat === 'salt-water')
    for (let i = 0; i < 8; i++) {
      const a = 0.2 + i * 0.8;
      b.ball(
        Math.cos(a) * 0.79,
        cy + Math.sin(a) * 0.79,
        cz + 0.08,
        0.07,
        0.04,
        0.03,
        '#f4f1ea',
        {
          rough: 0.95,
        },
      );
    }
  // A paint tin or a salty jug at the wheel's foot, for the chosen coating.
  if (painted) {
    b.disc(0.9, 0.14, 0.45, 0.32, 0.28, 0.32, '#c9ced3', { metal: true });
    b.disc(0.9, 0.29, 0.45, 0.3, 0.02, 0.3, '#2d7fb8');
    b.box(1.15, 0.3, 0.55, 0.06, 0.02, 0.4, '#8a5a2f', { turn: [30, 0, 30] });
  } else if (coat === 'salt-water') {
    b.disc(0.9, 0.17, 0.45, 0.3, 0.34, 0.3, GLASS, { clear: 0.7 });
    b.disc(0.9, 0.12, 0.45, 0.27, 0.22, 0.27, '#a9d6ee', { clear: 0.3 });
  }
  sign(
    b,
    [-1.85, 1.82, 0.3],
    [1.8, 0.32],
    painted ? 'Painted' : coat === 'none' ? 'No coating' : 'Salty water',
    0.2,
    { board: NAVY, ink: '#ffffff', frame: BRASS_DARK },
  );
  sign(
    b,
    [-1.85, 1.24, 0.3],
    [1.8, 0.56],
    setup.why === 'barrier'
      ? 'Keeps water\nand air away'
      : 'Keeps the\niron cold',
    0.2,
  );
  sign(
    b,
    [-1.85, 0.56, 0.3],
    [1.8, 0.56],
    `Old rust back\nto iron? ${setup.back === 'yes' ? 'Yes' : 'No'}`,
    0.2,
  );
  b.disc(-1.85, 0.07, 0.3, 0.08, 0.14, 0.08, '#8a5a2f');
  sign(
    b,
    [1.55, 2.45, -0.4],
    [1.6, 0.38],
    tested ? observation.label : 'Test the coating',
    0.22,
    { frame: BRASS_DARK, ink: rusty ? RUST : tested ? '#1e7a3a' : INK },
  );
  // Tock in a little yellow rain hat.
  const hat = bench();
  hat.ball(0, 0.5, 0.38, 0.24, 0.13, 0.24, '#f2c200', {
    id: 'tock-hat',
    rough: 0.3,
  });
  hat.disc(0, 0.475, 0.36, 0.34, 0.02, 0.34, '#f2c200', { id: 'tock-brim' });
  b.solids.push(
    ...place([...tock(), ...hat.solids], [1.55, 0, -0.35], 1.3, -10),
  );
  return {
    solids: b.solids,
    focus: [-0.1, 1.25, -0.2],
    distance: 5.3,
    sky: '#9fb4c4',
    horizon: '#d6e0e6',
    lighting: 'day',
    sun: [2, 5, 4],
    shadowSpan: 4,
  };
}

/* ------------------------------------------------------------------------ */
/* Two changes side by side, in two windows of the machine.                 */
/* ------------------------------------------------------------------------ */

function pairPicture(b: Bench, [x, y, z]: V3, scene: string, side: 'a' | 'b') {
  if (scene === 'candle') {
    b.disc(x, y + 0.02, z, 0.5, 0.04, 0.5, BRASS_LIGHT, { metal: true });
    b.disc(x, y + 0.26, z, 0.22, 0.44, 0.22, '#f7efd7', { rough: 0.5 });
    if (side === 'a') {
      // Wax melts: runny drips and a pool that will set hard again. Molten
      // wax looks a little darker and glossier than the solid candle.
      for (const [dx, dz, h] of [
        [-0.1, 0.05, 0.22],
        [0.09, 0.06, 0.16],
        [0.02, 0.11, 0.28],
      ] as const)
        b.pill(x + dx, y + 0.48 - h / 2, z + dz, 0.07, h, 0.06, '#f1d88f', {
          rough: 0.15,
        });
      b.ball(x + 0.05, y + 0.05, z + 0.08, 0.46, 0.05, 0.36, '#f1d88f', {
        rough: 0.15,
      });
      b.ball(x, y + 0.48, z, 0.24, 0.06, 0.24, '#f1d88f', { rough: 0.15 });
    } else {
      // Wax burns: a flame, with smoke and soot above.
      b.disc(x, y + 0.53, z, 0.015, 0.08, 0.015, INK);
      flame(b, x, y + 0.53, z, 1.1);
      puffs(b, x - 0.03, y + 0.76, z, '#6b747b', 2, 0.8);
    }
    return;
  }
  if (scene === 'cake') {
    b.disc(x, y + 0.02, z, 0.8, 0.04, 0.55, '#f4f1ea', { rough: 0.3 });
    if (side === 'a') {
      // Melted chocolate in a bowl, glossy and runny.
      b.disc(x, y + 0.12, z, 0.54, 0.2, 0.54, '#e9e2d4', { taper: 1.35 });
      b.disc(x, y + 0.2, z, 0.56, 0.03, 0.56, '#6b3d22', { rough: 0.15 });
      b.box(x + 0.32, y + 0.06, z + 0.12, 0.16, 0.04, 0.1, '#5a3020', {
        turn: [25, 0],
      });
    } else {
      // A baked sponge: new gas bubbles set into a firm crumb.
      b.disc(x, y + 0.2, z, 0.66, 0.34, 0.66, '#e0ac5c', { rough: 0.8 });
      b.disc(x, y + 0.375, z, 0.62, 0.02, 0.62, '#b9772e', { rough: 0.85 });
      for (let i = 0; i < 9; i++) {
        const a = -1.2 + i * 0.3;
        b.ball(
          x + Math.sin(a) * 0.33,
          y + 0.1 + (i % 3) * 0.09,
          z + Math.cos(a) * 0.33,
          0.04,
          0.04,
          0.02,
          '#f7dfae',
          { turn: [(a * 180) / Math.PI, 0] },
        );
      }
    }
    return;
  }
  // The ranger's campfire: a steaming kettle, and a burning log.
  if (side === 'a') {
    b.disc(x, y + 0.04, z, 0.6, 0.08, 0.5, '#4a4f55', { metal: true });
    b.disc(x, y + 0.085, z, 0.42, 0.01, 0.36, '#ff7a2a', {
      glow: 0.5,
      castShadow: false,
    });
    b.ball(x, y + 0.27, z, 0.48, 0.38, 0.44, '#7b8894', {
      metal: true,
      rough: 0.3,
    });
    b.disc(x, y + 0.47, z, 0.16, 0.06, 0.16, INK);
    b.ring(x, y + 0.52, z, 0.32, 0.03, 0.08, INK, { turn: [0, 90] });
    b.disc(x + 0.29, y + 0.34, z, 0.07, 0.24, 0.07, '#7b8894', {
      metal: true,
      turn: [0, 0, -55],
    });
    puffs(b, x + 0.42, y + 0.5, z, '#ffffff', 3);
  } else {
    b.ball(x, y + 0.03, z, 0.66, 0.05, 0.44, '#9a9a94', { rough: 1 });
    for (const yaw of [-28, 28])
      b.disc(x, y + 0.11, z, 0.16, 0.66, 0.16, '#5a3b22', {
        rough: 0.95,
        turn: [yaw, 0, 90],
      });
    flame(b, x - 0.12, y + 0.14, z, 1);
    flame(b, x + 0.12, y + 0.14, z + 0.02, 0.9);
    flame(b, x, y + 0.18, z - 0.02, 1.3);
    puffs(b, x - 0.05, y + 0.62, z - 0.05, '#6b747b', 2, 0.8);
  }
}

const CLUES: Record<string, string> = {
  runny: 'It became runny',
  hot: 'It got hot',
};

function pairScene({ level, setup, outcome }: ModelProps): Model3D {
  const b = bench();
  const scene = String(level.goal.scene);
  const tested = outcome !== 'none';
  kitchen(b);
  const chambers = machine(b, {
    x: 0,
    z: -0.9,
    window: 1.25,
    count: 2,
    pillar: 0.4,
    low: 0.72,
    high: 1.76,
    top: 2.3,
    running: outcome === 'solved',
    bulb: !tested ? undefined : outcome === 'solved' ? '#4cc36a' : '#e0443a',
  });
  const words = (value: unknown) =>
    value === 'undo' ? 'Can be undone' : 'Cannot be undone';
  (['a', 'b'] as const).forEach((side, i) => {
    const [cx, cy, cz] = chambers[i];
    // Each picture is drawn a little larger than life-size props would be,
    // so it fills its window.
    const picture = bench();
    pairPicture(picture, [0, 0, 0], scene, side);
    b.solids.push(...place(picture.solids, [cx, cy + 0.02, cz], 1.15));
    const front = -0.9 + 0.5 + 0.04;
    sign(
      b,
      [cx, 2.04, front],
      [1.48, 0.56],
      String(i === 0 ? level.goal.first : level.goal.second),
      0.2,
      { board: '#f6e7c1', frame: BRASS_DARK },
    );
    sign(b, [cx, 0.44, front], [1.48, 0.58], words(setup[side]), 0.2, {
      board: NAVY,
      ink: '#ffffff',
      frame: BRASS_DARK,
    });
  });
  const clue =
    setup.clue === 'gas'
      ? scene === 'cake'
        ? 'New gas bubbles and a new, firm crumb'
        : 'New gases, and soot or ash'
      : (CLUES[String(setup.clue)] ?? '');
  sign(b, [0, 3.12, -0.95], [3.0, 0.58], `Clue: ${clue}`, 0.21, {
    frame: BRASS_DARK,
    ink: '#8a3503',
  });
  b.solids.push(...place(tock(), [-2.45, 0, 0.0], 1.35, 35));
  return {
    solids: b.solids,
    focus: [0.0, 1.65, -0.6],
    distance: 5.3,
    ...KITCHEN,
    lamps: [
      PENDANT,
      ...chambers.map(([cx, cy, cz]): Lamp => ({
        at: [cx, cy + 0.8, cz],
        color: '#fff1d6',
        power: 0.7,
        reach: 1.5,
      })),
    ],
  };
}

export function model(props: ModelProps): Model3D {
  switch (props.level.mode) {
    case 'undo':
      return undoScene(props);
    case 'mix':
      return mixScene(props);
    case 'pair':
      return pairScene(props);
    default:
      return props.level.goal.protect ? protectScene(props) : rustScene(props);
  }
}
