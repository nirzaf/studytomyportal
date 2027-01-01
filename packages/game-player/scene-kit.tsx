import { agree } from '@studytomy/game-engine/words';
import type { Session } from '@studytomy/game-engine';
import type { Level, Setup, Value } from '@studytomy/game-engine/types';

export interface SceneProps {
  /** Per-demonstration view controls, separate from the scored setup. */
  inspection?: Readonly<Record<string, number>>;
  onInspect?: (name: string, value: number) => void;
  previous?: Setup;
  comparison?: Setup;
  readOnly?: boolean;
  level: Level;
  setup: Setup;
  outcome: Session['outcome'];
  misconception: string | null;
  onSet: (key: string, value: Value) => void;
  /** True after two changed unsuccessful tests, when alternate visual support should appear. */
  supported?: boolean;
  /** Increments on every real test so scenes can track latest delivered snapshots. */
  runs?: number;
}

/** What a 3D model is drawn from: the same state as the flat picture. */
export type ModelProps = Pick<SceneProps, 'level' | 'setup' | 'outcome'>;

export const ink = '#172b3a';
/** How wide each bold letter of the site font is, as a part of its size. */
const LETTERS: readonly (readonly [number, string])[] = [
  [0.24, 'ijl'],
  [0.17, ' '],
  [0.28, 'I'],
  [0.36, 'r.,’!·():'],
  [0.4, 'ftJ1'],
  [0.5, 'sz°/'],
  [0.57, 'kvxLTZ7“”'],
  [0.68, 'bdpqBKRVX+−=×÷'],
  [0.72, 'ADHU0'],
  [0.78, 'CNG'],
  [0.9, 'wMOQm'],
  [1.05, 'W%'],
];

/** About how wide a bold label is, so a card can be made to fit its words. */
export const textWidth = (text: string, size: number) =>
  size *
  [...text].reduce(
    (sum, letter) =>
      sum + (LETTERS.find(([, set]) => set.includes(letter))?.[0] ?? 0.62),
    0,
  );

/** The largest size, up to the given one, at which every line fits the width. */
export const fitSize = (
  lines: readonly string[],
  size: number,
  width: number,
) =>
  Math.min(size, width / Math.max(...lines.map((line) => textWidth(line, 1))));

export const list = (count: number) =>
  Array.from({ length: count }, (_, i) => i);

/** A soft pale edge keeps dark labels easy to read over scenery. */
const halo = {
  stroke: '#fff',
  strokeOpacity: 0.6,
  strokeWidth: 3.5,
  strokeLinejoin: 'round',
  paintOrder: 'stroke',
} as const;

const LEVELS = '⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉';
const PLAIN = '−+01234567890123456789';

/**
 * Text for an SVG label whose powers and bases are drawn at a readable size.
 * The font's own raised minus is so short that "5⁻²" reads as "5²".
 */
export function Powers({ text }: { text: string }) {
  const runs = text.match(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+|[₀-₉]+|[^⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹₀-₉]+/g) ?? [];
  let shift = 0;
  return runs.map((run, i) => {
    const at = LEVELS.indexOf(run[0]);
    const level = at < 0 ? 0 : at < 12 ? -0.36 : 0.2;
    const size = level ? 0.72 : 1;
    const dy = (level - shift) / size;
    shift = level;
    return (
      <tspan
        key={i}
        dy={dy ? `${dy.toFixed(3)}em` : undefined}
        fontSize={level ? '0.72em' : undefined}
      >
        {level ? [...run].map((c) => PLAIN[LEVELS.indexOf(c)]).join('') : run}
      </tspan>
    );
  });
}

export function Label({
  x,
  y,
  children,
  size = 17,
  fill = ink,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  children: string;
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight="700"
      fill={fill}
      {...(fill === ink && halo)}
    >
      {agree(children)}
    </text>
  );
}

export function Arrow({
  from,
  to,
  color,
  dashed = false,
}: {
  from: readonly [number, number];
  to: readonly [number, number];
  color: string;
  dashed?: boolean;
}) {
  const angle = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g>
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        stroke={color}
        strokeWidth="6"
        strokeDasharray={dashed ? '8 7' : undefined}
      />
      <path
        d="M-4 -11L14 0L-4 11z"
        fill={color}
        transform={`translate(${to[0]} ${to[1]}) rotate(${angle})`}
      />
    </g>
  );
}

/** Evenly spread points that do not look like rows. */
export const scatter = (
  count: number,
  x: number,
  y: number,
  width: number,
  height: number,
) =>
  list(count).map(
    (i) =>
      [
        Math.round(x + ((0.5 + i * 0.7549) % 1) * width),
        Math.round(y + ((0.5 + i * 0.5698) % 1) * height),
      ] as const,
  );

/** True once the current setup has been tested, so results can be shown. */
export const wasTested = (outcome: Session['outcome']) => outcome !== 'none';

/** Two lines of text for short captions inside a scene. */
export function Lines({
  x,
  y,
  text,
  size: largest = 15,
  width = 18,
  fit = Infinity,
  fill = ink,
}: {
  x: number;
  y: number;
  text: string;
  size?: number;
  /** The most characters to put on one line. */
  width?: number;
  /** The widest a line may be drawn. Longer words are made smaller. */
  fit?: number;
  fill?: string;
}) {
  const lines: string[] = [''];
  for (const word of agree(text).split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  const size = fitSize(lines, largest, fit);
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight="700"
      fill={fill}
      {...(fill === ink && halo)}
    >
      {lines.map((line, i) => (
        <tspan key={`${i}-${line}`} x={x} dy={i === 0 ? 0 : size * 1.2}>
          {line}
        </tspan>
      ))}
    </text>
  );
}
