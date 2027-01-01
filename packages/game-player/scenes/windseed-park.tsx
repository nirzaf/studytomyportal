import { deepen } from '../contrast';
import type { ReactNode } from 'react';
import {
  SYMBOL_NAMES,
  planCounts,
  totalPlaces,
  wheelSymbols,
  windseedData,
  type Symbol,
  type WindseedData,
} from '@studytomy/game-engine/windseed-park';
import type { Model3D, Solid } from '../three-d/model';
import {
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, planks, rope, stick, triangle } from './grade7-props';

/*
 * Windseed Park: a rooftop garden in warm daylight. The sector wheel stands
 * among planters and a pool; petal, spiral and shell tiles each carry their
 * own glyph and texture, so colour is never the only cue. The right-hand
 * board holds the lamp rails, the recording strip or the design brief.
 */

const SYMBOL_FILL: Readonly<Record<Symbol, readonly [string, string]>> = {
  P: ['#e86a92', '#f2a0ba'],
  S: ['#1f8a7a', '#4db3a2'],
  H: ['#3d84bd', '#74aed6'],
};
const SYMBOL_DEEP: Readonly<Record<Symbol, string>> = {
  P: '#a63d63',
  S: '#14685b',
  H: '#2a5f8a',
};
const brass = '#b7862f';
const wood = '#8a5a36';
const woodDark = '#6b4226';
const cream = '#fffaf0';
const leaf = '#2f7d5b';
const leafLight = '#57a773';
const amber = '#d97706';

const polar = (cx: number, cy: number, r: number, deg: number) =>
  [
    cx + r * Math.sin((deg * Math.PI) / 180),
    cy - r * Math.cos((deg * Math.PI) / 180),
  ] as const;

/** A ring sector between two bearings, clockwise from the top. */
function sectorPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  from: number,
  to: number,
) {
  const [x1, y1] = polar(cx, cy, rOuter, from);
  const [x2, y2] = polar(cx, cy, rOuter, to);
  const [x3, y3] = polar(cx, cy, rInner, to);
  const [x4, y4] = polar(cx, cy, rInner, from);
  const large = to - from > 180 ? 1 : 0;
  return `M${x1} ${y1} A${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4} Z`;
}

/* ---------- the three glyphs, drawn in a 24 × 24 box centred on 0,0 ---------- */

function Glyph({
  symbol,
  size = 20,
  colour = '#ffffff',
}: {
  symbol: Symbol;
  size?: number;
  colour?: string;
}) {
  const k = size / 24;
  if (symbol === 'P')
    return (
      <g transform={`scale(${k})`}>
        {list(5).map((i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-6.4"
            rx="4.4"
            ry="6.4"
            fill={colour}
            opacity="0.92"
            transform={`rotate(${i * 72})`}
          />
        ))}
        <circle
          r="3.4"
          fill="#f6c453"
          stroke={SYMBOL_DEEP.P}
          strokeWidth="0.8"
        />
      </g>
    );
  if (symbol === 'S')
    return (
      <g transform={`scale(${k})`}>
        <path
          d="M0 0 a2.2 2.2 0 0 1 2.2 2.2 a4.4 4.4 0 0 1 -4.4 4.4 a6.8 6.8 0 0 1 -6.8 -6.8 a9.4 9.4 0 0 1 9.4 -9.4"
          fill="none"
          stroke={colour}
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <circle cx="9.4" cy="-9.4" r="2" fill="#f6c453" />
      </g>
    );
  return (
    <g transform={`scale(${k})`}>
      <path
        d="M-10 7 A11 11 0 0 1 10 7 L4.5 10.5 L-4.5 10.5 Z"
        fill={colour}
        opacity="0.94"
      />
      {[-7, -3.5, 0, 3.5, 7].map((x) => (
        <path
          key={x}
          d={`M${x * 0.45} 10 L${x} ${7 - Math.sqrt(Math.max(0, 100 - x * x)) * 0.82}`}
          stroke={SYMBOL_DEEP.H}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.75"
        />
      ))}
      <rect x="-5" y="9.6" width="10" height="2.6" rx="1.3" fill="#f6c453" />
    </g>
  );
}

/* ---------- backdrop: sky, skyline, parapet, planters ---------- */

const STYLE = `
.wsp-drift { animation: wsp-drift 26s ease-in-out infinite alternate; }
@keyframes wsp-drift { from { transform: translateX(-7px); } to { transform: translateX(9px); } }
.wsp-sway { transform-box: fill-box; transform-origin: 50% 100%; animation: wsp-sway 5s ease-in-out infinite alternate; }
@keyframes wsp-sway { from { transform: rotate(-2.4deg); } to { transform: rotate(2.4deg); } }
.wsp-spin { transform-box: fill-box; transform-origin: center; animation: wsp-spin 9s linear infinite; }
@keyframes wsp-spin { to { transform: rotate(360deg); } }
.wsp-celebrate { transform-box: fill-box; transform-origin: center; animation: wsp-celebrate 2.6s cubic-bezier(.3,.7,.3,1) 1; }
@keyframes wsp-celebrate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.wsp-wobble { transform-box: fill-box; transform-origin: center; animation: wsp-wobble 560ms ease-in-out 1; }
@keyframes wsp-wobble { 30% { transform: rotate(3.2deg); } 65% { transform: rotate(-2deg); } }
.wsp-fall { animation: wsp-fall 3.2s ease-in 2 both; opacity: 0; }
@keyframes wsp-fall {
  0% { transform: translateY(-16px) rotate(0deg); opacity: 0; }
  14% { opacity: 1; }
  100% { transform: translateY(150px) rotate(300deg); opacity: 0; }
}
.wsp-glow { animation: wsp-glow 1.6s ease-in-out infinite alternate; }
@keyframes wsp-glow { from { opacity: .55; } to { opacity: 1; } }
.wsp-bloom { transform-box: fill-box; transform-origin: 50% 100%; animation: wsp-bloom 900ms cubic-bezier(.2,1.4,.4,1) 1; }
@keyframes wsp-bloom { from { transform: scale(.25); } to { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) {
  .wsp-drift, .wsp-sway, .wsp-spin, .wsp-celebrate, .wsp-wobble,
  .wsp-fall, .wsp-glow, .wsp-bloom { animation: none; }
  .wsp-fall { opacity: 0; }
}
`;

function Plant({
  x,
  y,
  scale = 1,
  flowers = true,
  delay = '0s',
}: {
  x: number;
  y: number;
  scale?: number;
  flowers?: boolean;
  delay?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="wsp-sway" style={{ animationDelay: delay }}>
        {[-26, -14, 0, 14, 26].map((lean, i) => (
          <path
            key={lean}
            d={`M0 0 Q${lean * 0.5} ${-22 - (i % 2) * 7} ${lean} ${-34 - (i % 3) * 6}`}
            fill="none"
            stroke={i % 2 ? leaf : leafLight}
            strokeWidth="5"
            strokeLinecap="round"
          />
        ))}
        {[-20, 2, 20].map((lx, i) => (
          <ellipse
            key={lx}
            cx={lx}
            cy={-26 - i * 5}
            rx="9"
            ry="5"
            fill={i % 2 ? leafLight : leaf}
            transform={`rotate(${lx * 1.4} ${lx} ${-26 - i * 5})`}
          />
        ))}
        {flowers &&
          [-16, 8, 22].map((fx, i) => (
            <g key={fx} transform={`translate(${fx} ${-38 - i * 4})`}>
              <Glyph
                symbol="P"
                size={15}
                colour={i % 2 ? '#f7c1d3' : '#ffffff'}
              />
            </g>
          ))}
      </g>
    </g>
  );
}

function Planter({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g>
      <Shadow dy={3} opacity={0.14}>
        <rect x={x} y={y} width={width} height="22" rx="4" />
      </Shadow>
      <rect x={x} y={y} width={width} height="22" rx="4" fill="#b4653f" />
      <rect x={x} y={y} width={width} height="7" rx="3.5" fill="#c97a4e" />
      <rect
        x={x + 4}
        y={y + 12}
        width={width - 8}
        height="3"
        rx="1.5"
        fill="#96502f"
      />
      <Plant x={x + width * 0.28} y={y + 2} scale={0.82} />
      <Plant x={x + width * 0.72} y={y + 2} scale={0.68} delay="-2.4s" />
    </g>
  );
}

function Backdrop({
  id,
  solved,
  children,
}: {
  id: string;
  solved: boolean;
  children: ReactNode;
}) {
  const buildings: readonly (readonly [number, number, number])[] = [
    [6, 96, 44],
    [52, 74, 36],
    [92, 108, 40],
    [330, 82, 42],
    [376, 104, 34],
    [414, 70, 44],
    [452, 96, 30],
  ];
  return (
    <>
      <style>{STYLE}</style>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8d8ea" />
          <stop offset="0.55" stopColor="#d9efdd" />
          <stop offset="1" stopColor="#fdeed3" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.55" stopColor="#ffe29a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffe29a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-deck`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d99a68" />
          <stop offset="1" stopColor="#b87a4c" />
        </linearGradient>
        <linearGradient id={`${id}-board`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#fdf0d8" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      <circle cx="438" cy="34" r="52" fill={`url(#${id}-sun)`} />
      <circle
        cx="438"
        cy="34"
        r="17"
        fill="#ffdf8e"
        stroke="#f2b94b"
        strokeWidth="2.5"
      />
      <g className="wsp-drift" fill="#ffffff" opacity="0.92">
        <ellipse cx="86" cy="34" rx="34" ry="11" />
        <ellipse cx="112" cy="27" rx="24" ry="10" />
        <ellipse cx="300" cy="22" rx="28" ry="9" />
        <ellipse cx="322" cy="16" rx="18" ry="8" />
      </g>
      <g
        stroke="#5a7a8c"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        opacity="0.75"
      >
        <path d="M196 40 q5 -6 11 0 q6 -6 11 0" />
        <path d="M228 56 q4 -5 9 0 q5 -5 9 0" />
      </g>
      {/* Distant rooftops beyond the parapet. */}
      {buildings.map(([x, top, w], i) => (
        <g key={x} opacity="0.8">
          <rect
            x={x}
            y={top}
            width={w}
            height={196 - top}
            fill={i % 2 ? '#9db8c4' : '#8aa9ba'}
          />
          {list(3).map((r) =>
            list(2).map((c) => (
              <rect
                key={`${r}-${c}`}
                x={x + 7 + c * (w / 2)}
                y={top + 10 + r * 22}
                width="8"
                height="10"
                fill="#eaf4f2"
                opacity="0.8"
              />
            )),
          )}
        </g>
      ))}
      {/* String lights sagging over the garden. */}
      <path
        d="M-4 58 Q240 104 484 46"
        fill="none"
        stroke="#7a5a36"
        strokeWidth="1.8"
      />
      {list(11).map((i) => {
        const t = (i + 0.5) / 11;
        const x = -4 + 488 * t;
        const y = 58 + (46 - 58) * t + 4 * 26 * t * (1 - t) + 5;
        return (
          <g key={i}>
            <line
              x1={x}
              y1={y - 5}
              x2={x}
              y2={y}
              stroke="#7a5a36"
              strokeWidth="1.4"
            />
            <circle
              cx={x}
              cy={y + 3}
              r="3.6"
              fill={solved ? '#ffd166' : '#fff3c4'}
              stroke={brass}
              strokeWidth="0.8"
              className={solved ? 'wsp-glow' : undefined}
              style={{ animationDelay: `${i * 0.14}s` }}
            />
          </g>
        );
      })}
      {/* Parapet and tiled roof deck. */}
      <rect y="194" width="480" height="14" fill="#cbb59a" />
      <rect y="194" width="480" height="4" fill="#e2d0b4" />
      <rect y="208" width="480" height="52" fill={`url(#${id}-deck)`} />
      {list(9).map((i) => (
        <line
          key={i}
          x1={i * 60 - 30}
          y1="260"
          x2={i * 52 + 8}
          y2="208"
          stroke="#a56a3e"
          strokeWidth="2"
          opacity="0.65"
        />
      ))}
      <line
        x1="0"
        y1="232"
        x2="480"
        y2="232"
        stroke="#a56a3e"
        strokeWidth="2"
        opacity="0.55"
      />
      {children}
    </>
  );
}

/* ---------- the wheel ---------- */

const WHEEL = { cx: 138, cy: 106, r: 74, inner: 31 };

function Wheel({
  symbols,
  highlight,
  solved,
  tested,
  runs,
  supported,
  groups,
}: {
  symbols: readonly Symbol[];
  /** Sectors belonging to the event, outlined when support is showing. */
  highlight?: ReadonlySet<number>;
  solved: boolean;
  tested: boolean;
  runs: number;
  supported: boolean;
  /** Divide the rim into this many bracketed arcs when support is showing. */
  groups?: number;
}) {
  const { cx, cy, r, inner } = WHEEL;
  const step = 360 / symbols.length;
  return (
    <g>
      {/* Stand and planter base. */}
      <Shadow dy={4} opacity={0.16}>
        <ellipse cx={cx} cy="214" rx="72" ry="9" />
      </Shadow>
      <path
        d={`M${cx - 12} ${cy + 26} L${cx - 46} 208 M${cx + 12} ${cy + 26} L${cx + 46} 208`}
        stroke={woodDark}
        strokeWidth="8"
        strokeLinecap="round"
      />
      <line
        x1={cx - 34}
        y1="182"
        x2={cx + 34}
        y2="182"
        stroke={wood}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect x={cx - 58} y="204" width="116" height="15" rx="5" fill="#b4653f" />
      <rect
        x={cx - 58}
        y="204"
        width="116"
        height="5"
        rx="2.5"
        fill="#c97a4e"
      />
      <Plant x={cx - 44} y={206} scale={0.55} delay="-1.2s" />
      <Plant x={cx + 46} y={206} scale={0.5} flowers={solved} delay="-3s" />
      {/* The turning disc. */}
      <g
        key={tested ? `wobble-${runs}` : solved ? 'solved' : 'still'}
        className={solved ? 'wsp-celebrate' : tested ? 'wsp-wobble' : undefined}
      >
        <circle cx={cx} cy={cy} r={r + 5} fill={wood} />
        <circle
          cx={cx}
          cy={cy}
          r={r + 5}
          fill="none"
          stroke={woodDark}
          strokeWidth="2.5"
        />
        {symbols.map((symbol, i) => {
          const mid = (i + 0.5) * step;
          const [gx, gy] = polar(cx, cy, (r + inner) / 2 + 2, mid);
          const lit = supported && highlight?.has(i);
          return (
            <g key={i}>
              <path
                d={sectorPath(cx, cy, r, inner, i * step, (i + 1) * step)}
                fill={SYMBOL_FILL[symbol][i % 2]}
                stroke={cream}
                strokeWidth="2.4"
              />
              {lit && (
                <path
                  d={sectorPath(
                    cx,
                    cy,
                    r - 2.5,
                    inner + 2.5,
                    i * step + 1.5,
                    (i + 1) * step - 1.5,
                  )}
                  fill="none"
                  stroke="#f6c453"
                  strokeWidth="3"
                  strokeDasharray="5 4"
                />
              )}
              <g transform={`translate(${gx} ${gy})`}>
                <Glyph symbol={symbol} size={symbols.length > 8 ? 19 : 23} />
              </g>
            </g>
          );
        })}
        <circle
          cx={cx}
          cy={cy}
          r={inner}
          fill="#fdf6e3"
          stroke={cream}
          strokeWidth="2.4"
        />
        <circle cx={cx} cy={cy} r={inner - 6} fill="#eaf4dc" />
        <g transform={`translate(${cx} ${cy - 2})`}>
          <path
            d="M0 12 Q-13 2 -12 -10 Q-2 -6 0 4 Q2 -8 12 -12 Q13 2 0 12z"
            fill={leafLight}
            stroke={leaf}
            strokeWidth="1.4"
          />
          <path d="M0 12 L0 -4" stroke={leaf} strokeWidth="1.6" />
        </g>
        <circle
          cx={cx}
          cy={cy}
          r="6.5"
          fill={brass}
          stroke="#8a6420"
          strokeWidth="1.6"
        />
        <circle cx={cx - 2} cy={cy - 2} r="2" fill="#ffe9b0" />
      </g>
      {/* Support brackets grouping the rim into equal arcs. */}
      {supported &&
        groups &&
        list(groups).map((i) => {
          const from = (i * 360) / groups + 3;
          const to = ((i + 1) * 360) / groups - 3;
          const [x1, y1] = polar(cx, cy, r + 11, from);
          const [x2, y2] = polar(cx, cy, r + 11, to);
          return (
            <path
              key={i}
              d={`M${x1} ${y1} A${r + 11} ${r + 11} 0 0 1 ${x2} ${y2}`}
              fill="none"
              stroke={amber}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          );
        })}
      {/* Fixed pointer at the top. */}
      <path
        d={`M${cx - 11} ${cy - r - 16} L${cx + 11} ${cy - r - 16} L${cx} ${cy - r + 1} Z`}
        fill={brass}
        stroke="#8a6420"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx={cx} cy={cy - r - 16} r="4" fill="#8a6420" />
    </g>
  );
}

/** The straight tile strip below the wheel, for counting without turning. */
function TileStrip({
  symbols,
  highlight,
  supported,
}: {
  symbols: readonly Symbol[];
  highlight?: ReadonlySet<number>;
  supported: boolean;
}) {
  const size = symbols.length > 8 ? 19 : 23;
  const width = symbols.length * (size + 2.5);
  const x0 = WHEEL.cx - width / 2;
  return (
    <g>
      <rect
        x={x0 - 7}
        y="224"
        width={width + 14}
        height={size + 11}
        rx="6"
        fill={wood}
        opacity="0.92"
      />
      {symbols.map((symbol, i) => {
        const raised = supported && highlight?.has(i);
        const x = x0 + i * (size + 2.5);
        const y = 229.5 - (raised ? 4 : 0);
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={size}
              height={size}
              rx="4.5"
              fill={SYMBOL_FILL[symbol][i % 2]}
              stroke={raised ? '#f6c453' : cream}
              strokeWidth={raised ? 2.6 : 1.4}
            />
            <g transform={`translate(${x + size / 2} ${y + size / 2})`}>
              <Glyph symbol={symbol} size={size - 5} />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/* ---------- the right-hand board ---------- */

const BOARD = { x: 256, y: 24, w: 212, h: 188 };

function Board({
  title,
  alert,
  children,
}: {
  title: string;
  alert: boolean;
  children: ReactNode;
}) {
  return (
    <g>
      <Shadow dx={3} dy={5} opacity={0.18}>
        <rect
          x={BOARD.x}
          y={BOARD.y}
          width={BOARD.w}
          height={BOARD.h}
          rx="14"
        />
      </Shadow>
      <rect
        x={BOARD.x}
        y={BOARD.y}
        width={BOARD.w}
        height={BOARD.h}
        rx="14"
        fill="#fffaf0"
        stroke={alert ? amber : wood}
        strokeWidth={alert ? 3.4 : 2.4}
      />
      <rect
        x={BOARD.x}
        y={BOARD.y}
        width={BOARD.w}
        height="30"
        rx="14"
        fill={leaf}
      />
      <rect
        x={BOARD.x}
        y={BOARD.y + 16}
        width={BOARD.w}
        height="14"
        fill={leaf}
      />
      <text
        x={BOARD.x + BOARD.w / 2}
        y={BOARD.y + 21}
        textAnchor="middle"
        fontSize="15.5"
        fontWeight="800"
        fill="#ffffff"
      >
        {title}
      </text>
      {children}
    </g>
  );
}

/** A soft amber ring round the row a miss points at. */
function AlertRing({ y, height = 44 }: { y: number; height?: number }) {
  return (
    <rect
      x={BOARD.x + 7}
      y={y}
      width={BOARD.w - 14}
      height={height}
      rx="10"
      fill="#f59e0b"
      opacity="0.14"
      stroke={amber}
      strokeWidth="1.8"
      strokeDasharray="6 4"
    />
  );
}

function LampRail({
  y,
  label,
  lit,
  places,
  colour,
  solved,
  onPick,
}: {
  y: number;
  label: string;
  lit: number;
  places: number;
  colour: string;
  solved: boolean;
  onPick?: (count: number) => void;
}) {
  const gap = places > 8 ? 13.4 : 17;
  const x0 = BOARD.x + 16;
  return (
    <g>
      <text
        x={x0}
        y={y}
        fontSize={label.length > 20 ? 12.8 : 14.5}
        fontWeight="750"
        fill={ink}
      >
        {label}
      </text>
      <text
        x={BOARD.x + BOARD.w - 14}
        y={y + 3}
        textAnchor="end"
        fontSize="21"
        fontWeight="850"
        fill={colour}
      >
        {lit}/{places}
      </text>
      {list(places).map((i) => {
        const on = i < lit;
        const cx = x0 + 8 + i * gap;
        return (
          <g
            key={i}
            onClick={
              onPick ? () => onPick(lit === i + 1 ? i : i + 1) : undefined
            }
            style={onPick ? { cursor: 'pointer' } : undefined}
          >
            {on && solved && (
              <circle
                cx={cx}
                cy={y + 17}
                r="10.5"
                fill="#ffd166"
                opacity="0.45"
                className="wsp-glow"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            )}
            <circle
              cx={cx}
              cy={y + 17}
              r="7"
              fill={on ? '#ffd166' : '#e9e2d2'}
              stroke={on ? brass : '#b8ab90'}
              strokeWidth="1.8"
            />
            {on && (
              <circle cx={cx - 2.2} cy={y + 14.4} r="2.1" fill="#fff7dd" />
            )}
          </g>
        );
      })}
    </g>
  );
}

function FractionBar({
  y,
  label,
  numerator,
  denominator,
  colour,
  marker,
}: {
  y: number;
  label: string;
  numerator: number;
  denominator: number;
  colour: string;
  /** A second fraction to mark with a tick, for comparing the two bars. */
  marker?: number;
}) {
  const x = BOARD.x + 16;
  const width = BOARD.w - 32;
  const share = denominator > 0 ? Math.min(1, numerator / denominator) : 0;
  return (
    <g>
      <text x={x} y={y} fontSize="14.5" fontWeight="750" fill={ink}>
        {label}
      </text>
      <text
        x={x + width}
        y={y + 2}
        textAnchor="end"
        fontSize="19"
        fontWeight="850"
        fill={colour}
      >
        {numerator}/{denominator}
      </text>
      <rect x={x} y={y + 7} width={width} height="15" rx="7.5" fill="#e9e2d2" />
      {share > 0 && (
        <rect
          x={x}
          y={y + 7}
          width={Math.max(15, width * share)}
          height="15"
          rx="7.5"
          fill={colour}
        />
      )}
      {list(Math.max(0, denominator - 1)).map((i) => (
        <line
          key={i}
          x1={x + (width * (i + 1)) / denominator}
          y1={y + 8.5}
          x2={x + (width * (i + 1)) / denominator}
          y2={y + 20.5}
          stroke="#fffaf0"
          strokeWidth="1.6"
          opacity="0.8"
        />
      ))}
      {marker !== undefined && (
        <path
          d={`M${x + width * marker} ${y + 3} l5 6 h-10 z`}
          fill={amber}
          stroke="#92400e"
          strokeWidth="1"
        />
      )}
    </g>
  );
}

/* ---------- mode panels ---------- */

type PanelProps = {
  props: SceneProps;
  solved: boolean;
  alert: string | null;
};

function ForecastPanel({
  data,
  props,
  solved,
  alert,
}: PanelProps & { data: Extract<WindseedData, { mode: 'forecast' }> }) {
  const places = totalPlaces(data.wheel);
  const event = Number(props.setup.event);
  const other = Number(props.setup.other);
  const pick = solved ? undefined : props.onSet;
  return (
    <Board title="Lamp rails" alert={alert !== null}>
      {alert === 'event' && <AlertRing y={62} height={52} />}
      {alert === 'other' && <AlertRing y={122} height={52} />}
      <LampRail
        y={82}
        label={`Event · ${data.eventLabel}`}
        lit={event}
        places={places}
        colour={SYMBOL_DEEP[data.event[0]]}
        solved={solved}
        onPick={pick ? (n) => pick('event', n) : undefined}
      />
      <LampRail
        y={142}
        label="Everything else"
        lit={other}
        places={places}
        colour="#7a5a36"
        solved={solved}
        onPick={pick ? (n) => pick('other', n) : undefined}
      />
      {(['P', 'S', 'H'] as const).map((symbol, i) => (
        <g key={symbol} transform={`translate(${BOARD.x + 19 + i * 63} 180)`}>
          <circle
            r="11"
            fill={SYMBOL_FILL[symbol][0]}
            stroke={SYMBOL_DEEP[symbol]}
            strokeWidth="1.6"
          />
          <Glyph symbol={symbol} size={15} />
          <text x="15" y="5" fontSize="13" fontWeight="750" fill={ink}>
            {SYMBOL_NAMES[symbol]}
          </text>
        </g>
      ))}
      <text
        x={BOARD.x + BOARD.w / 2}
        y={206}
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="700"
        fill="#5a6b76"
      >
        {places} places · one lamp each
      </text>
    </Board>
  );
}

function RecordPanel({
  data,
  props,
  solved,
  alert,
}: PanelProps & { data: Extract<WindseedData, { mode: 'record' }> }) {
  const places = totalPlaces(data.wheel);
  const hits = Number(props.setup.hits);
  const turns = Number(props.setup.turns);
  const compare = String(props.setup.compare);
  const frames = data.strips.flat();
  const cols = frames.length <= 6 ? 6 : frames.length <= 10 ? 5 : 6;
  const size = Math.min(25, (BOARD.w - 36) / cols - 4);
  const rows = Math.ceil(frames.length / cols);
  const stripTop = 60;
  const dividerAt = data.strips.length > 1 ? data.strips[0].length : -1;
  const barsY = Math.max(124, stripTop + rows * (size + 4) + 14);
  const compareLabel = compare[0].toUpperCase() + compare.slice(1);
  return (
    <Board title="The recording" alert={alert !== null}>
      {alert === 'turns' && <AlertRing y={barsY - 14} height={40} />}
      {alert === 'hits' && <AlertRing y={barsY - 14} height={40} />}
      {alert === 'compare' && (
        <AlertRing y={BOARD.y + BOARD.h - 30} height={28} />
      )}
      {frames.map((symbol, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x =
          BOARD.x +
          18 +
          col * (size + 4) +
          (i >= dividerAt && dividerAt > 0 && row === 0 ? 0 : 0);
        const y = stripTop + row * (size + 4);
        const target = symbol === data.target;
        return (
          <g key={i}>
            {i === dividerAt && (
              <line
                x1={x - 3.5}
                y1={y - 3}
                x2={x - 3.5}
                y2={y + size + 3}
                stroke={amber}
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
            <rect
              x={x}
              y={y}
              width={size}
              height={size}
              rx="6"
              fill={target ? SYMBOL_FILL[symbol][0] : '#e9e2d2'}
              stroke={target ? SYMBOL_DEEP[symbol] : '#b8ab90'}
              strokeWidth={target ? 2 : 1.4}
            />
            <g
              transform={`translate(${x + size / 2} ${y + size / 2})`}
              opacity={target ? 1 : 0.55}
            >
              <Glyph
                symbol={symbol}
                size={size - 7}
                colour={target ? '#ffffff' : SYMBOL_DEEP[symbol]}
              />
            </g>
          </g>
        );
      })}
      <FractionBar
        y={barsY}
        label={`You · ${SYMBOL_NAMES[data.target]} hits`}
        numerator={hits}
        denominator={turns}
        colour={SYMBOL_DEEP[data.target]}
        marker={props.supported ? data.wheel[data.target] / places : undefined}
      />
      <FractionBar
        y={barsY + 34}
        label="Wheel chance"
        numerator={data.wheel[data.target]}
        denominator={places}
        colour="#4f6d7e"
      />
      <g
        onClick={
          solved
            ? undefined
            : () =>
                props.onSet(
                  'compare',
                  compare === 'below'
                    ? 'equal'
                    : compare === 'equal'
                      ? 'above'
                      : 'below',
                )
        }
        style={solved ? undefined : { cursor: 'pointer' }}
      >
        <rect
          x={BOARD.x + BOARD.w / 2 - 52}
          y={BOARD.y + BOARD.h - 26}
          width="104"
          height="22"
          rx="13.5"
          fill={solved ? '#1d6b3a' : ink}
        />
        <text
          x={BOARD.x + BOARD.w / 2}
          y={BOARD.y + BOARD.h - 10.5}
          textAnchor="middle"
          fontSize="15"
          fontWeight="800"
          fill="#ffffff"
        >
          {compare === 'below' ? '▼ ' : compare === 'above' ? '▲ ' : '= '}
          {compareLabel}
        </text>
      </g>
    </Board>
  );
}

function PlanPanel({
  data,
  props,
  solved,
  alert,
}: PanelProps & { data: Extract<WindseedData, { mode: 'plan' }> }) {
  const wheel = planCounts(data, props.setup);
  const surplus = Math.max(0, -wheel.H);
  return (
    <Board title="The gardeners’ brief" alert={alert !== null}>
      {alert === 'first' && <AlertRing y={60} height={40} />}
      {alert === 'second' && <AlertRing y={104} height={40} />}
      {alert === 'surplus' && <AlertRing y={150} height={54} />}
      {data.brief.map((brief, i) => {
        const y = 84 + i * 44;
        const symbol = brief.symbols[0] ?? 'P';
        return (
          <g key={brief.label}>
            <circle
              cx={BOARD.x + 30}
              cy={y - 5}
              r="10"
              fill={SYMBOL_FILL[symbol][0]}
              stroke={SYMBOL_DEEP[symbol]}
              strokeWidth="1.8"
            />
            <g transform={`translate(${BOARD.x + 30} ${y - 5})`}>
              <Glyph symbol={symbol} size={14} />
            </g>
            <text
              x={BOARD.x + 48}
              y={y}
              fontSize={brief.label.length > 16 ? 11.5 : 15}
              fontWeight="800"
              fill={ink}
            >
              {brief.label}
            </text>
            <circle
              cx={BOARD.x + BOARD.w - 26}
              cy={y - 5}
              r="8.5"
              fill={solved ? '#ffd166' : '#e9e2d2'}
              stroke={solved ? brass : '#b8ab90'}
              strokeWidth="1.8"
              className={solved ? 'wsp-glow' : undefined}
              style={{ animationDelay: `${i * 0.3}s` }}
            />
            {/* The share of the ring this request asks for. */}
            <rect
              x={BOARD.x + 48}
              y={y + 7}
              width="118"
              height="8"
              rx="4"
              fill="#e9e2d2"
            />
            {brief.equal ? (
              <>
                <rect
                  x={BOARD.x + 48}
                  y={y + 7}
                  width="59"
                  height="8"
                  rx="4"
                  fill={SYMBOL_FILL[brief.equal[0]][0]}
                />
                <rect
                  x={BOARD.x + 107}
                  y={y + 7}
                  width="59"
                  height="8"
                  rx="4"
                  fill={SYMBOL_FILL[brief.equal[1]][0]}
                />
              </>
            ) : (
              <rect
                x={BOARD.x + 48}
                y={y + 7}
                width={
                  118 *
                  ((brief.fraction?.[0] ?? 0) / (brief.fraction?.[1] ?? 1))
                }
                height="8"
                rx="4"
                fill={SYMBOL_FILL[symbol][0]}
              />
            )}
            {solved && (
              <circle
                cx={BOARD.x + BOARD.w - 28.5}
                cy={y - 7.5}
                r="2.4"
                fill="#fff7dd"
              />
            )}
          </g>
        );
      })}
      {/* Fitted counts, and the shelf when tiles overflow the ring. */}
      {(['P', 'S', 'H'] as const).map((symbol, i) => {
        const x = BOARD.x + 18 + i * 62;
        const count = symbol === 'H' ? Math.max(0, wheel.H) : wheel[symbol];
        return (
          <g key={symbol}>
            <rect
              x={x}
              y={156}
              width="54"
              height="34"
              rx="9"
              fill={SYMBOL_FILL[symbol][1]}
              stroke={SYMBOL_DEEP[symbol]}
              strokeWidth="1.8"
            />
            <g transform={`translate(${x + 15} 173)`}>
              <Glyph symbol={symbol} size={19} colour={SYMBOL_DEEP[symbol]} />
            </g>
            <text
              x={x + 38}
              y={180}
              textAnchor="middle"
              fontSize="19"
              fontWeight="850"
              fill={ink}
            >
              {count}
            </text>
          </g>
        );
      })}
      {surplus > 0 && (
        <g>
          <rect
            x={BOARD.x + 14}
            y={206}
            width={BOARD.w - 28}
            height="5"
            rx="2.5"
            fill={wood}
          />
          {list(surplus).map((i) => (
            <g
              key={i}
              transform={`translate(${BOARD.x + 24 + i * Math.min(20, 108 / surplus)} ${206 - Math.min(7, 48 / surplus)}) scale(${Math.min(0.8, 6 / surplus)})`}
            >
              <rect
                x="-8"
                y="-8"
                width="16"
                height="16"
                rx="4"
                fill={SYMBOL_FILL[i % 2 ? 'S' : 'P'][0]}
                stroke={cream}
                strokeWidth="1.4"
              />
              <Glyph symbol={i % 2 ? 'S' : 'P'} size={12} />
            </g>
          ))}
          <text
            x={BOARD.x + BOARD.w - 14}
            y={203}
            textAnchor="end"
            fontSize="12"
            fontWeight="800"
            fill={deepen(amber, '#fffaf0')}
          >
            {surplus} spare
          </text>
        </g>
      )}
    </Board>
  );
}

/* ---------- celebration ---------- */

function Celebration() {
  return (
    <g>
      {list(9).map((i) => (
        <g
          key={i}
          className="wsp-fall"
          style={{ animationDelay: `${i * 0.36}s` }}
          transform={`translate(${52 + i * 48} 26)`}
        >
          <path
            d="M0 -9 Q8 -2 0 10 Q-8 -2 0 -9z"
            fill={i % 3 === 0 ? '#f2a0ba' : i % 3 === 1 ? '#f6c453' : '#8fd0c2'}
            opacity="0.95"
          />
        </g>
      ))}
      {[18, 466].map((x, i) => (
        <g
          key={x}
          className="wsp-bloom"
          style={{ animationDelay: `${i * 0.25}s` }}
          transform={`translate(${x} 208)`}
        >
          <Plant x={0} y={0} scale={0.58} />
        </g>
      ))}
    </g>
  );
}

/** Which board row a misconception points at, for the amber ring. */
function alertRow(misconception: string | null): string | null {
  if (!misconception) return null;
  if (misconception === 'forecast-other' || misconception === 'wind-l1-shell')
    return 'other';
  if (
    misconception.startsWith('forecast') ||
    misconception.startsWith('wind-l1') ||
    misconception.startsWith('wind-l3') ||
    misconception.startsWith('wind-l6') ||
    misconception === 'wind-r1-spirals'
  )
    return 'event';
  if (
    misconception === 'record-turns' ||
    misconception === 'wind-l2-wheel-places'
  )
    return 'turns';
  if (
    misconception === 'record-compare' ||
    misconception === 'wind-l2-sixth-petal' ||
    misconception === 'wind-l4-empty-strip' ||
    misconception === 'wind-l7-shorter-strip'
  )
    return 'compare';
  if (
    misconception.startsWith('record') ||
    misconception.startsWith('wind-l4') ||
    misconception.startsWith('wind-l7') ||
    misconception === 'wind-r2-design'
  )
    return 'hits';
  if (misconception === 'plan-surplus') return 'surplus';
  if (misconception === 'plan-first') return 'first';
  return 'second';
}

export function Scene(props: SceneProps) {
  const id = useSvgId('windseed');
  const data = windseedData(props.level);
  const solved = props.outcome === 'solved';
  const tested = wasTested(props.outcome) && !solved;
  const supported = props.supported ?? false;
  const alert = tested ? alertRow(props.misconception) : null;

  const symbols: Symbol[] =
    data.mode === 'plan'
      ? [
          ...list(Math.min(Number(props.setup.petals), data.sectors)).map(
            (): Symbol => 'P',
          ),
          ...list(Math.max(0, data.sectors - Number(props.setup.petals)))
            .slice(0, Number(props.setup.spirals))
            .map((): Symbol => 'S'),
        ].concat(
          list(Math.max(0, planCounts(data, props.setup).H)).map(
            (): Symbol => 'H',
          ),
        )
      : wheelSymbols(data.wheel);
  const highlight =
    data.mode === 'forecast'
      ? new Set(
          symbols.flatMap((symbol, i) =>
            data.event.includes(symbol) ? [i] : [],
          ),
        )
      : data.mode === 'record'
        ? new Set(
            symbols.flatMap((symbol, i) => (symbol === data.target ? [i] : [])),
          )
        : undefined;
  const groups =
    data.mode === 'plan' ? (data.sectors % 4 === 0 ? 4 : 3) : undefined;

  return (
    <Backdrop id={id} solved={solved}>
      <Planter x={8} y={196} width={64} />
      {/* A pinwheel turning in the breeze beside the wheel. */}
      <g transform="translate(228 150)">
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="58"
          stroke={woodDark}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g className="wsp-spin">
          {list(6).map((i) => (
            <path
              key={i}
              d="M0 0 L7 -20 Q14 -12 9 -2 Z"
              fill={i % 2 ? '#f6c453' : SYMBOL_FILL.S[0]}
              stroke={cream}
              strokeWidth="1.2"
              transform={`rotate(${i * 60})`}
            />
          ))}
        </g>
        <circle r="4" fill={brass} stroke="#8a6420" strokeWidth="1.2" />
      </g>
      <Wheel
        symbols={symbols}
        highlight={highlight}
        solved={solved}
        tested={tested}
        runs={props.runs ?? 0}
        supported={supported}
        groups={groups}
      />
      {data.mode === 'forecast' && (
        <ForecastPanel
          data={data}
          props={props}
          solved={solved}
          alert={alert}
        />
      )}
      {data.mode === 'record' && (
        <RecordPanel data={data} props={props} solved={solved} alert={alert} />
      )}
      {data.mode === 'plan' && (
        <PlanPanel data={data} props={props} solved={solved} alert={alert} />
      )}
      <TileStrip
        symbols={symbols}
        highlight={highlight}
        supported={supported}
      />
      <g transform="translate(362 240)">
        <Tab
          x={0}
          y={0}
          text={`${solved ? '★ ' : ''}${data.feature}`}
          fill={solved ? '#1d6b3a' : '#33566b'}
          size={13.5}
          padding={9}
        />
      </g>
      {solved && <Celebration />}
    </Backdrop>
  );
}

/* ---------- 3D: the rooftop garden tabletop ---------- */

const SYMBOL_3D: Readonly<Record<Symbol, string>> = {
  P: '#e86a92',
  S: '#1f8a7a',
  H: '#3d84bd',
};

function planter3(x: number, z: number, solved: boolean): Solid[] {
  const solids: Solid[] = [
    box3([x, 0.14, z], [0.85, 0.28, 0.4], '#b4653f', { rough: 0.8 }),
    box3([x, 0.29, z], [0.9, 0.05, 0.45], '#c97a4e', { rough: 0.8 }),
  ];
  for (const dx of [-0.26, 0, 0.26]) {
    solids.push(
      ball3([x + dx, 0.48, z], 0.34, dx === 0 ? leafLight : leaf, {
        size: [0.34, 0.3, 0.3],
        rough: 0.95,
      }),
    );
    if (solved || dx !== 0)
      solids.push(
        ball3([x + dx + 0.1, 0.6, z + 0.12], 0.09, '#f2a0ba', { rough: 0.6 }),
        ball3([x + dx - 0.12, 0.55, z + 0.14], 0.07, '#ffffff', { rough: 0.6 }),
      );
  }
  return solids;
}

/** The upright sector wheel on its stand, centred near the origin. */
function wheel3(symbols: readonly Symbol[], solved: boolean): Solid[] {
  const centre: readonly [number, number, number] = [-0.55, 1.12, -0.15];
  const radius = 0.62;
  const solids: Solid[] = [
    // Stand legs and crossbar.
    stick(
      [centre[0] - 0.1, centre[1] - 0.2, centre[2]],
      [centre[0] - 0.42, 0.02, centre[2] + 0.1],
      0.055,
      woodDark,
    ),
    stick(
      [centre[0] + 0.1, centre[1] - 0.2, centre[2]],
      [centre[0] + 0.42, 0.02, centre[2] + 0.1],
      0.055,
      woodDark,
    ),
    stick(
      [centre[0], centre[1] - 0.1, centre[2] - 0.05],
      [centre[0], 0.02, centre[2] - 0.45],
      0.05,
      woodDark,
    ),
    box3([centre[0], 0.05, centre[2] + 0.08], [1.0, 0.1, 0.34], '#b4653f', {
      rough: 0.8,
    }),
    // Rim and hub.
    {
      shape: 'torus',
      at: centre,
      size: [radius * 2 + 0.1, 0.07, radius * 2 + 0.1],
      color: wood,
      turn: [0, 90, 0],
      rough: 0.65,
    },
    disc3([centre[0], centre[1], centre[2] + 0.02], 0.52, 0.05, '#fdf6e3', {
      turn: [0, 90, 0],
    }),
    ball3([centre[0], centre[1], centre[2] + 0.07], 0.13, brass, {
      metal: true,
    }),
    // Pointer at the top.
    {
      shape: 'cone',
      at: [centre[0], centre[1] + radius + 0.16, centre[2] + 0.03],
      size: [0.14, 0.2, 0.06],
      color: brass,
      metal: true,
      turn: [0, 180, 0],
    },
  ];
  symbols.forEach((symbol, i) => {
    const angle = ((i + 0.5) / symbols.length) * Math.PI * 2;
    const x = centre[0] + Math.sin(angle) * (radius - 0.14);
    const y = centre[1] + Math.cos(angle) * (radius - 0.14);
    const tileWidth = (2 * Math.PI * (radius - 0.14)) / symbols.length - 0.025;
    solids.push(
      box3(
        [x, y, centre[2] + 0.015],
        [tileWidth, 0.27, 0.045],
        SYMBOL_3D[symbol],
        {
          turn: [0, 0, (-angle * 180) / Math.PI],
          rough: 0.55,
          glow: solved ? 0.16 : 0,
        },
      ),
      ball3([x, y, centre[2] + 0.055], 0.075, '#ffffff', {
        size: [0.075, 0.075, 0.03],
        rough: 0.5,
      }),
    );
    // A spoke on every other boundary.
    if (i % 2 === 0) {
      const edge = (i / symbols.length) * Math.PI * 2;
      solids.push(
        stick(
          [centre[0], centre[1], centre[2] - 0.01],
          [
            centre[0] + Math.sin(edge) * radius,
            centre[1] + Math.cos(edge) * radius,
            centre[2] - 0.01,
          ],
          0.022,
          wood,
        ),
      );
    }
  });
  return solids;
}

/** The board beside the wheel: lamp rails, recording tiles or brief lamps. */
function board3(
  data: WindseedData,
  setup: SceneProps['setup'],
  solved: boolean,
): Solid[] {
  const x = 0.95;
  const solids: Solid[] = [
    box3([x, 0.78, -0.2], [1.25, 1.5, 0.07], cream, { rough: 0.7 }),
    box3([x, 1.46, -0.16], [1.25, 0.16, 0.03], leaf),
    stick([x - 0.45, 0.05, -0.1], [x - 0.45, 0.35, -0.18], 0.045, woodDark),
    stick([x + 0.45, 0.05, -0.1], [x + 0.45, 0.35, -0.18], 0.045, woodDark),
  ];
  const lamp = (lx: number, ly: number, on: boolean, colour = '#ffd166') =>
    ball3([lx, ly, -0.13], 0.075, on ? colour : '#e9e2d2', {
      size: [0.075, 0.075, 0.04],
      glow: on && solved ? 0.9 : on ? 0.35 : 0,
      rough: 0.4,
    });
  if (data.mode === 'forecast') {
    const places = totalPlaces(data.wheel);
    const rows: readonly (readonly [number, number])[] = [
      [Number(setup.event), 1.12],
      [Number(setup.other), 0.72],
    ];
    for (const [lit, y] of rows)
      for (let i = 0; i < places; i += 1)
        solids.push(
          lamp(x - 0.48 + i * (0.96 / Math.max(1, places - 1)), y, i < lit),
        );
  } else if (data.mode === 'record') {
    const frames = data.strips.flat();
    frames.forEach((symbol, i) => {
      const col = i % 6;
      const row = Math.floor(i / 6);
      solids.push(
        box3(
          [x - 0.45 + col * 0.18, 1.16 - row * 0.2, -0.14],
          [0.15, 0.15, 0.035],
          symbol === data.target ? SYMBOL_3D[symbol] : '#e9e2d2',
          { rough: 0.6 },
        ),
      );
    });
    const hits = Number(setup.hits);
    const turns = Math.max(1, Number(setup.turns));
    solids.push(
      box3([x, 0.62, -0.14], [1.0, 0.09, 0.03], '#e9e2d2'),
      box3(
        [x - 0.5 + (hits / turns) * 0.5, 0.62, -0.12],
        [Math.max(0.03, hits / turns), 0.09, 0.035],
        SYMBOL_3D[data.target],
      ),
      box3([x, 0.44, -0.14], [1.0, 0.09, 0.03], '#e9e2d2'),
      box3(
        [
          x - 0.5 + (data.wheel[data.target] / totalPlaces(data.wheel)) * 0.5,
          0.44,
          -0.12,
        ],
        [data.wheel[data.target] / totalPlaces(data.wheel), 0.09, 0.035],
        '#5a7a8c',
      ),
    );
  } else {
    const wheel = planCounts(data, setup);
    data.brief.forEach((brief, i) => {
      const symbol = brief.symbols[0] ?? 'P';
      solids.push(
        disc3(
          [x - 0.42, 1.14 - i * 0.34, -0.13],
          0.17,
          0.04,
          SYMBOL_3D[symbol],
          {
            turn: [0, 90, 0],
          },
        ),
        lamp(x + 0.42, 1.14 - i * 0.34, solved),
        box3([x + 0.02, 1.14 - i * 0.34, -0.14], [0.55, 0.07, 0.03], '#e9e2d2'),
      );
    });
    (['P', 'S', 'H'] as const).forEach((symbol, i) => {
      const count = Math.max(0, wheel[symbol]);
      solids.push(
        box3(
          [x - 0.36 + i * 0.36, 0.34, -0.13],
          [0.28, 0.2, 0.04],
          SYMBOL_3D[symbol],
          {
            rough: 0.6,
          },
        ),
      );
      for (let k = 0; k < Math.min(count, 6); k += 1)
        solids.push(
          lamp(x - 0.46 + i * 0.36 + k * 0.045, 0.52, true, '#ffffff'),
        );
    });
    if (wheel.H < 0)
      solids.push(box3([x, 0.16, -0.05], [1.0, 0.04, 0.22], wood));
  }
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = windseedData(level);
  const solved = outcome === 'solved';
  const symbols: Symbol[] =
    data.mode === 'plan'
      ? [
          ...list(Math.min(Number(setup.petals), data.sectors)).map(
            (): Symbol => 'P',
          ),
          ...list(Math.max(0, data.sectors - Number(setup.petals)))
            .slice(0, Number(setup.spirals))
            .map((): Symbol => 'S'),
          ...list(Math.max(0, planCounts(data, setup).H)).map(
            (): Symbol => 'H',
          ),
        ]
      : wheelSymbols(data.wheel);

  const solids: Solid[] = [
    // Tiled roof deck and parapet.
    ...place(planks(5.4, 3.6, ['#d99a68', '#c98a58'], 9), [0, 0.03, 0.2]),
    box3([0, 0.32, -1.55], [5.4, 0.64, 0.18], '#cbb59a', { rough: 0.9 }),
    box3([-2.62, 0.32, 0.1], [0.18, 0.64, 3.4], '#c3ab8c', { rough: 0.9 }),
    box3([2.62, 0.32, 0.1], [0.18, 0.64, 3.4], '#c3ab8c', { rough: 0.9 }),
    // Distant rooftops.
    ...(
      [
        [-2.1, 1.5, 0.8],
        [-1.1, 2.0, 0.65],
        [1.5, 1.7, 0.75],
        [2.4, 2.3, 0.6],
      ] as const
    ).map(([x, h, w], i) =>
      box3(
        [x, h / 2, -2.9 - (i % 2) * 0.5],
        [w, h, 0.7],
        i % 2 ? '#9db8c4' : '#8aa9ba',
        {
          rough: 1,
        },
      ),
    ),
    // The pool with its stone rim and a shell fountain.
    disc3([-1.85, 0.05, 0.95], 1.25, 0.1, '#a4875c', { rough: 0.9 }),
    disc3([-1.85, 0.1, 0.95], 1.1, 0.06, '#4aa3c4', { rough: 0.08 }),
    {
      shape: 'torus',
      at: [-1.85, 0.13, 0.95],
      size: [0.62, 0.035, 0.62],
      color: '#bfe6f2',
      clear: solved ? 0.25 : 0.55,
      rough: 0.1,
    },
    disc3([-1.85, 0.24, 0.95], 0.16, 0.3, '#8a9ba8', { taper: 0.7, sides: 8 }),
    ball3([-1.85, 0.45, 0.95], 0.17, '#f2d8c9', {
      size: [0.17, 0.13, 0.1],
      rough: 0.5,
    }),
    // Planters and a pinwheel.
    ...planter3(-2.05, -0.95, solved),
    ...planter3(2.05, 0.85, solved),
    stick([0.18, 0.02, 0.75], [0.18, 0.78, 0.75], 0.035, woodDark),
    ...list(6).map((i) =>
      triangle(
        [0.18, 0.82, 0.78],
        0.17,
        0.24,
        i % 2 ? '#f6c453' : SYMBOL_3D.S,
        i * 60 + 24,
      ),
    ),
    ball3([0.18, 0.82, 0.8], 0.07, brass, { metal: true }),
    // String lights over the garden.
    ...rope([-2.5, 2.15, -1.2], [2.5, 2.3, -1.2], 0.34, 0.012, '#7a5a36', 10),
    ...list(9).map((i) => {
      const t = (i + 0.5) / 9;
      return ball3(
        [-2.5 + 5 * t, 2.15 + 0.15 * t - 4 * 0.34 * t * (1 - t) - 0.05, -1.2],
        0.07,
        '#ffd166',
        { glow: solved ? 1 : 0.45, rough: 0.3 },
      );
    }),
    ...wheel3(symbols, solved),
    ...board3(data, setup, solved),
  ];

  return {
    solids,
    focus: [0.1, 0.75, -0.1],
    distance: 4.4,
    sky: '#a8d8ea',
    horizon: '#fdeed3',
    lighting: 'day',
    shadowSpan: 3.2,
    sun: [3, 5, 3.5],
    lamps: solved
      ? [{ at: [0, 1.7, 1.2], color: '#ffd166', power: 0.7, reach: 3 }]
      : undefined,
  };
}
