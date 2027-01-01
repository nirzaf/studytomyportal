import { useEffect, useState, type ReactNode } from 'react';
import {
  PHASES,
  forwardInterval,
  moonData,
  phaseAt,
  shadowReceiver,
  stopPoint,
  type Brightness,
  type MoonData,
  type Pass,
} from '@studytomy/game-engine/moon-dial';
import { start } from '@studytomy/game-engine/words';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, bar, box3, disc3, useSvgId } from './grade7-kit';
import { stick } from './grade7-props';

/*
 * The Moon Dial: a travelling planetarium. A brass dial seen from above
 * (Sun on the right, Earth at the centre, anticlockwise forward marks),
 * an audience disc that stays shuttered until the dial is turned, clue
 * pictures for the pin scenes and a side-view lens that follows the
 * shadow cones. Phase discs are drawn from the true terminator ellipse:
 * bright fraction (1 − cos 45°n) ÷ 2, lit on the right while waxing and
 * on the left while waning.
 */

/** Earth and Moon are names, so they keep their capitals. */
const receiverName = (key: string) => (key === 'neither' ? key : start(key));

const brass = '#d9a441';
const brassLight = '#f2cd7e';
const brassDark = '#8a6420';
const cream = '#fff6dd';
const panelInk = '#121836';
const moonDark = '#232a4d';
const miss = '#ff8a5b';
const teal = '#2dd4bf';
const amber = '#fbbf24';

const BRIGHT_LABEL: Readonly<Record<Brightness, string>> = {
  dark: 'Dark',
  narrow: 'Narrow',
  half: 'Half',
  broad: 'Broad',
  full: 'Full',
};
/** A representative bright fraction for each prediction disc. */
const BRIGHT_FRACTION: Readonly<Record<Brightness, number>> = {
  dark: 0,
  narrow: PHASES[1].fraction,
  half: 0.5,
  broad: PHASES[3].fraction,
  full: 1,
};

const PASS_OFFSET: Readonly<Record<Pass, number>> = {
  above: -30,
  centre: 0,
  below: 30,
};

/**
 * The lit part of a phase disc as a sampled path: the outer semicircle on
 * the lit side, closed by the terminator ellipse. `side` is +1 when the
 * lit limb is on the right (waxing) and −1 when it is on the left.
 */
function litPath(
  cx: number,
  cy: number,
  r: number,
  fraction: number,
  side: 1 | -1,
): string {
  const cosTerm = 1 - 2 * fraction;
  const points: string[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i += 1) {
    const phi = -Math.PI / 2 + (i / steps) * Math.PI;
    points.push(
      `${(cx + side * r * Math.cos(phi)).toFixed(1)} ${(cy + r * Math.sin(phi)).toFixed(1)}`,
    );
  }
  for (let i = steps; i >= 0; i -= 1) {
    const phi = -Math.PI / 2 + (i / steps) * Math.PI;
    points.push(
      `${(cx + side * r * cosTerm * Math.cos(phi)).toFixed(1)} ${(cy + r * Math.sin(phi)).toFixed(1)}`,
    );
  }
  return `M${points.join('L')}Z`;
}

const CRATERS: readonly (readonly [number, number, number])[] = [
  [-0.38, -0.3, 0.16],
  [0.22, -0.48, 0.12],
  [0.42, 0.18, 0.2],
  [-0.12, 0.34, 0.13],
  [0.08, -0.05, 0.09],
  [-0.52, 0.28, 0.1],
];

/** A phase disc seen from Earth, with craters clipped to the lit part. */
function PhaseDisc({
  cx,
  cy,
  r,
  fraction,
  side,
  clipId,
  litFill,
  eclipse = false,
  ring,
}: {
  cx: number;
  cy: number;
  r: number;
  fraction: number;
  side: 1 | -1;
  clipId: string;
  litFill: string;
  eclipse?: boolean;
  ring?: string;
}) {
  const lit = litPath(cx, cy, r, fraction, side);
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <path d={lit} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={moonDark} />
      {/* Earthshine: the dark part is never quite invisible. */}
      <circle cx={cx} cy={cy} r={r} fill="#8fa3d9" opacity="0.14" />
      <path d={lit} fill={litFill} />
      <g clipPath={`url(#${clipId})`}>
        {CRATERS.map(([dx, dy, dr], i) => (
          <circle
            key={i}
            cx={cx + dx * r}
            cy={cy + dy * r}
            r={dr * r}
            fill="#c9b48a"
            opacity="0.55"
          />
        ))}
        <circle
          cx={cx - side * r * 0.55}
          cy={cy}
          r={r * 1.05}
          fill="#7a5a20"
          opacity="0.18"
        />
      </g>
      {eclipse && <circle cx={cx} cy={cy} r={r} fill="#b84a2e" opacity="0.5" />}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={ring ?? brass}
        strokeWidth={ring ? 2.6 : 1.6}
      />
    </g>
  );
}

const phaseDiscAt = (
  stop: number,
  cx: number,
  cy: number,
  r: number,
  clipId: string,
  litFill: string,
  eclipse = false,
) => (
  <PhaseDisc
    cx={cx}
    cy={cy}
    r={r}
    fraction={phaseAt(stop).fraction}
    side={stop >= 5 ? -1 : 1}
    clipId={clipId}
    litFill={litFill}
    eclipse={eclipse}
  />
);

/** The plan-view Moon ball: its sunward (right) half is always lit. */
function MoonBall({
  x,
  y,
  r,
  hatchId,
  hatched = false,
  glow = false,
}: {
  x: number;
  y: number;
  r: number;
  hatchId: string;
  hatched?: boolean;
  glow?: boolean;
}) {
  return (
    <g>
      {glow && (
        <circle cx={x} cy={y} r={r * 1.7} fill={brassLight} opacity="0.22" />
      )}
      <circle
        cx={x}
        cy={y}
        r={r}
        fill={moonDark}
        stroke={brass}
        strokeWidth="1.6"
      />
      <path
        d={`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z`}
        fill="#f7ead0"
      />
      {hatched && (
        <path
          d={`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z`}
          fill={`url(#${hatchId})`}
        />
      )}
      {CRATERS.slice(0, 4).map(([dx, dy, dr], i) => (
        <circle
          key={i}
          cx={x + Math.abs(dx) * r * 0.8}
          cy={y + dy * r}
          r={dr * r * 0.8}
          fill="#c9b48a"
          opacity="0.6"
        />
      ))}
      <line
        x1={x}
        y1={y - r}
        x2={x}
        y2={y + r}
        stroke={brassDark}
        strokeWidth="1"
        strokeDasharray="2.5 2.5"
      />
    </g>
  );
}

function EarthBall({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 1.35} fill="#5aa7e8" opacity="0.16" />
      <circle
        cx={x}
        cy={y}
        r={r}
        fill="#2f6fb4"
        stroke={brass}
        strokeWidth="1.6"
      />
      <path
        d={`M${x - r * 0.55} ${y - r * 0.45}q${r * 0.5} ${-r * 0.35} ${r * 0.75} ${r * 0.05}q${-r * 0.3} ${r * 0.4} ${-r * 0.65} ${r * 0.25}q${-r * 0.35} ${-r * 0.15} ${-r * 0.1} ${-r * 0.35}Z`}
        fill="#4caf7d"
      />
      <path
        d={`M${x + r * 0.05} ${y + r * 0.3}q${r * 0.55} ${-r * 0.1} ${r * 0.6} ${r * 0.3}q${-r * 0.45} ${r * 0.3} ${-r * 0.75} ${r * 0.05}q${-r * 0.1} ${-r * 0.25} ${r * 0.15} ${-r * 0.35}Z`}
        fill="#3d9a68"
      />
      <ellipse
        cx={x}
        cy={y - r * 0.88}
        rx={r * 0.42}
        ry={r * 0.16}
        fill="#eaf4ff"
      />
      {/* Night side away from the Sun. */}
      <path
        d={`M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}Z`}
        fill="#0a1430"
        opacity="0.38"
      />
      <circle cx={x} cy={y} r={2.2} fill={brassLight} />
    </g>
  );
}

const STARS = Array.from({ length: 76 }, (_, i) => ({
  x: (i * 137.5 + 23) % 480,
  y: (i * 89.3 + 11) % 240,
  r: 0.7 + ((i * 7) % 3) * 0.45,
  twinkle: i % 5 === 0,
  delay: (i % 7) * 0.45,
}));

function Tent({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-sky`} cx="0.42" cy="0.3" r="0.95">
          <stop offset="0" stopColor="#1d2757" />
          <stop offset="0.55" stopColor="#11173c" />
          <stop offset="1" stopColor="#070b24" />
        </radialGradient>
        <radialGradient id={`${id}-plate`} cx="0.42" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#232d63" />
          <stop offset="1" stopColor="#121836" />
        </radialGradient>
        <radialGradient id={`${id}-moonlit`} cx="0.38" cy="0.36" r="0.85">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.7" stopColor="#f3e3bc" />
          <stop offset="1" stopColor="#ddc491" />
        </radialGradient>
        <radialGradient id={`${id}-sun`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.65" stopColor="#ffd166" />
          <stop offset="1" stopColor="#f59e42" />
        </radialGradient>
        <pattern
          id={`${id}-hatch`}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="5" height="5" fill="none" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="5"
            stroke="#b8862e"
            strokeWidth="1.4"
          />
        </pattern>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      {/* Tent dome seams and a projected crescent on the ceiling. */}
      {[70, 130, 195, 265].map((r) => (
        <circle
          key={r}
          cx="240"
          cy="-120"
          r={r + 120}
          fill="none"
          stroke="#2c376e"
          strokeWidth="1.2"
          opacity="0.65"
        />
      ))}
      {[-160, -80, 0, 80, 160].map((dx) => (
        <line
          key={dx}
          x1="240"
          y1="-40"
          x2={240 + dx * 2.1}
          y2="260"
          stroke="#232c5c"
          strokeWidth="1"
          opacity="0.5"
        />
      ))}
      {STARS.map((star, i) => (
        <circle
          key={i}
          cx={star.x}
          cy={star.y}
          r={star.r}
          fill="#e8eeff"
          opacity="0.75"
          className={star.twinkle ? 'md-twinkle' : undefined}
          style={
            star.twinkle ? { animationDelay: `${star.delay}s` } : undefined
          }
        />
      ))}
      <g opacity="0.9">
        <circle cx="52" cy="34" r="13" fill="#f7ead0" opacity="0.9" />
        <circle cx="58" cy="30" r="11" fill="#141b42" />
      </g>
      {/* Floorboards and a brass footlight strip. */}
      <path d="M0 246h480v14H0z" fill="#1a1430" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line
          key={i}
          x1={i * 68 - 20}
          y1="246"
          x2={i * 68 - 34}
          y2="260"
          stroke="#2c2145"
          strokeWidth="2"
        />
      ))}
      <rect
        x="0"
        y="244"
        width="480"
        height="2.4"
        fill={brass}
        opacity="0.55"
      />
      <style>{`@media (prefers-reduced-motion: reduce) {.md-fall {display: none}}
      
        .md-twinkle { animation: md-twinkle 3.2s ease-in-out infinite; }
        @keyframes md-twinkle { 50% { opacity: 0.18; } }
        .md-flow { animation: md-flow 1.6s linear infinite; }
        @keyframes md-flow { to { stroke-dashoffset: -18; } }
        .md-move { transition: transform 750ms cubic-bezier(0.3, 0.7, 0.3, 1); }
        .md-arm { transition: x1 750ms ease, y1 750ms ease, x2 750ms ease, y2 750ms ease, cx 750ms ease, cy 750ms ease; }
        .md-pop { transform-box: fill-box; transform-origin: center; animation: md-pop 480ms ease-out; }
        @keyframes md-pop { 0% { transform: scale(0.72); } 60% { transform: scale(1.08); } }
        .md-burst { transform-box: fill-box; transform-origin: center; animation: md-burst 900ms ease-out; }
        @keyframes md-burst { 0% { transform: scale(0.3) rotate(-24deg); opacity: 0; } 55% { opacity: 1; } }
        .md-fall { animation: md-fall 2.4s ease-in forwards; }
        @keyframes md-fall { to { transform: translateY(150px) rotate(260deg); opacity: 0; } }
        .md-pulse { animation: md-pulse 1.8s ease-in-out infinite; }
        @keyframes md-pulse { 50% { opacity: 0.35; } }
        @media (prefers-reduced-motion: reduce) {
          .md-twinkle, .md-flow, .md-pop, .md-burst, .md-fall, .md-pulse { animation: none; }
          .md-move, .md-arm { transition: none; }
        }
      `}</style>
    </>
  );
}

const DIAL = { cx: 142, cy: 134, orbit: 80, plate: 94 };

function Dial({
  id,
  data,
  levelId,
  setup,
  solved,
  tested,
  activePin,
  onSet,
  onPin,
}: {
  id: string;
  data: MoonData;
  levelId: string;
  setup: SceneProps['setup'];
  solved: boolean;
  tested: boolean;
  activePin: 'earlier' | 'later';
  onSet: SceneProps['onSet'];
  onPin: (pin: 'earlier' | 'later') => void;
}) {
  const { cx, cy, orbit, plate } = DIAL;
  const stop = Number(setup.stop ?? 0);
  const earlier = Number(setup.earlier ?? 0);
  const later = Number(setup.later ?? 0);
  const coreIndex = levelId.match(/-l([1-8])$/)?.[1];
  const tokensFilled = coreIndex
    ? Number(coreIndex) - (solved ? 0 : 1)
    : solved
      ? 8
      : 7;
  const moonAt = stopPoint(stop, cx, cy, orbit);
  const pinAt = (pin: number, lift: number) => {
    const [x, y] = stopPoint(pin, cx, cy, orbit);
    const dx = x - cx;
    const dy = y - cy;
    const len = Math.hypot(dx, dy) || 1;
    return [x + (dx / len) * lift, y + (dy / len) * lift] as const;
  };
  const clickStop = (value: number) => {
    if (solved) return;
    if (data.mode === 'sequence') onSet(activePin, String(value));
    else onSet('stop', String(value));
  };
  return (
    <g>
      {/* Parallel sunlight, pointing left across the dial. */}
      {[-48, -24, 0, 24, 48].map((dy) => (
        <g key={dy} opacity="0.34">
          <line
            x1="246"
            y1={cy + dy}
            x2={cx - orbit - 6}
            y2={cy + dy}
            stroke="#ffd166"
            strokeWidth="2"
            strokeDasharray="7 6"
            className="md-flow"
          />
          <path d={`M${cx - orbit - 12} ${cy + dy}l9 -4v8z`} fill="#ffd166" />
        </g>
      ))}
      {/* The brass plate, its rim, rivets and engraved ticks. */}
      <circle cx={cx} cy={cy + 5} r={plate + 3} fill="#05081c" opacity="0.55" />
      <circle
        cx={cx}
        cy={cy}
        r={plate}
        fill={`url(#${id}-plate)`}
        stroke={brass}
        strokeWidth="3"
      />
      <circle
        cx={cx}
        cy={cy}
        r={plate - 7}
        fill="none"
        stroke={brassDark}
        strokeWidth="1.2"
        opacity="0.8"
      />
      {Array.from({ length: 24 }, (_, i) => {
        const [x1, y1] = stopPoint(i / 3, cx, cy, plate - 12);
        const [x2, y2] = stopPoint(i / 3, cx, cy, plate - (i % 3 ? 8 : 5));
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={brass}
            strokeWidth={i % 3 ? 1 : 2}
            opacity="0.75"
          />
        );
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const [x, y] = stopPoint(i / 2 + 0.25, cx, cy, plate - 3.5);
        return <circle key={i} cx={x} cy={y} r="1.7" fill={brassLight} />;
      })}
      {/* Eight token sockets around the dial. */}
      {Array.from({ length: 8 }, (_, i) => {
        const [x, y] = stopPoint(i + 0.5, cx, cy, plate + 13);
        const filled = i < tokensFilled;
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r="7.5"
              fill={filled ? brass : '#0d1230'}
              stroke={brass}
              strokeWidth="1.6"
              className={
                solved && i === tokensFilled - 1 ? 'md-pop' : undefined
              }
            />
            {filled && (
              <path
                d={`M${x} ${y - 4.4}l1.5 3 3.3.4-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.4z`}
                fill="#5c3f08"
              />
            )}
          </g>
        );
      })}
      {/* Orbit ring and the anticlockwise forward arrow. */}
      <circle
        cx={cx}
        cy={cy}
        r={orbit}
        fill="none"
        stroke={cream}
        strokeWidth="1.6"
        strokeDasharray="3 5"
        opacity="0.55"
      />
      {(() => {
        const [ax, ay] = stopPoint(0.7, cx, cy, orbit - 13);
        const [bx, by] = stopPoint(2.45, cx, cy, orbit - 13);
        const angle = Math.atan2(by - cy, bx - cx) + Math.PI / 2;
        return (
          <g opacity="0.95">
            <path
              d={`M${ax} ${ay}A${orbit - 13} ${orbit - 13} 0 0 0 ${bx} ${by}`}
              fill="none"
              stroke={teal}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M-9 -6L7 0L-9 6z"
              fill={teal}
              transform={`translate(${bx} ${by}) rotate(${(angle * 180) / Math.PI + 180})`}
            />
          </g>
        );
      })()}
      {/* Stop sockets with ghost Moons and numbers. */}
      {PHASES.map((phase) => {
        const [x, y] = stopPoint(phase.stop, cx, cy, orbit);
        const [nx, ny] = stopPoint(phase.stop, cx, cy, plate - 17);
        const chosen =
          data.mode === 'sequence'
            ? phase.stop === earlier || phase.stop === later
            : phase.stop === stop;
        return (
          <g
            key={phase.stop}
            className={solved ? undefined : 'ls-game-touch'}
            onClick={() => clickStop(phase.stop)}
          >
            <circle cx={x} cy={y} r="17" fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r="12.5"
              fill="#1a2150"
              stroke={chosen ? brassLight : brassDark}
              strokeWidth={chosen ? 2.4 : 1.4}
            />
            <circle cx={x} cy={y} r="7.5" fill={moonDark} />
            <path
              d={`M${x} ${y - 7.5}A7.5 7.5 0 0 1 ${x} ${y + 7.5}Z`}
              fill="#e9dcbc"
              opacity="0.85"
            />
            <circle cx={nx} cy={ny} r="8.6" fill={brass} stroke="#5c3f08" />
            <text
              x={nx}
              y={ny + 4}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="800"
              fill="#3a2a05"
            >
              {phase.stop}
            </text>
          </g>
        );
      })}
      {/* The Sun, just off the right-hand rim. */}
      <g>
        <circle
          cx="252"
          cy={cy}
          r="24"
          fill="#ffd166"
          opacity="0.2"
          className="md-pulse"
        />
        <circle
          cx="252"
          cy={cy}
          r="15"
          fill={`url(#${id}-sun)`}
          stroke={brass}
          strokeWidth="1.6"
        />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + 0.4;
          return (
            <line
              key={i}
              x1={252 + Math.cos(a) * 18}
              y1={cy + Math.sin(a) * 18}
              x2={252 + Math.cos(a) * 23}
              y2={cy + Math.sin(a) * 23}
              stroke="#ffd166"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          );
        })}
        <text
          x="258"
          y={cy - 25}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          fill={brassLight}
        >
          SUN
        </text>
      </g>
      {tested && !solved && (
        <circle
          cx={cx}
          cy={cy}
          r={plate + 2}
          fill="none"
          stroke={miss}
          strokeWidth="2"
          strokeDasharray="5 6"
          opacity="0.7"
        />
      )}
      {/* Line of sight from Earth, for the sight scenes. */}
      {data.mode === 'sight' && (
        <line
          x1={cx}
          y1={cy}
          x2={moonAt[0]}
          y2={moonAt[1]}
          stroke={cream}
          strokeWidth="1.6"
          strokeDasharray="2 4"
          opacity="0.8"
        />
      )}
      <EarthBall x={cx} y={cy} r={18} />
      <Tab
        x={cx}
        y={cy + 30}
        text="Earth"
        fill="#1d3a5f"
        size={10.5}
        padding={4}
      />
      {/* The Moon on its brass arm, or the two sequence pins. */}
      {data.mode !== 'sequence' ? (
        <g>
          <line
            x1={cx}
            y1={cy}
            x2={moonAt[0]}
            y2={moonAt[1]}
            stroke={brass}
            strokeWidth="4.4"
            strokeLinecap="round"
            className="md-arm"
          />
          <circle
            cx={cx}
            cy={cy}
            r="5"
            fill={brassDark}
            stroke={brassLight}
            className="md-arm"
          />
          <g
            className="md-move"
            style={{ transform: `translate(${moonAt[0]}px, ${moonAt[1]}px)` }}
          >
            <MoonBall
              x={0}
              y={0}
              r={15}
              hatchId={`${id}-hatch`}
              hatched={levelId.endsWith('-l1')}
              glow={solved}
            />
          </g>
          {(('names' in data && data.names) || solved) && (
            <Tab
              x={Math.min(202, Math.max(56, moonAt[0]))}
              y={moonAt[1] < cy ? moonAt[1] - 26 : moonAt[1] + 27}
              text={phaseAt(stop).name}
              fill="#3a2a05"
              color={brassLight}
              size={11}
              padding={5}
            />
          )}
        </g>
      ) : (
        <g>
          {(
            [
              ['earlier', earlier, teal, 'Earlier'],
              ['later', later, amber, 'Later'],
            ] as const
          ).map(([key, pin, colour, label]) => {
            const same = earlier === later;
            const lift = same ? (key === 'earlier' ? -13 : 13) : 0;
            const [x, y] = pinAt(pin, lift);
            const [sx, sy] = stopPoint(pin, cx, cy, orbit);
            // Names of pins on neighbouring stops move away from each other.
            const [nx, ny] = pinAt(key === 'earlier' ? later : earlier, 0);
            const close =
              !same &&
              y < cy === ny < cy &&
              Math.abs(y - ny) < 20 &&
              Math.abs(x - nx) < 68;
            const aside = close
              ? ((68 - Math.abs(x - nx)) / 2) * Math.sign(x - nx || 1)
              : 0;
            return (
              <g key={key}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={sx}
                  y2={sy}
                  stroke={colour}
                  strokeWidth="3"
                  opacity="0.75"
                  strokeLinecap="round"
                  className="md-arm"
                />
                <g
                  className={`md-move${solved ? '' : ' ls-game-touch'}`}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  onClick={() => onPin(key)}
                >
                  <circle r="19" fill="transparent" />
                  <MoonBall x={0} y={0} r={13.5} hatchId={`${id}-hatch`} />
                  <circle
                    r="16.5"
                    fill="none"
                    stroke={colour}
                    strokeWidth={activePin === key && !solved ? 3 : 2}
                    strokeDasharray={
                      activePin === key && !solved ? undefined : '4 3'
                    }
                  />
                  <path d="M0 -16.5l5 -9h-10z" fill={colour} />
                </g>
                {/* Both pins on one stop share a single label. */}
                {(!same || key === 'later') && (
                  <Tab
                    x={Math.min(
                      // The solved banner takes the middle of the bottom edge.
                      solved && y > cy + 60 && x < 200 ? 118 : same ? 206 : 234,
                      Math.max(50, x + aside),
                    )}
                    y={Math.min(244, y < cy ? y - 34 : y + 31)}
                    text={same ? `Both ${pin}` : `${label} ${pin}`}
                    fill={key === 'earlier' ? '#0b3d38' : '#4a3205'}
                    color={colour}
                    size={10.5}
                    padding={4}
                  />
                )}
              </g>
            );
          })}
          {/* The forward journey between the pins. */}
          {earlier !== later && (
            <Tab
              x={233}
              y={28}
              text={`${forwardInterval(earlier, later)} forward`}
              fill="#0d1230"
              color={cream}
              size={10}
              padding={3.5}
            />
          )}
        </g>
      )}
      {/* The loose shadow mask, still on the floor for L6. */}
      {levelId.endsWith('-l6') && (
        <g transform="translate(34 211) rotate(-24)" opacity="0.95">
          <circle r="12" fill="#39406e" stroke={brass} strokeDasharray="3 3" />
          <circle cx="5" cy="-3" r="10" fill="#141a3d" />
          <text y="24" textAnchor="middle" fontSize="9.5" fill="#aab4e8">
            shadow mask
          </text>
        </g>
      )}
    </g>
  );
}

function Panel({
  title,
  height,
  children,
}: {
  title: string;
  height: number;
  children: ReactNode;
}) {
  return (
    <g>
      <rect
        x="272"
        y="20"
        width="196"
        height={height}
        rx="14"
        fill={panelInk}
        stroke={brass}
        strokeWidth="2.2"
      />
      <rect
        x="278"
        y="26"
        width="184"
        height={height - 12}
        rx="10"
        fill="none"
        stroke={brassDark}
        strokeWidth="1"
        opacity="0.8"
      />
      <text
        x="370"
        y="43"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="800"
        letterSpacing="1.6"
        fill={brassLight}
      >
        {title}
      </text>
      {children}
    </g>
  );
}

function SightPanel({
  id,
  data,
  levelId,
  setup,
  tested,
  solved,
  onSet,
}: {
  id: string;
  data: Extract<MoonData, { mode: 'sight' }>;
  levelId: string;
  setup: SceneProps['setup'];
  tested: boolean;
  solved: boolean;
  onSet: SceneProps['onSet'];
}) {
  const stop = Number(setup.stop);
  const prediction = String(setup.prediction) as Brightness;
  const matches = prediction === phaseAt(stop).bright;
  return (
    <>
      <text
        x="326"
        y="64"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fill={cream}
      >
        From Earth
      </text>
      <text
        x="416"
        y="64"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fill={cream}
      >
        Your prediction
      </text>
      {phaseDiscAt(stop, 326, 102, 31, `${id}-actual`, `url(#${id}-moonlit)`)}
      {/* Brass shutter over the audience view until the dial is turned. */}
      <g
        className="md-move"
        style={{
          transform: tested ? 'translateY(-68px)' : 'translateY(0px)',
          opacity: tested ? 0 : 1,
        }}
      >
        <defs>
          <clipPath id={`${id}-shutter`}>
            <circle cx="326" cy="102" r="31" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-shutter)`}>
          {Array.from({ length: 7 }, (_, i) => (
            <rect
              key={i}
              x="294"
              y={70 + i * 9.4}
              width="64"
              height="8"
              fill={i % 2 ? '#a97c2c' : '#c99a3f'}
              stroke="#6e4f14"
              strokeWidth="0.8"
            />
          ))}
          <circle cx="326" cy="102" r="12" fill="#3a2a05" opacity="0.85" />
          <text
            x="326"
            y="108"
            textAnchor="middle"
            fontSize="16"
            fontWeight="800"
            fill={brassLight}
          >
            ?
          </text>
        </g>
        <circle
          cx="326"
          cy="102"
          r="31"
          fill="none"
          stroke={brass}
          strokeWidth="2.2"
        />
      </g>
      <g key={prediction} className="md-pop">
        <PhaseDisc
          cx={416}
          cy={102}
          r={31}
          fraction={BRIGHT_FRACTION[prediction]}
          side={stop >= 5 ? -1 : 1}
          clipId={`${id}-prediction`}
          litFill={`url(#${id}-moonlit)`}
          ring={tested ? (matches ? teal : miss) : brass}
        />
      </g>
      {tested && (
        <g className="md-pop">
          <circle
            cx="371"
            cy="102"
            r="11"
            fill={matches ? '#0b3d38' : '#4a2410'}
            stroke={matches ? teal : miss}
            strokeWidth="1.8"
          />
          <text
            x="371"
            y="107"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={matches ? teal : miss}
          >
            {matches ? '✓' : '✗'}
          </text>
        </g>
      )}
      <text x="326" y="144" textAnchor="middle" fontSize="10.5" fill="#c6cdf5">
        {tested ? phaseAt(stop).name : 'shutter closed'}
        {tested && (
          <tspan x="326" dy="11.5" fontWeight="700">
            {BRIGHT_LABEL[phaseAt(stop).bright]}
          </tspan>
        )}
      </text>
      <Tab
        x={416}
        y={146}
        text={BRIGHT_LABEL[prediction]}
        fill="#3a2a05"
        color={brassLight}
        size={11.5}
        padding={5}
      />
      {/* The bright-area scale, from dark to full. */}
      <text x="370" y="168" textAnchor="middle" fontSize="10.5" fill="#aab4e8">
        bright area seen from Earth →
      </text>
      {(Object.keys(BRIGHT_LABEL) as Brightness[]).map((key, i) => {
        const x = 306 + i * 32;
        const chosen = key === prediction;
        return (
          <g
            key={key}
            className={solved ? undefined : 'ls-game-touch'}
            onClick={() => !solved && onSet('prediction', key)}
          >
            <circle cx={x} cy="188" r="16" fill="transparent" />
            <PhaseDisc
              cx={x}
              cy={188}
              r={12.5}
              fraction={BRIGHT_FRACTION[key]}
              side={1}
              clipId={`${id}-scale-${key}`}
              litFill="#f3e3bc"
              ring={chosen ? brassLight : '#4a548c'}
            />
            <text
              x={x}
              y="210"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight={chosen ? '800' : '600'}
              fill={chosen ? brassLight : '#8f99c9'}
            >
              {BRIGHT_LABEL[key]}
            </text>
          </g>
        );
      })}
      {data.clearPass ? (
        <g>
          <line
            x1="300"
            y1="230"
            x2="440"
            y2="230"
            stroke="#39406e"
            strokeWidth="1.4"
            strokeDasharray="3 4"
          />
          <circle cx="440" cy="234" r="6" fill="#ffd166" />
          <circle cx="392" cy="234" r="7" fill="#2f6fb4" stroke={brass} />
          <circle cx="344" cy="222" r="6" fill="#f7ead0" stroke={brass} />
          <text
            x="404"
            y="222"
            textAnchor="middle"
            fontSize="10"
            fill="#c6cdf5"
          >
            clear pass, no eclipse
          </text>
        </g>
      ) : levelId.endsWith('-l3') ? (
        <g>
          {phaseDiscAt(1, 318, 229, 10, `${id}-before`, '#f3e3bc')}
          <text
            x="394"
            y="233"
            textAnchor="middle"
            fontSize="10.5"
            fill="#c6cdf5"
          >
            before: growing crescent
          </text>
        </g>
      ) : (
        <text
          x="370"
          y="232"
          textAnchor="middle"
          fontSize="10.5"
          fill="#c6cdf5"
        >
          {levelId.endsWith('-r1')
            ? 'almost full, and still growing'
            : 'the sunward half is always lit'}
        </text>
      )}
    </>
  );
}

function SequencePanel({
  id,
  data,
  setup,
  tested,
  solved,
  activePin,
  onPin,
}: {
  id: string;
  data: Extract<MoonData, { mode: 'sequence' }>;
  setup: SceneProps['setup'];
  tested: boolean;
  solved: boolean;
  activePin: 'earlier' | 'later';
  onPin: (pin: 'earlier' | 'later') => void;
}) {
  const pins = [
    ['earlier', Number(setup.earlier), teal, 'Earlier', data.clues[0], 328],
    ['later', Number(setup.later), amber, 'Later', data.clues[1], 412],
  ] as const;
  return (
    <>
      {pins.map(([key, , colour, label, clue, x]) => (
        <g key={key}>
          <rect
            x={x - 38}
            y="52"
            width="76"
            height="92"
            rx="9"
            fill="#0d1230"
            stroke={colour}
            strokeWidth="1.8"
          />
          <text
            x={x}
            y="68"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill={colour}
          >
            {label}
          </text>
          {phaseDiscAt(
            clue,
            x,
            98,
            24,
            `${id}-clue-${key}`,
            `url(#${id}-moonlit)`,
          )}
          <text textAnchor="middle" fontSize="9.5" fill={cream}>
            <tspan x={x} y="131">
              {BRIGHT_LABEL[phaseAt(clue).bright]}{' '}
            </tspan>
            <tspan x={x} y="140.5">
              {phaseAt(clue).bright === 'dark' ||
              phaseAt(clue).bright === 'full'
                ? ''
                : phaseAt(clue).waxing
                  ? '↑ growing'
                  : '↓ shrinking'}
            </tspan>
          </text>
        </g>
      ))}
      <path
        d="M366 98h8m-4 -5l6 5-6 5"
        stroke={brassLight}
        strokeWidth="2.4"
        fill="none"
      />
      <Tab
        x={370}
        y={158}
        text={data.caption}
        fill="#3a2a05"
        color={brassLight}
        size={11}
        padding={5}
      />
      {pins.map(([key, pin, colour, label, , x]) => (
        <g
          key={key}
          className={solved ? undefined : 'ls-game-touch'}
          onClick={() => onPin(key)}
        >
          <rect
            x={x - 40}
            y="172"
            width="80"
            height="30"
            rx="15"
            fill={activePin === key && !solved ? '#232d63' : '#0d1230'}
            stroke={colour}
            strokeWidth={activePin === key && !solved ? 2.6 : 1.4}
          />
          <text
            x={x}
            y="191"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={cream}
          >
            {label} · {pin}
          </text>
        </g>
      ))}
      {tested ? (
        pins.map(([key, pin, , , , x]) => (
          <g key={key} className="md-pop">
            {phaseDiscAt(pin, x - 26, 222, 12, `${id}-pin-${key}`, '#f3e3bc')}
            <text
              x={x + 8}
              y="226"
              textAnchor="middle"
              fontSize="10.5"
              fill="#c6cdf5"
            >
              {BRIGHT_LABEL[phaseAt(pin).bright]}
              {phaseAt(pin).bright === 'dark' || phaseAt(pin).bright === 'full'
                ? ''
                : phaseAt(pin).waxing
                  ? ' ↑'
                  : ' ↓'}
            </text>
          </g>
        ))
      ) : (
        <text x="370" y="226" textAnchor="middle" fontSize="11" fill="#aab4e8">
          Tap a stop to move the {activePin} pin
        </text>
      )}
    </>
  );
}

/** One side-view lens: Sun right, Earth centre, tilted orbit, shadow cones. */
function SideLens({
  id,
  x,
  y,
  width,
  height,
  stop,
  pass,
  receiver,
  label,
  tested,
  solved,
  showReceiver,
}: {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  stop: number;
  pass: Pass;
  receiver: string;
  label?: string;
  tested: boolean;
  solved: boolean;
  showReceiver: boolean;
}) {
  const cy = y + height / 2 + (label ? 6 : 0);
  const earthX = x + width * 0.46;
  const sunX = x + width - 16;
  const orbitRx = width * 0.34;
  const orbitRy = height * 0.3;
  const offset = (PASS_OFFSET[pass] / 30) * height * 0.26;
  const angle = (Math.PI / 4) * stop;
  const moonX = earthX + orbitRx * Math.cos(angle);
  const earthR = height > 96 ? 16 : 12;
  const moonR = height > 96 ? 11 : 9;
  // At the top and bottom of its path the Moon stays inside the lens window.
  const moonY = Math.min(
    y + height - moonR - 3,
    Math.max(y + moonR + 3, cy - orbitRy * Math.sin(angle) + offset),
  );
  const hit = shadowReceiver(stop, pass);
  const cone = (
    fromX: number,
    fromY: number,
    length: number,
    half: number,
    active: boolean,
    key: string,
    // The lens window ends here, so the shadow does too.
    end = Math.max(fromX - length, x + 3),
  ) => (
    <polygon
      key={key}
      points={`${fromX},${fromY - half} ${end},${fromY - half * 0.32} ${end},${fromY + half * 0.32} ${fromX},${fromY + half}`}
      fill={active ? '#160b2e' : '#2a1a4a'}
      opacity={active ? 0.88 : 0.55}
      stroke={active ? brassLight : '#7782b8'}
      strokeWidth={active ? 1.8 : 1}
      strokeDasharray="4 3"
      className="md-flow"
    />
  );
  const ringAt = (rx: number, ry: number, r: number, colour: string) => (
    <circle
      cx={rx}
      cy={ry}
      r={r}
      fill="none"
      stroke={colour}
      strokeWidth="2.4"
      strokeDasharray="5 4"
      className="md-pulse"
    />
  );
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="10"
        fill="#0a0f2c"
        stroke="#39406e"
        strokeWidth="1.4"
      />
      {label && (
        <Tab
          x={x + 44}
          y={y + 13}
          text={label}
          fill="#3a2a05"
          color={brassLight}
          size={10.5}
          padding={4}
        />
      )}
      {/* Pass guide lines. */}
      {(['above', 'centre', 'below'] as Pass[]).map((line) => {
        const ly = cy + (PASS_OFFSET[line] / 30) * height * 0.26;
        return (
          <g key={line}>
            <line
              x1={x + 6}
              y1={ly}
              x2={x + width - 6}
              y2={ly}
              stroke={line === pass ? brass : '#2c376e'}
              strokeWidth={line === pass ? 1.4 : 1}
              strokeDasharray="2 5"
              opacity={line === pass ? 0.9 : 0.6}
            />
          </g>
        );
      })}
      {/* Sunlight and the tilted orbit ellipse for this occasion. */}
      {[-0.55, 0, 0.55].map((t) => (
        <line
          key={t}
          x1={sunX - 12}
          y1={cy + t * earthR * 1.6}
          x2={x + 8}
          y2={cy + t * earthR * 1.6}
          stroke="#ffd166"
          strokeWidth="1.6"
          strokeDasharray="6 5"
          opacity="0.4"
          className="md-flow"
        />
      ))}
      <ellipse
        cx={earthX}
        cy={cy + offset}
        rx={orbitRx}
        ry={orbitRy}
        fill="none"
        stroke="#7782b8"
        strokeWidth="1.2"
        strokeDasharray="3 4"
        opacity="0.75"
        className="md-move"
      />
      {/* Shadow cones, always pointing away from the Sun. */}
      {cone(
        earthX - earthR * 0.7,
        cy,
        orbitRx + 22,
        earthR * 0.72,
        hit === 'moon',
        'earth-shadow',
      )}
      {cone(
        moonX - moonR * 0.7,
        moonY,
        orbitRx + 16,
        moonR * 0.8,
        hit === 'earth',
        'moon-shadow',
      )}
      <EarthBall x={earthX} y={cy} r={earthR} />
      {tested && hit === 'earth' && (
        <circle
          cx={earthX + earthR * 0.45}
          cy={cy}
          r={earthR * 0.42}
          fill="#0a1430"
          opacity="0.85"
          className="md-pop"
        />
      )}
      <g
        className="md-move"
        style={{ transform: `translate(${moonX}px, ${moonY}px)` }}
      >
        <MoonBall
          x={0}
          y={0}
          r={moonR}
          hatchId={`${id}-hatch`}
          glow={solved && hit !== 'neither'}
        />
        {tested && hit === 'moon' && (
          <circle r={moonR} fill="#b84a2e" opacity="0.55" className="md-pop" />
        )}
      </g>
      <circle
        cx={sunX}
        cy={cy}
        r="13"
        fill={`url(#${id}-sun)`}
        stroke={brass}
      />
      <text
        x={sunX}
        y={cy + 26}
        textAnchor="middle"
        fontSize="9"
        fontWeight="800"
        fill={brassLight}
      >
        SUN
      </text>
      <Tab
        // At stops 0 and 1 the Moon needs the corner beside the Sun.
        x={stop > 1 ? x + width - 34 : label ? x + 82 : x + 30}
        y={label && stop < 2 ? y + height - 12 : y + 13}
        text={pass}
        fill="#232d63"
        color={cream}
        size={10}
        padding={4}
      />
      {showReceiver &&
        (receiver === 'earth'
          ? ringAt(earthX, cy, earthR + 6, brassLight)
          : receiver === 'moon'
            ? ringAt(moonX, moonY, moonR + 6, brassLight)
            : ringAt(x + width * 0.16, y + height - 16, 10, '#aab4e8'))}
      {showReceiver && receiver === 'neither' && (
        <text
          x={x + width * 0.16}
          y={y + height - 12}
          textAnchor="middle"
          fontSize="10"
          fill="#aab4e8"
          stroke="#0a0f2c"
          strokeWidth="3"
          paintOrder="stroke"
        >
          ∅
        </text>
      )}
    </g>
  );
}

function AlignPanel({
  id,
  data,
  setup,
  tested,
  solved,
}: {
  id: string;
  data: Extract<MoonData, { mode: 'align' }>;
  setup: SceneProps['setup'];
  tested: boolean;
  solved: boolean;
}) {
  const stop = Number(setup.stop);
  const receiver = String(setup.receiver);
  if (data.paired) {
    const first = String(setup.firstPass) as Pass;
    const second = String(setup.secondPass) as Pass;
    return (
      <>
        <SideLens
          id={id}
          x={284}
          y={48}
          width={172}
          height={82}
          stop={stop}
          pass={first}
          receiver={receiver}
          label="Ordinary"
          tested={tested}
          solved={solved}
          showReceiver={false}
        />
        <SideLens
          id={id}
          x={284}
          y={133}
          width={172}
          height={82}
          stop={stop}
          pass={second}
          receiver={receiver}
          label="Eclipse"
          tested={tested}
          solved={solved}
          showReceiver
        />
        <text
          x="370"
          y="231"
          textAnchor="middle"
          fontSize="10.5"
          fill="#c6cdf5"
        >
          second shadow lands on: {receiverName(receiver)}
        </text>
      </>
    );
  }
  const pass = String(setup.pass) as Pass;
  const hit = shadowReceiver(stop, pass);
  const caption =
    hit === 'earth'
      ? 'Moon’s shadow reaches Earth'
      : hit === 'moon'
        ? 'Earth’s shadow reaches the Moon'
        : pass === 'centre'
          ? 'centred, yet the shadows miss'
          : `passes clear ${pass} the shadow`;
  return (
    <>
      <Tab
        x={370}
        y={58}
        text={
          data.eclipse === 'solar'
            ? 'Order: solar eclipse'
            : 'Order: lunar eclipse'
        }
        fill="#3a2a05"
        color={brassLight}
        size={11}
        padding={5}
      />
      <SideLens
        id={id}
        x={284}
        y={72}
        width={172}
        height={118}
        stop={stop}
        pass={pass}
        receiver={receiver}
        tested={tested}
        solved={solved}
        showReceiver
      />
      <text x="370" y="208" textAnchor="middle" fontSize="11" fill={cream}>
        {caption}
      </text>
      <text x="370" y="228" textAnchor="middle" fontSize="10.5" fill="#aab4e8">
        receiving screen: {receiverName(receiver)}
      </text>
    </>
  );
}

const SUPPORT_CAPTIONS: Readonly<Record<string, string>> = {
  l1: 'lit half and Earth-facing half, outlined',
  l2: 'the strip unwrapped: 7 · 0 · 1 · 2',
  l3: 'a quarter of the ring is two intervals',
  l4: 'both quarters, each with its next view',
  l5: 'clear pass above, central pass below',
  l6: 'the sunlit strip that faces Earth',
  l7: 'three frames, Full in the middle',
  l8: 'same phase, two different passes',
  r1: 'compare stops two, three and four',
  r2: 'the crossing unwrapped through zero',
  r3: 'the cone behind Earth, outlined',
  bonus: 'two Moon-shadow paths, one reaches Earth',
};

function SupportStrip({
  id,
  data,
  levelId,
}: {
  id: string;
  data: MoonData;
  levelId: string;
}) {
  const short = levelId.split('-').at(-1) ?? '';
  const stops = data.supportStops;
  const spacing = 48;
  const startX = 126;
  const words = (SUPPORT_CAPTIONS[short] ?? '').split(' ');
  const half = Math.ceil(words.length / 2);
  const captionLines = [
    words.slice(0, half).join(' '),
    words.slice(half).join(' '),
  ];
  return (
    <g className="md-pop">
      <rect
        x="14"
        y="212"
        width="452"
        height="44"
        rx="12"
        fill="#0d1230"
        stroke={teal}
        strokeWidth="1.6"
      />
      <Tab
        x={56}
        y={234}
        text="Look again"
        fill="#0b3d38"
        color={teal}
        size={10.5}
        padding={4}
      />
      {stops.map((stop, i) => {
        const x = startX + i * spacing;
        return (
          <g key={`${stop}-${i}`}>
            {i > 0 && (
              <path
                d={`M${x - spacing + 16} 234h${spacing - 32}m-5 -4l6 4-6 4`}
                stroke={teal}
                strokeWidth="2"
                fill="none"
              />
            )}
            {phaseDiscAt(stop, x, 234, 13.5, `${id}-support-${i}`, '#f3e3bc')}
            <text
              x={x}
              y="254"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#aab4e8"
            >
              {stop}
            </text>
          </g>
        );
      })}
      {captionLines.map((line, i) => (
        <text
          key={line}
          x="454"
          y={230 + i * 15}
          textAnchor="end"
          fontSize="11"
          fill="#c6cdf5"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

export function Scene({
  level,
  setup,
  outcome,
  supported,
  runs,
  onSet,
}: SceneProps) {
  const id = useSvgId('moon');
  const data = moonData(level);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const [activePin, setActivePin] = usePinState(level.id);
  const title =
    data.mode === 'sight'
      ? 'AUDIENCE VIEW'
      : data.mode === 'sequence'
        ? 'OBSERVATION STRIP'
        : data.paired
          ? 'TWO SIDE LENSES'
          : 'SIDE LENS';
  return (
    <>
      <Tent id={id} />
      <g
        className="md-move"
        style={{
          transform: supported
            ? 'translate(14px, -16px) scale(0.86)'
            : 'translate(0px, 0px) scale(1)',
          transformOrigin: '142px 134px',
        }}
      >
        <Dial
          id={id}
          data={data}
          levelId={level.id}
          setup={setup}
          solved={solved}
          tested={tested}
          activePin={activePin}
          onSet={onSet}
          onPin={setActivePin}
        />
      </g>
      <g
        key={runs ?? 0}
        className={outcome === 'try-again' ? 'ls-game-wobble' : undefined}
        style={{
          transform: supported ? 'translateY(-18px) scale(0.9)' : undefined,
          transformOrigin: '370px 130px',
        }}
      >
        <Panel title={title} height={220}>
          {data.mode === 'sight' && (
            <SightPanel
              id={id}
              data={data}
              levelId={level.id}
              setup={setup}
              tested={tested}
              solved={solved}
              onSet={onSet}
            />
          )}
          {data.mode === 'sequence' && (
            <SequencePanel
              id={id}
              data={data}
              setup={setup}
              tested={tested}
              solved={solved}
              activePin={activePin}
              onPin={setActivePin}
            />
          )}
          {data.mode === 'align' && (
            <AlignPanel
              id={id}
              data={data}
              setup={setup}
              tested={tested}
              solved={solved}
            />
          )}
        </Panel>
      </g>
      {supported && !solved && (
        <SupportStrip id={id} data={data} levelId={level.id} />
      )}
      {solved && (
        <g>
          {Array.from({ length: 16 }, (_, i) => {
            const x = 40 + ((i * 53) % 400);
            const colours = [brassLight, teal, '#f7ead0', amber];
            return (
              <g key={i} transform={`translate(${x} ${-8 - (i % 4) * 10})`}>
                <path
                  d="M0 -6l1.8 3.8 4.2.5-3 2.9.8 4.1L0 3.4l-3.8 1.9.8-4.1-3-2.9 4.2-.5z"
                  fill={colours[i % colours.length]}
                  className="md-fall"
                  style={{ animationDelay: `${(i % 6) * 0.16}s` }}
                />
              </g>
            );
          })}
          <g className="md-burst">
            <Tab
              x={240}
              y={supported ? 204 : 248}
              text={`★ ${data.token} mounted`}
              fill="#14532d"
              color="#d9f99d"
              size={12}
              padding={6}
            />
          </g>
        </g>
      )}
    </>
  );
}

/** Which pin a tap on the ring moves; reset whenever the scene changes. */
function usePinState(levelId: string) {
  const [pin, setPin] = useState<'earlier' | 'later'>('earlier');
  useEffect(() => setPin('earlier'), [levelId]);
  return [pin, setPin] as const;
}

/* ---------- 3D: the planetarium tabletop ---------- */

const TABLE_Y = 0.82;
const EARTH_Y = 1.14;
const ORBIT_R = 0.94;

const orbitAt = (
  stop: number,
  y: number,
): readonly [number, number, number] => {
  const angle = (Math.PI / 4) * stop;
  return [ORBIT_R * Math.cos(angle), y, -ORBIT_R * Math.sin(angle)];
};

function earth3(at: readonly [number, number, number], r: number): Solid[] {
  const blobs: Solid[] = [
    ball3(
      [at[0] - r * 0.45, at[1] + r * 0.35, at[2] + r * 0.72],
      r * 0.85,
      '#4caf7d',
      {
        size: [r * 0.85, r * 0.6, r * 0.4],
        rough: 0.8,
      },
    ),
    ball3(
      [at[0] + r * 0.4, at[1] - r * 0.3, at[2] + r * 0.78],
      r * 0.7,
      '#3d9a68',
      {
        size: [r * 0.7, r * 0.55, r * 0.38],
        rough: 0.8,
      },
    ),
    ball3(
      [at[0] + r * 0.15, at[1] + r * 0.62, at[2] + r * 0.55],
      r * 0.55,
      '#57b87f',
      {
        size: [r * 0.55, r * 0.42, r * 0.34],
        rough: 0.8,
      },
    ),
    ball3([at[0], at[1] + r * 0.92, at[2]], r * 0.62, '#eaf4ff', {
      size: [r * 0.85, r * 0.3, r * 0.85],
      rough: 0.5,
    }),
  ];
  return [
    ball3(at, r * 2, '#2f6fb4', { rough: 0.42 }),
    ...blobs,
    stick(
      [at[0], TABLE_Y, at[2]],
      [at[0], at[1] - r * 0.7, at[2]],
      0.035,
      brass,
      {
        metal: true,
      },
    ),
    disc3([at[0], TABLE_Y + 0.02, at[2]], 0.24, 0.04, brassDark, {
      metal: true,
    }),
  ];
}

function moon3(
  at: readonly [number, number, number],
  r: number,
  extra: Partial<Solid> = {},
): Solid[] {
  return [
    ball3(at, r * 2, '#e9dcbc', { rough: 0.85, ...extra }),
    ...CRATERS.slice(0, 4).map(([dx, dy, dr]) =>
      ball3(
        [at[0] + dx * r, at[1] + dy * r, at[2] + r * 0.88],
        dr * r * 1.7,
        '#c9b48a',
        { size: [dr * r * 1.7, dr * r * 1.7, r * 0.22], rough: 0.95, ...extra },
      ),
    ),
  ];
}

/** A shadow cone pointing away from the Sun (−x), apex at the caster. */
function shadowCone3(
  caster: readonly [number, number, number],
  length: number,
  width: number,
  active: boolean,
): Solid {
  return {
    shape: 'cone',
    at: [caster[0] - length / 2, caster[1], caster[2]],
    size: [width, length, width],
    color: active ? '#1a1030' : '#141a3d',
    clear: active ? 0.35 : 0.62,
    turn: [0, 0, -90],
  };
}

/**
 * The audience screen: the phase disc built from vertical strips so the
 * terminator keeps its true elliptical shape.
 */
function screen3(
  centre: readonly [number, number, number],
  stop: number,
  yaw: number,
): Solid[] {
  const r = 0.3;
  const fraction = phaseAt(stop).fraction;
  const side = stop >= 5 ? -1 : 1;
  const cosTerm = 1 - 2 * fraction;
  const parts: Solid[] = [
    box3([0, 0, -0.035], [0.86, 0.92, 0.05], '#2a1d18', { rough: 0.6 }),
    box3([0, 0, -0.005], [0.76, 0.82, 0.02], '#0d1230', { rough: 0.4 }),
    disc3([0, 0.04, 0.012], r * 2, 0.016, moonDark, { turn: [0, 90, 0] }),
  ];
  const strips = 13;
  for (let i = 0; i < strips; i += 1) {
    const x = -r + ((i + 0.5) / strips) * 2 * r;
    const chord = Math.sqrt(Math.max(0, r * r - x * x));
    // Lit where the strip lies sunward of the terminator ellipse. A
    // crescent strip can be lit in two caps, so keep each run separate.
    const runs: [number, number][] = [];
    for (let s = 0; s <= 24; s += 1) {
      const yy = -chord + (s / 24) * 2 * chord;
      const termX =
        side * r * cosTerm * Math.sqrt(Math.max(0, 1 - (yy / r) ** 2));
      if (side * x < side * termX) continue;
      const last = runs.at(-1);
      if (last && yy - last[1] <= (2 * chord) / 24 + 0.001) last[1] = yy;
      else runs.push([yy, yy]);
    }
    for (const [bottom, top] of runs)
      if (top > bottom)
        parts.push(
          box3(
            [x, 0.04 + (top + bottom) / 2, 0.024],
            [(2 * r) / strips + 0.004, top - bottom, 0.012],
            '#f3e3bc',
            { glow: 0.55, rough: 0.5 },
          ),
        );
  }
  parts.push(
    box3([0, -0.52, -0.04], [0.08, 0.24, 0.08], brassDark, { metal: true }),
    disc3([0, -0.65, -0.04], 0.34, 0.04, brassDark, { metal: true }),
  );
  // Turn the whole screen towards the dial and set it down.
  const rad = (yaw * Math.PI) / 180;
  return parts.map((solid) => {
    const [x, y, z] = solid.at;
    const [ty = 0, tx = 0, tz = 0] = solid.turn ?? [];
    return {
      ...solid,
      at: [
        centre[0] + x * Math.cos(rad) + z * Math.sin(rad),
        centre[1] + y,
        centre[2] - x * Math.sin(rad) + z * Math.cos(rad),
      ] as const,
      turn: [ty + yaw, tx, tz] as const,
    };
  });
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = moonData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [];

  // Starry tent backdrop: an arc of indigo panels with glowing stars.
  for (let i = 0; i < 13; i += 1) {
    const a = ((i - 6) / 6) * 1.15;
    solids.push(
      box3(
        [Math.sin(a) * 3.35, 1.35, -Math.cos(a) * 3.35 + 0.4],
        [0.78, 2.9, 0.06],
        i % 2 ? '#131a42' : '#0f1538',
        { turn: [(-a * 180) / Math.PI, 0], rough: 0.95 },
      ),
    );
  }
  for (let i = 0; i < 42; i += 1) {
    const a = (((i * 37) % 100) / 100 - 0.5) * 2.1;
    solids.push(
      ball3(
        [
          Math.sin(a) * 3.22,
          0.45 + ((i * 53) % 100) / 42,
          -Math.cos(a) * 3.22 + 0.4,
        ],
        0.022 + (i % 3) * 0.008,
        '#e8eeff',
        { glow: 0.9 },
      ),
    );
  }
  // Floor and the round wooden table the dial stands on.
  solids.push(
    disc3([0, -0.04, 0.2], 7.4, 0.08, '#171233', { rough: 0.95 }),
    disc3([0, TABLE_Y - 0.05, 0], 3.1, 0.1, '#4a2f1d', { rough: 0.62 }),
    disc3([0, TABLE_Y - 0.115, 0], 3.22, 0.035, brassDark, { metal: true }),
    {
      shape: 'cylinder',
      at: [0, 0.36, 0],
      size: [0.34, 0.68, 0.34],
      color: '#33200f',
      taper: 1.5,
      rough: 0.7,
    },
    disc3([0, 0.035, 0], 1.15, 0.07, '#2a1a0c', { rough: 0.7 }),
  );
  // The brass dial plate, orbit ring, stop sockets and token sockets.
  solids.push(
    disc3([0, TABLE_Y + 0.03, 0], 2.56, 0.06, '#161d42', { rough: 0.38 }),
    {
      shape: 'torus',
      at: [0, TABLE_Y + 0.065, 0],
      size: [2.62, 0.07, 2.62],
      color: brass,
      metal: true,
      rough: 0.28,
    },
    {
      shape: 'torus',
      at: [0, TABLE_Y + 0.07, 0],
      size: [ORBIT_R * 2 + 0.03, 0.028, ORBIT_R * 2 + 0.03],
      color: cream,
      glow: 0.35,
    },
  );
  const coreIndex = level.id.match(/-l([1-8])$/)?.[1];
  const tokensFilled = coreIndex
    ? Number(coreIndex) - (solved ? 0 : 1)
    : solved
      ? 8
      : 7;
  PHASES.forEach((phase) => {
    const [x, , z] = orbitAt(phase.stop, TABLE_Y);
    solids.push(
      disc3([x, TABLE_Y + 0.075, z], 0.17, 0.035, '#1a2150', {
        rough: 0.4,
      }),
      {
        shape: 'torus',
        at: [x, TABLE_Y + 0.09, z],
        size: [0.19, 0.03, 0.19],
        color: brass,
        metal: true,
      },
    );
    const [tx, , tz] = orbitAt(phase.stop + 0.5, TABLE_Y);
    const scale = 1.42 / ORBIT_R;
    solids.push(
      disc3(
        [tx * scale, TABLE_Y + 0.07, tz * scale],
        0.13,
        0.04,
        phase.stop < tokensFilled ? brass : '#0d1230',
        {
          metal: phase.stop < tokensFilled,
          glow: phase.stop < tokensFilled ? 0.5 : 0,
        },
      ),
    );
  });
  // Sun lamp on its stand, with rays reaching across the dial.
  const sunAt: readonly [number, number, number] = [2.15, EARTH_Y + 0.12, 0];
  solids.push(
    ball3(sunAt, 0.46, '#ffd166', { glow: 1.2, rough: 0.3 }),
    ball3(sunAt, 0.62, '#ffd166', { glow: 0.5, clear: 0.82 }),
    stick([2.15, 0.05, 0], [2.15, EARTH_Y - 0.18, 0], 0.045, '#3b3742', {
      metal: true,
    }),
    disc3([2.15, 0.04, 0], 0.5, 0.08, '#2d2a32', { metal: true }),
  );
  for (const dy of [-0.24, 0, 0.24])
    solids.push(
      stick(
        [sunAt[0] - 0.3, sunAt[1] + dy, dy * 0.7],
        [-1.25, EARTH_Y + dy, dy * 0.7],
        0.016,
        '#ffd166',
        { glow: 0.85, clear: 0.35 },
      ),
    );
  solids.push(...earth3([0, EARTH_Y, 0], 0.3));

  const passHeight = (pass: Pass) =>
    EARTH_Y + (pass === 'above' ? 0.3 : pass === 'below' ? -0.3 : 0);

  if (data.mode === 'sequence') {
    const pins = [
      [Number(setup.earlier), teal],
      [Number(setup.later), amber],
    ] as const;
    for (const [pin, colour] of pins) {
      const at = orbitAt(pin, EARTH_Y);
      solids.push(
        bar([0, 0], [at[0], at[2]], TABLE_Y + 0.12, colour, {
          width: 0.045,
          height: 0.03,
          glow: 0.4,
        }),
        ...moon3(at, 0.155),
        {
          shape: 'cone',
          at: [at[0], EARTH_Y + 0.3, at[2]],
          size: [0.14, 0.22, 0.14],
          color: colour,
          glow: 0.5,
          turn: [0, 180, 0],
        },
      );
    }
    solids.push(...screen3([-2.05, 1.25, -0.75], data.clues[1], 32));
  } else {
    const stop = Number(setup.stop);
    const at = orbitAt(stop, EARTH_Y);
    solids.push(
      bar([0, 0], [at[0], at[2]], TABLE_Y + 0.12, brass, {
        width: 0.055,
        height: 0.035,
        metal: true,
      }),
      ball3([-at[0] * 0.3, TABLE_Y + 0.14, -at[2] * 0.3], 0.11, brassDark, {
        metal: true,
      }),
    );
    if (data.mode === 'sight') {
      solids.push(...moon3(at, 0.17));
      solids.push(
        stick([0, EARTH_Y, 0], at, 0.012, cream, { glow: 0.5, clear: 0.4 }),
      );
      const shown = wasTested(outcome)
        ? stop
        : { dark: 0, narrow: 1, half: 2, broad: 3, full: 4 }[
            String(setup.prediction) as Brightness
          ];
      solids.push(...screen3([-2.05, 1.25, -0.75], shown, 32));
    } else if (data.paired) {
      const first = String(setup.firstPass) as Pass;
      const second = String(setup.secondPass) as Pass;
      const ghostAt = orbitAt(stop, passHeight(first));
      const moonAt = orbitAt(stop, passHeight(second));
      solids.push(
        ...moon3(ghostAt, 0.17, { clear: 0.55 }),
        ...moon3(moonAt, 0.17),
        stick([at[0], TABLE_Y + 0.08, at[2]], ghostAt, 0.02, brassDark, {
          metal: true,
        }),
        stick([at[0], TABLE_Y + 0.08, at[2]], moonAt, 0.025, brass, {
          metal: true,
        }),
        shadowCone3(
          [0, EARTH_Y, 0],
          1.5,
          0.52,
          shadowReceiver(stop, second) === 'moon',
        ),
        shadowCone3(
          moonAt,
          1.35,
          0.3,
          shadowReceiver(stop, second) === 'earth',
        ),
      );
      const receiver = String(setup.receiver);
      if (receiver === 'earth' || receiver === 'moon') {
        const target = receiver === 'earth' ? [0, EARTH_Y, 0] : moonAt;
        solids.push({
          shape: 'torus',
          at: target as readonly [number, number, number],
          size: [
            receiver === 'earth' ? 0.78 : 0.52,
            0.035,
            receiver === 'earth' ? 0.78 : 0.52,
          ],
          color: brassLight,
          glow: 0.7,
          turn: [0, 0, 90],
        });
      }
    } else {
      const pass = String(setup.pass) as Pass;
      const moonAt = orbitAt(stop, passHeight(pass));
      const hit = shadowReceiver(stop, pass);
      solids.push(
        ...moon3(moonAt, 0.17),
        stick([at[0], TABLE_Y + 0.08, at[2]], moonAt, 0.025, brass, {
          metal: true,
        }),
        shadowCone3([0, EARTH_Y, 0], 1.5, 0.52, hit === 'moon'),
        shadowCone3(moonAt, 1.35, 0.3, hit === 'earth'),
      );
      const receiver = String(setup.receiver);
      if (receiver === 'earth' || receiver === 'moon') {
        const target = receiver === 'earth' ? [0, EARTH_Y, 0] : moonAt;
        solids.push({
          shape: 'torus',
          at: target as readonly [number, number, number],
          size: [
            receiver === 'earth' ? 0.78 : 0.52,
            0.035,
            receiver === 'earth' ? 0.78 : 0.52,
          ],
          color: brassLight,
          glow: 0.7,
          turn: [0, 0, 90],
        });
      }
    }
  }

  // The little projector in the foreground, beaming at the screen.
  solids.push(
    box3([1.72, 0.42, 1.28], [0.34, 0.26, 0.42], '#2d2a32', { metal: true }),
    disc3([1.6, 0.46, 1.12], 0.17, 0.14, brass, {
      metal: true,
      turn: [38, 72, 0],
    }),
    ball3([1.56, 0.47, 1.08], 0.1, '#fff3c4', { glow: 1 }),
    stick([1.72, 0.3, 1.28], [1.5, 0.02, 1.5], 0.03, '#3b3742', {
      metal: true,
    }),
    stick([1.72, 0.3, 1.28], [1.95, 0.02, 1.48], 0.03, '#3b3742', {
      metal: true,
    }),
    stick([1.72, 0.3, 1.28], [1.72, 0.02, 1.05], 0.03, '#3b3742', {
      metal: true,
    }),
  );

  return {
    solids,
    focus: [0, 0.95, 0],
    distance: 5.4,
    sky: '#070b24',
    horizon: '#1c2450',
    lighting: 'night',
    shadowSpan: 3,
    sun: [4.5, 2.4, 0.6],
    lamps: [
      { at: sunAt, color: '#ffd9a0', power: 3.2, reach: 9 },
      { at: [-2.4, 2.6, 2.2], color: '#8fa3d9', power: 0.8, reach: 8 },
      { at: [0, 0.35, 2.1], color: '#f2cd7e', power: 0.55, reach: 5 },
    ],
  };
}
