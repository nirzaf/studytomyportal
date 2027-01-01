import type { ReactNode } from 'react';
import {
  STOCK,
  birdOf,
  bandText,
  clayData,
  isRaised,
  plates,
  readings,
  rubbing,
  tailOf,
  type Bird,
  type ClayData,
  type Motif,
  type PrintState,
  type Reading,
} from '@studytomy/game-engine/clayback-parade';
import type { Level, Setup } from '@studytomy/game-engine/types';
import type { Model3D, Solid } from '../three-d/model';
import {
  fitSize,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, stick, type V3 } from './grade7-props';

/*
 * The Clayback Parade: a cutaway of Polo, a mechanical pangolin, above a
 * strip of pressure-sensitive clay, with each print shown on the peeled
 * sheet below. All artwork is original.
 */

const ink = '#172b3a';
const paper = '#fbf4e4';
const pencil = '#a8946f';
const bronze = '#b8763e';
const bronzeDark = '#6f4220';
const brass = '#c9a14a';
const okGreen = '#2f7d4f';
const miss = '#c2410c';
const teal = '#1e6a86';

type RubData = Extract<ClayData, { mode: 'rubbing' }>;
type WalkData = Exclude<ClayData, { mode: 'rubbing' }>;

/* ---------- Motifs: each drawn inside a 100 × 60 box ---------- */

const circ = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
/** An ellipse turned by `deg` degrees, as a path. */
function ell(cx: number, cy: number, rx: number, ry: number, deg: number) {
  const r = (deg * Math.PI) / 180;
  const dx = rx * Math.cos(r);
  const dy = rx * Math.sin(r);
  return `M${cx - dx} ${cy - dy}A${rx} ${ry} ${deg} 1 0 ${cx + dx} ${cy + dy}A${rx} ${ry} ${deg} 1 0 ${cx - dx} ${cy - dy}Z`;
}
/** A raindrop whose point turns `deg` degrees from straight up. */
function drop(cx: number, cy: number, r: number, deg: number) {
  return `M${cx} ${cy - r * 2.2}C${cx + r * 1.2} ${cy - r} ${cx + r} ${cy + r} ${cx} ${cy + r}C${cx - r} ${cy + r} ${cx - r * 1.2} ${cy - r} ${cx} ${cy - r * 2.2}Z|${deg}|${cx}|${cy}`;
}

interface MotifShape {
  /** Closed shapes that take the ink. */
  readonly fill: readonly string[];
  /** Fine detail drawn in paper colour over the ink. */
  readonly detail?: readonly string[];
}

const wingLeft =
  'M96 30C76 12 40 8 4 14C18 18 14 24 4 28C18 30 14 36 6 42C34 46 70 44 96 36Z';
const MOTIFS: Readonly<Record<Motif, MotifShape>> = {
  paw: {
    fill: [
      'M50 57C35 57 29 47 34 40C38 33 44 35 50 35C56 35 62 33 66 40C71 47 65 57 50 57Z',
      circ(30, 27, 6.5, 8.5),
      circ(43, 16, 6.5, 8.5),
      circ(57, 16, 6.5, 8.5),
      circ(70, 27, 6.5, 8.5),
    ],
    detail: ['M42 48q8 5 16 0', 'M43 13v5M57 13v5'],
  },
  reed: {
    fill: [
      'M41 58Q39 34 41 18L43 18Q44 34 44 58Z',
      'M57 58Q58 36 58 12L60 12Q61 36 60 58Z',
      'M38 30C38 22 39 14 42 8C45 14 46 22 45 30C44 33 39 33 38 30Z',
      'M55 24C55 16 56 8 59 3C62 8 63 16 62 24C61 27 56 27 55 24Z',
      'M44 58Q60 42 76 24Q66 44 49 58Z',
      'M38 58Q24 44 16 30Q30 42 41 58Z',
      'M60 58Q72 50 86 46Q74 54 63 58Z',
    ],
    detail: ['M41 12v14', 'M58 7v14'],
  },
  ripple: {
    fill: [
      `${circ(50, 36, 44, 18)} ${circ(50, 36, 37, 13.5)}`,
      `${circ(50, 36, 28, 11)} ${circ(50, 36, 21, 7.5)}`,
      circ(50, 36, 11, 4),
      drop(50, 12, 3, 0),
      drop(39, 16, 2, -30),
      drop(61, 16, 2, 30),
    ],
  },
  dragonfly: {
    fill: [
      'M47.5 12H52.5L51.5 58H48.5Z',
      circ(50, 10, 5.5),
      ell(30, 18, 19, 5.5, -12),
      ell(70, 18, 19, 5.5, 12),
      ell(31, 28, 17, 5, 10),
      ell(69, 28, 17, 5, -10),
    ],
    detail: [
      'M16 19L44 15',
      'M84 19L56 15',
      'M18 29L44 26',
      'M82 29L56 26',
      'M48 36h4M48 44h4M48 52h4',
    ],
  },
  drum: {
    fill: [
      `${circ(50, 30, 26)} ${circ(50, 30, 20)}`,
      circ(50, 30, 10),
      'M50 13L54 20H46Z',
      'M50 47L54 40H46Z',
      'M33 30L40 26V34Z',
      'M67 30L60 26V34Z',
    ],
    detail: [circ(50, 30, 5)],
  },
  'drum-big': {
    fill: [
      `${circ(50, 30, 29)} ${circ(50, 30, 25)}`,
      `${circ(50, 30, 21)} ${circ(50, 30, 17)}`,
      ...Array.from({ length: 8 }, (_, i) =>
        ell(
          50 + Math.cos((i * Math.PI) / 4) * 9,
          30 + Math.sin((i * Math.PI) / 4) * 9,
          6,
          2.6,
          i * 45,
        ),
      ),
    ],
  },
  tip: {
    fill: ['M6 30C26 8 70 10 94 30C70 50 26 52 6 30Z'],
    detail: [
      'M30 18q8 12 0 24',
      'M46 15q8 15 0 30',
      'M62 16q8 14 0 28',
      'M78 22q5 8 0 16',
    ],
  },
  curl: {
    fill: [
      'M18 52C8 32 24 6 50 8C76 10 90 32 76 47C66 57 44 54 44 41C44 30 58 27 63 36C57 32 51 35 51 41C51 49 63 51 70 43C79 32 70 15 50 15C30 15 18 32 26 52Z',
    ],
    detail: ['M30 40q6-18 22-22'],
  },
  spray: {
    fill: [
      drop(50, 46, 6, 0),
      drop(30, 42, 5, -35),
      drop(70, 42, 5, 35),
      drop(16, 32, 4, -60),
      drop(84, 32, 4, 60),
      drop(40, 22, 3.5, -15),
      drop(60, 22, 3.5, 15),
      drop(50, 12, 3, 0),
    ],
  },
  fish: {
    fill: [
      'M10 30C24 12 56 10 74 24L92 12L86 30L92 48L74 36C56 50 24 48 10 30Z',
      'M38 16Q46 4 58 14Z',
    ],
    detail: [
      circ(22, 28, 3),
      'M36 24q5 6 0 12',
      'M46 22q5 8 0 16',
      'M56 23q5 7 0 14',
    ],
  },
  'bank-up': {
    fill: [
      'M0 60V42Q14 36 28 41T56 40T84 41T100 39V60Z',
      'M10 41L13 30L16 41Z',
      'M32 41L35 28L39 41Z',
      'M62 40L65 30L68 40Z',
      'M84 41L88 27L91 40Z',
      'M10 20q20-6 40 0q-20 3-40 0Z',
      'M54 26q20-6 40 0q-20 3-40 0Z',
    ],
  },
  'bank-down': {
    fill: [
      'M0 0V18Q14 24 28 19T56 20T84 19T100 21V0Z',
      'M10 19L13 30L16 19Z',
      'M32 19L35 32L39 19Z',
      'M62 20L65 30L68 20Z',
      'M84 19L88 33L91 20Z',
      'M8 40q20-6 40 0q-20 3-40 0Z',
      'M52 34q20-6 40 0q-20 3-40 0Z',
    ],
  },
  'wing-left': {
    fill: [wingLeft],
    detail: ['M24 18L90 32', 'M20 28L90 34', 'M22 39L90 37'],
  },
  body: {
    fill: [
      'M8 34C18 18 58 14 78 24L97 21L82 32C68 46 28 48 8 34Z',
      'M8 34L0 28L2 38Z',
    ],
    detail: [circ(74, 26, 2.6), 'M30 30q16 8 34 2'],
  },
  'wing-right': {
    fill: [wingLeft],
    detail: ['M24 18L90 32', 'M20 28L90 34', 'M22 39L90 37'],
  },
  otter: {
    fill: [
      'M50 58C36 58 28 50 32 42C36 35 44 37 50 37C56 37 64 35 68 42C72 50 64 58 50 58Z',
      circ(28, 24, 6, 8),
      circ(42, 13, 6, 8),
      circ(58, 13, 6, 8),
      circ(72, 24, 6, 8),
      'M32 30L40 20L46 34Z',
      'M54 34L60 20L68 30Z',
    ],
    detail: ['M42 49q8 4 16 0'],
  },
  shell: {
    fill: ['M50 56L12 26C18 6 82 6 88 26Z', 'M42 56h16v4H42Z'],
    detail: [
      'M50 54L28 12',
      'M50 54L42 9',
      'M50 54L58 9',
      'M50 54L72 12',
      'M50 54L18 24',
      'M50 54L82 24',
    ],
  },
  'shell-small': {
    fill: ['M50 54L20 30C25 14 75 14 80 30Z', 'M43 54h14v4H43Z'],
    detail: ['M50 52L33 19', 'M50 52L45 16', 'M50 52L55 16', 'M50 52L67 19'],
  },
  'stream-left': {
    fill: ['M0 4Q30 8 48 26T100 54V60Q66 56 46 36T0 14Z'],
    detail: ['M10 9q20 3 34 14'],
  },
  'stream-mid': {
    fill: ['M40 0Q34 20 44 34T42 60H58Q66 44 58 30T60 0Z'],
    detail: ['M50 6q-4 12 2 22'],
  },
  'stream-right': {
    fill: ['M100 4Q70 8 52 26T0 54V60Q34 56 54 36T100 14Z'],
    detail: ['M90 9q-20 3-34 14'],
  },
  'shore-left': {
    fill: ['M0 0H52Q40 16 52 30T48 60H0Z'],
  },
  channel: {
    fill: ['M22 0H78Q66 16 78 30T74 60H26Q14 44 26 30T22 0Z'],
    detail: ['M44 8q-6 10 2 20', 'M56 34q-6 10 2 20'],
  },
  'shore-right': {
    fill: ['M100 0H48Q60 16 48 30T52 60H100Z'],
  },
};

/** Shapes for the second tail design and its spray. */
type Extra = 'curl-fan' | 'spray-ring';
const EXTRA: Readonly<Record<Extra, MotifShape>> = {
  'curl-fan': {
    fill: [
      'M4 44C30 36 56 18 88 6Q96 6 94 13C62 24 36 40 8 50Z',
      'M4 46C34 42 64 32 94 30Q99 35 94 39C64 41 34 48 6 52Z',
      'M4 48C34 50 62 54 90 56Q94 60 89 62C60 60 32 56 6 54Z',
      circ(92, 9, 4),
      circ(96, 34, 3.5),
      circ(90, 59, 3),
    ],
  },
  'spray-ring': {
    fill: [
      drop(50, 12, 4, 0),
      drop(70, 20, 4, 50),
      drop(78, 38, 4, 100),
      drop(66, 52, 4, 150),
      drop(34, 52, 4, -150),
      drop(22, 38, 4, -100),
      drop(30, 20, 4, -50),
      circ(50, 34, 5),
    ],
  },
};

/** Ink colours of Ami's river mural. */
const INK: Readonly<Record<Motif, string>> = {
  paw: '#5b3a24',
  reed: '#3f6f34',
  ripple: teal,
  dragonfly: '#1f6f7a',
  drum: '#a54a2a',
  'drum-big': '#8c3b25',
  tip: teal,
  curl: '#245f8f',
  spray: '#2d7fa8',
  fish: '#b8572b',
  'bank-up': '#3f6f34',
  'bank-down': '#3f6f34',
  'wing-left': '#1c5f86',
  body: '#1c5f86',
  'wing-right': '#1c5f86',
  otter: '#5b3a24',
  shell: '#a8573a',
  'shell-small': '#a8573a',
  'stream-left': teal,
  'stream-mid': '#245f8f',
  'stream-right': teal,
  'shore-left': '#7a6a4a',
  channel: teal,
  'shore-right': '#7a6a4a',
};

/** One closed shape, turning raindrops about their own centre. */
function ShapePath(props: { d: string; [key: string]: unknown }) {
  const { d, ...rest } = props;
  const [path, deg, cx, cy] = d.split('|');
  return (
    <path
      d={path}
      fillRule="evenodd"
      transform={deg ? `rotate(${deg} ${cx} ${cy})` : undefined}
      {...rest}
    />
  );
}

type ArtState = PrintState | 'fresh';

/** A motif in one of its print states, fitted into a box. */
function MotifArt({
  motif,
  state,
  x,
  y,
  w,
  h,
  flip = false,
  swell = 0,
}: {
  motif: Motif | Extra;
  state: ArtState;
  x: number;
  y: number;
  w: number;
  h: number;
  flip?: boolean;
  /** Thickens a filled motif, in picture pixels, to show a wider print. */
  swell?: number;
}) {
  const shape = motif in EXTRA ? EXTRA[motif as Extra] : MOTIFS[motif as Motif];
  const colour = motif in EXTRA ? '#245f8f' : INK[motif as Motif];
  const k = Math.min(w / 100, h / 60);
  const ox = x + (w - 100 * k) / 2;
  const oy = y + (h - 60 * k) / 2;
  const mirror = flip || motif === 'wing-right';
  const transform = `translate(${ox + (mirror ? 100 * k : 0)} ${oy}) scale(${mirror ? -k : k} ${k})`;
  const sw = (n: number) => n / k;
  if (state === 'fresh')
    return (
      <g transform={transform} opacity="0.85">
        {shape.fill.map((d, i) => (
          <ShapePath
            key={i}
            d={d}
            fill="none"
            stroke={pencil}
            strokeWidth={sw(1.2)}
            strokeDasharray={`${sw(3)} ${sw(2.5)}`}
          />
        ))}
      </g>
    );
  if (state === 'faint' || state === 'blank')
    return (
      <g transform={transform}>
        {shape.fill.map((d, i) => (
          <ShapePath
            key={i}
            d={d}
            fill={state === 'blank' ? '#fffdf6' : 'none'}
            stroke={state === 'blank' ? '#d9c9a6' : colour}
            strokeWidth={sw(state === 'blank' ? 1.2 : 1.8)}
            strokeDasharray={
              state === 'blank' ? undefined : `${sw(0.2)} ${sw(3.4)}`
            }
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  if (state === 'spread' || state === 'inked')
    return (
      <g transform={transform}>
        {shape.fill.map((d, i) => (
          <ShapePath
            key={i}
            d={d}
            fill={colour}
            stroke={colour}
            strokeWidth={sw(9)}
            strokeLinejoin="round"
            opacity="0.88"
          />
        ))}
        {[
          [12, 10, 5],
          [88, 14, 4],
          [18, 52, 4.5],
          [86, 50, 6],
          [50, 4, 3],
        ].map(([cx, cy, r]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={r}
            fill={colour}
            opacity="0.7"
          />
        ))}
      </g>
    );
  return (
    <g transform={transform}>
      {shape.fill.map((d, i) => (
        <ShapePath
          key={i}
          d={d}
          fill={colour}
          stroke={swell ? colour : undefined}
          strokeWidth={swell ? sw(swell) : undefined}
          strokeLinejoin="round"
        />
      ))}
      {shape.detail?.map((d, i) => (
        <path
          key={`d${i}`}
          d={d}
          fill="none"
          stroke={paper}
          strokeWidth={sw(1.4)}
          strokeLinecap="round"
          opacity="0.9"
        />
      ))}
    </g>
  );
}

/* ---------- The studio: Polo, the rail, the clay and the table ---------- */

const BELLY = `M0 0H480V18${Array.from(
  { length: 20 },
  (_, i) => `Q${474 - i * 24} 27 ${468 - i * 24} 18`,
).join('')}Q6 27 0 18Z`;
type Lanterns = readonly (readonly [number, number, string])[];

function Studio({
  id,
  sheet,
  lanterns = [],
  children,
}: {
  id: string;
  lanterns?: Lanterns;
  /** The extent of the peeled sheet on the table, or null for card layouts. */
  sheet: readonly [number, number] | null;
  children: ReactNode;
}) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde4c4" />
          <stop offset="0.6" stopColor="#f8cfa8" />
          <stop offset="1" stopColor="#f3c09a" />
        </linearGradient>
        <linearGradient id={`${id}-river`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fcfc8" />
          <stop offset="1" stopColor="#5f9fa4" />
        </linearGradient>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d79656" />
          <stop offset="0.6" stopColor={bronze} />
          <stop offset="1" stopColor="#7f4b24" />
        </linearGradient>
        <pattern
          id={`${id}-scales`}
          width="18"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0q9 13 18 0M-9 5.5q9 13 18 0M9 5.5q9 13 18 0"
            fill="none"
            stroke="#5a3418"
            strokeWidth="1.1"
            opacity="0.55"
          />
          <path
            d="M3 1.5q6 7 12 0"
            fill="none"
            stroke="#f2c38a"
            strokeWidth="0.9"
            opacity="0.5"
          />
        </pattern>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8c6a26" />
          <stop offset="0.35" stopColor="#f0d283" />
          <stop offset="0.7" stopColor={brass} />
          <stop offset="1" stopColor="#7d5d20" />
        </linearGradient>
        <linearGradient id={`${id}-rail`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0d283" />
          <stop offset="1" stopColor="#8c6a26" />
        </linearGradient>
        <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#59636e" />
          <stop offset="0.45" stopColor="#dfe6ec" />
          <stop offset="1" stopColor="#6b7580" />
        </linearGradient>
        <linearGradient id={`${id}-clay`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6ad6c" />
          <stop offset="1" stopColor="#b97a40" />
        </linearGradient>
        <linearGradient id={`${id}-table`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a37" />
          <stop offset="1" stopColor="#6a4227" />
        </linearGradient>
        <linearGradient id={`${id}-scale`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3a768" />
          <stop offset="1" stopColor="#8a5329" />
        </linearGradient>
        <radialGradient id={`${id}-lantern`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe29a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffb85c" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${id}-hatch`}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0v5" stroke="#9c8a6a" strokeWidth="1.2" />
        </pattern>
        <pattern
          id={`${id}-guard`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <path d="M0 0v7" stroke="#7da7b8" strokeWidth="1.3" />
        </pattern>
        <pattern
          id={`${id}-crayon`}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(30)"
        >
          <path d="M0 0v4" stroke="#3a2a1c" strokeWidth="1.6" opacity="0.5" />
        </pattern>
      </defs>
      {/* The riverside seen between Polo's legs. */}
      <rect width="480" height="120" fill={`url(#${id}-sky)`} />
      <circle cx="372" cy="58" r="16" fill="#fff1d6" opacity="0.85" />
      <path
        d="M0 82Q60 62 120 76T250 70T380 74T480 66V100H0Z"
        fill="#e7b38b"
        opacity="0.75"
      />
      <path
        d="M0 88Q90 76 170 86T330 82T480 84V100H0Z"
        fill="#d79e78"
        opacity="0.7"
      />
      {[
        [150, 86, 1],
        [178, 88, 0.8],
        [262, 84, 1.1],
        [418, 86, 0.9],
        [446, 88, 1],
      ].map(([x, y, s]) => (
        <g
          key={x}
          transform={`translate(${x} ${y}) scale(${s})`}
          fill="#c9906d"
          opacity="0.85"
        >
          <path d="M-1 0q2-14 4-28h2q-1 14-3 28z" />
          <path d="M3 -28q-12-2-18 6q8-6 18-4zM3 -28q12-4 18 4q-8-4-18-2zM3 -28q-4-10-12-12q8 4 10 12zM3 -28q6-10 14-10q-8 2-12 10z" />
        </g>
      ))}
      <rect y="92" width="480" height="10" fill={`url(#${id}-river)`} />
      <path
        d="M20 96h26M90 98h40M200 95h30M300 98h44M400 96h30"
        stroke="#e4f4ef"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Polo's armoured belly and the overhead rail. */}
      <path d={BELLY} fill={`url(#${id}-body)`} />
      <path d={BELLY} fill={`url(#${id}-scales)`} />
      <path
        d={BELLY}
        fill="none"
        stroke="#4a2a14"
        strokeWidth="1.2"
        opacity="0.6"
      />
      {[40, 98, 156, 214, 272, 330, 388, 446].map((x) => (
        <rect key={x} x={x - 1.5} y="18" width="3" height="9" fill="#6b4a1e" />
      ))}
      {lanterns.map(([x, y, colour]) => (
        <g key={`lantern-${x}`}>
          <line x1={x} y1="29" x2={x} y2={y - 7} stroke="#5a3418" />
          <circle cx={x} cy={y} r="13" fill={`url(#${id}-lantern)`} />
          <ellipse cx={x} cy={y} rx="5.5" ry="7" fill={colour} />
          <path
            d={`M${x - 5.5} ${y}h11M${x} ${y - 7}v14`}
            stroke="#9a3a1a"
            strokeWidth="0.8"
            opacity="0.6"
          />
          <rect x={x - 3} y={y - 8.5} width="6" height="2" fill="#5a3418" />
        </g>
      ))}
      <rect
        x="10"
        y="24"
        width="460"
        height="7"
        rx="3"
        fill={`url(#${id}-rail)`}
      />
      <path d="M10 30.4h460" stroke="#6b4a1e" strokeWidth="0.8" />
      {[22, 458].map((x) => (
        <circle key={x} cx={x} cy="27.5" r="2" fill="#6b4a1e" />
      ))}
      {/* Polo's head: a scaled crown and a long bare snout reaching for the clay. */}
      <g>
        <path
          d="M24 28C14 32 6 40 2 50C0 55 5 57 8 54C15 47 26 42 40 38Z"
          fill="#c4875a"
          stroke="#6f4220"
          strokeWidth="1"
        />
        <path
          d="M9 46q4 2 8 0M14 40q5 2 10 0"
          stroke="#8a5329"
          strokeWidth="0.9"
          fill="none"
        />
        <ellipse cx="4" cy="52" rx="4" ry="3" fill="#3b2414" />
        <path
          d="M10 54q6 4 14 0"
          stroke="#6f4220"
          strokeWidth="1.2"
          fill="none"
        />
        <path
          d="M70 14C58 4 30 2 16 12C8 18 10 32 22 37C36 42 56 38 70 28Z"
          fill={`url(#${id}-body)`}
        />
        <path
          d="M70 14C58 4 30 2 16 12C8 18 10 32 22 37C36 42 56 38 70 28Z"
          fill={`url(#${id}-scales)`}
        />
        <path
          d="M70 14C58 4 30 2 16 12C8 18 10 32 22 37C36 42 56 38 70 28"
          fill="none"
          stroke="#4a2a14"
          strokeWidth="1.2"
        />
        <path d="M18 30C24 36 34 38 42 36C36 32 26 30 18 30Z" fill="#c4875a" />
        <circle
          cx="30"
          cy="30"
          r="5.2"
          fill="#fff4dc"
          stroke="#4a2a14"
          strokeWidth="1.3"
        />
        <circle cx="29" cy="30.5" r="2.7" fill={ink} />
        <circle cx="28.2" cy="29.4" r="0.9" fill="#fff" />
        <path
          d="M24 25q6-3 12 0"
          stroke="#4a2a14"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M56 10q7-6 12 1"
          fill="#8a5329"
          stroke="#4a2a14"
          strokeWidth="1"
        />
      </g>
      {/* Polo's tail curls down at the far end. */}
      <path
        d="M484 14C468 22 460 36 464 50C468 62 482 64 486 58"
        fill="none"
        stroke={`url(#${id}-body)`}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M484 14C468 22 460 36 464 50C468 62 482 64 486 58"
        fill="none"
        stroke="#4a2a14"
        strokeWidth="14"
        strokeDasharray="1.5 6"
        opacity="0.35"
      />
      {/* The clay track the feet walk along. */}
      <rect y="101" width="480" height="12" fill={`url(#${id}-clay)`} />
      <path
        d="M10 106q20 2 40 0M80 109q30 2 60 0M180 105q24 2 48 0M260 109q40 2 80 0M370 106q30 2 60 0"
        stroke="#a86a34"
        strokeWidth="0.8"
        fill="none"
        opacity="0.6"
      />
      <rect y="98.5" width="480" height="3" fill="#fffaf0" />
      <rect y="113" width="480" height="7" fill="#5d3a22" />
      <rect y="120" width="480" height="140" fill={`url(#${id}-table)`} />
      <path
        d="M0 140q120 6 240 0t240 2M0 180q140 -6 260 2t220 -2M0 222q100 6 220 0t260 4"
        stroke="#5a3820"
        strokeWidth="1"
        fill="none"
        opacity="0.5"
      />
      {sheet && (
        <g>
          <Shadow dy={3} opacity={0.25}>
            <rect
              x={sheet[0]}
              y="124"
              width={sheet[1] - sheet[0]}
              height="130"
              rx="3"
            />
          </Shadow>
          <path
            d={`M${sheet[0]} 124H${sheet[1]}V254${Array.from(
              { length: Math.floor((sheet[1] - sheet[0]) / 12) },
              (_, i) => `L${sheet[1] - (i + 0.5) * 12} ${i % 2 ? 254 : 252}`,
            ).join('')}L${sheet[0]} 254Z`}
            fill={paper}
          />
          <path
            d={`M${sheet[0]} 124H${sheet[1]}`}
            stroke="#e3d3b2"
            strokeWidth="2"
          />
        </g>
      )}
      {children}
    </>
  );
}

/* ---------- Pistons, soles and scales in the cutaway ---------- */

function Piston({
  id,
  x,
  force,
  bottom,
  tag = 'right',
}: {
  id: string;
  x: number;
  force: number;
  bottom: number;
  /** Where the force label sits, or none when another label takes its place. */
  tag?: 'left' | 'right' | 'none';
}) {
  const level = Math.max(2, Math.min(1, force / 360) * 19);
  return (
    <g>
      <rect
        x={x - 3.5}
        y="54"
        width="7"
        height={bottom - 54}
        fill={`url(#${id}-steel)`}
      />
      <rect
        x={x - 13}
        y="29"
        width="26"
        height="27"
        rx="4"
        fill={`url(#${id}-brass)`}
        stroke="#6b4a1e"
        strokeWidth="0.8"
      />
      <rect
        x={x - 13}
        y="33"
        width="26"
        height="2"
        fill="#7d5d20"
        opacity="0.5"
      />
      <rect x={x - 5} y="35" width="10" height="20" rx="2" fill="#2a1d14" />
      <rect
        x={x - 3.5}
        y={54 - level}
        width="7"
        height={level}
        rx="1.5"
        fill="#ffb347"
      />
      <rect x={x - 3.5} y={54 - level} width="7" height="2" fill="#fff0b3" />
      <rect x={x - 15} y="55" width="30" height="4" rx="2" fill="#7d5d20" />
      {/* The force arrow on the rod points straight down. */}
      <path
        d={`M${x} ${bottom - 3}l-6 -8h12z`}
        fill="#e0603a"
        stroke="#9a3a1a"
        strokeWidth="0.6"
      />
      {tag !== 'none' && (
        <Tab
          x={tag === 'right' ? x + 38 : x - 40}
          y={tag === 'right' ? 40 : 64}
          text={`${force} N`}
          fill="#9a3a1a"
          size={11}
        />
      )}
    </g>
  );
}

/** One pangolin scale seen from the side, hanging from (x, y). */
function ScaleSide({
  id,
  x,
  y,
  w,
  h,
  tone = 'on',
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: 'on' | 'back' | 'up' | 'empty';
}) {
  const d = `M${x} ${y}h${w}v${h * 0.45}q${-w / 2} ${h * 0.85} ${-w} 0z`;
  if (tone === 'empty')
    return (
      <path
        d={d}
        fill="#fff4ef"
        stroke={miss}
        strokeWidth="1.4"
        strokeDasharray="2.5 2"
      />
    );
  return (
    <path
      d={d}
      fill={tone === 'back' ? '#c9935e' : `url(#${id}-scale)`}
      stroke="#5a3418"
      strokeWidth="0.9"
      opacity={tone === 'up' ? 0.85 : 1}
    />
  );
}

/** A fan of six hinged slots: `count` lowered, `missing` of them without plates. */
function Fan({
  id,
  x,
  count,
  missing = 0,
  pinned,
}: {
  id: string;
  x: number;
  count: number;
  missing?: number;
  pinned?: boolean;
}) {
  const w = 12;
  const left = x - 3 * w;
  const first = Math.floor((6 - count) / 2);
  return (
    <g>
      <rect
        x={left - 3}
        y="80"
        width={6 * w + 6}
        height="7"
        rx="2.5"
        fill={bronzeDark}
      />
      <rect
        x={left - 3}
        y="80"
        width={6 * w + 6}
        height="2"
        rx="1"
        fill="#a8693a"
      />
      {Array.from({ length: 6 }, (_, i) => {
        const sx = left + i * w;
        const down = i >= first && i < first + count;
        if (down)
          return (
            <ScaleSide
              key={i}
              id={id}
              x={sx}
              y={87}
              w={w}
              h={13}
              tone={i >= first + count - missing ? 'empty' : 'on'}
            />
          );
        // Folded scales swing up beside the sole on their hinges.
        const hinge = i < first ? sx + w : sx;
        return (
          <g key={i} transform={`rotate(${i < first ? 62 : -62} ${hinge} 87)`}>
            <ScaleSide id={id} x={sx} y={87} w={w} h={11} tone="up" />
          </g>
        );
      })}
      {pinned && (
        <path
          d={`M${left - 2} 84h${6 * w + 4}`}
          stroke="#f0d283"
          strokeWidth="1.6"
          strokeDasharray="2 3"
        />
      )}
    </g>
  );
}

/* ---------- The peeled sheet: one panel per print ---------- */

const STATE_WORD: Readonly<Record<PrintState, string>> = {
  faint: 'too faint',
  fill: 'in band',
  spread: 'spread',
  blank: 'blank',
  inked: 'inked',
};
const STATE_FILL: Readonly<Record<PrintState, string>> = {
  faint: '#8a6d3b',
  fill: okGreen,
  spread: miss,
  blank: '#3f7f9a',
  inked: miss,
};

function Panel({
  x,
  w,
  reading,
  tested,
  flagged,
  art,
  stalled,
  motif,
  swell,
  children,
}: {
  x: number;
  w: number;
  motif?: Motif | Extra;
  swell?: number;
  reading: Reading;
  tested: boolean;
  flagged: boolean;
  /** Replaces the motif when a composite picture is drawn across panels. */
  art?: boolean;
  /** The walk stopped before this print. */
  stalled?: boolean;
  children?: ReactNode;
}) {
  const { print } = reading;
  const cx = x + w / 2;
  const state: ArtState = tested && !stalled ? reading.state : 'fresh';
  return (
    <g>
      <rect
        x={x}
        y="128"
        width={w}
        height="124"
        rx="6"
        fill={print.guard ? '#f4f8f7' : '#fffaf0'}
        stroke={flagged ? miss : '#e0cfab'}
        strokeWidth={flagged ? 2.4 : 1}
        strokeDasharray={flagged ? '6 3' : undefined}
      />
      <text
        x={cx}
        y="141"
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        fill={ink}
      >
        {print.label}
      </text>
      {!art && (
        <MotifArt
          motif={motif ?? print.motif}
          state={state}
          x={x + 6}
          y={146}
          w={w - 12}
          h={56}
          swell={swell}
        />
      )}
      {children}
      <Tab
        x={cx}
        y={212}
        text={`${print.guard ? 'keep ' : 'needs '}${bandText(print)}`}
        fill={print.guard ? '#3f7f9a' : '#5a4632'}
        size={11}
        padding={4}
      />
      {tested && !stalled ? (
        <g>
          <text
            x={cx}
            y="231"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={ink}
          >
            {`${reading.force} N ÷ ${reading.area} m²`}
          </text>
          <Tab
            x={cx}
            y={243}
            text={`${reading.pressure} Pa · ${STATE_WORD[reading.state]}`}
            fill={STATE_FILL[reading.state]}
            size={11}
            padding={3}
          />
        </g>
      ) : (
        <text
          x={cx}
          y="236"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={stalled ? miss : '#756549'}
        >
          {stalled ? 'walk paused here' : 'fresh sheet'}
        </text>
      )}
    </g>
  );
}

/* ---------- Ami, the mural artist ---------- */

function Ami({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Shadow dy={3} opacity={0.2}>
        <path d="M-30 96C-30 60 -20 44 0 44C20 44 30 60 30 96Z" />
      </Shadow>
      {/* Smock with paint splashes. */}
      <path d="M-30 96C-30 60 -20 44 0 44C20 44 30 60 30 96Z" fill="#2f7f86" />
      <path
        d="M-10 46L0 62L10 46"
        fill="none"
        stroke="#f3e2c4"
        strokeWidth="3"
      />
      <circle cx="-14" cy="74" r="3" fill="#e0603a" />
      <circle cx="12" cy="82" r="2.4" fill="#f2c94c" />
      <circle cx="-4" cy="88" r="2" fill="#f3e2c4" />
      {/* An arm raised with a brush pointing at the prints. */}
      <path
        d="M-22 60Q-42 52 -50 36"
        fill="none"
        stroke="#2f7f86"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="-51" cy="34" r="5.5" fill="#9a6a45" />
      <path
        d="M-52 32L-66 14"
        stroke="#7a4a2a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M-66 14l-4 -6l5 2z" fill={teal} />
      {/* Head, hair bun and a brush tucked through it. */}
      <rect x="-6" y="34" width="12" height="12" rx="4" fill="#8a5a3a" />
      <ellipse cx="0" cy="22" rx="15" ry="16" fill="#9a6a45" />
      <path
        d="M-15 20Q-14 4 0 4Q14 4 15 20Q8 10 -2 12Q-10 13 -15 20Z"
        fill="#2b1d14"
      />
      <circle cx="9" cy="2" r="7" fill="#2b1d14" />
      <path
        d="M2 -6L18 10"
        stroke="#d9a441"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M-15 16q15-6 30 0"
        fill="none"
        stroke="#e0603a"
        strokeWidth="3"
      />
      <circle cx="-5.5" cy="22" r="1.8" fill={ink} />
      <circle cx="5.5" cy="22" r="1.8" fill={ink} />
      <path
        d="M-4 29q4 3 8 0"
        fill="none"
        stroke={ink}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="-10" cy="27" r="2" fill="#e0603a" opacity="0.5" />
    </g>
  );
}

/* ---------- Composite reliefs for the solved murals ---------- */

function birdPose(bird: Bird) {
  if (bird === 'kingfisher') return { tilt: 16, lift: -2 };
  if (bird === 'heron') return { tilt: -12, lift: 2 };
  return { tilt: 0, lift: 0 };
}

/** One feathered wing reaching left from the shoulder, `span` wide. */
function wingPath(span: number) {
  const S = span;
  return `M0 -3C${-S * 0.3} -15 ${-S * 0.7} -17 ${-S} -11L${-S * 0.84} -5L${-S * 0.97} -1L${-S * 0.8} 3L${-S * 0.88} 8L${-S * 0.62} 8C${-S * 0.4} 10 ${-S * 0.2} 8 0 6Z`;
}

/** The finale's bird, its wings as wide as the scales that printed them. */
function BirdRelief({ id, setup }: { id: string; setup: Setup }) {
  const bird = birdOf(setup);
  const left = 22 + Number(setup.a1) * 20;
  const right = 22 + Number(setup.a3) * 20;
  const { tilt, lift } = birdPose(bird);
  const colour = '#1c5f86';
  const light = '#2f86b4';
  const feathers = (span: number) =>
    [0.32, 0.52, 0.72].map((t) => (
      <path
        key={t}
        d={`M-6 ${1 - t * 3}L${-span * t - 4} ${-9 + t * 6}`}
        stroke={paper}
        strokeWidth="1.3"
        opacity="0.85"
      />
    ));
  return (
    <g clipPath={`url(#${id}-relief)`}>
      <clipPath id={`${id}-relief`}>
        <rect x="30" y="146" width="352" height="62" />
      </clipPath>
      <g transform={`translate(206 ${178 + lift}) rotate(${tilt})`}>
        <path d={wingPath(left)} transform="translate(-10 0)" fill={light} />
        <g transform="translate(-10 0)">{feathers(left)}</g>
        <path
          d={wingPath(right)}
          transform="translate(10 0) scale(-1 1)"
          fill={light}
        />
        <g transform="translate(10 0) scale(-1 1)">{feathers(right)}</g>
        <path
          d={
            bird === 'kite'
              ? 'M-24 2L-42 -7L-36 3L-42 12Z'
              : 'M-24 2L-40 -3L-40 8Z'
          }
          fill={colour}
        />
        <ellipse cx="0" cy="2" rx="25" ry="9.5" fill={colour} />
        {bird === 'heron' ? (
          <g>
            <path
              d="M20 -2Q34 -12 26 -20"
              fill="none"
              stroke={colour}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="27" cy="-22" r="6" fill={colour} />
            <path d="M31 -24L48 -21L31 -19Z" fill="#e8a13a" />
            <circle cx="28" cy="-23.5" r="1.6" fill={paper} />
            <path
              d="M-12 9L-26 22M-6 9L-18 24"
              stroke={colour}
              strokeWidth="2.2"
            />
          </g>
        ) : (
          <g>
            <circle cx="24" cy="-2" r="8" fill={colour} />
            <path
              d={
                bird === 'kingfisher'
                  ? 'M30 -4L50 0L30 2Z'
                  : 'M30 -3L38 -1L30 1Z'
              }
              fill="#e8a13a"
            />
            <circle cx="26" cy="-4" r="1.8" fill={paper} />
          </g>
        )}
        {bird === 'kingfisher' && (
          <ellipse cx="4" cy="6" rx="14" ry="4" fill="#e8a13a" opacity="0.9" />
        )}
        <path
          d="M-14 0q14 5 28 0"
          stroke={paper}
          strokeWidth="1.2"
          fill="none"
          opacity="0.8"
        />
      </g>
    </g>
  );
}

/** The second tail design swaps in a fan or a ring of spray once printed. */
function variantMotif(
  short: string,
  index: number,
  setup: Setup,
  solved: boolean,
): Extra | undefined {
  if (short !== 'l5' || !solved) return undefined;
  const spiral = tailOf(setup) === 'spiral';
  if (index === 1 && !spiral) return 'curl-fan';
  if (index === 2 && spiral) return 'spray-ring';
  return undefined;
}

/** Water ribbons join the three tail prints into one tail. */
function TailJoin({ spiral }: { spiral: boolean }) {
  return (
    <g fill="none" stroke={teal} strokeLinecap="round" opacity="0.9">
      <path d="M128 178C140 172 152 172 166 176" strokeWidth="7" />
      <path
        d={
          spiral
            ? 'M246 172C258 166 272 168 290 176'
            : 'M246 168C260 160 274 160 290 166'
        }
        strokeWidth="6"
      />
    </g>
  );
}

/** The three streams meet in one mouth below the prints. */
function DeltaMouth() {
  return (
    <g fill="none" strokeLinecap="round">
      <path d="M120 206Q206 196 292 206" stroke={teal} strokeWidth="5" />
      <path d="M150 207Q206 201 262 207" stroke="#7fb8c8" strokeWidth="2" />
    </g>
  );
}

/* ---------- Supports drawn after two changed misses ---------- */

function Counters({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={x + (i % 3) * 9 - 9}
          cy={y + Math.floor(i / 3) * 9}
          r="3.6"
          fill="#f2c94c"
          stroke="#8c6a26"
          strokeWidth="0.8"
        />
      ))}
    </g>
  );
}

function SplitBar({
  x,
  y,
  w,
  parts,
  label,
}: {
  x: number;
  y: number;
  w: number;
  parts: number;
  label: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height="10"
        rx="3"
        fill="#f2c94c"
        stroke="#8c6a26"
      />
      {Array.from({ length: parts - 1 }, (_, i) => (
        <line
          key={i}
          x1={x + ((i + 1) * w) / parts}
          y1={y - 2}
          x2={x + ((i + 1) * w) / parts}
          y2={y + 12}
          stroke="#5a3418"
          strokeWidth="1.4"
        />
      ))}
      <text
        x={x + w / 2}
        y={y + 8.5}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#5a3418"
      >
        {label}
      </text>
    </g>
  );
}

/* ---------- Rubbing scenes: one sole, its underside and the peel ---------- */

const PLAN_COLS = 4;
const PLAN_ROWS = 2;
/** Frame cells fill lowered scales first, then raised scales, then bare clay. */
function frameOrder(data: RubData): [number, number][] {
  const cells: [number, number][] = [];
  const pad = (c: number, r: number) => c < data.cols && r < data.rows;
  for (const want of ['down', 'up', 'clay'] as const)
    for (let r = 0; r < PLAN_ROWS; r += 1)
      for (let c = 0; c < PLAN_COLS; c += 1) {
        const kind = !pad(c, r) ? 'clay' : isRaised(data, c, r) ? 'up' : 'down';
        if (kind === want) cells.push([c, r]);
      }
  return cells;
}

function RubbingScene({ id, props }: { id: string; props: SceneProps }) {
  const { level, setup, outcome, supported, onSet } = props;
  const truth = rubbing(level);
  const data = truth.data;
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const area = Number(setup.area);
  const dial = Number(setup.pressure);
  const order = frameOrder(data);
  const framed = new Set(order.slice(0, area).map(([c, r]) => `${c},${r}`));
  const x = 108;
  const sw = 24;
  const padLeft = x - (data.cols * sw) / 2;
  const two = data.forces.length === 2;
  // The plan of the sole, seen from below.
  const cell = 40;
  const gx = 58;
  const gy = 148;
  let number = 0;
  const numbers = new Map<string, number>();
  for (let r = 0; r < data.rows; r += 1)
    for (let c = 0; c < data.cols; c += 1)
      if (!isRaised(data, c, r)) numbers.set(`${c},${r}`, (number += 1));
  // The peel: marks in the same layout, smaller.
  const pc = 38;
  const px = 358 - (PLAN_COLS * pc) / 2;
  const py = 150;
  const dialState: PrintState =
    dial > truth.pressure ? 'faint' : dial < truth.pressure ? 'spread' : 'fill';
  const frameNote =
    area === truth.area
      ? 'frame matches the marks'
      : area < truth.area
        ? 'frame misses marked squares'
        : 'frame covers clean squares';
  const dialNote =
    dialState === 'fill'
      ? 'dial matches: motif clear'
      : dialState === 'faint'
        ? 'dial too high: print faint'
        : 'dial too low: ink spread';
  const angle = 180 - ((dial - 10) / 230) * 180;
  const rad = (angle * Math.PI) / 180;
  return (
    <Studio id={id} sheet={null}>
      {/* Pistons share one rigid shoe. */}
      {data.forces.map((force, i) => (
        <Piston
          key={i}
          id={id}
          x={two ? x + (i ? 20 : -20) : x}
          force={force}
          bottom={80}
          tag={two && i === 0 ? 'left' : 'right'}
        />
      ))}
      <rect
        x={padLeft - 6}
        y="78"
        width={data.cols * sw + 12}
        height="8"
        rx="3"
        fill={bronzeDark}
      />
      <rect
        x={padLeft - 6}
        y="78"
        width={data.cols * sw + 12}
        height="2"
        rx="1"
        fill="#a8693a"
      />
      {/* Back row first, offset, so the front row hides most of it. */}
      {data.rows > 1 &&
        Array.from({ length: data.cols }, (_, c) => (
          <ScaleSide
            key={`b${c}`}
            id={id}
            x={padLeft + c * sw + 6}
            y={isRaised(data, c, 1) ? 80 : 84}
            w={sw}
            h={isRaised(data, c, 1) ? 8 : 13}
            tone="back"
          />
        ))}
      {Array.from({ length: data.cols }, (_, c) => (
        <g key={`f${c}`}>
          <ScaleSide
            id={id}
            x={padLeft + c * sw}
            y={isRaised(data, c, 0) ? 82 : 86}
            w={sw}
            h={isRaised(data, c, 0) ? 8 : 13}
          />
          {isRaised(data, c, 0) && (
            <rect
              x={padLeft + c * sw + 2}
              y="91"
              width={sw - 4}
              height="7"
              fill={`url(#${id}-hatch)`}
            />
          )}
        </g>
      ))}
      {/* The side window: a close look at the gap under a raised scale. */}
      <g transform="translate(214 60)">
        <circle r="21" fill="#fffaf0" stroke="#5a3418" strokeWidth="2.4" />
        <clipPath id={`${id}-window`}>
          <circle r="19.5" />
        </clipPath>
        <g clipPath={`url(#${id}-window)`}>
          <rect x="-22" y="8" width="44" height="14" fill="#d79a5c" />
          <rect x="-22" y="6" width="44" height="3" fill="#fffaf0" />
          {data.raised.length ? (
            <>
              <path
                d="M-16 -12h14v5q-7 10 -14 0z"
                fill="#c9935e"
                stroke="#5a3418"
              />
              <path
                d="M2 -6h14v5q-7 10 -14 0z"
                fill="#e3a768"
                stroke="#5a3418"
              />
              <path
                d="M-15 -2v8M-3 -2v8"
                stroke={miss}
                strokeWidth="1.2"
                strokeDasharray="2 1.5"
              />
            </>
          ) : (
            <>
              <path
                d="M-16 -6h14v5q-7 10 -14 0z"
                fill="#e3a768"
                stroke="#5a3418"
              />
              <path
                d="M-2 -6h14v5q-7 10 -14 0z"
                fill="#c9935e"
                stroke="#5a3418"
              />
            </>
          )}
        </g>
        <line
          x1="-15"
          y1="17"
          x2="-34"
          y2="24"
          stroke="#5a3418"
          strokeWidth="1.4"
        />
      </g>
      <Tab
        x={214}
        y={90}
        text={data.raised.length ? data.gap : 'back row'}
        fill="#5a3418"
        size={11}
        padding={3}
      />

      {/* Sole from below, with the measuring frame. */}
      <g>
        <Shadow dy={3} opacity={0.25}>
          <rect x="10" y="124" width="226" height="130" rx="8" />
        </Shadow>
        <rect x="10" y="124" width="226" height="130" rx="8" fill={paper} />
        <text x="18" y="140" fontSize="12" fontWeight="800" fill={ink}>
          Sole from below
        </text>
        <Tab x={192} y={136} text={`frame ${area} m²`} fill={teal} size={11} />
        {Array.from({ length: PLAN_ROWS }, (_, r) => (
          <text
            key={r}
            x="16"
            y={gy + r * cell + cell / 2 + 4}
            fontSize="11"
            fontWeight="700"
            fill="#6a5a44"
          >
            {r === 0 ? 'front' : 'back'}
          </text>
        ))}
        {Array.from({ length: PLAN_ROWS }, (_, r) =>
          Array.from({ length: PLAN_COLS }, (_, c) => {
            const cx = gx + c * cell;
            const cy = gy + r * cell;
            const onPad = c < data.cols && r < data.rows;
            const up = onPad && isRaised(data, c, r);
            const key = `${c},${r}`;
            const index = order.findIndex(([oc, or]) => oc === c && or === r);
            return (
              <g
                key={key}
                onClick={solved ? undefined : () => onSet('area', index + 1)}
                style={solved ? undefined : { cursor: 'pointer' }}
              >
                {!onPad && (
                  <rect
                    x={cx + 3}
                    y={cy + 3}
                    width={cell - 6}
                    height={cell - 6}
                    rx="5"
                    fill="#f1e4c8"
                    stroke="#d8c6a2"
                    strokeDasharray="3 3"
                  />
                )}
                {onPad && !up && (
                  <g>
                    <path
                      d={`M${cx + 3} ${cy + 3}h${cell - 6}v${cell * 0.45}q${-(cell - 6) / 2} ${cell * 0.62} ${-(cell - 6)} 0z`}
                      fill={`url(#${id}-scale)`}
                      stroke="#5a3418"
                    />
                    <path
                      d={`M${cx + 9} ${cy + 10}q${(cell - 18) / 2} 8 ${cell - 18} 0M${cx + 9} ${cy + 18}q${(cell - 18) / 2} 8 ${cell - 18} 0`}
                      fill="none"
                      stroke="#f2c38a"
                      strokeWidth="1"
                      opacity="0.7"
                    />
                    <text
                      x={supported ? cx + 10 : cx + cell / 2}
                      y={supported ? cy + 15 : cy + cell / 2 + 3}
                      textAnchor="middle"
                      fontSize={supported ? 11 : 12}
                      fontWeight="800"
                      fill="#3b2414"
                    >
                      {numbers.get(key)}
                    </text>
                  </g>
                )}
                {up && (
                  <g>
                    <rect
                      x={cx + 3}
                      y={cy + 3}
                      width={cell - 6}
                      height={cell - 6}
                      rx="5"
                      fill="#efe6d2"
                      stroke="#9c8a6a"
                    />
                    <rect
                      x={cx + 3}
                      y={cy + 3}
                      width={cell - 6}
                      height={cell - 6}
                      rx="5"
                      fill={`url(#${id}-hatch)`}
                      opacity="0.6"
                    />
                    <text
                      x={cx + cell / 2}
                      y={cy + cell / 2 + 4}
                      textAnchor="middle"
                      fontSize={fitSize([data.gap], 10, cell - 11)}
                      fontWeight="800"
                      fill="#5a4632"
                    >
                      {data.gap}
                    </text>
                  </g>
                )}
                {framed.has(key) && (
                  <rect
                    x={cx + 1}
                    y={cy + 1}
                    width={cell - 2}
                    height={cell - 2}
                    rx="6"
                    fill={teal}
                    fillOpacity="0.14"
                    stroke={teal}
                    strokeWidth="2.4"
                    strokeDasharray="6 3"
                  />
                )}
              </g>
            );
          }),
        )}
        {supported && (
          <g>
            {data.mode === 'rubbing' &&
              (level.id.endsWith('-l1') || level.id.endsWith('-l6')) &&
              [...numbers.keys()].map((key) => {
                const [c, r] = key.split(',').map(Number);
                return (
                  <Counters
                    key={key}
                    x={gx + c * cell + cell / 2}
                    y={gy + r * cell + 17}
                    n={truth.force / 10 / truth.area}
                  />
                );
              })}
            {level.id.endsWith('-l3') &&
              order
                .slice(0, truth.area)
                .map(([c, r]) => (
                  <rect
                    key={`${c}${r}`}
                    x={gx + c * cell + 3}
                    y={gy + r * cell + 3}
                    width={cell - 6}
                    height={cell - 6}
                    rx="5"
                    fill={`url(#${id}-crayon)`}
                  />
                ))}
            {level.id.endsWith('-r1') && (
              <SplitBar
                x={gx}
                y={gy + 2 * cell + 2}
                w={truth.area * cell}
                parts={truth.area}
                label={`${truth.force} N`}
              />
            )}
            <Tab
              x={124}
              y={
                level.id.endsWith('-r1')
                  ? gy + 2 * cell + 21
                  : gy + 2 * cell + 13
              }
              text={
                level.id.endsWith('-r1')
                  ? 'one bar shared by the touching scales'
                  : level.id.endsWith('-l3')
                    ? 'rubbing: only touching scales mark'
                    : `${truth.force / 10} counters of 10 N shared out`
              }
              fill="#8c6a26"
              size={11}
              padding={3}
            />
          </g>
        )}
      </g>

      {/* The pressure dial. */}
      <g>
        <Shadow dy={3} opacity={0.25}>
          <rect x="244" y="44" width="228" height="76" rx="8" />
        </Shadow>
        <rect x="244" y="44" width="228" height="76" rx="8" fill={paper} />
        <text x="252" y="60" fontSize="12" fontWeight="800" fill={ink}>
          Pressure dial
        </text>
        <path
          d="M262 112a42 42 0 0 1 84 0"
          fill="none"
          stroke="#e3d3b2"
          strokeWidth="9"
        />
        <path
          d={`M262 112a42 42 0 0 1 ${42 - Math.cos(rad) * 42} ${-Math.sin(rad) * 42}`}
          fill="none"
          stroke="#e89a3a"
          strokeWidth="9"
        />
        {Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI - (i / 8) * Math.PI;
          return (
            <line
              key={i}
              x1={304 + Math.cos(a) * 34}
              y1={112 - Math.sin(a) * 34}
              x2={304 + Math.cos(a) * 29}
              y2={112 - Math.sin(a) * 29}
              stroke="#6a5a44"
              strokeWidth="1.4"
            />
          );
        })}
        <line
          x1="304"
          y1="112"
          x2={304 + Math.cos(rad) * 32}
          y2={112 - Math.sin(rad) * 32}
          stroke={ink}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="304" cy="112" r="4.5" fill={ink} />
        <text x="252" y="117" fontSize="11" fontWeight="700" fill="#6a5a44">
          10
        </text>
        <text
          x="356"
          y="117"
          textAnchor="end"
          fontSize="11"
          fontWeight="700"
          fill="#6a5a44"
        >
          240
        </text>
        <text
          x="420"
          y="94"
          textAnchor="middle"
          fontSize="24"
          fontWeight="800"
          fill={ink}
        >
          {`${dial} Pa`}
        </text>
        <text
          x="420"
          y="110"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#6a5a44"
        >
          plate calibration
        </text>
      </g>

      {/* The peeled strip. */}
      <g>
        <Shadow dy={3} opacity={0.25}>
          <rect x="244" y="124" width="228" height="130" rx="8" />
        </Shadow>
        <rect x="244" y="124" width="228" height="130" rx="8" fill={paper} />
        <text x="252" y="140" fontSize="12" fontWeight="800" fill={ink}>
          {tested ? 'Peeled strip' : 'Fresh strip'}
        </text>
        {Array.from({ length: PLAN_ROWS }, (_, r) =>
          Array.from({ length: PLAN_COLS }, (_, c) => {
            const onPad = c < data.cols && r < data.rows;
            const mark = tested && onPad && !isRaised(data, c, r);
            return (
              <g key={`${c},${r}`}>
                <rect
                  x={px + c * pc + 2}
                  y={py + r * pc + 2}
                  width={pc - 4}
                  height={pc - 4}
                  rx="4"
                  fill={mark ? '#e3cfa6' : '#f6ecd6'}
                  stroke={tested ? '#d8c6a2' : '#e6d8bb'}
                  strokeDasharray={tested ? undefined : '3 3'}
                />
                {mark && (
                  <rect
                    x={px + c * pc + 2}
                    y={py + r * pc + 2}
                    width={pc - 4}
                    height={pc - 4}
                    rx="4"
                    fill={`url(#${id}-crayon)`}
                  />
                )}
                {tested && framed.has(`${c},${r}`) && (
                  <rect
                    x={px + c * pc}
                    y={py + r * pc}
                    width={pc}
                    height={pc}
                    rx="5"
                    fill="none"
                    stroke={teal}
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                )}
              </g>
            );
          }),
        )}
        <MotifArt
          motif={data.motif}
          state={tested ? dialState : 'fresh'}
          x={px + 2}
          y={py + 2}
          w={data.cols * pc - 4}
          h={data.rows * pc - 4}
        />
        {tested ? (
          <g>
            <text
              x="358"
              y="236"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill={area === truth.area ? okGreen : miss}
            >
              {frameNote}
            </text>
            <text
              x="358"
              y="250"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill={dialState === 'fill' ? okGreen : miss}
            >
              {dialNote}
            </text>
          </g>
        ) : (
          <text
            x="358"
            y="242"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#756549"
          >
            walk the print to take a rubbing
          </text>
        )}
      </g>
      {solved && (
        <Tab
          x={408}
          y={136}
          text={`mounted: ${data.motif}`}
          fill={okGreen}
          size={11}
        />
      )}
    </Studio>
  );
}

/* ---------- Stride and mural scenes ---------- */

const MURAL_X = [86, 206, 326];
const STRIDE_X = [118, 288];

/** Which panel the feedback is about, so its border can be marked. */
function flaggedPrint(
  levelId: string,
  misconception: string | null,
  list: Reading[],
): number[] {
  if (!misconception) return [];
  if (misconception === 'clay-bonus-outer') return [0, 2];
  const fixed: Record<string, number> = {
    'clay-l4-weak': 1,
    'clay-l7-equal': 1,
    'clay-l8-five': 2,
    'clay-r3-centre': 1,
  };
  if (misconception in fixed) return [fixed[misconception]];
  const n = /-(\d)$/.exec(misconception);
  if (n) return [Number(n[1]) - 1];
  if (misconception.startsWith('rack')) return [];
  const first = list.findIndex(
    (item) => item.state !== 'fill' && item.state !== 'blank',
  );
  return first >= 0 && levelId ? [first] : [];
}

/** Plates each foot actually holds, taken from the rack in walking order. */
function allocate(setup: Setup) {
  let left = STOCK;
  return [1, 2, 3].map((n) => {
    const want = Number(setup[`a${n}`]);
    const got = Math.max(0, Math.min(want, left));
    left -= got;
    return { want, got, missing: want - got };
  });
}

function Rack({ setup }: { setup: Setup }) {
  const used = plates(setup);
  const onRack = Math.max(0, STOCK - used);
  const x0 = 404;
  const y0 = 52;
  return (
    <g>
      <Shadow dy={3} opacity={0.25}>
        <rect x={x0 - 6} y={y0 - 4} width="76" height="74" rx="6" />
      </Shadow>
      <rect
        x={x0 - 6}
        y={y0 - 4}
        width="76"
        height="74"
        rx="6"
        fill="#8a5a37"
        stroke="#5a3820"
      />
      <rect x={x0 - 6} y={y0 - 4} width="76" height="5" rx="2" fill={brass} />
      <text
        x={x0 + 26}
        y={y0 - 8}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#5a3418"
      >
        plate rack
      </text>
      {Array.from({ length: STOCK }, (_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = x0 + col * 16;
        const y = y0 + row * 15;
        const full = i < onRack;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y + 2}
              width="12"
              height="11"
              rx="2.5"
              fill="#4a2a14"
            />
            {full && (
              <path
                d={`M${x + 0.5} ${y + 2.5}h11v5q-5.5 8 -11 0z`}
                fill="#e3a768"
                stroke="#5a3418"
                strokeWidth="0.7"
              />
            )}
          </g>
        );
      })}
      <Tab
        x={x0 + 26}
        y={y0 + 58}
        text={
          used === STOCK
            ? 'rack empty'
            : used < STOCK
              ? `${onRack} on rack`
              : `${used - STOCK} short`
        }
        fill={used === STOCK ? okGreen : used < STOCK ? '#8a6d3b' : miss}
        size={11}
        padding={3}
      />
    </g>
  );
}

function WalkScene({
  id,
  props,
  data,
}: {
  id: string;
  props: SceneProps;
  data: WalkData;
}) {
  const { level, setup, outcome, misconception, supported } = props;
  const list = readings(level, setup);
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const mural = data.mode === 'mural';
  const xs = mural ? MURAL_X : STRIDE_X;
  const pw = mural ? 116 : 160;
  const alloc = mural ? allocate(setup) : null;
  const overdrawn = mural && plates(setup) > STOCK;
  // An overdrawn walk pauses at the first foot that is missing a plate.
  const stallAt =
    overdrawn && alloc ? alloc.findIndex((a) => a.missing > 0) : -1;
  const flagged =
    tested && !solved ? flaggedPrint(level.id, misconception, list) : [];
  const short = level.id.slice('clayback-parade-'.length);
  const composite = solved && short === 'l8';
  const sheet: [number, number] = [14, mural ? 390 : 382];
  const strideLock = data.mode === 'stride' ? data.lock : null;
  return (
    <Studio
      id={id}
      sheet={sheet}
      lanterns={
        mural
          ? [
              [166, 50, '#e89a3a'],
              [286, 56, '#e0603a'],
            ]
          : [
              [210, 52, '#e89a3a'],
              [372, 56, '#e0603a'],
            ]
      }
    >
      {list.map((item, i) => (
        <g key={i}>
          <Piston id={id} x={xs[i]} force={item.force} bottom={80} />
          <Fan
            id={id}
            x={xs[i]}
            count={item.area}
            missing={alloc ? alloc[i].missing : 0}
            pinned={strideLock === 'area'}
          />
          <Tab
            x={xs[i] + 38}
            y={62}
            text={`${item.area} m²`}
            fill={strideLock === 'area' ? '#5a3418' : teal}
            size={11}
          />
        </g>
      ))}
      {mural && <Rack setup={setup} />}
      {list.map((item, i) => (
        <Panel
          key={i}
          x={xs[i] - pw / 2}
          w={pw}
          reading={item}
          tested={tested}
          flagged={flagged.includes(i)}
          art={composite}
          stalled={stallAt >= 0 && i >= stallAt}
          motif={variantMotif(short, i, setup, solved)}
          swell={short === 'r3' && tested ? (item.area - 1) * 1.6 : 0}
        >
          {supported && !solved && (
            <WalkSupport
              id={id}
              short={short}
              index={i}
              item={item}
              x={xs[i] - pw / 2}
              w={pw}
              setup={setup}
            />
          )}
        </Panel>
      ))}
      {composite && <BirdRelief id={id} setup={setup} />}
      {solved && short === 'l5' && (
        <TailJoin spiral={tailOf(setup) === 'spiral'} />
      )}
      {solved && short === 'r3' && <DeltaMouth />}
      {solved && short === 'l7' && (
        <path
          d="M178 176q10-6 20 0t20 0t20 0"
          fill="none"
          stroke={teal}
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.9"
        />
      )}
      {supported && !solved && short === 'l5' && (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <rect
              key={i}
              x={262 + (i % 2) * 6}
              y={132 + i * 9}
              width="10"
              height="7"
              rx="2"
              fill="none"
              stroke="#8c6a26"
              strokeDasharray="2 1.5"
            />
          ))}
        </g>
      )}
      {mural && stallAt >= 0 && tested && (
        <Tab
          x={xs[stallAt]}
          y={120}
          text="a plate is missing"
          fill={miss}
          size={11}
        />
      )}
      {solved && (
        <Tab
          x={(sheet[0] + sheet[1]) / 2}
          y={121}
          text={
            short === 'l8'
              ? `mounted: ${birdOf(setup)} relief`
              : `mounted on the float`
          }
          fill={okGreen}
          size={11}
        />
      )}
      <Ami x={mural ? 448 : 440} y={mural ? 152 : 150} />
      {!mural && (
        <g>
          <Tab x={432} y={44} text="walk →" fill="#5a3418" size={11} />
          <Tab
            x={432}
            y={64}
            text={strideLock === 'area' ? 'fans pinned' : 'push locked'}
            fill="#fffaf0"
            color="#5a3418"
            size={11}
          />
        </g>
      )}
    </Studio>
  );
}

function WalkSupport({
  id,
  short,
  index,
  item,
  x,
  w,
  setup,
}: {
  id: string;
  short: string;
  index: number;
  item: Reading;
  x: number;
  w: number;
  setup: Setup;
}) {
  const cx = x + w / 2;
  /** A pale card behind the support so it reads over the sketch. */
  const card = (top: number) => (
    <rect
      x={x + 5}
      y={top}
      width={w - 10}
      height={202 - top}
      rx="5"
      fill="#fffaf0"
      opacity="0.9"
      stroke="#e9d9b6"
    />
  );
  const arrows = (count: number, gone = -1, plates = false) =>
    Array.from({ length: count }, (_, k) => {
      const ax = cx + (k - (count - 1) / 2) * 26;
      return (
        <g key={k} opacity={k === gone ? 0.35 : 1}>
          <path d={`M${ax} 182v9`} stroke="#e0603a" strokeWidth="3" />
          <path d={`M${ax} 196l-5 -6h10z`} fill="#e0603a" />
          {plates && (
            <rect
              x={ax - 9}
              y="197"
              width="18"
              height="4"
              rx="1"
              fill={bronze}
            />
          )}
          {k === gone && (
            <path
              d={`M${ax - 9} 182l18 19M${ax + 9} 182l-18 19`}
              stroke={miss}
              strokeWidth="2"
            />
          )}
        </g>
      );
    });
  if (short === 'l2')
    return (
      <g>
        {card(178)}
        <SplitBar
          x={x + 14}
          y={186}
          w={w - 28}
          parts={item.area}
          label="120 N"
        />
      </g>
    );
  if (short === 'l4')
    return (
      <g>
        {card(166)}
        <text
          x={cx}
          y="178"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill="#9a3a1a"
        >
          {`${item.force} N in three equal parts`}
        </text>
        {arrows(3, -1, true)}
      </g>
    );
  if (short === 'l7')
    return (
      <g>
        {card(176)}
        {(index === 0 ? [0] : [-1, 1]).map((k) => (
          <Tab
            key={k}
            x={cx + k * 40}
            y={190}
            text="120 N, 2 m²"
            fill="#8c6a26"
            size={11}
            padding={2}
          />
        ))}
      </g>
    );
  if (short === 'r2')
    return (
      <g>
        {card(166)}
        <text
          x={cx}
          y="178"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill="#9a3a1a"
        >
          one arrow = 60 N
        </text>
        {arrows(3, index === 1 ? 2 : -1, true)}
      </g>
    );
  if (short === 'l8') {
    const valid = [
      [3, 4],
      [4, 6],
      [2, 4],
    ][index];
    const cw = (w - 20) / 6;
    return (
      <g>
        {card(186)}
        {Array.from({ length: 6 }, (_, k) => {
          const chosen = k + 1 === Number(setup[`a${index + 1}`]);
          return (
            <rect
              key={k}
              x={x + 10 + k * cw}
              y="190"
              width={cw - 2}
              height="9"
              rx="2"
              fill={
                k + 1 >= valid[0] && k + 1 <= valid[1] ? '#9fd3b4' : '#efe6d2'
              }
              stroke={chosen ? ink : '#c9b896'}
              strokeWidth={chosen ? 2 : 1}
            />
          );
        })}
      </g>
    );
  }
  if (short === 'r3')
    return (
      <g>
        {card(170)}
        <text
          x={cx}
          y="192"
          textAnchor="middle"
          fontSize="16"
          fontWeight="800"
          fill="#9a3a1a"
        >
          {bandText(item.print)}
        </text>
      </g>
    );
  if (short === 'bonus' && item.print.guard)
    return (
      <rect
        x={x + 6}
        y="146"
        width={w - 12}
        height="56"
        rx="4"
        fill={`url(#${id}-guard)`}
        opacity="0.6"
      />
    );
  return null;
}

export function Scene(props: SceneProps) {
  const id = useSvgId('clay');
  const data = clayData(props.level);
  if (data.mode === 'rubbing') return <RubbingScene id={id} props={props} />;
  return <WalkScene id={id} props={props} data={data} />;
}

/* ---------- 3D: Polo walking the print studio ---------- */

const C = {
  body: '#b8763e',
  bodyDark: '#7d4a22',
  plate: '#d08d4e',
  brass: '#c9a14a',
  steel: '#b9c3cc',
  clay: '#d39a5e',
  paper: '#fbf4e4',
  wood: '#8a5a37',
  woodDark: '#5d3a22',
  grass: '#8fae5c',
  river: '#5f9fa4',
};

/** The riverside boardwalk, the far bank with palms and lanterns. */
function setting3(): Solid[] {
  const s: Solid[] = [
    box3([0, -0.09, 0.6], [9.5, 0.12, 4.6], '#8a9a60', { rough: 0.95 }),
    box3([0, -0.05, -2.3], [9.5, 0.06, 1.6], '#4f8f98', {
      rough: 0.12,
      metal: false,
    }),
    box3([0, -0.02, -2.3], [9.5, 0.01, 1.6], '#7fb8bb', {
      clear: 0.55,
      rough: 0.05,
    }),
    box3([0, 0.02, -3.5], [9.5, 0.18, 1.0], '#7f9a54', { rough: 0.95 }),
  ];
  // A low sun and soft hills beyond the far bank.
  s.push(
    ball3([-7, 3.2, -14], 2.4, '#fff0c8', { glow: 1 }),
    ball3([-4.5, -0.2, -7], 1, '#c99a7a', { size: [7, 2.2, 2] }),
    ball3([3.5, -0.3, -8], 1, '#d4a585', { size: [9, 2.6, 2] }),
  );
  // Boardwalk planks under the clay track.
  for (let i = 0; i < 7; i += 1)
    s.push(
      box3(
        [0, -0.005, -0.45 + i * 0.2],
        [6.4, 0.05, 0.19],
        i % 2 ? '#9a6a43' : '#a8774d',
        {
          rough: 0.8,
        },
      ),
    );
  // Palms on the far bank.
  for (const [x, z, h] of [
    [-3.6, -3.4, 1.7],
    [-1.4, -3.6, 2.0],
    [2.9, -3.3, 1.8],
    [4.2, -3.5, 1.5],
  ] as const) {
    s.push(
      stick([x, 0.1, z], [x + 0.14, h, z], 0.08, '#8a6a4a', { rough: 0.9 }),
    );
    for (let k = 0; k < 5; k += 1) {
      const a = (k * Math.PI * 2) / 5 + 0.4;
      s.push({
        shape: 'capsule',
        at: [x + 0.14 + Math.cos(a) * 0.34, h - 0.08, z + Math.sin(a) * 0.34],
        size: [0.16, 0.78, 0.05],
        color: k % 2 ? '#4f8a4a' : '#3f7a44',
        turn: [(-a * 180) / Math.PI, 0, 72],
      });
    }
  }
  // Paper lanterns on posts along the parade route.
  for (const x of [-3.0, 3.0]) {
    const hang = x + (x < 0 ? 0.28 : -0.28);
    s.push(
      stick([x, 0, 1.1], [x, 1.35, 1.1], 0.05, '#4a3324'),
      stick([x, 1.33, 1.1], [hang, 1.33, 1.1], 0.03, '#4a3324'),
      ball3([hang, 1.12, 1.1], 1, '#f08a3c', {
        size: [0.22, 0.28, 0.22],
        glow: 0.75,
      }),
      disc3([hang, 1.27, 1.1], 0.12, 0.03, '#5a3418'),
      disc3([hang, 0.97, 1.1], 0.12, 0.03, '#5a3418'),
    );
  }
  return s;
}

/** Polo's armoured body, head and tail arching over the track. */
function polo3(): Solid[] {
  const s: Solid[] = [];
  const cy = 1.62;
  const body = [4.3, 1.0, 1.25] as const;
  s.push(
    ball3([0, cy, -0.05], 1, '#5e3519', { size: [...body], rough: 0.7 }),
    ball3([0, cy - 0.22, -0.05], 1, '#4a2a14', {
      size: [4.0, 0.62, 1.05],
      rough: 0.8,
    }),
  );
  // Shingled scale plates in rows over the back, each a flattened leaf.
  const rows = [
    { angle: 0, count: 10 },
    { angle: 34, count: 10 },
    { angle: -34, count: 10 },
    { angle: 62, count: 9 },
    { angle: -62, count: 9 },
  ];
  rows.forEach(({ angle, count }, row) => {
    const a = (angle * Math.PI) / 180;
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5 + (row % 2) * 0.5) / (count + 0.5);
      const x = -body[0] / 2 + 0.25 + t * (body[0] - 0.5);
      const shrink = Math.sqrt(Math.max(0, 1 - (x / (body[0] / 2)) ** 2));
      const ry = (body[1] / 2) * shrink;
      const rz = (body[2] / 2) * shrink;
      s.push({
        shape: 'sphere',
        at: [x, cy + Math.cos(a) * ry * 1.0, -0.05 + Math.sin(a) * rz * 1.0],
        size: [
          0.5 * Math.max(0.55, shrink),
          0.09,
          0.42 * Math.max(0.55, shrink),
        ],
        color:
          (i + row) % 3 === 0
            ? '#a8672f'
            : (i + row) % 3 === 1
              ? '#94572a'
              : '#b9773c',
        turn: [0, -angle, -12],
        metal: true,
        rough: 0.5,
      });
    }
  });
  // The head: a small scaled crown and a long tapering snout.
  s.push(
    ball3([-2.3, 1.48, -0.05], 1, '#8a5329', { size: [0.72, 0.62, 0.62] }),
    ball3([-2.28, 1.66, -0.05], 1, '#b8763e', {
      size: [0.6, 0.3, 0.56],
      metal: true,
      rough: 0.4,
    }),
    {
      shape: 'cylinder',
      at: [-2.86, 1.22, -0.05],
      size: [0.34, 0.75, 0.34],
      color: '#9a6844',
      taper: 0.3,
      turn: [0, 0, 62],
    },
    ball3([-3.2, 1.04, -0.05], 0.09, '#3b2414'),
    ball3([-2.48, 1.56, 0.2], 0.16, '#fff4dc'),
    ball3([-2.52, 1.56, 0.265], 0.085, '#172b3a', { rough: 0.15 }),
    ball3([-2.2, 1.78, 0.18], 0.13, '#6f4220', { size: [0.09, 0.16, 0.13] }),
  );
  // The tail sweeps down to the boardwalk in shrinking armoured rings.
  for (let i = 0; i < 6; i += 1) {
    const t = i / 5;
    const d = 0.62 - t * 0.36;
    s.push(
      ball3(
        [2.25 + t * 0.95, 1.45 - t * 1.15, -0.05 - t * 0.12],
        1,
        i % 2 ? '#c98a4a' : '#8a5329',
        {
          size: [d, d * 0.9, d],
          metal: i % 2 === 1,
          rough: 0.45,
        },
      ),
    );
  }
  // Riveted hangers carry the overhead rail under the belly.
  s.push(
    box3([0, 1.0, 0.15], [4.6, 0.08, 0.12], C.brass, {
      metal: true,
      rough: 0.25,
    }),
  );
  for (const x of [-2.0, -1.0, 0, 1.0, 2.0])
    s.push(
      stick([x, 1.0, 0.15], [x, 1.2, 0.0], 0.05, '#7d5d20', { metal: true }),
    );
  return s;
}

const SCALE = 0.16;
/** The clay track runs along x; feet stand at its back edge, prints lie in front. */
const TRACK_Z = 0.15;
const FOOT_Z = 0.02;
const PRINT_Z = 0.36;
const PAPER_Y = 0.086;

/** A piston hanging from the rail, with a glowing load gauge in a glass sleeve. */
function piston3(x: number, force: number, z = FOOT_Z, width = 0.2): Solid[] {
  const gauge = 0.04 + (Math.min(force, 360) / 360) * 0.24;
  return [
    disc3([x, 0.78, z], width, 0.3, '#e9eef2', { clear: 0.6, rough: 0.08 }),
    disc3([x, 0.645 + gauge / 2, z], width * 0.5, gauge, '#ffb347', {
      glow: 0.9,
    }),
    disc3([x, 0.945, z], width + 0.04, 0.05, C.brass, {
      metal: true,
      rough: 0.25,
    }),
    disc3([x, 0.625, z], width + 0.04, 0.05, C.brass, {
      metal: true,
      rough: 0.25,
    }),
    disc3([x, 0.45, z], 0.06, 0.32, C.steel, { metal: true, rough: 0.18 }),
    stick([x, 0.97, z], [x, 1.0, TRACK_Z], 0.05, '#7d5d20', { metal: true }),
  ];
}

/** A sole of six hinged slots: `scales` lowered onto the paper, the rest folded up. */
function foot3(x: number, force: number, scales: number, missing = 0): Solid[] {
  const s: Solid[] = [
    ...piston3(x, force),
    box3([x, 0.29, FOOT_Z], [6 * SCALE + 0.06, 0.06, 0.24], '#5d3418', {
      metal: true,
      rough: 0.5,
    }),
  ];
  const first = Math.floor((6 - scales) / 2);
  for (let i = 0; i < 6; i += 1) {
    const sx = x - 2.5 * SCALE + i * SCALE;
    const down = i >= first && i < first + scales;
    const empty = down && i >= first + scales - missing;
    if (empty)
      s.push(
        box3([sx, 0.17, FOOT_Z], [SCALE - 0.02, 0.15, 0.2], '#e0603a', {
          clear: 0.7,
          glow: 0.35,
        }),
      );
    else if (down)
      s.push({
        shape: 'cylinder',
        at: [sx, 0.175, FOOT_Z],
        size: [SCALE - 0.012, 0.17, 0.2],
        color: i % 2 ? '#c98a4a' : '#b8763e',
        taper: 1.25,
        sides: 6,
        metal: true,
        rough: 0.36,
      });
    else
      s.push({
        shape: 'box',
        at: [sx + (i < first ? 0.04 : -0.04), 0.31, FOOT_Z],
        size: [SCALE - 0.02, 0.15, 0.17],
        color: '#8a5329',
        turn: [0, 0, i < first ? -62 : 62],
        metal: true,
        rough: 0.45,
      });
  }
  return s;
}

const PRINT_INK: Readonly<Record<PrintState, string>> = {
  faint: '#9ab7c4',
  fill: '#1e6a86',
  spread: '#173b52',
  blank: '#fffdf6',
  inked: '#173b52',
};

/** The print a foot leaves: one tile per touching scale, styled by its state. */
function print3(
  x: number,
  z: number,
  area: number,
  state: PrintState,
  colour: string,
  cell = SCALE,
): Solid[] {
  const s: Solid[] = [];
  const left = x - ((area - 1) / 2) * cell;
  for (let i = 0; i < area; i += 1) {
    const tx = left + i * cell;
    if (state === 'faint')
      for (const [dx, dz] of [
        [-0.03, -0.035],
        [0.03, 0.035],
      ])
        s.push(
          disc3(
            [tx + dx, PAPER_Y + 0.003, z + dz],
            0.035,
            0.006,
            PRINT_INK.faint,
          ),
        );
    else if (state === 'blank')
      s.push(
        box3([tx, PAPER_Y + 0.002, z], [cell - 0.02, 0.004, 0.17], '#ffffff', {
          rough: 0.95,
        }),
      );
    else
      s.push(
        box3(
          [tx, PAPER_Y + 0.004, z],
          [cell - 0.016, 0.008, 0.18],
          state === 'fill' ? colour : PRINT_INK.spread,
          {
            rough: 0.5,
          },
        ),
      );
  }
  if (state === 'spread' || state === 'inked')
    s.push(
      disc3(
        [x, PAPER_Y + 0.001, z],
        area * cell + 0.26,
        0.004,
        PRINT_INK.spread,
        {
          size: [area * cell + 0.26, 0.004, 0.36],
          clear: 0.2,
        },
      ),
    );
  return s;
}

const MOTIF_3D: Partial<Record<Motif, string>> = {
  paw: '#5b3a24',
  reed: '#3f6f34',
  'bank-up': '#3f6f34',
  'bank-down': '#3f6f34',
  drum: '#a54a2a',
  'drum-big': '#8c3b25',
  fish: '#b8572b',
  otter: '#5b3a24',
  shell: '#a8573a',
  'shell-small': '#a8573a',
  dragonfly: '#1f6f7a',
};
const motifColour = (motif: Motif) => MOTIF_3D[motif] ?? '#1e6a86';

/** Ami at the edge of the boardwalk, brush raised. */
function ami3(at: V3): Solid[] {
  const parts: Solid[] = [
    {
      shape: 'capsule',
      at: [0, 0.36, 0],
      size: [0.26, 0.5, 0.2],
      color: '#2f7f86',
    },
    {
      shape: 'cylinder',
      at: [0, 0.15, 0],
      size: [0.32, 0.3, 0.26],
      color: '#2f7f86',
      taper: 0.7,
    },
    disc3([0, 0.02, 0], 0.32, 0.04, '#2b1d14'),
    ball3([0, 0.74, 0], 0.22, '#9a6a45'),
    ball3([0, 0.78, -0.03], 0.23, '#2b1d14', { size: [0.23, 0.18, 0.22] }),
    ball3([0.02, 0.91, -0.06], 0.11, '#2b1d14'),
    stick([-0.04, 0.89, -0.08], [0.12, 1.02, -0.02], 0.016, '#d9a441'),
    {
      shape: 'torus',
      at: [0, 0.8, 0],
      size: [0.24, 0.03, 0.24],
      color: '#e0603a',
      turn: [0, 8, 0],
    },
    stick([0.11, 0.54, 0.02], [0.26, 0.72, 0.12], 0.065, '#2f7f86'),
    ball3([0.28, 0.74, 0.13], 0.065, '#9a6a45'),
    stick([0.28, 0.74, 0.13], [0.4, 0.95, 0.2], 0.022, '#7a4a2a'),
    ball3([0.41, 0.97, 0.205], 0.04, '#1e6a86', { glow: 0.2 }),
    ball3([-0.07, 0.42, 0.1], 0.045, '#e0603a'),
    ball3([0.06, 0.3, 0.11], 0.035, '#f2c94c'),
  ];
  return place(parts, at, 25);
}

/** Ink jars, a brush pot and paper rolls by Ami's feet. */
function inks3(): Solid[] {
  const s: Solid[] = [
    box3([-2.2, 0.12, 1.45], [0.7, 0.24, 0.42], '#7a5236', { rough: 0.75 }),
  ];
  ['#1e6a86', '#3f6f34', '#a54a2a'].forEach((colour, i) => {
    const x = -2.42 + i * 0.22;
    s.push(
      disc3([x, 0.32, 1.45], 0.15, 0.17, '#e8f2f2', {
        clear: 0.6,
        rough: 0.05,
      }),
      disc3([x, 0.29, 1.45], 0.13, 0.1, colour, { rough: 0.3 }),
      disc3([x, 0.42, 1.45], 0.12, 0.03, '#5a3418'),
    );
  });
  s.push(
    {
      shape: 'capsule',
      at: [-1.65, 0.07, 1.35],
      size: [0.13, 0.62, 0.13],
      color: '#f3e6c8',
      turn: [0, 0, 90],
    },
    {
      shape: 'capsule',
      at: [-1.6, 0.07, 1.52],
      size: [0.11, 0.5, 0.11],
      color: '#e9d6ae',
      turn: [20, 0, 90],
    },
  );
  return s;
}

/** The parade float riding on Polo's back, where each finished relief is mounted. */
function float3(level: Level, setup: Setup, solved: boolean): Solid[] {
  const s: Solid[] = [];
  const x0 = 0.15;
  const y0 = 2.62;
  const board = -0.2;
  s.push(
    box3([x0, 2.12, -0.12], [1.9, 0.12, 0.5], '#7a3b5a', { rough: 0.55 }),
    box3([x0, 2.19, 0.13], [1.9, 0.04, 0.03], C.brass, { metal: true }),
    box3([x0, y0, board], [1.7, 0.86, 0.05], '#fbf1de', { rough: 0.85 }),
    box3([x0, y0 + 0.46, board], [1.8, 0.06, 0.09], C.brass, {
      metal: true,
      rough: 0.25,
    }),
    box3([x0, y0 - 0.46, board], [1.8, 0.06, 0.09], C.brass, {
      metal: true,
      rough: 0.25,
    }),
    box3([x0 - 0.88, y0, board], [0.06, 0.98, 0.09], C.brass, {
      metal: true,
      rough: 0.25,
    }),
    box3([x0 + 0.88, y0, board], [0.06, 0.98, 0.09], C.brass, {
      metal: true,
      rough: 0.25,
    }),
  );
  for (let i = 0; i < 7; i += 1)
    s.push({
      shape: 'cone',
      at: [x0 - 0.78 + i * 0.26, y0 + 0.36, board + 0.05],
      size: [0.15, 0.15, 0.02],
      color: ['#e0603a', '#f2c94c', '#2f7f86'][i % 3],
      turn: [0, 0, 180],
      sides: 3,
    });
  const front = board + 0.04;
  if (!solved) {
    // An empty relief frame waits on the float.
    s.push({
      shape: 'torus',
      at: [x0, y0 - 0.04, front],
      size: [0.62, 0.04, 0.62],
      color: '#d9c9a6',
      turn: [0, 90, 0],
    });
    return s;
  }
  const short = level.id.slice('clayback-parade-'.length);
  s.push({
    shape: 'torus',
    at: [x0, y0, front],
    size: [0.74, 0.05, 0.74],
    color: C.brass,
    turn: [0, 90, 0],
    metal: true,
  });
  if (short === 'l8') {
    // The finale's bird, its wings as wide as the scales that printed them.
    const bird = birdOf(setup);
    const tilt = bird === 'kingfisher' ? -24 : bird === 'heron' ? 16 : 0;
    const left = 0.08 + Number(setup.a1) * 0.08;
    const right = 0.08 + Number(setup.a3) * 0.08;
    const colour = '#1c5f86';
    const parts: Solid[] = [
      ball3([0, 0, 0], 1, colour, { size: [0.42, 0.17, 0.08], rough: 0.35 }),
      ball3([0.23, 0.07, 0], 0.15, colour, { size: [0.15, 0.15, 0.08] }),
      {
        shape: 'cone',
        at: [bird === 'kingfisher' ? 0.42 : 0.36, 0.07, 0],
        size: [0.05, bird === 'kingfisher' ? 0.26 : 0.13, 0.05],
        color: '#e8a13a',
        turn: [0, 0, -90],
      },
      box3([-left / 2 - 0.04, 0.06, 0.02], [left, 0.04, 0.05], '#2a7aa4', {
        turn: [0, 0, -14],
      }),
      box3(
        [-left * 0.42 - 0.04, -0.01, 0.02],
        [left * 0.84, 0.04, 0.05],
        colour,
        { turn: [0, 0, -4] },
      ),
      box3([right / 2 + 0.04, 0.06, 0.02], [right, 0.04, 0.05], '#2a7aa4', {
        turn: [0, 0, 14],
      }),
      box3(
        [right * 0.42 + 0.04, -0.01, 0.02],
        [right * 0.84, 0.04, 0.05],
        colour,
        { turn: [0, 0, 4] },
      ),
      {
        shape: 'cone',
        at: [-0.28, 0, 0],
        size: [0.12, 0.16, 0.03],
        color: colour,
        turn: [0, 0, 90],
        sides: 3,
      },
      ball3([0.26, 0.09, 0.04], 0.035, '#fbf4e4'),
    ];
    if (bird === 'heron') {
      // A heron turns with its neck raised and its legs trailing.
      parts[1] = ball3([0.3, 0.24, 0], 0.13, colour, {
        size: [0.13, 0.13, 0.08],
      });
      parts[2] = {
        shape: 'cone',
        at: [0.42, 0.24, 0],
        size: [0.045, 0.16, 0.045],
        color: '#e8a13a',
        turn: [0, 0, -90],
      };
      parts[8] = ball3([0.32, 0.26, 0.04], 0.03, '#fbf4e4');
      parts.push(
        stick([0.16, 0.04, 0], [0.28, 0.2, 0], 0.045, colour),
        stick([-0.06, -0.06, 0], [-0.24, -0.28, 0], 0.02, colour),
        stick([0.02, -0.06, 0], [-0.15, -0.3, 0], 0.02, colour),
      );
    }
    const r = (tilt * Math.PI) / 180;
    s.push(
      ...parts.map((p): Solid => {
        const [px, py, pz] = p.at;
        const [ty = 0, tx = 0, tz = 0] = p.turn ?? [];
        return {
          ...p,
          at: [
            x0 + (px * Math.cos(r) - py * Math.sin(r)) * 1.25,
            y0 - 0.04 + (px * Math.sin(r) + py * Math.cos(r)) * 1.25,
            front + 0.04 + pz,
          ],
          size: [p.size[0] * 1.25, p.size[1] * 1.25, p.size[2]],
          turn: [ty, tx, tz + tilt],
        };
      }),
    );
    return s;
  }
  // Every other relief is built flat on the board, in a frame about a metre wide.
  const parts = relief3(short, setup);
  s.push(
    ...parts.map((p): Solid => ({
      ...p,
      at: [x0 + p.at[0], y0 - 0.04 + p.at[1], front + 0.03 + p.at[2]],
    })),
  );
  return s;
}

/** A flat piece on the relief board: x right, y up, centred on (x, y). */
function chip(
  x: number,
  y: number,
  w: number,
  h: number,
  colour: string,
  angle = 0,
  depth = 0.04,
): Solid {
  return box3([x, y, 0], [w, h, depth], colour, {
    turn: [0, 0, angle],
    rough: 0.45,
  });
}
function dot(
  x: number,
  y: number,
  d: number,
  colour: string,
  squash = 1,
): Solid {
  return ball3([x, y, 0], 1, colour, {
    size: [d, d * squash, 0.05],
    rough: 0.4,
  });
}

/** The relief each solved level mounts on the float, from its own motif. */
function relief3(short: string, setup: Setup): Solid[] {
  const brown = '#5b3a24';
  const green = '#3f6f34';
  const blue = '#1e6a86';
  const deep = '#245f8f';
  const rust = '#a8573a';
  switch (short) {
    case 'l1':
    case 'r1': {
      const out: Solid[] = [dot(0, -0.1, 0.3, brown, 0.75)];
      [-0.17, -0.06, 0.06, 0.17].forEach((x, i) =>
        out.push(dot(x, i === 0 || i === 3 ? 0.08 : 0.15, 0.1, brown, 1.3)),
      );
      if (short === 'r1')
        out.push(
          chip(-0.11, 0.06, 0.08, 0.02, brown, 35),
          chip(0.11, 0.06, 0.08, 0.02, brown, -35),
        );
      return out;
    }
    case 'l2':
      return [
        chip(-0.2, 0.0, 0.025, 0.5, green),
        chip(-0.1, 0.04, 0.025, 0.58, green, -4),
        {
          shape: 'capsule',
          at: [-0.2, 0.22, 0],
          size: [0.06, 0.16, 0.05],
          color: '#6b4a2b',
        },
        {
          shape: 'capsule',
          at: [-0.12, 0.3, 0],
          size: [0.06, 0.16, 0.05],
          color: '#6b4a2b',
        },
        chip(-0.27, -0.08, 0.02, 0.3, green, 25),
        {
          shape: 'torus',
          at: [0.2, -0.1, 0],
          size: [0.46, 0.035, 0.46],
          color: blue,
          turn: [0, 90, 0],
        },
        {
          shape: 'torus',
          at: [0.2, -0.1, 0],
          size: [0.28, 0.035, 0.28],
          color: blue,
          turn: [0, 90, 0],
        },
        dot(0.2, -0.1, 0.08, blue),
      ];
    case 'l3':
      return [
        chip(0, -0.05, 0.04, 0.5, '#1f6f7a'),
        dot(0, 0.22, 0.09, '#1f6f7a'),
        dot(-0.2, 0.1, 0.36, '#4aa3ad', 0.25),
        dot(0.2, 0.1, 0.36, '#4aa3ad', 0.25),
        dot(-0.18, -0.01, 0.3, '#4aa3ad', 0.25),
        dot(0.18, -0.01, 0.3, '#4aa3ad', 0.25),
      ];
    case 'l4':
      return [
        disc3([-0.2, 0, 0], 0.3, 0.05, '#a54a2a', { turn: [0, 90, 0] }),
        {
          shape: 'torus',
          at: [-0.2, 0, 0.02],
          size: [0.3, 0.04, 0.3],
          color: '#f2c94c',
          turn: [0, 90, 0],
        },
        disc3([0.2, 0, 0], 0.42, 0.05, '#8c3b25', { turn: [0, 90, 0] }),
        {
          shape: 'torus',
          at: [0.2, 0, 0.02],
          size: [0.42, 0.04, 0.42],
          color: '#f2c94c',
          turn: [0, 90, 0],
        },
        {
          shape: 'torus',
          at: [0.2, 0, 0.02],
          size: [0.24, 0.03, 0.24],
          color: '#f2c94c',
          turn: [0, 90, 0],
        },
      ];
    case 'l5': {
      const spiral = tailOf(setup) === 'spiral';
      const out: Solid[] = [
        dot(-0.28, -0.05, 0.36, blue, 0.35),
        chip(-0.05, -0.02, 0.2, 0.05, blue, 10),
      ];
      if (spiral)
        out.push(
          {
            shape: 'torus',
            at: [0.12, 0.04, 0],
            size: [0.24, 0.05, 0.24],
            color: deep,
            turn: [0, 90, 0],
          },
          dot(0.12, 0.04, 0.06, deep),
        );
      else
        out.push(
          chip(0.12, 0.1, 0.24, 0.05, deep, 30),
          chip(0.12, -0.08, 0.24, 0.05, deep, -25),
        );
      for (let k = 0; k < 5; k += 1) {
        const a = spiral ? (k / 5) * Math.PI * 2 : (k / 4 - 0.5) * 1.4;
        out.push(
          dot(
            0.34 + Math.cos(a) * 0.1,
            0.04 + Math.sin(a) * 0.12,
            0.05,
            '#2d7fa8',
          ),
        );
      }
      return out;
    }
    case 'l6':
      return [
        dot(-0.04, 0, 0.5, '#b8572b', 0.45),
        {
          shape: 'cone',
          at: [0.29, 0, 0],
          size: [0.22, 0.18, 0.04],
          color: '#b8572b',
          turn: [0, 0, 90],
          sides: 3,
        },
        dot(-0.2, 0.03, 0.05, '#fbf4e4'),
        chip(-0.02, 0.13, 0.14, 0.05, '#8a3f1f', -12),
      ];
    case 'l7':
      return [
        chip(0, 0.0, 0.9, 0.18, blue),
        chip(0, 0.17, 0.9, 0.14, green),
        chip(0, -0.17, 0.9, 0.14, green),
        chip(-0.2, 0.02, 0.3, 0.02, '#cfe7ea'),
        chip(0.18, -0.03, 0.3, 0.02, '#cfe7ea'),
      ];
    case 'r2':
      return [-0.18, 0.18].flatMap((x) => [
        dot(x, 0.02, 0.28, rust, 0.8),
        chip(x, -0.12, 0.08, 0.05, rust),
        chip(x - 0.05, 0.03, 0.015, 0.2, '#fbf4e4', 18),
        chip(x + 0.05, 0.03, 0.015, 0.2, '#fbf4e4', -18),
      ]);
    case 'r3': {
      const w = (n: number) => 0.03 + Number(setup[`a${n}`]) * 0.012;
      return [
        chip(-0.2, 0.08, 0.5, w(1), blue, -28),
        chip(0, 0.1, w(2), 0.42, deep),
        chip(0.2, 0.08, 0.5, w(3), blue, 28),
        chip(0, -0.16, 0.5, 0.06, deep),
      ];
    }
    case 'bonus':
      return [
        chip(-0.3, 0, 0.32, 0.6, '#ffffff', 0, 0.03),
        chip(0.3, 0, 0.32, 0.6, '#ffffff', 0, 0.03),
        chip(0, 0, 0.26, 0.6, blue),
        chip(-0.02, 0.12, 0.02, 0.16, '#cfe7ea', 10),
        chip(0.03, -0.12, 0.02, 0.16, '#cfe7ea', -10),
      ];
    default:
      return [];
  }
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = clayData(level);
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const solids: Solid[] = [...setting3(), ...polo3()];
  // The clay track and its fresh paper sheet.
  solids.push(
    box3([0, 0.045, TRACK_Z], [5.6, 0.07, 0.78], C.clay, { rough: 0.9 }),
    box3([0, PAPER_Y - 0.002, TRACK_Z], [5.5, 0.006, 0.72], C.paper, {
      rough: 0.95,
    }),
  );
  const look = {
    sky: '#86b4d4',
    horizon: '#ffd2a6',
    lighting: 'studio' as const,
    shadowSpan: 4,
    sun: [2.2, 4.6, 3.4] as const,
  };
  const lamps = [
    { at: [-2.75, 1.08, 1.1] as V3, color: '#ffb35c', power: 1, reach: 3 },
    { at: [2.75, 1.08, 1.1] as V3, color: '#ffb35c', power: 1, reach: 3 },
    { at: [0, 1.1, 0.7] as V3, color: '#fff0d6', power: 0.5, reach: 2.4 },
  ];
  if (data.mode === 'rubbing') {
    const truth = rubbing(level);
    const x = -0.85;
    const pad = 0.19;
    const pistons = data.forces.length === 2 ? [x - 0.17, x + 0.17] : [x];
    pistons.forEach((px, i) =>
      solids.push(...piston3(px, data.forces[i], FOOT_Z, 0.17)),
    );
    solids.push(
      box3(
        [x, 0.29, FOOT_Z],
        [data.cols * pad + 0.06, 0.06, data.rows * pad + 0.06],
        '#5d3418',
        {
          metal: true,
          rough: 0.5,
        },
      ),
    );
    for (let r = 0; r < data.rows; r += 1)
      for (let c = 0; c < data.cols; c += 1) {
        const sx = x + (c - (data.cols - 1) / 2) * pad;
        const sz = FOOT_Z + ((data.rows - 1) / 2 - r) * pad;
        const up = isRaised(data, c, r);
        solids.push({
          shape: 'cylinder',
          at: [sx, up ? 0.225 : 0.175, sz],
          size: [pad - 0.014, up ? 0.07 : 0.17, pad - 0.014],
          color: up ? '#8a5329' : (r + c) % 2 ? '#c98a4a' : '#b8763e',
          taper: 1.2,
          sides: 4,
          turn: [45, 0, 0],
          metal: true,
          rough: 0.38,
        });
      }
    // The rubbing beside the foot, with the learner's frame laid over it.
    const peelX = 0.55;
    const area = Number(setup.area);
    const dial = Number(setup.pressure);
    const state: PrintState =
      dial > truth.pressure
        ? 'faint'
        : dial < truth.pressure
          ? 'spread'
          : 'fill';
    const cellAt = (c: number, r: number): [number, number] => [
      peelX + (c - (PLAN_COLS - 1) / 2) * pad,
      TRACK_Z + (r - 0.5) * pad,
    ];
    for (let r = 0; r < PLAN_ROWS; r += 1)
      for (let c = 0; c < PLAN_COLS; c += 1) {
        const [sx, sz] = cellAt(c, r);
        const mark = c < data.cols && r < data.rows && !isRaised(data, c, r);
        if (tested && mark)
          solids.push(
            ...print3(sx, sz, 1, state, motifColour(data.motif), pad),
          );
        else
          solids.push(
            box3(
              [sx, PAPER_Y + 0.001, sz],
              [pad - 0.03, 0.003, pad - 0.03],
              '#efe2c4',
            ),
          );
      }
    frameOrder(data)
      .slice(0, area)
      .forEach(([c, r]) => {
        const [sx, sz] = cellAt(c, r);
        solids.push(
          box3(
            [sx, PAPER_Y + 0.025, sz],
            [pad - 0.02, 0.012, pad - 0.02],
            '#5ec8d8',
            {
              clear: 0.6,
              glow: 0.45,
            },
          ),
        );
      });
    // The pressure dial on its post, its needle set by the learner.
    const a = 180 - ((dial - 10) / 230) * 180;
    const ar = (a * Math.PI) / 180;
    solids.push(
      stick([1.75, 0.0, 0.85], [1.75, 0.62, 0.85], 0.05, '#4a3324'),
      disc3([1.75, 0.8, 0.86], 0.46, 0.05, '#fbf4e4', { turn: [0, 90, 0] }),
      {
        shape: 'torus',
        at: [1.75, 0.8, 0.88],
        size: [0.5, 0.05, 0.5],
        color: C.brass,
        turn: [0, 90, 0],
        metal: true,
      },
      {
        shape: 'torus',
        at: [1.75, 0.8, 0.885],
        size: [0.36, 0.035, 0.36],
        color: '#e89a3a',
        turn: [0, 90, 0],
      },
      box3(
        [1.75 + Math.cos(ar) * 0.09, 0.8 + Math.sin(ar) * 0.09, 0.9],
        [0.19, 0.025, 0.014],
        '#172b3a',
        { turn: [0, 0, a] },
      ),
      ball3([1.75, 0.8, 0.905], 0.04, '#172b3a'),
    );
    solids.push(
      ...float3(level, setup, solved),
      ...ami3([-2.7, 0.0, 1.0]),
      ...inks3(),
    );
    return { ...look, solids, lamps, focus: [0.1, 1.0, 0.2], distance: 6.5 };
  }
  const list = readings(level, setup);
  const xs = list.length === 3 ? [-1.3, 0, 1.3] : [-0.85, 0.85];
  const alloc = data.mode === 'mural' ? allocate(setup) : null;
  list.forEach((item, i) => {
    solids.push(
      ...foot3(xs[i], item.force, item.area, alloc ? alloc[i].missing : 0),
    );
    // A target outline before the walk; the print itself once the strip is peeled.
    if (tested)
      solids.push(
        ...print3(
          xs[i],
          PRINT_Z,
          item.area,
          item.state,
          motifColour(item.print.motif),
        ),
      );
    else
      solids.push(
        box3(
          [xs[i], PAPER_Y + 0.001, PRINT_Z],
          [item.area * SCALE + 0.05, 0.003, 0.24],
          item.print.guard ? '#a9d0dc' : '#d9bd88',
        ),
      );
  });
  if (data.mode === 'mural') {
    // The plate rack: twelve sockets on a stand beside the walk.
    const onRack = Math.max(0, STOCK - plates(setup));
    solids.push(
      box3([2.3, 0.36, 1.0], [0.56, 0.72, 0.08], '#8a5a37', { rough: 0.7 }),
    );
    for (let i = 0; i < STOCK; i += 1) {
      const c = i % 3;
      const r = Math.floor(i / 3);
      solids.push(
        i < onRack
          ? box3(
              [2.14 + c * 0.16, 0.12 + r * 0.16, 1.06],
              [0.12, 0.11, 0.04],
              '#c98a4a',
              { metal: true, rough: 0.35 },
            )
          : box3(
              [2.14 + c * 0.16, 0.12 + r * 0.16, 1.045],
              [0.12, 0.11, 0.01],
              '#3b2414',
            ),
      );
    }
  }
  solids.push(
    ...float3(level, setup, solved),
    ...ami3([-2.7, 0.0, 1.0]),
    ...inks3(),
  );
  return { ...look, solids, lamps, focus: [0, 1.0, 0.2], distance: 6.5 };
}
