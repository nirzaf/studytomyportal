import { agree } from '@studytomy/game-engine/words';
import { useEffect, useState, type ReactNode } from 'react';
import {
  freezeDisplacement,
  launchDisplacement,
  launchSpacing,
  loopDirection,
  loopDisplacement,
  ravineData,
  rowForLift,
  type RavineData,
} from '@studytomy/game-engine/neon-ravine';
import type { Model3D, Solid } from '../three-d/model';
import {
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { stick } from './grade7-props';

/*
 * Neon Ravine: a glowing cord over a night-market ravine. Freeze reads the
 * cord in metres, Loop reads one brass tag in ticks (a violet film strip, so
 * the axis texture differs), Launch designs a wave against rows of arches.
 * Tags never move sideways; only the crest pattern travels.
 */

const cyan = '#37e0e6';
const cyanCore = '#e8feff';
const brass = '#d9a441';
const amber = '#ffb84d';
const violet = '#b79cff';
const coral = '#ff7a59';
const paper = '#fff6e3';
const ink = '#101c2e';

const PLOT = { x0: 58, x1: 452, midY: 116, axisY: 208, cm: 8.6 };

function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** A smooth path through sampled points. */
function wavePath(points: readonly (readonly [number, number])[]): string {
  return points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
}

function Rini({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="34" rx="13" ry="3.5" fill="#000" opacity="0.35" />
      <path d="M-8 34 L-5 6 L5 6 L9 34 Z" fill="#7a3b69" />
      <path d="M-5 6 L5 6 L6.5 20 L-6.5 20 Z" fill="#93386f" />
      <path
        d="M-6 10 q-9 6 -11 14"
        stroke="#7a3b69"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M6 10 q10 2 14 -4"
        stroke="#7a3b69"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="0" cy="-2" r="7.5" fill="#c98a5e" />
      <path
        d="M-7.5 -3 a7.5 7.5 0 0 1 15 0 l0 -2 a7.5 6 0 0 0 -15 0 Z"
        fill="#241a2e"
      />
      <circle cx="6" cy="-10" r="3.4" fill="#241a2e" />
      <path d="M-5 4 q5 4 10 0 l-1 5 q-4 3 -8 0 Z" fill={cyan} opacity="0.85" />
      {/* Lantern in the raised hand */}
      <g transform="translate(21 -8)">
        <circle r={lit ? 13 : 8} fill={amber} opacity={lit ? 0.32 : 0.16} />
        <rect
          x="-4.5"
          y="-6"
          width="9"
          height="12"
          rx="3"
          fill={lit ? '#ffd166' : '#e8b45a'}
          stroke="#8a5a1d"
          strokeWidth="1.2"
        />
        <path d="M-4.5 -2 h9 M-4.5 2 h9" stroke="#8a5a1d" strokeWidth="0.9" />
      </g>
    </g>
  );
}

function Stall({
  x,
  y,
  w,
  awning,
  lit,
  tall = false,
}: {
  x: number;
  y: number;
  w: number;
  awning: string;
  lit: boolean;
  tall?: boolean;
}) {
  const h = tall ? 48 : 42;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="0"
        y={-h}
        width={w}
        height={h}
        fill="#2c2440"
        stroke="#171126"
        strokeWidth="1"
      />
      <rect
        x="4"
        y={-h + 7}
        width={w - 8}
        height={h - 14}
        rx="2"
        fill={lit ? '#ffd98a' : '#4a3d63'}
        opacity={lit ? 0.95 : 0.8}
      />
      {lit && (
        <rect
          x="4"
          y={-h + 7}
          width={w - 8}
          height={h - 14}
          rx="2"
          fill={amber}
          opacity="0.25"
        />
      )}
      <path
        d={`M-3 ${-h} L${w / 2} ${-h - 9} L${w + 3} ${-h} Z`}
        fill={awning}
      />
      <path
        d={`M-3 ${-h} L${w / 2} ${-h - 9} L${w + 3} ${-h}`}
        fill="none"
        stroke="#00000055"
        strokeWidth="1"
      />
      {[0.25, 0.5, 0.75].map((f) => (
        <circle
          key={f}
          cx={w * f}
          cy={-h + 2.5}
          r="1.8"
          fill={lit ? '#fff3c4' : '#8d7fb5'}
        />
      ))}
    </g>
  );
}

function Backdrop({
  id,
  children,
  ending,
}: {
  id: string;
  children: ReactNode;
  ending: 'arcade' | 'vaults' | 'low' | 'tall' | null;
}) {
  const stars = list(46).map((i) => ({
    x: (i * 97 + 23) % 480,
    y: (i * 53 + 9) % 92,
    r: 0.7 + ((i * 7) % 10) / 9,
    o: 0.35 + ((i * 13) % 10) / 16,
  }));
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1030" />
          <stop offset="0.55" stopColor="#1b2150" />
          <stop offset="1" stopColor="#3a2a5e" />
        </linearGradient>
        <linearGradient id={`${id}-rock`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d3555" />
          <stop offset="1" stopColor="#191426" />
        </linearGradient>
        <radialGradient id={`${id}-moon`}>
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.7" stopColor="#f2e3ac" />
          <stop offset="1" stopColor="#f2e3ac" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-glow`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={cyan} stopOpacity="0.15" />
          <stop offset="0.5" stopColor={cyan} stopOpacity="0.55" />
          <stop offset="1" stopColor={cyan} stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#dfe9ff"
          opacity={s.o}
        />
      ))}
      <circle cx="438" cy="34" r="26" fill={`url(#${id}-moon)`} opacity="0.8" />
      <circle cx="438" cy="34" r="12" fill="#f7ecc0" />
      <circle cx="434" cy="30" r="2.4" fill="#e2d09a" />
      <circle cx="443" cy="38" r="1.7" fill="#e2d09a" />
      {/* Far peaks, then the ravine walls */}
      <path
        d="M0 96 L60 44 L118 88 L178 38 L244 90 L312 46 L376 92 L432 52 L480 88 L480 260 L0 260 Z"
        fill="#23204a"
        opacity="0.85"
      />
      <path
        d="M0 60 L34 84 L26 128 L40 176 L30 260 L0 260 Z"
        fill={`url(#${id}-rock)`}
      />
      <path
        d="M480 54 L446 82 L456 130 L442 182 L452 260 L480 260 Z"
        fill={`url(#${id}-rock)`}
      />
      <path
        d="M0 118 L26 128 L18 150 L0 156 Z M480 122 L456 130 L464 154 L480 158 Z"
        fill="#4c4168"
        opacity="0.7"
      />
      {/* Stepped market floor */}
      <path d="M0 260 L0 236 L480 236 L480 260 Z" fill="#241c3a" />
      <path d="M0 236 L480 236" stroke="#57497e" strokeWidth="2" />
      {ending === 'vaults' || ending === 'tall' ? (
        <g>
          {[86, 206, 326].map((x) => (
            <g key={x}>
              <path
                d={`M${x} 236 L${x} 196 Q${x + 34} 168 ${x + 68} 196 L${x + 68} 236`}
                fill="none"
                stroke={violet}
                strokeWidth="5"
                opacity="0.9"
              />
              <path
                d={`M${x} 236 L${x} 196 Q${x + 34} 168 ${x + 68} 196 L${x + 68} 236`}
                fill="#b79cff22"
              />
              <circle cx={x + 34} cy="186" r="4" fill="#e6dcff" />
            </g>
          ))}
          <Tab
            x={240}
            y={248}
            text={
              ending === 'vaults'
                ? 'THE CLIFF VAULTS ARE BACK'
                : 'SUMMIT SHELTER OPEN'
            }
            fill="#4a3577"
            size={10}
          />
        </g>
      ) : (
        <g>
          {[52, 128, 204, 280, 356].map((x, i) => (
            <Stall
              key={x}
              x={x}
              y={236}
              w={62}
              awning={
                ['#b84a6e', '#3f7d8c', '#c47b35', '#5d5aa8', '#8c4a7d'][i]
              }
              lit={ending === 'arcade' || ending === 'low'}
            />
          ))}
          {(ending === 'arcade' || ending === 'low') && (
            <Tab
              x={240}
              y={248}
              text={
                ending === 'arcade'
                  ? 'THE MARKET HAS OPENED'
                  : 'SUMMIT SHELTER OPEN'
              }
              fill="#8a5a1d"
              size={10}
            />
          )}
        </g>
      )}
      {children}
    </>
  );
}

/** The same static stroke is used on both the distance and time graphs. */
function Cord({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={cyan} strokeWidth="11" opacity=".16" />
      <path d={d} stroke={cyan} strokeWidth="5" opacity=".55" />
      <path d={d} stroke={cyanCore} strokeWidth="2.2" />
    </g>
  );
}

/** Slow one model second down to four seconds. A whole number of cycles
 * returns the pattern to its starting position for accurate measurement. */
function TravellingCord({
  speed,
  extent,
  lift,
  spacing,
  animate,
  missed,
}: {
  speed: number;
  extent: number;
  lift: number;
  spacing: number;
  animate: boolean;
  missed: boolean;
}) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const start = performance.now();
    let raf = 0;
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 4000));
      setElapsed(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate]);
  const travel = animate && elapsed < 1 ? elapsed * speed : 0;
  const xAt = (m: number) => PLOT.x0 + (m / extent) * (PLOT.x1 - PLOT.x0);
  const yAt = (m: number) =>
    PLOT.midY - launchDisplacement(lift, spacing, m, travel) * PLOT.cm;
  const points = list(193).map((i) => {
    const x = (i * extent) / 192;
    return [xAt(x), yAt(x)] as const;
  });
  return (
    <>
      <Cord d={wavePath(points)} />
      <Tags
        xs={list(extent + 1).map(xAt)}
        yAt={(x) => yAt(((x - PLOT.x0) * extent) / (PLOT.x1 - PLOT.x0))}
        highlight={0}
      />
      {list(Math.floor(extent / spacing) + 1).map((i) => {
        const m = (travel % spacing) + i * spacing;
        return (
          m <= extent && (
            <circle
              key={i}
              cx={xAt(m)}
              cy={PLOT.midY - lift * PLOT.cm}
              r="5.5"
              fill="none"
              stroke={missed ? coral : cyanCore}
              strokeWidth="2.2"
            />
          )
        );
      })}
      {animate && elapsed < 1 && (
        <Tab
          x={342}
          y={244}
          fill="#1d2b45"
          text="Playback · ¼ speed"
          size={11}
        />
      )}
    </>
  );
}

function Tags({
  xs,
  yAt,
  highlight,
}: {
  xs: readonly number[];
  yAt: (x: number) => number;
  highlight?: number;
}) {
  return (
    <g>
      {xs.map((x, i) => (
        <g key={i}>
          <line
            x1={x}
            y1={PLOT.midY}
            x2={x}
            y2={yAt(x)}
            stroke={brass}
            strokeWidth="1"
            strokeDasharray="2 3"
            opacity="0.65"
          />
          <rect
            x={x - 3}
            y={PLOT.midY - 2}
            width="6"
            height="4"
            rx="1"
            fill="#6e5320"
          />
          <circle
            cx={x}
            cy={yAt(x)}
            r={i === highlight ? 6 : 4.2}
            fill={brass}
            stroke="#7a5514"
            strokeWidth="1.4"
          />
          <circle cx={x - 1.2} cy={yAt(x) - 1.2} r="1.3" fill="#ffe9b0" />
        </g>
      ))}
    </g>
  );
}

function MetreAxis({
  extent,
  onPick,
  pegX,
}: {
  extent: number;
  onPick?: (metres: number) => void;
  pegX?: number;
}) {
  const xAt = (m: number) => PLOT.x0 + (m / extent) * (PLOT.x1 - PLOT.x0);
  return (
    <g>
      <rect
        x={PLOT.x0 - 6}
        y={PLOT.axisY}
        width={PLOT.x1 - PLOT.x0 + 12}
        height="17"
        rx="3"
        fill="#c9a35c"
      />
      <rect
        x={PLOT.x0 - 6}
        y={PLOT.axisY}
        width={PLOT.x1 - PLOT.x0 + 12}
        height="5"
        rx="2"
        fill="#e3c07c"
      />
      {list(extent + 1).map((m) => (
        <g key={m}>
          <line
            x1={xAt(m)}
            y1={PLOT.axisY + 2}
            x2={xAt(m)}
            y2={PLOT.axisY + (m % 2 ? 5 : 7)}
            stroke="#5e4514"
            strokeWidth="1.6"
          />
          <text
            x={xAt(m)}
            y={PLOT.axisY + 15.5}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill="#3d2c0c"
          >
            {m}
          </text>
          {onPick && m > 0 && (
            <rect
              className="ls-game-touch"
              x={xAt(m) - (PLOT.x1 - PLOT.x0) / extent / 2}
              y={PLOT.axisY - 8}
              width={(PLOT.x1 - PLOT.x0) / extent}
              height="34"
              fill="transparent"
              onClick={() => onPick(m)}
            />
          )}
        </g>
      ))}
      <Tab
        x={PLOT.x0 + 52}
        y={244}
        text="distance · metres"
        fill="#5e4514"
        size={9.5}
      />
      {pegX !== undefined && (
        <g transform={`translate(${pegX} ${PLOT.axisY})`}>
          <path d="M0 0 L0 -26" stroke={coral} strokeWidth="2.6" />
          <path d="M0 -26 L14 -21 L0 -16 Z" fill={coral} />
          <circle cy="1" r="3.4" fill={coral} stroke="#7c2d16" />
        </g>
      )}
    </g>
  );
}

function TickAxis({
  extent,
  onPick,
  cutX,
}: {
  extent: number;
  onPick?: (tick: number) => void;
  cutX?: number;
}) {
  const xAt = (t: number) => PLOT.x0 + (t / extent) * (PLOT.x1 - PLOT.x0);
  return (
    <g>
      <rect
        x={PLOT.x0 - 6}
        y={PLOT.axisY - 2}
        width={PLOT.x1 - PLOT.x0 + 12}
        height="21"
        rx="4"
        fill="#33254f"
        stroke={violet}
        strokeWidth="1.2"
      />
      {list(extent + 1).map((t) => (
        <g key={t}>
          <circle
            cx={xAt(t)}
            cy={PLOT.axisY + 3}
            r="2.1"
            fill="#171126"
            stroke={violet}
            strokeWidth="0.7"
          />
          <text
            x={xAt(t)}
            y={PLOT.axisY + 16.5}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill="#d9ccff"
          >
            {t}
          </text>
          {onPick && (
            <rect
              className="ls-game-touch"
              x={xAt(t) - (PLOT.x1 - PLOT.x0) / extent / 2}
              y={PLOT.axisY - 10}
              width={(PLOT.x1 - PLOT.x0) / extent}
              height="36"
              fill="transparent"
              onClick={() => onPick(t)}
            />
          )}
        </g>
      ))}
      <Tab
        x={PLOT.x0 + 86}
        y={244}
        text="elapsed time · ticks (12 per second)"
        fill="#4a3577"
        size={9.5}
      />
      {cutX !== undefined && (
        <g transform={`translate(${cutX} ${PLOT.axisY - 2})`}>
          <path d="M0 0 L-6 -12 L6 -12 Z" fill={coral} />
        </g>
      )}
    </g>
  );
}

/** Vertical centimetre gauge on the left, clickable by centimetre. */
function CmGauge({
  value,
  onPick,
  label,
}: {
  value: number;
  onPick: (cm: number) => void;
  label: string;
}) {
  return (
    <g>
      <rect
        x="14"
        y={PLOT.midY - 6 * PLOT.cm - 8}
        width="30"
        height={6 * PLOT.cm + 16}
        rx="5"
        fill="#1d2b45"
        stroke={cyan}
        strokeWidth="1.2"
        opacity="0.92"
      />
      {list(7).map((cm) => {
        const y = PLOT.midY - cm * PLOT.cm;
        return (
          <g key={cm}>
            <line
              x1="18"
              y1={y}
              x2={cm % 2 ? 26 : 32}
              y2={y}
              stroke={cyan}
              strokeWidth="1.4"
              opacity="0.8"
            />
            <text
              x="38.5"
              y={y + 3}
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fill="#bdf3f5"
            >
              {cm}
            </text>
          </g>
        );
      })}
      <rect
        x="17"
        y={PLOT.midY - value * PLOT.cm - 3}
        width="17"
        height="6"
        rx="3"
        fill={amber}
        stroke="#8a5a1d"
      />
      {list(6).map((i) => (
        <rect
          key={i}
          className="ls-game-touch"
          x="10"
          y={PLOT.midY - (i + 1) * PLOT.cm - PLOT.cm / 2}
          width="42"
          height={PLOT.cm}
          fill="transparent"
          onClick={() => onPick(i + 1)}
        />
      ))}
      <text
        x="29"
        y={PLOT.midY - 6 * PLOT.cm - 14}
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill="#bdf3f5"
      >
        {label}
      </text>
    </g>
  );
}

/** Drive wheel with six clickable hertz settings. */
function DriveWheel({
  drive,
  onPick,
}: {
  drive: number;
  onPick: (hz: number) => void;
}) {
  const cx = 448;
  const cy = 32;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r="27"
        fill="#1d2b45"
        stroke={brass}
        strokeWidth="2.4"
      />
      <circle
        cx={cx}
        cy={cy}
        r="20"
        fill="none"
        stroke="#57497e"
        strokeWidth="1.4"
        strokeDasharray="3 4"
      />
      {list(6).map((i) => {
        const angle = ((i + 1) / 6) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * 20;
        const y = cy + Math.sin(angle) * 20;
        const active = drive === i + 1;
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={active ? 8 : 6.4}
              fill={active ? amber : '#33254f'}
              stroke={brass}
              strokeWidth="1.2"
            />
            <text
              x={x}
              y={y + 3.4}
              textAnchor="middle"
              fontSize="9"
              fontWeight="800"
              fill={active ? ink : paper}
            >
              {i + 1}
            </text>
            <circle
              className="ls-game-touch"
              cx={x}
              cy={y}
              r="11"
              fill="transparent"
              onClick={() => onPick(i + 1)}
            />
          </g>
        );
      })}
      <circle
        cx={cx}
        cy={cy}
        r="6"
        fill={brass}
        stroke="#7a5514"
        strokeWidth="1.4"
      />
      <Tab
        x={cx}
        y={cy + 40}
        text={`${drive} hertz`}
        fill="#5e4514"
        size={9.5}
      />
    </g>
  );
}

function Bracket({
  x1,
  x2,
  y,
  color,
  label,
}: {
  x1: number;
  x2: number;
  y: number;
  color: string;
  label: string;
}) {
  return (
    <g>
      <path
        d={`M${x1} ${y - 6} L${x1} ${y} L${x2} ${y} L${x2} ${y - 6}`}
        fill="none"
        stroke={color}
        strokeWidth="2.4"
      />
      <Tab
        x={(x1 + x2) / 2}
        y={y + 11}
        text={label}
        fill={color}
        color={ink}
        size={10}
      />
    </g>
  );
}

function FreezeScene({
  data,
  props,
}: {
  data: Extract<RavineData, { mode: 'freeze' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const missed = wasTested(outcome) && !solved;
  const height = Number(setup.height);
  const bridge = Number(setup.bridge);
  const xAt = (m: number) => PLOT.x0 + (m / data.extent) * (PLOT.x1 - PLOT.x0);
  const yAt = (m: number) => PLOT.midY - freezeDisplacement(data, m) * PLOT.cm;
  const points = list(121).map((i) => {
    const m = (i / 120) * data.extent;
    return [xAt(m), yAt(m)] as const;
  });
  const anchorX = xAt(data.anchor);
  const anchorY = yAt(data.anchor);
  const dir = data.anchorKind === 'crest' ? -1 : 1;
  const gaugeY = PLOT.midY + dir * height * PLOT.cm;
  const bridgeEndX = xAt(data.anchor + bridge);
  // The bridge label stops above the ruler, even with the gauge at its tallest.
  const bracketY = Math.min(
    182,
    PLOT.midY + dir * (Math.max(data.amplitude, height) * PLOT.cm + 24),
  );
  // The rest label sits inside the last bend that points away from the anchor,
  // on the empty side of the line.
  const halfWave = data.wavelength / 2;
  const lastBend = Math.floor(
    (data.extent - halfWave / 2 - data.anchor - halfWave) / data.wavelength,
  );
  const restX = Math.max(
    xAt(data.anchor + halfWave + lastBend * data.wavelength),
    anchorX + 130,
  );
  return (
    <g>
      <line
        x1={PLOT.x0 - 8}
        y1={PLOT.midY}
        x2={PLOT.x1 + 8}
        y2={PLOT.midY}
        stroke={paper}
        strokeWidth="1.6"
        strokeDasharray="7 5"
        opacity="0.75"
      />
      {supported && (
        <g opacity="0.95">
          <rect
            x={anchorX}
            y={PLOT.midY - data.amplitude * PLOT.cm - 6}
            width={xAt(data.anchor + data.wavelength) - anchorX}
            height={2 * data.amplitude * PLOT.cm + 12}
            fill={cyan}
            opacity="0.1"
            stroke={cyan}
            strokeDasharray="5 4"
          />
          <circle
            cx={xAt(data.anchor + data.wavelength)}
            cy={yAt(data.anchor + data.wavelength)}
            r="11"
            fill="none"
            stroke={amber}
            strokeWidth="2.4"
            strokeDasharray="4 3"
          />
          {data.cabin && (
            <rect
              x={xAt(data.anchor + data.wavelength)}
              y={PLOT.midY - data.amplitude * PLOT.cm - 6}
              width={
                xAt(data.anchor + 2 * data.wavelength) -
                xAt(data.anchor + data.wavelength)
              }
              height={2 * data.amplitude * PLOT.cm + 12}
              fill={violet}
              opacity="0.1"
              stroke={violet}
              strokeDasharray="5 4"
            />
          )}
        </g>
      )}
      <Cord d={wavePath(points)} />
      <Tags
        xs={list(data.extent + 1).map(xAt)}
        yAt={(x) => yAt(((x - PLOT.x0) / (PLOT.x1 - PLOT.x0)) * data.extent)}
        highlight={data.anchor}
      />
      <circle
        cx={anchorX}
        cy={anchorY}
        r="12"
        fill="none"
        stroke={amber}
        strokeWidth="2.6"
      />
      <Tab
        x={anchorX + 54}
        y={anchorY + dir * -22}
        text={`${data.anchorKind} · ${data.anchor} m`}
        fill="#8a5a1d"
        size={9.5}
      />
      {/* Height gauge bracket at the anchor */}
      <g
        stroke={missed && height !== data.amplitude ? coral : amber}
        strokeWidth="3"
      >
        <line x1={anchorX - 20} y1={PLOT.midY} x2={anchorX - 20} y2={gaugeY} />
        <line
          x1={anchorX - 26}
          y1={PLOT.midY}
          x2={anchorX - 14}
          y2={PLOT.midY}
        />
        <line x1={anchorX - 26} y1={gaugeY} x2={anchorX - 14} y2={gaugeY} />
      </g>
      <Tab
        x={281}
        y={24}
        text={`${height} cm`}
        fill={amber}
        color={ink}
        size={10}
      />
      <line
        x1={bridgeEndX}
        y1={PLOT.midY - 52}
        x2={bridgeEndX}
        y2={PLOT.midY + 52}
        stroke={missed && bridge !== data.wavelength ? coral : violet}
        strokeWidth="1.8"
        strokeDasharray="4 4"
        opacity="0.8"
      />
      {data.cabin && (
        <g
          className="ls-game-slide"
          transform={solved ? 'translate(96 0)' : undefined}
          opacity={solved ? 0.55 : 1}
        >
          <Shadow dx={5} dy={6} opacity={0.3}>
            <rect
              x={xAt(4.7)}
              y={PLOT.midY - 58}
              width={xAt(7.3) - xAt(4.7)}
              height="116"
              rx="6"
            />
          </Shadow>
          <rect
            x={xAt(4.7)}
            y={PLOT.midY - 58}
            width={xAt(7.3) - xAt(4.7)}
            height="116"
            rx="6"
            fill="#4a3226"
            stroke="#2a1a10"
            strokeWidth="2"
          />
          {list(6).map((i) => (
            <line
              key={i}
              x1={xAt(4.7) + 4}
              y1={PLOT.midY - 40 + i * 18}
              x2={xAt(7.3) - 4}
              y2={PLOT.midY - 40 + i * 18}
              stroke="#33200f"
              strokeWidth="2"
              opacity="0.7"
            />
          ))}
          <path
            d={`M${xAt(4.7) - 6} ${PLOT.midY - 58} L${(xAt(4.7) + xAt(7.3)) / 2} ${PLOT.midY - 78} L${xAt(7.3) + 6} ${PLOT.midY - 58} Z`}
            fill="#7a3b4a"
            stroke="#4a1f2a"
            strokeWidth="1.6"
          />
          <rect
            x={(xAt(4.7) + xAt(7.3)) / 2 - 15}
            y={PLOT.midY - 34}
            width="30"
            height="30"
            rx="3"
            fill="#ffd98a"
            stroke="#2a1a10"
            strokeWidth="2"
          />
          <path
            d={`M${(xAt(4.7) + xAt(7.3)) / 2} ${PLOT.midY - 34} v30 M${(xAt(4.7) + xAt(7.3)) / 2 - 15} ${PLOT.midY - 19} h30`}
            stroke="#2a1a10"
            strokeWidth="1.6"
          />
          <Tab
            x={(xAt(4.7) + xAt(7.3)) / 2}
            y={PLOT.midY + 44}
            text="cabin"
            fill="#2a1a10"
            size={9.5}
          />
        </g>
      )}
      <Tab
        x={restX}
        y={PLOT.midY + dir * 11}
        text="rest · 0 cm"
        fill="#1d2b45"
        size={9}
      />
      <Bracket
        x1={anchorX}
        x2={bridgeEndX}
        y={dir < 0 ? bracketY : bracketY + 6}
        color={missed && bridge !== data.wavelength ? coral : violet}
        label={`bridge ${bridge} m`}
      />
      <CmGauge
        value={height}
        onPick={(cm) => !solved && onSet('height', cm)}
        label="cm"
      />
      <MetreAxis
        extent={data.extent}
        onPick={(m) =>
          !solved &&
          m > data.anchor &&
          onSet('bridge', Math.min(12, m - data.anchor))
        }
      />
      <Tab
        x={150}
        y={24}
        text={`FREEZE · ${data.place}`}
        fill="#1d2b45"
        size={11}
      />
      <Rini x={30} y={196} lit={solved} />
    </g>
  );
}

function LoopScene({
  data,
  props,
  reduced,
}: {
  data: Extract<RavineData, { mode: 'loop' }>;
  props: SceneProps;
  reduced: boolean;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const missed = wasTested(outcome) && !solved;
  const duration = Number(setup.duration);
  const drive = Number(setup.drive);
  const xAt = (t: number) => PLOT.x0 + (t / data.extent) * (PLOT.x1 - PLOT.x0);
  const yAt = (t: number) => PLOT.midY - loopDisplacement(data, t) * 11;
  const points = list(161).map((i) => {
    const t = (i / 160) * data.extent;
    return [xAt(t), yAt(t)] as const;
  });
  const cutTick = data.startTick + duration;
  const loopPoints = list(81).map((i) => {
    const t = data.startTick + (i / 80) * duration;
    return [xAt(t), yAt(t)] as const;
  });
  const arrow = (tick: number, color: string) => {
    const dir = loopDirection(data, tick);
    const x = xAt(tick);
    const y = yAt(tick);
    if (dir === 0)
      return (
        <path
          d={`M${x - 8} ${y - 14} q8 -7 16 0`}
          fill="none"
          stroke={color}
          strokeWidth="2.6"
          markerEnd=""
        />
      );
    return (
      <g stroke={color} strokeWidth="3" fill={color}>
        <line x1={x + 12} y1={y + dir * 12} x2={x + 12} y2={y - dir * 12} />
        <path
          d={`M${x + 6} ${y - dir * 10} L${x + 12} ${y - dir * 19} L${x + 18} ${y - dir * 10} Z`}
          stroke="none"
        />
      </g>
    );
  };
  return (
    <g>
      <line
        x1={PLOT.x0 - 8}
        y1={PLOT.midY}
        x2={PLOT.x1 + 8}
        y2={PLOT.midY}
        stroke={paper}
        strokeWidth="1.6"
        strokeDasharray="7 5"
        opacity="0.75"
      />
      <rect
        x={xAt(data.startTick)}
        y={PLOT.midY - 48}
        width={Math.max(4, xAt(cutTick) - xAt(data.startTick))}
        height="96"
        fill={violet}
        opacity="0.13"
      />
      {supported && (
        <g>
          {list(Math.max(1, Math.floor(12 / data.period))).map((i) => (
            <rect
              key={i}
              x={xAt(data.startTick + i * data.period)}
              y={PLOT.midY - 54}
              width={
                xAt(data.startTick + (i + 1) * data.period) -
                xAt(data.startTick + i * data.period)
              }
              height="108"
              fill="none"
              stroke={amber}
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          ))}
          <Tab
            x={330}
            y={43}
            text="full return, same way"
            fill="#4a3577"
            size={10}
          />
        </g>
      )}
      <Cord d={wavePath(points)} />
      <path
        d={wavePath(loopPoints)}
        fill="none"
        stroke={amber}
        strokeWidth="4.4"
        strokeLinecap="round"
        opacity="0.95"
      />
      {!reduced && (
        <circle r="6" fill="#fff" stroke={brass} strokeWidth="2">
          <animateMotion
            dur={`${duration / 3}s`}
            calcMode="linear"
            repeatCount="1"
            fill="freeze"
            path={wavePath(loopPoints)}
          />
        </circle>
      )}
      {/* Start and cut cursors with direction arrows */}
      <line
        x1={xAt(data.startTick)}
        y1={PLOT.midY - 56}
        x2={xAt(data.startTick)}
        y2={PLOT.axisY}
        stroke={amber}
        strokeWidth="2.6"
      />
      <line
        x1={xAt(cutTick)}
        y1={PLOT.midY - 56}
        x2={xAt(cutTick)}
        y2={PLOT.axisY}
        stroke={missed ? coral : violet}
        strokeWidth="2.6"
        strokeDasharray="6 3"
      />
      {arrow(data.startTick, amber)}
      {cutTick <= data.extent && arrow(cutTick, missed ? coral : violet)}
      <Tab
        x={xAt(data.startTick)}
        y={PLOT.midY - 66}
        text={`start · tick ${data.startTick}`}
        fill="#8a5a1d"
        size={9.5}
      />
      <Tab
        x={Math.min(xAt(cutTick), 430)}
        y={PLOT.midY + 66}
        text={agree(`cut · ${duration} ticks`)}
        fill={missed ? '#8c3320' : '#4a3577'}
        size={9.5}
      />
      {/* The followed tag, enlarged, on its dotted vertical */}
      <g transform={`translate(${xAt(data.startTick)} ${yAt(data.startTick)})`}>
        <circle r="10" fill={brass} stroke="#7a5514" strokeWidth="2" />
        <path d="M-5 3 L4 -4" stroke="#5e4514" strokeWidth="2" />
        <circle cx="-3" cy="-3" r="2" fill="#ffe9b0" />
      </g>
      <TickAxis
        extent={data.extent}
        cutX={xAt(cutTick)}
        onPick={(t) =>
          !solved &&
          t > data.startTick &&
          onSet('duration', Math.min(12, t - data.startTick))
        }
      />
      <DriveWheel
        drive={drive}
        onPick={(hz) => !solved && onSet('drive', hz)}
      />
      <Tab
        x={150}
        y={24}
        text={`LOOP · ${data.place}`}
        fill="#33254f"
        size={11}
      />
      <Rini x={30} y={196} lit={solved} />
    </g>
  );
}

function LaunchScene({
  data,
  props,
  reduced,
}: {
  data: Extract<RavineData, { mode: 'launch' }>;
  props: SceneProps;
  reduced: boolean;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const missed = wasTested(outcome) && !solved;
  const lift = Number(setup.lift);
  const drive = Number(setup.drive);
  const peg = Number(setup.peg);
  const extent = Math.max(12, ...data.rows.map((r) => r.extent));
  const spacing = launchSpacing(data.speed, drive);
  const xAt = (m: number) => PLOT.x0 + (m / extent) * (PLOT.x1 - PLOT.x0);
  const chosen = rowForLift(data, lift);
  return (
    <g>
      <line
        x1={PLOT.x0 - 8}
        y1={PLOT.midY}
        x2={PLOT.x1 + 8}
        y2={PLOT.midY}
        stroke={paper}
        strokeWidth="1.6"
        strokeDasharray="7 5"
        opacity="0.75"
      />
      {/* Target rows of arches */}
      {data.rows.map((row, ri) => {
        const color = ri === 0 ? amber : violet;
        const active = chosen === row;
        const posts = list(Math.floor(row.extent / row.spacing) + 1).map(
          (i) => i * row.spacing,
        );
        return (
          <g key={row.name} opacity={chosen && !active ? 0.45 : 1}>
            {posts.map((m) => (
              <g key={m}>
                <path
                  d={`M${xAt(m) - 15} ${PLOT.midY + 34} L${xAt(m) - 15} ${PLOT.midY - row.lift * PLOT.cm + 8} Q${xAt(m)} ${PLOT.midY - row.lift * PLOT.cm - 14} ${xAt(m) + 15} ${PLOT.midY - row.lift * PLOT.cm + 8} L${xAt(m) + 15} ${PLOT.midY + 34}`}
                  fill={solved && active ? `${color}33` : 'none'}
                  stroke={color}
                  strokeWidth={active ? 3.4 : 2.2}
                  strokeDasharray={solved && active ? undefined : '6 4'}
                />
                <circle
                  cx={xAt(m)}
                  cy={PLOT.midY - row.lift * PLOT.cm}
                  r="4.6"
                  fill={color}
                  stroke={ink}
                  strokeWidth="1.2"
                />
              </g>
            ))}
            <Tab
              x={ri === 0 ? 134 : 320}
              y={48}
              text={`${row.name} · ${row.lift} cm · every ${row.spacing} m`}
              fill={ri === 0 ? '#8a5a1d' : '#4a3577'}
              size={9}
              padding={3.5}
            />
            <rect
              className="ls-game-touch"
              x={PLOT.x0}
              y={PLOT.midY - row.lift * PLOT.cm - 8}
              width={PLOT.x1 - PLOT.x0}
              height="16"
              fill="transparent"
              onClick={() => !solved && onSet('lift', row.lift)}
            />
          </g>
        );
      })}
      {supported && chosen && (
        <g>
          <Bracket
            x1={xAt(0)}
            x2={xAt(chosen.spacing)}
            y={PLOT.midY + 52}
            color={amber}
            label={`one spacing · ${chosen.spacing} m`}
          />
        </g>
      )}
      <g pointerEvents="none">
        <TravellingCord
          key={props.level.id + '-' + outcome + '-' + props.runs}
          speed={data.speed}
          extent={extent}
          lift={lift}
          spacing={spacing}
          animate={
            !reduced && wasTested(outcome) && !props.readOnly && !!props.runs
          }
          missed={missed}
        />
      </g>
      <Tab x={344} y={24} text={`lift ${lift} cm`} fill="#1d2b45" size={9.5} />
      <CmGauge
        value={lift}
        onPick={(cm) => !solved && onSet('lift', cm)}
        label="lift"
      />
      <MetreAxis
        extent={extent}
        pegX={xAt(peg)}
        onPick={(m) => !solved && onSet('peg', Math.min(12, m))}
      />
      <DriveWheel
        drive={drive}
        onPick={(hz) => !solved && onSet('drive', hz)}
      />
      <Tab
        x={168}
        y={24}
        text={`LAUNCH · ${data.place} · ${data.speed} m/s`}
        fill="#1d2b45"
        size={11}
      />
      <Rini x={30} y={196} lit={solved} />
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('ravine');
  const reduced = useReducedMotion();
  const data = ravineData(props.level);
  const solved = props.outcome === 'solved';
  const ending =
    solved && props.level.id === 'neon-ravine-l8'
      ? Number(props.setup.lift) === 4
        ? ('vaults' as const)
        : ('arcade' as const)
      : solved && props.level.id === 'neon-ravine-bonus'
        ? Number(props.setup.lift) === 5
          ? ('tall' as const)
          : ('low' as const)
        : null;
  return (
    <Backdrop id={id} ending={ending}>
      {data.mode === 'freeze' && <FreezeScene data={data} props={props} />}
      {data.mode === 'loop' && (
        <LoopScene data={data} props={props} reduced={reduced} />
      )}
      {data.mode === 'launch' && (
        <LaunchScene data={data} props={props} reduced={reduced} />
      )}
    </Backdrop>
  );
}

/* ---------- 3D: the ravine, stalls and glowing cord ---------- */

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = ravineData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [];
  // Ravine floor and stepped rock walls
  solids.push(
    box3([0, -0.55, 0.4], [7.4, 0.3, 3.4], '#241c3a', { rough: 0.95 }),
  );
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i += 1)
      solids.push(
        box3(
          [side * (3.1 + i * 0.16), -0.1 + i * 0.34, -0.5 + (i % 2) * 0.5],
          [1.1 - i * 0.1, 0.75, 2.6 - i * 0.24],
          i % 2 ? '#332a4d' : '#3d3555',
          { rough: 0.95, sides: 6 },
        ),
      );
  }
  // Market stalls along the floor; they light when the arcade ending is made
  const arcadeLit =
    solved && (level.id !== 'neon-ravine-l8' || Number(setup.lift) === 2);
  const awnings = ['#b84a6e', '#3f7d8c', '#c47b35', '#5d5aa8', '#8c4a7d'];
  for (let i = 0; i < 5; i += 1) {
    const x = -2.4 + i * 1.2;
    solids.push(
      box3([x, -0.18, 0.95], [0.95, 0.44, 0.55], '#2c2440', { rough: 0.85 }),
      box3(
        [x, -0.16, 0.66],
        [0.8, 0.3, 0.04],
        arcadeLit ? '#ffd98a' : '#4a3d63',
        {
          glow: arcadeLit ? 0.85 : 0.08,
        },
      ),
      {
        shape: 'cone',
        at: [x, 0.12, 0.95],
        size: [1.1, 0.24, 0.7],
        color: awnings[i],
        sides: 4,
        turn: [45, 0],
      },
      ball3([x, 0.02, 0.6], 0.07, '#ffd166', { glow: arcadeLit ? 1 : 0.35 }),
    );
  }
  // Vault arches glow for the tall ending
  if (solved && level.id === 'neon-ravine-l8' && Number(setup.lift) === 4) {
    for (const x of [-1.8, 0, 1.8]) {
      solids.push(
        {
          shape: 'torus',
          at: [x, 0.35, 0.55],
          size: [1.25, 0.09, 1.25],
          color: violet,
          glow: 0.7,
          turn: [0, 90],
        },
        ball3([x, 0.98, 0.55], 0.1, '#e6dcff', { glow: 1 }),
      );
    }
  }
  // The cord, sampled from the same wave the flat picture draws
  const extent =
    data.mode === 'loop'
      ? data.extent
      : data.mode === 'freeze'
        ? data.extent
        : Math.max(12, ...data.rows.map((r) => r.extent));
  const lift =
    data.mode === 'launch'
      ? Number(setup.lift)
      : data.mode === 'freeze'
        ? data.amplitude
        : 3;
  const spacing =
    data.mode === 'launch'
      ? launchSpacing(data.speed, Number(setup.drive))
      : data.mode === 'freeze'
        ? data.wavelength
        : data.period;
  const heightAt = (m: number) => {
    if (data.mode === 'freeze')
      return 0.85 + freezeDisplacement(data, m) * 0.11;
    if (data.mode === 'loop') return 0.85 + loopDisplacement(data, m) * 0.13;
    return 0.85 + launchDisplacement(lift, spacing, m) * 0.11;
  };
  const xAt = (m: number) => -2.9 + (m / extent) * 5.8;
  const segments = 56;
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * extent;
    const b = ((i + 1) / segments) * extent;
    solids.push(
      stick(
        [xAt(a), heightAt(a), -0.35],
        [xAt(b), heightAt(b), -0.35],
        0.035,
        cyan,
        { glow: 0.85, rough: 0.3 },
      ),
    );
  }
  // Brass tags above their bolts, plus anchor posts at both ends
  for (let m = 0; m <= extent; m += 1) {
    solids.push(
      ball3([xAt(m), heightAt(m), -0.35], 0.075, brass, {
        metal: true,
        rough: 0.3,
      }),
      box3([xAt(m), 0.83, -0.35], [0.05, 0.04, 0.05], '#6e5320', {
        metal: true,
      }),
    );
  }
  for (const side of [-1, 1])
    solids.push(
      stick(
        [side * 3.05, -0.4, -0.35],
        [side * 3.05, 1.05, -0.35],
        0.07,
        '#4a3226',
        { rough: 0.9 },
      ),
      ball3([side * 3.05, 1.12, -0.35], 0.11, '#ffd166', { glow: 0.9 }),
    );
  // The selected measurement stays visible in the optional bench too.
  const start =
    data.mode === 'freeze'
      ? data.anchor
      : data.mode === 'loop'
        ? data.startTick
        : 0;
  const end = start + Number(setup.bridge ?? setup.duration ?? setup.peg);
  for (const x of [xAt(start), xAt(end)]) {
    solids.push(
      stick([x, 0.03, -0.25], [x, 1.53, -0.25], 0.026, amber),
      ball3([x, 1.53, -0.25], 0.09, amber),
    );
  }
  solids.push(
    stick([xAt(start), 1.53, -0.25], [xAt(end), 1.53, -0.25], 0.03, violet),
  );
  if (data.mode === 'freeze') {
    const x = xAt(start) - 0.12;
    solids.push(
      stick(
        [x, 0.85, -0.25],
        [
          x,
          0.85 +
            Number(setup.height) *
              0.11 *
              (data.anchorKind === 'trough' ? -1 : 1),
          -0.25,
        ],
        0.047,
        amber,
      ),
    );
  }
  if (data.mode === 'loop') {
    for (let i = 0; i < Number(setup.drive); i++)
      solids.push(
        disc3([-0.85 + i * 0.29, 0.05, 0.1], 0.15, 0.1, amber, { metal: true }),
      );
  }
  // Rini with her lantern on the left ledge
  solids.push(
    box3([-2.75, -0.05, 0.45], [0.24, 0.55, 0.2], '#7a3b69', { rough: 0.8 }),
    ball3([-2.75, 0.36, 0.45], 0.17, '#c98a5e'),
    ball3([-2.68, 0.47, 0.45], 0.09, '#241a2e'),
    ball3([-2.48, 0.3, 0.45], 0.1, '#ffd166', { glow: solved ? 1.1 : 0.55 }),
  );
  return {
    solids,
    focus: [0, 0.35, 0],
    distance: 6.4,
    sky: '#0b1030',
    horizon: '#3a2a5e',
    lighting: 'night',
    shadowSpan: 4,
    lamps: [
      { at: [0, 1.3, 0.6], color: cyan, power: 2.2, reach: 6 },
      { at: [-2.4, 0.5, 1.2], color: amber, power: 1.4, reach: 4 },
      { at: [2.4, 0.5, 1.2], color: amber, power: 1.4, reach: 4 },
    ],
  };
}
