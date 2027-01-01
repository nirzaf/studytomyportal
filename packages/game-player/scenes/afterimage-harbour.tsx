import { useEffect, useRef, useState } from 'react';
import {
  afterimageData,
  factorText,
  pairHeight,
  signOf,
  wheelTurn,
  type AfterimageData,
} from '@studytomy/game-engine/afterimage-harbour';
import type { Setup } from '@studytomy/game-engine/types';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { stick } from './grade7-props';

const night = '#0a1226';
const brass = '#d9a441';
const trail = '#ffd166';
const trailHot = '#fff3c4';
const cyan = '#6ee7e0';
const coral = '#ff8a66';
const ink = '#eef3ff';
const faint = '#8fa3c8';
const miss = '#ffb020';

/* The square viewfinder: x and y both run from -5 to 5. */
const FX = 122;
const FY = 12;
const CELL = 23.6;
const px = (x: number) => FX + (x + 5) * CELL;
const py = (y: number) => FY + (5 - y) * CELL;
/** A number with a true minus sign, as in the equations. */
const num = (n: number) => String(n).replace('-', '−');
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

function Style() {
  return (
    <style>{`
      .ah-move{transition:transform .55s cubic-bezier(.34,1.3,.5,1),opacity .4s}
      .ah-fade{transition:opacity .5s}
      .ah-tap{cursor:pointer}
      .ah-tap:hover{opacity:.85}
      @keyframes ah-twinkle{0%,100%{opacity:.25}50%{opacity:1}}
      @keyframes ah-shimmer{0%,100%{opacity:.35}50%{opacity:.8}}
      @keyframes ah-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
      .ah-twinkle{animation:ah-twinkle 3s ease-in-out infinite}
      .ah-shimmer{animation:ah-shimmer 2.6s ease-in-out infinite}
      .ah-draw{stroke-dasharray:1;animation:ah-draw 1.6s ease-out both}
      @media (prefers-reduced-motion:reduce){
        .ah-move,.ah-fade{transition:none}
        .ah-twinkle,.ah-shimmer,.ah-draw{animation:none}
        .ah-draw{stroke-dasharray:none}
      }
    `}</style>
  );
}

/** The harbour at night behind the viewfinder glass. */
function Harbour({ id, solved }: { id: string; solved: boolean }) {
  const buildings: readonly (readonly [number, number, number])[] = [
    [0, 118, 44],
    [40, 92, 36],
    [72, 132, 30],
    [378, 104, 38],
    [412, 84, 34],
    [442, 126, 38],
  ];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060b1d" />
          <stop offset="0.6" stopColor={night} />
          <stop offset="1" stopColor="#16264a" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b3560" />
          <stop offset="1" stopColor="#0a1834" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={trail} stopOpacity="0.5" />
          <stop offset="1" stopColor={trail} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-frame`}>
          <rect x={FX} y={FY} width={CELL * 10} height={CELL * 10} rx="6" />
        </clipPath>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      {[
        [24, 30],
        [66, 18],
        [98, 52],
        [392, 26],
        [430, 48],
        [462, 20],
        [52, 76],
        [406, 70],
        [140, 8],
        [330, 6],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i % 3 === 0 ? 1.8 : 1.1}
          fill="#dbe7ff"
          className="ah-twinkle"
          style={{ animationDelay: `${i * 0.37}s` }}
        />
      ))}
      <circle cx="448" cy="34" r="15" fill="#f4ecd8" opacity="0.92" />
      <circle cx="442" cy="30" r="13" fill="#0a1226" opacity="0.55" />
      {/* Skyline silhouettes with lit windows, either side of the frame. */}
      {buildings.map(([x, top, w], i) => (
        <g key={i}>
          <rect x={x} y={top} width={w} height={206 - top} fill="#0d1830" />
          <path
            d={`M${x - 2} ${top} L${x + w / 2} ${top - 12} L${x + w + 2} ${top}z`}
            fill="#0d1830"
          />
          {Array.from({ length: 6 }, (_, j) => (
            <rect
              key={j}
              x={x + 6 + (j % 3) * (w / 3)}
              y={top + 12 + Math.floor(j / 3) * 26}
              width="5"
              height="7"
              fill={(i + j) % 3 === 0 ? trail : '#33507e'}
              opacity={(i + j) % 3 === 0 ? 0.95 : 0.7}
            />
          ))}
        </g>
      ))}
      {/* Quay and water with shimmering reflections. */}
      <rect x="0" y="204" width="480" height="10" fill="#13233f" />
      <rect x="0" y="214" width="480" height="46" fill={`url(#${id}-water)`} />
      {[18, 64, 118, 196, 268, 344, 414, 452].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${224 + (i % 3) * 9} h${22 + (i % 4) * 7}`}
          stroke={i % 2 ? cyan : trail}
          strokeWidth="2.4"
          strokeLinecap="round"
          className="ah-shimmer"
          style={{ animationDelay: `${i * 0.4}s` }}
        />
      ))}
      {solved && (
        <circle
          cx="240"
          cy="130"
          r="150"
          fill={`url(#${id}-halo)`}
          opacity="0.5"
        />
      )}
    </g>
  );
}

/** Iru behind her tripod camera, left of the frame. */
function Iru({ solved }: { solved: boolean }) {
  return (
    <g transform="translate(34 118)">
      <ellipse cx="26" cy="92" rx="34" ry="5" fill="#000" opacity="0.4" />
      {/* Tripod */}
      <path
        d="M34 44 L16 90 M34 44 L36 90 M34 44 L54 90"
        stroke="#3d5a80"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Camera body and lens aimed at the frame */}
      <rect
        x="18"
        y="26"
        width="34"
        height="22"
        rx="5"
        fill="#1c2f4d"
        stroke={brass}
        strokeWidth="1.8"
      />
      <path
        d="M52 31 L66 36 L66 43 L52 48z"
        fill="#13233f"
        stroke={brass}
        strokeWidth="1.6"
      />
      <circle cx="66" cy="39.5" r="4" fill={cyan} opacity="0.9" />
      <rect
        x="26"
        y="19"
        width="14"
        height="8"
        rx="3"
        fill="#1c2f4d"
        stroke={brass}
        strokeWidth="1.4"
      />
      {solved && (
        <circle
          cx="72"
          cy="39"
          r="12"
          fill={trail}
          opacity="0.35"
          className="ah-shimmer"
        />
      )}
      {/* Iru: coat, scarf, hair in a knot, hand on the shutter */}
      <path d="M2 34 Q12 26 22 34 L25 66 Q12 71 -1 66z" fill="#7a3b69" />
      <path
        d="M20 38 L34 34"
        stroke="#7a3b69"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M3 40 L-6 56"
        stroke="#7a3b69"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M6 66 L4 88 M19 66 L21 88"
        stroke="#16264a"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="12" cy="18" r="10.5" fill="#8a5a3b" />
      <path
        d="M2 16 Q3 6 12 6 Q22 6 22 17 Q17 10 12 11 Q6 10 2 16z"
        fill="#17110e"
      />
      <circle cx="4" cy="6" r="4.6" fill="#17110e" />
      <path d="M4 26 Q12 31 21 26 L22 33 Q12 37 3 33z" fill={trail} />
      <circle cx="17" cy="19" r="1.3" fill="#17110e" />
      <path
        d="M16 24 Q19 26 21 24"
        fill="none"
        stroke="#17110e"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <Tab x={14} y={104} text="Iru" fill="#1c2f4d" size={10} padding={4} />
    </g>
  );
}

/** The contact sheet filling up on the right as shots are saved. */
function ContactSheet({
  levelId,
  solved,
}: {
  levelId: string;
  solved: boolean;
}) {
  const short = levelId.split('-').at(-1) ?? '';
  const base =
    short === 'bonus'
      ? 8
      : short.startsWith('r')
        ? 7
        : Math.max(0, Number(short.slice(1)) - 1);
  const filled = Math.min(8, base + (solved ? 1 : 0));
  return (
    <g transform="translate(384 96)">
      <rect
        width="86"
        height="104"
        rx="9"
        fill="#0d1830"
        stroke="#33507e"
        strokeWidth="1.6"
      />
      <text
        x="43"
        y="16"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="800"
        fill={faint}
      >
        contact sheet
      </text>
      {Array.from({ length: 8 }, (_, i) => {
        const x = 9 + (i % 2) * 38;
        const y = 24 + Math.floor(i / 2) * 20;
        const on = i < filled;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width="32"
              height="16"
              rx="3"
              fill={on ? '#1b3560' : '#0a1226'}
              stroke={on ? brass : '#263c63'}
              strokeWidth="1.2"
            />
            {on && (
              <path
                d={`M${x + 4} ${y + (i % 2 ? 4 : 12)} Q${x + 16} ${y + (i % 2 ? 14 : 2)} ${x + 28} ${y + (i % 2 ? 4 : 12)}`}
                fill="none"
                stroke={trail}
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Grid, axes, harbour line and tick labels inside the viewfinder. */
function FrameGrid({ id }: { id: string }) {
  return (
    <g>
      <rect
        x={FX - 5}
        y={FY - 5}
        width={CELL * 10 + 10}
        height={CELL * 10 + 10}
        rx="10"
        fill="#0d1830"
        opacity="0.72"
        stroke={brass}
        strokeWidth="2"
      />
      <g clipPath={`url(#${id}-frame)`}>
        <rect
          x={FX}
          y={FY}
          width={CELL * 10}
          height={CELL * 10}
          fill="#101f3d"
          opacity="0.55"
        />
        {/* Faint harbour silhouette inside the glass */}
        <path
          d={`M${FX} ${py(0)} L${FX + 40} ${py(0)} L${FX + 52} ${py(1.6)} L${FX + 74} ${py(1.6)} L${FX + 84} ${py(0)} H${FX + CELL * 10} V${FY + CELL * 10} H${FX}z`}
          fill="#0a1834"
          opacity="0.65"
        />
        {Array.from({ length: 11 }, (_, i) => i - 5).map((v) => (
          <g key={v}>
            <line
              x1={px(v)}
              y1={FY}
              x2={px(v)}
              y2={FY + CELL * 10}
              stroke="#33507e"
              strokeWidth={v === 0 ? 1.6 : 0.8}
              opacity={v === 0 ? 0.9 : 0.5}
            />
            <line
              x1={FX}
              y1={py(v)}
              x2={FX + CELL * 10}
              y2={py(v)}
              stroke="#33507e"
              strokeWidth="0.8"
              opacity="0.5"
            />
          </g>
        ))}
        {/* The raised harbour line */}
        <line
          x1={FX}
          y1={py(0)}
          x2={FX + CELL * 10}
          y2={py(0)}
          stroke={brass}
          strokeWidth="3"
        />
        {Array.from({ length: 11 }, (_, i) => i - 5).map((v) => (
          <text
            key={v}
            x={px(v) + (v === -5 ? 4 : v === 5 ? -4 : 0)}
            y={py(0) + 14}
            textAnchor={v === -5 ? 'start' : v === 5 ? 'end' : 'middle'}
            fontSize="9"
            fontWeight="700"
            fill={v === 0 ? brass : faint}
          >
            {num(v)}
          </text>
        ))}
        {[-4, -2, 2, 4].map((v) => (
          <text
            key={v}
            x={FX + 4}
            y={py(v) + 3}
            fontSize="9"
            fontWeight="700"
            fill={faint}
          >
            {num(v)}
          </text>
        ))}
      </g>
    </g>
  );
}

/** A parabola path across the frame, sampled from its coefficients. */
// Clip the actual parabola at the four edges. A hidden turn can leave two
// separate branches. Joining them along the rim would suggest a flat segment.
function visibleSpans(fn: (x: number) => number) {
  const c = fn(0);
  const b = (fn(1) - fn(-1)) / 2;
  const a = fn(1) - b - c;
  const cuts = new Set([-5, 5]);
  for (const edge of [-5, 5]) {
    const discriminant = b * b - 4 * a * (c - edge);
    if (discriminant <= 0) continue;
    for (const sign of [-1, 1]) {
      const x = (-b + sign * Math.sqrt(discriminant)) / (2 * a);
      if (x > -5 && x < 5) cuts.add(x);
    }
  }
  const sorted = [...cuts].sort((x, y) => x - y);
  return sorted.slice(1).flatMap((right, i) => {
    const left = sorted[i];
    return Math.abs(fn((left + right) / 2)) <= 5
      ? [[left, right] as const]
      : [];
  });
}

function curvePath(fn: (x: number) => number): string {
  return visibleSpans(fn)
    .map(([left, right]) => {
      const centre = (left + right) / 2;
      // A quadratic Bézier interpolates the midpoint with weights 1:2:1.
      const control = 2 * fn(centre) - (fn(left) + fn(right)) / 2;
      return `M${px(left)} ${py(fn(left))} Q${px(centre)} ${py(control)} ${px(right)} ${py(fn(right))}`;
    })
    .join(' ');
}

function Offscreen({
  x,
  y,
  lower = false,
}: {
  x: number;
  y: number;
  /** Set when another off-screen reading stands beside this one. */
  lower?: boolean;
}) {
  return (
    <Tab
      // Left of the frame, off the numbers that stand along its edge.
      x={x < -3.5 ? FX - 27 : px(x)}
      y={py(y > 0 ? 3 : Math.abs(x) > 3.5 ? -3 : -1.4) + (lower ? 19 : 0)}
      text={`${y > 0 ? '↑' : '↓'} y=${num(y)}`}
      fill="#14555a"
      size={10}
      padding={4}
    />
  );
}

/** The trail function implied by a setup, for each mode. */
function trailOf(data: AfterimageData, setup: Setup): (x: number) => number {
  if (data.mode === 'pin') {
    const h = Number(setup.h);
    const k = Number(setup.k);
    const s = signOf(setup);
    return (x) => s * (x - h) ** 2 + k;
  }
  if (data.mode === 'pair') return (x) => pairHeight(data, x);
  const p = Number(setup.p);
  const q = Number(setup.q);
  const s = signOf(setup);
  return (x) => s * (x + p) * (x + q);
}

function Trail({
  id,
  data,
  setup,
  solved,
  ghost,
}: {
  id: string;
  data: AfterimageData;
  setup: Setup;
  solved: boolean;
  ghost: boolean;
}) {
  const d = curvePath(trailOf(data, setup));
  return (
    <g clipPath={`url(#${id}-frame)`} className="ah-fade">
      {ghost ? (
        <path
          d={d}
          fill="none"
          stroke={faint}
          strokeWidth="2"
          strokeDasharray="6 6"
          opacity="0.75"
        />
      ) : (
        <>
          <path
            d={d}
            fill="none"
            stroke={trail}
            strokeWidth="9"
            strokeLinecap="round"
            opacity="0.22"
            pathLength="1"
            className="ah-draw"
          />
          <path
            d={d}
            fill="none"
            stroke={solved ? trailHot : trail}
            strokeWidth="3.4"
            strokeLinecap="round"
            pathLength="1"
            className="ah-draw"
          />
        </>
      )}
    </g>
  );
}

function MissMark({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="12"
        fill="none"
        stroke={miss}
        strokeWidth="2.6"
        strokeDasharray="5 4"
      />
      <text
        x={x}
        y={y + 5.5}
        textAnchor="middle"
        fontSize="15"
        fontWeight="900"
        fill={miss}
      >
        !
      </text>
    </g>
  );
}

function Pad({
  x,
  y,
  sign,
  onTap,
  label,
}: {
  x: number;
  y: number;
  sign: string;
  onTap: () => void;
  label: string;
}) {
  return (
    <g className="ah-tap" onClick={onTap} role="button" aria-label={label}>
      <rect x={x - 16} y={y - 16} width="32" height="32" fill="transparent" />
      <circle
        cx={x}
        cy={y}
        r="11.5"
        fill="#1c2f4d"
        stroke={brass}
        strokeWidth="1.8"
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        fill={trailHot}
      >
        {sign}
      </text>
    </g>
  );
}

interface Frame {
  tested: boolean;
  solved: boolean;
  supported: boolean;
  id: string;
  onSet: SceneProps['onSet'];
}

function PinScene({
  data,
  setup,
  frame,
}: {
  data: Extract<AfterimageData, { mode: 'pin' }>;
  setup: Setup;
  frame: Frame;
}) {
  const h = Number(setup.h);
  const k = Number(setup.k);
  const down = setup.opening === 'down';
  return (
    <g>
      <Tab
        x={240}
        y={FY - 2}
        text={data.equation}
        fill="#1c2f4d"
        size={12}
        padding={5}
      />
      {data.guideX !== undefined && (
        <g>
          <line
            x1={px(data.guideX)}
            y1={FY}
            x2={px(data.guideX)}
            y2={FY + CELL * 10}
            stroke={cyan}
            strokeWidth="2"
            strokeDasharray="7 5"
            opacity="0.85"
          />
          <Tab
            x={px(data.guideX)}
            y={FY + CELL * 10 - 4}
            text="customs sign"
            fill="#14555a"
            size={9}
            padding={3}
          />
        </g>
      )}
      {frame.supported &&
        [-1, 1].map((d) => {
          const height = (down ? -1 : 1) * d * d + k;
          return (
            <g key={d}>
              <rect
                x={px(h + d) - 8}
                y={py(clamp(Math.max(height, 0), -5, 5))}
                width="16"
                height={Math.abs(py(clamp(height, -5, 5)) - py(0))}
                fill={cyan}
                opacity={0.28}
              />
              <text
                x={px(h + d)}
                y={py(clamp(height, -5, 4.5)) - 6}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill={cyan}
              >
                {height}
              </text>
            </g>
          );
        })}
      {/* The turning pin, with a small bend arrow showing the opening. */}
      <g transform={`translate(${px(h)} ${py(k)})`}>
        <circle r="17" fill="transparent" />
        <circle
          r="10"
          fill={frame.solved ? trail : '#1c2f4d'}
          stroke={trail}
          strokeWidth="2.6"
        />
        <circle r="3.6" fill={frame.solved ? '#7a4d00' : trailHot} />
        <path
          d={down ? 'M-16 12 Q0 -8 16 12' : 'M-16 -12 Q0 8 16 -12'}
          fill="none"
          stroke={cyan}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="4 3"
        />
      </g>
      <Tab
        // Beside the turn, on the wider side, where the curve has moved away.
        x={px(h) + (h > 0 ? -76 : 76)}
        y={py(k) + (k === 0 ? -12 : k === -1 ? 4 : 0)}
        text={`turn (${num(h)}, ${num(k)}) ${down ? 'Down' : 'Up'}`}
        fill="#1c2f4d"
        size={10.5}
        padding={4}
      />
      {frame.tested && !frame.solved && <MissMark x={FX - 25} y={py(k)} />}
      {!frame.solved && (
        <g>
          {/* Tap the frame to move the pin. */}
          {Array.from({ length: 7 }, (_, i) => i - 3).map((gx) =>
            Array.from({ length: 9 }, (_, j) => j - 4).map((gy) => (
              <rect
                key={`${gx},${gy}`}
                x={px(gx) - CELL / 2}
                y={py(gy) - CELL / 2}
                width={CELL}
                height={CELL}
                fill="transparent"
                className="ah-tap"
                onClick={() => {
                  frame.onSet('h', gx);
                  frame.onSet('k', gy);
                }}
              />
            )),
          )}
          <Pad
            x={404}
            y={52}
            sign="⇅"
            label="Flip the opening"
            onTap={() => frame.onSet('opening', down ? 'up' : 'down')}
          />
          <text
            x="404"
            y="76"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill={faint}
          >
            {down ? 'Down' : 'Up'}
          </text>
        </g>
      )}
    </g>
  );
}

function PairScene({
  data,
  setup,
  frame,
}: {
  data: Extract<AfterimageData, { mode: 'pair' }>;
  setup: Setup;
  frame: Frame;
}) {
  const left = Number(setup.left);
  const right = Number(setup.right);
  const leftY = pairHeight(data, left);
  const rightY = pairHeight(data, right);
  const equal = leftY === rightY;
  const axis =
    data.axis ?? (frame.supported ? -data.b / (2 * data.a) : undefined);
  return (
    <g>
      <Tab
        x={240}
        y={FY - 2}
        text={
          data.readings ? 'readings (0, −4) (1, −5) (2, −4)' : data.equation
        }
        fill="#1c2f4d"
        size={11.5}
        padding={5}
      />
      {/* Target row */}
      <line
        x1={FX}
        y1={py(data.target)}
        x2={FX + CELL * 10}
        y2={py(data.target)}
        stroke={cyan}
        strokeWidth="2"
        strokeDasharray="3 6"
        opacity="0.9"
      />
      <Tab
        x={
          // The end of the target row that has no shutter standing in it.
          Math.max(left, right) < 3
            ? FX + CELL * 10 - 30
            : Math.min(left, right) > -3
              ? FX + 34
              : FX + CELL * 5
        }
        // Below the row when an off-the-chart reading needs the space above.
        y={
          py(data.target) +
          (frame.tested && data.target < 0 && Math.min(leftY, rightY) < -5
            ? 11
            : -10)
        }
        text={`height ${num(data.target)}`}
        fill="#14555a"
        size={9.5}
        padding={3}
      />
      {axis !== undefined && (
        <line
          x1={px(axis)}
          y1={FY}
          x2={px(axis)}
          y2={FY + CELL * 10}
          stroke={cyan}
          strokeWidth="2"
          strokeDasharray="7 5"
          opacity="0.8"
        />
      )}
      {data.readings?.map(([x, y]) => (
        <g key={x}>
          <circle
            cx={px(x)}
            cy={py(y)}
            r="6"
            fill="#1c2f4d"
            stroke={cyan}
            strokeWidth="2.4"
          />
          {/* Beside the curve, or inside it for the lowest reading. */}
          <text
            x={px(x) + (x === 0 ? -24 : x === 1 ? 0 : 24)}
            y={py(y) + (x === 1 ? -42 : -10)}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill={cyan}
          >
            ({num(x)}, {num(y)})
          </text>
        </g>
      ))}
      {frame.supported && axis !== undefined && (
        <g stroke={cyan} strokeWidth="5" strokeLinecap="round" opacity="0.4">
          <line
            x1={px(axis)}
            y1={py(data.target) + 16}
            x2={px(left)}
            y2={py(data.target) + 16}
          />
          <line
            x1={px(axis)}
            y1={py(data.target) + 16}
            x2={px(right)}
            y2={py(data.target) + 16}
            strokeDasharray="2 5"
          />
        </g>
      )}
      {/* Shutters on the rail; exposure dots appear once tested. */}
      {[
        { x: left, y: leftY, key: 'left', name: 'L' },
        { x: right, y: rightY, key: 'right', name: 'R' },
      ].map((shutter) => (
        <g key={shutter.key}>
          <line
            x1={px(shutter.x)}
            y1={FY + 8}
            x2={px(shutter.x)}
            // Stops at the arrow: through the label it turned “−3” into “+3”.
            y2={FY + CELL * 10 - 31}
            stroke={trail}
            strokeWidth="1.6"
            strokeDasharray="4 5"
            opacity="0.65"
          />
          {frame.tested &&
            Math.abs(shutter.y) > 5 &&
            (shutter.key === 'left' || left !== right) && (
              <Offscreen
                x={shutter.x}
                y={shutter.y}
                lower={
                  shutter.key === 'right' &&
                  Math.abs(left - right) < 3 &&
                  Math.abs(leftY) > 5 &&
                  Math.sign(leftY) === Math.sign(rightY)
                }
              />
            )}
          {frame.tested && Math.abs(shutter.y) <= 5 && (
            <g transform={`translate(${px(shutter.x)} ${py(shutter.y)})`}>
              <circle r="15" fill={`url(#${frame.id}-halo)`} />
              <circle
                r="6.5"
                fill={trailHot}
                stroke={trail}
                strokeWidth="2.4"
              />
            </g>
          )}
          <g transform={`translate(${px(shutter.x)} ${FY + CELL * 10 - 18})`}>
            {/* After a wrong test, the shutter to move grows a pale rim. */}
            <path
              d="M-9 0 L0 -13 L9 0z"
              fill={brass}
              {...(frame.tested &&
                !frame.solved &&
                shutter.key === (leftY !== data.target ? 'left' : 'right') && {
                  stroke: '#fff6df',
                  strokeWidth: 3,
                  strokeLinejoin: 'round' as const,
                })}
            />
            <text
              x={
                // Labels at the rim move inwards, and a neighbour moves too.
                Math.min(left, right) === -5 && shutter.x <= -4
                  ? 14
                  : Math.max(left, right) === 5 && shutter.x >= 4
                    ? -14
                    : 0
              }
              y="12"
              textAnchor="middle"
              fontSize="10"
              fontWeight="900"
              fill={brass}
            >
              {left !== right
                ? `${shutter.name} ${num(shutter.x)}`
                : shutter.key === 'left'
                  ? `L R ${num(shutter.x)}`
                  : ''}
            </text>
          </g>
        </g>
      ))}
      {frame.tested && equal && Math.abs(leftY) <= 5 && left !== right && (
        <line
          x1={px(left)}
          y1={py(leftY)}
          x2={px(right)}
          y2={py(rightY)}
          stroke={cyan}
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {!frame.solved && (
        <g>
          {Array.from({ length: 11 }, (_, i) => i - 5).map((gx) => (
            <rect
              key={gx}
              x={px(gx) - CELL / 2}
              y={FY}
              width={CELL}
              height={CELL * 10}
              fill="transparent"
              className="ah-tap"
              onClick={() =>
                frame.onSet(
                  Math.abs(gx - left) <= Math.abs(gx - right)
                    ? 'left'
                    : 'right',
                  gx,
                )
              }
            />
          ))}
          {['Tap a column', 'to move the', 'nearer shutter'].map((line, i) => (
            <text
              key={line}
              x="427"
              y={218 + i * 12}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill={faint}
              stroke="#0a1226"
              strokeWidth="4"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {line}
            </text>
          ))}
        </g>
      )}
    </g>
  );
}

function WheelsScene({
  data,
  setup,
  frame,
  levelId,
}: {
  data: Extract<AfterimageData, { mode: 'wheels' }>;
  setup: Setup;
  frame: Frame;
  levelId: string;
}) {
  const p = Number(setup.p);
  const q = Number(setup.q);
  const down = setup.opening === 'down';
  const [turnX, turnY] = wheelTurn(setup);
  const finale = levelId.endsWith('-l8') || levelId.endsWith('-bonus');
  const [z1, z2] = data.zeros;
  const targetX = (z1 + z2) / 2;
  const targetY = data.turnY ?? (down ? 1 : -1) * (data.turnDistance ?? 0);
  return (
    <g>
      <Tab
        x={240}
        y={FY - 2}
        text={`cross at ${num(z1)} and ${num(z2)}`}
        fill="#1c2f4d"
        size={11.5}
        padding={5}
      />
      {/* The two brass mooring posts. */}
      {data.zeros.map((z) => (
        <g key={z} transform={`translate(${px(z)} ${py(0)})`}>
          <rect
            x="-5"
            y="-26"
            width="10"
            height="30"
            rx="4"
            fill={brass}
            stroke="#8a5a12"
            strokeWidth="1.6"
          />
          <circle cy="-29" r="7" fill="none" stroke={brass} strokeWidth="3" />
          <path
            d="M-14 8 q14 7 28 0"
            fill="none"
            stroke={cyan}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.8"
          />
          <Tab
            x={0}
            y={24}
            text={num(z)}
            fill="#8a5a12"
            size={10}
            padding={3}
          />
        </g>
      ))}
      {frame.supported && (
        <g>
          <line
            x1={px(targetX)}
            y1={FY + 14}
            x2={px(targetX)}
            y2={FY + CELL * 10 - 14}
            stroke={cyan}
            strokeWidth="2"
            strokeDasharray="6 5"
            opacity="0.8"
          />
          <circle
            data-harbour="target-turn"
            cx={px(targetX)}
            cy={py(targetY)}
            r="5"
            fill="none"
            stroke={cyan}
            strokeWidth="2"
            strokeDasharray="3 3"
          />
        </g>
      )}
      {/* Where the chosen factors actually cross. */}
      {[-p, -q].map((root, i) => (
        <g key={i} transform={`translate(${px(root)} ${py(0)})`}>
          <circle
            r="8"
            fill="none"
            stroke={i ? coral : cyan}
            strokeWidth="2.8"
          />
          <circle r="2.6" fill={i ? coral : cyan} />
        </g>
      ))}
      {/* Predicted turn, as a dashed marker only. */}
      {Math.abs(turnY) > 5 ? (
        <Offscreen x={turnX} y={turnY} />
      ) : (
        <g transform={`translate(${px(turnX)} ${py(turnY)})`}>
          <path
            d="M0 -9 L8 0 L0 9 L-8 0z"
            fill="none"
            stroke={trail}
            strokeWidth="2.2"
            strokeDasharray="3.5 3"
          />
        </g>
      )}
      {/* The ferry itself, once the finale is exposed. */}
      {frame.solved && finale && (
        <g className="ah-fade">
          {down ? (
            <g>
              <path
                d={`M${px(z1)} ${py(0)} Q${px(turnX)} ${py(turnY * 2)} ${px(z2)} ${py(0)} L${px(z2)} ${py(0) + 8} Q${px(turnX)} ${py(turnY * 2) + 16} ${px(z1)} ${py(0) + 8}z`}
                fill="#f4a261"
                opacity="0.88"
              />
              <path
                d={`M${px(z1) + 6} ${py(0) + 8} H${px(z2) - 6} L${px(z2) - 18} ${py(0) + 26} H${px(z1) + 18}z`}
                fill="#7a3b69"
              />
              <Tab
                x={px(turnX)}
                y={py(2.4)}
                text="canopy"
                fill="#8a4b1d"
                size={11}
                padding={4}
              />
            </g>
          ) : (
            <g>
              <path
                d={`M${px(z1)} ${py(0)} Q${px(turnX)} ${py(turnY * 2)} ${px(z2)} ${py(0)} L${px(z2) - 10} ${py(0) - 4} Q${px(turnX)} ${py(turnY * 2) - 18} ${px(z1) + 10} ${py(0) - 4}z`}
                fill="#7a3b69"
                opacity="0.95"
              />
              <rect
                x={px(turnX) - 26}
                y={py(0) - 30}
                width="52"
                height="24"
                rx="5"
                fill="#f4ecd8"
              />
              <path
                d={`M${px(turnX) - 30} ${py(0) - 30} L${px(turnX)} ${py(0) - 44} L${px(turnX) + 30} ${py(0) - 30}z`}
                fill="#c24e33"
              />
              {[0, 1, 2].map((i) => (
                <circle
                  key={i}
                  cx={px(turnX) - 14 + i * 14}
                  cy={py(0) - 18}
                  r="4.4"
                  fill={trail}
                />
              ))}
              <path
                d={`M${px(z1) - 8} ${py(turnY) + 12} q24 -10 48 0 t48 0 t48 0`}
                fill="none"
                stroke={cyan}
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.85"
              />
              <Tab
                x={px(turnX)}
                y={py(turnY) + 30}
                text="hull"
                fill="#5c2a4e"
                size={11}
                padding={4}
              />
            </g>
          )}
        </g>
      )}
      {/* Factor wheels at the foot of the frame. */}
      {[
        { key: 'p', value: p, x: 176, colour: cyan },
        { key: 'q', value: q, x: 304, colour: coral },
      ].map((wheel) => (
        <g key={wheel.key} transform={`translate(${wheel.x} 232)`}>
          <circle
            r="21"
            fill="#1c2f4d"
            stroke={wheel.colour}
            strokeWidth="2.6"
          />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 15}
                y1={Math.sin(a) * 15}
                x2={Math.cos(a) * 20}
                y2={Math.sin(a) * 20}
                stroke={wheel.colour}
                strokeWidth="2.4"
              />
            );
          })}
          <text
            y="4"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="900"
            fill={ink}
          >
            {factorText(wheel.value)}
          </text>
          {!frame.solved && (
            <>
              <Pad
                x={-36}
                y={0}
                sign="−"
                label={`Decrease ${wheel.key} offset`}
                onTap={() =>
                  frame.onSet(wheel.key, clamp(wheel.value - 1, -4, 4))
                }
              />
              <Pad
                x={36}
                y={0}
                sign="+"
                label={`Increase ${wheel.key} offset`}
                onTap={() =>
                  frame.onSet(wheel.key, clamp(wheel.value + 1, -4, 4))
                }
              />
            </>
          )}
        </g>
      ))}
      <Tab
        x={240}
        y={232}
        text={down ? 'Down' : 'Up'}
        fill="#1c2f4d"
        size={9.5}
        padding={3}
      />
      {!frame.solved && (
        <Pad
          x={240}
          y={206}
          sign="⇅"
          label="Flip the opening"
          onTap={() => frame.onSet('opening', down ? 'up' : 'down')}
        />
      )}
      {frame.tested && !frame.solved && (
        <MissMark x={FX - 25} y={py(clamp(turnY, -4, 4))} />
      )}
      {frame.supported && (
        <g transform="translate(384 40)">
          <rect
            width="86"
            height="48"
            rx="8"
            fill="#0d1830"
            opacity="0.92"
            stroke={cyan}
            strokeOpacity="0.6"
          />
          <text
            x="43"
            y="17"
            textAnchor="middle"
            fontSize="9"
            fontWeight="800"
            fill={cyan}
          >
            brackets at
          </text>
          <text
            x="43"
            y="32"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={ink}
          >
            {z1}: {z1 + p}, {z1 + q}
          </text>
          <text
            x="43"
            y="44"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={ink}
          >
            {z2}: {z2 + p}, {z2 + q}
          </text>
        </g>
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('after');
  const data = afterimageData(props.level);
  const solved = props.outcome === 'solved';
  const tested = wasTested(props.outcome);
  // Keep the previous exposure as a faint dashed afterimage while revising.
  const [ghost, setGhost] = useState<{ levelId: string; setup: Setup } | null>(
    null,
  );
  const lastRuns = useRef(0);
  useEffect(() => {
    if (props.runs !== undefined && props.runs !== lastRuns.current) {
      lastRuns.current = props.runs;
      if (props.outcome === 'try-again')
        setGhost({ levelId: props.level.id, setup: props.setup });
    }
  }, [props.runs, props.outcome, props.level.id, props.setup]);
  const showGhost =
    !tested && ghost !== null && ghost.levelId === props.level.id;
  const frame: Frame = {
    tested,
    solved,
    supported: props.supported ?? false,
    id,
    onSet: props.onSet,
  };
  return (
    <g>
      <Style />
      <Harbour id={id} solved={solved} />
      <FrameGrid id={id} />
      {showGhost && ghost && (
        <Trail id={id} data={data} setup={ghost.setup} solved={false} ghost />
      )}
      {tested && (
        <Trail
          id={id}
          data={data}
          setup={props.setup}
          solved={solved}
          ghost={false}
        />
      )}
      {data.mode === 'pin' && (
        <PinScene data={data} setup={props.setup} frame={frame} />
      )}
      {data.mode === 'pair' && (
        <PairScene data={data} setup={props.setup} frame={frame} />
      )}
      {data.mode === 'wheels' && (
        <WheelsScene
          data={data}
          setup={props.setup}
          frame={frame}
          levelId={props.level.id}
        />
      )}
      <Iru solved={solved} />
      <ContactSheet levelId={props.level.id} solved={solved} />
    </g>
  );
}

/* ---------- 3D ---------- */

function harbour3(): Solid[] {
  const solids: Solid[] = [
    box3([0, -0.78, 1.6], [9, 0.16, 3.4], '#13294d', { rough: 0.25 }),
    box3([0, -0.66, -0.5], [9, 0.12, 1.1], '#1c2f4d', { rough: 0.9 }),
    ball3([3.1, 2.3, -2.6], 0.55, '#f4ecd8', { glow: 0.5 }),
  ];
  const towers: readonly (readonly [number, number, number])[] = [
    [-3.2, 1.7, 0.8],
    [-2.4, 1.25, 0.65],
    [2.5, 1.45, 0.7],
    [3.3, 1.95, 0.85],
  ];
  for (const [x, h, w] of towers) {
    solids.push(
      box3([x, h / 2 - 0.6, -1.7], [w, h, 0.7], '#0d1830', { rough: 0.95 }),
    );
    for (let r = 0; r < 4; r += 1)
      for (let c = 0; c < 2; c += 1)
        if ((r + c) % 2 === 0)
          solids.push(
            box3(
              [x - w / 4 + c * (w / 2), -0.35 + r * (h / 4.4), -1.33],
              [0.11, 0.15, 0.03],
              trail,
              { glow: 0.75 },
            ),
          );
  }
  // Mooring posts and quay lamps.
  for (const x of [-1.6, 1.6])
    solids.push(
      disc3([x, -0.35, 0.35], 0.17, 0.55, brass, { metal: true, rough: 0.35 }),
      {
        shape: 'torus',
        at: [x, -0.02, 0.35],
        size: [0.3, 0.06, 0.3],
        color: brass,
        metal: true,
      },
    );
  for (const x of [-2.9, 2.9])
    solids.push(
      disc3([x, 0.05, 0.2], 0.07, 1.3, '#3d5a80', { metal: true }),
      ball3([x, 0.78, 0.2], 0.24, trailHot, { glow: 1 }),
    );
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = afterimageData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [...harbour3()];
  // The viewfinder grid as a brass frame standing on the quay.
  const gx = (x: number) => x * 0.29;
  const gy = (y: number) => 0.95 + y * 0.29;
  for (let v = -5; v <= 5; v += 1) {
    const width = v === 0 ? 0.036 : 0.015;
    const colour = v === 0 ? brass : '#33507e';
    solids.push(
      stick([gx(v), gy(-5), -0.55], [gx(v), gy(5), -0.55], width, colour),
      stick([gx(-5), gy(v), -0.55], [gx(5), gy(v), -0.55], width, colour),
    );
  }
  if (outcome !== 'none') {
    const fn = trailOf(data, setup);
    for (const [left, right] of visibleSpans(fn)) {
      const steps = Math.ceil((right - left) * 8);
      const point = (i: number) => {
        const x = left + ((right - left) * i) / steps;
        return [gx(x), gy(fn(x)), -0.42] as const;
      };
      for (let i = 0; i < steps; i += 1) {
        solids.push(
          stick(point(i), point(i + 1), 0.045, trail, {
            glow: solved ? 0.95 : 0.55,
          }),
        );
      }
    }
  }
  if (data.mode === 'pin') {
    solids.push(
      ball3([gx(Number(setup.h)), gy(Number(setup.k)), -0.35], 0.2, trailHot, {
        glow: 0.9,
      }),
    );
  } else if (data.mode === 'pair') {
    for (const key of ['left', 'right']) {
      const x = Number(setup[key]);
      const y = pairHeight(data, x);
      if (Math.abs(y) <= 5)
        solids.push(ball3([gx(x), gy(y), -0.35], 0.18, cyan, { glow: 0.85 }));
      solids.push(disc3([gx(x), -0.5, 0.1], 0.14, 0.3, brass, { metal: true }));
    }
  } else {
    const [turnX, turnY] = wheelTurn(setup);
    if (Math.abs(turnY) <= 5)
      solids.push(
        ball3([gx(turnX), gy(turnY), -0.35], 0.2, trailHot, { glow: 0.9 }),
      );
    for (const key of ['p', 'q']) {
      solids.push(
        ball3(
          [gx(-Number(setup[key])), gy(0), -0.35],
          0.14,
          key === 'p' ? cyan : coral,
          { glow: 0.7 },
        ),
      );
    }
    if (solved && (level.id.endsWith('-l8') || level.id.endsWith('-bonus'))) {
      // Leave the exposed graph visible above a model ferry at the quay.
      const down = setup.opening === 'down';
      const x = gx(turnX);
      const z = 0.52;
      solids.push(
        {
          shape: 'cylinder',
          at: [x, -0.32, z],
          size: [1.55, 0.34, 0.57],
          sides: 8,
          turn: [0, 180],
          taper: 0.6,
          color: down ? '#713b69' : '#ff9148',
        },
        box3([x, -0.12, z], [1.44, 0.065, 0.53], brass),
        box3([x, 0.035, z], [0.88, 0.25, 0.39], '#fff2bf'),
        box3([x, 0.19, z], [1.08, 0.055, 0.51], down ? '#ff9148' : '#713b69'),
      );
      for (let i = -1; i <= 1; i++)
        solids.push(
          ball3([x + i * 0.26, 0.045, 0.72], 0.135, '#274767', {
            size: [0.135, 0.135, 0.04],
          }),
        );
      for (const dir of [-1, 1])
        solids.push(
          stick([x + 0.47 * dir, 0.21, z], [x, 0.34, z], 0.052, brass),
        );
    }
  }
  return {
    solids,
    focus: [0, 0.95, -0.3],
    distance: 5.4,
    sky: '#060b1d',
    horizon: '#16264a',
    lighting: 'night',
    shadowSpan: 3.8,
    lamps: [
      { at: [-2.9, 0.9, 1.4], color: trail, power: 1.8, reach: 7 },
      { at: [2.9, 0.9, 1.4], color: trail, power: 1.8, reach: 7 },
      { at: [0, 1.4, 2.2], color: cyan, power: solved ? 2.6 : 1.4, reach: 9 },
    ],
  };
}
