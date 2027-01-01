import type { ReactNode } from 'react';
import {
  fittingOf,
  inFront,
  partner,
  placeLabel,
  portName,
  realObject,
  reefData,
  reflectedPlace,
  signedPlace,
  sourcePlace,
  spareMirror,
  trace,
  FAN_PLACES,
  PORTS,
  SOCKETS,
  type Port,
  type ReefData,
  type SocketName,
} from '@studytomy/game-engine/glass-reef';
import type { Level, Setup } from '@studytomy/game-engine/types';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, stick, type V3 } from './grade7-props';

/*
 * The Glass Reef: Nelu's pocket theatre under the sea. Original line art.
 * Travelling light is solid gold with arrowheads; extensions behind a mirror
 * are dotted pale blue and only ever drawn on the mirror's back side.
 */

type Fan = Extract<ReefData, { mode: 'fan' }>;
type Apparition = Extract<ReefData, { mode: 'apparition' }>;
type Weave = Extract<ReefData, { mode: 'weave' }>;
type P = readonly [number, number];

const gold = '#ffd166';
const goldHot = '#fff2c2';
const ghost = '#9fe8ff';
const miss = '#ff8a5b';
const lit = '#7cf5d4';
const silver = '#e4eef6';
const ink = '#1d2a3a';
const coral = '#ff7a6b';
const muted = '#8fb9cc';

const rad = (deg: number) => (deg * Math.PI) / 180;
const short = (level: Level) => level.id.split('-').at(-1) ?? '';

/* ------------------------------------------------------------------ */
/* Shared flat pieces                                                  */
/* ------------------------------------------------------------------ */

function Text({
  x,
  y,
  children,
  size = 11.5,
  fill = '#e9f6ff',
  anchor = 'middle',
  weight = 700,
  italic = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
  italic?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      fill={fill}
      textAnchor={anchor}
      fontStyle={italic ? 'italic' : undefined}
    >
      {children}
    </text>
  );
}

/** A chevron pointing along a direction, drawn at a point. */
function Chevron({
  at,
  angle,
  color = gold,
  size = 1,
}: {
  at: P;
  angle: number;
  color?: string;
  size?: number;
}) {
  return (
    <path
      d="M-5 -5 L3 0 L-5 5"
      fill="none"
      stroke={color}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      transform={`translate(${at[0]} ${at[1]}) rotate(${angle}) scale(${size})`}
    />
  );
}

/** Travelling light: a glowing solid line with arrowheads along it. */
function Ray({
  from,
  to,
  color = gold,
  heads = [0.5],
  width = 3,
  dim = false,
}: {
  from: P;
  to: P;
  color?: string;
  heads?: readonly number[];
  width?: number;
  dim?: boolean;
}) {
  const angle = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g opacity={dim ? 0.45 : 1}>
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        stroke={color}
        strokeOpacity="0.28"
        strokeWidth={width + 5}
        strokeLinecap="round"
      />
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        stroke="#fffbe8"
        strokeWidth={width * 0.35}
        strokeLinecap="round"
      />
      {heads.map((t) => (
        <Chevron
          key={t}
          at={[
            from[0] + (to[0] - from[0]) * t,
            from[1] + (to[1] - from[1]) * t,
          ]}
          angle={angle}
          color={color === gold ? '#7a4b00' : '#06303a'}
          size={0.9}
        />
      ))}
    </g>
  );
}

/** A geometric extension: dotted, no arrowheads, never travelling light. */
function Dotted({
  from,
  to,
  color = ghost,
  width = 2.2,
}: {
  from: P;
  to: P;
  color?: string;
  width?: number;
}) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke={color}
      strokeWidth={width}
      strokeDasharray="1.5 5"
      strokeLinecap="round"
    />
  );
}

/** The reef theatre around every scene: water, light shafts, coral and a playbill. */
function Theatre({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f4a63" />
          <stop offset="0.45" stopColor="#0a2c45" />
          <stop offset="1" stopColor="#061726" />
        </linearGradient>
        <linearGradient id={`${id}-shaft`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bff3ff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#bff3ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9a572" />
          <stop offset="1" stopColor="#8d6a43" />
        </linearGradient>
        <linearGradient id={`${id}-valance`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a8a" />
          <stop offset="1" stopColor="#c5455b" />
        </linearGradient>
        <linearGradient id={`${id}-tank`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a2235" stopOpacity="0.92" />
          <stop offset="1" stopColor="#04111d" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${id}-bill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf4e6" />
          <stop offset="1" stopColor="#efe1c6" />
        </linearGradient>
        <linearGradient id={`${id}-silver`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#cfe0ec" />
          <stop offset="0.55" stopColor="#f4fbff" />
          <stop offset="1" stopColor="#8ea8bc" />
        </linearGradient>
        <radialGradient id={`${id}-pearl`} cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#ffe6f0" />
          <stop offset="1" stopColor="#d79ab8" />
        </radialGradient>
        <radialGradient id={`${id}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff4c8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff4c8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-lit`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={lit} stopOpacity="0.8" />
          <stop offset="1" stopColor={lit} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-rock`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ff9f8a" />
          <stop offset="0.7" stopColor="#c8546a" />
          <stop offset="1" stopColor="#7e2c47" />
        </radialGradient>
        <pattern
          id={`${id}-hatch`}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="5" height="5" fill="#33465a" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="5"
            stroke="#8aa0b4"
            strokeWidth="1.4"
          />
        </pattern>
        <pattern
          id={`${id}-behind`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="#5aa9c7"
            strokeWidth="0.8"
            strokeOpacity="0.25"
          />
        </pattern>
        <pattern
          id={`${id}-caustic`}
          width="60"
          height="34"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 12 q8 -8 16 0 t16 0 t16 0 t16 0 M-8 28 q8 -7 16 0 t16 0 t16 0 t16 0"
            fill="none"
            stroke="#bdf3ff"
            strokeOpacity="0.16"
            strokeWidth="1.4"
          />
        </pattern>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-water)`} />
      <rect width="480" height="130" fill={`url(#${id}-caustic)`} />
      {/* Light shafts from the surface. */}
      {[
        [40, 70],
        [150, 60],
        [290, 80],
        [400, 64],
      ].map(([x, w]) => (
        <path
          key={x}
          d={`M${x} 0 h${w * 0.5} L${x + w * 1.4} 260 h${-w}z`}
          fill={`url(#${id}-shaft)`}
        />
      ))}
      {/* Far reef silhouettes. */}
      <path
        d="M0 228 q20 -26 40 -8 q14 -30 34 -6 q22 -16 40 2 q30 -18 60 0 q26 -24 56 -2 q34 -20 64 0 q20 -26 46 -4 q24 -18 50 0 q30 -22 60 -4 q14 -12 30 2 V260 H0z"
        fill="#0a2f45"
      />
      <path
        d="M0 244 q30 -14 70 -2 q40 -14 90 0 q50 -14 100 0 q50 -12 100 0 q60 -16 120 0 V260 H0z"
        fill={`url(#${id}-sand)`}
      />
      {/* Kelp at both edges. */}
      {[
        [6, 250, 120, '#1f8f72'],
        [16, 252, 96, '#2bb08a'],
        [470, 250, 116, '#1f8f72'],
        [460, 252, 90, '#2bb08a'],
      ].map(([x, y, h, color]) => (
        <path
          key={`${x}`}
          d={`M${x} ${y} q-8 ${-Number(h) * 0.25} 2 ${-Number(h) * 0.5} t-2 ${-Number(h) * 0.5}`}
          fill="none"
          stroke={String(color)}
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
      {/* Coral clumps on the sand. */}
      <g transform="translate(330 252)">
        <path
          d="M0 0 v-12 m0 4 l-6 -8 m6 4 l6 -9 m-6 1 v-6"
          stroke="#ff7a8f"
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g transform="translate(300 254)">
        <ellipse cx="0" cy="-5" rx="9" ry="6" fill="#c46be0" />
        <path d="M-6 -6 q3 -3 6 0 t6 0" stroke="#7d3a9a" fill="none" />
      </g>
      {/* Bubbles. */}
      {[
        [322, 200, 3],
        [326, 180, 2],
        [318, 160, 2.5],
        [8, 120, 2.5],
        [12, 98, 1.8],
        [474, 140, 2.2],
        [468, 116, 3],
      ].map(([x, y, r]) => (
        <g key={`${x}-${y}`}>
          <circle
            cx={x}
            cy={y}
            r={r}
            fill="none"
            stroke="#cdf6ff"
            strokeOpacity="0.55"
          />
          <circle
            cx={x - r * 0.35}
            cy={y - r * 0.35}
            r={r * 0.3}
            fill="#ffffff"
            fillOpacity="0.6"
          />
        </g>
      ))}
      {/* A scalloped coral valance across the top of the theatre. */}
      <rect x="0" y="0" width="480" height="7" fill="#9b2f48" />
      {Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 20} 6 q10 12 20 0z`}
          fill={`url(#${id}-valance)`}
          stroke="#7d2238"
          strokeWidth="0.8"
        />
      ))}
      {children}
    </>
  );
}

/** The dark glass tank holding the apparatus. */
function Tank({ id, children }: { id: string; children: ReactNode }) {
  return (
    <g>
      <rect
        x="12"
        y="20"
        width="308"
        height="234"
        rx="12"
        fill="#020a12"
        opacity="0.35"
        transform="translate(2 3)"
      />
      <rect
        x="12"
        y="20"
        width="308"
        height="234"
        rx="12"
        fill={`url(#${id}-tank)`}
        stroke="#6fd3e8"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M22 28 h120"
        stroke="#ffffff"
        strokeOpacity="0.18"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {children}
    </g>
  );
}

/** The playbill card on the right: readouts above, the scene's luminous tile below. */
function Playbill({
  id,
  title,
  rows,
  note,
  noteTone = 'plain',
  tile,
  caption,
  solved,
}: {
  id: string;
  title: string;
  rows: readonly (readonly [string, string])[];
  note?: string;
  noteTone?: 'plain' | 'good' | 'miss';
  tile: ReactNode;
  caption: string;
  solved: boolean;
}) {
  const noteFill =
    noteTone === 'good'
      ? '#0f6b57'
      : noteTone === 'miss'
        ? '#a8401c'
        : '#43566a';
  return (
    <g>
      <rect
        x="328"
        y="23"
        width="142"
        height="231"
        rx="10"
        fill="#020a12"
        opacity="0.4"
      />
      <rect
        x="326"
        y="20"
        width="142"
        height="231"
        rx="10"
        fill={`url(#${id}-bill)`}
        stroke="#c8546a"
        strokeWidth="2"
      />
      <rect
        x="331"
        y="25"
        width="132"
        height="221"
        rx="7"
        fill="none"
        stroke="#d9b98a"
        strokeWidth="0.8"
      />
      <Tab x={397} y={36} text={title} fill="#9b2f48" size={11} />
      {rows.map(([key, value], i) => (
        <g key={key}>
          <Text
            x={338}
            y={59 + i * 15}
            anchor="start"
            fill="#6b5a44"
            size={11}
            weight={600}
          >
            {key}
          </Text>
          <Text x={458} y={59 + i * 15} anchor="end" fill={ink} size={11.5}>
            {value}
          </Text>
        </g>
      ))}
      {note && (
        <g>
          <rect
            x="334"
            y={50 + rows.length * 15}
            width="126"
            height="17"
            rx="8.5"
            fill={noteFill}
          />
          <Text x={397} y={62.5 + rows.length * 15} fill="#ffffff" size={11}>
            {note}
          </Text>
        </g>
      )}
      <g transform="translate(397 183)">
        <rect
          x="-46"
          y="-38"
          width="92"
          height="76"
          rx="10"
          fill="#0b2238"
          stroke={solved ? gold : '#7f8ea0'}
          strokeWidth={solved ? 2.5 : 1.2}
          strokeDasharray={solved ? undefined : '4 4'}
        />
        {solved && (
          <rect
            x="-46"
            y="-38"
            width="92"
            height="76"
            rx="10"
            fill={`url(#${id}-halo)`}
            opacity="0.35"
          />
        )}
        <g opacity={solved ? 1 : 0.28} transform="scale(0.84)">
          {tile}
        </g>
        {!solved && (
          <Text x={0} y={6} size={22} fill="#dfe8f0">
            ?
          </Text>
        )}
      </g>
      <Text x={397} y={238} fill={ink} size={11.5}>
        {caption}
      </Text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Tile artwork                                                        */
/* ------------------------------------------------------------------ */

function TileArt({ id, kind }: { id: string; kind: string }) {
  switch (kind) {
    case 'pearl':
      return (
        <g>
          <path
            d="M-30 12 q30 22 60 0 q-30 8 -60 0z"
            fill="#d7c2a8"
            stroke="#8b6f52"
          />
          <path
            d="M-30 10 q30 -38 60 0 q-30 -10 -60 0z"
            fill="#e9d8c2"
            stroke="#8b6f52"
          />
          <circle cx="0" cy="6" r="11" fill={`url(#${id}-pearl)`} />
          <circle
            cx="0"
            cy="6"
            r="22"
            fill={`url(#${id}-halo)`}
            opacity="0.6"
          />
        </g>
      );
    case 'scallop':
      return (
        <g>
          <path
            d="M0 22 L-32 -6 A34 34 0 0 1 32 -6 Z"
            fill="#ffb08a"
            stroke="#b85d3c"
            strokeWidth="1.5"
          />
          {[-24, -12, 0, 12, 24].map((x) => (
            <line
              key={x}
              x1="0"
              y1="22"
              x2={x}
              y2="-24"
              stroke="#b85d3c"
              strokeWidth="1.2"
            />
          ))}
          <path d="M-8 22 h16 l-3 8 h-10z" fill="#ffb08a" stroke="#b85d3c" />
          <circle cx="0" cy="-30" r="5" fill={`url(#${id}-pearl)`} />
        </g>
      );
    case 'upright':
      return (
        <g>
          <rect
            x="-34"
            y="26"
            width="68"
            height="5"
            rx="2"
            fill={`url(#${id}-silver)`}
          />
          <Ray from={[-4, -34]} to={[-4, 24]} heads={[0.5]} />
          <Ray from={[4, 24]} to={[4, -34]} heads={[0.5]} />
          <circle cx="0" cy="26" r="6" fill={`url(#${id}-halo)`} />
        </g>
      );
    case 'coral':
      return (
        <g stroke="#ff8fa3" strokeWidth="4.5" strokeLinecap="round" fill="none">
          <circle
            cx="0"
            cy="-2"
            r="34"
            fill={`url(#${id}-halo)`}
            stroke="none"
            opacity="0.5"
          />
          <path d="M0 32 V2 M0 12 L-16 -8 M-16 -8 L-22 -24 M-16 -8 L-6 -24 M0 4 L16 -12 M16 -12 L12 -30 M16 -12 L26 -22" />
          {[
            [-22, -24],
            [-6, -24],
            [12, -30],
            [26, -22],
          ].map(([x, y]) => (
            <circle
              key={`${x}`}
              cx={x}
              cy={y}
              r="3.5"
              fill="#fff0c8"
              stroke="none"
            />
          ))}
        </g>
      );
    case 'minnow':
      return (
        <g>
          <path
            d="M-30 0 q24 -22 46 0 q-22 22 -46 0z"
            fill="#5cc8e8"
            stroke="#1d6c8a"
            strokeWidth="1.5"
          />
          <path
            d="M16 0 l16 -12 v24z"
            fill="#3aa6c8"
            stroke="#1d6c8a"
            strokeWidth="1.5"
          />
          <circle cx="-16" cy="-3" r="6" fill="#ffffff" />
          <circle cx="-15" cy="-3" r="3.2" fill="#0b2238" />
          <circle cx="-16" cy="-3" r="13" fill={`url(#${id}-halo)`} />
        </g>
      );
    case 'starfish':
      return (
        <g>
          <path
            d={starPath(0, 0, 32, 13)}
            fill="#ff9a4d"
            stroke="#b0521c"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              cx={Math.sin(rad(a)) * 16}
              cy={-Math.cos(rad(a)) * 16}
              r="2"
              fill="#ffe0b0"
            />
          ))}
          <circle cx="0" cy="0" r="6" fill={`url(#${id}-pearl)`} />
        </g>
      );
    case 'lantern':
      return (
        <g>
          <line
            x1="0"
            y1="-38"
            x2="0"
            y2="-26"
            stroke="#c9a35a"
            strokeWidth="2"
          />
          <circle cx="0" cy="2" r="30" fill={`url(#${id}-halo)`} />
          <path
            d="M-12 -26 h24 l6 8 v30 l-6 8 h-24 l-6 -8 v-30z"
            fill="#ffd98a"
            stroke="#8b5a1c"
            strokeWidth="1.8"
          />
          <path
            d="M-8 -14 v24 M0 -16 v28 M8 -14 v24"
            stroke="#c48a2c"
            strokeWidth="1.2"
          />
          <circle cx="0" cy="0" r="6" fill="#fff6d6" />
        </g>
      );
    case 'seafan':
      return (
        <g>
          <line
            x1="-36"
            y1="0"
            x2="36"
            y2="0"
            stroke={silver}
            strokeWidth="3"
          />
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(1 ${s})`} opacity={s > 0 ? 0.55 : 1}>
              <path
                d="M0 -4 q-26 -8 -22 -32 q22 -6 44 0 q4 24 -22 32z"
                fill="#c46be0"
                stroke="#7d3a9a"
                strokeWidth="1.4"
              />
              <path
                d="M0 -6 L-12 -30 M0 -6 L0 -34 M0 -6 L12 -30"
                stroke="#f0c2ff"
                strokeWidth="1.2"
              />
              <circle cx="0" cy="-6" r="3.5" fill="#fff0c8" />
            </g>
          ))}
        </g>
      );
    case 'wave-curl':
    case 'wave-dive':
      return (
        <g>
          <path
            d={
              kind === 'wave-curl'
                ? 'M-38 14 q14 -30 34 -22 q16 6 4 18 q-10 8 -14 -2 q14 -32 44 -12'
                : 'M-38 -22 q22 0 28 20 q6 22 26 22 q14 0 22 -14'
            }
            fill="none"
            stroke={lit}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M18 22 l10 -10 l10 10 q-10 8 -20 0z"
            fill="#ffd0b0"
            stroke="#b8704c"
          />
        </g>
      );
    case 'jellyfish':
      return (
        <g>
          <circle
            cx="0"
            cy="-8"
            r="34"
            fill={`url(#${id}-halo)`}
            opacity="0.5"
          />
          <path
            d="M-28 -2 q0 -32 28 -32 q28 0 28 32 q-7 -5 -14 0 q-7 -5 -14 0 q-7 -5 -14 0 q-7 -5 -14 0z"
            fill="#ff9ad5"
            fillOpacity="0.85"
            stroke="#c24c93"
            strokeWidth="1.5"
          />
          {[-20, -10, 0, 10, 20].map((x, i) => (
            <path
              key={x}
              d={`M${x} 0 q${i % 2 ? 6 : -6} 12 0 22 t0 14`}
              stroke="#ffc7ea"
              strokeWidth="2"
              fill="none"
            />
          ))}
        </g>
      );
    case 'seahorse':
      return (
        <g>
          <circle
            cx="0"
            cy="0"
            r="32"
            fill={`url(#${id}-halo)`}
            opacity="0.45"
          />
          {/* Snout, head, arched body and a curled tail. */}
          <path
            d="M2 -26 L-18 -22"
            stroke="#ff9f3d"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M4 -34 Q16 -34 14 -22 Q12 -14 6 -10 Q18 -2 14 12 Q10 22 2 24 Q-6 26 -4 33 Q-1 38 4 35 Q8 31 3 29"
            fill="none"
            stroke="#ffb347"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 -34 Q16 -34 14 -22 Q12 -14 6 -10 Q18 -2 14 12"
            fill="none"
            stroke="#ffd08a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M16 -4 l10 -2 l-4 10 z" fill="#ff8f3d" />
          {[-4, 2, 8].map((y) => (
            <line
              key={y}
              x1={6}
              y1={y}
              x2={12}
              y2={y - 1}
              stroke="#d9762a"
              strokeWidth="1.3"
            />
          ))}
          <path d="M6 -36 l3 -6 l3 5" fill="#ff8f3d" />
          <circle cx="8" cy="-26" r="2.4" fill="#0b2238" />
        </g>
      );
    case 'coin':
      return (
        <g>
          <ellipse
            cx="0"
            cy="0"
            rx="32"
            ry="30"
            fill="#efe2c6"
            stroke="#a88d5f"
            strokeWidth="2"
          />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cx={Math.sin(rad(a)) * 13}
              cy={-Math.cos(rad(a)) * 13}
              rx="4"
              ry="9"
              fill="none"
              stroke="#a88d5f"
              strokeWidth="1.6"
              transform={`rotate(${a} ${Math.sin(rad(a)) * 13} ${-Math.cos(rad(a)) * 13})`}
            />
          ))}
          <circle cx="0" cy="0" r="3" fill="#a88d5f" />
        </g>
      );
    case 'thread':
      return (
        <g>
          <line
            x1="-40"
            y1="0"
            x2="40"
            y2="0"
            stroke={silver}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1="-40"
            y1="0"
            x2="40"
            y2="0"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
          <circle cx="-40" cy="0" r="5" fill={lit} />
          <circle cx="40" cy="0" r="5" fill={lit} />
        </g>
      );
    case 'knot':
      return (
        <g fill="none" strokeWidth="5" strokeLinecap="round">
          <path d="M-30 -18 h60 v36 h-60z" stroke={lit} />
          <path d="M-18 -30 v60 M18 -30 v60" stroke={silver} />
          <path d="M-30 0 h60" stroke={gold} />
        </g>
      );
    case 'curtain':
      return (
        <g>
          <path d="M-40 -36 h80 v8 h-80z" fill="#c5455b" />
          <path
            d="M-40 -28 q14 30 2 64 h-2z M40 -28 q-14 30 -2 64 h2z"
            fill="#9b2f48"
          />
          <path
            d="M-36 -28 q6 34 -2 64 M36 -28 q-6 34 2 64"
            stroke="#7d2238"
            fill="none"
          />
        </g>
      );
    default:
      return null;
  }
}

function starPath(cx: number, cy: number, outer: number, inner: number) {
  return (
    Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? inner : outer;
      const a = rad(i * 36);
      return `${i ? 'L' : 'M'}${(cx + Math.sin(a) * r).toFixed(1)} ${(cy - Math.cos(a) * r).toFixed(1)}`;
    }).join(' ') + 'Z'
  );
}

/* ------------------------------------------------------------------ */
/* The Fan                                                             */
/* ------------------------------------------------------------------ */

const FAN = { cx: 166, cy: 206, r: 108 };
const fanAt = (signed: number, r = FAN.r): P => [
  FAN.cx + r * Math.sin(rad(signed)),
  FAN.cy - r * Math.cos(rad(signed)),
];
function arcPath(a: number, b: number, r: number) {
  const [x1, y1] = fanAt(a, r);
  const [x2, y2] = fanAt(b, r);
  const large = Math.abs(b - a) > 180 ? 1 : 0;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${large} ${b > a ? 1 : 0} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}
function wedgePath(a: number, b: number, r: number) {
  return `M${FAN.cx} ${FAN.cy} L${fanAt(a, r).join(' ')} ${arcPath(a, b, r).replace(/^M[^A]+/, '')} Z`;
}

function Catcher({
  id,
  place,
  glow,
}: {
  id: string;
  place: string;
  glow: boolean;
}) {
  const signed = signedPlace(place);
  const [x, y] = fanAt(signed, FAN.r);
  return (
    <g transform={`translate(${x} ${y}) rotate(${signed})`}>
      {glow && <circle r="22" fill={`url(#${id}-lit)`} />}
      <path
        d="M-13 5 Q-12 -14 0 -14 Q12 -14 13 5 Q6 1 0 5 Q-6 1 -13 5Z"
        fill={glow ? '#bff9e8' : '#f2c9a8'}
        stroke={glow ? '#0f6b57' : '#9a5a3a'}
        strokeWidth="1.6"
      />
      {[-7, 0, 7].map((dx) => (
        <line
          key={dx}
          x1={dx * 0.9}
          y1="3"
          x2={dx * 0.5}
          y2="-12"
          stroke={glow ? '#0f6b57' : '#9a5a3a'}
          strokeWidth="1"
        />
      ))}
    </g>
  );
}

function FanScene({
  id,
  level,
  data,
  setup,
  solved,
  tested,
  supported,
}: {
  id: string;
  level: Level;
  data: Fan;
  setup: Setup;
  solved: boolean;
  tested: boolean;
  supported: boolean;
}) {
  const name = short(level);
  const angle = Number(setup.angle);
  const catcher = String(setup.catcher);
  const source = signedPlace(sourcePlace(data));
  const sideSign = data.side === 'R' ? 1 : -1;
  const out = signedPlace(reflectedPlace(data));
  const gaugeOk = angle === data.at;
  // The angle is checked first: a wrong gauge is the observation, so the
  // reflected light is revealed only once the gauge agrees with the ray.
  const shown = solved || (tested && gaugeOk);
  const caught = shown && catcher === reflectedPlace(data);
  const contact: P = [FAN.cx, FAN.cy];
  const centre = data.at === 0;
  const inStart = fanAt(source, FAN.r - 11);
  const inFrom: P = centre ? [inStart[0] - 4, inStart[1]] : inStart;
  const inTo: P = centre ? [contact[0] - 4, contact[1]] : contact;
  const outEnd = fanAt(out, FAN.r - 13);
  const outFrom: P = centre ? [contact[0] + 4, contact[1]] : contact;
  const outTo: P = centre ? [outEnd[0] + 4, outEnd[1]] : outEnd;
  const gaugeEnd = sideSign * angle;
  return (
    <>
      <Tank id={id}>
        {/* The fan track with its fifteen-degree marks. */}
        <path
          d={arcPath(-90, 90, FAN.r)}
          fill="none"
          stroke="#2c5a73"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={arcPath(-90, 90, FAN.r)}
          fill="none"
          stroke="#4f8aa6"
          strokeWidth="1.2"
          strokeDasharray="2 4"
        />
        {FAN_PLACES.map((place) => {
          const s = signedPlace(place);
          const [x, y] = fanAt(s, FAN.r);
          const [lx, ly] = fanAt(s, FAN.r + 22);
          return (
            <g key={place}>
              <circle
                cx={x}
                cy={y}
                r="3.2"
                fill="#0a2235"
                stroke="#9fd6ea"
                strokeWidth="1.2"
              />
              <Text x={lx} y={ly + 4} size={11} fill="#bfe6f3">
                {String(Math.abs(s))}
              </Text>
            </g>
          );
        })}
        <Text x={36} y={198} size={11} fill={muted}>
          Left
        </Text>
        <Text x={296} y={198} size={11} fill={muted}>
          Right
        </Text>
        {/* The mirror on the floor, with its hatched back. */}
        <rect
          x="40"
          y={FAN.cy + 3}
          width="252"
          height="8"
          fill={`url(#${id}-hatch)`}
        />
        <rect
          x="40"
          y={FAN.cy - 2}
          width="252"
          height="6"
          rx="1.5"
          fill={`url(#${id}-silver)`}
        />
        <Text
          x={data.painted !== undefined && sideSign > 0 ? 62 : 270}
          y={FAN.cy + 30}
          size={11}
          fill={muted}
        >
          mirror
        </Text>
        {/* The normal. */}
        <line
          x1={FAN.cx}
          y1={FAN.cy}
          x2={FAN.cx}
          y2={FAN.cy - FAN.r + 2}
          stroke="#7fe6ff"
          strokeWidth="1.8"
          strokeDasharray="6 4"
        />
        {centre ? (
          <Text
            x={FAN.cx + 16}
            y={FAN.cy - FAN.r + 27}
            size={11}
            fill="#7fe6ff"
            anchor="start"
          >
            normal
          </Text>
        ) : (
          <Tab
            x={FAN.cx}
            y={FAN.cy - FAN.r + 22}
            text="normal"
            fill="#0b3346"
            color="#7fe6ff"
            size={11}
          />
        )}
        {/* Painted arc measured from the floor (L3 and R1). */}
        {data.painted !== undefined && (
          <g>
            <path
              d={arcPath(
                Math.min(source, 90 * sideSign),
                Math.max(source, 90 * sideSign),
                50,
              )}
              fill="none"
              stroke={coral}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <Tab
              x={FAN.cx + sideSign * 100}
              y={FAN.cy + 26}
              text={`${data.painted}° to floor`}
              fill="#b8434f"
              size={11}
            />
          </g>
        )}
        {/* Tutorial: the true incidence arc. */}
        {data.arc && (
          <g>
            <path
              d={arcPath(Math.min(0, source), Math.max(0, source), 64)}
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.75"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <Text
              x={fanAt(source / 2, 76)[0]}
              y={fanAt(source / 2, 76)[1] + 4}
              size={11}
              fill="#ffffff"
            >
              {`${data.at}°`}
            </Text>
          </g>
        )}
        {/* Support views. */}
        {supported && name === 'l1' && (
          <g>
            <path
              d={arcPath(0, -source, 64)}
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.6"
              strokeWidth="5"
            />
            <Text
              x={fanAt(-source / 2, 76)[0]}
              y={fanAt(-source / 2, 76)[1] + 4}
              size={11}
              fill="#ffffff"
            >
              {`${data.at}°`}
            </Text>
          </g>
        )}
        {supported && (name === 'l3' || name === 'r1') && (
          <g>
            <path
              d={`M${FAN.cx + sideSign * 10} ${FAN.cy} v-10 h${-sideSign * 10}`}
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.4"
            />
            <path
              d={arcPath(Math.min(0, source), Math.max(0, source), 38)}
              fill="none"
              stroke="#7fe6ff"
              strokeWidth="5"
            />
            {name === 'r1' &&
              [15, 30, 45, 60, 75].map((a) => (
                <line
                  key={a}
                  x1={FAN.cx}
                  y1={FAN.cy}
                  x2={fanAt(sideSign * a, 86)[0]}
                  y2={fanAt(sideSign * a, 86)[1]}
                  stroke="#ffffff"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
              ))}
            <Tab
              x={fanAt(sideSign * (data.at / 2), 66)[0]}
              y={fanAt(sideSign * (data.at / 2), 66)[1]}
              text={`${data.at}° to normal`}
              fill="#0f5a73"
              size={11}
            />
          </g>
        )}
        {/* The angle gauge the learner sets, at the point of incidence. */}
        {angle > 0 ? (
          <path
            d={wedgePath(Math.min(0, gaugeEnd), Math.max(0, gaugeEnd), 42)}
            fill="#5ef2d6"
            fillOpacity="0.28"
            stroke={tested && !gaugeOk ? miss : '#5ef2d6'}
            strokeWidth="1.8"
          />
        ) : (
          <circle cx={FAN.cx} cy={FAN.cy - 10} r="4" fill="#5ef2d6" />
        )}
        <Tab
          x={FAN.cx}
          y={FAN.cy + 26}
          text={`gauge ${angle}°`}
          fill={tested && !gaugeOk ? '#a8401c' : '#0f6b57'}
          size={11}
        />
        {/* Incoming light from the pearl. */}
        {supported && name === 'l6' ? (
          <g>
            <Ray
              from={[FAN.cx - 9, inFrom[1]]}
              to={[FAN.cx - 9, FAN.cy - 4]}
              heads={[0.55]}
            />
            <Ray
              from={[FAN.cx + 9, FAN.cy - 4]}
              to={[FAN.cx + 9, inFrom[1] + 6]}
              heads={[0.55]}
              dim={!shown}
            />
            <Tab
              x={FAN.cx - 24}
              y={FAN.cy - 62}
              text="1"
              fill="#7a4b00"
              size={11}
            />
            <Tab
              x={FAN.cx + 24}
              y={FAN.cy - 62}
              text="2"
              fill="#7a4b00"
              size={11}
            />
          </g>
        ) : (
          <Ray from={inFrom} to={inTo} heads={[0.4, 0.72]} />
        )}
        {/* The reflected light, only once it has been sent. */}
        {shown && !(supported && name === 'l6') && (
          <Ray from={outFrom} to={outTo} heads={[0.35, 0.7]} />
        )}
        {shown && !caught && (
          <g
            transform={`translate(${fanAt(out, FAN.r)[0]} ${fanAt(out, FAN.r)[1]})`}
          >
            <circle r="9" fill="none" stroke={gold} strokeWidth="2" />
            <path
              d="M-12 0 h-5 M12 0 h5 M0 -12 v-5 M0 12 v5"
              stroke={gold}
              strokeWidth="2"
            />
          </g>
        )}
        <circle cx={FAN.cx} cy={FAN.cy} r="4" fill={goldHot} />
        <Catcher id={id} place={catcher} glow={caught && solved} />
        {/* The pearl. */}
        <g
          transform={`translate(${fanAt(source, FAN.r)[0]} ${fanAt(source, FAN.r)[1]})`}
        >
          <circle r="17" fill={`url(#${id}-halo)`} />
          <circle
            r="8"
            fill={`url(#${id}-pearl)`}
            stroke="#b57a98"
            strokeWidth="0.8"
          />
          <circle cx="-2.5" cy="-2.5" r="2" fill="#ffffff" />
        </g>
      </Tank>
    </>
  );
}

function fanPlaybill(
  data: Fan,
  setup: Setup,
  solved: boolean,
  tested: boolean,
) {
  const angle = Number(setup.angle);
  const rows: [string, string][] = [
    ['Pearl', placeLabel(sourcePlace(data))],
    ...(data.painted === undefined
      ? []
      : ([['Painted', `${data.painted}° to floor`]] as [string, string][])),
    ['Gauge', `${angle}°`],
    ['Catcher', placeLabel(String(setup.catcher))],
  ];
  if (solved || (tested && angle === data.at))
    rows.push(['Light left', placeLabel(reflectedPlace(data))]);
  let note: string | undefined;
  let tone: 'plain' | 'good' | 'miss' = 'plain';
  if (solved) {
    note = 'Angles match!';
    tone = 'good';
  } else if (tested) {
    tone = 'miss';
    note = angle !== data.at ? 'Gauge misses ray' : 'Missed the catcher';
  }
  return { rows, note, tone };
}

/* ------------------------------------------------------------------ */
/* The Apparition                                                      */
/* ------------------------------------------------------------------ */

const GRID = { x0: 62, y0: 212, c: 17 };
const gx = (x: number) => GRID.x0 + GRID.c * x;
const gy = (y: number) => GRID.y0 - GRID.c * y;
const gp = ([x, y]: readonly [number, number]): P => [gx(x), gy(y)];
const BOX = { minX: -0.7, maxX: 10.7, minY: -1, maxY: 10.4 };

/** Where a ray from a grid point leaves the extended grid box. */
function toBox(
  from: readonly [number, number],
  dir: readonly [number, number],
): [number, number] {
  let t = Infinity;
  if (dir[0] > 0) t = Math.min(t, (BOX.maxX - from[0]) / dir[0]);
  if (dir[0] < 0) t = Math.min(t, (BOX.minX - from[0]) / dir[0]);
  if (dir[1] > 0) t = Math.min(t, (BOX.maxY - from[1]) / dir[1]);
  if (dir[1] < 0) t = Math.min(t, (BOX.minY - from[1]) / dir[1]);
  t = Math.max(0, t);
  return [from[0] + dir[0] * t, from[1] + dir[1] * t];
}

/** The two rays the scene draws for a real object: hits, outgoing directions and the image. */
function raysFor(data: Apparition, object: readonly [number, number]) {
  const foot: [number, number] =
    data.axis === 'x' ? [data.mirror, object[1]] : [object[0], data.mirror];
  return [-1, 1].map((d) => {
    const hit: [number, number] =
      data.axis === 'x' ? [foot[0], foot[1] + d] : [foot[0] + d, foot[1]];
    const inc = [hit[0] - object[0], hit[1] - object[1]];
    const out: [number, number] =
      data.axis === 'x' ? [-inc[0], inc[1]] : [inc[0], -inc[1]];
    return { hit, out, end: toBox(hit, out) };
  });
}

function Prop({
  id,
  kind,
  at,
  dim = false,
  ghosted = false,
}: {
  id: string;
  kind: string;
  at: P;
  dim?: boolean;
  ghosted?: boolean;
}) {
  const [x, y] = at;
  const style = ghosted
    ? { opacity: 0.55, strokeDasharray: '3 2' }
    : { opacity: dim ? 0.55 : 1 };
  if (kind === 'minnow')
    return (
      <g transform={`translate(${x} ${y})`} {...style}>
        <path
          d="M4 0 q-14 -12 -30 -2 l-8 -7 v18 l8 -7 q16 10 30 -2z"
          fill={ghosted ? 'none' : '#5cc8e8'}
          stroke="#bff0ff"
          strokeWidth="1.2"
        />
        <circle r="7" fill={`url(#${id}-halo)`} />
        <circle r="3.6" fill="#fff7d6" stroke="#0b2238" strokeWidth="1" />
      </g>
    );
  if (kind === 'starfish')
    return (
      <g transform={`translate(${x} ${y})`} {...style}>
        <path
          d={starPath(0, 0, 11, 4.6)}
          fill={ghosted ? 'none' : '#ff9a4d'}
          stroke="#ffd2a8"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle r="3.4" fill={`url(#${id}-pearl)`} />
      </g>
    );
  if (kind === 'seafan')
    return (
      <g transform={`translate(${x} ${y})`} {...style}>
        <path
          d="M0 0 q-14 -4 -12 -20 q12 -4 24 0 q2 16 -12 20z"
          fill={ghosted ? 'none' : '#c46be0'}
          stroke="#f0c2ff"
          strokeWidth="1"
        />
        <path
          d="M0 -2 L-6 -16 M0 -2 L0 -19 M0 -2 L6 -16"
          stroke="#f0c2ff"
          strokeWidth="0.9"
        />
        <circle r="3.4" fill={`url(#${id}-pearl)`} />
      </g>
    );
  if (kind === 'lantern')
    return (
      <g transform={`translate(${x} ${y}) scale(1.35)`} {...style}>
        <path
          d="M-6 -9 h12 l3 4 v10 l-3 4 h-12 l-3 -4 v-10z"
          fill={ghosted ? 'none' : '#ffd98a'}
          stroke="#ffe7b0"
          strokeWidth="1.3"
        />
        <line
          x1="0"
          y1="-9"
          x2="0"
          y2="-14"
          stroke="#ffe7b0"
          strokeWidth="1.2"
        />
      </g>
    );
  // The real bead.
  return (
    <g transform={`translate(${x} ${y})`} opacity={dim ? 0.55 : 1}>
      {!dim && <circle r="13" fill={`url(#${id}-halo)`} />}
      <circle
        r="5.5"
        fill={`url(#${id}-pearl)`}
        stroke="#b57a98"
        strokeWidth="0.8"
      />
    </g>
  );
}

function Pin({
  at,
  label,
  bad,
  right,
  below,
}: {
  at: P;
  label: string;
  bad: boolean;
  right: boolean;
  below: boolean;
}) {
  const [x, y] = at;
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="9"
        fill="#9fe8ff"
        fillOpacity="0.12"
        stroke={bad ? miss : ghost}
        strokeWidth="2"
        strokeDasharray="3 2.5"
      />
      <path
        d={`M${x - 13} ${y} h7 M${x + 6} ${y} h7 M${x} ${y - 13} v7 M${x} ${y + 6} v7`}
        stroke={bad ? miss : ghost}
        strokeWidth="1.6"
      />
      <Tab
        x={right ? x + 32 : x - 32}
        y={below ? y + 16 : y - 16}
        text={label}
        fill={bad ? '#a8401c' : '#0f5a73'}
        size={11}
      />
    </g>
  );
}

function ApparitionScene({
  id,
  level,
  data,
  setup,
  solved,
  tested,
  supported,
}: {
  id: string;
  level: Level;
  data: Apparition;
  setup: Setup;
  solved: boolean;
  tested: boolean;
  supported: boolean;
}) {
  const name = short(level);
  const pin: [number, number] = [Number(setup.x), Number(setup.y)];
  const object = realObject(data, setup);
  const restore = data.kind === 'restore';
  // Labels go below the top rows, and below row 3, where “script mark” begins.
  const labelDrop = (row: number) => (row > 8 || row === 3 ? 21 : -20);
  const shines = inFront(data, object);
  const image = partner(data, object);
  const rays = shines ? raysFor(data, object) : [];
  const shown = solved || tested;
  const vertical = data.axis === 'x';
  const m = data.mirror;
  // The mirror line and its hatched back strip.
  const mirrorLine = vertical
    ? { x1: gx(m), y1: gy(11), x2: gx(m), y2: gy(-1) }
    : { x1: gx(-1), y1: gy(m), x2: gx(11), y2: gy(m) };
  const backOffset = data.front < 0 ? 1 : -1;
  const hatch = vertical
    ? {
        x: gx(m) + (backOffset > 0 ? 2 : -8),
        y: gy(11),
        width: 6,
        height: gy(-1) - gy(11),
      }
    : {
        x: gx(-1),
        y: gy(m) + (backOffset > 0 ? -8 : 2),
        width: gx(11) - gx(-1),
        height: 6,
      };
  // The region behind the mirror, tinted as virtual space.
  const behind = vertical
    ? backOffset > 0
      ? {
          x: gx(m),
          y: gy(10.5),
          width: gx(10.5) - gx(m),
          height: gy(-0.5) - gy(10.5),
        }
      : {
          x: gx(-0.5),
          y: gy(10.5),
          width: gx(m) - gx(-0.5),
          height: gy(-0.5) - gy(10.5),
        }
    : backOffset > 0
      ? {
          x: gx(-0.5),
          y: gy(10.5),
          width: gx(10.5) - gx(-0.5),
          height: gy(m) - gy(10.5),
        }
      : {
          x: gx(-0.5),
          y: gy(m),
          width: gx(10.5) - gx(-0.5),
          height: gy(-0.5) - gy(m),
        };
  const prize = data.prize;
  const objectKind = restore ? 'bead' : prize;
  const imageOnGrid =
    image[0] >= 0 && image[0] <= 10 && image[1] >= 0 && image[1] <= 10;
  const coord = (p: readonly [number, number]) => `(${p[0]}, ${p[1]})`;
  return (
    <Tank id={id}>
      {/* The grid board. */}
      <rect
        x={gx(-0.5)}
        y={gy(10.5)}
        width={GRID.c * 11}
        height={GRID.c * 11}
        rx="4"
        fill="#071c2c"
        stroke="#24546d"
      />
      <rect {...behind} fill={`url(#${id}-behind)`} />
      <rect {...behind} fill="#1b3f5a" opacity="0.25" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <line
            x1={gx(i)}
            y1={gy(10)}
            x2={gx(i)}
            y2={gy(0)}
            stroke={i % 5 ? '#1a3e55' : '#2b6280'}
            strokeWidth={i % 5 ? 0.8 : 1.2}
          />
          <line
            x1={gx(0)}
            y1={gy(i)}
            x2={gx(10)}
            y2={gy(i)}
            stroke={i % 5 ? '#1a3e55' : '#2b6280'}
            strokeWidth={i % 5 ? 0.8 : 1.2}
          />
          <Text x={gx(i)} y={gy(0) + 31} size={11} fill="#b5d9e6">
            {String(i)}
          </Text>
          <Text
            x={gx(-1) - 7}
            y={gy(i) + 4}
            size={11}
            fill="#b5d9e6"
            anchor="end"
          >
            {String(i)}
          </Text>
        </g>
      ))}
      <Text
        x={gx(10) + 18}
        y={gy(0) + 31}
        size={11}
        fill={muted}
        anchor="start"
        italic
      >
        x
      </Text>
      <Text
        x={gx(-1) - 4}
        y={gy(10) - 12}
        size={11}
        fill={muted}
        anchor="end"
        italic
      >
        y
      </Text>
      {/* Region labels. */}
      {vertical ? (
        <>
          <Text
            x={(gx(-0.5) + gx(m)) / 2}
            y={gy(11) + 3}
            size={11}
            fill={muted}
          >
            {backOffset > 0 ? 'in front' : 'behind'}
          </Text>
          <Text
            x={(gx(10.5) + gx(m)) / 2}
            y={gy(11) + 3}
            size={11}
            fill={muted}
          >
            {backOffset > 0 ? 'behind' : 'in front'}
          </Text>
        </>
      ) : (
        <>
          <Text
            x={gx(11) + 6}
            y={(gy(10.5) + gy(m)) / 2}
            size={11}
            fill={muted}
            anchor="start"
          >
            {backOffset > 0 ? 'behind' : 'audience'}
          </Text>
          <Text
            x={gx(11) + 6}
            y={(gy(10.5) + gy(m)) / 2 + 13}
            size={11}
            fill={muted}
            anchor="start"
          >
            {backOffset > 0 ? 'mirror' : 'side'}
          </Text>
          <Text
            x={gx(11) + 6}
            y={(gy(-0.5) + gy(m)) / 2}
            size={11}
            fill={muted}
            anchor="start"
          >
            {backOffset > 0 ? 'audience' : 'behind'}
          </Text>
          <Text
            x={gx(11) + 6}
            y={(gy(-0.5) + gy(m)) / 2 + 13}
            size={11}
            fill={muted}
            anchor="start"
          >
            {backOffset > 0 ? 'side' : 'mirror'}
          </Text>
        </>
      )}
      {/* Support views. */}
      {supported && name === 'l2' && (
        <>
          <g stroke="#ffffff" strokeWidth="1.6" fill="none">
            <path d={`M${gx(2)} ${gy(8.4)} v-5 h${GRID.c * 2} v5`} />
            <path
              d={`M${gx(4)} ${gy(8.4)} v-5 h${GRID.c * 2} v5`}
              strokeDasharray="3 2"
            />
            <path
              d={`M${gx(2)} ${gy(8.4)} V${gy(6)} M${gx(6)} ${gy(8.4)} V${gy(6)}`}
              strokeWidth="1"
              strokeDasharray="1 3"
            />
          </g>
          <Tab x={gx(3)} y={gy(9.0)} text="2" fill="#43566a" size={11} />
          <Tab x={gx(5)} y={gy(9.0)} text="2" fill="#43566a" size={11} />
        </>
      )}
      {supported && (name === 'l4' || name === 'r2') && (
        <g>
          {(() => {
            const col = data.point[0];
            const side = pin[0] < col ? 1 : -1;
            const rx = side > 0 ? gx(col) + 10 : gx(col) - 20;
            const top = Math.max(data.point[1], 2 * m - data.point[1]);
            const bottom = Math.min(data.point[1], 2 * m - data.point[1]);
            return (
              <>
                <rect
                  x={rx}
                  y={gy(top)}
                  width="10"
                  height={gy(bottom) - gy(top)}
                  rx="2"
                  fill="#f3e3b5"
                  opacity="0.9"
                />
                {Array.from({ length: top - bottom + 1 }, (_, k) => (
                  <line
                    key={k}
                    x1={rx}
                    y1={gy(bottom + k)}
                    x2={rx + 6}
                    y2={gy(bottom + k)}
                    stroke="#6b5a44"
                    strokeWidth="1.2"
                  />
                ))}
                <Tab
                  x={rx + 5 + side * 22}
                  y={(gy(m) + gy(data.point[1])) / 2}
                  text={`${Math.abs(data.point[1] - m)}`}
                  fill="#6b5a44"
                  size={11}
                />
                <Tab
                  x={rx + 5 + side * 22}
                  y={(gy(m) + gy(2 * m - data.point[1])) / 2}
                  text={`${Math.abs(data.point[1] - m)}`}
                  fill="#6b5a44"
                  size={11}
                />
              </>
            );
          })()}
        </g>
      )}
      {supported && name === 'l7' && (
        <g>
          <rect
            x={gx(3)}
            y={gy(8.6)}
            width={GRID.c * 6}
            height="10"
            rx="3"
            fill="#f3e3b5"
            opacity="0.92"
          />
          {Array.from({ length: 7 }, (_, k) => (
            <line
              key={k}
              x1={gx(3 + k)}
              y1={gy(8.6)}
              x2={gx(3 + k)}
              y2={gy(8.6) + 10}
              stroke="#6b5a44"
              strokeWidth={k === 3 ? 2.4 : 1}
            />
          ))}
          <path
            d={`M${gx(3)} ${gy(8.6) + 10} V${gy(4)} M${gx(9)} ${gy(8.6) + 10} V${gy(4)}`}
            stroke="#ffffff"
            strokeWidth="1"
            strokeDasharray="1 3"
          />
          <Tab x={gx(4.5)} y={gy(9.5)} text="3" fill="#6b5a44" size={11} />
          <Tab x={gx(7.5)} y={gy(9.5)} text="3" fill="#6b5a44" size={11} />
        </g>
      )}
      {/* Travelling light from the real object, always on the audience side. */}
      {rays.map((ray, i) => (
        <g key={i}>
          <Ray from={gp(object)} to={gp(ray.hit)} heads={[0.55]} width={2.4} />
          <Ray from={gp(ray.hit)} to={gp(ray.end)} heads={[0.5]} width={2.4} />
        </g>
      ))}
      {/* Backward extensions behind the mirror. */}
      {rays.map((ray, i) => {
        const back: [number, number] = [-ray.out[0], -ray.out[1]];
        const full = solved || (restore && tested);
        const guided = !shown && data.first && i === 0;
        if (!full && !guided && !tested) return null;
        const to = full
          ? image
          : guided
            ? toBox(ray.hit, back)
            : [
                ray.hit[0] + (back[0] / Math.hypot(...back)) * 1.3,
                ray.hit[1] + (back[1] / Math.hypot(...back)) * 1.3,
              ];
        const clipped = full && !imageOnGrid ? toBox(ray.hit, back) : to;
        return (
          <Dotted
            key={i}
            from={gp(ray.hit)}
            to={gp(clipped as [number, number])}
          />
        );
      })}
      {/* The mirror. */}
      <rect
        {...hatch}
        fill={`url(#${id}-hatch)`}
        stroke={restore && !shines ? miss : 'none'}
        strokeWidth="1.6"
      />
      <line
        {...mirrorLine}
        stroke={silver}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <line
        {...mirrorLine}
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <Tab
        x={vertical ? gx(m) + (backOffset > 0 ? 26 : -26) : gx(11) + 6}
        y={vertical ? gy(-0.45) : gy(m) - 12}
        text={vertical ? `x = ${m}` : `y = ${m}`}
        fill="#43566a"
        size={11}
      />
      {/* The scripted image mark (L7). */}
      {restore && (
        <g>
          <Prop id={id} kind="lantern" at={gp(data.point)} ghosted />
        </g>
      )}
      {/* Where the real light seems to come from, once tested. */}
      {restore &&
        shown &&
        shines &&
        (imageOnGrid ? (
          <g>
            <circle
              cx={gx(image[0])}
              cy={gy(image[1])}
              r="10"
              fill="none"
              stroke={solved ? lit : ghost}
              strokeWidth="2"
              strokeDasharray="2 3"
            />
            {!solved && (
              <Tab
                // Clear of the bead’s own label when both are near the mirror.
                x={gx(image[0]) + 16}
                y={gy(image[1]) + labelDrop(image[1])}
                text={`picture ${coord(image)}`}
                fill="#0f5a73"
                size={11}
              />
            )}
          </g>
        ) : (
          <g>
            <path
              d={`M${gx(10.6)} ${gy(image[1]) - 8} l12 8 l-12 8z`}
              fill={ghost}
            />
            <Tab
              x={gx(9)}
              y={gy(image[1]) + labelDrop(image[1])}
              text={`picture ${coord(image)} →`}
              fill="#0f5a73"
              size={11}
            />
          </g>
        ))}
      {/* The object or bead, and the pin. */}
      {restore ? (
        <g>
          <Tab
            x={gp(data.point)[0] + 52}
            y={gp(data.point)[1]}
            text="script mark"
            fill="#7a4b00"
            size={11}
          />
          <Prop id={id} kind="bead" at={gp(object)} dim={!shines} />
          <Tab
            x={
              gp(object)[0] + (object[0] < m ? (object[0] < 3 ? 36 : -38) : 38)
            }
            y={
              gp(object)[1] +
              (shines ? (object[1] > 1 ? 20 : -20) : labelDrop(object[1]))
            }
            text={`bead ${coord(object)}`}
            fill={shines ? '#7a4b00' : '#a8401c'}
            size={11}
          />
          {!shines && (
            <Tab
              x={(gx(-0.5) + gx(m)) / 2}
              y={gy(5)}
              text="no light here"
              fill="#a8401c"
              size={11}
            />
          )}
        </g>
      ) : (
        <g>
          <Prop id={id} kind={objectKind} at={gp(data.point)} />
          {(!solved || pin[0] !== image[0] || pin[1] !== image[1]) && (
            <Pin
              at={gp(pin)}
              label={coord(pin)}
              bad={tested}
              right={
                vertical
                  ? pin[0] < 2 || (pin[0] >= m && pin[0] < 9)
                  : pin[0] < 8
              }
              below={vertical ? pin[1] > 1 : pin[1] < m}
            />
          )}
          {solved && (
            <g>
              <circle
                cx={gx(image[0])}
                cy={gy(image[1])}
                r="16"
                fill={`url(#${id}-lit)`}
              />
              <Prop id={id} kind={objectKind} at={gp(image)} ghosted />
              <Tab
                x={gx(image[0]) + (image[0] < 7 ? 52 : -52)}
                y={gy(image[1]) + (image[1] < 9 ? 4 : 14)}
                text={`image ${coord(image)}`}
                fill="#0f6b57"
                size={11}
              />
            </g>
          )}
        </g>
      )}
    </Tank>
  );
}

function apparitionPlaybill(
  data: Apparition,
  setup: Setup,
  solved: boolean,
  tested: boolean,
) {
  const pin: [number, number] = [Number(setup.x), Number(setup.y)];
  const coord = (p: readonly [number, number]) => `(${p[0]}, ${p[1]})`;
  const mirror =
    data.axis === 'x' ? `x = ${data.mirror}` : `y = ${data.mirror}`;
  const names: Record<string, string> = {
    minnow: 'Eye',
    starfish: 'Starfish',
    seafan: 'Sea fan',
    lantern: 'Mark',
  };
  const rows: [string, string][] = [['Mirror', mirror]];
  if (data.kind === 'restore') {
    rows.push(['Mark', coord(data.point)], ['Bead', coord(pin)]);
    const object = realObject(data, setup);
    if ((solved || tested) && inFront(data, object))
      rows.push(['Picture', coord(partner(data, object))]);
  } else
    rows.push(
      [names[data.prize], coord(data.point)],
      ['Image pin', coord(pin)],
    );
  let note: string | undefined;
  let tone: 'plain' | 'good' | 'miss' = 'plain';
  if (solved) {
    note = 'Lines meet!';
    tone = 'good';
  } else if (tested) {
    tone = 'miss';
    note =
      data.kind === 'restore' && !inFront(data, pin)
        ? 'Bead behind glass'
        : data.kind === 'restore'
          ? 'Picture off mark'
          : 'Rays miss the pin';
  }
  return { rows, note, tone };
}

/* ------------------------------------------------------------------ */
/* The Weave                                                           */
/* ------------------------------------------------------------------ */

const COL = [126, 206];
const ROW = [100, 172];
const STAGE = { x1: 84, y1: 64, x2: 248, y2: 208 };
const CELLS: Readonly<Record<SocketName, P>> = {
  A: [COL[0], ROW[0]],
  B: [COL[1], ROW[0]],
  C: [COL[0], ROW[1]],
  D: [COL[1], ROW[1]],
};
/** Where a port sits on the stage edge, and the outward direction. */
function portAt(port: Port): { at: P; out: P } {
  const [x, y] = CELLS[port[1] as SocketName];
  switch (port[0]) {
    case 'W':
      return { at: [STAGE.x1, y], out: [-1, 0] };
    case 'E':
      return { at: [STAGE.x2, y], out: [1, 0] };
    case 'N':
      return { at: [x, STAGE.y1], out: [0, -1] };
    default:
      return { at: [x, STAGE.y2], out: [0, 1] };
  }
}
const along = (p: P, d: P, k: number): P => [p[0] + d[0] * k, p[1] + d[1] * k];
const OUTWARD: Readonly<Record<SocketName, P>> = {
  A: [-1, -1],
  B: [1, -1],
  C: [-1, 1],
  D: [1, 1],
};

function Socket({
  id,
  name,
  fitting,
  spare,
  glow,
}: {
  id: string;
  name: SocketName;
  fitting: string;
  spare: boolean;
  glow: boolean;
}) {
  const [x, y] = CELLS[name];
  const word = fitting === 'R' ? 'Rise' : fitting === 'F' ? 'Fall' : 'Open';
  const [ox, oy] = OUTWARD[name];
  return (
    <g>
      <ellipse
        cx={x + 2}
        cy={y + 5}
        rx="25"
        ry="23"
        fill="#010810"
        opacity="0.45"
      />
      <circle
        cx={x}
        cy={y}
        r="23"
        fill={`url(#${id}-rock)`}
        stroke={spare ? miss : '#5a1f33'}
        strokeWidth={spare ? 2.5 : 1.2}
        strokeDasharray={spare ? '4 3' : undefined}
      />
      <circle
        cx={x}
        cy={y}
        r="16.5"
        fill="#06121d"
        stroke="#ff9f8a"
        strokeOpacity="0.4"
      />
      {glow && <circle cx={x} cy={y} r="16" fill={`url(#${id}-halo)`} />}
      {fitting === 'O' ? (
        <circle
          cx={x}
          cy={y}
          r="9"
          fill="none"
          stroke="#7f9fb4"
          strokeWidth="1.4"
          strokeDasharray="2 3"
        />
      ) : (
        <g
          transform={`translate(${x} ${y}) rotate(${fitting === 'R' ? -45 : 45})`}
        >
          <rect x="-17" y="-3.5" width="34" height="7" rx="2" fill="#2e4256" />
          <rect
            x="-17"
            y="-2.2"
            width="34"
            height="4.4"
            rx="1.5"
            fill={`url(#${id}-silver)`}
          />
          <circle cx="-17" cy="0" r="2.6" fill="#d9a441" />
          <circle cx="17" cy="0" r="2.6" fill="#d9a441" />
        </g>
      )}
      <Tab
        x={x + ox * 40}
        y={y + oy * 30}
        text={`${name} · ${word}`}
        fill={spare ? '#a8401c' : fitting === 'O' ? '#43566a' : '#0f5a73'}
        size={11}
      />
    </g>
  );
}

function PortMark({
  port,
  role,
  beside,
}: {
  port: Port;
  role: 'entry' | 'goal' | 'exit' | 'plain';
  beside: boolean;
}) {
  const { at, out } = portAt(port);
  const label = portName(port);
  const tip = along(at, out, 1);
  const color =
    role === 'entry'
      ? '#5ef2d6'
      : role === 'goal'
        ? gold
        : role === 'exit'
          ? miss
          : '#6f8ea6';
  const horizontal = out[0] !== 0;
  const labelAt: P = horizontal
    ? [at[0] + out[0] * 34, at[1] - 12]
    : beside
      ? [at[0] + 44, out[1] < 0 ? STAGE.y1 - 10 : STAGE.y2 + 18]
      : [at[0], out[1] < 0 ? STAGE.y1 - 26 : STAGE.y2 + 32];
  return (
    <g>
      <rect
        x={tip[0] - (horizontal ? 3 : 9)}
        y={tip[1] - (horizontal ? 9 : 3)}
        width={horizontal ? 6 : 18}
        height={horizontal ? 18 : 6}
        rx="2.5"
        fill={color}
        opacity={role === 'plain' ? 0.6 : 1}
      />
      <Text
        x={labelAt[0]}
        y={labelAt[1]}
        size={11}
        fill={role === 'plain' ? '#9cc7d8' : color}
        anchor="middle"
      >
        {label}
      </Text>
    </g>
  );
}

function GoalProp({
  id,
  data,
  port,
  solved,
  setup,
}: {
  id: string;
  data: Weave;
  port: Port;
  solved: boolean;
  setup: Setup;
}) {
  const { at, out } = portAt(port);
  const [x, y] = along(at, out, 14);
  if (data.prize === 'shell')
    return (
      <g transform={`translate(${x + 2} ${y}) rotate(90)`}>
        {solved && <circle r="16" fill={`url(#${id}-lit)`} />}
        <path
          d="M0 9 L-11 -2 A12 12 0 0 1 11 -2 Z"
          fill="#ffd0b0"
          stroke="#b8704c"
          strokeWidth="1.2"
        />
      </g>
    );
  if (data.prize === 'coin')
    return (
      <g transform={`translate(${x} ${y + 2})`}>
        {solved && <circle r="16" fill={`url(#${id}-lit)`} />}
        <ellipse
          rx="10"
          ry={solved ? 4 : 8}
          fill="#efe2c6"
          stroke="#a88d5f"
          strokeWidth="1.2"
        />
      </g>
    );
  if (data.prize === 'home')
    return (
      <g transform={`translate(${x - 2} ${y})`}>
        <path
          d="M-8 9 v-11 a8 8 0 0 1 16 0 v11z"
          fill="#2c5a73"
          stroke={solved ? lit : '#9fd6ea'}
          strokeWidth="1.5"
        />
        <circle cx="3" cy="2" r="1.5" fill={gold} />
      </g>
    );
  // The roof opening for the finale.
  const turns = trace(data.entry, setup).turns;
  return (
    <g transform={`translate(${x} ${y + 2})`}>
      <ellipse
        rx="14"
        ry="6"
        fill="#020a12"
        stroke={solved ? lit : '#9fd6ea'}
        strokeWidth="1.5"
      />
      {solved && <circle r="18" fill={`url(#${id}-lit)`} />}
      {solved && turns === 1 && (
        <path
          d="M-12 -4 q0 -14 12 -14 q12 0 12 14z"
          fill="#ff9ad5"
          fillOpacity="0.9"
          stroke="#c24c93"
        />
      )}
    </g>
  );
}

function WeaveScene({
  id,
  level,
  data,
  setup,
  solved,
  tested,
  supported,
}: {
  id: string;
  level: Level;
  data: Weave;
  setup: Setup;
  solved: boolean;
  tested: boolean;
  supported: boolean;
}) {
  const name = short(level);
  const shown = solved || tested;
  const result = trace(data.entry, setup);
  const spare = shown ? spareMirror(setup, result) : null;
  const entry = portAt(data.entry);
  // The path points: from outside the entry port, through each socket, out of the exit.
  const points: P[] = [along(entry.at, entry.out, 20)];
  for (const step of result.steps) points.push(CELLS[step.socket]);
  if (result.exit) {
    const exit = portAt(result.exit);
    points.push(along(exit.at, exit.out, 8));
  }
  const pathColor = solved ? lit : gold;
  const turnsAt: { socket: SocketName; n: number }[] = [];
  let n = 0;
  for (const step of result.steps)
    if (step.fitting !== 'O') {
      n += 1;
      turnsAt.push({ socket: step.socket, n });
    }
  return (
    <Tank id={id}>
      {/* The stage floor. */}
      <rect
        x={STAGE.x1}
        y={STAGE.y1}
        width={STAGE.x2 - STAGE.x1}
        height={STAGE.y2 - STAGE.y1}
        rx="10"
        fill="#0b2a40"
        stroke="#3a7a96"
        strokeWidth="1.5"
      />
      <rect
        x={STAGE.x1 + 6}
        y={STAGE.y1 + 6}
        width={STAGE.x2 - STAGE.x1 - 12}
        height={STAGE.y2 - STAGE.y1 - 12}
        rx="7"
        fill="none"
        stroke="#2b6280"
        strokeDasharray="2 4"
      />
      {COL.map((x) => (
        <line
          key={`c${x}`}
          x1={x}
          y1={STAGE.y1}
          x2={x}
          y2={STAGE.y2}
          stroke="#1d4a63"
          strokeWidth="1"
        />
      ))}
      {ROW.map((y) => (
        <line
          key={`r${y}`}
          x1={STAGE.x1}
          y1={y}
          x2={STAGE.x2}
          y2={y}
          stroke="#1d4a63"
          strokeWidth="1"
        />
      ))}
      {/* Compass. */}
      <g transform="translate(290 44)">
        <circle r="11" fill="#071c2c" stroke="#4f8aa6" />
        <path d="M0 -8 l4 8 h-8z" fill={gold} />
        <Text x={0} y={-14} size={11} fill="#cfe9f5">
          N
        </Text>
      </g>
      {PORTS.map((port) => (
        <PortMark
          key={port}
          port={port}
          beside={port === data.goal || port === data.entry}
          role={
            port === data.entry
              ? 'entry'
              : port === data.goal
                ? 'goal'
                : shown && port === result.exit
                  ? 'exit'
                  : 'plain'
          }
        />
      ))}
      <GoalProp
        id={id}
        data={data}
        port={data.goal}
        solved={solved}
        setup={setup}
      />
      {/* The emitter at the entry port. */}
      <g transform={`translate(${along(entry.at, entry.out, 20).join(' ')})`}>
        <circle r="11" fill={`url(#${id}-halo)`} />
        <circle r="6" fill={`url(#${id}-pearl)`} stroke="#b57a98" />
      </g>
      {/* Support views. */}
      {supported && name === 'l5' && (
        <g opacity="0.85">
          {(
            [
              ['Open', [1, 0]],
              ['Rise', [0, -1]],
              ['Fall', [0, 1]],
            ] as const
          ).map(([word, d]) => {
            const from = along(CELLS.B, d, 24);
            const to = along(CELLS.B, d, 46);
            return (
              <g key={word}>
                <line
                  x1={from[0]}
                  y1={from[1]}
                  x2={to[0]}
                  y2={to[1]}
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <Chevron
                  at={to}
                  angle={(Math.atan2(d[1], d[0]) * 180) / Math.PI}
                  color="#ffffff"
                />
                <Tab
                  x={d[0] ? CELLS.B[0] + 36 : CELLS.B[0] - 26}
                  y={d[0] ? CELLS.B[1] + 15 : CELLS.B[1] + d[1] * 40}
                  text={word}
                  fill="#43566a"
                  size={11}
                />
              </g>
            );
          })}
        </g>
      )}
      {supported && name === 'l8' && (
        <g opacity="0.8">
          <line
            x1={CELLS.A[0] + 26}
            y1={CELLS.B[1] - 5}
            x2={CELLS.B[0] - 26}
            y2={CELLS.B[1] - 5}
            stroke="#ffffff"
            strokeWidth="3"
            strokeDasharray="5 4"
          />
          <Chevron
            at={[CELLS.B[0] - 26, CELLS.B[1] - 5]}
            angle={0}
            color="#ffffff"
          />
          <line
            x1={CELLS.B[0] + 5}
            y1={CELLS.D[1] - 26}
            x2={CELLS.B[0] + 5}
            y2={CELLS.B[1] + 26}
            stroke="#ffffff"
            strokeWidth="3"
            strokeDasharray="5 4"
          />
          <Chevron
            at={[CELLS.B[0] + 5, CELLS.B[1] + 26]}
            angle={-90}
            color="#ffffff"
          />
        </g>
      )}
      {supported && name === 'r3' && (
        <line
          x1={CELLS.D[0] + 6}
          y1={CELLS.D[1] + 24}
          x2={CELLS.D[0] + 6}
          y2={STAGE.y2}
          stroke="#ffffff"
          strokeWidth="3"
          strokeDasharray="5 4"
        />
      )}
      {supported && name === 'bonus' && (
        <line
          x1={STAGE.x2}
          y1={CELLS.A[1] - 6}
          x2={STAGE.x1}
          y2={CELLS.A[1] - 6}
          stroke="#ffffff"
          strokeOpacity="0.8"
          strokeWidth="3"
          strokeDasharray="5 4"
        />
      )}
      {/* The sockets. */}
      {SOCKETS.map((socket) => (
        <Socket
          key={socket}
          id={id}
          name={socket}
          fitting={fittingOf(setup, socket)}
          spare={spare === socket}
          glow={shown && result.used.has(socket)}
        />
      ))}
      {/* The traced pulse, once sent. */}
      {shown ? (
        points
          .slice(1)
          .map((to, i) => (
            <Ray
              key={i}
              from={points[i]}
              to={to}
              color={pathColor}
              heads={[0.5]}
              width={3.2}
            />
          ))
      ) : (
        <Ray
          from={points[0]}
          to={along(entry.at, entry.out, -10)}
          heads={[0.6]}
        />
      )}
      {shown &&
        turnsAt.map(({ socket, n: k }, i) => {
          const [ox, oy] = OUTWARD[socket];
          const repeat = turnsAt
            .slice(0, i)
            .filter((t) => t.socket === socket).length;
          const [x, y] = CELLS[socket];
          return (
            <g key={k}>
              <circle
                cx={x - ox * (19 + repeat * 12)}
                cy={y - oy * 19}
                r="7.5"
                fill={pathColor}
                stroke="#06303a"
              />
              <Text
                x={x - ox * (19 + repeat * 12)}
                y={y - oy * 19 + 4}
                size={11}
                fill="#06303a"
              >
                {String(k)}
              </Text>
            </g>
          );
        })}
      {shown && result.exit && result.exit !== data.goal && (
        <g
          transform={`translate(${along(portAt(result.exit).at, portAt(result.exit).out, 8).join(' ')})`}
        >
          <circle r="8" fill={miss} opacity="0.35" />
          <path d="M-4 -4 l8 8 M4 -4 l-8 8" stroke="#ffffff" strokeWidth="2" />
        </g>
      )}
    </Tank>
  );
}

function weavePlaybill(
  data: Weave,
  setup: Setup,
  solved: boolean,
  tested: boolean,
) {
  const result = trace(data.entry, setup);
  const rows: [string, string][] = [
    ['Enter', portName(data.entry)],
    ['Goal', portName(data.goal)],
    [
      'Predicted',
      `${Number(setup.turns)} ${Number(setup.turns) === 1 ? 'turn' : 'turns'}`,
    ],
  ];
  let note: string | undefined;
  let tone: 'plain' | 'good' | 'miss' = 'plain';
  if (solved || tested) {
    rows.push(['Exit', result.exit ? portName(result.exit) : 'loop']);
    rows.push(['Turns made', String(result.turns)]);
  }
  if (solved) {
    note = 'Every mirror lit';
    tone = 'good';
  } else if (tested) {
    tone = 'miss';
    const spare = spareMirror(setup, result);
    note =
      result.exit !== data.goal
        ? 'Wrong exit'
        : spare
          ? `${spare} never lit`
          : 'Recount the turns';
  }
  return { rows, note, tone };
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

const TITLES: Readonly<Record<string, string>> = {
  fan: 'THE FAN',
  apparition: 'THE APPARITION',
  weave: 'THE WEAVE',
};

function tileFor(
  data: ReefData,
  setup: Setup,
): { kind: string; caption: string } {
  if (data.mode === 'fan')
    return {
      kind: data.prize,
      caption: {
        pearl: 'Pearl tile',
        scallop: 'Scallop tile',
        upright: 'Upright ray',
        coral: 'Coral tile',
      }[data.prize],
    };
  if (data.mode === 'apparition')
    return {
      kind: data.prize,
      caption: {
        minnow: 'Eye tile',
        starfish: 'Star tile',
        lantern: 'Lantern tile',
        seafan: 'Twin fan',
      }[data.prize],
    };
  const result = trace(data.entry, setup);
  if (data.prize === 'shell')
    return setup.b === 'F'
      ? { kind: 'wave-curl', caption: 'Curling wave' }
      : { kind: 'wave-dive', caption: 'Diving wave' };
  if (data.prize === 'creature')
    return result.turns === 3
      ? { kind: 'seahorse', caption: 'Seahorse' }
      : { kind: 'jellyfish', caption: 'Jellyfish canopy' };
  if (data.prize === 'coin') return { kind: 'coin', caption: 'Sand dollar' };
  return result.turns === 4
    ? { kind: 'knot', caption: 'Woven knot' }
    : { kind: 'thread', caption: 'Silver thread' };
}

export function Scene({
  level,
  setup,
  outcome,
  supported = false,
}: SceneProps) {
  const id = useSvgId('reef');
  const data = reefData(level);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const card =
    data.mode === 'fan'
      ? fanPlaybill(data, setup, solved, tested)
      : data.mode === 'apparition'
        ? apparitionPlaybill(data, setup, solved, tested)
        : weavePlaybill(data, setup, solved, tested);
  const tile = tileFor(data, setup);
  const props = { id, level, setup, solved, tested, supported };
  return (
    <Theatre id={id}>
      {data.mode === 'fan' ? (
        <FanScene {...props} data={data} />
      ) : data.mode === 'apparition' ? (
        <ApparitionScene {...props} data={data} />
      ) : (
        <WeaveScene {...props} data={data} />
      )}
      <Playbill
        id={id}
        title={TITLES[data.mode]}
        rows={card.rows}
        note={card.note}
        noteTone={card.tone}
        tile={
          <TileArt
            id={id}
            kind={
              solved || data.mode !== 'weave' || data.prize === 'coin'
                ? tile.kind
                : 'curtain'
            }
          />
        }
        caption={solved ? tile.caption : 'Playbill tile'}
        solved={solved}
      />
    </Theatre>
  );
}

/* ------------------------------------------------------------------ */
/* 3D model                                                            */
/* ------------------------------------------------------------------ */

const STAGE_TOP = 0.2;

/** The reef theatre: sand, a round stage, a coral arch, kelp, bubbles and footlights. */
function reefSet(): Solid[] {
  const solids: Solid[] = [
    disc3([0, -0.05, 0], 16, 0.1, '#6e5940', { rough: 0.98 }),
    disc3([0, 0.0, -0.2], 6.4, 0.04, '#a8875e', { rough: 0.95 }),
    // The round stage with a brass trim.
    disc3([0, STAGE_TOP / 2, 0], 3.9, STAGE_TOP, '#12314a', { rough: 0.35 }),
    {
      shape: 'torus',
      at: [0, STAGE_TOP, 0],
      size: [3.95, 0.05, 3.95],
      color: '#c9a35a',
      metal: true,
    },
    disc3([0, STAGE_TOP + 0.004, 0], 3.7, 0.008, '#0b2236', { rough: 0.22 }),
  ];
  // Footlights along the front edge of the stage.
  for (let i = 0; i < 7; i += 1) {
    const a = rad(-48 + i * 16);
    solids.push(
      ball3(
        [Math.sin(a) * 1.86, STAGE_TOP + 0.05, Math.cos(a) * 1.86],
        0.07,
        '#fff1c2',
        { glow: 0.9 },
      ),
    );
  }
  // The coral arch behind the stage.
  const arch = [
    '#ff7a6b',
    '#ff9f6b',
    '#f2668b',
    '#c46be0',
    '#ff8fa3',
    '#ffb36b',
    '#f2668b',
    '#ff7a6b',
    '#c46be0',
    '#ff9f6b',
    '#ff7a6b',
  ];
  for (let i = 0; i < 10; i += 1) {
    const a = rad(-90 + i * 18);
    const b = rad(-90 + (i + 1) * 18);
    solids.push(
      stick(
        [Math.sin(a) * 2.7, -0.15 + Math.cos(a) * 2.4, -2.3],
        [Math.sin(b) * 2.7, -0.15 + Math.cos(b) * 2.4, -2.3],
        0.16,
        '#d9667a',
        { rough: 0.9 },
      ),
    );
  }
  arch.forEach((color, i) => {
    const a = rad(-90 + (i * 180) / (arch.length - 1));
    const x = Math.sin(a) * 2.7;
    const y = -0.15 + Math.cos(a) * 2.4;
    const size = 0.3 + ((i * 37) % 5) * 0.045;
    solids.push(ball3([x, y, -2.3], size, color, { rough: 0.85 }));
    solids.push(
      ball3(
        [x * 0.97, y + size * 0.38, -2.12],
        size * 0.42,
        arch[(i + 3) % arch.length],
        { rough: 0.8 },
      ),
    );
  });
  // Coral branches and anemones on both sides.
  for (const s of [-1, 1]) {
    const base: V3 = [s * 2.45, 0, -0.5];
    solids.push(
      stick(base, [base[0] + s * 0.05, 0.75, base[2]], 0.09, '#ff8fa3', {
        rough: 0.8,
      }),
      stick(
        [base[0], 0.35, base[2]],
        [base[0] - s * 0.32, 0.8, base[2] + 0.05],
        0.07,
        '#ff8fa3',
      ),
      stick(
        [base[0], 0.5, base[2]],
        [base[0] + s * 0.28, 1.0, base[2] - 0.05],
        0.06,
        '#ff8fa3',
      ),
      ball3([base[0] + s * 0.05, 0.78, base[2]], 0.1, '#ffe3c8', { glow: 0.4 }),
      ball3([base[0] - s * 0.32, 0.83, base[2] + 0.05], 0.08, '#ffe3c8', {
        glow: 0.4,
      }),
      ball3([base[0] + s * 0.28, 1.03, base[2] - 0.05], 0.08, '#ffe3c8', {
        glow: 0.4,
      }),
      // Brain coral.
      ball3([s * 2.35, 0.1, -0.15], 0.42, '#d9875a', { rough: 0.95 }),
      {
        shape: 'torus',
        at: [s * 2.35, 0.17, -0.15],
        size: [0.36, 0.04, 0.36],
        color: '#b8643e',
      },
      // A purple sea fan standing up.
      {
        shape: 'cylinder',
        at: [s * 2.7, 0.55, 0.15],
        size: [0.7, 0.02, 0.7],
        color: '#a64fc9',
        turn: [s * 70, 90, 0],
        rough: 0.7,
      },
      stick([s * 2.7, 0, 0.15], [s * 2.7, 0.3, 0.15], 0.04, '#7d3a9a'),
      // Anemone.
      disc3([s * 1.75, 0.1, 1.45], 0.24, 0.2, '#38c9a5', { taper: 0.7 }),
    );
    for (let k = 0; k < 5; k += 1) {
      const a = rad(k * 72);
      solids.push(
        stick(
          [s * 1.75, 0.18, 1.45],
          [s * 1.75 + Math.cos(a) * 0.14, 0.36, 1.45 + Math.sin(a) * 0.14],
          0.035,
          '#8ff0d4',
          { glow: 0.35 },
        ),
      );
    }
    // Kelp strands.
    for (let k = 0; k < 4; k += 1) {
      const x = s * (2.9 + k * 0.22);
      const z = -0.9 + k * 0.42;
      const h = 1.6 + ((k * 53) % 7) * 0.12;
      solids.push(
        stick(
          [x, 0, z],
          [x + s * 0.08, h * 0.5, z + 0.05],
          0.07,
          k % 2 ? '#2bb08a' : '#1f8f72',
          { shape: 'capsule' },
        ),
        stick(
          [x + s * 0.08, h * 0.5, z + 0.05],
          [x - s * 0.04, h, z],
          0.06,
          k % 2 ? '#2bb08a' : '#1f8f72',
          { shape: 'capsule' },
        ),
      );
    }
    // Rocks.
    solids.push(
      {
        shape: 'cylinder',
        at: [s * 1.3, 0.08, -1.2],
        size: [0.5, 0.2, 0.4],
        color: '#3d4f63',
        sides: 6,
        taper: 0.6,
        rough: 0.9,
      },
      {
        shape: 'cylinder',
        at: [s * 3.1, 0.12, 1.0],
        size: [0.6, 0.26, 0.5],
        color: '#33475b',
        sides: 5,
        taper: 0.55,
        rough: 0.9,
      },
    );
  }
  // Bubbles drifting up.
  [
    [-1.7, 1.2, -0.8, 0.09],
    [-1.6, 1.6, -0.75, 0.06],
    [-1.75, 1.95, -0.8, 0.05],
    [1.9, 1.0, -0.3, 0.08],
    [1.85, 1.45, -0.35, 0.05],
    [0.9, 2.3, -1.0, 0.07],
    [-0.6, 2.5, -1.1, 0.05],
  ].forEach(([x, y, z, d]) =>
    solids.push(ball3([x, y, z], d, '#d9f6ff', { clear: 0.65, rough: 0.05 })),
  );
  // Two small fish.
  for (const [x, y, z, color, s] of [
    [-1.7, 2.2, -1.6, '#ffb347', 1],
    [1.6, 2.45, -1.8, '#5cc8e8', -1],
  ] as const) {
    solids.push(
      stick([x - 0.14 * s, y, z], [x + 0.14 * s, y, z], 0.12, color, {
        shape: 'capsule',
      }),
      {
        ...stick([x - 0.14 * s, y, z], [x - 0.3 * s, y, z], 0.14, color),
        shape: 'cone',
      },
      ball3([x + 0.11 * s, y + 0.02, z + 0.05], 0.03, '#0b2238'),
    );
  }
  return solids;
}

/** Nelu, the illusionist, standing at the side of her stage and pointing in. */
function nelu3(): Solid[] {
  const skin = '#a8714b';
  const hair = '#1d1320';
  const silk = '#1f8f72';
  const parts: Solid[] = [
    // Gown, waist sash and bodice.
    {
      shape: 'cylinder',
      at: [0, 0.26, 0],
      size: [0.36, 0.52, 0.32],
      color: silk,
      taper: 0.5,
      rough: 0.55,
    },
    {
      shape: 'torus',
      at: [0, 0.5, 0],
      size: [0.2, 0.03, 0.18],
      color: '#ffd166',
      metal: true,
    },
    {
      shape: 'capsule',
      at: [0, 0.62, 0],
      size: [0.17, 0.3, 0.14],
      color: silk,
      rough: 0.55,
    },
    // Arms: one at her side, one pointing towards the apparatus.
    stick([-0.09, 0.72, 0], [-0.13, 0.48, 0.02], 0.045, skin),
    stick([0.09, 0.72, 0], [0.3, 0.8, 0.12], 0.045, skin),
    ball3([0.31, 0.8, 0.12], 0.05, skin),
    // Neck, head and hair.
    stick([0, 0.74, 0], [0, 0.82, 0], 0.06, skin),
    ball3([0, 0.9, 0.005], 0.17, skin, { rough: 0.6 }),
    {
      shape: 'sphere',
      at: [0, 0.93, -0.025],
      size: [0.185, 0.17, 0.17],
      color: hair,
    },
    {
      shape: 'capsule',
      at: [-0.06, 0.74, -0.05],
      size: [0.08, 0.3, 0.07],
      color: hair,
    },
    ball3([-0.035, 0.91, 0.08], 0.022, '#172b3a'),
    ball3([0.035, 0.91, 0.08], 0.022, '#172b3a'),
    ball3([0.085, 0.86, 0.02], 0.025, '#fbeff5', { glow: 0.3 }),
    // The coral crown with its glowing bead.
    stick([-0.05, 0.98, 0], [-0.09, 1.08, 0.01], 0.022, '#ff7a8f'),
    stick([0, 0.99, 0], [0, 1.1, 0.01], 0.022, '#ff7a8f'),
    stick([0.05, 0.98, 0], [0.09, 1.08, 0.01], 0.022, '#ff7a8f'),
    ball3([-0.09, 1.09, 0.01], 0.03, '#ffe3c8'),
    ball3([0.09, 1.09, 0.01], 0.03, '#ffe3c8'),
    ball3([0, 1.12, 0.01], 0.045, '#fff4c8', { glow: 1 }),
  ];
  return parts;
}

const LAMPS = (focus: V3): Model3D['lamps'] => [
  {
    at: [focus[0], 2.4, focus[2] + 1.0],
    color: '#fff1c9',
    power: 1.7,
    reach: 4.5,
  },
  { at: [-2.2, 1.6, 0.8], color: '#3fe6d0', power: 1.3, reach: 4 },
  { at: [2.2, 1.6, 0.8], color: '#ff7aa8', power: 1.2, reach: 4 },
  { at: [0, 1.5, -1.6], color: '#4aa3ff', power: 1.3, reach: 4 },
];

/** A glowing ray as a thin rod with a cone arrowhead in the middle. */
function ray3(
  from: V3,
  to: V3,
  color = gold,
  width = 0.035,
  head = true,
): Solid[] {
  const mid: V3 = [
    (from[0] + to[0]) / 2,
    (from[1] + to[1]) / 2,
    (from[2] + to[2]) / 2,
  ];
  const len =
    Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
  const d = [
    (to[0] - from[0]) / len,
    (to[1] - from[1]) / len,
    (to[2] - from[2]) / len,
  ];
  const out: Solid[] = [stick(from, to, width, color, { glow: 1 })];
  if (head && len > 0.25) {
    const tip: V3 = [
      mid[0] + d[0] * 0.07,
      mid[1] + d[1] * 0.07,
      mid[2] + d[2] * 0.07,
    ];
    const back: V3 = [
      mid[0] - d[0] * 0.07,
      mid[1] - d[1] * 0.07,
      mid[2] - d[2] * 0.07,
    ];
    out.push({
      ...stick(back, tip, width * 3, color, { glow: 1 }),
      shape: 'cone',
    });
  }
  return out;
}
/** A dotted extension: short rods with gaps. */
function dots3(from: V3, to: V3, color = ghost): Solid[] {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const count = Math.max(1, Math.floor(len / 0.09));
  const out: Solid[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    out.push(
      ball3(
        [
          from[0] + (to[0] - from[0]) * t,
          from[1] + (to[1] - from[1]) * t,
          from[2] + (to[2] - from[2]) * t,
        ],
        0.03,
        color,
        { glow: 0.8 },
      ),
    );
  }
  return out.slice(0, 24);
}

function pearl3(at: V3, d = 0.12, glow = 0.85): Solid[] {
  return [ball3(at, d, '#ffe9f2', { glow, rough: 0.15 })];
}

/* ---------- Fan in 3D ---------- */

function fanModel(
  data: Fan,
  setup: Setup,
  outcome: ModelProps['outcome'],
): Solid[] {
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const R = 1.22;
  const y0 = STAGE_TOP + 0.06;
  const z0 = 0.15;
  const at = (signed: number, r = R): V3 => [
    Math.sin(rad(signed)) * r,
    y0 + Math.cos(rad(signed)) * r,
    z0,
  ];
  const solids: Solid[] = [
    // The floor mirror with a dark back.
    box3([0, STAGE_TOP + 0.02, z0], [2.95, 0.04, 0.72], '#2e4256', {
      rough: 0.6,
    }),
    box3([0, STAGE_TOP + 0.045, z0], [2.85, 0.012, 0.64], '#eef6fb', {
      metal: true,
      rough: 0.04,
    }),
  ];
  // The fan track: a semicircle of brass bars with fifteen-degree studs.
  for (let i = 0; i < 12; i += 1) {
    const a = -90 + i * 15;
    solids.push(
      stick(at(a), at(a + 15), 0.035, '#c9a35a', { metal: true, rough: 0.35 }),
    );
  }
  for (const place of FAN_PLACES) {
    const s = signedPlace(place);
    solids.push(ball3(at(s), 0.06, '#9fd6ea', { metal: true }));
  }
  // Support legs for the fan.
  solids.push(
    stick([-R, y0, z0], [-R, STAGE_TOP, z0], 0.05, '#c9a35a', { metal: true }),
    stick([R, y0, z0], [R, STAGE_TOP, z0], 0.05, '#c9a35a', { metal: true }),
  );
  // The normal, dashed.
  for (let i = 0; i < 8; i += 1)
    solids.push(
      stick(
        [0, y0 + 0.04 + i * 0.15, z0],
        [0, y0 + 0.12 + i * 0.15, z0],
        0.018,
        '#7fe6ff',
        { glow: 0.8 },
      ),
    );
  const source = signedPlace(sourcePlace(data));
  const sideSign = data.side === 'R' ? 1 : -1;
  const contact: V3 = [0, y0 - 0.01, z0];
  const centre = data.at === 0;
  // The pearl on its holder and the incoming ray.
  const pearlAt = at(source, R);
  solids.push(...pearl3(pearlAt, 0.14));
  solids.push(
    ...ray3(
      centre
        ? [pearlAt[0] - 0.03, pearlAt[1] - 0.08, pearlAt[2]]
        : at(source, R - 0.08),
      centre ? [-0.03, contact[1], contact[2]] : contact,
    ),
  );
  // The learner's gauge: a fan of short glowing rods from the normal.
  const angle = Number(setup.angle);
  const gauge = sideSign * angle;
  const ok = angle === data.at;
  // As in the flat picture, a wrong gauge hides where the light goes.
  const shown = solved || (tested && ok);
  if (angle > 0) {
    const steps = Math.max(1, Math.round(angle / 15));
    for (let i = 0; i < steps; i += 1)
      solids.push(
        stick(
          at((gauge * i) / steps, 0.32),
          at((gauge * (i + 1)) / steps, 0.32),
          0.025,
          tested && !ok ? miss : '#5ef2d6',
          { glow: 0.7 },
        ),
      );
    solids.push(
      stick(contact, at(gauge, 0.42), 0.02, tested && !ok ? miss : '#5ef2d6', {
        glow: 0.7,
      }),
    );
  } else
    solids.push(
      ball3([0, y0 + 0.12, z0 + 0.02], 0.05, '#5ef2d6', { glow: 0.8 }),
    );
  // Painted arc from the floor (L3, R1).
  if (data.painted !== undefined) {
    const from = source;
    const to = 90 * sideSign;
    for (let i = 0; i < 4; i += 1)
      solids.push(
        stick(
          at(from + ((to - from) * i) / 4, 0.5),
          at(from + ((to - from) * (i + 1)) / 4, 0.5),
          0.03,
          coral,
          { glow: 0.3 },
        ),
      );
  }
  // The catcher: a flared shell cup on the track, opening towards the mirror.
  const catcher = String(setup.catcher);
  const cs = signedPlace(catcher);
  const caught = shown && catcher === reflectedPlace(data);
  const cupOuter = at(cs, R + 0.09);
  const cupInner = at(cs, R - 0.07);
  solids.push({
    ...stick(
      cupOuter,
      cupInner,
      0.1,
      caught && solved ? '#bff9e8' : '#f2c9a8',
      { rough: 0.5 },
    ),
    taper: 2.2,
    sides: 8,
  });
  if (caught && solved)
    solids.push(ball3(at(cs, R - 0.02), 0.09, lit, { glow: 1 }));
  // The reflected ray, after testing.
  if (shown) {
    const out = signedPlace(reflectedPlace(data));
    solids.push(
      ...ray3(
        centre ? [0.03, contact[1], contact[2]] : contact,
        centre ? [0.03, at(out, R - 0.1)[1], z0] : at(out, R - 0.1),
      ),
    );
    if (!caught)
      solids.push({
        shape: 'torus',
        at: at(out, R),
        size: [0.16, 0.025, 0.16],
        color: gold,
        glow: 1,
        turn: [0, 90, 0],
      });
  }
  solids.push(ball3(contact, 0.06, goldHot, { glow: 1 }));
  // The playbill tile on its stand, to the right of the fan.
  solids.push(...tileStand3([1.55, STAGE_TOP, -0.35], solved, data.prize));
  return solids;
}

/** A small easel with the scene's luminous tile and its prop. */
function tileStand3(at: V3, solved: boolean, prize: string): Solid[] {
  const [x, y, z] = at;
  const face = solved ? '#173d5c' : '#10283d';
  const solids: Solid[] = [
    stick(
      [x - 0.15, y, z + 0.1],
      [x - 0.08, y + 0.75, z - 0.02],
      0.03,
      '#8b5a2b',
    ),
    stick(
      [x + 0.15, y, z + 0.1],
      [x + 0.08, y + 0.75, z - 0.02],
      0.03,
      '#8b5a2b',
    ),
    stick([x, y, z - 0.15], [x, y + 0.7, z - 0.05], 0.03, '#8b5a2b'),
    box3([x, y + 0.72, z], [0.46, 0.4, 0.03], face, {
      turn: [0, -12, 0],
      rough: 0.4,
    }),
    box3(
      [x, y + 0.72, z - 0.004],
      [0.5, 0.44, 0.02],
      solved ? gold : '#6f7f90',
      {
        turn: [0, -12, 0],
        metal: true,
        glow: solved ? 0.5 : 0,
      },
    ),
  ];
  const c: V3 = [x, y + 0.72, z + 0.04];
  const glow = solved ? 0.9 : 0.15;
  switch (prize) {
    case 'pearl':
    case 'lantern':
      solids.push(
        ball3(c, 0.13, prize === 'pearl' ? '#ffe9f2' : '#ffd98a', { glow }),
      );
      break;
    case 'scallop':
      for (const a of [-50, -25, 0, 25, 50])
        solids.push({
          ...stick(
            [c[0], c[1] - 0.12, c[2]],
            [
              c[0] + Math.sin(rad(a)) * 0.17,
              c[1] - 0.12 + Math.cos(rad(a)) * 0.17,
              c[2],
            ],
            0.04,
            '#ffb08a',
            { glow: glow * 0.5 },
          ),
          taper: 2.4,
        });
      break;
    case 'upright':
      solids.push(
        stick(
          [c[0], c[1] - 0.14, c[2]],
          [c[0], c[1] + 0.14, c[2]],
          0.03,
          gold,
          { glow },
        ),
      );
      break;
    case 'coral':
      solids.push(
        stick(
          [c[0], c[1] - 0.14, c[2]],
          [c[0], c[1] + 0.05, c[2]],
          0.03,
          '#ff8fa3',
          { glow: glow * 0.6 },
        ),
        stick(
          [c[0], c[1], c[2]],
          [c[0] - 0.09, c[1] + 0.13, c[2]],
          0.025,
          '#ff8fa3',
          { glow: glow * 0.6 },
        ),
        stick(
          [c[0], c[1], c[2]],
          [c[0] + 0.09, c[1] + 0.12, c[2]],
          0.025,
          '#ff8fa3',
          { glow: glow * 0.6 },
        ),
      );
      break;
    default:
      solids.push(ball3(c, 0.1, lit, { glow }));
  }
  return solids;
}

/* ---------- Apparition in 3D: a tilted display board ---------- */

const TILT = 36;
const S = 0.2;
/** Maps a grid point (and a height above the board) into the world. */
function boardAt(x: number, y: number, h = 0): V3 {
  const u = (x - 5) * S;
  const v = (y - 5) * S;
  const c = Math.cos(rad(TILT));
  const s = Math.sin(rad(TILT));
  return [u, 1.18 + v * s + h * c, -0.15 - v * c + h * s];
}

function apparitionModel(
  data: Apparition,
  setup: Setup,
  outcome: ModelProps['outcome'],
): Solid[] {
  const solved = outcome === 'solved';
  const shown = wasTested(outcome);
  const turn = [0, TILT, 0] as const;
  const centre = boardAt(5, 5, -0.03);
  const solids: Solid[] = [
    box3(centre, [2.75, 0.05, 2.75], '#071c2c', { turn, rough: 0.5 }),
    box3(boardAt(5, 5, -0.06), [2.9, 0.04, 2.9], '#8b5a2b', {
      turn,
      rough: 0.7,
    }),
  ];
  // Easel legs.
  const lowLeft = boardAt(-1.2, -1.2, -0.08);
  const lowRight = boardAt(11.2, -1.2, -0.08);
  const top = boardAt(5, 11, -0.1);
  solids.push(
    stick(lowLeft, [lowLeft[0], STAGE_TOP, lowLeft[2] + 0.05], 0.05, '#6b4a2b'),
    stick(
      lowRight,
      [lowRight[0], STAGE_TOP, lowRight[2] + 0.05],
      0.05,
      '#6b4a2b',
    ),
    stick(top, [0, STAGE_TOP, top[2] - 0.6], 0.05, '#6b4a2b'),
    box3(
      [0, lowLeft[1] - 0.04, lowLeft[2] + 0.06],
      [2.95, 0.06, 0.12],
      '#8b5a2b',
    ),
  );
  // The grid.
  for (let i = 0; i <= 10; i += 1) {
    const major = i % 5 === 0;
    const color = major ? '#3d86a8' : '#1f4d66';
    solids.push(
      box3(boardAt(i, 5, 0.002), [0.008, 0.004, 10 * S], color, {
        turn,
        glow: major ? 0.25 : 0.1,
      }),
      box3(boardAt(5, i, 0.002), [10 * S, 0.004, 0.008], color, {
        turn,
        glow: major ? 0.25 : 0.1,
      }),
    );
  }
  // The region behind the mirror, faintly tinted.
  const m = data.mirror;
  const behindCentre =
    data.axis === 'x'
      ? boardAt(data.front < 0 ? (m + 10.5) / 2 : (m - 0.5) / 2, 5, 0.001)
      : boardAt(5, data.front < 0 ? (m + 10.5) / 2 : (m - 0.5) / 2, 0.001);
  const behindSize: V3 =
    data.axis === 'x'
      ? [Math.abs((data.front < 0 ? 10.5 - m : m + 0.5) * S), 0.002, 11 * S]
      : [11 * S, 0.002, Math.abs((data.front < 0 ? 10.5 - m : m + 0.5) * S)];
  solids.push(box3(behindCentre, behindSize, '#1b3f5a', { turn, clear: 0.4 }));
  // The standing mirror: a silver face and a dark back.
  const H = 0.36;
  const mid = data.axis === 'x' ? boardAt(m, 5, H / 2) : boardAt(5, m, H / 2);
  const back = data.front < 0 ? 0.03 : -0.03;
  const backMid =
    data.axis === 'x'
      ? boardAt(m + (back * 0.5) / S, 5, H / 2)
      : boardAt(5, m + (back * 0.5) / S, H / 2);
  const restore = data.kind === 'restore';
  const object = realObject(data, setup);
  const shines = inFront(data, object);
  if (data.axis === 'x') {
    solids.push(
      box3(mid, [0.025, H, 12 * S], '#eef6fb', {
        turn,
        metal: true,
        rough: 0.04,
      }),
      box3(backMid, [0.02, H, 12 * S], restore && !shines ? miss : '#33465a', {
        turn,
        glow: restore && !shines ? 0.4 : 0,
      }),
    );
  } else {
    solids.push(
      box3(mid, [12 * S, H, 0.025], '#eef6fb', {
        turn,
        metal: true,
        rough: 0.04,
      }),
      box3(backMid, [12 * S, H, 0.02], '#33465a', { turn }),
    );
  }
  // Rays from the real object, on the audience side only.
  const h = 0.05;
  if (shines) {
    const rays = raysFor(data, object);
    const image = partner(data, object);
    rays.forEach((ray, i) => {
      solids.push(
        ...ray3(
          boardAt(object[0], object[1], h),
          boardAt(ray.hit[0], ray.hit[1], h),
          gold,
          0.022,
        ),
        ...ray3(
          boardAt(ray.hit[0], ray.hit[1], h),
          boardAt(ray.end[0], ray.end[1], h),
          gold,
          0.022,
        ),
      );
      const full = solved || (restore && shown);
      const guided = !shown && data.first && i === 0;
      if (full || guided || shown) {
        const backDir: [number, number] = [-ray.out[0], -ray.out[1]];
        const onGrid = image[0] >= -1 && image[0] <= 11;
        const to = full
          ? onGrid
            ? image
            : toBox(ray.hit, backDir)
          : guided
            ? toBox(ray.hit, backDir)
            : ([
                ray.hit[0] + backDir[0] * 0.75,
                ray.hit[1] + backDir[1] * 0.75,
              ] as [number, number]);
        solids.push(
          ...dots3(
            boardAt(ray.hit[0], ray.hit[1], h),
            boardAt(to[0], to[1], h),
          ),
        );
      }
    });
    if (restore && shown) {
      if (image[0] <= 10)
        solids.push({ ...lantern3(boardAt(image[0], image[1], 0)) });
      else
        solids.push({
          ...stick(
            boardAt(10.6, image[1], h),
            boardAt(11.3, image[1], h),
            0.08,
            ghost,
            { glow: 0.8 },
          ),
          shape: 'cone',
        });
    }
  }
  // Objects.
  if (restore) {
    solids.push(...lanternGhost3(boardAt(data.point[0], data.point[1], 0)));
    solids.push(
      ...pearl3(boardAt(object[0], object[1], 0.07), 0.13, shines ? 0.9 : 0.15),
    );
  } else {
    solids.push(
      ...prop3(data.prize, boardAt(data.point[0], data.point[1], 0), false),
    );
    const pin: [number, number] = [Number(setup.x), Number(setup.y)];
    solids.push(...prop3(data.prize, boardAt(pin[0], pin[1], 0), !solved));
    solids.push({
      shape: 'torus',
      at: boardAt(pin[0], pin[1], 0.01),
      size: [0.2, 0.02, 0.2],
      color: shown && !solved ? miss : solved ? lit : ghost,
      glow: 0.8,
      turn,
    });
  }
  return solids;
}

function lantern3(at: V3): Solid {
  return ball3([at[0], at[1] + 0.06, at[2] + 0.05], 0.16, '#ffd98a', {
    glow: 0.9,
    clear: 0.3,
  });
}
function lanternGhost3(at: V3): Solid[] {
  return [
    {
      shape: 'cylinder',
      at: [at[0], at[1] + 0.08, at[2] + 0.06],
      size: [0.14, 0.16, 0.14],
      color: '#ffd98a',
      sides: 6,
      clear: 0.7,
      glow: 0.4,
    },
    {
      shape: 'cone',
      at: [at[0], at[1] + 0.19, at[2] + 0.13],
      size: [0.16, 0.06, 0.16],
      color: '#c9a35a',
      sides: 6,
      clear: 0.5,
    },
  ];
}

/** A small prop standing on the board; ghosted for an image pin. */
function prop3(kind: string, at: V3, ghosted: boolean): Solid[] {
  const extra = ghosted ? { clear: 0.65, glow: 0.4 } : {};
  const [x, y, z] = at;
  const up = (k: number): V3 => [
    x,
    y + k * Math.cos(rad(TILT)),
    z + k * Math.sin(rad(TILT)),
  ];
  if (kind === 'minnow') {
    const body = up(0.07);
    return [
      {
        ...stick(
          [body[0] - 0.2, body[1], body[2]],
          [body[0] + 0.02, body[1], body[2]],
          0.11,
          '#5cc8e8',
          extra,
        ),
        shape: 'capsule',
      },
      {
        ...stick(
          [body[0] - 0.18, body[1], body[2]],
          [body[0] - 0.32, body[1], body[2]],
          0.13,
          '#3aa6c8',
          extra,
        ),
        shape: 'cone',
      },
      ball3([body[0], body[1] + 0.01, body[2] + 0.03], 0.05, '#fff7d6', {
        glow: ghosted ? 0.5 : 1,
        clear: ghosted ? 0.5 : 0,
      }),
    ];
  }
  if (kind === 'starfish') {
    const c = up(0.03);
    const arms: Solid[] = [0, 72, 144, 216, 288].map((a) => {
      const dx = Math.sin(rad(a)) * 0.13;
      const dy = Math.cos(rad(a)) * 0.13;
      const end: V3 = [
        c[0] + dx,
        c[1] + dy * Math.sin(rad(TILT)),
        c[2] - dy * Math.cos(rad(TILT)),
      ];
      return {
        ...stick(c, end, 0.05, '#ff9a4d', { rough: 0.8, ...extra }),
        taper: 0.3,
      };
    });
    return [
      ...arms,
      ball3(up(0.05), 0.06, '#ffe9f2', {
        glow: ghosted ? 0.4 : 0.9,
        clear: ghosted ? 0.5 : 0,
      }),
    ];
  }
  if (kind === 'seafan') {
    return [
      stick(up(0), up(0.1), 0.02, '#7d3a9a', extra),
      {
        ...stick(
          up(0.1),
          [up(0.1)[0], up(0.1)[1] + 0.005, up(0.1)[2] - 0.004],
          0.26,
          '#c46be0',
          extra,
        ),
        shape: 'cylinder',
      },
      ball3(up(0.04), 0.06, '#ffe9f2', {
        glow: ghosted ? 0.4 : 0.9,
        clear: ghosted ? 0.5 : 0,
      }),
    ];
  }
  return pearl3(up(0.07), 0.12);
}

/* ---------- Weave in 3D ---------- */

const W3: Readonly<Record<SocketName, readonly [number, number]>> = {
  A: [-0.55, -0.55],
  B: [0.55, -0.55],
  C: [-0.55, 0.55],
  D: [0.55, 0.55],
};
const EDGE = 1.25;
function port3(port: Port): {
  at: readonly [number, number];
  out: readonly [number, number];
} {
  const [x, z] = W3[port[1] as SocketName];
  switch (port[0]) {
    case 'W':
      return { at: [-EDGE, z], out: [-1, 0] };
    case 'E':
      return { at: [EDGE, z], out: [1, 0] };
    case 'N':
      return { at: [x, -EDGE], out: [0, -1] };
    default:
      return { at: [x, EDGE], out: [0, 1] };
  }
}

function weaveModel(
  data: Weave,
  setup: Setup,
  outcome: ModelProps['outcome'],
): Solid[] {
  const solved = outcome === 'solved';
  const shown = wasTested(outcome);
  const y = STAGE_TOP + 0.02;
  const solids: Solid[] = [
    box3([0, y, 0], [2.5, 0.04, 2.5], '#0b2a40', { rough: 0.3 }),
    box3([0, y + 0.022, 0], [2.36, 0.004, 2.36], '#123a55', { rough: 0.25 }),
  ];
  for (const v of [-0.55, 0.55]) {
    solids.push(
      box3([v, y + 0.026, 0], [0.012, 0.004, 2.4], '#2b6280', { glow: 0.2 }),
      box3([0, y + 0.026, v], [2.4, 0.004, 0.012], '#2b6280', { glow: 0.2 }),
    );
  }
  // Edge ports as little coral gates.
  const result = trace(data.entry, setup);
  for (const port of PORTS) {
    const { at, out } = port3(port);
    const role =
      port === data.entry
        ? 'entry'
        : port === data.goal
          ? 'goal'
          : shown && port === result.exit
            ? 'exit'
            : 'plain';
    const color =
      role === 'entry'
        ? '#5ef2d6'
        : role === 'goal'
          ? gold
          : role === 'exit'
            ? miss
            : '#7f9fb4';
    const yaw = out[0] !== 0 ? 90 : 0;
    solids.push({
      shape: 'torus',
      at: [at[0], y + 0.02, at[1]],
      size: [0.34, 0.045, 0.34],
      color,
      turn: [yaw, 90, 0],
      glow: role === 'plain' ? 0.1 : 0.6,
      metal: role === 'plain',
    });
  }
  // The emitter at the entry.
  const entry = port3(data.entry);
  const emitter: V3 = [
    entry.at[0] + entry.out[0] * 0.25,
    y + 0.14,
    entry.at[1] + entry.out[1] * 0.25,
  ];
  solids.push(
    disc3([emitter[0], y + 0.05, emitter[2]], 0.2, 0.1, '#c8546a', {
      taper: 0.6,
      sides: 7,
      rough: 0.8,
    }),
    {
      shape: 'torus',
      at: [emitter[0], y + 0.1, emitter[2]],
      size: [0.16, 0.03, 0.16],
      color: '#c9a35a',
      metal: true,
    },
    ...pearl3(emitter, 0.13),
  );
  // Sockets with their mirrors.
  const spare = shown ? spareMirror(setup, result) : null;
  for (const socket of SOCKETS) {
    const [x, z] = W3[socket];
    const fit = fittingOf(setup, socket);
    const hit = shown && result.used.has(socket);
    solids.push(
      disc3([x, y + 0.06, z], 0.42, 0.09, spare === socket ? miss : '#c8546a', {
        sides: 7,
        rough: 0.85,
      }),
      {
        shape: 'torus',
        at: [x, y + 0.11, z],
        size: [0.42, 0.03, 0.42],
        color: '#ff9f8a',
        rough: 0.6,
      },
    );
    if (fit === 'O') {
      solids.push({
        shape: 'torus',
        at: [x, y + 0.12, z],
        size: [0.18, 0.02, 0.18],
        color: '#7f9fb4',
        metal: true,
      });
    } else {
      const yaw = fit === 'R' ? 45 : -45;
      solids.push(
        box3([x, y + 0.36, z], [0.56, 0.46, 0.035], '#eef6fb', {
          turn: [yaw, 0],
          metal: true,
          rough: 0.04,
          glow: hit ? 0.25 : 0,
        }),
        box3([x, y + 0.6, z], [0.6, 0.03, 0.06], '#c9a35a', {
          turn: [yaw, 0],
          metal: true,
        }),
      );
      const ex = Math.cos(rad(yaw)) * 0.29;
      const ez = -Math.sin(rad(yaw)) * 0.29;
      solids.push(
        stick(
          [x - ex, y + 0.12, z - ez],
          [x - ex, y + 0.6, z - ez],
          0.035,
          '#c9a35a',
          { metal: true },
        ),
        stick(
          [x + ex, y + 0.12, z + ez],
          [x + ex, y + 0.6, z + ez],
          0.035,
          '#c9a35a',
          { metal: true },
        ),
      );
    }
  }
  // The traced pulse.
  const h = y + 0.22;
  const points: V3[] = [[emitter[0], h, emitter[2]]];
  if (shown) {
    for (const step of result.steps)
      points.push([W3[step.socket][0], h, W3[step.socket][1]]);
    if (result.exit) {
      const exit = port3(result.exit);
      points.push([
        exit.at[0] + exit.out[0] * 0.15,
        h,
        exit.at[1] + exit.out[1] * 0.15,
      ]);
    }
    for (let i = 1; i < points.length; i += 1)
      solids.push(...ray3(points[i - 1], points[i], solved ? lit : gold, 0.04));
    for (const step of result.steps)
      if (step.fitting !== 'O')
        solids.push(
          ball3(
            [W3[step.socket][0], h, W3[step.socket][1]],
            0.1,
            solved ? lit : gold,
            { glow: 1 },
          ),
        );
  } else {
    const toEdge: V3 = [entry.at[0], h, entry.at[1]];
    solids.push(...ray3(points[0], toEdge, gold, 0.04, false));
  }
  // The goal prop.
  solids.push(...goal3(data, setup, solved, y));
  return solids;
}

function goal3(data: Weave, setup: Setup, solved: boolean, y: number): Solid[] {
  const { at, out } = port3(data.goal);
  const gx3 = at[0] + out[0] * 0.38;
  const gz3 = at[1] + out[1] * 0.38;
  const glow = solved ? 0.8 : 0;
  if (data.prize === 'shell') {
    // A scallop lying with its hinge towards the stage.
    const hinge: V3 = [gx3 - 0.12, y + 0.04, gz3];
    const ribs: Solid[] = [-60, -40, -20, 0, 20, 40, 60].map((a, i) => ({
      ...stick(
        hinge,
        [
          hinge[0] + Math.cos(rad(a)) * 0.26,
          y + 0.06 + (i % 2) * 0.012,
          hinge[2] + Math.sin(rad(a)) * 0.26,
        ],
        0.035,
        i % 2 ? '#ffc29e' : '#ff9f7a',
        { glow: glow * 0.4, rough: 0.55 },
      ),
      taper: 2.6,
    }));
    return [...ribs, box3(hinge, [0.06, 0.05, 0.1], '#e08a5f')];
  }
  if (data.prize === 'coin')
    return [
      disc3(
        [gx3, y + (solved ? 0.12 : 0.03), gz3],
        0.3,
        0.035,
        solved ? '#fff4dc' : '#d9c7a2',
        {
          turn: solved ? [0, 28, 0] : undefined,
          glow: glow * 0.5,
        },
      ),
    ];
  if (data.prize === 'home') {
    const result = trace(data.entry, setup);
    const parts: Solid[] = [
      box3([gx3, y + 0.2, gz3], [0.06, 0.4, 0.3], '#2c5a73'),
      ball3([gx3, y + 0.42, gz3], 0.3, '#2c5a73'),
    ];
    if (solved && result.turns === 0)
      parts.push(
        stick([EDGE, y + 0.5, -0.55], [-EDGE, y + 0.5, -0.55], 0.025, silver, {
          glow: 1,
          metal: true,
        }),
      );
    if (solved && result.turns === 4)
      parts.push(
        {
          shape: 'torus',
          at: [0, y + 0.75, 0],
          size: [0.6, 0.04, 0.6],
          color: lit,
          glow: 1,
        },
        {
          shape: 'torus',
          at: [0, y + 0.75, 0],
          size: [0.6, 0.04, 0.6],
          color: silver,
          glow: 1,
          turn: [0, 90, 0],
        },
        {
          shape: 'torus',
          at: [0, y + 0.75, 0],
          size: [0.6, 0.04, 0.6],
          color: gold,
          glow: 1,
          turn: [90, 90, 0],
        },
      );
    return parts;
  }
  // The roof opening and the finale's creature.
  const result = trace(data.entry, setup);
  const parts: Solid[] = [
    {
      shape: 'torus',
      at: [gx3, y + 0.03, gz3],
      size: [0.4, 0.06, 0.4],
      color: solved ? lit : '#9fd6ea',
      glow: solved ? 0.8 : 0.3,
    },
    disc3([gx3, y + 0.01, gz3], 0.3, 0.01, '#020a12'),
  ];
  if (solved && result.turns === 1) {
    const c: V3 = [gx3, y + 0.9, gz3 + 0.1];
    parts.push(
      ball3(c, 0.55, '#ff9ad5', { clear: 0.35, glow: 0.7, rough: 0.2 }),
    );
    for (let i = 0; i < 6; i += 1) {
      const a = rad(i * 60);
      const tx = c[0] + Math.cos(a) * 0.16;
      const tz = c[2] + Math.sin(a) * 0.16;
      parts.push(
        stick(
          [tx, c[1] - 0.1, tz],
          [tx + Math.cos(a) * 0.05, c[1] - 0.6, tz + Math.sin(a) * 0.05],
          0.025,
          '#ffc7ea',
          { glow: 0.6 },
        ),
      );
    }
  }
  if (solved && result.turns === 3) {
    const base: V3 = [0.85, y, 0.1];
    const spine: V3[] = [
      [base[0] + 0.05, y + 0.15, base[2]],
      [base[0] - 0.05, y + 0.35, base[2]],
      [base[0] + 0.02, y + 0.58, base[2]],
      [base[0] + 0.1, y + 0.78, base[2]],
      [base[0] + 0.02, y + 0.95, base[2]],
    ];
    for (let i = 1; i < spine.length; i += 1)
      parts.push({
        ...stick(spine[i - 1], spine[i], 0.16 - i * 0.015, '#ffb347', {
          glow: 0.5,
        }),
        shape: 'capsule',
      });
    parts.push(
      ball3([base[0] + 0.02, y + 1.02, base[2]], 0.16, '#ffb347', {
        glow: 0.5,
      }),
      stick(
        [base[0] + 0.02, y + 1.02, base[2]],
        [base[0] - 0.18, y + 0.98, base[2]],
        0.05,
        '#ff8f3d',
      ),
      {
        shape: 'torus',
        at: [base[0], y + 0.1, base[2]],
        size: [0.16, 0.04, 0.16],
        color: '#ffb347',
        glow: 0.5,
        turn: [0, 90, 0],
      },
    );
  }
  return parts;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = reefData(level);
  const set = reefSet();
  let apparatus: Solid[];
  let focus: V3;
  let distance: number;
  if (data.mode === 'fan') {
    apparatus = fanModel(data, setup, outcome);
    focus = [0, 0.82, 0];
    distance = 4.8;
  } else if (data.mode === 'apparition') {
    apparatus = apparitionModel(data, setup, outcome);
    focus = [0, 1.12, -0.15];
    distance = 5.1;
  } else {
    apparatus = weaveModel(data, setup, outcome);
    focus = [0, 0.5, 0];
    distance = 4.7;
  }
  const guide =
    data.mode === 'apparition'
      ? place(nelu3(), [-1.75, STAGE_TOP, 0.95], 35)
      : place(nelu3(), [-1.55, STAGE_TOP, 0.85], 40);
  return {
    solids: [...set, ...guide, ...apparatus],
    focus,
    distance,
    sky: '#041320',
    horizon: '#0d4f69',
    lighting: 'stage',
    lamps: LAMPS(focus),
    shadowSpan: 3.2,
    sun: [1.4, 5, 2.6],
  };
}
