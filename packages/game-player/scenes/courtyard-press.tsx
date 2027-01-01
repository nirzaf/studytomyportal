import { useState, type ReactNode } from 'react';
import {
  pressData,
  pressFault,
  replySentences,
  stationOrder,
  type PressData,
  type PressJob,
  type PressNote,
} from '@studytomy/game-engine/courtyard-press';
import type { Model3D, Solid } from '../three-d/model';
import {
  fitSize,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Tab, ball3, box3, disc3, ring3, useSvgId } from './grade7-kit';
import {
  chair,
  lamp,
  pennant,
  place,
  planks,
  shelves,
  stick,
  table,
} from './grade7-props';

/*
 * The Courtyard Press: a warm school newsroom opening onto a courtyard.
 * Cream walls, teal paintwork, coral press metal, mustard magnets and
 * newsprint everywhere. The diary, message tray and printing line are the
 * apparatus; notes stay pinned beside the board they belong to.
 */
const ink = '#2c2a26';
const paper = '#fffaf0';
const teal = '#1f6f6b';
const tealDark = '#17524f';
const coral = '#c94f38';
const mustard = '#e3a72f';
const green = '#4e9a51';
const miss = '#d64533';
const wood = '#8a5a36';
const CARD_TINTS = ['#dff0ee', '#fbeecb', '#fbe0d8', '#e2f0dc'];
const CARD_EDGES = [teal, '#b97e14', coral, green];
const SERIF = "Georgia, 'Times New Roman', serif";

const wrap = (text: string, chars: number): string[] => {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > chars) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
};
const shortDay = (slot: number) =>
  ['Monday', 'Tuesday', 'Wednesday'][Math.floor((slot - 1) / 2)];
const halfDay = (slot: number) => (slot % 2 ? 'morning' : 'afternoon');

/** Scene-local animation; every class stops under reduced motion. */
function PressStyle() {
  return (
    <style>{`@media (prefers-reduced-motion: reduce) {.cp-fall {display: none}}
      
      .cp-spin { transform-box: fill-box; transform-origin: center;
        animation: cp-spin 1.5s linear infinite; }
      @keyframes cp-spin { to { transform: rotate(360deg); } }
      .cp-sway { transform-box: fill-box; transform-origin: top center;
        animation: cp-sway 3.2s ease-in-out infinite alternate; }
      @keyframes cp-sway { from { transform: rotate(-2.4deg); }
        to { transform: rotate(2.4deg); } }
      .cp-pop { transform-box: fill-box; transform-origin: center;
        animation: cp-pop 480ms cubic-bezier(0.2, 1.4, 0.4, 1) both; }
      @keyframes cp-pop { from { transform: scale(0.6); opacity: 0; }
        to { transform: scale(1); opacity: 1; } }
      .cp-fall { animation: cp-fall 1.9s ease-in both; }
      @keyframes cp-fall { 0% { transform: translateY(-6px) rotate(0deg);
          opacity: 0; }
        18% { opacity: 1; }
        100% { transform: translateY(74px) rotate(300deg); opacity: 0; } }
      .cp-pulse { transform-box: fill-box; transform-origin: center;
        animation: cp-pulse 1.1s ease-in-out infinite alternate; }
      @keyframes cp-pulse { from { transform: scale(1); opacity: 0.55; }
        to { transform: scale(1.14); opacity: 1; } }
      .cp-march { animation: cp-march 900ms linear infinite; }
      @keyframes cp-march { to { stroke-dashoffset: -18; } }
      .cp-sheet { animation: cp-sheet 900ms cubic-bezier(0.2, 0.8, 0.3, 1) both; }
      @keyframes cp-sheet { from { transform: translateX(-34px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; } }
      .cp-bob { animation: cp-bob 2.6s ease-in-out infinite alternate; }
      @keyframes cp-bob { from { transform: translateY(0); }
        to { transform: translateY(-2.5px); } }
      @media (prefers-reduced-motion: reduce) {
        .cp-spin, .cp-sway, .cp-pop, .cp-fall, .cp-pulse, .cp-march,
        .cp-sheet, .cp-bob { animation: none !important; }
      }
    `}</style>
  );
}

/* ---------------- small original drawings ---------------- */

/** A 24 × 24 line drawing for a job card, centred on (cx, cy). */
function Icon({
  kind,
  cx,
  cy,
  s = 1,
  color = ink,
}: {
  kind: string;
  cx: number;
  cy: number;
  s?: number;
  color?: string;
}) {
  const sheet = (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1.5" fill="#fff" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </>
  );
  const book = (
    <>
      <path
        d="M12 5c-2-1.6-5-2-8-1v15c3-1 6-.6 8 1 2-1.6 5-2 8-1V4c-3-1-6-.6-8 1z"
        fill="#fff"
      />
      <path d="M12 5v15" />
    </>
  );
  const body: Record<string, ReactNode> = {
    sketch: (
      <>
        <circle cx="17" cy="6" r="2.6" fill={mustard} stroke="none" />
        <path d="M3 19l6-8 4 5 3-3 5 6z" fill="#cfe6c8" />
        <path d="M4 21h16" />
      </>
    ),
    headline: (
      <>
        {sheet}
        <path d="M8.5 16l3.5-8 3.5 8M10 13h4" strokeWidth="2.4" />
      </>
    ),
    photo: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" fill="#dfe9ec" />
        <path d="M8 7l1.6-3h4.8L16 7" fill="#dfe9ec" />
        <circle cx="12" cy="13.5" r="3.6" fill="#fff" />
        <circle cx="18.4" cy="10" r="1" fill={coral} stroke="none" />
      </>
    ),
    caption: (
      <>
        <rect x="4" y="3" width="16" height="11" rx="1.5" fill="#cfe6f2" />
        <circle cx="16.5" cy="6.5" r="1.8" fill={mustard} stroke="none" />
        <path d="M4 14l5-5 4 4 3-2 4 3" />
        <path d="M6 18h12M8 21.5h8" />
      </>
    ),
    ink: (
      <>
        <path
          d="M12 3c3.5 4.6 6 8 6 11a6 6 0 1 1-12 0c0-3 2.5-6.4 6-11z"
          fill="#33415c"
        />
        <path d="M9.5 14.5a2.8 2.8 0 0 0 2 3.4" stroke="#fff" />
      </>
    ),
    file: (
      <>
        <path
          d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
          fill="#f4d58a"
        />
        <path d="M3 10h18" />
      </>
    ),
    map: (
      <>
        <path d="M4 5l5-2 6 2 5-2v15l-5 2-6-2-5 2z" fill="#e8f2dc" />
        <path d="M9 3v15M15 5v15" />
        <path d="M7 15c3-5 6 1 10-6" stroke={coral} strokeDasharray="2.5 2.5" />
      </>
    ),
    names: (
      <>
        {sheet}
        <path d="M8 5.5h.01M8 9.5h.01M8 13.5h.01" strokeWidth="3" />
      </>
    ),
    proof: (
      <>
        {sheet}
        <path d="M8 5.5h8" strokeWidth="2.6" />
      </>
    ),
    story: book,
    title: (
      <>
        <path d="M5 5h14M12 5v14" strokeWidth="3" />
        <path d="M7 21h10" stroke={coral} />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" fill="#e2f0dc" />
        <path d="M7.5 12.5l3 3 6-7" stroke={green} strokeWidth="2.6" />
      </>
    ),
    collect: (
      <>
        <rect
          x="4"
          y="6"
          width="13"
          height="15"
          rx="1.5"
          fill="#fff"
          transform="rotate(-7 10 13)"
        />
        <rect
          x="8"
          y="4"
          width="13"
          height="15"
          rx="1.5"
          fill="#fbeecb"
          transform="rotate(6 14 11)"
        />
        <path d="M11 9h6M11 13h6" />
      </>
    ),
    portrait: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="1.5" fill="#fbe0d8" />
        <circle cx="12" cy="10" r="3.4" fill="#f2c49b" />
        <path
          d="M8.6 9a3.4 3.4 0 0 1 6.8 0l-.4-2.6a4 3 0 0 0-6 0z"
          fill={ink}
          stroke="none"
        />
        <path d="M6.5 20c1.4-3 3.4-4.2 5.5-4.2S16.1 17 17.5 20" fill={teal} />
      </>
    ),
    folder: (
      <>
        <path
          d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
          fill="#a8c8b8"
        />
        <path d="M12 11v6M9.5 14.5L12 17l2.5-2.5" stroke="#fff" />
      </>
    ),
    index: (
      <>
        {sheet}
        <path d="M15 3v5h5" fill="#fff" />
      </>
    ),
    quote: (
      <>
        <path
          d="M5 17c0-5 2-9 6-11l1 2c-2.4 1.2-3.6 2.8-3.8 5H11v6H5zM14 17c0-5 2-9 6-11l1 2c-2.4 1.2-3.6 2.8-3.8 5H20v6h-6z"
          fill={teal}
          stroke="none"
          transform="translate(-1.5 0) scale(0.92)"
        />
      </>
    ),
    print: (
      <>
        <rect x="4" y="9" width="16" height="8" rx="2" fill="#dfe9ec" />
        <rect x="7" y="3" width="10" height="7" fill="#fff" />
        <rect x="7" y="15" width="10" height="6" fill="#fff" />
        <path d="M9.5 18h5" />
        <circle cx="17.5" cy="12" r="1.1" fill={green} stroke="none" />
      </>
    ),
    clip: (
      <>
        <path
          d="M8 20V7a4 4 0 0 1 8 0v9a2.6 2.6 0 0 1-5.2 0V8"
          fill="none"
          strokeWidth="2.4"
        />
      </>
    ),
    stamp: (
      <>
        <path
          d="M9 11a3 3 0 1 1 6 0c0 2 .8 3 2 4H7c1.2-1 2-2 2-4z"
          fill="#8a5a36"
        />
        <rect x="5" y="15" width="14" height="3.4" rx="1" fill={coral} />
        <path d="M5 21.5h14" stroke={coral} strokeDasharray="3 2" />
      </>
    ),
    clues: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" fill="#eaf4f6" />
        <path d="M15.5 15.5L21 21" strokeWidth="3" />
        <path d="M10.5 7.5a3 3 0 1 1-2.6 4.4c.8.4 2.6 1 2.6 2.6" />
        <path d="M10.5 17.4h.01" strokeWidth="3" />
      </>
    ),
    test: (
      <>
        {sheet}
        <path d="M8 15.5l2.4 2.4L15 13" stroke={green} strokeWidth="2.4" />
      </>
    ),
    share: (
      <>
        <rect x="3" y="6" width="18" height="13" rx="2" fill="#fff" />
        <path d="M3.5 7.5L12 14l8.5-6.5" />
      </>
    ),
    paper: (
      <>
        <rect
          x="6"
          y="3"
          width="13"
          height="18"
          rx="1.5"
          fill="#fff"
          transform="rotate(4 12 12)"
        />
        <rect
          x="5"
          y="4"
          width="13"
          height="18"
          rx="1.5"
          fill="#f7ead2"
          transform="rotate(-4 11 13)"
        />
      </>
    ),
    copies: (
      <>
        <rect x="4" y="8" width="14" height="12" rx="1.5" fill="#e8e2d2" />
        <rect x="6" y="5" width="14" height="12" rx="1.5" fill="#fff" />
        <path d="M9 9h8M9 13h8" />
      </>
    ),
    figures: (
      <>
        <path d="M4 4v16h16" />
        <path d="M8 16v-5M12 16V8M16 16v-8" strokeWidth="3.4" />
      </>
    ),
    publish: (
      <>
        {sheet}
        <path
          d="M12 6l1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 12.2l-2.5 1.4.6-2.8L8 8.9l2.8-.3z"
          fill={mustard}
          stroke="none"
        />
      </>
    ),
    chart: (
      <>
        <path d="M4 4v16h16" />
        <path d="M6 16l4.5-6 3.5 3L19 6" stroke={coral} strokeWidth="2.4" />
        <circle cx="19" cy="6" r="1.6" fill={coral} stroke="none" />
      </>
    ),
    post: (
      <>
        <path d="M5 20V10a7 5 0 0 1 14 0v10z" fill="#b8452f" />
        <rect
          x="8"
          y="11"
          width="8"
          height="2.2"
          rx="1"
          fill={ink}
          stroke="none"
        />
        <path d="M4 20h16" strokeWidth="2.6" />
      </>
    ),
    review: (
      <>
        {book}
        <path
          d="M12 8l1 2.2 2.4.3-1.8 1.6.5 2.4L12 13.3l-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z"
          fill={mustard}
          stroke="none"
        />
      </>
    ),
    preview: (
      <>
        <path
          d="M2.5 12C5 6.8 8.4 4.5 12 4.5S19 6.8 21.5 12C19 17.2 15.6 19.5 12 19.5S5 17.2 2.5 12z"
          fill="#fff"
        />
        <circle cx="12" cy="12" r="3.4" fill={teal} stroke="none" />
        <circle cx="13.2" cy="10.8" r="1.1" fill="#fff" stroke="none" />
      </>
    ),
    cover: (
      <>
        <rect x="6" y="3" width="13" height="18" rx="1.5" fill={teal} />
        <rect x="9" y="6.5" width="7" height="5" fill="#cfe6f2" stroke="none" />
        <path d="M9 15h7M9 18h5" stroke="#fff" />
      </>
    ),
  };
  return (
    <g
      transform={`translate(${cx - 12 * s} ${cy - 12 * s}) scale(${s})`}
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {body[kind] ?? sheet}
    </g>
  );
}

const Tick = ({ x, y, r = 8 }: { x: number; y: number; r?: number }) => (
  <g className="cp-pop">
    <circle cx={x} cy={y} r={r} fill={green} stroke="#fff" strokeWidth="1.6" />
    <path
      d={`M${x - r * 0.45} ${y} l${r * 0.32} ${r * 0.34} l${r * 0.58} ${-r * 0.62}`}
      fill="none"
      stroke="#fff"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </g>
);

const Star = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path
    d="M0 -7 L2 -2.2 L7 -1.8 L3.2 1.6 L4.4 6.4 L0 3.6 L-4.4 6.4 L-3.2 1.6 L-7 -1.8 L-2 -2.2 Z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={mustard}
    stroke="#b97e14"
    strokeWidth="0.8"
  />
);

/** Tara or a guest: a pupil editor with a bun, dress and pencil. */
function Person({
  x,
  y,
  s = 1,
  dress = teal,
  skin = '#a0663a',
  cap = false,
  glasses = false,
  flip = false,
}: {
  x: number;
  y: number;
  s?: number;
  dress?: string;
  skin?: string;
  cap?: boolean;
  glasses?: boolean;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path
        d="M-4 -26 L-6 0 M4 -26 L6 0"
        stroke={ink}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M-9 -2 h6 M3 -2 h6"
        stroke={ink}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M-8 -52 q8 -5 16 0 l4 28 q-12 4 -24 0 z" fill={dress} />
      <path
        d="M-8 -50 L-16 -34 M8 -50 L17 -38"
        stroke={skin}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M17 -38 l6 -7"
        stroke={mustard}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="0" cy="-62" r="10" fill={skin} />
      <path
        d="M-10 -63 a10 10 0 0 1 20 0 l0 -3 a10 8 0 0 0 -20 0 z"
        fill="#241d18"
      />
      {cap ? (
        <path d="M-10 -66 a10 9 0 0 1 20 0 h5 v2.4 h-30 v-2.4 z" fill={coral} />
      ) : (
        <circle cx="8" cy="-71" r="4.4" fill="#241d18" />
      )}
      <circle cx="-3.4" cy="-61" r="1.15" fill={ink} />
      <circle cx="3.4" cy="-61" r="1.15" fill={ink} />
      <path
        d="M-3 -56.5 q3 2.4 6 0"
        fill="none"
        stroke={ink}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {glasses && (
        <g fill="none" stroke={ink} strokeWidth="1.3">
          <circle cx="-3.6" cy="-61" r="3.4" />
          <circle cx="3.6" cy="-61" r="3.4" />
          <path d="M-0.2 -61 h0.4" />
        </g>
      )}
    </g>
  );
}

function ChairDrawing({
  x,
  y,
  s = 1,
  ghost = false,
}: {
  x: number;
  y: number;
  s?: number;
  ghost?: boolean;
}) {
  const stroke = ghost ? '#9a8f7a' : wood;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={ghost ? 'none' : '#c98d54'}
      stroke={stroke}
      strokeWidth="2"
      strokeDasharray={ghost ? '4 3' : undefined}
      strokeLinecap="round"
    >
      <rect x="-13" y="-42" width="26" height="24" rx="3" />
      <path d="M-13 -34 h26 M-13 -26 h26" fill="none" />
      <rect x="-15" y="-18" width="30" height="5" rx="2" />
      <path d="M-12 -13 v13 M12 -13 v13" fill="none" />
    </g>
  );
}

/* ---------------- backdrop ---------------- */

function Backdrop({ id, desk }: { id: string; desk: string }) {
  const flags = [coral, mustard, teal, '#7fb069', coral, mustard, teal];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9edd4" />
          <stop offset="0.72" stopColor="#f3ddba" />
          <stop offset="1" stopColor="#ecca9c" />
        </linearGradient>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8744a" />
          <stop offset="1" stopColor="#7b4f2e" />
        </linearGradient>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3ef" />
          <stop offset="1" stopColor="#e8f6e9" />
        </linearGradient>
        <pattern
          id={`${id}-hatch`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="7" height="7" fill="#e9dfc9" />
          <rect width="3" height="7" fill="#c9b48c" />
        </pattern>
        <pattern
          id={`${id}-dots`}
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.1" fill="#2c2a26" opacity="0.07" />
        </pattern>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-wall)`} />
      {/* arched courtyard windows peeking at the top corners */}
      {[26, 454].map((cx) => (
        <g key={cx}>
          <path
            d={`M${cx - 24} 96 V44 a24 24 0 0 1 48 0 V96 z`}
            fill={`url(#${id}-sky)`}
            stroke={tealDark}
            strokeWidth="4"
          />
          <circle cx={cx + 10} cy="40" r="8" fill="#ffd970" />
          <circle cx={cx - 9} cy="66" r="13" fill="#7fb069" />
          <circle cx={cx + 7} cy="76" r="10" fill="#5d9c59" />
          <path
            d={`M${cx} 22 V96 M${cx - 24} 62 H${cx + 24}`}
            stroke={tealDark}
            strokeWidth="2.4"
          />
        </g>
      ))}
      <path d="M480 0 L330 130 L480 150 Z" fill="#ffe9b0" opacity="0.28" />
      {/* masthead */}
      <g textAnchor="middle">
        <path d="M96 13 h288 M96 31 h288" stroke={ink} strokeWidth="1.6" />
        <path d="M96 16.5 h288" stroke={ink} strokeWidth="0.7" />
        <text
          x="240"
          y="28"
          fontFamily={SERIF}
          fontSize="16.5"
          fontWeight="700"
          letterSpacing="2.5"
          fill={ink}
        >
          THE COURTYARD PRESS
        </text>
      </g>
      <Tab x={240} y={42} text={desk} fill={tealDark} size={10} padding={7} />
      {/* bunting under the masthead rules */}
      {[0, 1].map((side) => (
        <g
          key={side}
          className="cp-sway"
          style={{ animationDelay: `${side * 0.7}s` }}
        >
          <path
            d={side ? 'M384 8 Q432 26 478 6' : 'M2 6 Q48 26 96 8'}
            fill="none"
            stroke="#9a8f7a"
            strokeWidth="1.4"
          />
          {flags.map((colour, i) => {
            const t = (i + 0.5) / flags.length;
            const x = side ? 384 + t * 94 : 2 + t * 94;
            const y = 7 + Math.sin(t * Math.PI) * 11;
            return (
              <path
                key={i}
                d={`M${x - 6} ${y} h12 l-6 11 z`}
                fill={colour}
                opacity="0.92"
              />
            );
          })}
        </g>
      ))}
      {/* desk along the bottom, with paper stacks and an ink bottle */}
      <rect y="236" width="480" height="24" fill={`url(#${id}-wood)`} />
      <rect y="236" width="480" height="3" fill="#c98d54" />
      {[18, 424].map((x) => (
        <g key={x}>
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={x + i * 2}
              y={228 - i * 3}
              width="38"
              height="5"
              rx="1"
              fill={i === 2 ? paper : '#e9dfc9'}
              stroke="#c9b48c"
              transform={`rotate(${i % 2 ? 1.6 : -1.6} ${x + 19} 230)`}
            />
          ))}
        </g>
      ))}
      <g transform="translate(398 222)">
        <rect x="-6" y="2" width="12" height="12" rx="2" fill="#33415c" />
        <rect x="-3.4" y="-3" width="6.8" height="6" rx="1.4" fill={ink} />
        <path
          d="M2 -3 L10 -14"
          stroke={mustard}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
      <rect
        width="480"
        height="260"
        fill={`url(#${id}-dots)`}
        pointerEvents="none"
      />
    </>
  );
}

function Confetti() {
  const colours = [coral, mustard, teal, green, '#7fb069'];
  return (
    <g pointerEvents="none">
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          className="cp-fall"
          style={{ animationDelay: `${(i % 5) * 0.16}s` }}
          x={52 + ((i * 53) % 380)}
          y={44 + ((i * 29) % 36)}
          width={i % 3 ? 7 : 10}
          height="4.5"
          rx="1"
          fill={colours[i % colours.length]}
          opacity="0.9"
        />
      ))}
    </g>
  );
}

function StatusPill({
  text,
  tone,
}: {
  text: string;
  tone: 'plain' | 'good' | 'miss';
}) {
  const fill =
    tone === 'good' ? '#1f5c33' : tone === 'miss' ? '#7c2d1e' : tealDark;
  return (
    <g>
      <rect
        x="90"
        y="240"
        width="300"
        height="17"
        rx="8.5"
        fill={fill}
        opacity="0.94"
      />
      <text
        x="240"
        y="252"
        textAnchor="middle"
        fontSize={fitSize([text], 10.5, 286)}
        fontWeight="700"
        fill="#fff"
      >
        {text}
      </text>
    </g>
  );
}

/* ---------------- shared panels ---------------- */

/** The pinned note(s); returns its height so callers can stack below it. */
function noteHeight(notes: readonly PressNote[], width: number): number {
  const chars = Math.floor((width - 22) / 5.4);
  let lines = 1;
  for (const note of notes)
    lines += wrap(note.text, chars).length + (note.ink ? 1 : 0);
  return lines * 13.4 + 16 + notes.length * 7;
}

function NoteCard({
  x,
  y,
  width,
  notes,
  title = 'THE NOTE',
}: {
  x: number;
  y: number;
  width: number;
  notes: readonly PressNote[];
  title?: string;
}) {
  const height = noteHeight(notes, width);
  const chars = Math.floor((width - 22) / 5.4);
  let cursor = y + 30;
  return (
    <g transform={`rotate(-1.1 ${x + width / 2} ${y + height / 2})`}>
      <rect
        x={x + 3}
        y={y + 4}
        width={width}
        height={height}
        rx="4"
        fill="#0b1b28"
        opacity="0.16"
      />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="4"
        fill={paper}
        stroke="#d8c9a3"
      />
      {Array.from({ length: Math.floor((height - 34) / 13.4) }, (_, i) => (
        <line
          key={i}
          x1={x + 8}
          x2={x + width - 8}
          y1={y + 38 + i * 13.4}
          y2={y + 38 + i * 13.4}
          stroke="#e3d7ba"
        />
      ))}
      <circle
        cx={x + width / 2}
        cy={y + 7}
        r="5"
        fill={coral}
        stroke="#8f3524"
        strokeWidth="1.4"
      />
      <circle cx={x + width / 2 - 1.6} cy={y + 5.4} r="1.6" fill="#ffb59d" />
      <text
        x={x + 11}
        y={y + 21}
        fontSize="9.5"
        fontWeight="800"
        letterSpacing="1.6"
        fill={tealDark}
      >
        {title}
      </text>
      {notes.map((note, n) => {
        const lines = wrap(note.text, chars);
        const start = cursor;
        const labelH = note.ink ? 13.4 : 0;
        cursor += labelH + lines.length * 13.4 + 7;
        return (
          <g key={n}>
            {note.ink && (
              <text
                x={x + 11}
                y={start + 9}
                fontSize="8.5"
                fontWeight="800"
                letterSpacing="1.2"
                fill="#33415c"
              >
                SIGNED CHANGE
              </text>
            )}
            <text
              fontSize="10.8"
              fontWeight={note.ink ? '700' : '600'}
              fontStyle={note.ink ? 'italic' : undefined}
              fill={note.ink ? '#2b3a67' : ink}
            >
              {lines.map((line, i) => (
                <tspan key={i} x={x + 11} y={start + labelH + 9 + i * 13.4}>
                  {line}
                </tspan>
              ))}
            </text>
            {note.ink && (
              <path
                d={`M${x + width - 44} ${start + labelH + lines.length * 13.4 + 4} q6 -5 11 0 t11 0 t11 0`}
                fill="none"
                stroke="#2b3a67"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** The front page filling up: blank dashed box until the clipping lands. */
function FrontPage({
  x,
  y,
  width,
  height,
  clipping,
  solved,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  clipping: string;
  solved: boolean;
}) {
  const inner = width - 14;
  return (
    <g transform={`rotate(0.8 ${x + width / 2} ${y + height / 2})`}>
      <rect
        x={x + 3}
        y={y + 4}
        width={width}
        height={height}
        rx="3"
        fill="#0b1b28"
        opacity="0.16"
      />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="3"
        fill="#fffdf6"
        stroke="#c9b48c"
      />
      <text
        x={x + width / 2}
        y={y + 14}
        textAnchor="middle"
        fontFamily={SERIF}
        fontSize="8.4"
        fontWeight="700"
        letterSpacing="0.4"
        fill={ink}
      >
        THE COURTYARD PRESS
      </text>
      <path
        d={`M${x + 7} ${y + 18} h${inner}`}
        stroke={ink}
        strokeWidth="1.4"
      />
      {solved ? (
        <g className="cp-pop">
          <rect
            x={x + 7}
            y={y + 22}
            width={inner * 0.72}
            height="6"
            fill={ink}
          />
          <rect
            x={x + 7}
            y={y + 31}
            width={inner}
            height={Math.max(14, height - 52)}
            fill="#cfe6f2"
            stroke={tealDark}
          />
          <circle cx={x + width - 24} cy={y + 40} r="6" fill="#ffd970" />
          <circle cx={x + 26} cy={y + height - 26} r="10" fill="#7fb069" />
          <path
            d={`M${x + 26} ${y + height - 18} v8`}
            stroke={wood}
            strokeWidth="3"
          />
          {[0, 1].map((i) => (
            <rect
              key={i}
              x={x + 7}
              y={y + height - 14 + i * 6}
              width={inner - i * 18}
              height="3.4"
              fill="#b9ac8e"
            />
          ))}
          <Tick x={x + width - 9} y={y + height - 9} r={7.5} />
        </g>
      ) : (
        <g>
          <rect
            x={x + 7}
            y={y + 22}
            width={inner}
            height={Math.max(16, height - 44)}
            fill="none"
            stroke="#b9ac8e"
            strokeDasharray="5 4"
          />
          <text
            x={x + width / 2}
            y={y + 22 + Math.max(16, height - 44) / 2 + 3.5}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#75663f"
          >
            {`the ${clipping} goes here`}
          </text>
          {[0, 1].map((i) => (
            <rect
              key={i}
              x={x + 7}
              y={y + height - 14 + i * 6}
              width={inner - i * 18}
              height="3.4"
              fill="#ddd2b8"
            />
          ))}
        </g>
      )}
    </g>
  );
}

/** A magnetic job card. Positioned by transform so moves slide. */
function JobCard({
  job,
  index,
  x,
  y,
  width,
  height,
  state,
  onClick,
}: {
  job: PressJob;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  state: 'plain' | 'selected' | 'fault' | 'solved';
  onClick?: () => void;
}) {
  const narrow = width < 76;
  // A shallow card has room for one line of words and no picture.
  const slim = height < 24;
  const lines = wrap(
    job.short,
    slim
      ? 20
      : narrow
        ? Math.floor((width - 6) / 5.1)
        : Math.floor((width - 34) / 5.2),
  ).slice(0, 2);
  const ring =
    state === 'fault'
      ? miss
      : state === 'selected'
        ? mustard
        : state === 'solved'
          ? green
          : CARD_EDGES[index % 4];
  return (
    <g
      transform={`translate(${x} ${y})`}
      className="ls-game-ease"
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      <g className={state === 'fault' ? 'ls-game-wobble' : undefined}>
        <rect
          x="2"
          y="3"
          width={width}
          height={height}
          rx="6"
          fill="#0b1b28"
          opacity="0.18"
        />
        <rect
          width={width}
          height={height}
          rx="6"
          fill={CARD_TINTS[index % 4]}
          stroke={ring}
          strokeWidth={state === 'plain' ? 1.6 : 3}
        />
        <circle
          cx={width / 2}
          cy="1"
          r="4.4"
          fill={CARD_EDGES[index % 4]}
          stroke="#fff"
          strokeWidth="1.3"
        />
        {!slim && (
          <>
            <circle
              cx={narrow ? width / 2 : 17}
              cy={narrow ? 13 : height / 2}
              r={narrow ? 10.5 : 12.5}
              fill="#fff"
              opacity="0.75"
            />
            <Icon
              kind={job.icon}
              cx={narrow ? width / 2 : 17}
              cy={narrow ? 13 : height / 2}
              s={narrow ? 0.7 : 0.82}
              color={CARD_EDGES[index % 4]}
            />
          </>
        )}
        <text
          fontSize={
            slim
              ? fitSize(lines, 10, width - 8)
              : narrow
                ? 9.6
                : // A long word such as “photograph” shrinks to stay on its card.
                  fitSize(lines, 10, width - 38)
          }
          fontWeight="700"
          fill={ink}
          textAnchor={narrow || slim ? 'middle' : undefined}
        >
          {lines.map((line, i) => (
            <tspan
              key={i}
              x={narrow || slim ? width / 2 : 33}
              y={
                slim
                  ? height / 2 + 4.5
                  : narrow
                    ? lines.length > 1
                      ? height - 16 + i * 11
                      : height - 9
                    : height / 2 + (i - (lines.length - 1) / 2) * 11.5 + 3.6
              }
            >
              {line}
            </tspan>
          ))}
        </text>
        {state === 'solved' && <Tick x={width - 3} y={3} r={7.5} />}
      </g>
    </g>
  );
}

/* ---------------- the weekly diary board ---------------- */

interface CellBox {
  readonly slot: number;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly cx: number;
  readonly cy: number;
}

function cellsOf(x: number, y: number, w: number, h: number): CellBox[] {
  const innerX = x + 6;
  const colW = (w - 12) / 3;
  const rowY = y + 25;
  const rowH = (h - 31) / 2;
  return [1, 2, 3, 4, 5, 6].map((slot) => {
    const col = Math.floor((slot - 1) / 2);
    const row = (slot - 1) % 2;
    const cx = innerX + col * colW;
    const cy = rowY + row * rowH;
    return {
      slot,
      x: cx,
      y: cy,
      w: colW,
      h: rowH,
      cx: cx + colW / 2,
      cy: cy + rowH / 2,
    };
  });
}

function Board({
  x,
  y,
  w,
  h,
  onCell,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  onCell?: (slot: number) => void;
  children: (cells: CellBox[]) => ReactNode;
}) {
  const cells = cellsOf(x, y, w, h);
  return (
    <g>
      <rect
        x={x + 3}
        y={y + 4}
        width={w}
        height={h}
        rx="9"
        fill="#0b1b28"
        opacity="0.18"
      />
      <rect x={x} y={y} width={w} height={h} rx="9" fill={tealDark} />
      <rect
        x={x + 5}
        y={y + 5}
        width={w - 10}
        height={h - 10}
        rx="6"
        fill="#fdf6e3"
      />
      {[1, 3, 5].map((slot) => (
        <text
          key={slot}
          x={cells[slot - 1].cx}
          y={y + 19}
          textAnchor="middle"
          fontFamily={SERIF}
          fontSize="13.5"
          fontWeight="700"
          letterSpacing="1"
          fill={tealDark}
        >
          {shortDay(slot)}
        </text>
      ))}
      {cells.map((cell) => (
        <g key={cell.slot}>
          <rect
            x={cell.x + 2}
            y={cell.y + 2}
            width={cell.w - 4}
            height={cell.h - 4}
            rx="5"
            fill={cell.slot % 2 ? '#fffdf6' : '#f7ead2'}
            stroke="#e0d0aa"
            onClick={onCell ? () => onCell(cell.slot) : undefined}
            style={onCell ? { cursor: 'pointer' } : undefined}
          />
          {cell.slot <= 2 && (
            <text
              x={cell.x + 7}
              y={cell.y + 13}
              fontSize="9.2"
              fontWeight="800"
              letterSpacing="1.1"
              fill="#75663f"
              pointerEvents="none"
            >
              {halfDay(cell.slot).toUpperCase()}
            </text>
          )}
          {cell.slot % 2 ? (
            <g pointerEvents="none">
              <circle
                cx={cell.x + cell.w - 11}
                cy={cell.y + 10}
                r="4"
                fill="#ffd970"
                stroke="#e3a72f"
              />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <path
                  key={a}
                  d={`M${cell.x + cell.w - 11 + Math.cos((a * Math.PI) / 180) * 5.6} ${cell.y + 10 + Math.sin((a * Math.PI) / 180) * 5.6} l${Math.cos((a * Math.PI) / 180) * 2.6} ${Math.sin((a * Math.PI) / 180) * 2.6}`}
                  stroke="#e3a72f"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ))}
            </g>
          ) : (
            <path
              d={`M${cell.x + cell.w - 7} ${cell.y + 5} a5.4 5.4 0 1 0 3.4 9.4 a6.4 6.4 0 1 1 -3.4 -9.4z`}
              fill="#e8a24b"
              pointerEvents="none"
            />
          )}
        </g>
      ))}
      {/* the lunch line between morning and afternoon */}
      <line
        x1={x + 8}
        x2={x + w - 8}
        y1={cells[0].y + cells[0].h}
        y2={cells[0].y + cells[0].h}
        stroke={mustard}
        strokeWidth="2"
        strokeDasharray="6 5"
        pointerEvents="none"
      />
      {children(cells)}
    </g>
  );
}

type DiaryData = Extract<PressData, { mode: 'diary' }>;
type ReplyData = Extract<PressData, { mode: 'reply' }>;
type SequenceData = Extract<PressData, { mode: 'sequence' }>;

function DiaryScene({ data, props }: { data: DiaryData; props: SceneProps }) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const fault = tested ? pressFault(props.level, setup) : null;
  const [selected, setSelected] = useState<number | null>(null);
  const slots = data.jobs.map((_, i) => Number(setup[`job${i + 1}`]));
  const noteH = noteHeight(data.notes, 140);
  const board = { x: 164, y: 54, w: 304, h: 178 };
  const cells = cellsOf(board.x, board.y, board.w, board.h);
  const centreOf = (i: number) => {
    const cell = cells[slots[i] - 1];
    const stack = slots.filter((s) => s === slots[i]);
    const at =
      stack.indexOf(slots[i]) === -1
        ? 0
        : slots.slice(0, i + 1).filter((s) => s === slots[i]).length - 1;
    return {
      x: cell.cx,
      y:
        cell.cy +
        (stack.length > 1 ? 3 : 6) +
        (at - (stack.length - 1) / 2) * (stack.length > 2 ? 18 : 28),
      stack: stack.length,
    };
  };
  const status = solved
    ? `Clipping added: the ${data.clipping}.`
    : tested
      ? 'The newsroom stopped — check the highlighted card.'
      : selected !== null
        ? `Tap a square for “${data.jobs[selected].short}”.`
        : 'Tap a card, then tap its square in the diary.';
  return (
    <g>
      <NoteCard x={12} y={54} width={140} notes={data.notes} />
      {232 - (62 + noteH) >= 48 ? (
        <FrontPage
          x={18}
          y={62 + noteH}
          width={128}
          height={232 - (62 + noteH)}
          clipping={data.clipping}
          solved={solved}
        />
      ) : 62 + noteH + 17 <= 234 ? (
        <g transform={`rotate(-1 82 ${70 + noteH})`}>
          <rect
            x="18"
            y={62 + noteH}
            width="128"
            height="17"
            rx="4"
            fill={solved ? '#e2f0dc' : paper}
            stroke={solved ? green : '#c9b48c'}
            strokeDasharray={solved ? undefined : '5 4'}
          />
          <text
            x="82"
            y={74 + noteH}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill={solved ? '#1f5c33' : '#75663f'}
          >
            {`clipping: the ${data.clipping}`}
          </text>
          {solved && <Tick x={140} y={66 + noteH} r={7} />}
        </g>
      ) : null}
      <Board
        {...board}
        onCell={
          solved || selected === null
            ? undefined
            : (slot) => {
                onSet(`job${selected + 1}`, String(slot));
                setSelected(null);
              }
        }
      >
        {(boardCells) => (
          <g>
            {supported &&
              data.jobs.slice(1).map((_, i) => {
                const from = centreOf(i);
                const to = centreOf(i + 1);
                return (
                  <path
                    key={i}
                    className="cp-march"
                    d={`M${from.x} ${from.y - 20} Q${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 44} ${to.x} ${to.y - 20}`}
                    fill="none"
                    stroke={teal}
                    strokeWidth="2.4"
                    strokeDasharray="6 5"
                    markerEnd="none"
                  />
                );
              })}
            {data.jobs.map((job, i) => {
              const centre = centreOf(i);
              const cardW = 88;
              const cardH = centre.stack > 2 ? 17 : centre.stack > 1 ? 26 : 36;
              const state = solved
                ? 'solved'
                : fault === `job${i + 1}` ||
                    (fault?.startsWith('double:') &&
                      slots[i] === Number(fault.slice(7)))
                  ? 'fault'
                  : selected === i
                    ? 'selected'
                    : 'plain';
              return (
                <JobCard
                  key={job.label}
                  job={job}
                  index={i}
                  x={centre.x - cardW / 2}
                  y={centre.y - cardH / 2}
                  width={cardW}
                  height={cardH}
                  state={state}
                  onClick={
                    solved
                      ? undefined
                      : () => setSelected(selected === i ? null : i)
                  }
                />
              );
            })}
            {fault?.startsWith('double:') &&
              (() => {
                const cell = boardCells[Number(fault.slice(7)) - 1];
                return (
                  <g>
                    <rect
                      x={cell.x + 2}
                      y={cell.y + 2}
                      width={cell.w - 4}
                      height={cell.h - 4}
                      rx="5"
                      fill="none"
                      stroke={miss}
                      strokeWidth="3"
                      className="cp-pulse"
                    />
                    <Tab
                      x={cell.cx}
                      y={cell.y + cell.h + 2}
                      text="two jobs, one slot"
                      fill={miss}
                      size={9.5}
                    />
                  </g>
                );
              })()}
          </g>
        )}
      </Board>
      {solved && <Confetti />}
      <StatusPill
        text={status}
        tone={solved ? 'good' : tested ? 'miss' : 'plain'}
      />
    </g>
  );
}

/* ---------------- reply: invitation, both diaries, message tray ---------------- */

function ReplyScene({
  data,
  props,
  id,
}: {
  data: ReplyData;
  props: SceneProps;
  id: string;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const fault = tested ? pressFault(props.level, setup) : null;
  const period = Number(setup.period);
  const board = { x: 176, y: 54, w: 292, h: 118 };
  const cells = cellsOf(board.x, board.y, board.w, board.h);
  const invitedCell = cells[data.invited - 1];
  const sentences = replySentences(data, setup);
  const parts = ['opening', 'reason', 'closing'] as const;
  const cycle = (part: (typeof parts)[number]) => {
    if (solved) return;
    if (part === 'opening')
      onSet('opening', setup.opening === 'accept' ? 'decline' : 'accept');
    else if (part === 'closing')
      onSet('closing', setup.closing === 'confirm' ? 'suggest' : 'confirm');
    else
      onSet(
        'reason',
        setup.reason === 'free'
          ? 'first'
          : setup.reason === 'first'
            ? 'second'
            : 'free',
      );
  };
  // Wrap the reply by words, remembering which sentence each word belongs to.
  const tokens = sentences.flatMap((sentence, part) =>
    sentence.split(' ').map((word) => ({ word, part })),
  );
  const lines: { word: string; part: number }[][] = [[]];
  let length = 0;
  for (const token of tokens) {
    if (length && length + token.word.length + 1 > 47) {
      lines.push([]);
      length = 0;
    }
    lines[lines.length - 1].push(token);
    length += token.word.length + 1;
  }
  const status = solved
    ? `Clipping added: the ${data.clipping}.`
    : tested
      ? fault === 'period'
        ? 'The newsroom stopped — check the pinned time.'
        : 'The newsroom stopped — check the highlighted sentence.'
      : 'Tap a sentence to change it; tap a square for the time.';
  return (
    <g>
      {/* invitation envelope */}
      <g transform="rotate(-1.4 86 97)">
        <rect
          x="15"
          y="58"
          width="148"
          height="86"
          rx="5"
          fill="#0b1b28"
          opacity="0.16"
        />
        <rect
          x="12"
          y="54"
          width="148"
          height="86"
          rx="5"
          fill={paper}
          stroke="#d8c9a3"
        />
        <path
          d="M12 59 L86 96 L160 59"
          fill="none"
          stroke="#e0d0aa"
          strokeWidth="2"
        />
        <rect
          x="133"
          y="57"
          width="21"
          height="21"
          rx="2"
          fill="#fbe0d8"
          stroke={coral}
          strokeDasharray="3 2"
        />
        <Icon kind="share" cx={143.5} cy={67.5} s={0.64} color={coral} />
        <Tab
          x={52}
          y={66}
          text={data.guest}
          fill={coral}
          size={10}
          padding={6}
        />
        <text
          fontSize={fitSize(
            wrap(data.invitation, data.invitation.length > 80 ? 28 : 23),
            data.invitation.length > 80 ? 9.6 : 10.8,
            134,
          )}
          fontWeight="600"
          fill={ink}
        >
          {wrap(data.invitation, data.invitation.length > 80 ? 28 : 23).map(
            (line, i) => (
              <tspan
                key={i}
                x="22"
                y={data.invitation.length > 80 ? 90 + i * 11.6 : 92 + i * 13.6}
              >
                {line}
              </tspan>
            ),
          )}
        </text>
      </g>
      {/* two chairs: the second unfolds when the meeting is settled */}
      <line
        x1="10"
        y1="232"
        x2="168"
        y2="232"
        stroke="#c9a86a"
        strokeWidth="2.4"
      />
      <Person x={36} y={232} s={0.92} dress={teal} />
      <ChairDrawing x={82} y={232} s={0.95} />
      {solved ? (
        <g className="cp-pop">
          <ChairDrawing x={122} y={232} s={0.95} />
          <Person x={150} y={232} s={0.92} dress={coral} cap flip />
          <Tick x={122} y={182} r={8} />
        </g>
      ) : (
        <g>
          <ChairDrawing x={122} y={232} s={0.95} ghost />
          <text
            x="122"
            y="186"
            textAnchor="middle"
            fontSize="15"
            fontWeight="800"
            fill="#9a8f7a"
          >
            ?
          </text>
          <Person x={152} y={232} s={0.92} dress="#c98d7a" cap flip />
        </g>
      )}
      <Board
        {...board}
        onCell={solved ? undefined : (slot) => onSet('period', String(slot))}
      >
        {(boardCells) => (
          <g>
            {supported && (
              <path
                className="cp-march"
                d={`M160 84 Q${(160 + invitedCell.cx) / 2} 78 ${invitedCell.cx} ${invitedCell.y + 6}`}
                fill="none"
                stroke={mustard}
                strokeWidth="2.6"
                strokeDasharray="6 5"
              />
            )}
            {boardCells.map((cell) => {
              const job = data.jobs.find((item) => item.slot === cell.slot);
              const opening = data.openings.includes(cell.slot);
              const invited = cell.slot === data.invited;
              const masked =
                data.deadline !== undefined && cell.slot >= data.deadline;
              return (
                <g key={cell.slot} pointerEvents="none">
                  {masked && (
                    <rect
                      x={cell.x + 2}
                      y={cell.y + 2}
                      width={cell.w - 4}
                      height={cell.h - 4}
                      rx="5"
                      fill={`url(#${id}-hatch)`}
                      opacity={supported ? 0.95 : 0.55}
                    />
                  )}
                  {job && (
                    <g>
                      <rect
                        x={cell.x + 6}
                        y={cell.y + 16}
                        width={cell.w - 12}
                        height={cell.h - 21}
                        rx="4"
                        fill={`url(#${id}-hatch)`}
                        stroke="#a98f5f"
                      />
                      <Icon
                        kind={job.icon}
                        cx={cell.x + 19}
                        cy={cell.cy + 5}
                        s={0.66}
                        color="#7c6440"
                      />
                      <text
                        fontSize={fitSize(wrap(job.short, 10), 9, cell.w - 40)}
                        fontWeight="700"
                        fill="#5d4a2a"
                      >
                        {wrap(job.short, 10)
                          .slice(0, 2)
                          .map((line, i) => (
                            <tspan
                              key={i}
                              x={cell.x + 31}
                              y={cell.cy + 2 + i * 10.5}
                            >
                              {line}
                            </tspan>
                          ))}
                      </text>
                    </g>
                  )}
                  {opening && (
                    <Star
                      x={
                        job && cell.slot > 2
                          ? cell.x + 13
                          : cell.x + cell.w - 13
                      }
                      y={job ? cell.y + 11 : cell.y + cell.h - 11}
                      s={0.9}
                    />
                  )}
                  {invited && (
                    <g>
                      <rect
                        x={cell.x + 2}
                        y={cell.y + 2}
                        width={cell.w - 4}
                        height={cell.h - 4}
                        rx="5"
                        fill="none"
                        stroke={mustard}
                        strokeWidth="3"
                      />
                      <Tab
                        x={cell.cx + (cell.slot <= 2 ? 18 : 0)}
                        y={cell.slot <= 2 ? cell.y + cell.h + 2 : cell.y + 3}
                        text="invited"
                        fill={mustard}
                        color={ink}
                        size={9}
                      />
                    </g>
                  )}
                  {masked && (
                    <Tab
                      x={cell.cx}
                      y={cell.y + cell.h - 4}
                      text="handover"
                      fill="#6b5a44"
                      size={9}
                    />
                  )}
                </g>
              );
            })}
            {/* the reply pin, sliding to the chosen period */}
            <g
              transform={`translate(${data.jobs.some((job) => job.slot === period) ? cells[period - 1].x + 17 : cells[period - 1].cx} ${cells[period - 1].y + cells[period - 1].h - 6})`}
              className="ls-game-slide"
              pointerEvents="none"
            >
              <g className={fault === 'period' ? 'ls-game-wobble' : 'cp-bob'}>
                <ellipse
                  cx="0"
                  cy="2"
                  rx="9"
                  ry="3"
                  fill="#0b1b28"
                  opacity="0.22"
                />
                <path
                  d="M0 0 C-11 -12 -11 -26 0 -26 C11 -26 11 -12 0 0z"
                  fill={solved ? green : fault === 'period' ? miss : coral}
                  stroke="#fff"
                  strokeWidth="1.8"
                />
                <circle cx="0" cy="-17" r="5" fill="#fff" />
                <path
                  d="M-2.6 -17 h5.2 M0 -19.6 v5.2"
                  stroke={ink}
                  strokeWidth="1.4"
                />
              </g>
            </g>
          </g>
        )}
      </Board>
      {/* legend */}
      <g fontSize="10" fontWeight="700" fill="#5d4a2a">
        <rect
          x="180"
          y="176"
          width="16"
          height="10"
          rx="2"
          fill={`url(#${id}-hatch)`}
          stroke="#a98f5f"
        />
        <text x="200" y="185">
          your job
        </text>
        <Star x={262} y={181} s={0.85} />
        <text
          x="273"
          y="185"
        >{`${data.guest.replace('The ', '')} can meet`}</text>
        <path
          d="M386 187 C379 179 379 171 386 171 C393 171 393 179 386 187z"
          fill={coral}
        />
        <text x="396" y="185">
          your reply time
        </text>
      </g>
      {/* message tray */}
      <g>
        <rect x="176" y="190" width="292" height="44" rx="8" fill={tealDark} />
        <rect x="180" y="194" width="284" height="36" rx="6" fill={paper} />
        <path d="M196 190 l6 -9 l7 9z" fill={tealDark} />
        <text
          fontSize={fitSize(
            lines.map((line) => line.map(({ word }) => word).join(' ')),
            lines.length > 2 ? 10.5 : 11.5,
            264,
          )}
          fontWeight="600"
          xmlSpace="preserve"
        >
          {lines.map((line, li) => (
            <tspan
              key={li}
              x="190"
              y={
                lines.length > 2
                  ? 204.5 + li * 11.5
                  : 216 - (lines.length - 1) * 6.5 + li * 13
              }
            >
              {line.map((token, ti) => {
                const part = parts[token.part];
                const bad = fault === part;
                return (
                  <tspan
                    key={ti}
                    fill={solved ? '#1f5c33' : bad ? miss : ink}
                    fontWeight={bad || solved ? '800' : '600'}
                    textDecoration={bad ? 'underline' : undefined}
                    onClick={() => cycle(part)}
                    style={solved ? undefined : { cursor: 'pointer' }}
                  >
                    {`${token.word} `}
                  </tspan>
                );
              })}
            </tspan>
          ))}
        </text>
      </g>
      {solved && <Confetti />}
      <StatusPill
        text={status}
        tone={solved ? 'good' : tested ? 'miss' : 'plain'}
      />
    </g>
  );
}

/* ---------------- sequence: four printing stations ---------------- */

function Roller({
  x,
  y,
  r,
  spinning,
  flip = false,
}: {
  x: number;
  y: number;
  r: number;
  spinning: boolean;
  flip?: boolean;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={r}
        fill="#5b6670"
        stroke="#39424a"
        strokeWidth="2"
      />
      <g
        className={spinning ? 'cp-spin' : undefined}
        style={flip ? { animationDirection: 'reverse' } : undefined}
      >
        {[0, 60, 120].map((a) => (
          <path
            key={a}
            d={`M${x - Math.cos((a * Math.PI) / 180) * (r - 2)} ${y - Math.sin((a * Math.PI) / 180) * (r - 2)} L${x + Math.cos((a * Math.PI) / 180) * (r - 2)} ${y + Math.sin((a * Math.PI) / 180) * (r - 2)}`}
            stroke="#c7d0d6"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
        <circle cx={x + r - 4} cy={y} r="2.4" fill={mustard} />
      </g>
      <circle cx={x} cy={y} r="3.4" fill="#39424a" stroke="#c7d0d6" />
    </g>
  );
}

function SequenceScene({
  data,
  props,
}: {
  data: SequenceData;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const fault = tested ? pressFault(props.level, setup) : null;
  const [selected, setSelected] = useState<number | null>(null);
  const stations = data.cards.map((_, i) => Number(setup[`card${'ABCD'[i]}`]));
  const noteH = noteHeight(data.notes, 132);
  const stationX = (station: number) => 158 + (station - 1) * 79;
  const cardCentre = (i: number) => {
    const station = stations[i];
    const stack = stations.filter((s) => s === station);
    const at = stations.slice(0, i + 1).filter((s) => s === station).length - 1;
    return {
      x: stationX(station) + 36,
      y: (stack.length > 1 ? 153 : 150) + (at - (stack.length - 1) / 2) * 20,
      stack: stack.length,
    };
  };
  const ruleFault = fault?.startsWith('rule:') ? Number(fault.slice(5)) : null;
  const collision = fault?.startsWith('collision:')
    ? Number(fault.slice(10))
    : null;
  const run = stationOrder(data, setup)
    .map(({ card, station }) => `${station} ${card.short}`)
    .join('  →  ');
  const status = solved
    ? `Clipping added: the ${data.clipping}.`
    : tested
      ? 'The line stopped — check the highlighted jobs.'
      : selected !== null
        ? `Tap a station for “${data.cards[selected].short}”.`
        : 'Tap a job card, then tap its station.';
  return (
    <g>
      <NoteCard x={12} y={54} width={132} notes={data.notes} />
      <FrontPage
        x={16}
        y={60 + noteH}
        width={124}
        height={Math.max(44, 232 - (60 + noteH))}
        clipping={data.clipping}
        solved={solved}
      />
      {/* station machines */}
      {[1, 2, 3, 4].map((station) => {
        const x = stationX(station);
        const empty = !stations.includes(station);
        const bad = collision === station;
        return (
          <g key={station}>
            <rect
              x={x + 3}
              y="64"
              width="72"
              height="122"
              rx="9"
              fill="#0b1b28"
              opacity="0.18"
            />
            <rect
              x={x}
              y="60"
              width="72"
              height="122"
              rx="9"
              fill={bad ? '#8c3a2c' : tealDark}
              stroke={bad ? miss : tealDark}
              strokeWidth={bad ? 3 : 1}
              onClick={
                solved || selected === null
                  ? undefined
                  : () => {
                      onSet(`card${'ABCD'[selected]}`, String(station));
                      setSelected(null);
                    }
              }
              style={
                !solved && selected !== null ? { cursor: 'pointer' } : undefined
              }
            />
            <rect
              x={x + 5}
              y="65"
              width="62"
              height="112"
              rx="6"
              fill="#e9f0ee"
            />
            <circle
              cx={x + 62}
              cy="74"
              r="4.6"
              fill={solved ? green : bad ? miss : mustard}
              stroke="#fff"
              strokeWidth="1.4"
              className={bad ? 'cp-pulse' : undefined}
            />
            <Tab
              x={x + 36}
              y={76}
              text={`Station ${station}`}
              fill={ink}
              size={10}
              padding={6}
            />
            <Roller x={x + 22} y={102} r={13} spinning={solved} />
            <Roller x={x + 50} y={102} r={13} spinning={solved} flip />
            <path
              d={`M${x + 10} 116 h52`}
              stroke="#9fb3ad"
              strokeWidth="3"
              strokeDasharray="5 4"
              className={solved ? 'cp-march' : undefined}
            />
            {empty && (
              <g pointerEvents="none">
                <rect
                  x={x + 8}
                  y="128"
                  width="56"
                  height="42"
                  rx="6"
                  fill="none"
                  stroke="#9fb3ad"
                  strokeDasharray="5 4"
                />
                <text
                  x={x + 36}
                  y="153"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#566f68"
                >
                  empty
                </text>
              </g>
            )}
            {bad && (
              <Tab x={x + 36} y={58} text="two jobs" fill={miss} size={9.5} />
            )}
            {station < 4 && (
              <path
                d={`M${x + 73} 121 l6 0 M${x + 75} 116 l6 5 l-6 5`}
                stroke={tealDark}
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
      {/* conveyor belt */}
      <g>
        <rect x="152" y="186" width="322" height="15" rx="7" fill="#39424a" />
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            d={`M${164 + i * 25} 189 l7 4.5 l-7 4.5`}
            fill="none"
            stroke={solved ? '#ffd970' : '#7d8a92'}
            strokeWidth="2.4"
            strokeLinecap="round"
            className={solved ? 'cp-bob' : undefined}
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
        {[168, 458].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="193.5"
            r="5.5"
            fill="#5b6670"
            stroke="#c7d0d6"
          />
        ))}
      </g>
      {solved && (
        <g className="cp-sheet">
          <g transform="rotate(-3 435 193)">
            <rect
              x="410"
              y="187"
              width="50"
              height="13"
              rx="2"
              fill="#fffdf6"
              stroke="#c9b48c"
            />
            <rect x="414" y="190" width="8" height="7" fill={teal} />
            <path
              d="M425 191 h31 M425 195 h23"
              stroke="#86795d"
              strokeWidth="2"
            />
          </g>
        </g>
      )}
      {/* dependency arrows in the support view, and the broken link on a miss */}
      {supported &&
        data.rules.map(([earlier, later], i) => {
          const from = cardCentre(earlier);
          const to = cardCentre(later);
          return (
            <g key={i} pointerEvents="none">
              <path
                className="cp-march"
                d={`M${from.x} ${from.y - 26} Q${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 62} ${to.x} ${to.y - 26}`}
                fill="none"
                stroke={teal}
                strokeWidth="2.4"
                strokeDasharray="6 5"
              />
              <circle cx={to.x} cy={to.y - 26} r="3.4" fill={teal} />
            </g>
          );
        })}
      {ruleFault !== null &&
        (() => {
          const [earlier, later] = data.rules[ruleFault];
          const from = cardCentre(later);
          const to = cardCentre(earlier);
          return (
            <g pointerEvents="none">
              <path
                d={`M${from.x} ${from.y - 28} Q${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 66} ${to.x} ${to.y - 28}`}
                fill="none"
                stroke={miss}
                strokeWidth="2.6"
                strokeDasharray="5 4"
              />
              <g
                transform={`translate(${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 58})`}
              >
                <circle r="8" fill={miss} stroke="#fff" strokeWidth="1.6" />
                <path
                  d="M-3.6 -3.6 L3.6 3.6 M3.6 -3.6 L-3.6 3.6"
                  stroke="#fff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>
            </g>
          );
        })()}
      {/* job cards riding the stations */}
      {data.cards.map((card, i) => {
        const centre = cardCentre(i);
        const cardW = centre.stack > 1 ? 72 : 64;
        const cardH = centre.stack > 1 ? 18 : 44;
        const inBrokenRule =
          ruleFault !== null && data.rules[ruleFault].includes(i);
        const state = solved
          ? 'solved'
          : inBrokenRule || collision === stations[i]
            ? 'fault'
            : selected === i
              ? 'selected'
              : 'plain';
        return (
          <JobCard
            key={card.label}
            job={card}
            index={i}
            x={centre.x - cardW / 2}
            y={centre.y - cardH / 2}
            width={cardW}
            height={cardH}
            state={state}
            onClick={
              solved ? undefined : () => setSelected(selected === i ? null : i)
            }
          />
        );
      })}
      {/* run order strip */}
      <g>
        <rect x="152" y="206" width="322" height="28" rx="8" fill={tealDark} />
        <text
          x="164"
          y="224"
          fontSize={run.length > 52 ? '9.3' : '10.5'}
          textLength={run.length > 60 ? 298 : undefined}
          lengthAdjust="spacingAndGlyphs"
          fontWeight="700"
          fill="#fff"
        >
          <tspan fill="#ffd970">Run: </tspan>
          {run}
        </text>
      </g>
      {solved && <Confetti />}
      <StatusPill
        text={status}
        tone={solved ? 'good' : tested ? 'miss' : 'plain'}
      />
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('press');
  const data = pressData(props.level);
  return (
    <>
      <PressStyle />
      <Backdrop id={id} desk={data.desk} />
      {data.mode === 'diary' && <DiaryScene data={data} props={props} />}
      {data.mode === 'reply' && (
        <ReplyScene data={data} props={props} id={id} />
      )}
      {data.mode === 'sequence' && <SequenceScene data={data} props={props} />}
    </>
  );
}

/* ---------------- 3D: the newsroom tabletop ---------------- */

const FLOOR = -0.95;
const DESK_TOP = -0.12;
const WALL_Z = -1.7;
const CARD_COLOURS = ['#dff0ee', '#fbeecb', '#fbe0d8', '#e2f0dc'];

/** An arched courtyard window on the back wall. */
function window3(x: number): Solid[] {
  const solids: Solid[] = [
    box3([x, 0.72, WALL_Z + 0.03], [0.92, 1.7, 0.05], '#bfe3ef', {
      glow: 0.45,
      rough: 0.9,
    }),
    disc3([x, 1.57, WALL_Z + 0.03], 0.92, 0.05, '#bfe3ef', {
      glow: 0.45,
      turn: [0, 90, 0],
    }),
    box3([x - 0.49, 0.72, WALL_Z + 0.05], [0.07, 1.78, 0.07], tealDark),
    box3([x + 0.49, 0.72, WALL_Z + 0.05], [0.07, 1.78, 0.07], tealDark),
    box3([x, 0.72, WALL_Z + 0.05], [0.045, 1.7, 0.06], tealDark),
    box3([x, 0.85, WALL_Z + 0.05], [0.92, 0.045, 0.06], tealDark),
    ball3([x + 0.24, 1.28, WALL_Z + 0.07], 0.24, '#ffd970', { glow: 0.8 }),
    ball3([x - 0.2, 0.42, WALL_Z + 0.07], 0.52, '#7fb069', { rough: 0.9 }),
    ball3([x + 0.18, 0.28, WALL_Z + 0.07], 0.4, '#5d9c59', { rough: 0.9 }),
    box3([x, -0.16, WALL_Z + 0.09], [1.08, 0.06, 0.16], '#c98d54'),
  ];
  return solids;
}

/** The diary board on the wall, with cards or blocks in their slots. */
function board3(
  data: DiaryData | ReplyData,
  setup: SceneProps['setup'],
  solved: boolean,
): Solid[] {
  const solids: Solid[] = [
    box3([0, 0.62, WALL_Z + 0.08], [2.5, 1.62, 0.07], tealDark, { rough: 0.6 }),
    box3([0, 0.62, WALL_Z + 0.12], [2.36, 1.48, 0.03], '#fdf6e3', {
      rough: 0.9,
    }),
  ];
  const cellX = (slot: number) => -0.78 + Math.floor((slot - 1) / 2) * 0.78;
  const cellY = (slot: number) => (slot % 2 ? 0.88 : 0.3);
  for (let slot = 1; slot <= 6; slot += 1) {
    solids.push(
      box3(
        [cellX(slot), cellY(slot), WALL_Z + 0.145],
        [0.7, 0.5, 0.015],
        slot % 2 ? '#fffdf6' : '#f7ead2',
        { rough: 0.95 },
      ),
    );
    if (slot % 2)
      solids.push(
        box3([cellX(slot), 1.27, WALL_Z + 0.145], [0.52, 0.09, 0.015], teal),
      );
  }
  solids.push(box3([0, 0.59, WALL_Z + 0.15], [2.3, 0.025, 0.015], mustard));
  if (data.mode === 'diary') {
    data.jobs.forEach((job, i) => {
      const slot = Number(setup[`job${i + 1}`]);
      const stack = data.jobs.filter(
        (_, j) => Number(setup[`job${j + 1}`]) === slot,
      ).length;
      const at =
        data.jobs
          .slice(0, i + 1)
          .filter((_, j) => Number(setup[`job${j + 1}`]) === slot).length - 1;
      solids.push(
        box3(
          [
            cellX(slot) + (at - (stack - 1) / 2) * 0.05,
            cellY(slot) - 0.03 + (at - (stack - 1) / 2) * 0.09,
            WALL_Z + 0.19 + at * 0.012,
          ],
          [0.58, 0.3, 0.025],
          CARD_COLOURS[i % 4],
          { rough: 0.85, glow: solved ? 0.18 : 0 },
        ),
        ball3(
          [cellX(slot), cellY(slot) + 0.13, WALL_Z + 0.21 + at * 0.012],
          0.055,
          CARD_EDGES[i % 4],
        ),
      );
    });
  } else {
    data.jobs.forEach((job) => {
      solids.push(
        box3(
          [cellX(job.slot), cellY(job.slot) - 0.04, WALL_Z + 0.17],
          [0.6, 0.32, 0.02],
          '#c9b48c',
          { rough: 0.95 },
        ),
      );
    });
    data.openings.forEach((slot) => {
      solids.push(
        ball3(
          [cellX(slot) + 0.26, cellY(slot) - 0.16, WALL_Z + 0.19],
          0.07,
          mustard,
          {
            glow: 0.35,
          },
        ),
      );
    });
    // Gold frame round the invited square.
    const ix = cellX(data.invited);
    const iy = cellY(data.invited);
    solids.push(
      box3([ix, iy + 0.26, WALL_Z + 0.17], [0.74, 0.035, 0.02], mustard),
      box3([ix, iy - 0.26, WALL_Z + 0.17], [0.74, 0.035, 0.02], mustard),
      box3([ix - 0.36, iy, WALL_Z + 0.17], [0.035, 0.54, 0.02], mustard),
      box3([ix + 0.36, iy, WALL_Z + 0.17], [0.035, 0.54, 0.02], mustard),
    );
    // The reply pin in the chosen period.
    const period = Number(setup.period);
    solids.push(
      ball3(
        [cellX(period), cellY(period) - 0.1, WALL_Z + 0.3],
        0.17,
        solved ? green : coral,
        { glow: 0.25 },
      ),
      {
        shape: 'cone',
        at: [cellX(period), cellY(period) - 0.27, WALL_Z + 0.3],
        size: [0.11, 0.2, 0.11],
        color: solved ? green : coral,
        turn: [0, 180, 0],
      },
      ball3(
        [cellX(period), cellY(period) - 0.1, WALL_Z + 0.39],
        0.07,
        '#ffffff',
      ),
    );
  }
  return solids;
}

/** One printing station with rollers, for the sequence tabletop. */
function station3(x: number, solved: boolean): Solid[] {
  const y = DESK_TOP;
  return [
    box3([x, y + 0.34, -0.55], [0.62, 0.68, 0.5], tealDark, { rough: 0.55 }),
    box3([x, y + 0.36, -0.28], [0.52, 0.56, 0.03], '#e9f0ee', { rough: 0.8 }),
    disc3([x - 0.14, y + 0.5, -0.24], 0.24, 0.07, '#5b6670', {
      metal: true,
      turn: [0, 90, 0],
    }),
    disc3([x + 0.14, y + 0.5, -0.24], 0.24, 0.07, '#5b6670', {
      metal: true,
      turn: [0, 90, 0],
    }),
    ball3([x + 0.24, y + 0.64, -0.26], 0.06, solved ? green : mustard, {
      glow: 0.5,
    }),
    box3([x, y + 0.03, -0.55], [0.68, 0.06, 0.58], '#39424a', { metal: true }),
  ];
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = pressData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    ...planks(7.4, 4.6, ['#b98a5a', '#a87a4e'], 10, FLOOR).map((plank) => ({
      ...plank,
      at: [plank.at[0], plank.at[1], plank.at[2] - 0.2] as const,
    })),
    box3([0, 0.85, WALL_Z - 0.06], [7.4, 3.6, 0.1], '#f3ddba', { rough: 0.95 }),
    box3([0, FLOOR + 0.42, WALL_Z + 0.01], [7.4, 0.84, 0.05], teal, {
      rough: 0.8,
    }),
    box3([0, FLOOR + 0.86, WALL_Z + 0.03], [7.4, 0.05, 0.08], '#c98d54'),
    ...window3(-2.45),
    ...window3(2.45),
    // Masthead board above the apparatus.
    box3([0, 1.78, WALL_Z + 0.06], [2.7, 0.42, 0.05], ink, { rough: 0.7 }),
    box3([0, 1.78, WALL_Z + 0.1], [2.52, 0.3, 0.02], paper, { rough: 0.9 }),
    ...Array.from({ length: 9 }, (_, i) =>
      box3([-0.96 + i * 0.24, 1.78, WALL_Z + 0.12], [0.13, 0.17, 0.012], ink),
    ),
    // Bunting across the top corners.
    ...[0, 1].flatMap((side) =>
      Array.from({ length: 6 }, (_, i) => {
        const x = (side ? 1.75 : -3.35) + i * 0.32;
        const y = 2.18 - Math.sin(((i + 0.5) / 6) * Math.PI) * 0.16;
        return pennant(
          [x, y, WALL_Z + 0.22],
          0.17,
          [coral, mustard, teal][i % 3],
        );
      }),
    ),
    // The big desk, chairs and a lamp.
    ...place(
      table({
        width: 3.4,
        depth: 1.25,
        height: DESK_TOP - FLOOR,
        top: '#a8744a',
        legs: '#7b4f2e',
      }),
      [0, FLOOR, 0.25],
    ),
    ...chair([-1.15, FLOOR, 1.15], '#8a5a36', 180),
    ...chair([0.15, FLOOR, 1.2], '#8a5a36', 168),
    ...(solved || data.mode !== 'reply'
      ? chair([1.35, FLOOR, 1.15], '#8a5a36', 192)
      : []),
    ...lamp([-1.95, DESK_TOP, 0.55], 0.52, teal),
    // Shelves of paper and books on the left.
    ...place(
      shelves([0, FLOOR, 0], 1.15, 1.8, 3, '#8a5a36'),
      [-3.05, 0, -0.7],
      90,
    ),
    ...Array.from({ length: 9 }, (_, i) =>
      box3(
        [-3.02, FLOOR + 0.32 + Math.floor(i / 3) * 0.6, -1.05 + (i % 3) * 0.34],
        [0.3, 0.42, 0.09],
        [coral, teal, mustard, green][i % 4],
        { rough: 0.85 },
      ),
    ),
    // A potted plant by the right window.
    disc3([2.9, FLOOR + 0.18, -0.55], 0.42, 0.36, '#b8452f', { taper: 0.75 }),
    stick(
      [2.9, FLOOR + 0.34, -0.55],
      [2.9, FLOOR + 0.95, -0.55],
      0.035,
      '#5d7a3a',
    ),
    ball3([2.9, FLOOR + 1.18, -0.55], 0.62, '#5d9c59', { rough: 0.95 }),
    ball3([2.66, FLOOR + 0.98, -0.48], 0.42, '#7fb069', { rough: 0.95 }),
    ball3([3.14, FLOOR + 1.02, -0.62], 0.44, '#4e8a4c', { rough: 0.95 }),
    // Paper stacks, ink bottles and pencils on the desk.
    ...[-1.45, 1.55].flatMap((x) =>
      [0, 1, 2].map((i) =>
        box3(
          [x + i * 0.015, DESK_TOP + 0.018 + i * 0.032, 0.62],
          [0.52, 0.03, 0.38],
          i === 2 ? paper : '#e9dfc9',
          { rough: 0.95, turn: [i % 2 ? 4 : -4, 0] },
        ),
      ),
    ),
    disc3([1.95, DESK_TOP + 0.06, 0.1], 0.11, 0.12, '#33415c', { rough: 0.35 }),
    disc3([-1.7, DESK_TOP + 0.05, -0.05], 0.09, 0.1, coral, { rough: 0.4 }),
    stick(
      [-0.6, DESK_TOP + 0.03, 0.72],
      [-0.25, DESK_TOP + 0.03, 0.6],
      0.022,
      mustard,
    ),
    stick(
      [0.75, DESK_TOP + 0.03, 0.7],
      [1.05, DESK_TOP + 0.03, 0.78],
      0.022,
      coral,
    ),
    // The front page on the desk, filling in once the clipping lands.
    box3([-1.05, DESK_TOP + 0.015, 0.35], [0.62, 0.02, 0.82], '#fffdf6', {
      rough: 0.95,
      turn: [7, 0],
    }),
    box3([-1.05, DESK_TOP + 0.032, 0.08], [0.5, 0.012, 0.09], ink, {
      turn: [7, 0],
    }),
    ...(solved
      ? [
          box3([-1.12, DESK_TOP + 0.032, 0.38], [0.4, 0.012, 0.34], '#cfe6f2', {
            glow: 0.25,
            turn: [7, 0],
          }),
          ball3([-0.9, DESK_TOP + 0.05, 0.3], 0.11, '#ffd970', { glow: 0.5 }),
          ...ring3([-1.05, 0.35], 0.46, DESK_TOP + 0.05, green, {
            segments: 14,
            width: 0.02,
            glow: 0.3,
          }),
        ]
      : [
          box3(
            [-1.05, DESK_TOP + 0.028, 0.38],
            [0.44, 0.008, 0.36],
            '#e9dfc9',
            {
              rough: 0.95,
              turn: [7, 0],
            },
          ),
        ]),
  ];

  if (data.mode === 'sequence') {
    const stationX = (station: number) => -1.23 + (station - 1) * 0.82;
    for (let station = 1; station <= 4; station += 1)
      solids.push(...station3(stationX(station), solved));
    // Conveyor belt with chevrons in front of the stations.
    solids.push(
      box3([0, DESK_TOP + 0.045, 0.02], [3.3, 0.07, 0.34], '#39424a', {
        metal: true,
        rough: 0.45,
      }),
    );
    for (let i = 0; i < 11; i += 1)
      solids.push(
        box3(
          [-1.45 + i * 0.29, DESK_TOP + 0.09, 0.02],
          [0.13, 0.018, 0.05],
          solved ? '#ffd970' : '#7d8a92',
          {
            turn: [32, 0],
            glow: solved ? 0.3 : 0,
          },
        ),
      );
    // Job cards standing at their stations.
    data.cards.forEach((card, i) => {
      const station = Number(setup[`card${'ABCD'[i]}`]);
      const stack = data.cards.filter(
        (_, j) => Number(setup[`card${'ABCD'[j]}`]) === station,
      ).length;
      const at =
        data.cards
          .slice(0, i + 1)
          .filter((_, j) => Number(setup[`card${'ABCD'[j]}`]) === station)
          .length - 1;
      solids.push(
        box3(
          [
            stationX(station) + (at - (stack - 1) / 2) * 0.07,
            DESK_TOP + 0.24 + (at - (stack - 1) / 2) * 0.05,
            -0.2 + at * 0.035,
          ],
          [0.46, 0.34, 0.025],
          CARD_COLOURS[i % 4],
          { rough: 0.85, glow: solved ? 0.18 : 0 },
        ),
        ball3(
          [stationX(station), DESK_TOP + 0.43, -0.18 + at * 0.035],
          0.055,
          CARD_EDGES[i % 4],
        ),
      );
    });
    if (solved)
      solids.push(
        box3([1.62, DESK_TOP + 0.16, 0.02], [0.55, 0.02, 0.4], '#fffdf6', {
          glow: 0.3,
          turn: [-6, 0, 4],
        }),
      );
    // Note pinned on the wall behind the line.
    solids.push(
      box3([-2.15, 0.95, WALL_Z + 0.1], [0.78, 1.0, 0.03], paper, {
        rough: 0.95,
        turn: [0, 0, -2],
      }),
      ball3([-2.15, 1.42, WALL_Z + 0.14], 0.07, coral),
      ...[0, 1, 2, 3].map((i) =>
        box3(
          [-2.15, 1.18 - i * 0.18, WALL_Z + 0.125],
          [0.58 - i * 0.07, 0.035, 0.012],
          '#b9ac8e',
        ),
      ),
    );
  } else {
    solids.push(...board3(data, setup, solved));
    // Note or invitation pinned beside the board.
    solids.push(
      box3([-2.05, 0.72, WALL_Z + 0.1], [0.82, 1.06, 0.03], paper, {
        rough: 0.95,
        turn: [0, 0, 2],
      }),
      ball3([-2.05, 1.22, WALL_Z + 0.14], 0.07, coral),
      ...[0, 1, 2, 3].map((i) =>
        box3(
          [-2.05, 0.98 - i * 0.18, WALL_Z + 0.125],
          [0.62 - i * 0.06, 0.035, 0.012],
          '#b9ac8e',
        ),
      ),
    );
    if (data.mode === 'reply')
      solids.push(
        box3([2.0, 0.55, WALL_Z + 0.1], [0.9, 0.62, 0.03], paper, {
          rough: 0.95,
          turn: [0, 0, -3],
        }),
        box3([2.0, 0.78, WALL_Z + 0.125], [0.7, 0.04, 0.012], coral),
        box3([2.0, 0.58, WALL_Z + 0.125], [0.62, 0.035, 0.012], '#b9ac8e'),
        box3([2.0, 0.4, WALL_Z + 0.125], [0.5, 0.035, 0.012], '#b9ac8e'),
      );
  }

  // Paper confetti hanging in the air once the desk is solved.
  if (solved)
    for (let i = 0; i < 14; i += 1)
      solids.push(
        box3(
          [
            -1.9 + ((i * 53) % 38) / 10,
            0.9 + ((i * 29) % 10) / 12,
            -0.4 + ((i * 17) % 8) / 10,
          ],
          [0.09, 0.012, 0.055],
          [coral, mustard, teal, green][i % 4],
          { turn: [i * 37, i * 23, i * 51], glow: 0.15 },
        ),
      );

  return {
    solids,
    focus: [0, 0.35, -0.35],
    distance: 5.1,
    sky: '#f7e3bc',
    horizon: '#fdeed3',
    lighting: 'day',
    shadowSpan: 3.4,
    sun: [2.6, 4.2, 3.2],
    lamps: [
      {
        at: [-1.95, DESK_TOP + 0.55, 0.55],
        color: '#ffd9a0',
        power: 1.1,
        reach: 2.4,
      },
      {
        at: [2.45, 1.1, WALL_Z + 0.7],
        color: '#ffe8bc',
        power: 1.3,
        reach: 3,
      },
    ],
  };
}
