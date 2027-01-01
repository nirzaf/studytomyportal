import { deepen } from '../contrast';
import { useEffect, useState, type ReactNode } from 'react';
import {
  BUGS,
  deliveredEnergy,
  EATEN_BY,
  FEEDS_ON,
  BUG_NAMES,
  HUNTERS,
  HUNTER_NAMES,
  PLANTS,
  PLANT_NAMES,
  PLANT_RATES,
  primaryEnergy,
  roofData,
  secondaryEnergy,
  terraceEnergy,
  type Bug,
  type Hunter,
  type Plant,
  type RoofData,
} from '@studytomy/game-engine/last-green-roof';
import type { Model3D, Solid } from '../three-d/model';
import {
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, stick } from './grade7-props';

/*
 * The Last Green Roof: a lush library rooftop above scaffolded shops.
 * Nine species, each with its own silhouette, texture and label. Thread
 * arrows run from food to feeder; the terrace pyramid folds in labelled
 * bands; refuge routes are tested against single-species closures.
 */

const ink = '#1e3320';
const paper = '#fffaf0';
const leaf = '#3e8e4f';
const deepLeaf = '#256b38';
const soil = '#5a4230';
const brass = '#b7862f';
const coral = '#c2410c';
const sky1 = '#bfe6f2';
const PLANT_COLOUR: Readonly<Record<Plant, string>> = {
  bean: '#7db35a',
  grass: '#4fae62',
  vine: '#2f7d5b',
};
const BUG_COLOUR: Readonly<Record<Bug, string>> = {
  spot: '#d97b4f',
  coil: '#8a6bb5',
  pip: '#4f8fb5',
};
const HUNTER_COLOUR: Readonly<Record<Hunter, string>> = {
  amber: '#e0a32e',
  jet: '#2b2b33',
  mist: '#aebfd0',
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/* ---------- species drawings, centred on the origin, about 56 × 44 ---------- */

function PlantArt({ plant, scale = 1 }: { plant: Plant; scale?: number }) {
  if (plant === 'bean')
    return (
      <g transform={`scale(${scale})`}>
        <path
          d="M0 20 q-2 -18 0 -34"
          stroke={deepLeaf}
          strokeWidth="3.4"
          fill="none"
        />
        {[-16, 0, 16].map((x, i) => (
          <g
            key={x}
            transform={`translate(${x} ${-6 + (i % 2) * 8}) rotate(${x * 0.7})`}
          >
            <path
              d="M0 -16 q7 14 0 30 q-7 -16 0 -30"
              fill="#8fce6a"
              stroke={deepLeaf}
              strokeWidth="1.8"
            />
            {[-8, 0, 8].map((y) => (
              <circle
                key={y}
                cx="0"
                cy={y}
                r="3.4"
                fill="#e8f5c8"
                stroke={deepLeaf}
                strokeWidth="0.9"
              />
            ))}
          </g>
        ))}
        <ellipse
          cx="-18"
          cy="-14"
          rx="11"
          ry="6"
          fill={leaf}
          transform="rotate(-28 -18 -14)"
        />
        <ellipse
          cx="19"
          cy="-18"
          rx="11"
          ry="6"
          fill={leaf}
          transform="rotate(24 19 -18)"
        />
      </g>
    );
  if (plant === 'grass')
    return (
      <g transform={`scale(${scale})`} strokeLinecap="round" fill="none">
        {[-20, -13, -6, 0, 7, 14, 21].map((x, i) => (
          <path
            key={x}
            d={`M${x} 20 q${x * 0.35} -22 ${x * 0.8} ${-34 - (i % 3) * 5}`}
            stroke={i % 2 ? '#57b96a' : deepLeaf}
            strokeWidth="3.6"
          />
        ))}
        {[-13, 0, 14].map((x) => (
          <g
            key={x}
            transform={`translate(${x * 1.55} -38)`}
            fill="#d9c26a"
            stroke="#a8892e"
            strokeWidth="0.8"
          >
            <ellipse rx="3" ry="6" />
            <ellipse cx="-4" cy="3" rx="2.6" ry="5" transform="rotate(-24)" />
            <ellipse cx="4" cy="3" rx="2.6" ry="5" transform="rotate(24)" />
          </g>
        ))}
      </g>
    );
  return (
    <g transform={`scale(${scale})`}>
      <path
        d="M-22 20 q4 -26 20 -30 q18 -4 22 8 q3 10 -7 12 q-9 2 -9 -7"
        fill="none"
        stroke="#5a4632"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      {[
        [-16, -2, -30],
        [-2, -14, 12],
        [14, -18, 40],
        [20, 2, 70],
        [-8, 8, -55],
      ].map(([x, y, r], i) => (
        <path
          key={i}
          d="M0 -11 q10 4 8 13 q-9 6 -16 0 q-2 -9 8 -13"
          fill={i % 2 ? '#3f9e6e' : '#2f7d5b'}
          stroke={deepLeaf}
          strokeWidth="1.4"
          transform={`translate(${x} ${y}) rotate(${r})`}
        />
      ))}
      <circle cx="8" cy="6" r="4" fill="#7a4a8c" />
      <circle cx="15" cy="11" r="3.4" fill="#9668ab" />
    </g>
  );
}

function BugArt({ bug, scale = 1 }: { bug: Bug; scale?: number }) {
  const legs = [-14, 0, 14].map((x) => (
    <g key={x} stroke="#33261a" strokeWidth="2.4" strokeLinecap="round">
      <path d={`M${x - 4} 8 l-9 9`} />
      <path d={`M${x + 4} 8 l9 9`} />
    </g>
  ));
  if (bug === 'spot')
    return (
      <g transform={`scale(${scale})`}>
        {legs}
        <ellipse
          rx="21"
          ry="16"
          fill="#e08a52"
          stroke="#8c4a24"
          strokeWidth="2"
        />
        <path d="M0 -16 v32" stroke="#8c4a24" strokeWidth="2" />
        {[
          [-10, -6],
          [9, -8],
          [-7, 6],
          [11, 5],
          [0, -11],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r="4.4"
              fill="#fff3e0"
              stroke="#8c4a24"
              strokeWidth="1.2"
            />
            <circle cx={x} cy={y} r="1.5" fill="#8c4a24" />
          </g>
        ))}
        <circle cx="0" cy="-19" r="6" fill="#8c4a24" />
        <path
          d="M-3 -24 q-6 -7 -11 -7 M3 -24 q6 -7 11 -7"
          stroke="#33261a"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  if (bug === 'coil')
    return (
      <g transform={`scale(${scale})`}>
        {legs}
        <path
          d="M18 10 a19 15 0 1 1 -6 -24 a13 10.5 0 1 0 4 17 a7.5 6 0 1 1 -2.5 -9.5"
          fill="none"
          stroke="#8a6bb5"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M18 10 a19 15 0 1 1 -6 -24 a13 10.5 0 1 0 4 17"
          fill="none"
          stroke="#c4aee0"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="2 7"
        />
        <circle cx="19" cy="12" r="6.4" fill="#5e4485" />
        <path
          d="M22 7 q7 -6 12 -5 M23 12 q8 -1 12 3"
          stroke="#33261a"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="21" cy="10" r="1.7" fill="#fff" />
      </g>
    );
  return (
    <g transform={`scale(${scale})`}>
      {legs}
      <path
        d="M0 -24 q15 12 13 26 q-2 13 -13 15 q-11 -2 -13 -15 q-2 -14 13 -26"
        fill="#5da3c9"
        stroke="#2e5f7d"
        strokeWidth="2"
      />
      <path
        d="M0 -24 q4 18 0 41"
        stroke="#2e5f7d"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M-9 -4 q9 6 18 0 M-10 7 q10 6 20 0"
        stroke="#bfe0f2"
        strokeWidth="2.4"
        fill="none"
      />
      <circle cx="0" cy="-26" r="5.4" fill="#2e5f7d" />
      <path
        d="M-2 -31 q-3 -8 -9 -10 M2 -31 q3 -8 9 -10"
        stroke="#33261a"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function HunterArt({ hunter, scale = 1 }: { hunter: Hunter; scale?: number }) {
  const colour = HUNTER_COLOUR[hunter];
  return (
    <g transform={`scale(${scale})`}>
      {/* Wings: amber solid, jet swept, mist translucent */}
      {hunter === 'amber' && (
        <g fill="#f2c14e" stroke="#a8741a" strokeWidth="1.6" opacity="0.95">
          <ellipse
            cx="-19"
            cy="-8"
            rx="17"
            ry="8"
            transform="rotate(-32 -19 -8)"
          />
          <ellipse
            cx="19"
            cy="-8"
            rx="17"
            ry="8"
            transform="rotate(32 19 -8)"
          />
          <ellipse
            cx="-15"
            cy="6"
            rx="12"
            ry="6"
            transform="rotate(-14 -15 6)"
          />
          <ellipse cx="15" cy="6" rx="12" ry="6" transform="rotate(14 15 6)" />
        </g>
      )}
      {hunter === 'jet' && (
        <g fill="#454552" stroke="#17171d" strokeWidth="1.6">
          <path d="M-4 -6 L-34 -20 L-12 4 Z" />
          <path d="M4 -6 L34 -20 L12 4 Z" />
        </g>
      )}
      {hunter === 'mist' && (
        <g fill="#dfe9f2" stroke="#8fa5ba" strokeWidth="1.4" opacity="0.72">
          <ellipse
            cx="-18"
            cy="-6"
            rx="18"
            ry="9"
            transform="rotate(-24 -18 -6)"
          />
          <ellipse
            cx="18"
            cy="-6"
            rx="18"
            ry="9"
            transform="rotate(24 18 -6)"
          />
          <ellipse
            cx="-13"
            cy="8"
            rx="12"
            ry="6.4"
            transform="rotate(-10 -13 8)"
          />
          <ellipse
            cx="13"
            cy="8"
            rx="12"
            ry="6.4"
            transform="rotate(10 13 8)"
          />
        </g>
      )}
      {[-11, 0, 11].map((x) => (
        <g key={x} stroke="#2a2118" strokeWidth="2.4" strokeLinecap="round">
          <path d={`M${x - 3} 10 l-8 10`} />
          <path d={`M${x + 3} 10 l8 10`} />
        </g>
      ))}
      <ellipse
        rx="10"
        ry="17"
        fill={colour}
        stroke="#2a2118"
        strokeWidth="1.8"
      />
      <path
        d="M-9 -4 h18 M-10 4 h20 M-8 11 h16"
        stroke="#00000055"
        strokeWidth="2.2"
      />
      <circle
        cx="0"
        cy="-20"
        r="7"
        fill={colour}
        stroke="#2a2118"
        strokeWidth="1.8"
      />
      <circle cx="-3" cy="-21" r="1.9" fill="#17110c" />
      <circle cx="3" cy="-21" r="1.9" fill="#17110c" />
      <path
        d="M-4 -26 q-7 -8 -13 -8 M4 -26 q7 -8 13 -8"
        stroke="#2a2118"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-3 -14 l-4 7 M3 -14 l4 7"
        stroke="#2a2118"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </g>
  );
}

function Yumi({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="36" rx="13" ry="3.5" fill="#000" opacity="0.25" />
      <path d="M-9 36 L-6 8 L6 8 L10 36 Z" fill="#b8573f" />
      <path d="M-6 8 L6 8 L7 22 L-7 22 Z" fill="#cf6f4e" />
      <path
        d="M-7 12 q-10 4 -12 13"
        stroke="#b8573f"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M7 12 q10 2 14 -5"
        stroke="#b8573f"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r="7.5" fill="#e0aa7e" />
      <path
        d="M-11 -3 a11 8 0 0 1 22 0 Z"
        fill="#e8c86a"
        stroke="#b89a3a"
        strokeWidth="1.4"
      />
      <ellipse
        cx="0"
        cy="-3"
        rx="13"
        ry="3"
        fill="#e8c86a"
        stroke="#b89a3a"
        strokeWidth="1.2"
      />
      <rect
        x="-16"
        y="18"
        width="18"
        height="14"
        rx="1.5"
        fill={paper}
        stroke={brass}
        strokeWidth="1.4"
        transform="rotate(-7 -7 25)"
      />
      <path
        d="M-13 23 q5 -4 10 0 M-13 27 q5 -4 10 0"
        stroke={leaf}
        strokeWidth="1.4"
        fill="none"
      />
      {lit && <circle cx="21" cy="5" r="8" fill="#ffd166" opacity="0.4" />}
      <circle
        cx="21"
        cy="5"
        r="3.4"
        fill={lit ? '#ffd166' : '#c9a35c'}
        stroke="#8a5a1d"
      />
    </g>
  );
}

function Backdrop({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky1} />
          <stop offset="0.65" stopColor="#e6f4e4" />
          <stop offset="1" stopColor="#fdf3d8" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="1" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-roof`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6b4a" />
          <stop offset="1" stopColor="#6e5138" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      <circle cx="446" cy="30" r="34" fill={`url(#${id}-sun)`} />
      <circle
        cx="446"
        cy="30"
        r="13"
        fill="#ffdf7e"
        stroke="#e0b13c"
        strokeWidth="2"
      />
      {[
        [70, 26],
        [190, 16],
        [330, 30],
      ].map(([x, y], i) => (
        <g key={i} fill="#ffffff" opacity="0.85">
          <ellipse cx={x} cy={y} rx="26" ry="8" />
          <ellipse cx={x + 16} cy={y - 5} rx="17" ry="7" />
        </g>
      ))}
      {/* Scaffolded neighbouring shops */}
      {[0, 428].map((x) => (
        <g key={x}>
          <rect x={x} y="96" width="52" height="164" fill="#9aa3ab" />
          {list(5).map((i) => (
            <g key={i}>
              <rect
                x={x + 7}
                y={110 + i * 30}
                width="15"
                height="18"
                fill="#6e7a84"
              />
              <rect
                x={x + 30}
                y={110 + i * 30}
                width="15"
                height="18"
                fill="#7d8a94"
              />
            </g>
          ))}
          <path
            d={`M${x + 2} 96 v164 M${x + 26} 96 v164 M${x + 50} 96 v164 M${x} 130 h52 M${x} 180 h52 M${x} 230 h52`}
            stroke="#c47b35"
            strokeWidth="2.6"
          />
          <path
            d={`M${x + 2} 130 L${x + 50} 180 M${x + 50} 130 L${x + 2} 180`}
            stroke="#c47b35"
            strokeWidth="1.6"
            opacity="0.8"
          />
        </g>
      ))}
      {/* Library building and roof deck */}
      <rect x="52" y="226" width="376" height="34" fill="#a8573f" />
      {list(8).map((i) => (
        <rect
          key={i}
          x={68 + i * 46}
          y="234"
          width="26"
          height="20"
          rx="9"
          fill="#ffe9b0"
          stroke="#7c3c28"
          strokeWidth="1.6"
        />
      ))}
      <rect
        x="44"
        y="216"
        width="392"
        height="12"
        rx="3"
        fill={`url(#${id}-roof)`}
        stroke="#4a3520"
        strokeWidth="1.6"
      />
      {list(16).map((i) => (
        <line
          key={i}
          x1={56 + i * 24}
          y1="218"
          x2={56 + i * 24}
          y2="226"
          stroke="#4a3520"
          strokeWidth="1.4"
          opacity="0.6"
        />
      ))}
      {/* Roof greenery spilling over the edges */}
      {list(13).map((i) => (
        <circle
          key={i}
          cx={62 + i * 30}
          cy={214 + (i % 3) * 3}
          r={9 + (i % 4) * 2}
          fill={i % 2 ? leaf : deepLeaf}
          opacity="0.9"
        />
      ))}
      {children}
    </>
  );
}

/** A selectable species card with art and label. */
function SpeciesCard({
  x,
  y,
  label,
  selected,
  dimmed = false,
  onPick,
  children,
  accent,
}: {
  x: number;
  y: number;
  label: string;
  selected: boolean;
  dimmed?: boolean;
  onPick?: () => void;
  children: ReactNode;
  accent: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(.88 .73)`}>
      <Shadow dx={3} dy={4} opacity={selected ? 0.3 : 0.16}>
        <rect x="-44" y="-34" width="88" height="72" rx="10" />
      </Shadow>
      <rect
        x="-44"
        y="-34"
        width="88"
        height="72"
        rx="10"
        // A closed species keeps a solid card, so its name can still be read.
        fill={dimmed ? '#e3dfd2' : selected ? '#fffdf4' : '#f4ecd8'}
        stroke={dimmed ? '#8b8574' : selected ? accent : '#c9b489'}
        strokeWidth={selected ? 3.4 : 1.6}
        strokeDasharray={dimmed ? '5 4' : undefined}
      />
      {selected && (
        <circle
          cx="36"
          cy="-26"
          r="8"
          fill={accent}
          stroke="#fff"
          strokeWidth="2"
        />
      )}
      {selected && (
        <path
          d="M32.5 -26 l2.6 2.6 l4.6 -5"
          stroke="#fff"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      )}
      <g transform="translate(0 -4)" opacity={dimmed ? 0.35 : 1}>
        {children}
      </g>
      <text
        y="32"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="800"
        fill={ink}
      >
        {label}
      </text>
      {onPick && (
        <rect
          className="ls-game-touch"
          x="-47"
          y="-37"
          width="94"
          height="78"
          fill="transparent"
          onClick={onPick}
        />
      )}
    </g>
  );
}

function ThreadArrow({
  from,
  to,
  up,
  colour,
  dashed = false,
}: {
  from: readonly [number, number];
  to: readonly [number, number];
  up: boolean;
  colour: string;
  dashed?: boolean;
}) {
  const [x1, y1] = up ? from : to;
  const [x2, y2] = up ? to : from;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <path
        d={`M${from[0]} ${from[1]} Q${mx + 16} ${my} ${to[0]} ${to[1]}`}
        fill="none"
        stroke={colour}
        strokeWidth="3.4"
        strokeDasharray={dashed ? '7 5' : undefined}
        strokeLinecap="round"
      />
      <path
        d="M-5 -6 L8 0 L-5 6 Z"
        data-roof="arrowhead"
        fill={colour}
        transform={`translate(${mx + 8} ${my}) rotate(${angle})`}
      />
    </g>
  );
}

const TIER_X = [128, 240, 352];

function ThreadScene({
  data,
  props,
}: {
  data: Extract<RoofData, { mode: 'thread' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const plant = setup.plant as Plant;
  const bug = setup.bug as Bug;
  const hunter = setup.hunter as Hunter;
  const up = setup.arrows === 'up';
  const plantPos: [number, number] = [TIER_X[PLANTS.indexOf(plant)], 206];
  const bugPos: [number, number] = [TIER_X[BUGS.indexOf(bug)], 131];
  const hunterPos: [number, number] = [TIER_X[HUNTERS.indexOf(hunter)], 58];
  return (
    <g>
      {/* Tier shelves */}
      {[58, 131, 206].map((y) => (
        <g key={y}>
          <rect
            x="66"
            y={y + 28}
            width="348"
            height="7"
            rx="3"
            fill="#7a5a38"
          />
          <rect
            x="66"
            y={y + 28}
            width="348"
            height="2.6"
            rx="1.3"
            fill="#a97a48"
          />
        </g>
      ))}
      <Tab
        x={240}
        y={14}
        text={`THREAD · ${data.place} · ${PLANT_NAMES[data.plant]} → ${HUNTER_NAMES[data.hunter]}`}
        fill={deepLeaf}
        size={10.5}
      />
      {supported && (
        <Tab x={240} y={250} text="food → feeder" fill={brass} size={9.5} />
      )}
      <ThreadArrow
        from={[plantPos[0], plantPos[1] - 25]}
        to={[bugPos[0], bugPos[1] + 28]}
        up={up}
        colour={leaf}
      />
      <ThreadArrow
        from={[bugPos[0], bugPos[1] - 25]}
        to={[hunterPos[0], hunterPos[1] + 28]}
        up={up}
        colour="#c47b35"
      />
      {HUNTERS.map((h, i) => (
        <SpeciesCard
          key={h}
          x={TIER_X[i]}
          y={58}
          label={HUNTER_NAMES[h]}
          accent={HUNTER_COLOUR[h]}
          selected={hunter === h}
          onPick={() => !solved && onSet('hunter', h)}
        >
          <HunterArt hunter={h} scale={0.82} />
        </SpeciesCard>
      ))}
      {BUGS.map((b, i) => (
        <SpeciesCard
          key={b}
          x={TIER_X[i]}
          y={131}
          label={BUG_NAMES[b]}
          accent={BUG_COLOUR[b]}
          selected={bug === b}
          onPick={() => !solved && onSet('bug', b)}
        >
          <BugArt bug={b} scale={0.82} />
        </SpeciesCard>
      ))}
      {PLANTS.map((p, i) => (
        <SpeciesCard
          key={p}
          x={TIER_X[i]}
          y={206}
          label={PLANT_NAMES[p]}
          accent={PLANT_COLOUR[p]}
          selected={plant === p}
          onPick={() => !solved && onSet('plant', p)}
        >
          <PlantArt plant={p} scale={0.82} />
        </SpeciesCard>
      ))}
      {data.blocked && (
        <Tab x={83} y={249} text="Bean → Spot closed" fill={coral} size={9.5} />
      )}
      {/* Arrow direction switch */}
      <g transform="translate(452 128)">
        {(['up', 'down'] as const).map((dir, i) => (
          <g key={dir} transform={`translate(0 ${(i - 0.5) * 52})`}>
            <rect
              x="-21"
              y="-22"
              width="42"
              height="44"
              rx="9"
              fill={(up ? 'up' : 'down') === dir ? deepLeaf : paper}
              stroke={brass}
              strokeWidth="1.8"
            />
            <path
              d={
                dir === 'up'
                  ? 'M0 12 L0 -10 M-7 -3 L0 -13 L7 -3'
                  : 'M0 -12 L0 10 M-7 3 L0 13 L7 3'
              }
              stroke={(up ? 'up' : 'down') === dir ? '#fff' : ink}
              strokeWidth="3.4"
              fill="none"
              strokeLinecap="round"
            />
            <rect
              className="ls-game-touch"
              x="-24"
              y="-25"
              width="48"
              height="50"
              fill="transparent"
              onClick={() => !solved && onSet('arrows', dir)}
            />
          </g>
        ))}
        <Tab x={0} y={-59} text="arrows" fill={deepLeaf} size={9} />
      </g>
      <Yumi x={34} y={196} lit={solved} />
    </g>
  );
}

function TerraceScene({
  data,
  props,
}: {
  data: Extract<RoofData, { mode: 'terrace' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const area = Number(setup.area);
  const blocks = Number(setup.blocks);
  const energy = terraceEnergy(data, area);
  const primary = primaryEnergy(energy);
  const secondary = secondaryEnergy(energy);
  return (
    <g>
      <Tab
        x={240}
        y={16}
        text={`TERRACE · ${data.place} · target ${data.target} kJ/year at the top`}
        fill={deepLeaf}
        size={10.5}
      />
      {/* Growing beds: fixed bed plus clickable new squares */}
      <g transform="translate(66 62)">
        <Tab
          x={82}
          y={data.fixed ? -29 : -16}
          text={
            data.fixed
              ? `fixed ${PLANT_NAMES[data.fixed.plant]} + new ${PLANT_NAMES[data.plant]}`
              : `new ${PLANT_NAMES[data.plant]} bed`
          }
          fill={soil}
          size={9.5}
        />
        {data.fixed &&
          list(data.fixed.area).map((i) => (
            <g key={`fixed-${i}`} transform={`translate(${i * 42} 0)`}>
              <rect
                x="-19"
                y="-19"
                width="38"
                height="38"
                rx="5"
                fill={soil}
                stroke="#33220f"
                strokeWidth="2"
              />
              <path
                d="M-19 -19 L19 19 M19 -19 L-19 19"
                stroke="#ffffff33"
                strokeWidth="5"
              />
              <g transform="translate(0 2) scale(0.52)">
                <PlantArt plant={data.fixed!.plant} />
              </g>
            </g>
          ))}
        {list(6).map((i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const planted = i < area;
          return (
            <g key={i} transform={`translate(${col * 46} ${52 + row * 48})`}>
              <rect
                x="-21"
                y="-21"
                width="42"
                height="42"
                rx="6"
                fill={planted ? soil : '#d8c69c'}
                stroke={planted ? '#33220f' : brass}
                strokeWidth="2"
                strokeDasharray={planted ? undefined : '5 4'}
              />
              {planted ? (
                <g transform="translate(0 3) scale(0.58)">
                  <PlantArt plant={data.plant} />
                </g>
              ) : (
                <text
                  y="6"
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="800"
                  fill="#5f4d2c"
                >
                  +
                </text>
              )}
              <rect
                className="ls-game-touch"
                x="-24"
                y="-24"
                width="48"
                height="48"
                fill="transparent"
                onClick={() => !solved && onSet('area', i + 1)}
              />
            </g>
          );
        })}
        <Tab
          x={46}
          y={166}
          text={`${area} m² new · ${PLANT_RATES[data.plant].toLocaleString('en-GB')} kJ/m²/year`}
          fill={soil}
          size={9.5}
        />
        {data.fixed && (
          <Tab
            x={46}
            y={184}
            text={`+ fixed ${data.fixed.area} m² ${PLANT_NAMES[data.fixed.plant]}`}
            fill={soil}
            size={9}
          />
        )}
      </g>
      {/* Folding energy pyramid */}
      <g transform="translate(268 44)">
        <Tab
          x={84}
          y={-9}
          text="10% per transfer in this model"
          fill={brass}
          size={9.5}
        />
        {/* Secondary band */}
        <g transform="translate(84 19)">
          <rect
            x={-26}
            y="-15"
            width={52}
            height="30"
            rx="6"
            fill={secondary === data.target ? '#e0a32e' : '#c9b489'}
            stroke="#8a5a1d"
            strokeWidth="2.2"
          />
          <g transform="translate(0 -2) scale(0.5)">
            <HunterArt hunter="jet" />
          </g>
          <Tab
            x={0}
            y={28}
            text={`secondary ${secondary.toLocaleString('en-GB')} kJ/year`}
            fill="#8a5a1d"
            size={9.5}
          />
        </g>
        {/* Primary band as clickable 100 kJ blocks */}
        <g transform="translate(84 86)">
          {list(30).map((i) => {
            const col = i % 10;
            const row = Math.floor(i / 10);
            const filled = i < blocks;
            return (
              <g
                key={i}
                transform={`translate(${(col - 4.5) * 19} ${(row - 1) * 19})`}
              >
                <rect
                  x="-8.5"
                  y="-8.5"
                  width="17"
                  height="17"
                  rx="3.5"
                  fill={filled ? '#5da3c9' : '#e8dfc8'}
                  stroke={filled ? '#2e5f7d' : '#c9b489'}
                  strokeWidth="1.5"
                />
                {filled && <circle r="3" fill="#dff1fb" />}
                <rect
                  className="ls-game-touch"
                  x="-10"
                  y="-10"
                  width="20"
                  height="20"
                  fill="transparent"
                  onClick={() => !solved && onSet('blocks', i + 1)}
                />
              </g>
            );
          })}
          <Tab
            x={0}
            y={46}
            text={`primary band ${blocks} × 100 = ${(blocks * 100).toLocaleString('en-GB')} kJ/year`}
            fill="#2e5f7d"
            size={9.5}
          />
          {supported && (
            <Tab
              x={-229}
              y={72}
              text={`Bed · ${primary.toLocaleString('en-GB')} kJ/year`}
              fill={coral}
              size={9.5}
            />
          )}
        </g>
        {/* Producer band */}
        <g transform="translate(84 168)">
          <rect
            x={-94}
            y="-16"
            width={188}
            height="32"
            rx="6"
            fill={deepen(PLANT_COLOUR[data.plant])}
            stroke={deepLeaf}
            strokeWidth="2.2"
          />
          <g transform="translate(-52 2) scale(0.5)">
            <PlantArt plant={data.plant} />
          </g>
          <text
            x="16"
            y="5"
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="800"
            fill="#fff"
          >
            {energy.toLocaleString('en-GB')} kJ/year
          </text>
          <Tab
            x={0}
            y={30}
            text="producers · diagram not to scale"
            fill={deepLeaf}
            size={8.5}
          />
        </g>
        <path
          d="M84 140 v10"
          stroke={brass}
          strokeWidth="3"
          strokeDasharray="2 5"
          strokeLinecap="round"
        />
      </g>
      <Yumi x={34} y={196} lit={solved} />
    </g>
  );
}

function RouteColumn({
  x,
  plant,
  bug,
  hunter,
  area,
  label,
  dimPlant,
  dimBug,
  colour,
}: {
  x: number;
  plant: Plant;
  bug: Bug;
  hunter: Hunter;
  area: number;
  label: string;
  dimPlant: boolean;
  dimBug: boolean;
  colour: string;
}) {
  const delivered = deliveredEnergy(plant, bug, hunter, area);
  return (
    <g>
      <Tab x={x} y={33} text={label} fill={colour} size={10} />
      <ThreadArrow
        from={[x, 181]}
        to={[x, 164]}
        up
        colour={leaf}
        dashed={!FEEDS_ON[plant].includes(bug)}
      />
      <ThreadArrow
        from={[x, 111]}
        to={[x, 95]}
        up
        colour="#c47b35"
        dashed={!EATEN_BY[bug].includes(hunter)}
      />
      <SpeciesCard
        x={x}
        y={67}
        label={HUNTER_NAMES[hunter]}
        accent={HUNTER_COLOUR[hunter]}
        selected={false}
      >
        <HunterArt hunter={hunter} scale={0.72} />
      </SpeciesCard>
      <SpeciesCard
        x={x}
        y={136}
        label={BUG_NAMES[bug]}
        accent={BUG_COLOUR[bug]}
        selected={false}
        dimmed={dimBug}
      >
        <BugArt bug={bug} scale={0.72} />
      </SpeciesCard>
      <SpeciesCard
        x={x}
        y={206}
        label={`${PLANT_NAMES[plant]} · ${area} m²`}
        accent={PLANT_COLOUR[plant]}
        selected={false}
        dimmed={dimPlant}
      >
        <PlantArt plant={plant} scale={0.72} />
      </SpeciesCard>
      <Tab
        x={x}
        y={246}
        text={
          delivered ? `${delivered} kJ/year alone` : 'Missing link · 0 kJ/year'
        }
        fill={colour}
        size={9.5}
      />
    </g>
  );
}

function RefugeScene({
  data,
  props,
  reduced,
}: {
  data: Extract<RoofData, { mode: 'refuge' }>;
  props: SceneProps;
  reduced: boolean;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const plant = setup.plant as Plant;
  const bug = setup.bug as Bug;
  const area = Number(setup.area);
  const sharedPlant = plant === data.existing.plant;
  const sharedBug = bug === data.existing.bug;
  const showClosure =
    (sharedPlant || sharedBug) && (supported || (tested && !solved));
  const isFinale = props.level.id === 'last-green-roof-l8';
  const seats = isFinale ? 6 - area : 0;
  return (
    <g>
      <RouteColumn
        x={118}
        plant={data.existing.plant}
        bug={data.existing.bug}
        hunter={data.hunter}
        area={data.existing.area}
        label="existing route"
        dimPlant={showClosure && sharedPlant}
        dimBug={showClosure && sharedBug}
        colour={soil}
      />
      <RouteColumn
        x={300}
        plant={plant}
        bug={bug}
        hunter={data.hunter}
        area={area}
        label="your new route"
        dimPlant={showClosure && sharedPlant}
        dimBug={showClosure && sharedBug}
        colour={deepLeaf}
      />
      {showClosure && (
        <Tab
          x={209}
          y={64}
          text={
            sharedPlant
              ? `both need ${PLANT_NAMES[plant]}`
              : `both need ${BUG_NAMES[bug]}`
          }
          fill={coral}
          size={10}
        />
      )}
      <Tab
        x={209}
        y={16}
        text={`REFUGE · keep ${data.target} kJ/year through every closure`}
        fill={deepLeaf}
        size={10.5}
      />
      {!(solved && isFinale) && (
        <>
          {/* New plant and bug pickers */}
          <g transform="translate(420 64)">
            <text
              x={-50}
              y={0}
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={deepLeaf}
              stroke="#f6fbef"
              strokeWidth="4"
              strokeLinejoin="round"
              paintOrder="stroke"
              transform="rotate(-90 -50 0)"
            >
              new plant
            </text>
            {PLANTS.map((p, i) => (
              <g key={p} transform={`translate(0 ${(i - 1) * 43})`}>
                <rect
                  x="-40"
                  y="-19"
                  width="80"
                  height="38"
                  rx="9"
                  fill={plant === p ? '#e6f5df' : paper}
                  stroke={plant === p ? PLANT_COLOUR[p] : '#c9b489'}
                  strokeWidth={plant === p ? 3 : 1.5}
                />
                <g transform="translate(-22 3) scale(0.42)">
                  <PlantArt plant={p} />
                </g>
                <text
                  x="14"
                  y="5"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill={ink}
                >
                  {PLANT_NAMES[p]}
                </text>
                <rect
                  className="ls-game-touch"
                  x="-43"
                  y="-22"
                  width="86"
                  height="44"
                  fill="transparent"
                  onClick={() => !solved && onSet('plant', p)}
                />
              </g>
            ))}
          </g>
          <g transform="translate(420 194)">
            <text
              x={-50}
              y={0}
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill={deepLeaf}
              stroke="#f6fbef"
              strokeWidth="4"
              strokeLinejoin="round"
              paintOrder="stroke"
              transform="rotate(-90 -50 0)"
            >
              new bug
            </text>
            {BUGS.map((b, i) => (
              <g key={b} transform={`translate(0 ${(i - 1) * 43})`}>
                <rect
                  x="-40"
                  y="-19"
                  width="80"
                  height="38"
                  rx="9"
                  fill={bug === b ? '#fdf0e2' : paper}
                  stroke={bug === b ? BUG_COLOUR[b] : '#c9b489'}
                  strokeWidth={bug === b ? 3 : 1.5}
                />
                <g transform="translate(-22 2) scale(0.42)">
                  <BugArt bug={b} />
                </g>
                <text
                  x="14"
                  y="5"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill={ink}
                >
                  {BUG_NAMES[b]}
                </text>
                <rect
                  className="ls-game-touch"
                  x="-43"
                  y="-22"
                  width="86"
                  height="44"
                  fill="transparent"
                  onClick={() => !solved && onSet('bug', b)}
                />
              </g>
            ))}
          </g>
        </>
      )}
      {/* New area squares */}
      <g transform="translate(209 172)">
        {list(6).map((i) => (
          <g key={i} transform={`translate(0 ${(i - 2.5) * 27})`}>
            <rect
              x="-15"
              y="-13"
              width="30"
              height="26"
              rx="5"
              fill={i < area ? deepen(PLANT_COLOUR[plant]) : '#e8dfc8'}
              stroke={i < area ? deepLeaf : '#c9b489'}
              strokeWidth="1.8"
            />
            <text
              y="4.5"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={i < area ? '#fff' : '#5f4d2c'}
            >
              {i + 1}
            </text>
            <rect
              className="ls-game-touch"
              x="-18"
              y="-16"
              width="36"
              height="32"
              fill="transparent"
              onClick={() => !solved && onSet('area', i + 1)}
            />
          </g>
        ))}
        <Tab x={0} y={-88} text="m²" fill={deepLeaf} size={9.5} />
      </g>
      {/* The chosen ending: meadow seats or canopy seats */}
      {solved && isFinale && (
        <g transform="translate(112 0)">
          {plant === 'vine' ? (
            <g>
              <path
                d="M250 216 L250 150 M356 216 L356 150 M242 150 h122"
                stroke="#5a4632"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {list(7).map((i) => (
                <g
                  key={i}
                  transform={`translate(${252 + i * 17} ${146 + (i % 2) * 7}) scale(0.55)`}
                >
                  <PlantArt plant="vine" />
                </g>
              ))}
              <Tab
                x={303}
                y={132}
                text="hanging canopy"
                fill={deepLeaf}
                size={10}
              />
            </g>
          ) : (
            <g className={reduced ? undefined : 'ls-game-wobble'}>
              {list(9).map((i) => (
                <g
                  key={i}
                  transform={`translate(${252 + i * 13} 214) scale(0.5)`}
                >
                  <PlantArt plant="grass" />
                </g>
              ))}
              <Tab
                x={303}
                y={168}
                text="swaying meadow"
                fill={deepLeaf}
                size={10}
              />
            </g>
          )}
          {list(seats).map((i) => (
            <g key={i} transform={`translate(${268 + i * 36} 224)`}>
              <rect
                x="-13"
                y="-16"
                width="26"
                height="7"
                rx="3"
                fill="#a97a48"
                stroke="#6e4a28"
              />
              <rect x="-13" y="-16" width="5" height="20" fill="#7a5230" />
              <rect x="8" y="-9" width="5" height="13" fill="#7a5230" />
              <path d="M-13 -16 v-12 h5 v12" fill="#7a5230" />
            </g>
          ))}
          <Tab
            x={303}
            y={252}
            text={`${seats} reading ${seats === 1 ? 'seat' : 'seats'} free`}
            fill="#8a5a1d"
            size={10}
          />
        </g>
      )}
      <Yumi x={34} y={196} lit={solved} />
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('roof');
  const reduced = useReducedMotion();
  const data = roofData(props.level);
  return (
    <Backdrop id={id}>
      {data.mode === 'thread' && <ThreadScene data={data} props={props} />}
      {data.mode === 'terrace' && <TerraceScene data={data} props={props} />}
      {data.mode === 'refuge' && (
        <RefugeScene data={data} props={props} reduced={reduced} />
      )}
    </Backdrop>
  );
}

/* ---------- 3D: the rooftop garden ---------- */

function plant3(plant: Plant): Solid[] {
  if (plant === 'bean')
    return [
      stick([0, 0, 0], [0, 0.42, 0], 0.035, deepLeaf),
      ...[-0.13, 0, 0.13].map((x) =>
        ball3([x, 0.3, 0], 0.16, '#8fce6a', {
          size: [0.09, 0.3, 0.09],
          rough: 0.8,
        }),
      ),
      ball3([-0.16, 0.4, 0], 0.18, leaf, { size: [0.24, 0.09, 0.14] }),
      ball3([0.16, 0.46, 0], 0.18, leaf, { size: [0.24, 0.09, 0.14] }),
    ];
  if (plant === 'grass')
    return list(7).map((i) => {
      const x = -0.18 + i * 0.06;
      return stick(
        [x, 0, ((i % 3) - 1) * 0.07],
        [x * 1.7, 0.42 + (i % 3) * 0.07, ((i % 3) - 1) * 0.1],
        0.028,
        i % 2 ? '#57b96a' : deepLeaf,
      );
    });
  return [
    stick([-0.2, 0, 0], [0.05, 0.4, 0], 0.04, '#5a4632', { rough: 0.9 }),
    stick([0.05, 0.4, 0], [0.22, 0.3, 0.06], 0.032, '#5a4632', { rough: 0.9 }),
    ...[
      [-0.14, 0.22],
      [0, 0.38],
      [0.16, 0.34],
      [0.2, 0.16],
    ].map(([x, y]) =>
      ball3([x, y, 0.04], 0.2, '#2f7d5b', {
        size: [0.22, 0.16, 0.08],
        rough: 0.85,
      }),
    ),
    ball3([0.08, 0.18, 0.1], 0.07, '#7a4a8c'),
  ];
}

function bug3(bug: Bug): Solid[] {
  const colour = BUG_COLOUR[bug];
  const legs = [-0.09, 0, 0.09].flatMap((z) => [
    stick([-0.05, 0.05, z], [-0.16, 0, z * 1.5], 0.018, '#33261a'),
    stick([0.05, 0.05, z], [0.16, 0, z * 1.5], 0.018, '#33261a'),
  ]);
  if (bug === 'spot')
    return [
      ...legs,
      ball3([0, 0.11, 0], 0.3, colour, { size: [0.3, 0.2, 0.38], rough: 0.55 }),
      ball3([0, 0.13, 0.24], 0.13, '#8c4a24'),
      ...[
        [-0.08, 0.08],
        [0.08, -0.02],
        [-0.05, -0.12],
      ].map(([x, z]) =>
        ball3([x, 0.2, z], 0.07, '#fff3e0', { size: [0.07, 0.035, 0.07] }),
      ),
    ];
  if (bug === 'coil')
    return [
      ...legs,
      {
        shape: 'torus',
        at: [0, 0.14, 0],
        size: [0.34, 0.11, 0.34],
        color: colour,
        rough: 0.6,
      },
      {
        shape: 'torus',
        at: [0.02, 0.2, 0.02],
        size: [0.2, 0.09, 0.2],
        color: '#a98cc9',
        rough: 0.6,
      },
      ball3([0.17, 0.12, 0.14], 0.13, '#5e4485'),
    ];
  return [
    ...legs,
    {
      shape: 'cone',
      at: [0, 0.16, 0],
      size: [0.26, 0.34, 0.3],
      color: colour,
      rough: 0.55,
    },
    ball3([0, 0.36, 0], 0.11, '#2e5f7d'),
  ];
}

function hunter3(hunter: Hunter): Solid[] {
  const colour = HUNTER_COLOUR[hunter];
  const wing =
    hunter === 'amber' ? '#f2c14e' : hunter === 'jet' ? '#454552' : '#dfe9f2';
  return [
    ball3([-0.2, 0.16, -0.04], 0.3, wing, {
      size: [0.36, 0.035, 0.17],
      turn: [24, 0, 18],
      clear: hunter === 'mist' ? 0.45 : 0,
    }),
    ball3([0.2, 0.16, -0.04], 0.3, wing, {
      size: [0.36, 0.035, 0.17],
      turn: [-24, 0, -18],
      clear: hunter === 'mist' ? 0.45 : 0,
    }),
    {
      shape: 'capsule',
      at: [0, 0.13, 0],
      size: [0.15, 0.34, 0.15],
      color: colour,
      turn: [0, 82],
      rough: 0.5,
    },
    ball3([0, 0.16, 0.2], 0.14, colour),
    ball3([-0.04, 0.2, 0.26], 0.035, '#17110c'),
    ball3([0.04, 0.2, 0.26], 0.035, '#17110c'),
    ...[-0.08, 0, 0.08].flatMap((z) => [
      stick([-0.04, 0.06, z], [-0.15, 0, z * 1.4], 0.016, '#2a2118'),
      stick([0.04, 0.06, z], [0.15, 0, z * 1.4], 0.016, '#2a2118'),
    ]),
  ];
}

function energyArrow(
  start: Solid['at'],
  end: Solid['at'],
  colour: string,
  forward: boolean,
) {
  const [a, b] = forward ? [start, end] : [end, start];
  const centre: Solid['at'] = [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
  ];
  return [
    stick(a, b, 0.03, colour, { glow: 0.25 }),
    ...[-1, 1].map((dir) =>
      stick(
        centre,
        [
          centre[0] - 0.18 * (b[0] - a[0]),
          centre[1] - 0.18 * (b[1] - a[1]) + dir * 0.095,
          centre[2] - 0.18 * (b[2] - a[2]),
        ],
        0.044,
        colour,
        { glow: 0.45 },
      ),
    ),
  ];
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = roofData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    // Library block, roof deck and scaffolded neighbours
    box3([0, -0.85, 0.1], [5.6, 1.1, 2.6], '#a8573f', { rough: 0.9 }),
    box3([0, -0.26, 0.1], [6.0, 0.12, 3.0], '#8a6b4a', { rough: 0.9 }),
    box3([0, -0.18, 0.1], [5.7, 0.06, 2.7], '#6fae5e', { rough: 0.95 }),
  ];
  for (let i = 0; i < 7; i += 1)
    solids.push(
      box3([-2.25 + i * 0.75, -0.85, 1.42], [0.42, 0.62, 0.04], '#ffe9b0', {
        glow: 0.35,
      }),
    );
  for (const side of [-1, 1]) {
    solids.push(
      box3([side * 3.55, -0.3, -0.5], [1.1, 2.2, 1.8], '#9aa3ab', {
        rough: 0.95,
      }),
    );
    for (let i = 0; i < 4; i += 1)
      solids.push(
        stick(
          [side * 3.05, -1.35 + i * 0.7, 0.45],
          [side * 4.05, -1.35 + i * 0.7, 0.45],
          0.035,
          '#c47b35',
        ),
        stick(
          [side * (3.05 + i * 0.33), -1.4, 0.45],
          [side * (3.05 + i * 0.33), 0.8, 0.45],
          0.035,
          '#c47b35',
        ),
      );
  }
  const bed = (
    x: number,
    z: number,
    plant: Plant,
    squares: number,
    hatched = false,
  ) => {
    const out: Solid[] = [];
    for (let i = 0; i < squares; i += 1) {
      const bx = x + (i % 3) * 0.52;
      const bz = z + Math.floor(i / 3) * 0.52;
      out.push(
        box3([bx, -0.1, bz], [0.48, 0.12, 0.48], hatched ? '#7a5a42' : soil, {
          rough: 0.95,
        }),
      );
      out.push(...place(plant3(plant), [bx, -0.04, bz], i * 37, 0.9));
    }
    return out;
  };
  if (data.mode === 'thread') {
    const plant = setup.plant as Plant;
    const bug = setup.bug as Bug;
    const hunter = setup.hunter as Hunter;
    solids.push(...bed(-1.7, 0.45, plant, 3));
    solids.push(...place(bug3(bug), [-0.2, 0.28, 0.15], 24, 1.5));
    solids.push(
      box3([-0.2, 0.12, 0.15], [0.9, 0.08, 0.9], '#c9b489', { rough: 0.9 }),
    );
    solids.push(...place(hunter3(hunter), [1.35, 0.85, -0.1], -18, 1.6));
    solids.push(
      ...energyArrow(
        [-1.15, 0.25, 0.4],
        [-0.45, 0.42, 0.2],
        leaf,
        setup.arrows === 'up',
      ),
      ...energyArrow(
        [0.05, 0.55, 0.1],
        [1.05, 0.9, -0.05],
        '#c47b35',
        setup.arrows === 'up',
      ),
    );
    // The other species wait in their field-book rows
    PLANTS.filter((p) => p !== plant).forEach((p, i) =>
      solids.push(...place(plant3(p), [-2.3 + i * 0.7, -0.15, -0.85], 0, 0.8)),
    );
    BUGS.filter((b) => b !== bug).forEach((b, i) =>
      solids.push(...place(bug3(b), [0.4 + i * 0.75, -0.15, -0.9], 15, 1.1)),
    );
    HUNTERS.filter((h) => h !== hunter).forEach((h, i) =>
      solids.push(...place(hunter3(h), [1.9 + i * 0.8, 0.35, -0.85], -12, 1.2)),
    );
  } else if (data.mode === 'terrace') {
    const area = Number(setup.area);
    const blocks = Number(setup.blocks);
    if (data.fixed)
      solids.push(...bed(-2.35, 0.5, data.fixed.plant, data.fixed.area, true));
    solids.push(...bed(data.fixed ? -1.15 : -2.0, 0.5, data.plant, area));
    // Energy pyramid steps on the right
    const energy = terraceEnergy(data, area);
    solids.push(
      box3([1.55, -0.05, 0.35], [2.1, 0.22, 1.15], PLANT_COLOUR[data.plant], {
        rough: 0.8,
      }),
      box3([1.55, 0.2, 0.35], [1.74, 0.2, 0.95], '#5da3c9', { rough: 0.7 }),
      box3([1.55, 0.43, 0.35], [1.1, 0.18, 0.7], '#e0a32e', {
        glow: secondaryEnergy(energy) === data.target ? 0.55 : 0.1,
      }),
      ...place(hunter3('jet'), [1.55, 0.52, 0.35], 10, 1.1),
    );
    for (let i = 0; i < blocks; i += 1)
      solids.push(
        box3(
          [0.85 + (i % 10) * 0.155, 0.12 + Math.floor(i / 10) * 0.14, 1.02],
          [0.13, 0.1, 0.13],
          '#dff1fb',
          { rough: 0.6 },
        ),
      );
    solids.push(
      disc3([-0.2, 0.02, -0.75], 0.65, 0.35, '#7a5230', { rough: 0.9 }),
    );
    solids.push(...place(plant3(data.plant), [-0.2, 0.2, -0.75], 0, 1.25));
  } else {
    const plant = setup.plant as Plant;
    const bug = setup.bug as Bug;
    const area = Number(setup.area);
    solids.push(
      ...bed(-2.45, 0.55, data.existing.plant, Math.min(6, data.existing.area)),
    );
    solids.push(
      ...place(bug3(data.existing.bug), [-1.75, 0.3, -0.35], 20, 1.45),
    );
    solids.push(
      box3([-1.75, 0.14, -0.35], [0.85, 0.08, 0.85], '#c9b489', { rough: 0.9 }),
    );
    solids.push(...bed(0.55, 0.55, plant, area));
    solids.push(...place(bug3(bug), [1.15, 0.3, -0.35], -16, 1.45));
    solids.push(
      box3([1.15, 0.14, -0.35], [0.85, 0.08, 0.85], '#c9b489', { rough: 0.9 }),
    );
    solids.push(...place(hunter3(data.hunter), [-0.3, 1.0, -0.55], 0, 1.8));
    solids.push(
      stick([-1.75, 0.55, -0.4], [-0.55, 1.0, -0.55], 0.025, '#c47b35', {
        glow: 0.3,
      }),
      ...(EATEN_BY[bug].includes(data.hunter)
        ? energyArrow([1.15, 0.55, -0.4], [-0.05, 1, -0.55], '#c47b35', true)
        : []),
    );
    if (solved && level.id === 'last-green-roof-l8') {
      const seats = 6 - area;
      for (let i = 0; i < seats; i += 1) {
        const x = 1.95 + i * 0.42;
        solids.push(
          box3([x, 0.02, 0.95], [0.34, 0.06, 0.32], '#a97a48', { rough: 0.85 }),
          box3([x - 0.14, 0.18, 0.82], [0.05, 0.36, 0.05], '#7a5230'),
          box3([x + 0.14, -0.08, 0.95], [0.05, 0.18, 0.05], '#7a5230'),
        );
      }
      if (plant === 'vine') {
        solids.push(
          stick([0.45, -0.15, 0.35], [0.45, 0.95, 0.35], 0.045, '#5a4632'),
          stick([1.85, -0.15, 0.35], [1.85, 0.95, 0.35], 0.045, '#5a4632'),
          stick([0.4, 0.95, 0.35], [1.9, 0.95, 0.35], 0.04, '#5a4632'),
        );
        for (let i = 0; i < 5; i += 1)
          solids.push(
            ...place(plant3('vine'), [0.6 + i * 0.3, 0.72, 0.35], i * 40, 0.85),
          );
      }
    }
  }
  // Yumi with her field book
  solids.push(
    box3([-2.62, 0.12, 1.05], [0.25, 0.58, 0.21], '#b8573f', { rough: 0.8 }),
    ball3([-2.62, 0.55, 1.05], 0.18, '#e0aa7e'),
    disc3([-2.62, 0.66, 1.05], 0.34, 0.04, '#e8c86a', { rough: 0.8 }),
    box3([-2.42, 0.28, 1.18], [0.3, 0.22, 0.035], paper, { turn: [20, -10] }),
  );
  // Butterflies and roof flowers for life
  for (let i = 0; i < 10; i += 1)
    solids.push(
      ball3(
        [-2.5 + i * 0.55, -0.1, 1.28],
        0.09,
        ['#e88bb0', '#ffd166', '#b79cff'][i % 3],
        { glow: 0.15 },
      ),
    );
  return {
    solids,
    focus: [0, 0.25, 0],
    distance: 6.2,
    sky: sky1,
    horizon: '#fdf3d8',
    lighting: 'day',
    shadowSpan: 4.2,
    sun: [3, 5, 2.5],
    lamps: [{ at: [2.6, 2.2, 1.8], color: '#ffd166', power: 1.1, reach: 6 }],
  };
}
