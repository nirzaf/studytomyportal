import { deepen } from '../contrast';
import type { ReactNode } from 'react';
import {
  balanceFor,
  commas,
  finishFor,
  galleryData,
  type Finish,
  type GalleryData,
  type Light,
  type Prediction,
} from '@studytomy/game-engine/floating-gallery';
import type { Model3D, Solid } from '../three-d/model';
import {
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { planks, stick } from './grade7-props';

/*
 * A serene sculpture gallery: arched niches, polished stone, brass fittings
 * and glass liquid tanks. Sculptures hang from the crane until they are
 * released, then settle at the surface, on the floor, or suspended between.
 */

const ink = '#16323f';
const brass = '#b8862f';
const gold = '#e3b34e';
const deep = '#0f5e63';
const coral = '#d96f4e';

const PREDICTION_WORDS: Readonly<Record<Prediction, string>> = {
  a: 'A heavier',
  b: 'B heavier',
  level: 'Level',
};

/** Gentle motion, stilled for pupils who prefer reduced motion. */
function MotionStyle() {
  return (
    <style>{`
      .fg-bob { animation: fg-bob 3.8s ease-in-out infinite; }
      @keyframes fg-bob {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      .fg-bubble { animation: fg-rise 4.4s linear infinite; opacity: 0; }
      @keyframes fg-rise {
        0% { transform: translateY(0); opacity: 0; }
        18% { opacity: 0.8; }
        82% { opacity: 0.45; }
        100% { transform: translateY(-86px); opacity: 0; }
      }
      .fg-shimmer { animation: fg-shimmer 5s ease-in-out infinite; }
      @keyframes fg-shimmer {
        0%, 100% { opacity: 0.3; }
        50% { opacity: 0.75; }
      }
      .fg-spark {
        animation: fg-spark 1.7s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: center;
      }
      @keyframes fg-spark {
        0%, 100% { transform: scale(0.65) rotate(0deg); opacity: 0.55; }
        50% { transform: scale(1.15) rotate(24deg); opacity: 1; }
      }
      @media (prefers-reduced-motion: reduce) {
        .fg-bob, .fg-bubble, .fg-shimmer, .fg-spark { animation: none; }
        .fg-bubble { opacity: 0.45; }
      }
    `}</style>
  );
}

function Backdrop({
  id,
  caption,
  children,
}: {
  id: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <>
      <MotionStyle />
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6efdd" />
          <stop offset="0.55" stopColor="#e9f0e6" />
          <stop offset="1" stopColor="#d7e6dd" />
        </linearGradient>
        <linearGradient id={`${id}-niche`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe3da" />
          <stop offset="1" stopColor="#a9c8bd" />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9c6c0" />
          <stop offset="0.25" stopColor="#93a8a4" />
          <stop offset="1" stopColor="#6d8783" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd4d2" />
          <stop offset="0.35" stopColor="#3f9db4" />
          <stop offset="1" stopColor="#14607e" />
        </linearGradient>
        <linearGradient id={`${id}-water-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a5c8e8" />
          <stop offset="0.35" stopColor="#5b8fc4" />
          <stop offset="1" stopColor="#274b7d" />
        </linearGradient>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5f1e" />
          <stop offset="0.5" stopColor="#e3b34e" />
          <stop offset="1" stopColor="#8a5f1e" />
        </linearGradient>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${id}-hatch`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="7" height="7" fill="#c8cfc9" />
          <rect width="3" height="7" fill="#8d9aa0" />
        </pattern>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-wall)`} />
      {/* Arched niches along the back wall. */}
      {[86, 240, 394].map((cx) => (
        <g key={cx}>
          <path
            d={`M${cx - 62} 232 V96 a62 62 0 0 1 124 0 V232 Z`}
            fill={`url(#${id}-niche)`}
            opacity="0.65"
          />
          <path
            d={`M${cx - 62} 232 V96 a62 62 0 0 1 124 0 V232`}
            fill="none"
            stroke="#b7a77e"
            strokeWidth="3"
          />
          <path
            d={`M${cx - 50} 232 V100 a50 50 0 0 1 100 0 V232`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.6"
            opacity="0.55"
          />
        </g>
      ))}
      {/* Ceiling track with little spotlights. */}
      <rect x="30" y="12" width="420" height="5" rx="2.5" fill="#4a4238" />
      {[90, 240, 390].map((x) => (
        <g key={x}>
          <path d={`M${x - 8} 17 h16 l-4 12 h-8 Z`} fill="#33302b" />
          <ellipse cx={x} cy="30" rx="5" ry="2.4" fill="#ffe9a8" />
          <polygon
            points={`${x - 5},31 ${x + 5},31 ${x + 44},150 ${x - 44},150`}
            fill={`url(#${id}-cone)`}
            opacity="0.35"
          />
        </g>
      ))}
      {/* Polished stone floor with reflections. */}
      <rect x="0" y="232" width="480" height="28" fill={`url(#${id}-floor)`} />
      <rect x="0" y="230" width="480" height="3" fill="#7c8b85" />
      {list(7).map((i) => (
        <line
          key={i}
          x1={i * 80 - 30}
          y1="260"
          x2={i * 80 + 14}
          y2="233"
          stroke="#ffffff"
          strokeWidth="1"
          opacity="0.28"
        />
      ))}
      <ellipse
        cx="240"
        cy="246"
        rx="190"
        ry="8"
        fill="#ffffff"
        opacity="0.16"
      />
      {caption && (
        <g>
          <rect
            x="14"
            y="24"
            width={caption.length * 8.3 + 24}
            height="24"
            rx="6"
            fill="#fdf8ea"
            stroke={brass}
            strokeWidth="1.6"
          />
          <text
            x="25"
            y="40"
            fontSize="12.5"
            fontWeight="800"
            letterSpacing="0.6"
            fill={ink}
          >
            {caption}
          </text>
        </g>
      )}
      {children}
    </>
  );
}

function Sparkles({
  x,
  y,
  spread = 52,
}: {
  x: number;
  y: number;
  spread?: number;
}) {
  return (
    <g>
      {[
        [-spread, -18, 0],
        [spread * 0.8, -30, 0.4],
        [-spread * 0.55, 22, 0.8],
        [spread, 14, 1.2],
        [0, -44, 0.2],
      ].map(([dx, dy, delay], i) => (
        <path
          key={i}
          className="fg-spark"
          style={{ animationDelay: `${delay}s` }}
          d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z"
          fill={gold}
          transform={`translate(${x + dx} ${y + dy})`}
        />
      ))}
    </g>
  );
}

/** One sculpture, drawn around the origin, about 88 wide and 62 tall. */
function Sculpture({ art }: { art: string }) {
  if (art === 'whale')
    return (
      <g>
        <path
          d="M28 -6 Q44 -22 50 -30 Q52 -14 44 -4 Q52 4 46 12 Q36 2 26 4 Z"
          fill="#2c6e8f"
        />
        <path
          d="M-44 8 Q-40 -16 -6 -20 Q28 -22 38 -4 Q40 12 18 20 Q-16 30 -36 20 Q-46 15 -44 8 Z"
          fill="#3d8fb5"
        />
        <path
          d="M-38 14 Q-10 26 22 16 Q10 26 -14 25 Q-32 23 -38 14 Z"
          fill="#cfe9ef"
        />
        <path d="M-6 16 Q2 30 -8 34 Q-16 24 -14 15 Z" fill="#2c6e8f" />
        <path
          d="M-30 -12 Q-6 -20 18 -14"
          fill="none"
          stroke="#7fc3d9"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {[
          [-18, -4],
          [2, -8],
          [16, 0],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.6" fill="#bfe3ee" opacity="0.8" />
        ))}
        <circle cx="-32" cy="2" r="3" fill={ink} />
        <circle cx="-33" cy="1" r="1" fill="#ffffff" />
        <path
          d="M-42 10 Q-34 14 -27 12"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    );
  if (art === 'pebble')
    return (
      <g>
        <polygon
          points="-34,18 -40,-4 -18,-24 14,-28 36,-12 40,12 18,26 -14,28"
          fill="#7d7f9e"
          stroke="#565a78"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon points="-40,-4 -18,-24 2,-6 -14,14 -34,18" fill="#9a9cba" />
        <polygon points="2,-6 14,-28 36,-12 22,8" fill="#8b8dab" />
        <polygon points="-14,14 2,-6 22,8 18,26 -14,28" fill="#6d6f8c" />
        <path
          d="M-40 -4 L2 -6 L22 8 M2 -6 L-14 14"
          stroke="#565a78"
          strokeWidth="1.4"
          fill="none"
        />
        {[
          [-22, 2],
          [10, -16],
          [26, 14],
          [-4, 18],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2" fill="#d8d9ea" opacity="0.85" />
        ))}
        <ellipse
          cx="-16"
          cy="-16"
          rx="12"
          ry="5"
          fill="#ffffff"
          opacity="0.35"
          transform="rotate(-18 -16 -16)"
        />
      </g>
    );
  if (art === 'comet')
    return (
      <g>
        {[
          'M-6 -12 Q-38 -26 -52 -34 Q-34 -12 -12 -4 Z',
          'M-12 0 Q-44 -4 -56 -2 Q-40 8 -14 8 Z',
          'M-8 12 Q-36 22 -50 30 Q-30 14 -10 6 Z',
        ].map((d, i) => (
          <path
            key={i}
            d={d}
            fill={i === 1 ? '#bfe9f2' : '#7fc9dd'}
            opacity="0.75"
          />
        ))}
        <circle cx="8" cy="0" r="27" fill="#5fb3c9" />
        <circle
          cx="8"
          cy="0"
          r="27"
          fill="none"
          stroke="#2c7d94"
          strokeWidth="2"
        />
        <path
          d="M-14 -16 A27 27 0 0 1 26 -14 A30 30 0 0 0 -14 -16 Z"
          fill="#a8dcea"
        />
        {[
          [-2, 6, 6],
          [16, -8, 4.5],
          [18, 12, 3.5],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#3d8fa8" opacity="0.8" />
        ))}
        <ellipse
          cx="8"
          cy="2"
          rx="40"
          ry="10"
          fill="none"
          stroke={gold}
          strokeWidth="3"
          transform="rotate(-16 8 2)"
        />
        <circle cx="-4" cy="-14" r="5" fill="#ffffff" opacity="0.65" />
      </g>
    );
  if (art === 'crown')
    return (
      <g>
        <path
          d="M-38 22 L-42 -16 L-20 2 L0 -26 L20 2 L42 -16 L38 22 Z"
          fill="#e8b84b"
          stroke="#a87a22"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M-38 22 L-42 -16 L-20 2 L-14 22 Z" fill="#f2cd72" />
        <path d="M20 2 L42 -16 L38 22 L14 22 Z" fill="#d19f33" />
        <rect
          x="-40"
          y="18"
          width="80"
          height="12"
          rx="5"
          fill="#c9962e"
          stroke="#a87a22"
          strokeWidth="2"
        />
        {[
          [-42, -20],
          [0, -31],
          [42, -20],
        ].map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="6"
            fill="#f2cd72"
            stroke="#a87a22"
            strokeWidth="1.8"
          />
        ))}
        <circle
          cx="0"
          cy="6"
          r="7"
          fill="#c23b5e"
          stroke="#8c2440"
          strokeWidth="1.6"
        />
        <circle cx="-24" cy="12" r="5" fill="#2c8f7d" />
        <circle cx="24" cy="12" r="5" fill="#3d6fb5" />
        {[-26, 0, 26].map((x) => (
          <circle key={x} cx={x} cy="24" r="3" fill="#fdf3d0" />
        ))}
      </g>
    );
  if (art === 'shell')
    return (
      <g>
        <path
          d="M0 30 L-40 -6 A46 40 0 0 1 40 -6 Z"
          fill="#f0c9a8"
          stroke="#c08a5e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {[-34, -20, -7, 7, 20, 34].map((x) => (
          <path
            key={x}
            d={`M0 30 Q${x * 0.7} 2 ${x} ${-Math.sqrt(Math.max(0, 1600 - x * x)) * 0.72 - 2}`}
            fill="none"
            stroke="#d9a06f"
            strokeWidth="2.4"
          />
        ))}
        <path
          d="M-40 -6 A46 40 0 0 1 40 -6"
          fill="none"
          stroke="#e8b48a"
          strokeWidth="6"
        />
        <ellipse
          cx="0"
          cy="29"
          rx="13"
          ry="7"
          fill="#e0a878"
          stroke="#c08a5e"
          strokeWidth="1.8"
        />
        <circle cx="0" cy="27" r="4.5" fill="#fdf6ec" stroke="#d9c3a5" />
      </g>
    );
  // The sealed orb: a swirling sphere in a brass meridian ring.
  return (
    <g>
      <circle r="29" fill="#2e8f86" />
      <path
        d="M-29 4 A29 29 0 0 1 20 -21 A34 34 0 0 0 -29 4 Z"
        fill="#57b8b2"
      />
      <path
        d="M-22 14 Q0 -8 24 10 Q6 24 -14 20"
        fill="none"
        stroke="#bfe9e2"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M-16 -18 Q6 -26 20 -12"
        fill="none"
        stroke="#d9f2ec"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <ellipse
        rx="36"
        ry="12"
        fill="none"
        stroke={brass}
        strokeWidth="3.4"
        transform="rotate(-24)"
      />
      <ellipse
        rx="12"
        ry="34"
        fill="none"
        stroke={gold}
        strokeWidth="2.4"
        opacity="0.85"
      />
      <circle cx="-11" cy="-15" r="6" fill="#ffffff" opacity="0.55" />
    </g>
  );
}

const TANK_TOP = 56;
const TANK_BOTTOM = 208;
const WATER_LINE = 84;
const HALF_HEIGHT: Readonly<Record<string, number>> = {
  whale: 30,
  pebble: 28,
  comet: 30,
  crown: 34,
  orb: 34,
  shell: 34,
};

interface TankProps {
  id: string;
  x: number;
  title: string;
  /** The denser liquid is drawn a deeper blue. */
  deepLiquid?: boolean;
  art: string;
  light: Light;
  /** Where the sculpture actually finishes, once the trial has run. */
  finish: Finish | null;
  solved: boolean;
  plate: string;
  sub: string;
}

function Tank({
  id,
  x,
  title,
  deepLiquid,
  art,
  light,
  finish,
  solved,
  plate,
  sub,
}: TankProps) {
  const w = 192;
  const cx = x + w / 2;
  const half = HALF_HEIGHT[art] ?? 30;
  const cy =
    finish === 'surface'
      ? WATER_LINE + half * 0.32
      : finish === 'floor'
        ? TANK_BOTTOM - half - 2
        : finish === 'suspended'
          ? 138
          : 132;
  const lightY = light === 'surface' ? WATER_LINE : 182;
  const fixtureY = light === 'surface' ? 66 : 192;
  const matched = finish !== null && finish === light;
  return (
    <g>
      <text
        x={cx}
        y="42"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill={ink}
        stroke="#f3efdf"
        strokeWidth="4"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {title}
      </text>
      {/* Plinth and its reflection on the polished floor. */}
      <ellipse cx={cx} cy="240" rx="92" ry="7" fill="#0f5e63" opacity="0.22" />
      <rect
        x={x - 6}
        y={TANK_BOTTOM}
        width={w + 12}
        height="16"
        rx="4"
        fill="#43565c"
      />
      <rect
        x={x - 6}
        y={TANK_BOTTOM}
        width={w + 12}
        height="4"
        fill={`url(#${id}-brass)`}
      />
      {/* Air, then liquid. */}
      <rect
        x={x}
        y={TANK_TOP}
        width={w}
        height={TANK_BOTTOM - TANK_TOP}
        fill="#eef7f4"
        opacity="0.75"
      />
      <rect
        x={x}
        y={WATER_LINE}
        width={w}
        height={TANK_BOTTOM - WATER_LINE}
        fill={`url(#${id}-${deepLiquid ? 'water-b' : 'water'})`}
      />
      {/* Caustic light dancing on the tank floor. */}
      <g className="fg-shimmer" stroke="#c9f2ee" fill="none" strokeWidth="2">
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${x + 18 + i * 44} 200 q11 -7 22 0 q11 7 22 0`}
            opacity={0.55 - i * 0.08}
          />
        ))}
        <ellipse cx={cx - 40} cy="192" rx="30" ry="5" opacity="0.5" />
        <ellipse cx={cx + 46} cy="196" rx="24" ry="4" opacity="0.4" />
      </g>
      {/* The two viewing zones; the chosen light picks one out. */}
      {(['surface', 'floor'] as const).map((zone) => (
        <rect
          key={zone}
          x={x + 10}
          y={zone === 'surface' ? WATER_LINE - 30 : 146}
          width={w - 20}
          height="56"
          rx="12"
          fill="none"
          stroke={light === zone ? gold : '#ffffff'}
          strokeWidth={light === zone ? 2.6 : 1.4}
          strokeDasharray="6 6"
          opacity={light === zone ? 0.95 : 0.4}
        />
      ))}
      {/* The viewing light and its cone. */}
      <polygon
        points={`${x + 16},${fixtureY} ${cx - 46},${lightY - 16} ${cx + 46},${lightY - 16}`}
        fill={`url(#${id}-cone)`}
        opacity={finish && !matched ? 0.45 : 0.9}
      />
      <ellipse
        cx={cx}
        cy={lightY + 14}
        rx="52"
        ry="12"
        fill={`url(#${id}-glow)`}
      />
      <g transform={`translate(${x + 14} ${fixtureY})`}>
        <rect x="-5" y="-11" width="10" height="22" rx="4" fill="#33302b" />
        <circle
          cx="6"
          cy="0"
          r="5"
          fill="#ffe9a8"
          stroke={brass}
          strokeWidth="1.6"
        />
      </g>
      {/* Bubbles rising past the glass. */}
      {[
        [26, 196, 3, 0],
        [58, 202, 2.2, 1.4],
        [w - 34, 198, 2.6, 2.2],
        [w - 62, 204, 1.8, 0.7],
        [w / 2 + 34, 200, 2, 3.1],
      ].map(([dx, y, r, delay], i) => (
        <circle
          key={i}
          className="fg-bubble"
          style={{ animationDelay: `${delay}s` }}
          cx={x + dx}
          cy={y}
          r={r}
          fill="#e8fbfa"
          stroke="#ffffff"
          strokeWidth="0.7"
        />
      ))}
      {/* Crane cable while the sculpture is still held. */}
      <g
        className="ls-game-ease"
        style={{ transform: `translateY(${finish ? -34 : 0}px)` }}
        opacity={finish ? 0.35 : 1}
      >
        <line
          x1={cx}
          y1="18"
          x2={cx}
          y2={cy - 34}
          stroke="#4a4238"
          strokeWidth="2.4"
        />
        <path
          d={`M${cx - 7} ${cy - 34} q7 -8 14 0 l-3 8 h-8 Z`}
          fill="#33302b"
        />
      </g>
      {/* The sculpture itself, settling to its finishing place. */}
      <g
        className="ls-game-slide"
        style={{ transform: `translate(${cx}px, ${cy}px)` }}
      >
        <ellipse
          cx="0"
          cy={half + 2}
          rx="40"
          ry="7"
          fill="#08303e"
          opacity="0.28"
        />
        <g
          className={
            finish === 'surface' || finish === 'suspended'
              ? 'fg-bob'
              : undefined
          }
        >
          <Sculpture art={art} />
        </g>
      </g>
      {solved && <Sparkles x={cx} y={cy} />}
      {/* Surface ripple over a floating sculpture. */}
      <path
        d={`M${x + 4} ${WATER_LINE} q12 -5 24 0 ${list(6)
          .map(() => 'q12 5 24 0 q12 -5 24 0')
          .join(' ')}`}
        fill="none"
        stroke="#e8fbfa"
        strokeWidth="2.4"
        opacity="0.9"
      />
      {/* Glass, rim and highlights. */}
      <rect
        x={x}
        y={TANK_TOP}
        width={w}
        height={TANK_BOTTOM - TANK_TOP}
        fill="none"
        stroke="#2c6e7d"
        strokeWidth="3"
      />
      <rect
        x={x - 3}
        y={TANK_TOP - 6}
        width={w + 6}
        height="8"
        rx="3"
        fill={`url(#${id}-brass)`}
      />
      <polygon
        points={`${x + 22},${TANK_TOP + 8} ${x + 44},${TANK_TOP + 8} ${x + 26},${TANK_BOTTOM - 10} ${x + 12},${TANK_BOTTOM - 10}`}
        fill="#ffffff"
        opacity="0.14"
      />
      <polygon
        points={`${x + w - 30},${TANK_TOP + 8} ${x + w - 20},${TANK_TOP + 8} ${x + w - 34},${TANK_BOTTOM - 10} ${x + w - 40},${TANK_BOTTOM - 10}`}
        fill="#ffffff"
        opacity="0.1"
      />
      <text
        x={cx}
        y="238"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="700"
        stroke="#eef3ee"
        strokeWidth="3.5"
        paintOrder="stroke"
        strokeLinejoin="round"
        fill={ink}
      >
        {plate}
      </text>
      <text
        x={cx}
        y="253"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="600"
        fill="#26383f"
      >
        {sub}
      </text>
    </g>
  );
}

type DivideData = Extract<GalleryData, { mode: 'divide' }>;
type BalanceData = Extract<GalleryData, { mode: 'balance' }>;

function BlockArt({ id, art }: { id: string; art: string }) {
  // Drawn in block coordinates: 240 wide, 104 tall, centred on the origin.
  if (art === 'column')
    return (
      <g>
        <rect x="-120" y="-52" width="240" height="104" fill="#e8e2d2" />
        {list(8).map((i) => (
          <rect
            key={i}
            x={-120 + i * 30}
            y="-52"
            width="15"
            height="104"
            fill={i % 2 ? '#7d5ba6' : '#c65b7c'}
            opacity="0.88"
          />
        ))}
        <rect
          x="-120"
          y="-52"
          width="240"
          height="14"
          fill="#ffffff"
          opacity="0.35"
        />
        <rect
          x="-120"
          y="38"
          width="240"
          height="14"
          fill="#3d2c4e"
          opacity="0.3"
        />
      </g>
    );
  if (art === 'orb' || art === 'shell')
    return (
      <g>
        <rect
          x="-120"
          y="-52"
          width="240"
          height="104"
          fill={art === 'orb' ? '#dcebe4' : '#f6e8d8'}
        />
        <ellipse cx="0" cy="40" rx="58" ry="9" fill="#43565c" opacity="0.3" />
        <g transform="scale(1.35)">
          <Sculpture art={art} />
        </g>
        <rect
          x="-120"
          y="-52"
          width="240"
          height="104"
          fill="#ffffff"
          opacity="0.08"
        />
      </g>
    );
  // The amber block, with inclusions caught inside it.
  return (
    <g>
      <rect x="-120" y="-52" width="240" height="104" fill="#d98e2b" />
      <polygon points="-120,-52 40,-52 -30,52 -120,52" fill="#eaa83e" />
      <polygon points="40,-52 120,-52 120,20 30,52 -30,52" fill="#c47a1e" />
      <polygon
        points="-120,-52 120,-52 84,-30 -84,-30"
        fill="#f4c15e"
        opacity="0.8"
      />
      {[
        [-70, 8, 7],
        [-18, -12, 5],
        [34, 16, 8],
        [78, -18, 5],
        [8, 30, 4],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#8a4f10" opacity="0.55" />
      ))}
      <path
        d="M-96 30 Q-40 -34 30 -20 Q84 -10 104 26"
        fill="none"
        stroke="#f7d488"
        strokeWidth="4"
        opacity="0.7"
      />
      <rect
        x="-120"
        y="-52"
        width="240"
        height="104"
        fill={`url(#${id}-cone)`}
        opacity="0.25"
      />
    </g>
  );
}

function DivideScene({
  id,
  data,
  setup,
  outcome,
  supported,
}: {
  id: string;
  data: DivideData;
  setup: SceneProps['setup'];
  outcome: SceneProps['outcome'];
  supported?: boolean;
}) {
  const pieces = Number(setup.pieces);
  const density = Number(setup.density);
  const solved = outcome === 'solved';
  const bx = 64;
  const by = 72;
  const bw = 252;
  const bh = 104;
  const sliceW = bw / pieces;
  const unitW = bw / data.volume;
  const needle = -120 + ((density - 400) / 1200) * 240;
  const net = data.mass - data.trolley;
  const dotsPerCube = Math.round(net / data.volume / 100);
  return (
    <Backdrop id={id} caption="THE CUTTING ROOM">
      <defs>
        {list(pieces).map((i) => (
          <clipPath key={i} id={`${id}-slice-${i}`}>
            <rect x={bx + i * sliceW} y={by} width={sliceW} height={bh} />
          </clipPath>
        ))}
      </defs>
      {/* Plinth, or the travelling trolley with its wheels. */}
      <ellipse
        cx={bx + bw / 2}
        cy="240"
        rx="140"
        ry="8"
        fill="#0f5e63"
        opacity="0.2"
      />
      {data.trolley > 0 ? (
        <g
          className="ls-game-ease"
          style={{ transform: `translateX(${solved ? 30 : 0}px)` }}
          opacity={solved ? 0.55 : 1}
        >
          <rect
            x={bx - 10}
            y={by + bh}
            width={bw + 20}
            height="12"
            rx="4"
            fill="#5b6b72"
          />
          <rect
            x={bx - 10}
            y={by + bh}
            width={bw + 20}
            height="4"
            fill={`url(#${id}-brass)`}
          />
          {[bx + 26, bx + bw - 26].map((x) => (
            <g key={x}>
              <circle cx={x} cy={by + bh + 24} r="13" fill="#33302b" />
              <circle cx={x} cy={by + bh + 24} r="5.5" fill={gold} />
              <path
                d={`M${x - 11} ${by + bh + 24} h22 M${x} ${by + bh + 13} v22`}
                stroke="#8d9aa0"
                strokeWidth="2"
              />
            </g>
          ))}
          <path
            d={`M${bx + bw + 10} ${by + bh - 26} h20 v32`}
            fill="none"
            stroke="#43565c"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          <rect
            x={bx - 12}
            y={by + bh}
            width={bw + 24}
            height="34"
            rx="5"
            fill="#43565c"
          />
          <rect
            x={bx - 12}
            y={by + bh}
            width={bw + 24}
            height="5"
            fill={`url(#${id}-brass)`}
          />
          <rect
            x={bx + 66}
            y={by + bh + 12}
            width="120"
            height="15"
            rx="3"
            fill="#fdf8ea"
            stroke={brass}
          />
          <text
            x={bx + 126}
            y={by + bh + 23.5}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill={ink}
          >
            {`${data.volume} m³ · ${commas(data.mass)} kg`}
          </text>
        </g>
      )}
      {/* The model, sliced into the chosen number of equal pieces. */}
      {list(pieces).map((i) => (
        <g
          key={i}
          className="ls-game-ease"
          style={{
            transform: `translateX(${solved ? (i - (pieces - 1) / 2) * 7 : 0}px)`,
          }}
        >
          <g clipPath={`url(#${id}-slice-${i})`}>
            <g
              transform={`translate(${bx + bw / 2} ${by + bh / 2}) scale(${bw / 240} ${bh / 104})`}
            >
              <BlockArt id={id} art={data.art} />
            </g>
            <rect
              x={bx + i * sliceW}
              y={by}
              width={sliceW}
              height={bh}
              fill={i % 2 ? '#ffffff' : '#0f5e63'}
              opacity="0.07"
            />
          </g>
          <rect
            x={bx + i * sliceW + 1}
            y={by + 1}
            width={sliceW - 2}
            height={bh - 2}
            fill="none"
            stroke={solved ? '#1d6b5a' : '#fdf8ea'}
            strokeWidth={solved ? 3 : 2}
          />
          {pieces === data.volume && sliceW >= 64 && (
            <Tab
              x={bx + (i + 0.5) * sliceW}
              y={by + bh - 15}
              text={`${commas(density)} kg`}
              fill="rgba(22,50,63,0.88)"
              size={11}
              padding={4}
            />
          )}
        </g>
      ))}
      {/* One-cubic-metre outlines, where the level shows them. */}
      {(data.guides || supported) &&
        list(data.volume).map((i) => (
          <g key={i}>
            <rect
              x={bx + i * unitW + 3}
              y={by - 14}
              width={unitW - 6}
              height="12"
              rx="6"
              fill="none"
              stroke={deep}
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
            <text
              x={bx + (i + 0.5) * unitW}
              y={by - 4.5}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="800"
              fill={deep}
            >
              1 m³
            </text>
          </g>
        ))}
      {solved && <Sparkles x={bx + bw / 2} y={by + 40} spread={110} />}
      {/* Delivery plate and density dial. */}
      <g>
        <rect
          x="340"
          y="56"
          width="128"
          height="158"
          rx="12"
          fill="#fdf8ea"
          stroke={brass}
          strokeWidth="2"
        />
        <text
          x="404"
          y="78"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill={ink}
        >
          VOLUME PLATE
        </text>
        <text
          x="404"
          y="104"
          textAnchor="middle"
          fontSize="24"
          fontWeight="800"
          fill={deep}
        >
          {`${data.volume} m³`}
        </text>
        <text
          x="404"
          y="124"
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="700"
          fill={ink}
        >
          {data.trolley > 0
            ? `loaded ${commas(data.mass)} kg`
            : `mass ${commas(data.mass)} kg`}
        </text>
        {data.trolley > 0 && (
          <text
            x="404"
            y="142"
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="700"
            fill={deepen(coral, '#fdf8ea')}
          >
            {`trolley ${commas(data.trolley)} kg`}
          </text>
        )}
        <g transform="translate(404 182)">
          <circle r="27" fill="#ffffff" stroke={brass} strokeWidth="2.4" />
          {list(9).map((i) => {
            const a = ((-120 + i * 30 - 90) * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 20}
                y1={Math.sin(a) * 20}
                x2={Math.cos(a) * 24.5}
                y2={Math.sin(a) * 24.5}
                stroke={ink}
                strokeWidth="1.8"
              />
            );
          })}
          <g
            className="ls-game-ease"
            style={{ transform: `rotate(${needle}deg)` }}
          >
            <path d="M0 4 L3.4 0 L0 -21 L-3.4 0 Z" fill={coral} />
          </g>
          <circle r="4" fill={ink} />
        </g>
      </g>
      <Tab
        x={404}
        y={228}
        text={`${pieces} ${pieces === 1 ? 'piece' : 'pieces'} · ${commas(density)} kg/m³`}
        fill={ink}
        size={12}
        padding={7}
      />
      {/* Support: the mass shared out as markers, trolley strip lifted away. */}
      {supported && (
        <g>
          <rect
            x="36"
            y="216"
            width="300"
            height="38"
            rx="9"
            fill="#fdf8ea"
            stroke={brass}
            strokeWidth="1.8"
          />
          {list(data.volume).map((i) => {
            const segW = (data.trolley > 0 ? 216 : 268) / data.volume;
            const x = 48 + i * segW;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="224"
                  width={segW - 5}
                  height="22"
                  rx="5"
                  fill="#dcebe4"
                  stroke={deep}
                  strokeWidth="1.4"
                />
                {list(dotsPerCube).map((d) => {
                  const cols = Math.ceil(dotsPerCube / 2);
                  const col = d % cols;
                  const row = Math.floor(d / cols);
                  return (
                    <circle
                      key={d}
                      cx={
                        x +
                        9 +
                        (cols > 1
                          ? col * ((segW - 23) / (cols - 1))
                          : (segW - 23) / 2)
                      }
                      cy={dotsPerCube > cols ? 230 + row * 10 : 235}
                      r="1.7"
                      fill={deep}
                    />
                  );
                })}
              </g>
            );
          })}
          {data.trolley > 0 && (
            <g>
              <rect
                x="272"
                y="220"
                width="52"
                height="22"
                rx="5"
                fill={`url(#${id}-hatch)`}
                stroke={coral}
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
              <text
                x="298"
                y="235"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="800"
                fill={ink}
              >
                {`${commas(data.trolley)} kg`}
              </text>
            </g>
          )}
        </g>
      )}
    </Backdrop>
  );
}

const STOCK_COLOURS: Readonly<Record<string, readonly [string, string]>> = {
  bridge: ['#c97b4a', '#3d8fb5'],
  delivery: ['#b8862f', '#7d5ba6'],
  still: ['#57a773', '#c65b7c'],
  arch: ['#c65b7c', '#2e8f86'],
};

function SampleCubes({
  count,
  stock,
  colour,
}: {
  count: number;
  stock: number;
  colour: string;
}) {
  return (
    <g>
      {list(count).map((i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const overflow = i >= stock;
        return (
          <g key={i} transform={`translate(${(col - 1) * 27} ${-row * 27})`}>
            <rect
              x="-12"
              y="-24"
              width="24"
              height="24"
              rx="4"
              fill={overflow ? '#ffffff' : colour}
              fillOpacity={overflow ? 0.35 : 1}
              stroke={overflow ? '#c23b32' : ink}
              strokeWidth="1.8"
              strokeDasharray={overflow ? '4 3' : undefined}
            />
            <path
              d="M-12 -18 L0 -24 L12 -18 L0 -12 Z"
              fill="#ffffff"
              opacity="0.35"
            />
            {overflow && (
              <path
                d="M-6 -18 L6 -6 M6 -18 L-6 -6"
                stroke="#c23b32"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

function StockBar({
  id,
  x,
  label,
  volume,
  mass,
  cut,
  colour,
}: {
  id: string;
  x: number;
  label: string;
  volume: number;
  mass: number;
  cut: number;
  colour: string;
}) {
  const w = 168;
  const cell = w / 6;
  return (
    <g>
      <text
        x={x + w / 2}
        y="192"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill={ink}
      >
        {`${label} · ${volume} m³ · ${commas(mass)} kg`}
      </text>
      {list(6).map((i) => {
        const inStock = i < volume;
        const taken = i < Math.min(cut, volume);
        return (
          <rect
            key={i}
            x={x + i * cell + 1.5}
            y="198"
            width={cell - 3}
            height="26"
            rx="4"
            fill={!inStock ? 'none' : taken ? colour : `url(#${id}-hatch)`}
            stroke={inStock ? ink : '#b7a77e'}
            strokeWidth="1.5"
            strokeDasharray={inStock ? undefined : '3 4'}
            opacity={inStock ? 1 : 0.6}
          />
        );
      })}
      <text
        x={x + w / 2}
        y="238"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        stroke="#eef3ee"
        strokeWidth="3.5"
        paintOrder="stroke"
        strokeLinejoin="round"
        fill="#2f4046"
      >
        {cut > volume ? `asks ${cut} m³, has ${volume}` : `cut ${cut} m³`}
      </text>
    </g>
  );
}

function BalanceScene({
  id,
  data,
  setup,
  outcome,
  supported,
}: {
  id: string;
  data: BalanceData;
  setup: SceneProps['setup'];
  outcome: SceneProps['outcome'];
  supported?: boolean;
}) {
  const cutA = Number(setup.cutA);
  const cutB = Number(setup.cutB);
  const prediction = setup.prediction as Prediction;
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const withinStock = cutA <= data.a.volume && cutB <= data.b.volume;
  const actual = balanceFor(data.a, data.b, cutA, cutB);
  const tilt =
    tested && withinStock
      ? actual === 'a'
        ? -5.5
        : actual === 'b'
          ? 5.5
          : 0
      : 0;
  const drop = Math.sin((Math.abs(tilt) * Math.PI) / 180) * 142;
  const [colourA, colourB] = STOCK_COLOURS[data.art] ?? STOCK_COLOURS.bridge;
  const sampleMass = (stock: { volume: number; mass: number }, cut: number) =>
    (stock.mass * cut) / stock.volume;
  const pan = (
    side: 'a' | 'b',
    cx: number,
    cut: number,
    stock: { volume: number; mass: number },
    colour: string,
  ) => {
    const dy =
      side === 'a' ? (tilt < 0 ? drop : -drop) : tilt > 0 ? drop : -drop;
    return (
      <g
        className="ls-game-ease"
        style={{ transform: `translate(${cx}px, ${84 + dy}px)` }}
      >
        <path
          d="M0 0 L-46 58 M0 0 L46 58 M0 0 V58"
          stroke="#43565c"
          strokeWidth="2.2"
        />
        <circle r="5" fill={brass} stroke={ink} strokeWidth="1.4" />
        <g transform="translate(0 58)">
          <SampleCubes count={cut} stock={stock.volume} colour={colour} />
          <path
            d="M-56 0 Q0 26 56 0 L46 12 Q0 32 -46 12 Z"
            fill={`url(#${id}-brass)`}
            stroke="#8a5f1e"
            strokeWidth="1.6"
          />
        </g>
        {tested && withinStock && (
          <Tab
            x={0}
            y={-13}
            text={`${commas(sampleMass(stock, cut))} kg`}
            fill={ink}
            size={11.5}
            padding={5}
          />
        )}
      </g>
    );
  };
  return (
    <Backdrop id={id} caption="THE BALANCE BRIDGE">
      {data.art === 'arch' && (
        <path
          d="M150 232 V120 a90 90 0 0 1 180 0 V232"
          fill="none"
          stroke="#b7a77e"
          strokeWidth="10"
          opacity="0.55"
        />
      )}
      {data.art === 'delivery' &&
        [26, 420].map((x) => (
          <g key={x} opacity="0.85">
            <rect
              x={x}
              y="150"
              width="38"
              height="34"
              rx="3"
              fill="#b08954"
              stroke="#7c5a30"
              strokeWidth="2"
            />
            <path
              d={`M${x} 167 h38 M${x + 19} 150 v34`}
              stroke="#7c5a30"
              strokeWidth="2"
            />
            <rect
              x={x + 6}
              y="122"
              width="28"
              height="28"
              rx="3"
              fill="#c49a63"
              stroke="#7c5a30"
              strokeWidth="2"
            />
          </g>
        ))}
      {/* Ornate central pillar with a pointer dial. */}
      <ellipse cx="240" cy="242" rx="86" ry="8" fill="#0f5e63" opacity="0.2" />
      <path d="M228 232 L234 96 h12 L252 232 Z" fill="#43565c" />
      <rect x="214" y="224" width="52" height="12" rx="4" fill="#33302b" />
      <rect
        x="220"
        y="128"
        width="40"
        height="7"
        rx="3.5"
        fill={`url(#${id}-brass)`}
      />
      <rect
        x="224"
        y="176"
        width="32"
        height="7"
        rx="3.5"
        fill={`url(#${id}-brass)`}
      />
      {/* The beam, tilting towards the heavier pan once tested. */}
      <g
        className="ls-game-ease"
        style={{ transform: `translate(240px, 84px) rotate(${tilt}deg)` }}
      >
        <rect x="-150" y="-6" width="300" height="12" rx="6" fill="#5b4632" />
        <rect x="-150" y="-6" width="300" height="4" rx="2" fill={gold} />
        {[-142, 142].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="0"
            r="8"
            fill={`url(#${id}-brass)`}
            stroke="#8a5f1e"
            strokeWidth="1.6"
          />
        ))}
        <path d="M0 6 L7 30 L0 24 L-7 30 Z" fill={coral} />
      </g>
      <circle
        cx="240"
        cy="84"
        r="13"
        fill="#fdf8ea"
        stroke={brass}
        strokeWidth="2.6"
      />
      <circle cx="240" cy="84" r="4" fill={ink} />
      {pan('a', 98, cutA, data.a, colourA)}
      {pan('b', 382, cutB, data.b, colourB)}
      <StockBar
        id={id}
        x={14}
        label="Stock A"
        volume={data.a.volume}
        mass={data.a.mass}
        cut={cutA}
        colour={colourA}
      />
      <StockBar
        id={id}
        x={298}
        label="Stock B"
        volume={data.b.volume}
        mass={data.b.mass}
        cut={cutB}
        colour={colourB}
      />
      {solved && <Sparkles x={240} y={70} spread={88} />}
      {/* Support: both samples over the same template of cells. */}
      {supported ? (
        <g>
          <rect
            x="146"
            y="204"
            width="188"
            height="50"
            rx="10"
            fill="#fdf8ea"
            stroke={brass}
            strokeWidth="1.8"
          />
          {[0, 1].map((row) => {
            const cells = Math.min(data.a.volume, data.b.volume);
            const cellW = Math.min(30, 150 / cells);
            const startX = 240 - (cells * cellW) / 2;
            return (
              <g key={row}>
                {list(cells).map((i) => (
                  <rect
                    key={i}
                    x={startX + i * cellW + 2}
                    y={212 + row * 20}
                    width={cellW - 4}
                    height="15"
                    rx="3"
                    fill={row === 0 ? colourA : colourB}
                    opacity="0.85"
                    stroke={ink}
                    strokeWidth="1.2"
                  />
                ))}
              </g>
            );
          })}
          <text
            x="240"
            y="200"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill={deep}
          >
            same template
          </text>
        </g>
      ) : (
        <Tab
          x={240}
          y={244}
          text={`Prediction: ${PREDICTION_WORDS[prediction] ?? prediction}`}
          fill={solved ? '#1d6b5a' : ink}
          size={12.5}
          padding={8}
        />
      )}
    </Backdrop>
  );
}

function PairScene({
  id,
  data,
  setup,
  outcome,
  supported,
}: {
  id: string;
  data: Extract<GalleryData, { mode: 'pair' }>;
  setup: SceneProps['setup'];
  outcome: SceneProps['outcome'];
  supported?: boolean;
}) {
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const finish = (model: { mass: number; volume: number }) =>
    tested ? finishFor(model.mass, model.volume, data.liquid) : null;
  return (
    <Backdrop id={id} caption="">
      <Tank
        id={id}
        x={28}
        title={`${data.a.name} tank · water ${commas(data.liquid)} kg/m³`}
        art={data.a.art}
        light={setup.lightA as Light}
        finish={finish(data.a)}
        solved={solved}
        plate={
          supported
            ? ''
            : `${data.a.name} · ${data.a.volume} m³ · ${commas(data.a.mass)} kg`
        }
        sub={
          supported
            ? ''
            : `label ${commas(Number(setup.densityA))} kg/m³ · ${setup.lightA === 'surface' ? 'Surface' : 'Floor'} light`
        }
      />
      <Tank
        id={id}
        x={260}
        title={`${data.b.name} tank · water ${commas(data.liquid)} kg/m³`}
        art={data.b.art}
        light={setup.lightB as Light}
        finish={finish(data.b)}
        solved={solved}
        plate={
          supported
            ? ''
            : `${data.b.name} · ${data.b.volume} m³ · ${commas(data.b.mass)} kg`
        }
        sub={
          supported
            ? ''
            : `label ${commas(Number(setup.densityB))} kg/m³ · ${setup.lightB === 'surface' ? 'Surface' : 'Floor'} light`
        }
      />
      {/* Support: one cubic metre of each model beside one of water. */}
      {supported && (
        <g>
          <rect
            x="88"
            y="210"
            width="304"
            height="46"
            rx="10"
            fill="#fdf8ea"
            stroke={brass}
            strokeWidth="1.8"
          />
          {[
            {
              label: data.a.name,
              mass: data.a.mass / data.a.volume,
              fill: '#3d8fb5',
            },
            { label: 'Water', mass: data.liquid, fill: '#57b8b2' },
            {
              label: data.b.name,
              mass: data.b.mass / data.b.volume,
              fill: '#7d7f9e',
            },
          ].map((cube, i) => (
            <g
              key={cube.label}
              transform={`translate(${240 + (i - 1) * 100} 224)`}
            >
              <rect
                x="-17"
                y="-8"
                width="34"
                height="26"
                rx="5"
                fill={cube.fill}
                stroke={ink}
                strokeWidth="1.5"
              />
              <path
                d="M-17 -2 L0 -8 L17 -2 L0 4 Z"
                fill="#ffffff"
                opacity="0.4"
              />
              <text
                y="29"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill={ink}
              >
                {`${cube.label} ${commas(cube.mass)} kg`}
              </text>
            </g>
          ))}
        </g>
      )}
    </Backdrop>
  );
}

function TwinScene({
  id,
  data,
  setup,
  outcome,
  supported,
}: {
  id: string;
  data: Extract<GalleryData, { mode: 'twin' }>;
  setup: SceneProps['setup'];
  outcome: SceneProps['outcome'];
  supported?: boolean;
}) {
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const mass = Number(setup.mass);
  const finish = (liquid: number) =>
    tested ? finishFor(mass, data.volume, liquid) : null;
  const limitA = data.liquidA * data.volume;
  const limitB = data.liquidB * data.volume;
  const low = Math.min(limitA, limitB);
  const high = Math.max(limitA, limitB);
  // The support ruler zooms to the two suspension limits.
  const rulerMin = Math.floor((low - 500) / 100) * 100;
  const rulerMax = Math.ceil((high + 500) / 100) * 100;
  const rulerX = (value: number) =>
    70 + ((value - rulerMin) / (rulerMax - rulerMin)) * 340;
  const marks = list(Math.round((rulerMax - rulerMin) / 100) + 1).map(
    (i) => rulerMin + i * 100,
  );
  return (
    <Backdrop id={id} caption="">
      <Tank
        id={id}
        x={28}
        title="Tank A"
        deepLiquid={data.liquidA > data.liquidB}
        art={data.art}
        light={setup.lightA as Light}
        finish={finish(data.liquidA)}
        solved={solved}
        plate={supported ? '' : `${data.name} · ${data.volume} m³`}
        sub={
          supported
            ? ''
            : `${setup.lightA === 'surface' ? 'Surface' : 'Floor'} light · liquid ${commas(data.liquidA)} kg/m³`
        }
      />
      <Tank
        id={id}
        x={260}
        title="Tank B"
        deepLiquid={data.liquidB > data.liquidA}
        art={data.art}
        light={setup.lightB as Light}
        finish={finish(data.liquidB)}
        solved={solved}
        plate={supported ? '' : `${data.name} · ${data.volume} m³`}
        sub={
          supported
            ? ''
            : `${setup.lightB === 'surface' ? 'Surface' : 'Floor'} light · liquid ${commas(data.liquidB)} kg/m³`
        }
      />
      <Tab
        x={240}
        y={34}
        text={`total mass ${commas(mass)} kg`}
        fill={solved ? '#1d6b5a' : ink}
        size={12.5}
        padding={8}
      />
      {/* Support: a mass ruler with open circles at the suspension limits. */}
      {supported && (
        <g>
          <rect
            x="36"
            y="212"
            width="408"
            height="44"
            rx="10"
            fill="#fdf8ea"
            stroke={brass}
            strokeWidth="1.8"
          />
          <rect
            x={data.mission === 'crown' ? rulerX(rulerMin) : rulerX(low)}
            y="230"
            width={
              (data.mission === 'crown' ? rulerX(low - 100) : rulerX(high)) -
              (data.mission === 'crown' ? rulerX(rulerMin) : rulerX(low))
            }
            height="9"
            rx="4.5"
            fill="#57b8b2"
            opacity="0.55"
          />
          <line
            x1={rulerX(rulerMin)}
            y1="234.5"
            x2={rulerX(rulerMax)}
            y2="234.5"
            stroke={ink}
            strokeWidth="2"
          />
          {marks.map((mark) => (
            <line
              key={mark}
              x1={rulerX(mark)}
              y1="230"
              x2={rulerX(mark)}
              y2="239"
              stroke={ink}
              strokeWidth="1.4"
            />
          ))}
          {[limitA, limitB].map((limit, i) => (
            <g key={i}>
              <circle
                cx={rulerX(limit)}
                cy="234.5"
                r="6.5"
                fill="#fdf8ea"
                stroke={coral}
                strokeWidth="2.6"
              />
              <text
                x={rulerX(limit)}
                y="224"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill={ink}
              >
                {commas(limit)}
              </text>
            </g>
          ))}
          <g
            className="ls-game-ease"
            style={{
              transform: `translateX(${rulerX(Math.min(Math.max(mass, rulerMin), rulerMax))}px)`,
            }}
          >
            <path d="M0 240 L6 250 L-6 250 Z" fill={coral} />
          </g>
        </g>
      )}
    </Backdrop>
  );
}

export function Scene({ level, setup, outcome, supported }: SceneProps) {
  const id = useSvgId('gallery');
  const data = galleryData(level);
  if (data.mode === 'divide')
    return (
      <DivideScene
        id={id}
        data={data}
        setup={setup}
        outcome={outcome}
        supported={supported}
      />
    );
  if (data.mode === 'balance')
    return (
      <BalanceScene
        id={id}
        data={data}
        setup={setup}
        outcome={outcome}
        supported={supported}
      />
    );
  if (data.mode === 'pair')
    return (
      <PairScene
        id={id}
        data={data}
        setup={setup}
        outcome={outcome}
        supported={supported}
      />
    );
  return (
    <TwinScene
      id={id}
      data={data}
      setup={setup}
      outcome={outcome}
      supported={supported}
    />
  );
}

/* ---------- 3D: the gallery room, under studio light ---------- */

function sculpture3(art: string): Solid[] {
  if (art === 'whale')
    return [
      {
        shape: 'capsule',
        at: [0, 0, 0],
        size: [0.34, 0.95, 0.3],
        color: '#3d8fb5',
        turn: [0, 0, 84],
        rough: 0.35,
      },
      {
        shape: 'capsule',
        at: [-0.04, -0.09, 0],
        size: [0.26, 0.8, 0.24],
        color: '#cfe9ef',
        turn: [0, 0, 84],
        rough: 0.4,
      },
      {
        shape: 'cone',
        at: [0.52, 0.1, 0],
        size: [0.34, 0.3, 0.06],
        color: '#2c6e8f',
        turn: [0, 0, -64],
      },
      {
        shape: 'cone',
        at: [-0.05, -0.2, 0.12],
        size: [0.16, 0.26, 0.04],
        color: '#2c6e8f',
        turn: [24, 0, 18],
      },
      ball3([-0.38, 0.05, 0.13], 0.045, '#16323f', { rough: 0.2 }),
      ball3([-0.38, 0.05, -0.13], 0.045, '#16323f', { rough: 0.2 }),
    ];
  if (art === 'pebble')
    return [
      {
        shape: 'cylinder',
        at: [0, 0, 0],
        size: [0.62, 0.42, 0.5],
        color: '#7d7f9e',
        sides: 7,
        rough: 0.85,
      },
      {
        shape: 'cylinder',
        at: [-0.1, 0.16, 0.04],
        size: [0.4, 0.2, 0.34],
        color: '#9a9cba',
        sides: 6,
        turn: [18, 0, -12],
        rough: 0.8,
      },
      ball3([0.14, 0.1, 0.2], 0.07, '#d8d9ea'),
      ball3([-0.2, -0.04, 0.22], 0.055, '#d8d9ea'),
    ];
  if (art === 'comet')
    return [
      ball3([0.08, 0, 0], 0.52, '#5fb3c9', { rough: 0.3 }),
      ball3([-0.02, 0.14, 0.16], 0.16, '#a8dcea', { rough: 0.35 }),
      {
        shape: 'torus',
        at: [0.08, 0, 0],
        size: [0.82, 0.05, 0.82],
        color: '#e3b34e',
        metal: true,
        turn: [0, 18, -16],
      },
      ...[-0.22, 0, 0.22].map((dy, i): Solid => ({
        shape: 'cone',
        at: [-0.42, dy, 0],
        size: [0.16 - i * 0.02, 0.62, 0.1],
        color: i === 1 ? '#bfe9f2' : '#7fc9dd',
        clear: 0.45,
        glow: 0.25,
        turn: [0, 0, 90 + dy * 60],
      })),
    ];
  if (art === 'crown')
    return [
      disc3([0, -0.08, 0], 0.62, 0.24, '#e8b84b', { metal: true, taper: 0.86 }),
      disc3([0, -0.22, 0], 0.66, 0.1, '#c9962e', { metal: true }),
      ...list(6)
        .map((i) => {
          const a = (i / 6) * Math.PI * 2;
          const x = Math.cos(a) * 0.26;
          const z = Math.sin(a) * 0.26;
          return [
            {
              shape: 'cone',
              at: [x, 0.14, z],
              size: [0.15, 0.34, 0.15],
              color: '#f2cd72',
              metal: true,
              sides: 4,
            } as Solid,
            ball3([x, 0.36, z], 0.09, '#f2cd72', { metal: true }),
          ];
        })
        .flat(),
      ball3([0, -0.08, 0.31], 0.13, '#c23b5e', { rough: 0.2 }),
      ball3([-0.27, -0.1, 0.16], 0.1, '#2c8f7d', { rough: 0.2 }),
      ball3([0.27, -0.1, 0.16], 0.1, '#3d6fb5', { rough: 0.2 }),
    ];
  if (art === 'shell')
    return [
      {
        shape: 'sphere',
        at: [0, 0.02, 0],
        size: [0.72, 0.62, 0.24],
        color: '#f0c9a8',
        rough: 0.55,
      },
      ...[-0.26, -0.13, 0, 0.13, 0.26].map((x) =>
        stick(
          [0, -0.26, 0.13],
          [x, 0.26 - Math.abs(x) * 0.5, 0.13],
          0.028,
          '#d9a06f',
        ),
      ),
      ball3([0, -0.26, 0.14], 0.11, '#fdf6ec', { rough: 0.25 }),
    ];
  // The sealed orb in its brass rings.
  return [
    ball3([0, 0, 0], 0.56, '#2e8f86', { rough: 0.22 }),
    ball3([-0.12, 0.14, 0.16], 0.24, '#57b8b2', { rough: 0.3 }),
    {
      shape: 'torus',
      at: [0, 0, 0],
      size: [0.72, 0.045, 0.72],
      color: '#b8862f',
      metal: true,
      turn: [0, 24, -24],
    },
    {
      shape: 'torus',
      at: [0, 0, 0],
      size: [0.66, 0.035, 0.66],
      color: '#e3b34e',
      metal: true,
      turn: [72, 0, 0],
    },
  ];
}

function room3(): Solid[] {
  const solids: Solid[] = [
    ...planks(7.4, 4.8, ['#b9c6c0', '#a7bab2'], 10, 0.02),
    box3([0, 1.7, -2.25], [7.4, 3.4, 0.18], '#e9f0e6', { rough: 0.9 }),
    box3([0, 0.16, -2.12], [7.4, 0.32, 0.06], '#8d9aa0'),
    box3([0, 3.32, -1.4], [7.4, 0.14, 1.9], '#f6efdd', { rough: 0.9 }),
    box3([0, 3.18, -0.5], [4.6, 0.05, 0.07], '#4a4238', { metal: true }),
  ];
  // Arched niches: two pillars and a lintel each, with a mini sculpture.
  for (const cx of [-2.45, 0, 2.45]) {
    solids.push(
      box3([cx - 0.85, 1.55, -2.1], [0.16, 3.1, 0.1], '#cfe3da'),
      box3([cx + 0.85, 1.55, -2.1], [0.16, 3.1, 0.1], '#cfe3da'),
      box3([cx, 3.02, -2.1], [1.86, 0.22, 0.1], '#b7a77e'),
      disc3([cx, 2.92, -2.1], 0.34, 0.1, '#b7a77e', { sides: 8 }),
    );
  }
  for (const x of [-1.6, 0, 1.6])
    solids.push(
      {
        shape: 'cone',
        at: [x, 3.02, -0.5],
        size: [0.22, 0.24, 0.22],
        color: '#33302b',
        metal: true,
        taper: 0.6,
      },
      ball3([x, 2.9, -0.5], 0.09, '#ffe9a8', { glow: 1 }),
      {
        shape: 'cone',
        at: [x, 1.95, -0.5],
        size: [1.15, 1.85, 1.15],
        color: '#ffe9a8',
        clear: 0.92,
        glow: 0.18,
      },
    );
  return solids;
}

function tank3(
  cx: number,
  art: string,
  finish: Finish | null,
  light: Light,
  deepLiquid: boolean,
  solved: boolean,
): Solid[] {
  const cy = finish === 'surface' ? 1.86 : finish === 'floor' ? 0.78 : 1.32;
  const lightY = light === 'surface' ? 1.86 : 0.78;
  const solids: Solid[] = [
    box3([cx, 0.22, 0], [2.1, 0.44, 1.5], '#43565c', { rough: 0.5 }),
    box3([cx, 0.46, 0], [2.16, 0.06, 1.56], '#b8862f', { metal: true }),
    // The liquid, then the glass around it.
    box3(
      [cx, 1.17, 0],
      [1.86, 1.36, 1.26],
      deepLiquid ? '#3d6fb5' : '#2e93ad',
      {
        clear: 0.52,
        rough: 0.12,
      },
    ),
    box3([cx, 2.02, 0], [1.92, 0.34, 1.32], '#eef7f4', {
      clear: 0.88,
      rough: 0.06,
    }),
    box3([cx, 1.34, 0.66], [1.92, 1.7, 0.035], '#cfe9ee', {
      clear: 0.82,
      rough: 0.05,
    }),
    box3([cx, 1.34, -0.66], [1.92, 1.7, 0.035], '#cfe9ee', {
      clear: 0.86,
      rough: 0.05,
    }),
    box3([cx - 0.97, 1.34, 0], [0.035, 1.7, 1.32], '#cfe9ee', {
      clear: 0.84,
      rough: 0.05,
    }),
    box3([cx + 0.97, 1.34, 0], [0.035, 1.7, 1.32], '#cfe9ee', {
      clear: 0.84,
      rough: 0.05,
    }),
    box3([cx, 2.21, 0], [2.02, 0.07, 1.42], '#b8862f', { metal: true }),
    // Caustic pools on the tank floor and a few bubbles.
    disc3([cx - 0.42, 0.52, 0.2], 0.62, 0.02, '#c9f2ee', {
      glow: 0.55,
      clear: 0.45,
    }),
    disc3([cx + 0.48, 0.52, -0.16], 0.5, 0.02, '#c9f2ee', {
      glow: 0.45,
      clear: 0.5,
    }),
    ...[
      [-0.7, 0.9, 0.4],
      [-0.55, 1.5, -0.35],
      [0.72, 1.1, 0.3],
      [0.6, 1.65, -0.4],
      [0.3, 0.75, 0.45],
    ].map(([dx, y, z]) =>
      ball3([cx + dx, y, z], 0.055, '#e8fbfa', { clear: 0.45, rough: 0.1 }),
    ),
    // The viewing light: a brass fixture and its cone to the chosen zone.
    box3(
      [cx - 0.86, light === 'surface' ? 2.02 : 0.66, 0.55],
      [0.1, 0.22, 0.1],
      '#33302b',
      {
        metal: true,
      },
    ),
    ball3(
      [cx - 0.78, light === 'surface' ? 2.02 : 0.66, 0.55],
      0.09,
      '#ffe9a8',
      { glow: 1 },
    ),
    {
      shape: 'cone',
      at: [cx - 0.2, lightY, 0.3],
      size: [1.05, 1.35, 0.8],
      color: '#ffe9a8',
      clear: solved ? 0.8 : 0.88,
      glow: solved ? 0.5 : 0.3,
      turn: [0, 0, 72],
    },
    disc3([cx, lightY - 0.34, 0], 0.95, 0.025, '#e3b34e', {
      glow: solved ? 0.8 : 0.4,
      clear: 0.55,
    }),
  ];
  if (!finish)
    solids.push(
      stick([cx, 3.15, 0], [cx, cy + 0.34, 0], 0.022, '#4a4238', {
        metal: true,
      }),
      box3([cx, cy + 0.36, 0], [0.16, 0.1, 0.1], '#33302b', { metal: true }),
    );
  solids.push(
    ...sculpture3(art).map((solid) => ({
      ...solid,
      at: [solid.at[0] + cx, solid.at[1] + cy, solid.at[2]] as const,
    })),
  );
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = galleryData(level);
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const solids: Solid[] = [...room3()];
  if (data.mode === 'divide') {
    const pieces = Number(setup.pieces);
    const colours: Readonly<Record<string, string>> = {
      amber: '#d98e2b',
      column: '#9a6aa8',
      orb: '#dcebe4',
      shell: '#f0c9a8',
    };
    solids.push(
      box3([-0.55, 0.42, 0], [3.1, 0.84, 1.5], '#43565c', { rough: 0.5 }),
      box3([-0.55, 0.87, 0], [3.18, 0.06, 1.58], '#b8862f', { metal: true }),
    );
    if (data.trolley > 0)
      solids.push(
        box3(
          [-0.55 + (solved ? 0.35 : 0), 0.98, 0],
          [3.0, 0.09, 1.3],
          '#5b6b72',
          { metal: true },
        ),
        ...[-1.75, 0.65].map((x) =>
          disc3([x + (solved ? 0.35 : 0), 0.82, 0.55], 0.3, 0.09, '#33302b', {
            turn: [0, 90, 0],
          }),
        ),
      );
    const width = 2.7 / pieces;
    for (let i = 0; i < pieces; i += 1) {
      const x =
        -0.55 -
        1.35 +
        width * (i + 0.5) +
        (solved ? (i - (pieces - 1) / 2) * 0.07 : 0);
      solids.push(
        box3(
          [x, 1.48, 0],
          [width - 0.035, 1.05, 1.15],
          colours[data.art] ?? '#d98e2b',
          {
            rough: data.art === 'amber' ? 0.25 : 0.6,
            clear: data.art === 'amber' ? 0.18 : 0,
          },
        ),
        box3([x, 2.02, 0], [width - 0.035, 0.05, 1.15], '#fdf8ea', {
          rough: 0.4,
        }),
      );
      if (data.art === 'column')
        solids.push(
          box3([x, 1.48, 0.59], [width * 0.42, 1.05, 0.02], '#c65b7c'),
        );
    }
    if (data.art === 'orb' || data.art === 'shell')
      solids.push(
        ...sculpture3(data.art).map((solid) => ({
          ...solid,
          at: [
            solid.at[0] - 0.55,
            solid.at[1] + 1.52,
            solid.at[2] + 0.35,
          ] as const,
        })),
      );
    // The density dial on its stand.
    const angle = -120 + ((Number(setup.density) - 400) / 1200) * 240;
    solids.push(
      box3([1.85, 0.55, 0.2], [0.5, 1.1, 0.5], '#43565c'),
      disc3([1.85, 1.55, 0.2], 0.78, 0.09, '#fdf8ea', {
        turn: [0, 90, 0],
        rough: 0.35,
      }),
      {
        shape: 'torus',
        at: [1.85, 1.55, 0.26],
        size: [0.8, 0.05, 0.8],
        color: '#b8862f',
        metal: true,
        turn: [90, 0, 0],
      },
      stick(
        [1.85, 1.55, 0.3],
        [
          1.85 + Math.sin((angle * Math.PI) / 180) * 0.3,
          1.55 + Math.cos((angle * Math.PI) / 180) * 0.3,
          0.3,
        ],
        0.035,
        '#d96f4e',
      ),
      ball3([1.85, 1.55, 0.31], 0.09, '#16323f'),
    );
  } else if (data.mode === 'balance') {
    const cutA = Number(setup.cutA);
    const cutB = Number(setup.cutB);
    const withinStock = cutA <= data.a.volume && cutB <= data.b.volume;
    const actual = balanceFor(data.a, data.b, cutA, cutB);
    const tilt =
      tested && withinStock
        ? actual === 'a'
          ? -7
          : actual === 'b'
            ? 7
            : 0
        : 0;
    const drop = Math.sin((Math.abs(tilt) * Math.PI) / 180) * 1.85;
    const [colourA, colourB] = STOCK_COLOURS[data.art] ?? STOCK_COLOURS.bridge;
    solids.push(
      {
        shape: 'cylinder',
        at: [0, 1.05, 0],
        size: [0.34, 2.1, 0.34],
        color: '#43565c',
        taper: 0.72,
        sides: 8,
      },
      disc3([0, 0.09, 0], 0.85, 0.18, '#33302b'),
      disc3([0, 1.35, 0], 0.52, 0.09, '#b8862f', { metal: true }),
      box3([0, 2.28, 0], [3.95, 0.13, 0.16], '#5b4632', { turn: [0, 0, tilt] }),
      box3([0, 2.36, 0], [3.95, 0.045, 0.17], '#e3b34e', {
        metal: true,
        turn: [0, 0, tilt],
      }),
      ball3([0, 2.28, 0.12], 0.17, '#fdf8ea'),
    );
    const pan3 = (
      cx: number,
      dy: number,
      cut: number,
      stock: { volume: number },
      colour: string,
    ) => {
      const top = 2.28 + dy;
      solids.push(
        stick([cx, top, 0], [cx - 0.5, top - 0.72, 0.3], 0.02, '#43565c', {
          metal: true,
        }),
        stick([cx, top, 0], [cx + 0.5, top - 0.72, 0.3], 0.02, '#43565c', {
          metal: true,
        }),
        stick([cx, top, 0], [cx, top - 0.72, -0.42], 0.02, '#43565c', {
          metal: true,
        }),
        disc3([cx, top - 0.78, 0], 1.25, 0.09, '#b8862f', {
          metal: true,
          taper: 0.78,
        }),
      );
      for (let i = 0; i < cut; i += 1) {
        const overflow = i >= stock.volume;
        solids.push(
          box3(
            [
              cx + ((i % 3) - 1) * 0.34,
              top - 0.56 + Math.floor(i / 3) * 0.34,
              0,
            ],
            [0.3, 0.3, 0.3],
            overflow ? '#c23b32' : colour,
            { clear: overflow ? 0.55 : 0, rough: 0.55 },
          ),
        );
      }
    };
    pan3(-1.85, tilt < 0 ? -drop : drop, cutA, data.a, colourA);
    pan3(1.85, tilt > 0 ? -drop : drop, cutB, data.b, colourB);
    const stock3 = (
      cx: number,
      volume: number,
      cut: number,
      colour: string,
    ) => {
      for (let i = 0; i < volume; i += 1)
        solids.push(
          box3(
            [cx - 0.75 + i * 0.3, 0.32, 0.95],
            [0.27, 0.5, 0.42],
            i < cut ? colour : '#8d9aa0',
            {
              rough: 0.65,
            },
          ),
        );
    };
    stock3(-1.85, data.a.volume, Math.min(cutA, data.a.volume), colourA);
    stock3(1.85, data.b.volume, Math.min(cutB, data.b.volume), colourB);
  } else if (data.mode === 'pair') {
    solids.push(
      ...tank3(
        -1.55,
        data.a.art,
        tested ? finishFor(data.a.mass, data.a.volume, data.liquid) : null,
        setup.lightA as Light,
        false,
        solved,
      ),
      ...tank3(
        1.55,
        data.b.art,
        tested ? finishFor(data.b.mass, data.b.volume, data.liquid) : null,
        setup.lightB as Light,
        false,
        solved,
      ),
    );
  } else {
    const mass = Number(setup.mass);
    solids.push(
      ...tank3(
        -1.55,
        data.art,
        tested ? finishFor(mass, data.volume, data.liquidA) : null,
        setup.lightA as Light,
        data.liquidA > data.liquidB,
        solved,
      ),
      ...tank3(
        1.55,
        data.art,
        tested ? finishFor(mass, data.volume, data.liquidB) : null,
        setup.lightB as Light,
        data.liquidB > data.liquidA,
        solved,
      ),
    );
  }
  return {
    solids,
    focus: [0, 1.25, 0],
    distance: 6.4,
    sky: '#dfeeea',
    horizon: '#f7f1e3',
    lighting: 'studio',
    shadowSpan: 3.6,
    sun: [2.4, 5.5, 3.2],
    lamps: [
      { at: [-1.8, 2.9, 1.6], color: '#fff1c2', power: 1.6, reach: 5 },
      { at: [1.8, 2.9, 1.6], color: '#dff4f2', power: 1.4, reach: 5 },
      { at: [0, 2.4, 2.4], color: '#ffffff', power: 1.1, reach: 6 },
    ],
  };
}
