import type { ReactNode } from 'react';
import {
  BOUGH_FORMULA,
  DOUBLE_MARKED,
  FULL_CREW,
  REGIONS,
  REGION_NAMES,
  SINGLE_MARKED,
  TRAIT_NAMES,
  atNursery,
  flitById,
  garden,
  gathered,
  groveData,
  has,
  placesFor,
  sheltered,
  type BoughCall,
  type GroveData,
  type Places,
  type Region,
  type Trait,
} from '@studytomy/game-engine/walking-grove';
import type { Model3D, Solid } from '../three-d/model';
import { ink, wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, rope, ropeAt, stick, type V3 } from './grade7-props';

/*
 * The Walking Grove: an original travelling forest and its crew of eight
 * flits. Every flit keeps its number badge wherever it goes, and every trait
 * has its own shape: a scalloped frill, ringed spots and a crown of curls.
 */

const line = '#2f3b2c';
const bark = '#7a5236';
const barkDark = '#563823';
const leaf = '#3f8a55';
const leafDark = '#2c6b40';
const leafLight = '#7dbb6a';
const frillGold = '#f2cf5b';
const curlBrown = '#4a2c1c';
const miss = '#c2410c';
const okGreen = '#1d6b3a';
const amber = '#b45309';
const paper = '#fffaf0';

const FUR: Readonly<Record<number, string>> = {
  1: '#a9a49b',
  2: '#cf9d6b',
  3: '#dcae7e',
  4: '#b08463',
  5: '#c98b5a',
  6: '#a99068',
  7: '#ab7b8e',
  8: '#bb7d5a',
};

const shortId = (id: string) => id.slice('walking-grove-'.length);

/* ---------- the flits ---------- */

type Ring = 'extra' | 'missing' | 'ok' | 'focus' | undefined;
const RING: Readonly<Record<string, [string, string | undefined]>> = {
  extra: [miss, undefined],
  missing: [amber, '4 3'],
  ok: [okGreen, undefined],
  focus: ['#2563eb', '3 3'],
};

/** A flit drawn around its body centre, about 36 × 38 at scale 1. */
function FlitArt({
  id,
  x,
  y,
  s = 1,
  ring,
  ghost = false,
  gliding = false,
  badge = 'right',
  name = false,
}: {
  id: number;
  x: number;
  y: number;
  s?: number;
  ring?: Ring;
  ghost?: boolean;
  gliding?: boolean;
  badge?: 'right' | 'left' | 'none';
  name?: boolean;
}) {
  const fur = FUR[id];
  const f = has(id, 'F');
  const sp = has(id, 'S');
  const c = has(id, 'C');
  const scallops = Array.from({ length: 9 }, (_, i) => {
    const a = ((-30 + i * 30) * Math.PI) / 180;
    return [Math.cos(a) * 9.6, -8 + Math.sin(a) * 9.6] as const;
  });
  const [ringColor, dash] = ring ? RING[ring] : [undefined, undefined];
  return (
    <g opacity={ghost ? 0.38 : 1}>
      {ringColor && (
        <circle
          cx={x}
          cy={y}
          r={21 * s}
          fill={ring === 'ok' ? '#d9f2df' : '#fff7ed'}
          fillOpacity="0.55"
          stroke={ringColor}
          strokeWidth="2.6"
          strokeDasharray={dash}
        />
      )}
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {!gliding && (
          <ellipse
            cx="0"
            cy="15.5"
            rx="12"
            ry="3"
            fill="#0b1b28"
            opacity="0.16"
          />
        )}
        {/* Tail */}
        <path
          d="M7 9 q15 3 13 -10 q-1.5 -7 -7.5 -4"
          fill="none"
          stroke={line}
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        <path
          d="M7 9 q15 3 13 -10 q-1.5 -7 -7.5 -4"
          fill="none"
          stroke={fur}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Gliding membrane */}
        <path
          d={
            gliding
              ? 'M-9 -2 L-24 4 Q-20 12 -9 12 Z M9 -2 L24 4 Q20 12 9 12 Z'
              : 'M-9 -1 Q-16 7 -9 13 L-6 9 Z M9 -1 Q16 7 9 13 L6 9 Z'
          }
          fill={fur}
          stroke={line}
          strokeWidth="1.1"
          strokeLinejoin="round"
          opacity="0.95"
        />
        <ellipse
          cx="0"
          cy="5"
          rx="10"
          ry="10.2"
          fill={fur}
          stroke={line}
          strokeWidth="1.3"
        />
        <ellipse cx="0" cy="8.5" rx="5.4" ry="5.6" fill="#f6e7cf" />
        {sp &&
          (
            [
              [-6.3, 2.4],
              [6.4, 3.4],
              [-4.4, 11],
              [5, 11.5],
            ] as const
          ).map(([sx, sy]) => (
            <g key={`${sx}`}>
              <circle
                cx={sx}
                cy={sy}
                r="2.3"
                fill="#fdf3e1"
                stroke={curlBrown}
                strokeWidth="1.3"
              />
              <circle cx={sx} cy={sy} r="0.8" fill={curlBrown} />
            </g>
          ))}
        {/* Ears */}
        <path
          d="M-7.5 -12 l-2 -6.5 l5.6 3.2z M7.5 -12 l2 -6.5 l-5.6 3.2z"
          fill={fur}
          stroke={line}
          strokeWidth="1"
        />
        {f &&
          scallops.map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r="3.3"
              fill={frillGold}
              stroke="#8a6a17"
              strokeWidth="0.9"
            />
          ))}
        <circle
          cx="0"
          cy="-8"
          r="8.3"
          fill={fur}
          stroke={line}
          strokeWidth="1.3"
        />
        <ellipse cx="0" cy="-5" rx="4.6" ry="3.3" fill="#f6e7cf" />
        {c &&
          ([-5, 0, 5] as const).map((cx, i) => (
            <g
              key={cx}
              transform={`translate(${cx} ${i === 1 ? -17.6 : -15.8})`}
            >
              <circle r="3" fill={curlBrown} />
              <path
                d="M-1.2 0.4 a1.2 1.2 0 1 1 1.4 1"
                fill="none"
                stroke="#c99b6a"
                strokeWidth="0.9"
              />
            </g>
          ))}
        <circle cx="-3.1" cy="-9" r="1.35" fill={ink} />
        <circle cx="3.1" cy="-9" r="1.35" fill={ink} />
        <circle cx="-2.7" cy="-9.4" r="0.45" fill="#fff" />
        <circle cx="3.5" cy="-9.4" r="0.45" fill="#fff" />
        <ellipse cx="0" cy="-5.6" rx="1.3" ry="0.9" fill="#a8505a" />
      </g>
      {badge !== 'none' && (
        <g>
          <circle
            cx={x + (badge === 'right' ? 12 : -12) * s}
            cy={y + 11 * s}
            r="7.5"
            fill={ink}
            stroke="#fff"
            strokeWidth="1.4"
          />
          <text
            x={x + (badge === 'right' ? 12 : -12) * s}
            y={y + 11 * s + 3.9}
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#fff"
          >
            {id}
          </text>
        </g>
      )}
      {name && (
        <text
          x={x}
          y={y + 26 * s + 6}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={ink}
        >
          {flitById(id).name}
        </text>
      )}
    </g>
  );
}

/** A small picture of one trait, for rolls and leaf calls. */
function TraitIcon({
  trait,
  x,
  y,
  s = 1,
}: {
  trait: Trait;
  x: number;
  y: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {trait === 'F' &&
        Array.from({ length: 7 }, (_, i) => {
          const a = ((-30 + i * 40) * Math.PI) / 180;
          return (
            <circle
              key={i}
              cx={Math.cos(a) * 5.6}
              cy={Math.sin(a) * 5.6}
              r="2.6"
              fill={frillGold}
              stroke="#8a6a17"
              strokeWidth="0.8"
            />
          );
        })}
      {trait === 'F' && (
        <circle r="3.6" fill="#e9d7b8" stroke={line} strokeWidth="0.8" />
      )}
      {trait === 'S' &&
        (
          [
            [-4, -2.5],
            [4, -1.5],
            [0, 4],
          ] as const
        ).map(([sx, sy]) => (
          <g key={`${sx}`}>
            <circle
              cx={sx}
              cy={sy}
              r="2.6"
              fill="#fdf3e1"
              stroke={curlBrown}
              strokeWidth="1.3"
            />
            <circle cx={sx} cy={sy} r="0.8" fill={curlBrown} />
          </g>
        ))}
      {trait === 'C' &&
        ([-5, 0, 5] as const).map((cx, i) => (
          <g key={cx} transform={`translate(${cx} ${i === 1 ? -1.6 : 1})`}>
            <circle r="3.1" fill={curlBrown} />
            <path
              d="M-1.2 0.4 a1.2 1.2 0 1 1 1.4 1"
              fill="none"
              stroke="#c99b6a"
              strokeWidth="0.9"
            />
          </g>
        ))}
    </g>
  );
}

/** Kes, the keeper of the seed bank, with a leaf cap and a seed pouch. */
function Kes({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="17" rx="11" ry="2.6" fill="#0b1b28" opacity="0.18" />
      <path
        d="M-9 16 Q-10 2 0 0 Q10 2 9 16 Z"
        fill="#2f6b4f"
        stroke={line}
        strokeWidth="1.1"
      />
      <path
        d="M-3 2 L0 10 L3 2"
        fill="none"
        stroke="#a7d08a"
        strokeWidth="1.2"
      />
      <circle
        cx="8.5"
        cy="10"
        r="4"
        fill="#c9a15a"
        stroke={line}
        strokeWidth="1"
      />
      <path d="M7 7 q1.5 -2 3 0" fill="none" stroke={line} strokeWidth="0.9" />
      <circle
        cx="0"
        cy="-7"
        r="7.6"
        fill="#a5704a"
        stroke={line}
        strokeWidth="1.1"
      />
      <path
        d="M-8.5 -9 Q-2 -22 9 -10 Q1 -13 -8.5 -9 Z"
        fill={leafLight}
        stroke={leafDark}
        strokeWidth="1"
      />
      <path
        d="M8 -11 q4 -4 6 -2"
        fill="none"
        stroke={leafDark}
        strokeWidth="1.2"
      />
      <circle cx="-2.6" cy="-7" r="1.1" fill={ink} />
      <circle cx="2.6" cy="-7" r="1.1" fill={ink} />
      <path
        d="M-2.4 -3.4 q2.4 2 4.8 0"
        fill="none"
        stroke={ink}
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </g>
  );
}

/* ---------- shared scenery ---------- */

function Backdrop({
  id,
  mode,
  night = false,
  dawn = false,
  children,
}: {
  id: string;
  mode: GroveData['mode'];
  night?: boolean;
  dawn?: boolean;
  children: ReactNode;
}) {
  const sky = night
    ? ['#16213f', '#3d4f86']
    : dawn
      ? ['#ffd9a0', '#fff3d6']
      : ['#bfe3e0', '#f5ecd3'];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="0.75" stopColor={sky[1]} />
        </linearGradient>
        <radialGradient id={`${id}-sun`} cx="0.5" cy="0.5" r="0.5">
          <stop
            offset="0"
            stopColor={night ? '#f8f4dc' : '#fff7d6'}
            stopOpacity="0.95"
          />
          <stop
            offset="1"
            stopColor={night ? '#f8f4dc' : '#fff7d6'}
            stopOpacity="0"
          />
        </radialGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#2f4a3a' : '#8cc47a'} />
          <stop offset="1" stopColor={night ? '#1f3328' : '#5d9a56'} />
        </linearGradient>
        <linearGradient id={`${id}-bark`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={barkDark} />
          <stop offset="0.45" stopColor={bark} />
          <stop offset="1" stopColor={barkDark} />
        </linearGradient>
        <pattern
          id={`${id}-awning`}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <rect width="10" height="10" fill="#4f9a5e" />
          <path d="M0 5 H10" stroke="#2c6b40" strokeWidth="2" />
          <path d="M5 0 V10" stroke="#78b86a" strokeWidth="0.8" opacity="0.7" />
        </pattern>
        <pattern
          id={`${id}-hatch`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <path d="M0 3.5 H7" stroke="#8a3c5a" strokeWidth="1.6" />
        </pattern>
        <pattern
          id={`${id}-planks`}
          width="40"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="40" height="16" fill="#e7d3ad" />
          <path d="M0 15.5 H40 M20 0 V16" stroke="#c9ad7e" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      <circle cx="410" cy="46" r="46" fill={`url(#${id}-sun)`} />
      <circle
        cx="410"
        cy="46"
        r={night ? 11 : 15}
        fill={night ? '#f8f4dc' : '#fff4c2'}
        opacity="0.9"
      />
      {night &&
        (
          [
            [40, 30],
            [96, 54],
            [150, 22],
            [214, 40],
            [300, 18],
            [348, 60],
            [452, 96],
            [270, 70],
          ] as const
        ).map(([sx, sy]) => (
          <circle key={`${sx}`} cx={sx} cy={sy} r="1.4" fill="#fff8dc" />
        ))}
      {/* Distant wooded hills, then the clearing ahead. */}
      <path
        d="M0 168 Q60 130 120 150 T240 140 T360 146 T480 132 V260 H0 Z"
        fill={night ? '#2b3d5c' : '#a9cdb0'}
        opacity="0.75"
      />
      <path
        d="M0 186 Q80 160 150 176 T300 170 T480 166 V260 H0 Z"
        fill={night ? '#26394a' : '#86b98d'}
        opacity="0.85"
      />
      {[24, 70, 128, 352, 410, 458].map((x, i) => (
        <g key={x} opacity={night ? 0.5 : 0.75}>
          <rect
            x={x - 2}
            y={170 - (i % 3) * 6}
            width="4"
            height="24"
            fill="#5b4a33"
          />
          <circle
            cx={x}
            cy={162 - (i % 3) * 6}
            r={12 + (i % 2) * 4}
            fill={night ? '#2f4f45' : '#5f9e68'}
          />
        </g>
      ))}
      <rect y="196" width="480" height="64" fill={`url(#${id}-ground)`} />
      {mode !== 'shelter' &&
        [18, 96, 172, 318, 388, 462].map((x, i) => (
          <path
            key={x}
            d={`M${x} 258 q2 -9 4 0 q2 -11 4 0 q2 -8 4 0`}
            fill="none"
            stroke={night ? '#4b7a5a' : '#3e7d45'}
            strokeWidth="1.6"
            opacity={0.8 - (i % 2) * 0.2}
          />
        ))}
      {children}
    </>
  );
}

/** The crew roll: today's universal set, with absent flits drawn as dashed rings. */
function CrewRoll({
  data,
  x = 6,
  y = 4,
  dim,
}: {
  data: GroveData;
  x?: number;
  y?: number;
  dim?: boolean;
}) {
  const away = atNursery(data);
  const awayText = away.length
    ? `Away: ${away.map((n) => flitById(n).name).join(', ')}`
    : 'Full crew';
  const width = 76 + 8 * 21 + awayText.length * 6.3 + 10;
  return (
    <g>
      <Shadow dy={2}>
        <rect x={x} y={y} width={width} height="25" rx="12.5" />
      </Shadow>
      <rect
        x={x}
        y={y}
        width={width}
        height="25"
        rx="12.5"
        fill={paper}
        stroke="#c9ad7e"
        strokeWidth="1.2"
      />
      <text
        x={x + 10}
        y={y + 16.5}
        fontSize="12"
        fontWeight="800"
        fill={leafDark}
      >
        Crew U
      </text>
      {FULL_CREW.map((n, i) => {
        const here = data.crew.includes(n);
        const cx = x + 70 + i * 21;
        return (
          <g key={n} opacity={dim && !here ? 0.5 : 1}>
            <circle
              cx={cx}
              cy={y + 12.5}
              r="8.6"
              fill={here ? leafDark : 'none'}
              stroke={here ? leafDark : '#8b8b7a'}
              strokeWidth="1.4"
              strokeDasharray={here ? undefined : '2.5 2'}
            />
            <text
              x={cx}
              y={y + 16.4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={here ? '#fff' : '#66665a'}
            >
              {n}
            </text>
          </g>
        );
      })}
      <text
        x={x + 70 + 8 * 21 - 2}
        y={y + 16.5}
        fontSize="11"
        fontWeight="700"
        fill={away.length ? '#6b5b3e' : leafDark}
      >
        {awayText}
      </text>
    </g>
  );
}

/** The named feature that grows when a task succeeds. */
function FeatureBadge({ name, x, y }: { name: string; x: number; y: number }) {
  const w = name.length * 7 + 40;
  return (
    <g>
      <Shadow dy={2}>
        <rect x={x - w} y={y} width={w} height="26" rx="13" />
      </Shadow>
      <rect
        x={x - w}
        y={y}
        width={w}
        height="26"
        rx="13"
        fill="#fef3c7"
        stroke="#d4a017"
        strokeWidth="1.4"
      />
      <g transform={`translate(${x - w + 15} ${y + 13})`}>
        <circle r="8.5" fill="#f59e0b" opacity="0.25" />
        <path d="M0 -7 q5 4 0 14 q-5 -10 0 -14z" fill={leaf} />
        <circle cx="0" cy="-1" r="3" fill="#f59e0b" />
        <path d="M-6 0 q6 -2 12 0" stroke="#fff" strokeWidth="1" fill="none" />
      </g>
      <text
        x={x - w + 28}
        y={y + 17}
        fontSize="12"
        fontWeight="800"
        fill="#7c4a03"
      >
        {name}
      </text>
    </g>
  );
}

/** A short observation tag above a point. */
function Note({
  x,
  y,
  text,
  color = miss,
}: {
  x: number;
  y: number;
  text: string;
  color?: string;
}) {
  return <Tab x={x} y={y} text={text} fill={color} size={11} />;
}

/* ---------- Gather: two leaf calls and a branch of perches ---------- */

const groundX = (i: number, n: number) => 264 - ((n - 1) * 52) / 2 + i * 52;
const perchX = (k: number) => 96 + k * 47;
const BRANCH_Y = 158;

function Leaf({
  trait,
  x,
  y,
  tilt,
  onClick,
}: {
  trait: Trait;
  x: number;
  y: number;
  tilt: number;
  onClick?: () => void;
}) {
  return (
    <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
      <path
        d={`M${x} ${y - 24} L${x} ${y - 16}`}
        stroke={barkDark}
        strokeWidth="2"
      />
      <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
        <path
          d="M0 -18 C15 -12 17 7 0 19 C-17 7 -15 -12 0 -18Z"
          fill={leafLight}
          stroke={leafDark}
          strokeWidth="1.6"
        />
        <path d="M0 -16 V17" stroke={leafDark} strokeWidth="1" opacity="0.55" />
        <circle r="10" fill="#f7f2df" stroke={leafDark} strokeWidth="1" />
        <TraitIcon trait={trait} x={0} y={0.5} s={0.95} />
      </g>
      <text
        x={x}
        y={y + 33}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill={leafDark}
      >
        {TRAIT_NAMES[trait] === 'Crown of curls'
          ? 'Crown (C)'
          : `${TRAIT_NAMES[trait]} (${trait})`}
      </text>
    </g>
  );
}

function Perch({
  x,
  grown,
  flag,
}: {
  x: number;
  grown: boolean;
  flag?: 'empty';
}) {
  if (!grown)
    return (
      <circle cx={x} cy={BRANCH_Y - 1} r="3" fill={barkDark} opacity="0.6" />
    );
  return (
    <g>
      <path
        d={`M${x} ${BRANCH_Y} q-2 -6 0 -10`}
        stroke="#4b7a3a"
        strokeWidth="3"
        fill="none"
      />
      <path
        d={`M${x - 12} ${BRANCH_Y - 10} q12 7 24 0 q-12 3 -24 0z`}
        fill={flag ? '#fde3cf' : '#7dbb6a'}
        stroke={flag ? miss : leafDark}
        strokeWidth={flag ? 2 : 1.2}
        strokeDasharray={flag ? '3 2' : undefined}
      />
    </g>
  );
}

function GatherScene({
  data,
  props,
}: {
  data: Extract<GroveData, { mode: 'gather' }>;
  props: SceneProps;
}) {
  const { level, setup, outcome, misconception, onSet, supported } = props;
  const short = shortId(level.id);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const group = gathered(data.crew, setup);
  const perches = Number(setup.perches);
  const first = setup.first as Trait;
  const second = setup.second as Trait;
  const both = setup.join === 'both';
  const flag = (n: number): Ring => {
    if (!tested) return undefined;
    if (solved) return group.includes(n) ? 'ok' : undefined;
    if (misconception === `grove-extra-${n}`) return 'extra';
    if (misconception === `grove-missing-${n}`) return 'missing';
    if (
      (misconception === 'grove-l1-either' && n === 2) ||
      (misconception === 'grove-l6-either' && n === 3)
    )
      return 'extra';
    return undefined;
  };
  const cycle = (key: string) => () =>
    onSet(key, setup[key] === 'F' ? 'S' : setup[key] === 'S' ? 'C' : 'F');
  const formula = `${first} ${both ? '∩' : '∪'} ${second}`;
  const overPerches =
    tested &&
    !solved &&
    (misconception === 'grove-perches-over' ||
      misconception === 'grove-l3-seven');
  return (
    <g>
      {/* The trunk at the left with its lifted root foot. */}
      <path
        d="M0 30 Q20 30 30 44 L38 260 H0 Z"
        fill={bark}
        stroke={barkDark}
        strokeWidth="1.5"
      />
      <path
        d="M8 60 q6 40 2 80 M20 90 q4 50 -2 110"
        stroke={barkDark}
        strokeWidth="1.2"
        fill="none"
        opacity="0.6"
      />
      <path
        d="M30 236 q20 4 34 18 q-16 6 -40 0z"
        fill={bark}
        stroke={barkDark}
        strokeWidth="1.3"
      />
      {/* The upper twig that carries the leaf calls. */}
      <path
        d="M30 48 Q160 30 300 40 T470 36"
        stroke={bark}
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M30 48 Q160 30 300 40 T470 36"
        stroke={barkDark}
        strokeWidth="1"
        fill="none"
        opacity="0.5"
      />
      {[300, 340, 384, 430, 466].map((x, i) => (
        <g key={x}>
          <path
            d={`M${x} ${38 + (i % 2) * 2} q-8 12 -2 24 q8 -10 2 -24z`}
            fill={i % 2 ? leaf : leafLight}
            stroke={leafDark}
            strokeWidth="0.8"
          />
          <path
            d={`M${x + 8} ${38} q10 10 5 22 q-8 -8 -5 -22z`}
            fill={leaf}
            stroke={leafDark}
            strokeWidth="0.8"
          />
        </g>
      ))}
      <path d="M440 36 q14 -22 40 -26 v34 z" fill={leafDark} opacity="0.85" />
      {/* The long fruit branch where perches grow. */}
      <path
        d={`M30 ${BRANCH_Y - 9} Q250 ${BRANCH_Y - 12} 476 ${BRANCH_Y - 3} L476 ${BRANCH_Y + 3} Q250 ${BRANCH_Y + 6} 30 ${BRANCH_Y + 11} Z`}
        fill={bark}
        stroke={barkDark}
        strokeWidth="1.4"
      />
      <path
        d={`M60 ${BRANCH_Y + 2} Q250 ${BRANCH_Y} 470 ${BRANCH_Y + 1}`}
        stroke={barkDark}
        strokeWidth="0.8"
        fill="none"
        opacity="0.5"
      />
      {[452, 470].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${BRANCH_Y} q10 -14 -2 -22 q-8 12 2 22z`}
          fill={i ? leaf : leafLight}
          stroke={leafDark}
          strokeWidth="1"
        />
      ))}
      {short === 'l3' &&
        [140, 236, 330, 420].map((x) => (
          <g key={x}>
            <path
              d={`M${x} ${BRANCH_Y + 6} v8`}
              stroke={barkDark}
              strokeWidth="1.4"
            />
            {(solved
              ? [
                  [-6, 66],
                  [6, 70],
                  [0, 62],
                ]
              : [
                  [-5, 18],
                  [5, 18],
                  [0, 24],
                ]
            ).map(([dx, dy]) => (
              <circle
                key={`${dx}-${dy}`}
                cx={x + dx}
                cy={BRANCH_Y + dy}
                r="5"
                fill="#d9475b"
                stroke="#8c2236"
                strokeWidth="1"
              />
            ))}
          </g>
        ))}
      {short === 'l6' && (
        <g>
          <ellipse
            cx={perchX(0)}
            cy={BRANCH_Y - 3}
            rx="14"
            ry="5"
            fill="#5b3a25"
            opacity="0.75"
          />
          {[-8, -3, 3, 8].map((dx) => (
            <circle
              key={dx}
              cx={perchX(0) + dx}
              cy={BRANCH_Y - 9}
              r="2"
              fill="#5b3a25"
              opacity="0.75"
            />
          ))}
          {(!tested || solved) && (
            <text
              x={perchX(0)}
              y={BRANCH_Y + 42}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={barkDark}
            >
              footprint 7
            </text>
          )}
        </g>
      )}
      {Array.from({ length: 8 }, (_, k) => (
        <Perch
          key={k}
          x={perchX(k)}
          grown={k < perches}
          flag={
            overPerches && tested && k >= group.length && k < perches
              ? 'empty'
              : undefined
          }
        />
      ))}
      {solved &&
        group.map((_, k) => (
          <g key={k} transform={`translate(${perchX(k) + 18} ${BRANCH_Y - 4})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse
                key={a}
                cx="0"
                cy="-4"
                rx="2.6"
                ry="4.4"
                fill="#f9c8d8"
                stroke="#c46a84"
                strokeWidth="0.6"
                transform={`rotate(${a})`}
              />
            ))}
            <circle r="2" fill="#f2c94c" />
          </g>
        ))}
      <Kes x={50} y={BRANCH_Y - 26} s={1.05} />
      {/* The leaf calls and the twig that joins them. */}
      <Leaf
        trait={first}
        x={80}
        y={64}
        tilt={-8}
        onClick={solved ? undefined : cycle('first')}
      />
      <Leaf
        trait={second}
        x={232}
        y={64}
        tilt={8}
        onClick={solved ? undefined : cycle('second')}
      />
      <g
        onClick={
          solved ? undefined : () => onSet('join', both ? 'either' : 'both')
        }
        style={solved ? undefined : { cursor: 'pointer' }}
      >
        <path
          d="M96 70 Q156 94 216 70"
          stroke={barkDark}
          strokeWidth="2.4"
          fill="none"
        />
        <path
          d="M96 70 Q156 94 216 70"
          stroke={leafLight}
          strokeWidth="0.8"
          fill="none"
        />
        <Tab
          x={156}
          y={72}
          text={`${both ? 'Both' : 'Either'} · ${formula}`}
          fill={both ? '#7c3aed' : '#0f766e'}
          size={12}
        />
      </g>
      <Tab
        x={156}
        y={97}
        text={`${perches} perch${perches === 1 ? '' : 'es'}`}
        fill={leafDark}
        size={11}
      />
      {supported && !solved && <GatherSupport data={data} short={short} />}
      {/* The crew: waiting on the roots, or answering the call. */}
      {data.crew.map((n, i) => {
        const k = group.indexOf(n);
        const moved = tested && k >= 0;
        if (!moved)
          return (
            <FlitArt
              key={n}
              id={n}
              x={groundX(i, data.crew.length)}
              y={226}
              name
              ring={flag(n)}
            />
          );
        const perched = k < perches;
        return (
          <g key={n}>
            <circle
              cx={groundX(i, data.crew.length)}
              cy={238}
              r="9"
              fill="none"
              stroke="#3e6b3a"
              strokeDasharray="2 2"
              opacity="0.6"
            />
            <FlitArt
              id={n}
              x={perchX(k)}
              y={perched ? BRANCH_Y - 25 : 122}
              gliding={!perched}
              ring={flag(n)}
            />
          </g>
        );
      })}
      {tested &&
        !solved &&
        data.crew.map((n, i) =>
          flag(n) === 'missing' ? (
            <Note
              key={n}
              x={groundX(i, data.crew.length)}
              y={196}
              text="missing"
              color={amber}
            />
          ) : null,
        )}
      {tested &&
        !solved &&
        group.map((n, k) =>
          flag(n) === 'extra' && group.length <= perches ? (
            <Note key={n} x={perchX(k)} y={BRANCH_Y + 24} text="extra" />
          ) : null,
        )}
      {overPerches && (
        <Note
          x={perchX(Math.min(perches - 1, 7))}
          y={BRANCH_Y + 24}
          text="empty"
        />
      )}
      {tested && !solved && group.length > perches && (
        <Note
          x={perchX(Math.min(group.length - 1, 7))}
          y={BRANCH_Y + 24}
          text={`${group.length - perches} without a perch`}
        />
      )}
      {solved && <FeatureBadge name={data.feature} x={474} y={44} />}
    </g>
  );
}

function RollRow({
  label,
  ids,
  x,
  y,
  link,
}: {
  label: string;
  ids: readonly number[];
  x: number;
  y: number;
  link: readonly number[];
}) {
  return (
    <g>
      <text x={x} y={y + 4} fontSize="11" fontWeight="800" fill={leafDark}>
        {label}
      </text>
      {ids.map((n, i) => (
        <g key={n}>
          <circle
            cx={x + 40 + i * 22}
            cy={y}
            r="8.2"
            fill={link.includes(n) ? '#7c3aed' : '#fff'}
            stroke={leafDark}
            strokeWidth="1.2"
          />
          <text
            x={x + 40 + i * 22}
            y={y + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={link.includes(n) ? '#fff' : ink}
          >
            {n}
          </text>
        </g>
      ))}
    </g>
  );
}

function GatherSupport({
  data,
  short,
}: {
  data: Extract<GroveData, { mode: 'gather' }>;
  short: string;
}) {
  const inCrew = (t: Trait) => data.crew.filter((n) => has(n, t));
  const panel = (children: ReactNode, h = 58) => (
    <g transform="translate(262 2)">
      <rect
        x={6}
        y={36}
        width={206}
        height={h}
        rx="10"
        fill="#fff"
        fillOpacity="0.94"
        stroke="#7c3aed"
        strokeWidth="1.4"
      />
      {children}
    </g>
  );
  if (short === 'l1' || short === 'l3') {
    const [a, b] =
      short === 'l1' ? (['F', 'S'] as const) : (['F', 'C'] as const);
    const shared = inCrew(a).filter((n) => has(n, b));
    const ra = inCrew(a);
    const rb = inCrew(b);
    return panel(
      <g>
        <RollRow label={`${a} roll`} ids={ra} x={16} y={52} link={shared} />
        <RollRow label={`${b} roll`} ids={rb} x={16} y={80} link={shared} />
        {shared.map((n) => (
          <path
            key={n}
            d={`M${56 + ra.indexOf(n) * 22} 60 L${56 + rb.indexOf(n) * 22} 72`}
            stroke="#7c3aed"
            strokeWidth="2.4"
            strokeDasharray={short === 'l3' ? undefined : '3 2'}
          />
        ))}
        <text
          x={206}
          y={70}
          textAnchor="end"
          fontSize="11"
          fontWeight="700"
          fill="#5b21b6"
        >
          {short === 'l1' ? 'on both lists' : 'count once'}
        </text>
      </g>,
    );
  }
  if (short === 'l6')
    return panel(
      <g>
        <FlitArt id={7} x={34} y={66} s={0.9} badge="none" />
        <text x={62} y={56} fontSize="11" fontWeight="800" fill="#5b21b6">
          Plum (7) has:
        </text>
        <TraitIcon trait="S" x={72} y={76} />
        <text x={84} y={80} fontSize="11" fontWeight="700" fill={ink}>
          spots
        </text>
        <TraitIcon trait="C" x={138} y={76} />
        <text x={150} y={80} fontSize="11" fontWeight="700" fill={ink}>
          and curls
        </text>
      </g>,
    );
  // R1: two loops that do not touch.
  return panel(
    <g>
      <ellipse
        cx={60}
        cy={66}
        rx="46"
        ry="20"
        fill="none"
        stroke="#7c3aed"
        strokeWidth="2"
      />
      <ellipse
        cx={160}
        cy={66}
        rx="46"
        ry="20"
        fill="none"
        stroke="#0f766e"
        strokeWidth="2"
      />
      <text
        x={60}
        y={61}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#5b21b6"
      >
        S
      </text>
      <text
        x={160}
        y={61}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#0f766e"
      >
        C
      </text>
      <text
        x={60}
        y={78}
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        fill={ink}
      >
        {inCrew('S').join(', ')}
      </text>
      <text
        x={160}
        y={78}
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        fill={ink}
      >
        {inCrew('C').join(', ')}
      </text>
    </g>,
  );
}

/* ---------- Shelter: a living Venn diagram with leaf awnings ---------- */

const VENN = {
  f: [128, 134] as const,
  s: [218, 134] as const,
  r: 78,
  top: 70.3,
  bottom: 197.7,
  x: 173,
};
const REGION_PATH: Readonly<Record<Region, string>> = {
  both: `M${VENN.x} ${VENN.top} A78 78 0 0 1 ${VENN.x} ${VENN.bottom} A78 78 0 0 1 ${VENN.x} ${VENN.top} Z`,
  frillOnly: `M${VENN.x} ${VENN.top} A78 78 0 1 0 ${VENN.x} ${VENN.bottom} A78 78 0 0 1 ${VENN.x} ${VENN.top} Z`,
  spotsOnly: `M${VENN.x} ${VENN.top} A78 78 0 1 1 ${VENN.x} ${VENN.bottom} A78 78 0 0 0 ${VENN.x} ${VENN.top} Z`,
  neither: `M8 8 H334 V252 H8 Z M${VENN.x} ${VENN.top} A78 78 0 1 0 ${VENN.x} ${VENN.bottom} A78 78 0 1 0 ${VENN.x} ${VENN.top} Z`,
};
const UNION_PATH = `M${VENN.x} ${VENN.top} A78 78 0 1 0 ${VENN.x} ${VENN.bottom} A78 78 0 1 0 ${VENN.x} ${VENN.top} Z`;
const SPOT: Readonly<Record<number, readonly [number, number]>> = {
  1: [34, 222],
  4: [308, 222],
  2: [90, 104],
  6: [90, 170],
  5: [173, 104],
  8: [173, 170],
  3: [256, 104],
  7: [256, 170],
};
const REGION_LABEL: Readonly<Record<Region, readonly [number, number]>> = {
  frillOnly: [88, 141],
  both: [173, 141],
  spotsOnly: [258, 141],
  neither: [173, 238],
};

function ShelterScene({
  data,
  props,
  id,
}: {
  data: Extract<GroveData, { mode: 'shelter' }>;
  props: SceneProps;
  id: string;
}) {
  const { level, setup, outcome, misconception, onSet, supported } = props;
  const short = shortId(level.id);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const covered = sheltered(data.crew, setup);
  const cups = Number(setup.cups);
  const ringFor = (n: number): Ring => {
    if (!tested) return undefined;
    if (solved) return covered.includes(n) ? 'ok' : undefined;
    if (misconception === `grove-extra-${n}`) return 'extra';
    if (misconception === `grove-missing-${n}`) return 'missing';
    if (
      (misconception === 'grove-l2-neither' && n === 3) ||
      (misconception === 'grove-l7-neither' && n === 2)
    )
      return 'missing';
    return undefined;
  };
  const cupNote =
    tested && !solved
      ? misconception === 'grove-cups-over' || misconception === 'grove-l4-four'
        ? 'spare'
        : misconception === 'grove-cups-short'
          ? 'short'
          : null
      : null;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-deck`}>
          <rect x="8" y="8" width="326" height="244" rx="14" />
        </clipPath>
      </defs>
      <Shadow dy={5} opacity={0.2}>
        <rect x="8" y="8" width="326" height="244" rx="14" />
      </Shadow>
      <rect
        x="8"
        y="8"
        width="326"
        height="244"
        rx="14"
        fill={`url(#${id}-planks)`}
        stroke={barkDark}
        strokeWidth="2"
      />
      {/* Mist rising through the deck. */}
      {short === 'l2' &&
        [60, 150, 240, 300].map((x, i) => (
          <path
            key={x}
            d={`M${x} 246 q-10 -20 4 -36 q12 -16 0 -34`}
            stroke="#ffffff"
            strokeWidth="5"
            fill="none"
            opacity={0.45 - (i % 2) * 0.1}
            strokeLinecap="round"
          />
        ))}
      <g clipPath={`url(#${id}-deck)`}>
        {REGIONS.map((r) => {
          const down = setup[r] === 'lowered';
          return (
            <path
              key={r}
              d={REGION_PATH[r]}
              fillRule="evenodd"
              fill={
                down
                  ? `url(#${id}-awning)`
                  : r === 'neither'
                    ? 'none'
                    : '#f4f9ee'
              }
              fillOpacity={down ? 0.92 : 0.7}
              onClick={
                solved ? undefined : () => onSet(r, down ? 'raised' : 'lowered')
              }
              style={solved ? undefined : { cursor: 'pointer' }}
            />
          );
        })}
        {supported && !solved && short === 'l2' && (
          <circle
            cx={VENN.f[0]}
            cy={VENN.f[1]}
            r={VENN.r}
            fill={`url(#${id}-hatch)`}
            opacity="0.7"
            pointerEvents="none"
          />
        )}
        {supported && !solved && short === 'l7' && (
          <path
            d={REGION_PATH.both}
            fill="#fff7c2"
            opacity="0.85"
            stroke="#f59e0b"
            strokeWidth="3"
            pointerEvents="none"
          />
        )}
        {solved && short === 'l7' && (
          <g pointerEvents="none">
            <path d={REGION_PATH.both} fill="#fff4b8" opacity="0.9" />
            {[-20, 0, 20].map((dx) => (
              <path
                key={dx}
                d={`M${VENN.x + dx} 74 L${VENN.x + dx * 1.6} 196`}
                stroke="#fde68a"
                strokeWidth="5"
                opacity="0.6"
              />
            ))}
          </g>
        )}
      </g>
      <circle
        cx={VENN.f[0]}
        cy={VENN.f[1]}
        r={VENN.r}
        fill="none"
        stroke="#b7791f"
        strokeWidth="2.6"
        pointerEvents="none"
      />
      <circle
        cx={VENN.s[0]}
        cy={VENN.s[1]}
        r={VENN.r}
        fill="none"
        stroke="#7c4a8a"
        strokeWidth="2.6"
        strokeDasharray="7 4"
        pointerEvents="none"
      />
      {supported && !solved && (short === 'l2' || short === 'l4') && (
        <rect
          x="11"
          y="11"
          width="320"
          height="238"
          rx="12"
          fill="none"
          stroke="#2563eb"
          strokeWidth="3"
          strokeDasharray="8 5"
          pointerEvents="none"
        />
      )}
      {supported && !solved && short === 'r2' && (
        <path
          d={UNION_PATH}
          fill="none"
          stroke="#2563eb"
          strokeWidth="4"
          pointerEvents="none"
        />
      )}
      {solved && short === 'r2' && (
        <g pointerEvents="none">
          {[SPOT[1], SPOT[4]].map(([x, y]) => (
            <path
              key={x}
              d={`M${x - 24} ${y + 14} Q${x} ${y - 40} ${x + 24} ${y + 14} Z`}
              fill="#c48a4a"
              opacity="0.35"
              stroke="#8a5a2b"
              strokeWidth="2"
            />
          ))}
        </g>
      )}
      <Tab x={100} y={40} text="F · frill" fill="#b7791f" size={11} />
      <Tab x={246} y={40} text="S · spots" fill="#7c4a8a" size={11} />
      <Tab x={40} y={22} text="U · crew" fill={leafDark} size={11} />
      {REGIONS.map((r) => {
        const [x, y] = REGION_LABEL[r];
        const down = setup[r] === 'lowered';
        return (
          <g key={r} pointerEvents="none">
            <rect
              x={x - REGION_NAMES[r].length * 3.4 - 6}
              y={y - 11}
              width={REGION_NAMES[r].length * 6.8 + 12}
              height="16"
              rx="8"
              fill={down ? leafDark : '#fff'}
              fillOpacity={down ? 1 : 0.9}
              stroke={leafDark}
              strokeWidth="1"
            />
            <text
              x={x}
              y={y + 1}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={down ? '#fff' : leafDark}
            >
              {REGION_NAMES[r]}
            </text>
          </g>
        );
      })}
      {data.crew.map((n) => {
        const [x, y] = SPOT[n];
        return (
          <FlitArt
            key={n}
            id={n}
            x={x}
            y={y}
            ring={ringFor(n)}
            badge={x > 300 ? 'left' : 'right'}
          />
        );
      })}
      {tested &&
        !solved &&
        data.crew.map((n) => {
          const r = ringFor(n);
          if (!r) return null;
          const [x, y] = SPOT[n];
          return (
            <Note
              key={n}
              // The note stays on the board when the flit sits in a corner.
              x={Math.max(52, x)}
              y={y - 30}
              text={r === 'extra' ? 'not this one' : 'needs shelter'}
              color={r === 'extra' ? miss : amber}
            />
          );
        })}
      <ShelterPanel
        data={data}
        setup={props.setup}
        covered={covered}
        cups={cups}
        tested={tested}
        solved={solved}
        note={cupNote}
        supported={!!supported && short === 'l4'}
      />
    </g>
  );
}

function ShelterPanel({
  data,
  covered,
  cups,
  tested,
  solved,
  note,
  supported,
}: {
  data: GroveData;
  setup: SceneProps['setup'];
  covered: readonly number[];
  cups: number;
  tested: boolean;
  solved: boolean;
  note: string | null;
  supported: boolean;
}) {
  return (
    <g>
      <Shadow dy={3}>
        <rect x="342" y="8" width="132" height="244" rx="12" />
      </Shadow>
      <rect
        x="342"
        y="8"
        width="132"
        height="244"
        rx="12"
        fill={paper}
        stroke="#c9ad7e"
        strokeWidth="1.4"
      />
      <Kes x={360} y={28} s={0.85} />
      <text
        x={418}
        y={25}
        textAnchor="middle"
        fontSize="12"
        fontWeight="800"
        fill={leafDark}
      >
        Crew roll
      </text>
      {FULL_CREW.map((n, k) => {
        const here = data.crew.includes(n);
        const y = 48 + k * 19;
        const f = flitById(n);
        return (
          <g key={n} opacity={here ? 1 : supported ? 0.75 : 0.45}>
            <circle
              cx={356}
              cy={y}
              r="7.6"
              fill={here ? leafDark : 'none'}
              stroke={here ? leafDark : '#8b8b7a'}
              strokeDasharray={here ? undefined : '2.5 2'}
            />
            <text
              x={356}
              y={y + 3.9}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={here ? '#fff' : '#66665a'}
            >
              {n}
            </text>
            <text
              x={368}
              y={y + 4}
              fontSize="11"
              fontWeight="700"
              fill={ink}
              textDecoration={here ? undefined : 'line-through'}
            >
              {f.name}
            </text>
            {here ? (
              f.traits.map((t, i) => (
                <TraitIcon key={t} trait={t} x={430 + i * 15} y={y} s={0.62} />
              ))
            ) : (
              <text
                x={466}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fontWeight="700"
                fill={supported ? '#2563eb' : '#66665a'}
              >
                away
              </text>
            )}
          </g>
        );
      })}
      <text x={350} y={206} fontSize="11" fontWeight="800" fill={leafDark}>
        Seed cups: {cups}
        {note && (
          <tspan fill={miss} dx="4">
            {`· ${note}`}
          </tspan>
        )}
      </text>
      {Array.from({ length: 8 }, (_, k) => {
        const x = 362 + (k % 4) * 28;
        const y = 222 + Math.floor(k / 4) * 20;
        const set = k < cups;
        const owner = tested && set ? covered[k] : undefined;
        const spare = tested && set && owner === undefined;
        return (
          <g key={k}>
            <path
              d={`M${x - 9} ${y - 6} h18 l-3 12 h-12 z`}
              fill={set ? (spare ? '#fde3cf' : '#d6a35c') : 'none'}
              stroke={set ? (spare ? miss : '#8a5a2b') : '#b9a98a'}
              strokeWidth={spare ? 1.8 : 1.2}
              strokeDasharray={set ? undefined : '2.5 2'}
            />
            {owner !== undefined && (
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill={solved ? '#0f4022' : ink}
              >
                {owner}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ---------- Steer: two boughs, a middle sling and the trunk ---------- */

type P2 = readonly [number, number];
const quad = (a: P2, q: P2, b: P2, t: number): P2 => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * q[0] + t ** 2 * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * q[1] + t ** 2 * b[1],
];
const SEATS = [0.92, 0.77, 0.62, 0.47, 0.32, 0.17];

/** Boughs bend with their load: the heavier side dips, the lighter side lifts a little. */
function boughs(dip: number) {
  const l = dip > 0 ? dip : dip * 0.35;
  const r = dip < 0 ? -dip : -dip * 0.35;
  const left = {
    a: [236, 96] as P2,
    q: [140, 72 + l * 0.4] as P2,
    b: [26, 112 + l] as P2,
  };
  const right = {
    a: [244, 96] as P2,
    q: [340, 72 + r * 0.4] as P2,
    b: [454, 112 + r] as P2,
  };
  return { left, right };
}
const SLING_T = 0.3;

function boughPath(b: { a: P2; q: P2; b: P2 }, width: number) {
  const n: P2 = [0, -1];
  return `M${b.a[0]} ${b.a[1] - width} Q${b.q[0]} ${b.q[1] - width} ${b.b[0]} ${b.b[1] - width * 0.35} L${b.b[0]} ${b.b[1] + width * 0.35} Q${b.q[0]} ${b.q[1] + width + n[1] * 0} ${b.a[0]} ${b.a[1] + width} Z`;
}

function steerSpots(at: Places, dip: number, sag: number, tested: boolean) {
  const { left, right } = boughs(dip);
  const pos = new Map<
    number,
    { x: number; y: number; badge: 'left' | 'right'; s: number }
  >();
  const seat = (ids: readonly number[], b: { a: P2; q: P2; b: P2 }) =>
    ids.forEach((n, i) => {
      const [x, y] = quad(b.a, b.q, b.b, SEATS[i] ?? 0.2);
      pos.set(n, { x, y: y - 18, badge: 'right', s: 0.82 });
    });
  seat(at.left, left);
  seat(at.right, right);
  const l = quad(left.a, left.q, left.b, SLING_T);
  const r = quad(right.a, right.q, right.b, SLING_T);
  at.sling.forEach((n, i) => {
    const x = 240 + (i - (at.sling.length - 1) / 2) * 22;
    const t = (x - l[0]) / (r[0] - l[0]);
    const y = l[1] + (r[1] - l[1]) * t + sag * 4 * t * (1 - t);
    pos.set(n, { x, y: y - 14, badge: 'right', s: 0.78 });
  });
  at.trunk.forEach((n, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    pos.set(n, {
      x: 240 + side * 22,
      y: (tested ? 162 : 122) + i * 15,
      badge: side < 0 ? 'left' : 'right',
      s: 0.78,
    });
  });
  return { pos, left, right, slingEnds: [l, r] as const };
}

function SteerScene({
  data,
  props,
}: {
  data: Extract<GroveData, { mode: 'steer' }>;
  props: SceneProps;
}) {
  const { level, setup, outcome, misconception, onSet, supported } = props;
  const short = shortId(level.id);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const at = placesFor(data.crew, setup);
  const waiting: Places = { left: [], right: [], sling: [], trunk: data.crew };
  const shown = tested ? at : waiting;
  const dip = tested
    ? Math.max(-16, Math.min(16, (at.left.length - at.right.length) * 4))
    : 0;
  const slingSag = solved && short === 'l5' ? 40 : 46;
  const { pos, left, right, slingEnds } = steerSpots(
    shown,
    dip,
    slingSag,
    tested,
  );
  const wakes = solved && short === 'l8' ? garden(setup) : null;
  const ringFor = (n: number): Ring => {
    if (!tested || solved) return undefined;
    if (
      misconception === 'grove-l8-split' &&
      (SINGLE_MARKED as readonly number[]).includes(n)
    )
      return 'missing';
    if (
      misconception === 'grove-l8-pair' &&
      (DOUBLE_MARKED as readonly number[]).includes(n)
    )
      return 'extra';
    if (
      misconception === 'grove-side' &&
      data.rule === 'places' &&
      data.places
    ) {
      const want = data.places.left.includes(n)
        ? at.left
        : data.places.right.includes(n)
          ? at.right
          : null;
      if (want && !want.includes(n)) return 'extra';
    }
    return undefined;
  };
  const cycle = (key: 'left' | 'right') => () => {
    const order: BoughCall[] = [
      'F',
      'S',
      'Fp',
      'Sp',
      'both',
      'either',
      'neither',
      'notBoth',
    ];
    onSet(
      key,
      order[(order.indexOf(setup[key] as BoughCall) + 1) % order.length],
    );
  };
  const slingBad =
    tested &&
    !solved &&
    (misconception === 'grove-sling' ||
      misconception === 'grove-l8-sling' ||
      misconception === 'grove-l5-both-left');
  const trunkBad = tested && !solved && misconception === 'grove-trunk';
  const [sl, sr] = slingEnds;
  return (
    <g>
      {wakes === 'night' &&
        [60, 120, 180, 300, 360, 420].map((x, i) => (
          <g key={x}>
            <circle
              cx={x}
              cy={196 + (i % 2) * 10}
              r="9"
              fill="#fde68a"
              opacity="0.25"
            />
            <ellipse
              cx={x}
              cy={196 + (i % 2) * 10}
              rx="3.4"
              ry="5"
              fill="#fff3b0"
              stroke="#d4a017"
              strokeWidth="1"
            />
          </g>
        ))}
      {wakes === 'day' &&
        [52, 104, 156, 324, 376, 428].map((x) => (
          <g key={x} transform={`translate(${x} 214)`}>
            <path d="M0 14 V0" stroke="#3e7d45" strokeWidth="1.8" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse
                key={a}
                cx="0"
                cy="-5"
                rx="3"
                ry="5.4"
                fill="#f9a8d4"
                stroke="#be185d"
                strokeWidth="0.6"
                transform={`rotate(${a})`}
              />
            ))}
            <circle r="2.6" fill="#facc15" />
          </g>
        ))}
      {/* The canopy of the tallest tree, behind Kes. */}
      <g opacity={wakes === 'night' ? 0.75 : 1}>
        <ellipse cx="240" cy="44" rx="96" ry="40" fill={leafDark} />
        <ellipse cx="196" cy="58" rx="56" ry="30" fill={leaf} />
        <ellipse cx="286" cy="56" rx="60" ry="30" fill={leaf} />
        <ellipse
          cx="240"
          cy="34"
          rx="58"
          ry="26"
          fill={leafLight}
          opacity="0.85"
        />
        {[176, 212, 252, 296, 228, 270].map((x, i) => (
          <circle
            key={x}
            cx={x}
            cy={30 + (i % 3) * 14}
            r="3"
            fill="#a7d08a"
            opacity="0.8"
          />
        ))}
      </g>
      {solved && short === 'bonus' && (
        <g>
          {Array.from({ length: 15 }, (_, k) => {
            const t = (k + 0.5) / 15;
            const x = left.b[0] + 26 + (right.b[0] - left.b[0] - 52) * t;
            const y = left.b[1] + 28 + 34 * 4 * t * (1 - t);
            return (
              <rect
                key={k}
                x={x - 11}
                y={y - 3}
                width="22"
                height="7"
                rx="2"
                fill="#c9a15a"
                stroke="#8a5a2b"
                strokeWidth="1"
              />
            );
          })}
          <path
            d={`M${left.b[0] + 26} ${left.b[1] + 20} Q240 ${left.b[1] + 92} ${right.b[0] - 26} ${right.b[1] + 20}`}
            stroke="#8a5a2b"
            strokeWidth="2"
            fill="none"
          />
          <path
            d={`M${left.b[0] + 26} ${left.b[1] + 30} Q240 ${left.b[1] + 102} ${right.b[0] - 26} ${right.b[1] + 30}`}
            stroke="#8a5a2b"
            strokeWidth="1.6"
            fill="none"
          />
        </g>
      )}
      {/* Trunk with two lifted root feet. */}
      <path
        d="M218 252 Q222 160 226 96 L254 96 Q258 160 262 252 Z"
        fill={bark}
        stroke={barkDark}
        strokeWidth="1.6"
      />
      <path
        d="M232 110 q-4 50 2 130 M248 120 q4 50 -2 120"
        stroke={barkDark}
        strokeWidth="1"
        fill="none"
        opacity="0.55"
      />
      <path
        d="M220 240 q-26 2 -40 16 h34 z M260 240 q26 2 40 16 h-34 z"
        fill={bark}
        stroke={barkDark}
        strokeWidth="1.4"
      />
      {trunkBad && (
        <rect
          x="196"
          y="128"
          width="88"
          height="128"
          rx="14"
          fill="none"
          stroke={miss}
          strokeWidth="2.6"
          strokeDasharray="5 3"
        />
      )}
      {/* The two flexible boughs. */}
      <path
        d={boughPath(left, 6)}
        fill={bark}
        stroke={barkDark}
        strokeWidth="1.4"
      />
      <path
        d={boughPath(right, 6)}
        fill={bark}
        stroke={barkDark}
        strokeWidth="1.4"
      />
      {[left.b, right.b].map(([x, y], i) => (
        <g key={x}>
          <path
            d={`M${x} ${y} q${i ? 14 : -14} -16 ${i ? 4 : -4} -26 q${i ? -10 : 10} 12 ${i ? -4 : 4} 26z`}
            fill={leafLight}
            stroke={leafDark}
            strokeWidth="1"
          />
          <path
            d={`M${x} ${y} q${i ? 18 : -18} 2 ${i ? 20 : -20} 16 q${i ? -14 : 14} -2 ${i ? -20 : 20} -16z`}
            fill={leaf}
            stroke={leafDark}
            strokeWidth="1"
          />
        </g>
      ))}
      {[left, right].flatMap((bough, side) =>
        [0.42, 0.6, 0.8].map((t) => {
          const [x, y] = quad(bough.a, bough.q, bough.b, t);
          return (
            <g key={`${side}-${t}`}>
              <path
                d={`M${x} ${y + 4} q-7 10 -2 20 q7 -8 2 -20z`}
                fill={leaf}
                stroke={leafDark}
                strokeWidth="0.8"
              />
              <path
                d={`M${x + 6} ${y + 4} q8 8 4 17 q-7 -6 -4 -17z`}
                fill={leafLight}
                stroke={leafDark}
                strokeWidth="0.8"
              />
            </g>
          );
        }),
      )}
      {/* The middle sling, woven between the boughs. */}
      <path
        d={`M${sl[0]} ${sl[1]} Q240 ${(sl[1] + sr[1]) / 2 + slingSag * 2} ${sr[0]} ${sr[1]}`}
        fill="none"
        stroke={slingBad ? miss : '#a7793f'}
        strokeWidth={slingBad ? 3.4 : 2.6}
        strokeDasharray={slingBad ? '6 3' : undefined}
      />
      <path
        d={`M${sl[0] + 14} ${sl[1] + 12} Q240 ${(sl[1] + sr[1]) / 2 + slingSag * 2 - 8} ${sr[0] - 14} ${sr[1] + 12}`}
        fill="none"
        stroke="#c9a15a"
        strokeWidth="1.4"
        opacity="0.8"
      />
      {short === 'l8' && (
        <g>
          <path
            d={`M${left.b[0] + 8} ${left.b[1] + 4} v12`}
            stroke={leafDark}
            strokeWidth="1.6"
          />
          <circle
            cx={left.b[0] + 8}
            cy={left.b[1] + 22}
            r="8"
            fill={wakes === 'day' ? '#facc15' : '#fde68a'}
            stroke="#b45309"
            strokeWidth="1.4"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path
              key={a}
              d="M0 -10 V-13"
              stroke="#b45309"
              strokeWidth="1.4"
              transform={`translate(${left.b[0] + 8} ${left.b[1] + 22}) rotate(${a})`}
            />
          ))}
          <path
            d={`M${right.b[0] - 8} ${right.b[1] + 4} v12`}
            stroke={leafDark}
            strokeWidth="1.6"
          />
          <path
            d={`M${right.b[0] - 8} ${right.b[1] + 12} l3 6 l6 1 l-4.5 4 l1.5 6 l-6 -3 l-6 3 l1.5 -6 l-4.5 -4 l6 -1z`}
            fill={wakes === 'night' ? '#fff3b0' : '#c7d2fe'}
            stroke="#4338ca"
            strokeWidth="1.2"
          />
        </g>
      )}
      {wakes === 'day' && (
        <g>
          <path
            d={`M${pos.get(5)?.x ?? 150} 30 q40 -10 80 6`}
            stroke={leafDark}
            strokeWidth="1"
            fill="none"
          />
        </g>
      )}
      {solved && short === 'r3' && pos.get(1) && (
        <g>
          <path
            d={`M${(pos.get(1)?.x ?? 240) - 16} ${(pos.get(1)?.y ?? 120) + 13} h32`}
            stroke="#8a5a2b"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={`M${(pos.get(1)?.x ?? 240) - 14} ${(pos.get(1)?.y ?? 120) + 12} L${sl[0] + 30} ${sl[1] + 10} M${(pos.get(1)?.x ?? 240) + 14} ${(pos.get(1)?.y ?? 120) + 12} L${sr[0] - 30} ${sr[1] + 10}`}
            stroke="#a7793f"
            strokeWidth="1.6"
          />
        </g>
      )}
      <Kes x={240} y={74} s={1} />
      {/* Bough call tags: click to change the call. */}
      {(['left', 'right'] as const).map((side) => {
        const call = setup[side] as BoughCall;
        const x = side === 'left' ? 66 : 414;
        return (
          <g
            key={side}
            onClick={solved ? undefined : cycle(side)}
            style={solved ? undefined : { cursor: 'pointer' }}
          >
            <rect
              x={x - 56}
              y={32}
              width="112"
              height="22"
              rx="11"
              fill={paper}
              stroke={side === 'left' ? '#b7791f' : '#7c4a8a'}
              strokeWidth="1.6"
            />
            <text
              x={x}
              y={47}
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill={ink}
            >
              {`${side === 'left' ? 'Left' : 'Right'}: ${BOUGH_FORMULA[call]}`}
            </text>
          </g>
        );
      })}
      {data.crew.map((n) => {
        const p = pos.get(n);
        if (!p) return null;
        return (
          <FlitArt
            key={n}
            id={n}
            x={p.x}
            y={p.y}
            s={p.s}
            ring={ringFor(n)}
            badge={p.badge}
          />
        );
      })}
      {!tested && (
        <Tab
          x={240}
          y={251}
          text="Crew waiting on the trunk"
          fill={leafDark}
          size={11}
        />
      )}
      {tested && !solved && misconception === 'grove-l8-split' && (
        <Note x={240} y={250} text="single-mark group split" color={amber} />
      )}
      {tested && !solved && misconception === 'grove-l8-pair' && (
        <Note x={240} y={250} text="pair must ride left" />
      )}
      {tested && !solved && misconception === 'grove-side' && (
        <Note x={240} y={250} text="wrong bough" />
      )}
      {slingBad && <Note x={240} y={150} text="check the sling" />}
      {trunkBad && <Note x={334} y={250} text="check the trunk" />}
      {supported && !solved && <SteerSupport data={data} short={short} />}
      {solved && (
        <FeatureBadge
          name={
            wakes === 'day'
              ? 'Day garden'
              : wakes === 'night'
                ? 'Night garden'
                : data.feature
          }
          x={474}
          y={6}
        />
      )}
    </g>
  );
}

function MiniVenn({
  x,
  y,
  fill,
  label,
}: {
  x: number;
  y: number;
  fill: 'overlap' | 'union';
  label: string;
}) {
  const l = `M${x - 8} ${y} m-18 0 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0`;
  return (
    <g>
      <rect
        x={x - 40}
        y={y - 24}
        width="80"
        height="48"
        rx="6"
        fill={fill === 'union' ? '#fff' : '#e0e7ff'}
        stroke="#4338ca"
        strokeWidth="1"
      />
      {fill === 'union' ? (
        <>
          <circle cx={x - 8} cy={y} r="18" fill="#c7d2fe" stroke="#4338ca" />
          <circle cx={x + 8} cy={y} r="18" fill="#c7d2fe" stroke="#4338ca" />
        </>
      ) : (
        <>
          <path d={l} fill="#fff" stroke="#4338ca" />
          <circle cx={x + 8} cy={y} r="18" fill="none" stroke="#4338ca" />
          <path
            d={`M${x} ${y - 16} A18 18 0 0 1 ${x} ${y + 16} A18 18 0 0 1 ${x} ${y - 16}`}
            fill="#4338ca"
            opacity="0.7"
          />
        </>
      )}
      <text
        x={x}
        y={y + 36}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#312e81"
      >
        {label}
      </text>
    </g>
  );
}

function SteerSupport({
  data,
  short,
}: {
  data: Extract<GroveData, { mode: 'steer' }>;
  short: string;
}) {
  const panel = (x: number, children: ReactNode) => (
    <g key={x}>
      <rect
        x={x}
        y={170}
        width="146"
        height="84"
        rx="10"
        fill="#fff"
        fillOpacity="0.94"
        stroke="#4338ca"
        strokeWidth="1.4"
      />
      {children}
    </g>
  );
  if (data.rule === 'places' && data.places) {
    const p = data.places;
    if (short === 'r3')
      return (
        <>
          {panel(
            8,
            <g>
              <text
                x={81}
                y={190}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#312e81"
              >
                Left riders lack
              </text>
              <TraitIcon trait="F" x={81} y={214} s={1.3} />
              <path d="M66 228 L96 200" stroke={miss} strokeWidth="2.6" />
              <text
                x={81}
                y={246}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={ink}
              >
                {`3, 7 and sling ${p.sling.join(', ')}`}
              </text>
            </g>,
          )}
          {panel(
            326,
            <g>
              <text
                x={399}
                y={190}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#312e81"
              >
                Right riders lack
              </text>
              <TraitIcon trait="S" x={399} y={214} s={1.3} />
              <path d="M384 228 L414 200" stroke={miss} strokeWidth="2.6" />
              <text
                x={399}
                y={246}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={ink}
              >
                {`2, 6 and sling ${p.sling.join(', ')}`}
              </text>
            </g>,
          )}
        </>
      );
    return (
      <>
        {(['left', 'right'] as const).map((side) =>
          panel(
            side === 'left' ? 8 : 326,
            <g>
              <text
                x={side === 'left' ? 81 : 399}
                y={192}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#312e81"
              >
                {side === 'left' ? 'Left call reaches' : 'Right call reaches'}
              </text>
              <text
                x={side === 'left' ? 81 : 399}
                y={216}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill={ink}
              >
                {p[side].join(', ')}
              </text>
              <text
                x={side === 'left' ? 81 : 399}
                y={240}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#7c3aed"
              >
                {`+ sling ${p.sling.join(', ')}`}
              </text>
            </g>,
          ),
        )}
      </>
    );
  }
  if (data.rule === 'partition')
    return (
      <>
        {panel(
          8,
          <MiniVenn x={81} y={200} fill="overlap" label="overlap | the rest" />,
        )}
        {panel(
          326,
          <MiniVenn x={399} y={200} fill="union" label="union | outside" />,
        )}
      </>
    );
  return panel(
    8,
    <g>
      <ellipse
        cx={81}
        cy={206}
        rx="62"
        ry="28"
        fill="#e0e7ff"
        stroke="#4338ca"
        strokeWidth="1.6"
      />
      <ellipse cx={81} cy={210} rx="24" ry="13" fill="#4338ca" opacity="0.75" />
      <text
        x={81}
        y={214}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#fff"
      >
        F ∩ S
      </text>
      <text
        x={81}
        y={190}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#312e81"
      >
        F ∪ S
      </text>
      <text
        x={81}
        y={248}
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={ink}
      >
        smaller inside larger
      </text>
    </g>,
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('grove');
  const data = groveData(props.level);
  const solved = props.outcome === 'solved';
  const wakes =
    solved && shortId(props.level.id) === 'l8' ? garden(props.setup) : null;
  return (
    <Backdrop
      id={id}
      mode={data.mode}
      night={wakes === 'night'}
      dawn={wakes === 'day'}
    >
      {data.mode === 'gather' && <GatherScene data={data} props={props} />}
      {data.mode === 'shelter' && (
        <ShelterScene data={data} props={props} id={id} />
      )}
      {data.mode === 'steer' && <SteerScene data={data} props={props} />}
      {data.mode !== 'shelter' && <CrewRoll data={data} />}
    </Backdrop>
  );
}

/* ---------- 3D model ---------- */

const cream = '#f6e7cf';
const curl3 = '#4a2c1c';

/** One flit, standing on the origin and facing +z, about 0.25 m tall. */
function flit3(id: number): Solid[] {
  const fur = FUR[id];
  const c = has(id, 'C');
  const solids: Solid[] = [
    ball3([0, 0.075, 0], 0.13, fur, { size: [0.13, 0.135, 0.12], rough: 0.9 }),
    ball3([0, 0.07, 0.04], 0.08, cream, {
      size: [0.08, 0.085, 0.05],
      rough: 0.9,
    }),
    ball3([0, 0.175, 0.01], 0.11, fur, { rough: 0.9 }),
    ball3([0, 0.16, 0.058], 0.06, cream, { size: [0.062, 0.042, 0.04] }),
    ball3([-0.025, 0.188, 0.058], 0.02, ink, { rough: 0.2 }),
    ball3([0.025, 0.188, 0.058], 0.02, ink, { rough: 0.2 }),
    ball3([0, 0.166, 0.08], 0.016, '#a8505a'),
    {
      shape: 'capsule',
      at: [0.03, 0.12, -0.085],
      size: [0.036, 0.17, 0.036],
      color: fur,
      turn: [0, -32, 14],
      rough: 0.95,
    },
  ];
  if (c)
    for (const [x, y] of [
      [-0.032, 0.232],
      [0, 0.244],
      [0.032, 0.232],
    ] as const)
      solids.push({
        shape: 'torus',
        at: [x, y, 0.005],
        size: [0.036, 0.014, 0.036],
        color: curl3,
        turn: [0, 90, 0],
        rough: 0.8,
      });
  else
    solids.push(
      {
        shape: 'cone',
        at: [-0.036, 0.232, 0],
        size: [0.034, 0.05, 0.03],
        color: fur,
        turn: [0, 0, 16],
      },
      {
        shape: 'cone',
        at: [0.036, 0.232, 0],
        size: [0.034, 0.05, 0.03],
        color: fur,
        turn: [0, 0, -16],
      },
    );
  if (has(id, 'F'))
    solids.push({
      shape: 'torus',
      at: [0, 0.165, -0.004],
      size: [0.158, 0.034, 0.158],
      color: frillGold,
      turn: [0, 90, 0],
      rough: 0.55,
      sides: 8,
    });
  if (has(id, 'S'))
    for (const at of [
      [-0.046, 0.088, 0.04],
      [0.05, 0.058, 0.04],
      [-0.024, 0.03, 0.05],
    ] as const)
      solids.push(
        ball3(at, 0.03, curl3, { size: [0.03, 0.03, 0.016], rough: 0.7 }),
      );
  return solids;
}

/** A coloured ring on the ground under a flit, for tested observations. */
const marker3 = (at: V3, color: string, d = 0.32): Solid => ({
  shape: 'torus',
  at: [at[0], at[1] + 0.01, at[2]],
  size: [d, 0.025, d],
  color,
  glow: 0.5,
});

/** Kes, the keeper of the seed bank. */
function kes3(): Solid[] {
  return [
    disc3([0, 0.1, 0], 0.15, 0.2, '#2f6b4f', { taper: 0.55 }),
    ball3([0, 0.25, 0], 0.13, '#a5704a'),
    {
      shape: 'cone',
      at: [0, 0.335, 0],
      size: [0.17, 0.08, 0.17],
      color: leafLight,
      sides: 6,
    },
    stick([0.06, 0.37, 0], [0.11, 0.42, 0], 0.012, leafDark),
    ball3([0.085, 0.11, 0.05], 0.07, '#c9a15a'),
    ball3([-0.03, 0.265, 0.06], 0.02, ink),
    ball3([0.03, 0.265, 0.06], 0.02, ink),
  ];
}

/** The forest floor shared by every view: moss, stones, ferns and distant walking trees. */
function floor3(night: boolean): Solid[] {
  const moss = night ? '#3c5a46' : '#7fb069';
  const solids: Solid[] = [
    disc3([0, -0.04, 0], 10, 0.06, moss, { rough: 1 }),
    disc3([-1.4, -0.005, 1.3], 1.6, 0.012, night ? '#36513f' : '#6fa25c', {
      rough: 1,
    }),
    disc3([1.6, -0.005, 1.0], 1.3, 0.012, night ? '#36513f' : '#8cbd74', {
      rough: 1,
    }),
  ];
  // Stepping stones towards the clearing.
  [
    [-0.6, 1.5],
    [0.1, 1.75],
    [0.8, 1.55],
    [1.5, 1.8],
    [-1.3, 1.85],
  ].forEach(([x, z], i) =>
    solids.push(
      disc3([x, 0.01, z], 0.26 + (i % 2) * 0.06, 0.04, '#b9b2a3', {
        sides: 7,
        rough: 0.9,
      }),
    ),
  );
  // Distant trees of the grove, each lifting a root foot.
  [
    [-3.6, -3.6, 2.2],
    [-1.7, -4.3, 2.6],
    [0.5, -4.6, 2.3],
    [2.6, -4.1, 2.8],
    [4.2, -3.0, 2.1],
    [-4.4, -1.4, 1.8],
    [4.6, -1.0, 1.9],
  ].forEach(([x, z, h], i) =>
    solids.push(
      disc3([x, h * 0.25, z], 0.18, h * 0.5, barkDark, { taper: 0.65 }),
      ball3([x, h * 0.66, z], h * 0.55, i % 2 ? '#3f7f4a' : '#4b8f52', {
        rough: 0.95,
      }),
      ball3(
        [x + h * 0.16, h * 0.5, z + 0.25],
        h * 0.38,
        i % 2 ? '#5a9e5c' : '#386f43',
        { rough: 0.95 },
      ),
    ),
  );
  // A low hedge closes the clearing behind the set.
  for (let k = 0; k < 7; k += 1) {
    const a = Math.PI * (1.08 + k * 0.14);
    solids.push(
      ball3(
        [Math.cos(a) * 4.6, 0.2, Math.sin(a) * 3.4 - 0.4],
        1.5 + (k % 3) * 0.3,
        k % 2 ? '#4f8f55' : '#3f7f4a',
        {
          size: [1.7 + (k % 3) * 0.3, 0.9, 1.1],
          rough: 1,
        },
      ),
    );
  }
  // Ferns, flowers and mushrooms at the edge of the moss.
  [
    [-2.4, 0.9],
    [2.6, 0.6],
    [-2.8, -0.9],
    [2.9, -1.1],
  ].forEach(([x, z], i) =>
    solids.push({
      shape: 'cone',
      at: [x, 0.16, z],
      size: [0.45, 0.32, 0.45],
      color: i % 2 ? '#4f9a5e' : '#3f8a55',
      sides: 5,
      rough: 0.9,
    }),
  );
  [
    [-2.0, 1.6, '#f9a8d4'],
    [2.1, 1.7, '#fde68a'],
    [-2.6, 0.2, '#c4b5fd'],
    [2.5, 1.2, '#f9a8d4'],
  ].forEach(([x, z, color]) =>
    solids.push(
      {
        shape: 'cone',
        at: [x as number, 0.07, z as number],
        size: [0.12, 0.08, 0.12],
        color: color as string,
        sides: 5,
        turn: [0, 180, 0],
      },
      ball3([x as number, 0.075, z as number], 0.04, '#f2c94c'),
    ),
  );
  [
    [-2.2, -0.3],
    [2.2, -0.2],
  ].forEach(([x, z]) =>
    solids.push(
      disc3([x, 0.05, z], 0.05, 0.1, '#f5ecd8'),
      {
        shape: 'sphere',
        at: [x, 0.11, z],
        size: [0.16, 0.08, 0.16],
        color: '#c2410c',
      },
      ball3([x + 0.03, 0.14, z + 0.04], 0.025, '#fff7ed'),
    ),
  );
  return solids;
}

const look = {
  sky: '#a3d4e6',
  horizon: '#f4ecd2',
  lighting: 'studio' as const,
  shadowSpan: 3.4,
  sun: [2.4, 4.8, 3.2] as const,
};

/** A leaf call hanging from a twig, with its trait shown on the leaf. */
function leaf3(trait: Trait, at: V3, tilt: number): Solid[] {
  const [x, y, z] = at;
  const solids: Solid[] = [
    stick([x, y + 0.36, z], [x, y + 0.16, z], 0.015, barkDark),
    {
      shape: 'sphere',
      at: [x, y, z],
      size: [0.3, 0.38, 0.06],
      color: leafLight,
      turn: [0, 0, tilt],
      rough: 0.7,
    },
    {
      shape: 'box',
      at: [x, y, z + 0.01],
      size: [0.012, 0.34, 0.05],
      color: leafDark,
      turn: [0, 0, tilt],
    },
    disc3([x, y, z + 0.035], 0.17, 0.012, '#f7f2df', { turn: [0, 90, 0] }),
  ];
  const face = z + 0.05;
  if (trait === 'F')
    solids.push({
      shape: 'torus',
      at: [x, y, face],
      size: [0.13, 0.03, 0.13],
      color: frillGold,
      turn: [0, 90, 0],
      sides: 8,
    });
  if (trait === 'S')
    for (const [dx, dy] of [
      [-0.035, 0.02],
      [0.035, 0.025],
      [0, -0.035],
    ] as const)
      solids.push(
        ball3([x + dx, y + dy, face], 0.035, curl3, {
          size: [0.035, 0.035, 0.015],
        }),
      );
  if (trait === 'C')
    for (const dx of [-0.04, 0, 0.04])
      solids.push({
        shape: 'torus',
        at: [x + dx, y + (dx ? 0 : 0.012), face],
        size: [0.04, 0.016, 0.04],
        color: curl3,
        turn: [0, 90, 0],
      });
  return solids;
}

function gather3(
  data: Extract<GroveData, { mode: 'gather' }>,
  setup: SceneProps['setup'],
  outcome: ModelProps['outcome'],
  short: string,
): Solid[] {
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const group = gathered(data.crew, setup);
  const perches = Number(setup.perches);
  const solids: Solid[] = [];
  const S = 1.6;
  // The tall tree on the left, with a lifted root foot.
  solids.push(
    disc3([-2.05, 1.15, -0.1], 0.5, 2.3, bark, { taper: 0.7, rough: 0.95 }),
    {
      shape: 'capsule',
      at: [-1.75, 0.08, 0.2],
      size: [0.18, 0.55, 0.18],
      color: bark,
      turn: [60, 70, 0],
    },
    {
      shape: 'capsule',
      at: [-2.35, 0.08, 0.1],
      size: [0.16, 0.5, 0.16],
      color: bark,
      turn: [-70, 70, 0],
    },
    {
      shape: 'capsule',
      at: [-2.0, 0.22, 0.32],
      size: [0.15, 0.5, 0.15],
      color: barkDark,
      turn: [0, 50, 0],
    },
    ball3([-2.1, 2.45, -0.2], 1.3, leafDark, { rough: 0.95 }),
    ball3([-1.5, 2.25, -0.1], 0.9, leaf, { rough: 0.95 }),
    ball3([-2.5, 2.2, 0.1], 0.8, leaf, { rough: 0.95 }),
  );
  // The long fruit branch and the upper twig that holds the leaf calls.
  const by = (x: number) => 0.98 - (x + 1.8) * 0.02;
  solids.push(
    stick([-1.85, 1.0, 0], [2.0, by(2.0), 0], 0.13, bark, { rough: 0.95 }),
    stick([-1.85, 1.95, -0.05], [0.9, 1.92, -0.05], 0.06, bark, {
      rough: 0.95,
    }),
    ball3([2.05, by(2.0) + 0.06, 0], 0.24, leaf, { size: [0.3, 0.16, 0.22] }),
    ball3([0.95, 1.96, -0.05], 0.2, leafLight, { size: [0.26, 0.14, 0.2] }),
  );
  const lx = [-0.95, 0.15];
  solids.push(
    ...leaf3(setup.first as Trait, [lx[0], 1.58, -0.05], 8),
    ...leaf3(setup.second as Trait, [lx[1], 1.58, -0.05], -8),
  );
  const join = setup.join === 'both' ? '#7c3aed' : '#0f766e';
  solids.push(
    ...rope(
      [lx[0] + 0.12, 1.52, -0.02],
      [lx[1] - 0.12, 1.52, -0.02],
      0.12,
      0.022,
      join,
      5,
    ),
    {
      shape: 'torus',
      at: [(lx[0] + lx[1]) / 2, 1.4, -0.02],
      size: [0.14, 0.04, 0.14],
      color: join,
      turn: [0, 90, 0],
      rough: 0.4,
    },
  );
  if (setup.join === 'both')
    solids.push({
      shape: 'torus',
      at: [(lx[0] + lx[1]) / 2 + 0.05, 1.4, -0.02],
      size: [0.14, 0.04, 0.14],
      color: join,
      turn: [0, 90, 0],
      rough: 0.4,
    });
  // A hanging seed lantern at the twig's end.
  solids.push(
    stick([0.75, 1.92, -0.05], [0.75, 1.62, -0.05], 0.01, barkDark),
    ball3([0.75, 1.56, -0.05], 0.1, '#ffd38a', { glow: 0.9 }),
  );
  // Perches: grown leaf pads, or bare buds.
  const px = (k: number) => -1.25 + k * 0.42;
  for (let k = 0; k < 8; k += 1) {
    const x = px(k);
    const y = by(x);
    if (k < perches)
      solids.push(stick([x, y + 0.04, 0], [x, y + 0.1, 0], 0.025, '#4b7a3a'), {
        shape: 'sphere',
        at: [x, y + 0.11, 0],
        size: [0.3, 0.05, 0.26],
        color: '#8fd16f',
        rough: 0.6,
      });
    else solids.push(ball3([x, y + 0.06, 0.02], 0.04, barkDark));
  }
  if (short === 'l3')
    [-0.6, 0.3, 1.2].forEach((x) =>
      [-0.05, 0.05, 0].forEach((dx, i) =>
        solids.push(
          ball3(
            solved
              ? [x + dx * 3, 0.06, 0.45 + i * 0.05]
              : [x + dx, by(x) - 0.16 - (i === 2 ? 0.06 : 0), 0.04],
            0.09,
            '#d9475b',
            { rough: 0.35 },
          ),
        ),
      ),
    );
  if (short === 'l6')
    solids.push(
      disc3([px(0), by(px(0)) + 0.135, 0], 0.18, 0.01, '#5b3a25', {
        size: [0.2, 0.01, 0.14],
      }),
    );
  // The crew: waiting on the moss, or answering the call.
  const wx = (i: number) => -1.45 + i * 0.4 + (8 - data.crew.length) * 0.2;
  data.crew.forEach((n, i) => {
    const k = group.indexOf(n);
    let at: V3 = [wx(i), 0, 0.75];
    let yaw = 0;
    if (tested && k >= 0) {
      const x = px(Math.min(k, 7));
      at = k < perches ? [x, by(x) + 0.13, 0] : [x, by(x) + 0.5, 0.05];
      yaw = k < perches ? 0 : 10;
    }
    solids.push(...place(flit3(n), at, yaw, S));
    if (tested && !solved) {
      const wrongExtra = !data.target.includes(n) && k >= 0;
      const missing = data.target.includes(n) && k < 0;
      if (wrongExtra) solids.push(marker3(at, miss, 0.42));
      if (missing) solids.push(marker3(at, amber, 0.42));
    }
  });
  if (solved)
    group.forEach((_, k) => {
      const x = px(k) + 0.16;
      solids.push(
        {
          shape: 'cone',
          at: [x, by(x) + 0.13, 0.08],
          size: [0.12, 0.08, 0.12],
          color: '#f9c8d8',
          sides: 5,
          turn: [0, 180, 0],
        },
        ball3([x, by(x) + 0.14, 0.08], 0.04, '#f2c94c', { glow: 0.3 }),
      );
    });
  solids.push(...place(kes3(), [-1.62, by(-1.62) + 0.06, 0.02], 15, 1.2));
  return solids;
}

const REGION3: Readonly<Record<Region, readonly V3[]>> = {
  frillOnly: [[-0.82, 0, 0.0]],
  both: [[0, 0, 0.0]],
  spotsOnly: [[0.82, 0, 0.0]],
  neither: [
    [-1.12, 0, 0.66],
    [1.12, 0, 0.66],
  ],
};
const SPOT3: Readonly<Record<number, V3>> = {
  1: [-1.12, 0, 0.62],
  4: [1.12, 0, 0.62],
  2: [-0.8, 0, -0.26],
  6: [-0.8, 0, 0.26],
  5: [0, 0, -0.26],
  8: [0, 0, 0.26],
  3: [0.8, 0, -0.26],
  7: [0.8, 0, 0.26],
};

function shelter3(
  data: Extract<GroveData, { mode: 'shelter' }>,
  setup: SceneProps['setup'],
  outcome: ModelProps['outcome'],
  short: string,
): Solid[] {
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const covered = sheltered(data.crew, setup);
  const deckY = 0.32;
  const solids: Solid[] = [
    box3([0, deckY - 0.06, 0], [2.9, 0.12, 1.9], '#d9bd8b', { rough: 0.8 }),
    box3([0, deckY - 0.02, -0.96], [2.96, 0.08, 0.06], barkDark),
    box3([0, deckY - 0.02, 0.96], [2.96, 0.08, 0.06], barkDark),
    box3([-1.47, deckY - 0.02, 0], [0.06, 0.08, 1.96], barkDark),
    box3([1.47, deckY - 0.02, 0], [0.06, 0.08, 1.96], barkDark),
  ];
  for (const z of [-0.5, 0, 0.5])
    solids.push(box3([0, deckY + 0.001, z], [2.86, 0.006, 0.012], '#b89a68'));
  // Root legs carry the deck.
  for (const [x, z] of [
    [-1.3, -0.8],
    [1.3, -0.8],
    [-1.3, 0.8],
    [1.3, 0.8],
  ])
    solids.push({
      shape: 'capsule',
      at: [x, 0.12, z],
      size: [0.14, 0.38, 0.14],
      color: bark,
      turn: [0, x * z > 0 ? 18 : -18, 0],
    });
  // The two overlapping crowns: a gold frill ring and a purple spots ring.
  solids.push(
    {
      shape: 'torus',
      at: [-0.42, deckY + 0.02, 0],
      size: [1.62, 0.05, 1.62],
      color: '#d4a017',
      rough: 0.4,
      metal: true,
    },
    {
      shape: 'torus',
      at: [0.42, deckY + 0.02, 0],
      size: [1.62, 0.05, 1.62],
      color: '#8b5a9a',
      rough: 0.4,
      metal: true,
    },
  );
  if (short === 'l2')
    [-1.0, -0.2, 0.6, 1.2].forEach((x, i) =>
      solids.push(
        ball3(
          [x, deckY + 0.25 + (i % 2) * 0.15, -0.7 + (i % 3) * 0.3],
          0.42,
          '#ffffff',
          { clear: 0.82, rough: 1 },
        ),
      ),
    );
  // Awnings: a lowered leaf roof over its region, or a rolled leaf at the back.
  for (const r of REGIONS) {
    const down = setup[r] === 'lowered';
    for (const [x, , z] of REGION3[r]) {
      const w = r === 'neither' ? 0.5 : 0.6;
      if (down)
        solids.push(
          stick(
            [x - w * 0.42, deckY, z + (r === 'neither' ? 0 : -0.45)],
            [x - w * 0.42, deckY + 0.62, z + (r === 'neither' ? 0 : -0.45)],
            0.025,
            barkDark,
          ),
          {
            shape: 'sphere',
            at: [x, deckY + 0.66, z],
            size: [w, 0.1, r === 'neither' ? 0.52 : 1.18],
            color: r === 'both' ? '#3f8a55' : '#4f9a5e',
            rough: 0.75,
          },
          {
            shape: 'box',
            at: [x, deckY + 0.66, z],
            size: [0.015, 0.11, r === 'neither' ? 0.5 : 1.1],
            color: leafDark,
          },
        );
      else if (r !== 'neither' || x < 0)
        solids.push({
          shape: 'capsule',
          at: [
            r === 'neither' ? -1.25 : x,
            deckY + 0.07,
            r === 'neither' ? 0.92 : -0.88,
          ],
          size: [0.1, 0.4, 0.1],
          color: leafLight,
          turn: [0, 0, 90],
        });
    }
  }
  if (short === 'l7' && solved)
    solids.push(
      disc3([0, deckY + 0.9, 0], 0.5, 1.6, '#fff4b8', {
        clear: 0.75,
        glow: 0.6,
        taper: 1.6,
      }),
    );
  if (short === 'r2' && solved)
    for (const [x, , z] of REGION3.neither)
      solids.push({
        shape: 'sphere',
        at: [x, deckY + 0.05, z],
        size: [0.5, 0.55, 0.5],
        color: '#c48a4a',
        clear: 0.55,
        rough: 0.5,
      });
  data.crew.forEach((n) => {
    const [x, , z] = SPOT3[n];
    const at: V3 = [x, deckY, z];
    solids.push(...place(flit3(n), at, 0, 1.5));
    const wrong =
      tested && !solved && covered.includes(n) !== data.target.includes(n);
    if (wrong)
      solids.push(marker3(at, covered.includes(n) ? miss : amber, 0.4));
    if (solved && covered.includes(n)) solids.push(marker3(at, okGreen, 0.38));
  });
  // The seed-cup tray beside the deck.
  const cups = Number(setup.cups);
  solids.push(
    box3([1.95, 0.2, 0.1], [0.42, 0.08, 1.0], '#a7793f', { rough: 0.7 }),
    box3([1.95, 0.1, 0.1], [0.36, 0.2, 0.9], barkDark),
  );
  for (let k = 0; k < 8; k += 1) {
    const at: V3 = [
      1.85 + (k % 2) * 0.2,
      0.25,
      -0.26 + Math.floor(k / 2) * 0.24,
    ];
    if (k < cups)
      solids.push(
        disc3(
          [at[0], at[1] + 0.05, at[2]],
          0.13,
          0.1,
          solved ? '#e0b46a' : '#d6a35c',
          { taper: 1.35, rough: 0.6 },
        ),
        ...(tested && k < covered.length
          ? [ball3([at[0], at[1] + 0.1, at[2]], 0.08, '#8a5a2b')]
          : []),
      );
    else
      solids.push(disc3([at[0], at[1] + 0.003, at[2]], 0.12, 0.006, '#7a5a36'));
  }
  solids.push(...place(kes3(), [1.95, 0.24, 0.72], -25, 1.3));
  return solids;
}

/** Points along a bough, from the crook (t = 0) to its tip (t = 1). */
function bough3(side: -1 | 1, dip: number) {
  const a: V3 = [side * 0.12, 1.58, 0];
  const m: V3 = [side * 1.0, 1.78 - dip * 0.3, 0];
  const b: V3 = [side * 2.05, 1.62 - dip, 0];
  const at = (t: number): V3 =>
    t < 0.5
      ? [a[0] + (m[0] - a[0]) * t * 2, a[1] + (m[1] - a[1]) * t * 2, 0]
      : [
          m[0] + (b[0] - m[0]) * (t - 0.5) * 2,
          m[1] + (b[1] - m[1]) * (t - 0.5) * 2,
          0,
        ];
  return { a, m, b, at };
}

function steer3(
  data: Extract<GroveData, { mode: 'steer' }>,
  setup: SceneProps['setup'],
  outcome: ModelProps['outcome'],
  short: string,
): { solids: Solid[]; wakes: 'day' | 'night' | null } {
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const at = placesFor(data.crew, setup);
  const shown: Places = tested
    ? at
    : { left: [], right: [], sling: [], trunk: data.crew };
  const wakes = solved && short === 'l8' ? garden(setup) : null;
  const tilt = tested
    ? Math.max(
        -0.22,
        Math.min(0.22, (at.left.length - at.right.length) * 0.055),
      )
    : 0;
  const L = bough3(-1, tilt > 0 ? tilt : tilt * 0.35);
  const R = bough3(1, tilt < 0 ? -tilt : -tilt * 0.35);
  const solids: Solid[] = [
    disc3([0, 0.85, -0.05], 0.5, 1.7, bark, { taper: 0.62, rough: 0.95 }),
    {
      shape: 'capsule',
      at: [-0.32, 0.1, 0.12],
      size: [0.18, 0.6, 0.18],
      color: bark,
      turn: [70, 72, 0],
    },
    {
      shape: 'capsule',
      at: [0.34, 0.16, 0.18],
      size: [0.18, 0.6, 0.18],
      color: bark,
      turn: [-60, 55, 0],
    },
    {
      shape: 'capsule',
      at: [0.02, 0.1, -0.34],
      size: [0.16, 0.5, 0.16],
      color: barkDark,
      turn: [180, 70, 0],
    },
    stick([-0.08, 0.3, 0.2], [-0.04, 1.2, 0.17], 0.03, barkDark),
    stick([0.1, 0.4, 0.19], [0.06, 1.3, 0.16], 0.025, barkDark),
    ball3([0, 2.35, -0.35], 1.5, leafDark, { rough: 0.95 }),
    ball3([-0.7, 2.15, -0.3], 0.95, leaf, { rough: 0.95 }),
    ball3([0.75, 2.2, -0.25], 1.0, leaf, { rough: 0.95 }),
    ball3([0.1, 2.75, -0.2], 0.8, leafLight, { rough: 0.95 }),
  ];
  for (const B of [L, R]) {
    solids.push(
      stick(B.a, B.m, 0.14, bark, { rough: 0.95 }),
      stick(B.m, B.b, 0.11, bark, { rough: 0.95 }),
    );
    solids.push(
      ball3([B.b[0] + Math.sign(B.b[0]) * 0.08, B.b[1] + 0.05, 0], 0.26, leaf, {
        size: [0.3, 0.18, 0.26],
      }),
      {
        shape: 'sphere',
        at: [B.at(0.62)[0], B.at(0.62)[1] - 0.14, 0.05],
        size: [0.14, 0.22, 0.05],
        color: leafLight,
      },
    );
  }
  // The middle sling between the boughs.
  const sl = L.at(0.36);
  const sr = R.at(0.36);
  const sag = solved && short === 'l5' ? 0.42 : 0.55;
  solids.push(
    ...rope(sl, sr, sag, 0.03, '#a7793f', 6),
    ...rope(
      [sl[0], sl[1], 0.12],
      [sr[0], sr[1], 0.12],
      sag,
      0.02,
      '#c9a15a',
      6,
    ),
  );
  if (solved && short === 'r3')
    solids.push(
      box3(
        [0, ropeAt(sl, sr, sag, 0.5)[1] - 0.03, 0.06],
        [0.42, 0.04, 0.16],
        '#8a5a2b',
      ),
    );
  if (solved && short === 'bonus')
    solids.push(
      box3([0, 1.22, -0.5], [3.7, 0.05, 0.34], '#c9a15a', { rough: 0.7 }),
      box3([0, 1.38, -0.34], [3.7, 0.03, 0.03], '#8a5a2b'),
      box3([0, 1.38, -0.66], [3.7, 0.03, 0.03], '#8a5a2b'),
      stick([-1.85, 1.22, -0.5], [L.b[0], L.b[1], 0], 0.02, '#8a5a2b'),
      stick([1.85, 1.22, -0.5], [R.b[0], R.b[1], 0], 0.02, '#8a5a2b'),
    );
  if (short === 'l8') {
    const sun = L.b;
    const star = R.b;
    solids.push(
      stick(sun, [sun[0], sun[1] - 0.25, 0.05], 0.015, leafDark),
      ball3([sun[0], sun[1] - 0.32, 0.05], 0.16, '#facc15', {
        glow: wakes === 'day' ? 1 : 0.35,
      }),
      stick(star, [star[0], star[1] - 0.25, 0.05], 0.015, leafDark),
      {
        shape: 'cone',
        at: [star[0], star[1] - 0.3, 0.05],
        size: [0.16, 0.12, 0.16],
        color: '#c7d2fe',
        sides: 5,
        glow: wakes === 'night' ? 1 : 0.2,
      },
      {
        shape: 'cone',
        at: [star[0], star[1] - 0.4, 0.05],
        size: [0.16, 0.12, 0.16],
        color: '#c7d2fe',
        sides: 5,
        turn: [36, 180, 0],
        glow: wakes === 'night' ? 1 : 0.2,
      },
    );
    if (wakes === 'day')
      [-2.0, -1.4, -0.8, 0.8, 1.4, 2.0].forEach((x) =>
        solids.push(
          disc3([x, 0.08, 0.9], 0.02, 0.16, '#3e7d45'),
          {
            shape: 'cone',
            at: [x, 0.2, 0.9],
            size: [0.2, 0.14, 0.2],
            color: '#f9a8d4',
            sides: 6,
            turn: [0, 180, 0],
          },
          ball3([x, 0.2, 0.9], 0.06, '#facc15', { glow: 0.4 }),
        ),
      );
    if (wakes === 'night')
      [-2.0, -1.4, -0.8, 0.8, 1.4, 2.0].forEach((x, i) =>
        solids.push(
          disc3([x, 0.1, 0.9 + (i % 2) * 0.2], 0.02, 0.2, '#3e7d45'),
          ball3([x, 0.24, 0.9 + (i % 2) * 0.2], 0.12, '#fff3b0', {
            size: [0.1, 0.15, 0.1],
            glow: 1.1,
          }),
        ),
      );
  }
  const S = 1.75;
  const seats = [0.93, 0.8, 0.67, 0.54, 0.41, 0.28];
  const put = (n: number, p: V3, scale = S) =>
    solids.push(...place(flit3(n), p, 0, scale));
  shown.left.forEach((n, i) =>
    put(n, [L.at(seats[i])[0], L.at(seats[i])[1] + 0.05, 0.03]),
  );
  shown.right.forEach((n, i) =>
    put(n, [R.at(seats[i])[0], R.at(seats[i])[1] + 0.05, 0.03]),
  );
  shown.sling.forEach((n, i) => {
    const t = 0.5 + (i - (shown.sling.length - 1) / 2) * 0.13;
    const p = ropeAt(sl, sr, sag, t);
    put(n, [p[0], p[1] - 0.02, 0.06], 1.5);
  });
  shown.trunk.forEach((n, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    put(
      n,
      [side * 0.24, (tested ? 0.32 : 0.2) + Math.floor(i / 2) * 0.36, 0.28],
      1.45,
    );
  });
  if (tested && !solved) {
    const bad = (B: typeof L) => solids.push(...ringAt(B.at(0.66)));
    if (data.rule === 'places' && data.places) {
      if (!same(at.left, data.places.left)) bad(L);
      if (!same(at.right, data.places.right)) bad(R);
    }
  }
  solids.push(...place(kes3(), [0, 1.62, -0.1], 0, 1.3));
  return { solids, wakes };
}

const same = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((n, i) => n === b[i]);
const ringAt = (p: V3): Solid[] => [
  {
    shape: 'torus',
    at: [p[0], p[1] + 0.02, p[2]],
    size: [0.6, 0.03, 0.4],
    color: miss,
    glow: 0.6,
  },
];

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = groveData(level);
  const short = shortId(level.id);
  if (data.mode === 'gather')
    return {
      ...look,
      solids: [...floor3(false), ...gather3(data, setup, outcome, short)],
      // Keep Fig’s spotted coat in frame as the front row turns towards us.
      focus: [0.15, 0.75, 0.4],
      distance: 4.4,
      lamps: [{ at: [0.75, 1.5, 0.1], color: '#ffd38a', power: 0.8, reach: 2 }],
    };
  if (data.mode === 'shelter')
    return {
      ...look,
      solids: [...floor3(false), ...shelter3(data, setup, outcome, short)],
      focus: [0.35, 0.4, 0.15],
      distance: 3.7,
    };
  const { solids, wakes } = steer3(data, setup, outcome, short);
  const night = wakes === 'night';
  return {
    ...look,
    solids: [...floor3(night), ...solids],
    focus: [0, 1.15, 0.25],
    distance: 4.4,
    ...(night
      ? {
          lighting: 'night' as const,
          sky: '#16213f',
          horizon: '#3d4f86',
          lamps: [
            { at: [-1.4, 0.5, 1.0], color: '#ffe8a3', power: 1.6, reach: 2.4 },
            { at: [1.4, 0.5, 1.0], color: '#ffe8a3', power: 1.6, reach: 2.4 },
            { at: [2.05, 1.2, 0.3], color: '#c7d2fe', power: 1.2, reach: 2 },
          ],
        }
      : wakes === 'day'
        ? {
            lighting: 'day' as const,
            sky: '#ffd9a0',
            horizon: '#fff3d6',
            lamps: [
              {
                at: [-2.05, 1.2, 0.3],
                color: '#ffd166',
                power: 1.4,
                reach: 2.2,
              },
            ],
          }
        : {}),
  };
}
