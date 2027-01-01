import {
  cards,
  decayPath,
  exhibitObservation,
} from '@studytomy/game-engine/microbe-commons';
import type { Model3D, Solid } from '../../three-d/model';
import { place } from '../cast-3d';
import { bench } from '../physics-kit';
import { sign } from '../set-3d';
import { wasTested, type ModelProps } from '../../scene-kit';

/*
 * Microbe Commons in 3D: the Invisible City, a small museum whose three
 * galleries hold symbolic exhibit models. Milo, a magnifying glass with a
 * leaf badge, shows the way. Every microbe token is an enlarged, symbolic
 * model (the flat picture's glyphs), never a real culture or to scale, and a
 * sign in each gallery says so.
 */

type Bench = ReturnType<typeof bench>;
type V3 = readonly [number, number, number];

const OUTLINE = '#17434b';
const WALL = '#e2f1ee';
const TEAL = '#236469';
const TEAL_LIGHT = '#2f7f7a';
const WARM = '#facb76';
const PAPER = '#fffaf0';
const CHIP = '#e7eeeb';
const ROSE = '#ad4858';
const BRASS = '#d9a441';

/** Letter height for words the learner needs, so they read on a phone. */
const WORDS = 0.2;

/** Rough width of a line of bold letters, in metres. */
const lineWidth = (line: string, letters: number) =>
  line.length * letters * 0.6;

/** Breaks text into lines no wider than the limit, keeping set breaks. */
function wrap(text: string, letters: number, limit: number): string[] {
  return text.split('\n').flatMap((part) => {
    const lines: string[] = [];
    let line = '';
    for (const word of part.split(' ')) {
      const longer = line ? `${line} ${word}` : word;
      if (line && lineWidth(longer, letters) > limit) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    return [...lines, line];
  });
}

/**
 * A sign sized to its words, so the letters are never shrunk to fit: each
 * line gets room at the chosen height, wrapped to the widest allowed board.
 */
function label(
  b: Bench,
  at: V3,
  text: string,
  {
    letters = WORDS,
    widest = 3.6,
    board = PAPER,
    frame = OUTLINE,
    ink,
    turn,
    glow,
    least = 0,
  }: {
    letters?: number;
    widest?: number;
    board?: string;
    frame?: string;
    ink?: string;
    turn?: Solid['turn'];
    glow?: number;
    least?: number;
  } = {},
) {
  const lines = wrap(text, letters, widest * 0.9 - 0.08);
  const w = Math.max(
    least,
    Math.max(...lines.map((l) => lineWidth(l, letters))) / 0.9 + 0.2,
  );
  const h = (lines.length * letters * 1.18) / 0.9 + 0.1;
  sign(b, at, [w, h], lines.join('\n'), {
    letters,
    board,
    frame,
    ink,
    turn,
    glow,
  });
  return { w, h };
}

/** A tag tilted back on a low stand in the middle of the floor. */
function tag(
  b: Bench,
  [x, z]: readonly [number, number],
  text: string,
  { board = PAPER, y = 0.28 }: { board?: string; y?: number } = {},
) {
  b.box(x, 0.07, z - 0.08, 0.6, 0.14, 0.3, TEAL);
  label(b, [x, y, z], text, {
    letters: 0.18,
    board,
    least: 1.3,
    widest: 3.4,
    turn: [0, -45],
  });
}

/* ------------------------------------------------------------------ */
/* Milo                                                                */
/* ------------------------------------------------------------------ */

/** Milo: a magnifying glass standing on its handle, with a leaf badge. */
function milo(): Solid[] {
  const b = bench();
  // Handle and little feet.
  b.pill(0, 0.3, 0, 0.12, 0.56, 0.12, '#8a5a2f', { id: 'milo-handle' });
  b.disc(0, 0.6, 0, 0.15, 0.08, 0.15, BRASS, {
    id: 'milo-collar',
    metal: true,
  });
  for (const side of [-1, 1])
    b.ball(side * 0.1, 0.04, 0.04, 0.14, 0.08, 0.2, '#6b3f17', {
      id: `milo-foot${side}`,
    });
  // Rim, lens and face.
  b.ring(0, 0.98, 0, 0.72, 0.09, 0.72, BRASS, {
    id: 'milo-rim',
    turn: [0, 90],
    metal: true,
  });
  b.disc(0, 0.98, 0, 0.6, 0.03, 0.6, '#cfeff2', {
    id: 'milo-lens',
    turn: [0, 90],
    clear: 0.45,
    rough: 0.08,
  });
  for (const side of [-1, 1]) {
    b.ball(side * 0.11, 1.04, 0.04, 0.09, 0.12, 0.05, '#ffffff', {
      id: `milo-eyewhite${side}`,
    });
    b.ball(side * 0.11, 1.03, 0.065, 0.05, 0.07, 0.03, OUTLINE, {
      id: `milo-eye${side}`,
    });
    b.ball(side * 0.19, 0.93, 0.04, 0.07, 0.04, 0.02, '#f0a5b0', {
      id: `milo-cheek${side}`,
    });
    // Little arms from the rim.
    b.pill(side * 0.42, 0.86, 0, 0.06, 0.3, 0.06, BRASS, {
      id: `milo-arm${side}`,
      turn: [0, 0, side * 35],
      metal: true,
    });
  }
  b.box(0, 0.9, 0.05, 0.14, 0.03, 0.02, OUTLINE, { id: 'milo-smile' });
  // The leaf badge pinned to the rim.
  b.plate(0.27, 1.27, 0.06, 0.2, 0.14, 0.02, '#5f9a45', {
    id: 'milo-leaf',
    turn: [0, 0, 30],
    outline: [
      [-0.5, 0],
      [-0.2, 0.42],
      [0.25, 0.4],
      [0.5, 0],
      [0.25, -0.4],
      [-0.2, -0.42],
    ],
  });
  b.box(0.27, 1.27, 0.075, 0.18, 0.015, 0.01, '#3f6f2e', {
    id: 'milo-vein',
    turn: [0, 0, 30],
  });
  return b.solids;
}

/* ------------------------------------------------------------------ */
/* The museum room                                                     */
/* ------------------------------------------------------------------ */

const ROOM_W = 7.6;
const BACK = -2.1;

/** Floor, back wall with pilasters, the tiny-city frieze and the header. */
function gallery(b: Bench, header: string) {
  // Parquet floor and a runner rug.
  b.box(0, -0.06, 0.2, ROOM_W, 0.12, 4.8, '#d8bf95', {
    print: { grid: [10, 8], face: 'top', ink: '#c2a678' },
    rough: 0.7,
  });
  b.box(0, 0.005, 0.4, 5.6, 0.02, 2.6, '#cfe4df', { rough: 0.95 });
  b.box(0, 0.012, 0.4, 5.3, 0.02, 2.3, '#e6f1ec', { rough: 0.95 });
  // Back wall, skirting and cornice.
  b.box(0, 1.75, BACK - 0.05, ROOM_W, 3.5, 0.1, WALL, { rough: 0.95 });
  b.box(0, 0.1, BACK + 0.03, ROOM_W, 0.2, 0.06, TEAL);
  b.box(0, 3.5, BACK + 0.02, ROOM_W + 0.1, 0.12, 0.2, TEAL);
  // Side walls, low, so the room reads as a gallery.
  for (const side of [-1, 1]) {
    b.box(side * (ROOM_W / 2 + 0.05), 1.75, -0.6, 0.1, 3.5, 3.1, '#d4e9e5', {
      rough: 0.95,
    });
    b.box(
      side * (ROOM_W / 2 - 0.15),
      1.75,
      BACK + 0.12,
      0.34,
      3.5,
      0.18,
      '#cfe4df',
    );
    b.disc(
      side * (ROOM_W / 2 - 0.15),
      3.3,
      BACK + 0.2,
      0.42,
      0.14,
      0.24,
      '#bcd8d2',
    );
  }
  // The Invisible City: a frieze of tiny museum-city buildings on a shelf.
  const roofs = ['#ad4858', '#236469', '#d9a441', '#6f9fc2', '#5f9a45'];
  for (const side of [-1, 1]) {
    b.box(side * 3.12, 2.0, BACK + 0.12, 1.0, 0.05, 0.22, TEAL_LIGHT);
    for (let i = 0; i < 3; i++) {
      const x = side * (2.8 + i * 0.32);
      const tall = 0.22 + ((i * 5 + side + 1) % 3) * 0.08;
      b.box(
        x,
        2.02 + tall / 2,
        BACK + 0.12,
        0.28,
        tall,
        0.18,
        i % 2 ? '#fff3dc' : '#f3e1c4',
      );
      b.cone(
        x,
        2.02 + tall + 0.08,
        BACK + 0.12,
        0.32,
        0.16,
        0.2,
        roofs[(i + side + 1) % 5]!,
        {
          sides: 4,
          turn: [45, 0],
        },
      );
    }
  }
  // A velvet rope along the right side of the gallery.
  for (const z of [-0.6, 0.9]) {
    b.disc(3.35, 0.45, z, 0.07, 0.9, 0.07, BRASS, { metal: true });
    b.disc(3.35, 0.02, z, 0.28, 0.04, 0.28, BRASS, { metal: true });
    b.ball(3.35, 0.93, z, 0.12, 0.12, 0.12, BRASS, { metal: true });
  }
  b.pill(3.35, 0.78, 0.15, 0.06, 1.5, 0.06, '#9c2f45', {
    turn: [0, 90],
    rough: 0.9,
  });
  // The gallery header on a teal band.
  label(b, [0.4, 2.45, BACK + 0.06], header, {
    board: TEAL,
    frame: '#17434b',
    ink: '#ffffff',
    letters: 0.22,
    widest: 6,
  });
}

/** A brass-rimmed spotlight disc on the floor under an exhibit. */
function spot(b: Bench, x: number, z: number, r: number, lit: boolean) {
  b.disc(x, 0.03, z, r, 0.02, r, lit ? '#fff1c9' : '#e8e1d0', {
    glow: lit ? 0.35 : 0,
    castShadow: false,
  });
}

/** The observation plaque at the front, withheld until the learner tests. */
function plaque(b: Bench, { level, setup, outcome }: ModelProps, x: number) {
  const tested = wasTested(outcome);
  const text = tested
    ? exhibitObservation(level, setup).label
    : 'Choose, predict, then check';
  const board = !tested
    ? '#efe8d6'
    : outcome === 'solved'
      ? '#d0e5d9'
      : '#f4dcdc';
  const z = 1.35;
  b.box(x, 0.08, z - 0.06, 0.9, 0.16, 0.26, TEAL, { id: 'plaque-stand' });
  const { w } = label(b, [x, 0.24, z], text, {
    letters: 0.15,
    board,
    widest: 3.2,
    turn: [0, -40],
  });
  if (outcome === 'solved') {
    // The gallery seal the learner collects.
    const sx = x - w / 2 - 0.32;
    b.disc(sx, 0.28, z, 0.42, 0.05, 0.42, '#e8b93a', {
      id: 'seal',
      turn: [0, 60],
      metal: true,
      glow: 0.15,
    });
    b.disc(sx, 0.29, z + 0.03, 0.28, 0.02, 0.28, '#f7d36b', {
      id: 'seal-core',
      turn: [0, 60],
      metal: true,
    });
  }
}

/* ------------------------------------------------------------------ */
/* Symbolic microbe models                                             */
/* ------------------------------------------------------------------ */

/** An enlarged, symbolic microbe token about `s` metres across. */
function token(b: Bench, kind: string, [x, y, z]: V3, s: number, id: string) {
  if (kind === 'bacteria') {
    // Rod-shaped cells, drawn as rounded pills.
    (
      [
        [-0.22, -0.05, 0.05, 70],
        [0.2, 0.12, -0.05, -60],
        [0.02, -0.18, 0.12, 20],
      ] as const
    ).forEach(([dx, dy, dz, r], i) =>
      b.pill(
        x + dx * s,
        y + dy * s,
        z + dz * s,
        0.2 * s,
        0.5 * s,
        0.2 * s,
        '#40a5ab',
        {
          id: `${id}-cell${i}`,
          turn: [0, 0, r],
          rough: 0.4,
        },
      ),
    );
  } else if (kind === 'fungi') {
    // Budding yeast-like cells.
    (
      [
        [-0.12, -0.02, 0, 0.44],
        [0.2, 0.18, -0.02, 0.3],
        [0.24, -0.18, 0.06, 0.24],
      ] as const
    ).forEach(([dx, dy, dz, r], i) =>
      b.ball(
        x + dx * s,
        y + dy * s,
        z + dz * s,
        r * s,
        r * s * 0.92,
        r * s,
        '#dfab5d',
        {
          id: `${id}-cell${i}`,
          rough: 0.5,
        },
      ),
    );
  } else if (kind === 'virus') {
    // A round capsid with spikes.
    b.ball(x, y, z, 0.44 * s, 0.44 * s, 0.44 * s, '#bc667b', {
      id: `${id}-core`,
      rough: 0.45,
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tilt = i % 2 ? 0.55 : -0.35;
      const dx = Math.cos(a) * Math.cos(tilt);
      const dy = Math.sin(tilt);
      const dz = Math.sin(a) * Math.cos(tilt);
      b.ball(
        x + dx * 0.31 * s,
        y + dy * 0.31 * s,
        z + dz * 0.31 * s,
        0.1 * s,
        0.1 * s,
        0.1 * s,
        '#652c46',
        {
          id: `${id}-spike${i}`,
        },
      );
    }
  } else {
    // A plastic token: not organic matter.
    b.box(x, y, z, 0.5 * s, 0.5 * s, 0.12 * s, '#bfc5d3', {
      id: `${id}-plastic`,
      rough: 0.3,
    });
    for (const r of [45, -45])
      b.box(x, y, z + 0.07 * s, 0.56 * s, 0.06 * s, 0.02 * s, '#949bb0', {
        id: `${id}-x${r}`,
        turn: [0, 0, r],
      });
  }
}

/* ------------------------------------------------------------------ */
/* Gallery 1: exhibit records                                          */
/* ------------------------------------------------------------------ */

const groupShort: Record<string, string> = {
  bacteria: 'Bacteria',
  fungi: 'Fungi',
  virus: 'Virus',
};
const processShort: Record<string, string> = {
  food: 'Food production',
  host: 'Host infection',
  spoil: 'Food spoilage',
};

/** The food or exhibit model inside the glass case. */
function exhibitFood(b: Bench, kind: string, [x, y, z]: V3) {
  if (kind === 'bread') {
    // A bowl of rising dough beside a baked loaf.
    b.disc(x - 0.2, y + 0.12, z, 0.44, 0.24, 0.44, '#f3e6d0', { taper: 1.3 });
    b.ball(x - 0.2, y + 0.27, z, 0.5, 0.26, 0.5, '#f1d29a');
    b.ball(x + 0.28, y + 0.13, z + 0.08, 0.42, 0.26, 0.28, '#e2a047');
    for (const dx of [-0.1, 0, 0.1])
      b.box(x + 0.28 + dx, y + 0.25, z + 0.08, 0.03, 0.02, 0.2, '#fff0c5', {
        turn: [0, 0, 20],
      });
  } else if (kind === 'yoghurt') {
    b.disc(x, y + 0.2, z, 0.4, 0.4, 0.4, '#e3ecfb', { taper: 1.25 });
    b.disc(x, y + 0.2, z, 0.44, 0.14, 0.44, '#a9c8ec', { taper: 1.08 });
    b.disc(x, y + 0.41, z, 0.5, 0.03, 0.5, '#ffffff');
    b.box(x + 0.08, y + 0.52, z, 0.04, 0.32, 0.04, '#aab6bb', {
      turn: [0, 0, -30],
      metal: true,
    });
  } else if (kind === 'cheese') {
    b.disc(x, y + 0.15, z, 0.62, 0.3, 0.62, '#f4bf52', {
      sides: 3,
      turn: [30, 0],
    });
    for (const [dx, dy] of [
      [-0.08, 0.1],
      [0.1, 0.18],
      [0.02, 0.06],
    ] as const)
      b.ball(x + dx, y + dy, z + 0.16, 0.07, 0.07, 0.03, '#d3933d');
  } else if (kind === 'mould') {
    b.ball(x, y + 0.2, z, 0.42, 0.4, 0.42, '#d49b5c');
    b.disc(x, y + 0.43, z, 0.03, 0.08, 0.03, '#6b4a2e');
    b.ball(x + 0.06, y + 0.46, z, 0.12, 0.03, 0.06, '#8aad4d', {
      turn: [0, 0, -25],
    });
    for (const [dx, dy, dz, r] of [
      [-0.12, 0.26, 0.13, 0.13],
      [0.02, 0.14, 0.18, 0.11],
      [0.13, 0.28, 0.1, 0.09],
    ] as const)
      b.ball(x + dx, y + dy, z + dz, r, r * 0.6, r, '#59856e');
  } else {
    // The cold exhibit: a tissue box and a thermometer.
    b.box(x - 0.1, y + 0.14, z, 0.5, 0.28, 0.3, '#e2e6f1');
    b.ball(x - 0.1, y + 0.31, z, 0.18, 0.12, 0.1, '#ffffff');
    b.disc(x - 0.1, y + 0.15, z + 0.155, 0.13, 0.01, 0.13, '#eeb3bc', {
      turn: [0, 90],
    });
    b.box(x - 0.1, y + 0.15, z + 0.165, 0.08, 0.02, 0.01, '#8f3049');
    b.box(x - 0.1, y + 0.15, z + 0.165, 0.02, 0.08, 0.01, '#8f3049');
    b.pill(x + 0.3, y + 0.05, z + 0.05, 0.05, 0.34, 0.05, '#f4f7fa', {
      turn: [0, 0, 80],
    });
    b.ball(x + 0.14, y + 0.03, z + 0.05, 0.06, 0.06, 0.06, '#d2413f');
  }
}

function classifyGallery(props: ModelProps, b: Bench) {
  const { level, setup } = props;
  const card = String(level.goal.card);
  const c = cards[card]!;
  // The exhibit case on a plinth, its title on the plinth front.
  const cx = -2.15;
  const cz = -1.0;
  spot(b, cx, cz, 1.8, true);
  b.box(cx, 0.45, cz, 1.6, 0.9, 0.9, TEAL_LIGHT, { rough: 0.5 });
  b.box(cx, 0.92, cz, 1.68, 0.06, 0.98, TEAL, { rough: 0.4 });
  b.disc(cx, 0.97, cz, 1.0, 0.04, 0.6, '#fff8ec');
  exhibitFood(b, card, [cx, 0.99, cz]);
  b.box(cx, 1.4, cz, 1.5, 0.8, 0.84, '#dff3f5', {
    clear: 0.72,
    rough: 0.05,
    castShadow: false,
  });
  for (const dx of [-0.74, 0.74])
    for (const dz of [-0.41, 0.41])
      b.box(cx + dx, 1.4, cz + dz, 0.04, 0.8, 0.04, BRASS, { metal: true });
  b.box(cx, 1.82, cz, 1.56, 0.04, 0.9, BRASS, { metal: true });
  label(b, [cx, 2.12, cz], c.title, {
    letters: 0.22,
    widest: 2.2,
    least: 1.5,
  });

  // Three group models on pedestals; the chosen one is lit and labelled.
  const xs = [-0.55, 0.8, 2.15];
  (['bacteria', 'fungi', 'virus'] as const).forEach((g, i) => {
    const x = xs[i]!;
    const chosen = setup.group === g;
    const z = -1.0;
    const top = chosen ? 1.0 : 0.85;
    spot(b, x, z, 1.0, chosen);
    b.disc(x, top / 2, z, 0.56, top, 0.56, chosen ? '#f6e7c6' : '#dfe9e6', {
      id: `plinth-${g}`,
      taper: 0.86,
    });
    b.disc(x, top + 0.02, z, 0.62, 0.04, 0.62, chosen ? BRASS : '#9fb8b3', {
      id: `plinth-top-${g}`,
      metal: chosen,
    });
    token(b, g, [x, top + 0.32, z], 0.66, `token-${g}`);
    label(b, [x, 0.5, z + 0.36], groupShort[g]!, {
      letters: 0.22,
      board: chosen ? WARM : CHIP,
      least: 1.2,
    });
  });
  label(b, [0.8, 1.95, BACK + 0.08], 'Symbolic models, not to scale', {
    letters: 0.18,
    board: '#f3f7f6',
  });

  // The role and process tags the curator attaches, on low stands.
  const help = setup.role === 'help';
  tag(b, [-0.9, 0.4], `Role\n${help ? 'Useful here' : 'Harmful here'}`, {
    board: help ? '#d7efd9' : '#f6d6da',
  });
  tag(b, [1.5, 0.4], `Process\n${processShort[String(setup.process)]}`);
}

/* ------------------------------------------------------------------ */
/* Gallery 2: food hygiene                                             */
/* ------------------------------------------------------------------ */

function counter(b: Bench, x: number, z: number, w: number) {
  b.box(x, 0.43, z, w, 0.86, 0.8, '#f6f1e7', {
    print: { grid: [Math.round(w / 0.3), 3], ink: '#d9e6e2' },
  });
  b.box(x, 0.89, z, w + 0.06, 0.06, 0.86, TEAL, { rough: 0.35 });
}

/** A lidded food tub, the café's model food. */
function tub(b: Bench, [x, y, z]: V3, id: string) {
  b.disc(x, y + 0.1, z, 0.36, 0.2, 0.28, '#f2f5f7', {
    id: `${id}-tub`,
    clear: 0.2,
  });
  b.disc(x, y + 0.13, z, 0.3, 0.12, 0.22, '#e7a35b', { id: `${id}-food` });
  b.disc(x, y + 0.22, z, 0.38, 0.03, 0.3, '#6fb3c2', { id: `${id}-lid` });
}

function hygieneGallery({ setup }: ModelProps, b: Bench) {
  const wash = setup.hands === 'wash';
  const clean = setup.bench === 'clean';
  const chill = setup.store === 'chill';
  const z = -1.2;

  // Hands station: a sink with a soap pump.
  counter(b, -2.2, z, 1.9);
  b.box(-2.2, 0.88, z, 0.9, 0.08, 0.56, '#dfe8ea', { rough: 0.2 });
  b.box(-2.2, 0.9, z, 0.76, 0.06, 0.44, '#9fb4ba', { rough: 0.2 });
  b.disc(-2.2, 1.12, z - 0.32, 0.06, 0.42, 0.06, '#c3ccd1', { metal: true });
  b.box(-2.2, 1.32, z - 0.18, 0.06, 0.06, 0.3, '#c3ccd1', { metal: true });
  b.disc(-1.55, 1.05, z - 0.15, 0.16, 0.26, 0.16, '#f0a5b0', { taper: 0.8 });
  b.disc(-1.55, 1.22, z - 0.15, 0.05, 0.1, 0.05, '#ffffff');
  if (wash) {
    b.disc(-2.2, 1.12, z - 0.05, 0.05, 0.36, 0.05, '#8fd0ea', {
      id: 'water',
      clear: 0.35,
      motion: 'pulse',
    });
    for (const [dx, dy, r] of [
      [-0.18, 1.08, 0.1],
      [0.14, 1.12, 0.08],
      [0.02, 1.24, 0.07],
      [-0.08, 1.3, 0.05],
    ] as const)
      b.ball(-2.2 + dx, dy, z + 0.02, r, r, r, '#e8f7fb', {
        clear: 0.3,
        motion: 'bob',
        rough: 0.1,
      });
  }
  for (const side of [-1, 1])
    b.pill(
      -2.2 + side * 0.1,
      wash ? 1.03 : 0.98,
      wash ? z : z + 0.34,
      0.12,
      0.26,
      0.1,
      '#dcab83',
      {
        id: `hand${side}`,
        turn: [0, 0, side * (wash ? 25 : 70)],
      },
    );
  label(b, [-2.2, 0.5, z + 0.43], `Hands\n${wash ? 'Wash' : 'Skip'}`, {
    letters: 0.2,
    board: wash ? WARM : CHIP,
    least: 1.2,
  });

  // Surface station: a chopping board, either wiped clean or left dirty.
  counter(b, 0, z, 1.9);
  b.box(0, 0.94, z, 1.0, 0.05, 0.6, clean ? '#e6c79b' : '#c9a475', {
    id: 'board',
    print: { grid: [5, 1], face: 'top', ink: clean ? '#efdfc9' : '#b48d5e' },
  });
  if (clean) {
    b.disc(0.7, 1.08, z - 0.15, 0.14, 0.32, 0.14, '#7cc3d6', { id: 'spray' });
    b.box(0.7, 1.28, z - 0.15, 0.1, 0.08, 0.16, '#3d8da3', {
      id: 'spray-head',
    });
    b.box(-0.68, 0.96, z + 0.1, 0.32, 0.06, 0.22, '#f2a7b3', { id: 'cloth' });
    b.cone(0.3, 1.12, z, 0.14, 0.14, 0.04, '#fff3b0', {
      sides: 4,
      glow: 0.5,
      motion: 'pulse',
      castShadow: false,
    });
  } else {
    for (const [dx, dz, r] of [
      [-0.3, -0.1, 0.05],
      [-0.1, 0.12, 0.04],
      [0.2, -0.05, 0.05],
      [0.32, 0.15, 0.035],
      [0.05, -0.18, 0.04],
    ] as const)
      b.ball(dx, 0.97, z + dz, r, r * 0.7, r, '#8a6238');
    b.disc(-0.15, 0.965, z + 0.02, 0.3, 0.01, 0.2, '#9d7d55');
  }
  label(b, [0, 0.5, z + 0.43], `Surface\n${clean ? 'Clean' : 'Skip'}`, {
    letters: 0.2,
    board: clean ? WARM : CHIP,
    least: 1.2,
  });

  // Storage station: a fridge. Chilled food sits inside; otherwise it is
  // left on top and judged only by how it looks.
  const fx = 2.25;
  b.box(fx, 1.0, z, 1.1, 2.0, 0.8, '#f4f8fa', { rough: 0.3 });
  b.box(fx, 1.38, z + 0.41, 1.02, 0.02, 0.02, '#c6d2d8');
  if (chill) {
    // Door swung open to the right, cool light inside, food on a shelf.
    b.box(fx, 1.0, z + 0.36, 0.96, 1.86, 0.06, '#cfe9f4', {
      glow: 0.35,
      castShadow: false,
    });
    b.box(fx, 0.9, z + 0.3, 0.96, 0.03, 0.1, '#ffffff', { clear: 0.3 });
    b.box(fx - 0.57, 1.0, z + 0.4 + 0.45, 0.06, 1.9, 0.9, '#eef3f6', {
      id: 'fridge-door',
      glide: false,
    });
    tub(b, [fx - 0.2, 0.92, z + 0.36], 'food');
    b.box(fx + 0.25, 1.5, z + 0.37, 0.06, 0.34, 0.02, '#ffffff', {
      id: 'thermo',
    });
    b.box(fx + 0.25, 1.42, z + 0.385, 0.03, 0.16, 0.01, '#4a90c8', {
      id: 'thermo-line',
    });
  } else {
    b.box(fx, 1.0, z + 0.43, 1.06, 1.94, 0.06, '#eef3f6', {
      id: 'fridge-door',
      glide: false,
    });
    b.box(fx - 0.42, 1.2, z + 0.48, 0.04, 0.4, 0.04, '#c6d2d8', {
      metal: true,
    });
    tub(b, [fx, 2.0, z], 'food');
  }
  label(
    b,
    [fx, 0.5, z + 0.5],
    `Storage\n${chill ? 'Refrigerate' : 'Looks only'}`,
    {
      letters: 0.2,
      board: chill ? WARM : CHIP,
      least: 1.2,
    },
  );

  // The fourth choice: why chilling helps, as a wall poster.
  const why =
    setup.why === 'slow'
      ? 'Cold slows many harmful bacteria'
      : setup.why === 'kill'
        ? 'Cold kills every microbe'
        : 'Appearance proves food is safe';
  label(b, [-0.6, 1.72, BACK + 0.08], `Why chilling helps:\n${why}`, {
    letters: 0.22,
    widest: 4.4,
  });
}

/* ------------------------------------------------------------------ */
/* Gallery 2: the hidden risk                                          */
/* ------------------------------------------------------------------ */

function riskGallery({ setup }: ModelProps, b: Bench) {
  // The model lunchbox on a plinth, its storage history unknown.
  const lx = -2.15;
  const lz = -1.0;
  spot(b, lx, lz, 1.7, true);
  b.box(lx, 0.45, lz, 1.6, 0.9, 0.9, TEAL_LIGHT, { rough: 0.5 });
  b.box(lx, 0.92, lz, 1.68, 0.06, 0.98, TEAL, { rough: 0.4 });
  b.box(lx, 1.17, lz, 0.9, 0.44, 0.5, '#e1af71', { rough: 0.5 });
  b.box(lx, 1.42, lz, 0.94, 0.06, 0.54, '#f1d7ab');
  b.box(lx, 1.5, lz, 0.3, 0.08, 0.08, '#9f804f');
  b.box(lx - 0.15, 1.02, lz + 0.26, 0.08, 0.04, 0.02, '#80582d');
  // A question tag on the lid: nobody knows how it was stored.
  b.disc(lx + 0.3, 1.62, lz + 0.1, 0.34, 0.04, 0.34, '#f4e1e2', {
    turn: [0, 90],
  });
  label(b, [lx + 0.3, 1.62, lz + 0.14], '?', {
    letters: 0.2,
    board: '#f4e1e2',
    frame: ROSE,
  });
  label(b, [lx, 2.12, lz], 'Model lunchbox\nStorage unknown', {
    letters: 0.22,
    least: 1.5,
  });

  // The evidence board.
  const evidence =
    setup.evidence === 'multiply'
      ? 'Bacteria may multiply'
      : setup.evidence === 'virus'
        ? 'Viruses multiply on food'
        : 'Appearance proves safety';
  label(b, [0.6, 1.85, BACK + 0.08], `Proposed evidence:\n${evidence}`, {
    letters: 0.22,
    widest: 3.8,
  });

  // The missing evidence on an easel: a storage record or a photo.
  const record = setup.history === 'history';
  const mx = 2.4;
  const mz = -1.2;
  for (const side of [-1, 1])
    b.box(mx + side * 0.28, 0.6, mz + 0.05, 0.06, 1.24, 0.06, '#8a5a2f', {
      turn: [0, -8, side * -8],
    });
  b.box(mx, 0.75, mz - 0.2, 0.06, 1.5, 0.06, '#8a5a2f', { turn: [0, 14] });
  b.box(mx, 0.62, mz + 0.1, 0.8, 0.05, 0.12, '#8a5a2f');
  if (record) {
    b.box(mx, 1.02, mz + 0.08, 0.62, 0.78, 0.04, '#b98a52', {
      id: 'missing-back',
    });
    b.box(mx, 0.99, mz + 0.11, 0.52, 0.62, 0.01, '#ffffff', {
      id: 'missing-face',
      print: { grid: [1, 6], ink: '#b0c4d0' },
    });
    b.box(mx, 1.38, mz + 0.12, 0.22, 0.07, 0.03, '#9aa3ad', {
      id: 'missing-clip',
      metal: true,
    });
  } else {
    b.box(mx, 1.0, mz + 0.08, 0.8, 0.62, 0.04, '#5b3a1e', {
      id: 'missing-back',
    });
    b.box(mx, 1.0, mz + 0.11, 0.66, 0.48, 0.01, '#a9dcf5', {
      id: 'missing-face',
    });
    b.box(mx - 0.08, 0.92, mz + 0.12, 0.34, 0.2, 0.01, '#e1af71', {
      id: 'missing-clip',
    });
  }
  tag(
    b,
    [1.6, 0.4],
    `Missing evidence\n${record ? 'Storage & handling record' : 'Photo of the food'}`,
  );

  // The next decision.
  const adult = setup.decision === 'adult';
  tag(b, [-1.0, 0.4], `Next decision\n${adult ? 'Ask an adult' : 'Taste it'}`);
}

/* ------------------------------------------------------------------ */
/* Gallery 3: nutrient route                                           */
/* ------------------------------------------------------------------ */

const sourceShort: Record<string, string> = {
  leaf: 'Dead leaf',
  insect: 'Dead insect',
  plastic: 'Plastic token',
};
const destinationShort: Record<string, string> = {
  soil: 'Soil nutrients',
  vanish: 'Disappear',
  light: 'Sunlight',
};

function source(b: Bench, kind: string, [x, y, z]: V3) {
  if (kind === 'leaf') {
    b.plate(x, y + 0.03, z, 0.95, 0.62, 0.03, '#cda460', {
      id: 'src-leaf',
      turn: [0, -80, 20],
      outline: [
        [-0.5, 0],
        [-0.25, 0.4],
        [0.15, 0.5],
        [0.5, 0.05],
        [0.2, -0.45],
        [-0.25, -0.38],
      ],
    });
    b.box(x, y + 0.05, z, 0.9, 0.025, 0.03, '#946a39', {
      id: 'src-vein',
      turn: [20, 0],
    });
  } else if (kind === 'insect') {
    // Lying on its back, legs folded up: a dead beetle, drawn large.
    b.ball(x, y + 0.13, z, 0.34, 0.22, 0.62, '#b39365', { id: 'src-body' });
    b.ball(x, y + 0.12, z - 0.4, 0.26, 0.2, 0.22, '#c1a176', {
      id: 'src-head',
    });
    for (const side of [-1, 1]) {
      for (const dz of [-0.16, 0.02, 0.2])
        b.box(x + side * 0.2, y + 0.26, z + dz, 0.2, 0.03, 0.03, '#6c503a', {
          turn: [side * 15, 0, side * 40],
        });
      b.box(x + side * 0.08, y + 0.14, z - 0.58, 0.02, 0.02, 0.2, '#6c503a', {
        turn: [side * 25, 0],
      });
    }
  } else {
    token(b, 'plastic', [x, y + 0.2, z], 0.7, 'src');
  }
}

function recycleGallery(props: ModelProps, b: Bench) {
  const { setup, outcome } = props;
  const tested = wasTested(outcome);
  const correct = tested && decayPath(setup);
  const soil = setup.destination === 'soil';
  const roots = setup.uptake === 'roots';

  // A woodland diorama: a long soil bed with a glass front.
  const z = -0.9;
  b.box(0, 0.3, z, 6.2, 0.6, 1.2, '#8a6a4a', { rough: 0.95 });
  b.box(0, 0.62, z, 6.22, 0.06, 1.22, '#7fb85c', { rough: 0.9 });
  b.box(0, 0.32, z + 0.62, 6.24, 0.62, 0.02, '#dff3f5', {
    clear: 0.7,
    castShadow: false,
  });
  for (let i = 0; i < 9; i++)
    b.ball(
      -2.8 + i * 0.7,
      0.2 + (i % 3) * 0.1,
      z + 0.5,
      0.12,
      0.08,
      0.06,
      '#6b4f36',
    );
  // Backdrop hills and trees painted on the wall.
  b.ball(-2.2, 1.0, BACK + 0.1, 3.6, 2.0, 0.1, '#b2da98', {
    castShadow: false,
  });
  b.ball(1.8, 0.9, BACK + 0.12, 4.4, 2.2, 0.1, '#a6d38a', {
    castShadow: false,
  });
  for (const [x, s] of [
    [-3.0, 0.8],
    [2.9, 0.9],
  ] as const) {
    b.disc(
      x,
      0.62 + 0.4 * s,
      z - 0.35,
      0.16 * s,
      0.8 * s,
      0.16 * s,
      '#7b5233',
      { taper: 0.7 },
    );
    b.ball(x, 0.62 + 1.1 * s, z - 0.35, 0.8 * s, 0.75 * s, 0.7 * s, '#4f9a54', {
      motion: 'sway',
    });
  }

  const xs = [-2.1, -0.2, 1.7];
  const arrowColor = correct ? '#307b50' : '#657e84';

  // Source.
  source(b, String(setup.source), [xs[0]!, 0.66, z]);
  label(
    b,
    [xs[0]!, 1.75, z + 0.15],
    `Source\n${sourceShort[String(setup.source)]!}`,
    {
      letters: 0.2,
      board: '#fff3d6',
      least: 1.5,
    },
  );

  // Decomposer.
  token(b, String(setup.group), [xs[1]!, 1.02, z], 0.8, 'decomposer');
  label(
    b,
    [xs[1]!, 1.75, z + 0.15],
    `Decomposer\n${groupShort[String(setup.group)]!}`,
    {
      letters: 0.2,
      board: '#fff3d6',
      least: 1.5,
    },
  );

  // Destination: soil with nutrient beads, or a question mark.
  const dx = xs[2]!;
  if (soil) {
    b.disc(dx, 0.7, z, 0.9, 0.16, 0.7, '#72543b', {
      id: 'dest-soil',
      taper: 0.7,
    });
    for (let i = 0; i < 6; i++)
      b.ball(
        dx - 0.3 + (i % 3) * 0.3,
        0.8,
        z - 0.15 + Math.floor(i / 3) * 0.3,
        0.07,
        0.07,
        0.07,
        '#f2d36b',
        {
          id: `nutrient${i}`,
          glow: 0.3,
        },
      );
    // Roots in the soil below, seen through the glass.
    b.box(dx, 0.4, z + 0.3, 0.04, 0.4, 0.04, '#e8d8b0', { id: 'root' });
    for (const side of [-1, 1])
      b.box(dx + side * 0.1, 0.3, z + 0.3, 0.03, 0.24, 0.03, '#e8d8b0', {
        id: `rootlet${side}`,
        turn: [0, 0, side * 35],
      });
    if (correct) {
      b.disc(dx, 0.98, z, 0.04, 0.44, 0.04, '#387c4c', { id: 'stem' });
      b.ball(dx - 0.13, 1.1, z, 0.24, 0.08, 0.14, '#91bf70', {
        id: 'leaf-l',
        turn: [0, 0, 25],
        motion: 'sway',
      });
      b.ball(dx + 0.13, 1.18, z, 0.24, 0.08, 0.14, '#91bf70', {
        id: 'leaf-r',
        turn: [0, 0, -25],
        motion: 'sway',
      });
    }
  } else {
    b.ball(dx, 1.0, z, 0.56, 0.56, 0.2, '#f4e1e2', { id: 'dest-soil' });
    label(b, [dx, 1.0, z + 0.12], '?', {
      letters: 0.3,
      board: '#f4e1e2',
      frame: ROSE,
    });
  }
  label(
    b,
    [dx, 1.75, z + 0.15],
    `Destination\n${destinationShort[String(setup.destination)]!}`,
    {
      letters: 0.2,
      board: '#fff3d6',
      least: 1.5,
    },
  );

  label(b, [-2.3, 0.3, z + 0.64], 'Not to scale', {
    letters: 0.16,
    board: '#f3f7f6',
  });

  // Arrows between the stations: dashed while proposed, solid once confirmed.
  for (const from of [xs[0]!, xs[1]!]) {
    const start = from + 0.55;
    const end = from + 1.35;
    if (correct)
      b.box((start + end) / 2, 1.0, z, end - start, 0.06, 0.06, arrowColor, {
        glow: 0.2,
      });
    else
      for (let i = 0; i < 3; i++)
        b.box(start + 0.1 + i * 0.25, 1.0, z, 0.15, 0.06, 0.06, arrowColor);
    b.cone(end + 0.06, 1.0, z, 0.18, 0.2, 0.18, arrowColor, {
      turn: [0, 0, -90],
      glow: correct ? 0.2 : 0,
    });
  }

  // Plant uptake.
  tag(
    b,
    [1.45, 0.45],
    `Plant uptake\n${roots ? 'Roots absorb nutrients' : 'Roots create nutrients'}`,
    { board: roots ? '#e4f2d8' : '#f1ece0' },
  );
}

/* ------------------------------------------------------------------ */

export function model(props: ModelProps): Model3D {
  const { level, outcome } = props;
  const b = bench();
  const header =
    level.mode === 'classify'
      ? 'Gallery 1 · Exhibit records'
      : level.mode === 'recycle'
        ? 'Gallery 3 · Nutrient route'
        : 'Gallery 2 · Food-hygiene models';
  gallery(b, header);
  if (level.mode === 'classify') classifyGallery(props, b);
  else if (level.mode === 'hygiene') hygieneGallery(props, b);
  else if (level.mode === 'risk') riskGallery(props, b);
  else recycleGallery(props, b);
  plaque(b, props, level.mode === 'recycle' ? -0.9 : 0.3);

  // Milo waits at the front left, and hops up beside the plaque when solved.
  const solved = outcome === 'solved';
  b.solids.push(
    ...place(
      milo(),
      solved ? [-2.75, 0, 1.2] : [-2.75, 0, 1.0],
      0.9,
      solved ? 40 : 30,
    ),
  );

  return {
    solids: b.solids,
    focus: [0.05, 0.92, -0.15],
    distance: 5.5,
    sky: '#cfe8e4',
    horizon: '#f2f8f5',
    lighting: 'studio',
    lamps: [
      { at: [-2.0, 3.2, 0.4], color: '#ffe6b8', power: 1.6, reach: 5 },
      { at: [1.6, 3.2, 0.4], color: '#fff1d6', power: 1.6, reach: 5 },
    ],
    shadowSpan: 4,
  };
}
