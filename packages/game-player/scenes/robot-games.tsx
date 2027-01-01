import { deepen } from '../contrast';
import type { ReactNode } from 'react';
import {
  TEAMS,
  captions,
  faultFor,
  helperDay,
  isTeam,
  robotData,
  type CameraData,
  type Day,
  type GearsData,
  type HandoverData,
  type RobotData,
  type TeamId,
} from '@studytomy/game-engine/robot-games';
import type { Setup } from '@studytomy/game-engine/types';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, bar, box3, disc3, ring3, useSvgId } from './grade7-kit';
import { pennant, place, rope, stick, triangle, type V3 } from './grade7-props';

/*
 * The Robot Games: a miniature robot sports arena with a broadcast replay
 * desk. Yesterday's evidence is a solid-bordered photograph on warm cream;
 * tomorrow's is a dashed blueprint. The caption chips underneath enact
 * exactly what they say, and the replay pauses at the failing word.
 */

const ink = '#1b2a3d';
const cream = '#fff6e3';
const gold = '#f4b740';
const coral = '#ff7a59';
const teal = '#1f9e8f';
const miss = '#e0522d';
const good = '#2f9e63';
const blueprint = '#2a6db0';
const desk = '#101a30';

const TEAM_COLOURS: Readonly<
  Record<TeamId, { body: string; dark: string; accent: string }>
> = {
  zip: { body: '#ff7a59', dark: '#d14e33', accent: '#ffd166' },
  moss: { body: '#6fae5f', dark: '#47793c', accent: '#f2e3a1' },
  twins: { body: '#9b8cf2', dark: '#6f5fd0', accent: '#ffb3c8' },
};

function Styles() {
  return (
    <style>{`@media (prefers-reduced-motion: reduce) {.rg-confetti {display: none}}
      
      .rg-move { transition: transform 650ms cubic-bezier(0.2, 0.8, 0.3, 1); }
      .rg-bob { animation: rg-bob 2.6s ease-in-out infinite; }
      .rg-jump { animation: rg-jump 0.9s ease-in-out infinite; }
      .rg-spin { transform-box: fill-box; transform-origin: center;
        animation: rg-spin 7s linear infinite; }
      .rg-wheel { transform-box: fill-box; transform-origin: center;
        animation: rg-spin 1.6s linear infinite; }
      .rg-dash { animation: rg-dash 1.1s linear infinite; }
      .rg-shake { animation: rg-shake 0.55s ease-in-out; }
      .rg-pulse { animation: rg-pulse 1.4s ease-in-out infinite; }
      .rg-sweep { animation: rg-sweep 5s ease-in-out infinite alternate; }
      .rg-confetti { animation: rg-fall 1.8s ease-in 3 both; }
      .rg-twinkle { animation: rg-twinkle 1.6s ease-in-out infinite; }
      @keyframes rg-bob { 0%,100% { transform: translateY(0); }
        50% { transform: translateY(-2.5px); } }
      @keyframes rg-jump { 0%,100% { transform: translateY(0); }
        35% { transform: translateY(-7px); } 60% { transform: translateY(0); } }
      @keyframes rg-spin { to { transform: rotate(360deg); } }
      @keyframes rg-dash { to { stroke-dashoffset: -18; } }
      @keyframes rg-shake { 0%,100% { transform: translateX(0); }
        25% { transform: translateX(-3px); } 55% { transform: translateX(3px); }
        80% { transform: translateX(-1.5px); } }
      @keyframes rg-pulse { 0%,100% { opacity: 0.35; } 50% { opacity: 1; } }
      @keyframes rg-sweep { from { opacity: 0.1; } to { opacity: 0.24; } }
      @keyframes rg-fall { 0% { transform: translateY(-6px) rotate(0deg);
          opacity: 0; } 18% { opacity: 1; }
        100% { transform: translateY(46px) rotate(300deg); opacity: 0; } }
      @keyframes rg-twinkle { 0%,100% { opacity: 0.25; } 50% { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) {
        .rg-move, .rg-bob, .rg-jump, .rg-spin, .rg-wheel, .rg-dash,
        .rg-shake, .rg-pulse, .rg-sweep, .rg-confetti, .rg-twinkle {
          animation: none; transition: none;
        }
      }
    `}</style>
  );
}

/* ---------- text helpers ---------- */

function wrap(text: string, width: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

function Wrapped({
  x,
  y,
  text,
  width,
  size = 12.5,
  fill = ink,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  text: string;
  width: number;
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
    >
      {wrap(text, width).map((line, i) => (
        <tspan key={`${i}-${line}`} x={x} dy={i === 0 ? 0 : size * 1.25}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function DayTab({ x, y, day }: { x: number; y: number; day: Day }) {
  const tomorrow = day === 'tomorrow';
  return (
    <g>
      <rect
        x={x - 86}
        y={y - 11}
        width="172"
        height="22"
        rx="11"
        fill={tomorrow ? '#123c66' : gold}
        stroke={tomorrow ? '#9fd0ff' : '#b97e14'}
        strokeWidth="1.6"
        strokeDasharray={tomorrow ? '5 4' : undefined}
      />
      <text
        x={x}
        y={y + 4.5}
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        letterSpacing="0.4"
        fill={tomorrow ? '#eaf5ff' : ink}
      >
        {tomorrow ? 'TOMORROW · BLUEPRINT' : 'YESTERDAY · PHOTOGRAPH'}
      </text>
    </g>
  );
}

/* ---------- caption chips ---------- */

type ChipState = 'plain' | 'fixed' | 'stop' | 'ok';
interface ChipItem {
  readonly text: string;
  readonly state: ChipState;
  readonly slot?: string;
  readonly onClick?: () => void;
}

const chipWidth = (text: string) => Math.max(46, text.length * 7.5 + 20);

function Chip({ x, y, item }: { x: number; y: number; item: ChipItem }) {
  const w = chipWidth(item.text);
  const fill =
    item.state === 'stop'
      ? '#ffe0d2'
      : item.state === 'ok'
        ? '#d9f2e2'
        : item.state === 'fixed'
          ? '#ffe9b8'
          : cream;
  const stroke =
    item.state === 'stop'
      ? miss
      : item.state === 'ok'
        ? good
        : item.state === 'fixed'
          ? '#c98f1b'
          : '#8fa3bd';
  return (
    <g
      className={item.onClick ? 'ls-game-touch' : undefined}
      onClick={item.onClick}
    >
      {item.slot && (
        <text
          x={x + w / 2}
          y={y - 5}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          letterSpacing="0.8"
          fill="#aebdd4"
        >
          {item.slot.toUpperCase()}
        </text>
      )}
      <g className={item.state === 'stop' ? 'rg-shake' : undefined}>
        <rect
          x={x}
          y={y}
          width={w}
          height="27"
          rx="8"
          fill={fill}
          stroke={stroke}
          strokeWidth={item.state === 'plain' ? 1.4 : 2.4}
        />
        <rect
          x={x + 3}
          y={y + 3}
          width={w - 6}
          height="9"
          rx="4"
          fill="#fff"
          opacity="0.45"
        />
        <text
          x={x + w / 2}
          y={y + 18.5}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill={ink}
        >
          {item.text}
        </text>
        {item.state === 'stop' && (
          <g transform={`translate(${x + w - 1} ${y + 5})`}>
            <circle r="9" fill={miss} stroke="#fff" strokeWidth="1.6" />
            <path
              d="M-3 -4.5 v9 M3 -4.5 v9"
              stroke="#fff"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        )}
        {item.state === 'ok' && (
          <g transform={`translate(${x + w - 1} ${y + 5})`}>
            <circle r="9" fill={good} stroke="#fff" strokeWidth="1.6" />
            <path
              d="M-4.5 0.5 L-1.2 3.8 L5 -3.6"
              fill="none"
              stroke="#fff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </g>
    </g>
  );
}

function ChipsRow({
  x,
  y,
  width,
  items,
}: {
  x: number;
  y: number;
  width: number;
  items: readonly ChipItem[];
}) {
  const total =
    items.reduce((sum, item) => sum + chipWidth(item.text), 0) +
    (items.length - 1) * 7;
  let cx = x + Math.max(0, (width - total) / 2);
  return (
    <g>
      {items.map((item, i) => {
        const node = (
          <Chip key={`${i}-${item.text}`} x={cx} y={y} item={item} />
        );
        cx += chipWidth(item.text) + 7;
        return node;
      })}
    </g>
  );
}

/* ---------- the three robot teams ---------- */

type Pose =
  | 'down'
  | 'pull'
  | 'point'
  | 'wave'
  | 'hold'
  | 'carry'
  | 'draw'
  | 'inspect'
  | 'cheer';

const ARM_ENDS: Readonly<Record<Pose, readonly [number, number]>> = {
  down: [17, 12],
  pull: [24, 4],
  point: [25, -6],
  wave: [20, -24],
  hold: [22, -2],
  carry: [20, 8],
  draw: [21, 10],
  inspect: [23, 12],
  cheer: [19, -22],
};

function Face({
  x,
  y,
  w,
  mood,
  look = 0,
}: {
  x: number;
  y: number;
  w: number;
  mood: 'normal' | 'happy' | 'wow';
  look?: number;
}) {
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - 10}
        width={w}
        height="21"
        rx="10"
        fill="#17324a"
      />
      <rect
        x={x - w / 2 + 3}
        y={y - 8}
        width={w * 0.42}
        height="6"
        rx="3"
        fill="#fff"
        opacity="0.22"
      />
      {mood === 'happy' ? (
        <path
          d={`M${x - 9} ${y + 1} q3.5 -5 7 0 M${x + 2} ${y + 1} q3.5 -5 7 0`}
          fill="none"
          stroke="#8ff2d2"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ) : (
        <g fill="#8ff2d2">
          <circle cx={x - 6 + look} cy={y - 1} r="2.7" />
          <circle cx={x + 6 + look} cy={y - 1} r="2.7" />
        </g>
      )}
      {mood === 'wow' ? (
        <circle cx={x} cy={y + 6.5} r="2.6" fill="#ffd166" />
      ) : (
        <path
          d={`M${x - 4.5} ${y + 5} q4.5 ${mood === 'happy' ? 5 : 3.4} 9 0`}
          fill="none"
          stroke="#ffd166"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function Wheel({
  x,
  y,
  r,
  spin = false,
}: {
  x: number;
  y: number;
  r: number;
  spin?: boolean;
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#26384c" />
      <g className={spin ? 'rg-wheel' : undefined}>
        <path
          d={`M${x - r + 2} ${y} H${x + r - 2} M${x} ${y - r + 2} V${y + r - 2}`}
          stroke="#5b7189"
          strokeWidth="2"
        />
      </g>
      <circle cx={x} cy={y} r={r * 0.34} fill="#d9e4ef" />
      <circle cx={x} cy={y} r={r * 0.15} fill="#26384c" />
    </g>
  );
}

function Arm({
  x,
  y,
  pose,
  side,
  colour,
}: {
  x: number;
  y: number;
  pose: Pose;
  side: 1 | -1;
  colour: string;
}) {
  const [dx, dy] = ARM_ENDS[pose];
  const endX = x + side * dx;
  const endY = y + dy;
  return (
    <g>
      <path
        d={`M${x} ${y} Q${x + side * dx * 0.55} ${y + dy * 0.4 + 5} ${endX} ${endY}`}
        fill="none"
        stroke={colour}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle
        cx={endX}
        cy={endY}
        r="4.4"
        fill="#fff6e3"
        stroke={colour}
        strokeWidth="2"
      />
    </g>
  );
}

/**
 * One team, drawn with its wheels on y=0. Zip is the three-wheeled sprinter,
 * Moss the tracked gardener, and the twins two small linked robots.
 */
function Robot({
  team,
  x,
  y,
  s = 1,
  flip = false,
  pose = 'down',
  mood = 'normal',
  nameplate = false,
  celebrate = false,
  dim = false,
}: {
  team: TeamId;
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  pose?: Pose;
  mood?: 'normal' | 'happy' | 'wow';
  nameplate?: boolean;
  celebrate?: boolean;
  dim?: boolean;
}) {
  const c = TEAM_COLOURS[team];
  const look = flip ? -1.6 : 1.6;
  const body: ReactNode =
    team === 'zip' ? (
      <g>
        <Arm
          x={-15}
          y={-38}
          pose={pose === 'wave' ? 'down' : pose}
          side={-1}
          colour={c.dark}
        />
        <path
          d="M-17 -18 Q-20 -52 0 -56 Q20 -52 17 -18 Q0 -12 -17 -18Z"
          fill={c.body}
        />
        <path
          d="M-17 -18 Q-20 -52 0 -56 Q7 -55 11 -50 Q-4 -48 -9 -16Z"
          fill="#fff"
          opacity="0.25"
        />
        <ellipse cx="0" cy="-27" rx="10.5" ry="8" fill={cream} />
        <text
          x="0"
          y="-23"
          textAnchor="middle"
          fontSize="11"
          fontWeight="900"
          fill={deepen(c.dark, '#fff6e3')}
        >
          1
        </text>
        <Face x={0} y={-45} w={27} mood={mood} look={look} />
        <path
          d="M0 -56 V-66"
          stroke={c.dark}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M2 -72 L-3 -64 H1 L-2 -57 L5 -66 H1.4Z"
          fill={c.accent}
          stroke="#c98f1b"
          strokeWidth="0.8"
          className="rg-twinkle"
        />
        <Arm x={15} y={-38} pose={pose} side={1} colour={c.dark} />
        <Wheel x={-13} y={-8} r={8.5} spin={celebrate} />
        <Wheel x={13} y={-8} r={8.5} spin={celebrate} />
        <Wheel x={0} y={-4.5} r={4.6} />
      </g>
    ) : team === 'moss' ? (
      <g>
        <Arm
          x={-19}
          y={-40}
          pose={pose === 'wave' ? 'down' : pose}
          side={-1}
          colour={c.dark}
        />
        <rect x="-21" y="-58" width="42" height="34" rx="11" fill={c.body} />
        <path
          d="M-21 -47 Q-21 -58 -10 -58 H2 Q-12 -52 -14 -30 Q-21 -34 -21 -47Z"
          fill="#fff"
          opacity="0.22"
        />
        <circle cx="-14" cy="-30" r="5" fill={c.dark} opacity="0.45" />
        <circle cx="15" cy="-52" r="4" fill={c.dark} opacity="0.4" />
        <circle cx="17" cy="-29" r="3.2" fill={c.accent} opacity="0.8" />
        <Face x={0} y={-47} w={29} mood={mood} look={look} />
        <rect x="-11" y="-34" width="22" height="8" rx="4" fill={cream} />
        <text
          x="0"
          y="-27.5"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="900"
          fill={deepen(c.dark, '#fff6e3')}
        >
          2
        </text>
        <path
          d="M0 -58 Q1 -66 -3 -70"
          fill="none"
          stroke={c.dark}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M-3 -70 Q-13 -74 -14 -64 Q-6 -62 -3 -70Z" fill="#8fce6e" />
        <path d="M-2 -70 Q4 -78 10 -72 Q5 -64 -2 -70Z" fill="#a8dd8a" />
        <Arm x={19} y={-40} pose={pose} side={1} colour={c.dark} />
        <rect x="-25" y="-22" width="50" height="20" rx="10" fill="#33475e" />
        <rect x="-25" y="-22" width="50" height="7" rx="3.5" fill="#4a637f" />
        {[-16, 0, 16].map((wx) => (
          <g key={wx}>
            <circle cx={wx} cy={-12} r="6.4" fill="#1d2c3f" />
            <circle cx={wx} cy={-12} r="2.6" fill="#c9d8e8" />
          </g>
        ))}
        <path
          d="M-22 -4 h44"
          stroke="#16222f"
          strokeWidth="2.4"
          strokeDasharray="4 3"
        />
      </g>
    ) : (
      <g>
        <path
          d="M-14 -34 Q0 -22 14 -34"
          fill="none"
          stroke="#5b7189"
          strokeWidth="2.4"
          strokeDasharray="4 3"
          className="rg-dash"
        />
        {[-19, 19].map((tx, i) => (
          <g key={tx}>
            <Arm
              x={tx - 11}
              y={-34}
              pose={i === 0 && pose !== 'wave' ? pose : 'down'}
              side={-1}
              colour={c.dark}
            />
            <path
              d={`M${tx - 13} -14 Q${tx - 15} -46 ${tx} -49 Q${tx + 15} -46 ${tx + 13} -14 Q${tx} -9 ${tx - 13} -14Z`}
              fill={i === 0 ? c.body : '#f2a7c3'}
            />
            <path
              d={`M${tx - 13} -14 Q${tx - 15} -46 ${tx} -49 Q${tx + 5} -48 ${tx + 7} -44 Q${tx - 4} -42 ${tx - 6} -13Z`}
              fill="#fff"
              opacity="0.28"
            />
            <Face x={tx} y={-39} w={22} mood={mood} look={look} />
            <path
              d={`M${tx} -27 l2.2 4.4 4.8 0.7 -3.5 3.4 0.8 4.8 -4.3 -2.3 -4.3 2.3 0.8 -4.8 -3.5 -3.4 4.8 -0.7Z`}
              fill={i === 0 ? c.accent : '#ffe9b8'}
              stroke="#c98f1b"
              strokeWidth="0.7"
            />
            <path
              d={`M${tx} -49 V-57`}
              stroke={c.dark}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle
              cx={tx}
              cy={-60}
              r="3.6"
              fill={i === 0 ? c.accent : '#ffe9b8'}
              stroke={c.dark}
              strokeWidth="1.2"
            />
            <Arm
              x={tx + 11}
              y={-34}
              pose={i === 1 ? pose : 'down'}
              side={1}
              colour={c.dark}
            />
            <Wheel x={tx} y={-6.5} r={6.8} spin={celebrate} />
          </g>
        ))}
      </g>
    );
  return (
    <g transform={`translate(${x} ${y})`} opacity={dim ? 0.55 : 1}>
      <ellipse
        cx="0"
        cy="2"
        rx={team === 'twins' ? 42 * s : 28 * s}
        ry={4.5 * s}
        fill="#0b1b28"
        opacity="0.18"
      />
      <g className={celebrate ? 'rg-jump' : 'rg-bob'}>
        <g transform={`scale(${flip ? -s : s} ${s})`}>{body}</g>
      </g>
      {nameplate && (
        <Tab
          x={0}
          y={13}
          text={TEAMS[team].name}
          fill={ink}
          color="#fff"
          size={10.5}
          padding={6}
        />
      )}
    </g>
  );
}

/* ---------- props, drawn in a roughly 56 × 48 box centred on x,y ---------- */

function Prop({
  kind,
  x,
  y,
  s = 1,
}: {
  kind: string;
  x: number;
  y: number;
  s?: number;
}) {
  const art: ReactNode = (() => {
    switch (kind) {
      case 'flags':
        return (
          <g>
            {[-14, 8].map((fx, i) => (
              <g key={fx}>
                <path
                  d={`M${fx} 20 V-22`}
                  stroke="#7a5a33"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d={`M${fx} -22 l24 6 -24 7Z`}
                  fill={i === 0 ? coral : teal}
                  stroke={ink}
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <circle cx={fx} cy="-24" r="3" fill={gold} />
              </g>
            ))}
          </g>
        );
      case 'flag':
        return (
          <g>
            <path
              d="M-8 22 V-24"
              stroke="#7a5a33"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M-8 -24 q14 -6 28 0 v15 q-14 -6 -28 0Z"
              fill={coral}
              stroke={ink}
              strokeWidth="1"
            />
            <path
              d="M6 -21 l1.8 3.6 4 .6 -2.9 2.8 .7 4 -3.6 -1.9 -3.6 1.9 .7 -4 -2.9 -2.8 4 -.6Z"
              fill="#fff"
            />
          </g>
        );
      case 'rope':
        return (
          <g fill="none" stroke="#c98f4e" strokeWidth="4">
            <ellipse cx="0" cy="8" rx="24" ry="11" />
            <ellipse cx="0" cy="2" rx="19" ry="9" stroke="#a8743a" />
            <ellipse cx="0" cy="-3" rx="13" ry="6.5" />
            <path d="M20 6 q14 2 12 12" strokeLinecap="round" />
          </g>
        );
      case 'cup':
        return (
          <g>
            <path
              d="M-16 -20 h32 l-3 20 q-1 9 -13 9 q-12 0 -13 -9Z"
              fill={gold}
              stroke="#b97e14"
              strokeWidth="1.4"
            />
            <path
              d="M-16 -16 q-13 1 -9 10 q3 7 12 5 M16 -16 q13 1 9 10 q-3 7 -12 5"
              fill="none"
              stroke="#b97e14"
              strokeWidth="3.4"
            />
            <path
              d="M-13 -18 h9 l-2 22 q-6 -2 -7 -10Z"
              fill="#fff"
              opacity="0.4"
            />
            <path
              d="M0 -15 l2.4 4.8 5.3.8 -3.8 3.7.9 5.3 -4.8 -2.5 -4.8 2.5.9 -5.3 -3.8 -3.7 5.3 -.8Z"
              fill="#fff3c4"
              stroke="#b97e14"
            />
            <rect x="-4" y="9" width="8" height="8" fill="#b97e14" />
            <rect x="-14" y="17" width="28" height="6" rx="2" fill="#7a5a33" />
          </g>
        );
      case 'ribbons':
        return (
          <g>
            {[-15, 13].map((rx, i) => (
              <g key={rx}>
                <path
                  d={`M${rx - 4} 2 l-6 20 8 -4 4 6 3 -20Z`}
                  fill={i === 0 ? '#e0527a' : blueprint}
                />
                <circle
                  cx={rx}
                  cy="-6"
                  r="11"
                  fill={i === 0 ? '#ff8fab' : '#7db8e8'}
                  stroke={ink}
                  strokeWidth="1"
                />
                <circle cx={rx} cy="-6" r="6" fill={cream} />
                <path
                  d={`M${rx} -11 l1.6 3.2 3.5.5 -2.5 2.5.6 3.5 -3.2 -1.7 -3.2 1.7.6 -3.5 -2.5 -2.5 3.5 -.5Z`}
                  fill={gold}
                />
              </g>
            ))}
          </g>
        );
      case 'badges':
      case 'medals':
        return (
          <g>
            {[-16, 0, 16].map((mx, i) => (
              <g key={mx}>
                <path
                  d={`M${mx - 5} -22 L${mx} -6 L${mx + 5} -22`}
                  fill="none"
                  stroke={i === 1 ? coral : teal}
                  strokeWidth="4"
                />
                <circle
                  cx={mx}
                  cy="4"
                  r="11"
                  fill={kind === 'medals' ? gold : '#ffd166'}
                  stroke="#b97e14"
                  strokeWidth="1.4"
                />
                <circle
                  cx={mx}
                  cy="4"
                  r="7.4"
                  fill="none"
                  stroke="#fff3c4"
                  strokeWidth="1.6"
                />
                <path
                  d={`M${mx} -1 l1.7 3.4 3.8.6 -2.7 2.7.6 3.8 -3.4 -1.8 -3.4 1.8.6 -3.8 -2.7 -2.7 3.8 -.6Z`}
                  fill="#fff"
                />
              </g>
            ))}
          </g>
        );
      case 'map':
        return (
          <g>
            <path
              d="M-26 -16 l14 -5 12 5 14 -5 v34 l-14 5 -12 -5 -14 5Z"
              fill="#fff8e6"
              stroke="#b99b5f"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M-12 -21 v34 M12 -16 v34"
              stroke="#e3cf9e"
              strokeWidth="1.6"
            />
            <path
              d="M-20 8 q8 -14 16 -8 q10 6 14 -10"
              fill="none"
              stroke={coral}
              strokeWidth="2.4"
              strokeDasharray="4 3"
              className="rg-dash"
            />
            <circle cx="-20" cy="8" r="3.4" fill={teal} />
            <path
              d="M7 -13 l6 6 M13 -13 l-6 6"
              stroke={miss}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        );
      case 'cones':
        return (
          <g>
            {[-18, 2, 20].map((cx, i) => (
              <g key={cx} transform={`translate(${cx} ${i === 1 ? -4 : 2})`}>
                <path
                  d="M0 -20 L11 12 H-11Z"
                  fill="#ff8c42"
                  stroke="#c25e1e"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <path d="M-5.5 -2 h11 l2.4 6 H-7.9Z" fill="#fff" />
                <rect
                  x="-14"
                  y="12"
                  width="28"
                  height="5"
                  rx="2"
                  fill="#c25e1e"
                />
              </g>
            ))}
          </g>
        );
      case 'tickets':
        return (
          <g transform="rotate(-6)">
            {[-8, 6].map((ty, i) => (
              <g
                key={ty}
                transform={`translate(${i * 8 - 4} ${ty}) rotate(${i * 7 - 4})`}
              >
                <rect
                  x="-26"
                  y="-10"
                  width="52"
                  height="20"
                  rx="4"
                  fill={i === 0 ? '#ffe9b8' : '#cdeffd'}
                  stroke="#b99b5f"
                  strokeWidth="1.3"
                />
                <path d="M10 -10 v20" stroke="#b99b5f" strokeDasharray="3 3" />
                <path
                  d="M-20 -3 h22 M-20 3 h16"
                  stroke="#8a6d3b"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M18 -4 l1.4 2.8 3.1.5 -2.2 2.2.5 3.1 -2.8 -1.5 -2.8 1.5.5 -3.1 -2.2 -2.2 3.1 -.5Z"
                  fill={gold}
                />
              </g>
            ))}
          </g>
        );
      case 'list':
        return (
          <g>
            <rect
              x="-17"
              y="-22"
              width="34"
              height="44"
              rx="4"
              fill="#fffdf4"
              stroke="#8fa3bd"
              strokeWidth="1.4"
            />
            <rect x="-8" y="-26" width="16" height="9" rx="3" fill="#5b7189" />
            {[-12, -3, 6, 15].map((ly, i) => (
              <g key={ly}>
                <rect
                  x="-12"
                  y={ly - 3}
                  width="6"
                  height="6"
                  rx="1.5"
                  fill="none"
                  stroke={teal}
                  strokeWidth="1.6"
                />
                {i < 2 && (
                  <path
                    d={`M-11 ${ly} l2 2 3.4 -4`}
                    fill="none"
                    stroke={teal}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                )}
                <path
                  d={`M-2 ${ly} h13`}
                  stroke="#9db2c8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </g>
        );
      case 'ladder':
        return (
          <g stroke="#8a6d3b" strokeWidth="4" strokeLinecap="round">
            <path d="M-13 22 L-7 -22 M13 22 L7 -22" />
            {[-14, -4, 6, 16].map((ry) => (
              <path
                key={ry}
                d={`M${-11 + (ry + 22) * 0.14} ${ry} H${11 - (ry + 22) * 0.14}`}
                stroke="#c98f4e"
              />
            ))}
          </g>
        );
      case 'banners':
        return (
          <g>
            <path
              d="M-30 -18 Q0 -8 30 -18"
              fill="none"
              stroke="#5b7189"
              strokeWidth="2.2"
            />
            {[-24, -12, 0, 12, 24].map((bx, i) => (
              <path
                key={bx}
                d={`M${bx - 6} ${-17 + Math.abs(bx) * -0.12} h12 l-2 17 -4 -4 -4 4Z`}
                fill={[coral, gold, teal, '#9b8cf2', '#ff8fab'][i]}
                stroke={ink}
                strokeWidth="0.8"
                strokeLinejoin="round"
              />
            ))}
            <rect
              x="-27"
              y="6"
              width="54"
              height="15"
              rx="3"
              fill="#fff6e3"
              stroke="#b99b5f"
            />
            <path
              d="M-20 13.5 h40"
              stroke={coral}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="7 5"
            />
          </g>
        );
      case 'crate':
        return (
          <g>
            <rect
              x="-24"
              y="-16"
              width="48"
              height="36"
              rx="3"
              fill="#3f7fbf"
              stroke="#26567f"
              strokeWidth="1.6"
            />
            <path
              d="M-24 -4 h48 M-24 8 h48 M-8 -16 v36 M8 -16 v36"
              stroke="#26567f"
              strokeWidth="2"
            />
            <path
              d="M-24 -16 L24 20 M24 -16 L-24 20"
              stroke="#7db8e8"
              strokeWidth="2.4"
              opacity="0.7"
            />
            <rect x="-9" y="-6" width="18" height="11" rx="2" fill="#fff6e3" />
            <path
              d="M0 -3.5 l1.4 2.8 3.1.5 -2.2 2.2.5 3.1 -2.8 -1.5 -2.8 1.5.5 -3.1 -2.2 -2.2 3.1 -.5Z"
              fill={gold}
            />
          </g>
        );
      case 'tools':
        return (
          <g strokeLinecap="round">
            <path d="M-14 18 L4 -8" stroke="#8a6d3b" strokeWidth="5" />
            <path
              d="M-2 -18 h18 v9 h-12 l-3 6 h-7Z"
              fill="#5b7189"
              stroke={ink}
              strokeWidth="1"
            />
            <path d="M16 20 L6 -4" stroke={coral} strokeWidth="5" />
            <path
              d="M2 -14 a7 7 0 1 0 8 8 l-4 -4 3 -6Z"
              fill="#9db2c8"
              stroke={ink}
              strokeWidth="1"
            />
          </g>
        );
      case 'cart':
        return (
          <g>
            <path
              d="M-28 -12 h52 l-6 24 H-20Z"
              fill="#7db8e8"
              stroke="#26567f"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M-24 -4 h44 M-22 4 h40" stroke="#26567f" strokeWidth="2" />
            <path
              d="M24 -12 l10 -8"
              stroke="#26567f"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <Wheel x={-14} y={18} r={6.5} />
            <Wheel x={14} y={18} r={6.5} />
          </g>
        );
      case 'sign':
        return (
          <g>
            <path
              d="M-16 24 V2 M16 24 V2"
              stroke="#7a5a33"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <rect
              x="-29"
              y="-24"
              width="58"
              height="28"
              rx="5"
              fill="#fff6e3"
              stroke="#b97e14"
              strokeWidth="2"
            />
            <path
              d="M-21 -15 h42"
              stroke={teal}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M-14 -6 h18 M8 -6 l6 0 m-4 -4 l4 4 -4 4"
              fill="none"
              stroke={coral}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="-24" cy="-19" r="2.4" fill={gold} />
            <circle cx="24" cy="-19" r="2.4" fill={gold} />
          </g>
        );
      case 'posters':
        return (
          <g>
            {[-13, 11].map((px, i) => (
              <g
                key={px}
                transform={`translate(${px} 0) rotate(${i === 0 ? -6 : 5})`}
              >
                <rect
                  x="-15"
                  y="-21"
                  width="30"
                  height="42"
                  rx="2"
                  fill={i === 0 ? '#ffe9b8' : '#d9f2e2'}
                  stroke="#b99b5f"
                  strokeWidth="1.3"
                />
                <circle cx="0" cy="-9" r="6.5" fill={i === 0 ? coral : teal} />
                <path
                  d="M-9 3 h18 M-9 9 h13 M-9 15 h16"
                  stroke="#8a6d3b"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </g>
        );
      case 'camera':
        return (
          <g>
            <rect
              x="-20"
              y="-16"
              width="40"
              height="26"
              rx="5"
              fill="#26384c"
            />
            <rect x="-12" y="-22" width="16" height="7" rx="2" fill="#26384c" />
            <circle
              cx="2"
              cy="-3"
              r="10"
              fill="#101a30"
              stroke="#7db8e8"
              strokeWidth="2.4"
            />
            <circle cx="2" cy="-3" r="5" fill="#2a6db0" />
            <circle cx="-1" cy="-6" r="1.8" fill="#fff" />
            <circle
              cx="-15"
              cy="-11"
              r="2.6"
              fill={coral}
              className="rg-pulse"
            />
            <path
              d="M-6 10 L-14 24 M6 10 L14 24 M0 10 V24"
              stroke="#26384c"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        );
      case 'pencil':
        return (
          <g transform="rotate(38)">
            <rect x="-4" y="-24" width="8" height="34" fill={gold} />
            <path d="M-4 10 h8 l-4 12Z" fill="#f2d8a7" />
            <path d="M-1.6 17.4 h3.2 L0 22Z" fill={ink} />
            <rect x="-4" y="-28" width="8" height="5" fill="#ff8fab" />
          </g>
        );
      default:
        return (
          <g>
            <circle r="17" fill={gold} stroke="#b97e14" strokeWidth="1.6" />
            <path
              d="M0 -11 l3.4 6.8 7.5 1.1 -5.4 5.3 1.3 7.5 -6.8 -3.5 -6.8 3.5 1.3 -7.5 -5.4 -5.3 7.5 -1.1Z"
              fill="#fff3c4"
            />
          </g>
        );
    }
  })();
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{art}</g>;
}

function Gear({
  x,
  y,
  r,
  colour,
}: {
  x: number;
  y: number;
  r: number;
  colour: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="rg-spin">
        {Array.from({ length: 8 }, (_, i) => (
          <rect
            key={i}
            x={-r * 0.16}
            y={-r * 1.18}
            width={r * 0.32}
            height={r * 0.42}
            rx={r * 0.08}
            fill={colour}
            transform={`rotate(${i * 45})`}
          />
        ))}
        <circle r={r} fill={colour} />
        <circle r={r * 0.55} fill={desk} />
        <circle r={r * 0.3} fill={cream} />
      </g>
    </g>
  );
}

function Confetti({ x, y, width }: { x: number; y: number; width: number }) {
  const colours = [coral, gold, teal, '#9b8cf2', '#ff8fab', '#7db8e8'];
  return (
    <g>
      {Array.from({ length: 26 }, (_, i) => {
        const cx = x + ((i * 37) % width);
        const delay = (i % 7) * 0.24;
        return (
          <rect
            key={i}
            x={cx}
            y={y + ((i * 13) % 14)}
            width={i % 3 === 0 ? 7 : 5}
            height="3.4"
            rx="1"
            fill={colours[i % colours.length]}
            className="rg-confetti"
            style={{ animationDelay: `${delay}s` }}
          />
        );
      })}
    </g>
  );
}

function FinishGate({
  x,
  y,
  s = 1,
  banner = false,
}: {
  x: number;
  y: number;
  s?: number;
  banner?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-34 0 V-74 M34 0 V-74"
        stroke="#5b7189"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M-34 -74 h68"
        stroke="#5b7189"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {[-24, -12, 0, 12, 24].map((bx, i) => (
        <path
          key={bx}
          d={`M${bx - 6} -72 h12 l-6 13Z`}
          fill={[coral, gold, teal, '#9b8cf2', '#ff8fab'][i]}
          stroke={ink}
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
      ))}
      {banner && (
        <g>
          <rect
            x="-32"
            y="-58"
            width="64"
            height="17"
            rx="3"
            fill={cream}
            stroke="#b97e14"
            strokeWidth="1.6"
          />
          <path
            d="M-24 -49.5 h48"
            stroke={coral}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeDasharray="8 5"
          />
        </g>
      )}
      <circle cx="-34" cy="-78" r="4" fill={gold} className="rg-twinkle" />
      <circle cx="34" cy="-78" r="4" fill={gold} className="rg-twinkle" />
    </g>
  );
}

/* ---------- arena backdrop and evidence panels ---------- */

function Arena({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <Styles />
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2748" />
          <stop offset="0.65" stopColor="#2b3a67" />
          <stop offset="1" stopColor="#173f3a" />
        </linearGradient>
        <linearGradient id={`${id}-photo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8e6" />
          <stop offset="1" stopColor="#ffe3b3" />
        </linearGradient>
        <linearGradient id={`${id}-blue`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a6db0" />
          <stop offset="1" stopColor="#1a4a7d" />
        </linearGradient>
        <linearGradient id={`${id}-desk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2c4d" />
          <stop offset="1" stopColor="#0d1628" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${id}-grid`}
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M18 0 H0 V18"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.16"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      {/* crowd dots and floodlights peeking round the panels */}
      {Array.from({ length: 40 }, (_, i) => (
        <circle
          key={i}
          cx={8 + i * 12}
          cy={i % 2 === 0 ? 4 : 256}
          r="2.6"
          fill={['#ff8fab', '#ffd166', '#7db8e8', '#8ff2d2'][i % 4]}
          opacity="0.75"
        />
      ))}
      {[26, 454].map((fx) => (
        <g key={fx}>
          <circle
            cx={fx}
            cy="18"
            r="30"
            fill={`url(#${id}-glow)`}
            className="rg-sweep"
          />
          <rect
            x={fx - 13}
            y="8"
            width="26"
            height="15"
            rx="3"
            fill="#26384c"
            stroke="#5b7189"
          />
          {[-8, 0, 8].map((dx) => (
            <circle
              key={dx}
              cx={fx + dx}
              cy="15.5"
              r="3.2"
              fill="#fff3c4"
              className="rg-twinkle"
            />
          ))}
        </g>
      ))}
      {children}
    </>
  );
}

function EvidencePanel({
  id,
  x,
  y,
  w,
  h,
  day,
  children,
  highlight,
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  day: Day;
  children: ReactNode;
  highlight?: 'gold' | 'amber' | null;
}) {
  const tomorrow = day === 'tomorrow';
  return (
    <g>
      <rect
        x={x + 3}
        y={y + 4}
        width={w}
        height={h}
        rx="12"
        fill="#060d1c"
        opacity="0.45"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="12"
        fill={tomorrow ? `url(#${id}-blue)` : `url(#${id}-photo)`}
        stroke={tomorrow ? '#9fd0ff' : '#e8c98a'}
        strokeWidth="3"
        strokeDasharray={tomorrow ? '9 6' : undefined}
      />
      {tomorrow && (
        <rect
          x={x + 3}
          y={y + 3}
          width={w - 6}
          height={h - 6}
          rx="10"
          fill={`url(#${id}-grid)`}
        />
      )}
      {/* arena floor inside the picture */}
      <path
        d={`M${x + 4} ${y + h - 22} H${x + w - 4} L${x + w - 14} ${y + h - 4} H${x + 14}Z`}
        fill={tomorrow ? '#ffffff' : teal}
        opacity={tomorrow ? 0.14 : 0.3}
      />
      <path
        d={`M${x + 10} ${y + h - 13} H${x + w - 10}`}
        stroke={tomorrow ? '#cfe8ff' : '#ffffff'}
        strokeWidth="2"
        strokeDasharray="10 8"
        opacity="0.8"
      />
      {children}
      {highlight && (
        <rect
          x={x - 3}
          y={y - 3}
          width={w + 6}
          height={h + 6}
          rx="14"
          fill="none"
          stroke={highlight === 'gold' ? gold : '#ff9d5c'}
          strokeWidth="3"
          strokeDasharray="7 5"
          className="rg-pulse"
        />
      )}
    </g>
  );
}

function DeskPanel({
  id,
  children,
  solved,
}: {
  id: string;
  children: ReactNode;
  solved: boolean;
}) {
  return (
    <g>
      <rect
        x="15"
        y="146"
        width="456"
        height="110"
        rx="12"
        fill="#060d1c"
        opacity="0.5"
      />
      <rect
        x="12"
        y="142"
        width="456"
        height="110"
        rx="12"
        fill={`url(#${id}-desk)`}
        stroke={solved ? good : '#3d5480'}
        strokeWidth={solved ? 3 : 2}
      />
      <rect
        x="12"
        y="142"
        width="456"
        height="26"
        rx="12"
        fill="#ffffff"
        opacity="0.06"
      />
      {children}
    </g>
  );
}

function DeskHeader({
  helper,
  solved,
  tested,
  note,
}: {
  helper?: unknown;
  solved: boolean;
  tested: boolean;
  note?: string;
}) {
  const day = helper === undefined ? null : helperDay(helper);
  return (
    <g>
      <circle
        cx="30"
        cy="155"
        r="5"
        fill={solved ? good : tested ? '#ff9d5c' : coral}
        className={solved ? undefined : 'rg-pulse'}
      />
      <text
        x="42"
        y="160"
        fontSize="12.5"
        fontWeight="900"
        letterSpacing="1.2"
        fill="#fff"
      >
        YOUR REPLAY
      </text>
      {note && (
        <text
          x="240"
          y="160"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill="#aebdd4"
        >
          {note}
        </text>
      )}
      {day && (
        <g>
          <rect
            x="352"
            y="145"
            width="108"
            height="20"
            rx="10"
            fill={day === 'tomorrow' ? '#123c66' : '#3d2f10'}
            stroke={day === 'tomorrow' ? '#9fd0ff' : gold}
            strokeDasharray={day === 'tomorrow' ? '4 3' : undefined}
          />
          <text
            x="406"
            y="159"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#fff"
          >
            {day === 'tomorrow' ? 'RUNS TOMORROW' : 'RUNS YESTERDAY'}
          </text>
        </g>
      )}
    </g>
  );
}

/* ---------- shared scene state ---------- */

interface View {
  readonly solved: boolean;
  readonly tested: boolean;
  readonly supported: boolean;
  readonly faultKey: string | null;
  readonly cycle: (
    key: string,
    options: readonly string[],
    current: unknown,
  ) => (() => void) | undefined;
}

function chipState(view: View, key: string): ChipState {
  if (view.solved) return 'ok';
  if (view.tested && view.faultKey === key) return 'stop';
  return 'plain';
}

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const teamOf = (value: unknown): TeamId => (isTeam(value) ? value : 'zip');

function ReplayArrow({
  x1,
  x2,
  y,
  colour = gold,
  label,
}: {
  x1: number;
  x2: number;
  y: number;
  colour?: string;
  label?: string;
}) {
  return (
    <g>
      <path
        d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y - 14} ${x2} ${y}`}
        fill="none"
        stroke={colour}
        strokeWidth="3"
        strokeDasharray="7 6"
        strokeLinecap="round"
        className="rg-dash"
      />
      <path d={`M${x2} ${y} l-11 -5 v10Z`} fill={colour} />
      {label && (
        <text
          x={(x1 + x2) / 2}
          y={y - 16}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          fill="#aebdd4"
        >
          {label}
        </text>
      )}
    </g>
  );
}

function Warning({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 -17 L17 12 H-17Z"
        fill="#ffb020"
        stroke="#8a5a00"
        strokeWidth="2"
        strokeLinejoin="round"
        className="rg-pulse"
      />
      <text
        x="0"
        y="8"
        textAnchor="middle"
        fontSize="17"
        fontWeight="900"
        fill={ink}
      >
        !
      </text>
      <Tab x={0} y={26} text={text} fill={miss} size={10.5} padding={6} />
    </g>
  );
}

/* ---------- Camera: receiver, helper, doer ---------- */

function CameraEvidence({
  id,
  data,
  view,
}: {
  id: string;
  data: CameraData;
  view: View;
}) {
  const ground = 116;
  const mood = view.solved ? 'happy' : 'normal';
  const receiverFrame = (x: number, w: number) =>
    (view.supported || view.solved) && (
      <g>
        <rect
          x={x - w / 2}
          y="42"
          width={w}
          height="80"
          rx="10"
          fill="none"
          stroke={view.solved ? good : gold}
          strokeWidth="3"
          strokeDasharray="7 5"
          className="rg-pulse"
        />
      </g>
    );
  return (
    <EvidencePanel id={id} x={12} y={8} w={456} h={126} day={data.day}>
      <DayTab x={102} y={22} day={data.day} />
      <Wrapped
        x={196}
        y={data.evidence.length > 52 ? 20 : 27}
        text={data.evidence}
        width={40}
        size={12}
        anchor="start"
        fill={data.day === 'tomorrow' ? '#eaf5ff' : ink}
      />
      {data.scene === 'tow' && (
        <g>
          <FinishGate x={362} y={ground} s={0.82} />
          <rect x="392" y="88" width="66" height="7" rx="3" fill="#8a6d3b" />
          <path d="M398 95 v21 M452 95 v21" stroke="#8a6d3b" strokeWidth="4" />
          <Robot team="twins" x={425} y={88} s={0.6} pose="wave" mood={mood} />
          <path
            d="M128 82 Q192 96 254 90"
            fill="none"
            stroke="#7a5a33"
            strokeWidth="3.4"
            strokeDasharray="6 4"
            className="rg-dash"
          />
          <circle
            cx="128"
            cy="82"
            r="5"
            fill="none"
            stroke="#7a5a33"
            strokeWidth="2.6"
          />
          <path d="M254 90 l-10 -4 v8Z" fill="#7a5a33" />
          {/* the teaching arrow: doer to receiver */}
          <path
            d="M112 52 H252"
            stroke={gold}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M252 52 l-13 -6 v12Z" fill={gold} />
          <Tab
            x={150}
            y={41}
            text="Zip pulls Moss"
            fill="#b97e14"
            size={10.5}
            padding={6}
          />
          {receiverFrame(288, 84)}
          <Robot
            team="zip"
            x={104}
            y={ground}
            s={0.95}
            pose="pull"
            mood={mood}
            nameplate
            celebrate={view.solved}
          />
          <Robot
            team="moss"
            x={288}
            y={ground}
            s={0.98}
            pose="down"
            mood={mood}
            nameplate
            celebrate={view.solved}
          />
          {view.supported && <Gear x={58} y={66} r={11} colour={gold} />}
        </g>
      )}
      {data.scene === 'photo' && (
        <g>
          <rect
            x="226"
            y="44"
            width="128"
            height="72"
            rx="6"
            fill="#7db8e8"
            stroke="#26567f"
            strokeWidth="2"
          />
          {[242, 266, 290, 314, 338].map((bx) => (
            <path
              key={bx}
              d={`M${bx} 46 v68`}
              stroke="#a8d4f2"
              strokeWidth="5"
              opacity="0.7"
            />
          ))}
          <path
            d="M226 44 h128"
            stroke="#26567f"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M248 116 h84 l-8 -12 h-68Z"
            fill="#c98f4e"
            stroke="#8a6d3b"
          />
          <path
            d="M262 104 h56 l-6 -10 h-44Z"
            fill="#e0aa63"
            stroke="#8a6d3b"
          />
          {receiverFrame(290, 104)}
          <Robot
            team="moss"
            x={112}
            y={ground}
            s={0.95}
            pose="hold"
            mood={mood}
            nameplate
            celebrate={view.solved}
          />
          <Prop kind="camera" x={176} y={84} s={0.95} />
          {view.solved && (
            <path
              d="M196 62 l4 10 10 1 -8 6 2 10 -9 -6 -9 6 2 -10 -8 -6 10 -1Z"
              fill="#fff3c4"
              className="rg-twinkle"
            />
          )}
          <Robot
            team="twins"
            x={290}
            y={94}
            s={0.82}
            pose="cheer"
            mood={view.solved ? 'happy' : 'normal'}
            nameplate
            celebrate={view.solved}
          />
          <Robot
            team="zip"
            x={412}
            y={ground}
            s={0.8}
            flip
            pose="hold"
            mood={mood}
            nameplate
          />
          {view.supported && (
            <g>
              <Tab
                x={176}
                y={50}
                text="lens"
                fill={ink}
                size={10}
                padding={5}
              />
              <Tab
                x={412}
                y={44}
                text="backdrop"
                fill={ink}
                size={10}
                padding={5}
              />
            </g>
          )}
        </g>
      )}
      {data.scene === 'escort' && (
        <g>
          <FinishGate x={276} y={ground} s={0.95} banner />
          <path
            d="M150 108 Q210 92 246 104"
            fill="none"
            stroke="#cfe8ff"
            strokeWidth="3"
            strokeDasharray="6 6"
            className="rg-dash"
          />
          <path d="M246 104 l-11 -3 3 10Z" fill="#cfe8ff" />
          {receiverFrame(276, 72)}
          <Robot
            team="twins"
            x={112}
            y={ground}
            s={0.92}
            pose="point"
            mood={mood}
            nameplate
            celebrate={view.solved}
          />
          <Robot
            team="zip"
            x={276}
            y={ground}
            s={0.95}
            pose="down"
            mood={mood}
            nameplate
            celebrate={view.solved}
          />
          <Robot
            team="moss"
            x={402}
            y={ground}
            s={0.85}
            flip
            pose="wave"
            mood={mood}
            nameplate
          />
          <Prop kind="flag" x={444} y={66} s={0.78} />
          {view.supported && (
            <g>
              <Tab
                x={112}
                y={40}
                text="leaders"
                fill="#123c66"
                size={10}
                padding={5}
              />
              <Tab
                x={276}
                y={44}
                text="follows"
                fill="#123c66"
                size={10}
                padding={5}
              />
            </g>
          )}
        </g>
      )}
      {data.scene === 'inspect' && (
        <g>
          <FinishGate x={434} y={ground} s={0.6} />
          {receiverFrame(288, 92)}
          <Robot
            team="twins"
            x={116}
            y={ground}
            s={0.92}
            pose="inspect"
            mood={mood}
            nameplate
            celebrate={view.solved}
          />
          <Robot
            team="moss"
            x={288}
            y={ground}
            s={1.02}
            pose="down"
            mood={mood}
            nameplate
            celebrate={view.solved}
          />
          <circle
            cx="318"
            cy="100"
            r="23"
            fill="#ffffff"
            opacity="0.18"
            stroke={gold}
            strokeWidth="4"
          />
          <path
            d="M334 116 L352 130"
            stroke="#8a6d3b"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {(view.supported || view.solved) && (
            <ellipse
              cx="288"
              cy="106"
              rx="34"
              ry="13"
              fill="none"
              stroke={gold}
              strokeWidth="2.6"
              strokeDasharray="5 4"
              className="rg-pulse"
            />
          )}
          <Robot
            team="zip"
            x={410}
            y={ground}
            s={0.74}
            flip
            pose="down"
            mood={mood}
            nameplate
          />
        </g>
      )}
      {view.solved && <Confetti x={30} y={16} width={420} />}
    </EvidencePanel>
  );
}

function CameraScene({
  id,
  data,
  setup,
  view,
}: {
  id: string;
  data: CameraData;
  setup: Setup;
  view: View;
}) {
  const receiver = teamOf(setup.receiver);
  const doer = teamOf(setup.doer);
  const same = receiver === doer;
  return (
    <g>
      <CameraEvidence id={id} data={data} view={view} />
      <DeskPanel id={id} solved={view.solved}>
        <DeskHeader
          helper={setup.helper}
          solved={view.solved}
          tested={view.tested}
          note={
            view.solved
              ? 'Caption locked in!'
              : view.tested
                ? 'The replay paused at the lit word.'
                : 'Tap a tile to change it.'
          }
        />
        <ChipsRow
          x={24}
          y={184}
          width={432}
          items={[
            {
              text: TEAMS[receiver].subject,
              state: chipState(view, 'receiver'),
              slot: 'receiver',
              onClick: view.cycle(
                'receiver',
                ['zip', 'moss', 'twins'],
                setup.receiver,
              ),
            },
            {
              text: String(setup.helper),
              state: chipState(view, 'helper'),
              slot: 'helper',
              onClick: view.cycle(
                'helper',
                ['was', 'were', 'will be'],
                setup.helper,
              ),
            },
            {
              text: data.action,
              state: view.solved ? 'ok' : 'fixed',
              slot: 'action',
            },
            { text: 'by', state: 'fixed' },
            {
              text: TEAMS[doer].doer,
              state: chipState(view, 'doer'),
              slot: 'doer',
              onClick: view.cycle('doer', ['zip', 'moss', 'twins'], setup.doer),
            },
          ]}
        />
        <path
          d="M28 248 H452"
          stroke="#3d5480"
          strokeWidth="3"
          strokeDasharray="12 9"
        />
        <Robot
          team={doer}
          x={104}
          y={247}
          s={0.62}
          pose="pull"
          mood={view.solved ? 'happy' : 'normal'}
          celebrate={view.solved}
        />
        {same ? (
          <g>
            <Robot
              team={receiver}
              x={300}
              y={247}
              s={0.62}
              flip
              pose="pull"
              mood="wow"
            />
            <Warning x={202} y={216} text="same team!" />
          </g>
        ) : (
          <g>
            <ReplayArrow x1={140} x2={258} y={228} />
            <ellipse
              cx="300"
              cy="248"
              rx="42"
              ry="5"
              fill={gold}
              opacity={view.solved ? 0.55 : 0.22}
            />
            <Robot
              team={receiver}
              x={300}
              y={247}
              s={0.62}
              pose={view.solved ? 'cheer' : 'down'}
              mood={view.solved ? 'happy' : 'normal'}
              celebrate={view.solved}
            />
          </g>
        )}
        <FinishGate x={416} y={248} s={0.52} banner={view.solved} />
        {view.solved && <Confetti x={40} y={204} width={400} />}
      </DeskPanel>
    </g>
  );
}

/* ---------- Gears: two display tracks ---------- */

function GearsScene({
  id,
  data,
  setup,
  view,
}: {
  id: string;
  data: GearsData;
  setup: Setup;
  view: View;
}) {
  return (
    <g>
      {data.tracks.map((track, i) => {
        const x = 12 + i * 234;
        return (
          <EvidencePanel
            key={track.subject}
            id={id}
            x={x}
            y={8}
            w={222}
            h={126}
            day={track.day}
          >
            <DayTab x={x + 111} y={22} day={track.day} />
            <Wrapped
              x={x + 111}
              y={44}
              text={track.evidence}
              width={track.evidence.length > 66 ? 44 : 34}
              size={track.evidence.length > 66 ? 9.5 : 11.5}
              fill={track.day === 'tomorrow' ? '#eaf5ff' : ink}
            />
            <ellipse
              cx={x + 66}
              cy={114}
              rx="40"
              ry="6"
              fill="#0b1b28"
              opacity="0.16"
            />
            {(view.supported || view.solved) && (
              <g>
                <rect
                  x={x + 26}
                  y="65"
                  width="80"
                  height="52"
                  rx="9"
                  fill="none"
                  stroke={view.solved ? good : gold}
                  strokeWidth="2.6"
                  strokeDasharray="6 5"
                  className="rg-pulse"
                />
                {(track.plural ? [-9, 9] : [0]).map((dx) => (
                  <circle
                    key={dx}
                    cx={x + 66 + dx}
                    cy={65}
                    r="4.5"
                    fill={gold}
                    stroke="#b97e14"
                    strokeWidth="1.4"
                  />
                ))}
              </g>
            )}
            <Prop kind={track.prop} x={x + 66} y={90} s={0.95} />
            <Robot
              team={track.doer}
              x={x + 168}
              y={112}
              s={0.72}
              flip
              pose="carry"
              mood={view.solved ? 'happy' : 'normal'}
              nameplate
              celebrate={view.solved}
            />
            {view.solved && <Confetti x={x + 16} y={14} width={190} />}
          </EvidencePanel>
        );
      })}
      <DeskPanel id={id} solved={view.solved}>
        <DeskHeader
          solved={view.solved}
          tested={view.tested}
          note={
            view.solved
              ? 'Both tracks locked in!'
              : view.supported
                ? 'Sample tiles: was · were · will be'
                : view.tested
                  ? 'The gears paused at the lit word.'
                  : 'Tap a gear tile to change it.'
          }
        />
        {data.tracks.map((track, i) => {
          const y = 178 + i * 42;
          return (
            <g key={track.subject}>
              <text
                x="26"
                y={y - 6}
                fontSize="10.5"
                fontWeight="800"
                letterSpacing="0.8"
                fill="#aebdd4"
              >
                {`TRACK ${i + 1} · ${track.day.toUpperCase()}`}
              </text>
              <ChipsRow
                x={24}
                y={y}
                width={400}
                items={[
                  { text: track.subject, state: 'fixed' },
                  {
                    text: String(setup[`t${i + 1}Helper`]),
                    state: chipState(view, `t${i + 1}Helper`),
                    onClick: view.cycle(
                      `t${i + 1}Helper`,
                      ['was', 'were', 'will be'],
                      setup[`t${i + 1}Helper`],
                    ),
                  },
                  {
                    text: String(setup[`t${i + 1}Form`]),
                    state: chipState(view, `t${i + 1}Form`),
                    onClick: view.cycle(
                      `t${i + 1}Form`,
                      track.forms,
                      setup[`t${i + 1}Form`],
                    ),
                  },
                  { text: `by ${TEAMS[track.doer].doer}`, state: 'fixed' },
                ]}
              />
              <Gear x={448} y={y + 13} r={12} colour={i === 0 ? gold : teal} />
            </g>
          );
        })}
        {view.solved && <Confetti x={40} y={204} width={400} />}
      </DeskPanel>
    </g>
  );
}

/* ---------- Handover: follow the prop ---------- */

function HandoverScene({
  id,
  data,
  setup,
  view,
}: {
  id: string;
  data: HandoverData;
  setup: Setup;
  view: View;
}) {
  const doer = teamOf(setup.doer);
  const wrongEvent = view.tested && view.faultKey === 'event';
  return (
    <g>
      {data.events.map((event, i) => {
        const x = 12 + i * 234;
        const propKind = event.prop.replace(/^the /, '');
        return (
          <EvidencePanel
            key={event.evidence}
            id={id}
            x={x}
            y={8}
            w={222}
            h={126}
            day={event.day}
            highlight={
              wrongEvent && i !== data.target
                ? 'amber'
                : view.supported && i === data.target
                  ? 'gold'
                  : null
            }
          >
            <DayTab x={x + 122} y={22} day={event.day} />
            <circle
              cx={x + 20}
              cy="22"
              r="11"
              fill={ink}
              stroke={cream}
              strokeWidth="1.6"
            />
            <text
              x={x + 20}
              y="26.5"
              textAnchor="middle"
              fontSize="12"
              fontWeight="900"
              fill="#fff"
            >
              {i + 1}
            </text>
            <Wrapped
              x={x + 111}
              y={44}
              text={event.evidence}
              width={event.evidence.length > 66 ? 44 : 35}
              size={event.evidence.length > 66 ? 9.5 : 11.5}
              fill={event.day === 'tomorrow' ? '#eaf5ff' : ink}
            />
            {event.scene === 'hang-banners' && (
              <FinishGate x={x + 166} y={116} s={0.62} banner />
            )}
            {event.scene === 'bring-sign' && (
              <FinishGate x={x + 184} y={116} s={0.58} />
            )}
            {event.scene === 'carry-crate' && (
              <Prop kind="cart" x={x + 158} y={102} s={0.9} />
            )}
            <ellipse
              cx={x + 158}
              cy={114}
              rx="38"
              ry="5.5"
              fill="#0b1b28"
              opacity="0.16"
            />
            {(view.supported || view.solved) && (
              <rect
                x={x + 118}
                y="65"
                width="80"
                height="52"
                rx="9"
                fill="none"
                stroke={view.solved ? good : gold}
                strokeWidth="2.6"
                strokeDasharray="6 5"
                className="rg-pulse"
              />
            )}
            <Prop
              kind={propKind}
              x={x + 158}
              y={event.scene === 'carry-crate' ? 78 : 88}
              s={0.92}
            />
            {(event.scene === 'draw-map' || event.scene === 'draw-sign') && (
              <Prop kind="pencil" x={x + 116} y={72} s={0.8} />
            )}
            {event.scene === 'hang-banners' && (
              <Prop kind="ladder" x={x + 108} y={92} s={0.85} />
            )}
            <Robot
              team={event.doer}
              x={x + 58}
              y={112}
              s={0.74}
              pose={
                event.scene.startsWith('draw')
                  ? 'draw'
                  : event.scene.startsWith('carry') ||
                      event.scene.startsWith('bring')
                    ? 'carry'
                    : 'hold'
              }
              mood={view.solved ? 'happy' : 'normal'}
              nameplate
              celebrate={view.solved}
            />
            {wrongEvent && i !== data.target && (
              <Tab
                x={x + 158}
                y={126}
                text="Other event"
                fill="#b95e14"
                size={10.5}
                padding={6}
              />
            )}
            {view.solved && i === data.target && (
              <Confetti x={x + 16} y={14} width={190} />
            )}
          </EvidencePanel>
        );
      })}
      <DeskPanel id={id} solved={view.solved}>
        <DeskHeader
          helper={setup.helper}
          solved={view.solved}
          tested={view.tested}
          note={
            view.solved
              ? 'Caption locked in!'
              : wrongEvent
                ? 'True caption — wrong event.'
                : view.tested
                  ? 'The replay paused at the lit word.'
                  : 'Tap a tile to change it.'
          }
        />
        {wrongEvent && (
          <rect
            x="30"
            y="169"
            width="420"
            height="49"
            rx="12"
            fill="none"
            stroke="#ff9d5c"
            strokeWidth="2.6"
            strokeDasharray="7 5"
            className="rg-pulse"
          />
        )}
        <ChipsRow
          x={24}
          y={184}
          width={432}
          items={[
            {
              text: cap(String(setup.prop)),
              state: chipState(view, 'prop'),
              slot: 'item',
              onClick: view.cycle('prop', data.props, setup.prop),
            },
            {
              text: String(setup.helper),
              state: chipState(view, 'helper'),
              slot: 'helper',
              onClick: view.cycle(
                'helper',
                ['was', 'were', 'will be'],
                setup.helper,
              ),
            },
            {
              text: String(setup.action),
              state: chipState(view, 'action'),
              slot: 'action',
              onClick: view.cycle('action', data.actions, setup.action),
            },
            { text: 'by', state: 'fixed' },
            {
              text: TEAMS[doer].doer,
              state: chipState(view, 'doer'),
              slot: 'doer',
              onClick: view.cycle('doer', ['zip', 'moss', 'twins'], setup.doer),
            },
          ]}
        />
        <path
          d="M28 248 H452"
          stroke="#3d5480"
          strokeWidth="3"
          strokeDasharray="12 9"
        />
        <Robot
          team={doer}
          x={104}
          y={247}
          s={0.62}
          pose="carry"
          mood={view.solved ? 'happy' : 'normal'}
          celebrate={view.solved}
        />
        <ReplayArrow x1={140} x2={252} y={228} />
        <ellipse
          cx="300"
          cy="248"
          rx="44"
          ry="5"
          fill={gold}
          opacity={view.solved ? 0.55 : 0.22}
        />
        <Prop
          kind={String(setup.prop).replace(/^the /, '')}
          x={300}
          y={228}
          s={0.72}
        />
        <FinishGate x={416} y={248} s={0.52} banner={view.solved} />
        {view.solved && <Confetti x={40} y={204} width={400} />}
      </DeskPanel>
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('robot');
  const data: RobotData = robotData(props.level);
  const solved = props.outcome === 'solved';
  const tested = wasTested(props.outcome) && !solved;
  const view: View = {
    solved,
    tested,
    supported: props.supported ?? false,
    faultKey: tested ? (faultFor(props.level, props.setup)?.key ?? null) : null,
    cycle: (key, options, current) =>
      solved
        ? undefined
        : () => {
            const at = options.indexOf(String(current));
            props.onSet(key, options[(at + 1) % options.length]);
          },
  };
  return (
    <Arena id={id}>
      {data.mode === 'camera' && (
        <CameraScene id={id} data={data} setup={props.setup} view={view} />
      )}
      {data.mode === 'gears' && (
        <GearsScene id={id} data={data} setup={props.setup} view={view} />
      )}
      {data.mode === 'handover' && (
        <HandoverScene id={id} data={data} setup={props.setup} view={view} />
      )}
    </Arena>
  );
}

/* ---------- 3D: the miniature arena under floodlights ---------- */

const FLOOR = -0.85;

function robot3(team: TeamId, solved: boolean): Solid[] {
  const c = TEAM_COLOURS[team];
  const eye = (x: number, y: number, z: number): Solid =>
    ball3([x, y, z], 0.045, '#8ff2d2', { glow: 0.9 });
  if (team === 'zip') {
    return [
      {
        shape: 'capsule',
        at: [0, 0.42, 0],
        size: [0.42, 0.72, 0.38],
        color: c.body,
        rough: 0.42,
      },
      box3([0, 0.3, 0.19], [0.24, 0.2, 0.04], cream, { rough: 0.5 }),
      box3([0, 0.58, 0.18], [0.3, 0.17, 0.05], '#17324a', { rough: 0.25 }),
      eye(-0.07, 0.6, 0.215),
      eye(0.07, 0.6, 0.215),
      stick([0, 0.78, 0], [0, 0.94, 0], 0.025, c.dark, { metal: true }),
      ball3([0, 0.99, 0], 0.09, c.accent, { glow: solved ? 1.2 : 0.55 }),
      stick(
        [-0.2, 0.48, 0],
        [-0.38, solved ? 0.72 : 0.34, 0.08],
        0.055,
        c.dark,
      ),
      stick([0.2, 0.48, 0], [0.38, solved ? 0.72 : 0.4, 0.08], 0.055, c.dark),
      ball3([-0.4, solved ? 0.75 : 0.33, 0.09], 0.09, cream),
      ball3([0.4, solved ? 0.75 : 0.41, 0.09], 0.09, cream),
      disc3([-0.17, 0.11, 0.05], 0.23, 0.07, '#26384c', { turn: [0, 90, 0] }),
      disc3([0.17, 0.11, 0.05], 0.23, 0.07, '#26384c', { turn: [0, 90, 0] }),
      disc3([0, 0.06, 0.2], 0.13, 0.05, '#26384c', { turn: [0, 90, 0] }),
      disc3([-0.17, 0.11, 0.09], 0.09, 0.03, '#d9e4ef', { turn: [0, 90, 0] }),
      disc3([0.17, 0.11, 0.09], 0.09, 0.03, '#d9e4ef', { turn: [0, 90, 0] }),
    ];
  }
  if (team === 'moss') {
    return [
      box3([0, 0.14, 0], [0.62, 0.26, 0.44], '#33475e', { rough: 0.7 }),
      ...[-0.2, 0, 0.2].map((wx) =>
        disc3([wx, 0.14, 0.23], 0.17, 0.04, '#1d2c3f', { turn: [0, 90, 0] }),
      ),
      ...[-0.2, 0, 0.2].map((wx) =>
        disc3([wx, 0.14, 0.26], 0.07, 0.03, '#c9d8e8', { turn: [0, 90, 0] }),
      ),
      box3([0, 0.55, 0], [0.54, 0.52, 0.42], c.body, { rough: 0.55 }),
      box3([0, 0.66, 0.215], [0.34, 0.18, 0.04], '#17324a', { rough: 0.25 }),
      eye(-0.08, 0.68, 0.245),
      eye(0.08, 0.68, 0.245),
      box3([0, 0.42, 0.215], [0.26, 0.12, 0.03], cream),
      ball3([-0.2, 0.78, 0.12], 0.11, c.dark, { rough: 0.9 }),
      ball3([0.21, 0.38, 0.18], 0.09, c.accent, { rough: 0.8 }),
      stick([0, 0.82, 0], [-0.05, 0.98, 0], 0.03, c.dark),
      ball3([-0.13, 1.0, 0], 0.14, '#8fce6e', { rough: 0.8 }),
      ball3([0.05, 1.04, 0], 0.13, '#a8dd8a', { rough: 0.8 }),
      stick(
        [-0.27, 0.58, 0],
        [-0.45, solved ? 0.82 : 0.42, 0.08],
        0.06,
        c.dark,
      ),
      stick([0.27, 0.58, 0], [0.45, solved ? 0.82 : 0.48, 0.08], 0.06, c.dark),
      ball3([-0.47, solved ? 0.85 : 0.41, 0.09], 0.1, cream),
      ball3([0.47, solved ? 0.85 : 0.49, 0.09], 0.1, cream),
    ];
  }
  const twin = (tx: number, colour: string, accent: string): Solid[] => [
    {
      shape: 'capsule',
      at: [tx, 0.36, 0],
      size: [0.32, 0.58, 0.3],
      color: colour,
      rough: 0.45,
    },
    box3([tx, 0.48, 0.15], [0.22, 0.14, 0.04], '#17324a', { rough: 0.25 }),
    eye(tx - 0.055, 0.5, 0.18),
    eye(tx + 0.055, 0.5, 0.18),
    ball3([tx, 0.3, 0.16], 0.08, accent, { glow: 0.5 }),
    stick([tx, 0.66, 0], [tx, 0.8, 0], 0.02, c.dark, { metal: true }),
    ball3([tx, 0.84, 0], 0.075, accent, { glow: solved ? 1 : 0.45 }),
    stick(
      [tx + (tx < 0 ? -0.16 : 0.16), 0.42, 0],
      [tx + (tx < 0 ? -0.3 : 0.3), solved ? 0.64 : 0.3, 0.06],
      0.045,
      c.dark,
    ),
    disc3([tx, 0.09, 0.04], 0.19, 0.06, '#26384c', { turn: [0, 90, 0] }),
    disc3([tx, 0.09, 0.08], 0.08, 0.03, '#d9e4ef', { turn: [0, 90, 0] }),
  ];
  return [
    ...twin(-0.24, c.body, c.accent),
    ...twin(0.24, '#f2a7c3', '#ffe9b8'),
    ...rope(
      [-0.24, 0.34, -0.14],
      [0.24, 0.34, -0.14],
      0.09,
      0.02,
      '#5b7189',
      5,
    ),
  ];
}

function prop3(kind: string, at: V3, s = 1): Solid[] {
  const [x, y, z] = at;
  const local: Solid[] = (() => {
    switch (kind) {
      case 'flags':
      case 'flag':
        return [
          stick([-0.12, 0, 0], [-0.12, 0.52, 0], 0.025, '#7a5a33'),
          triangle([-0.12, 0.52, 0], 0.3, 0.2, coral, -90),
          stick([0.16, 0, -0.05], [0.16, 0.44, -0.05], 0.025, '#7a5a33'),
          triangle([0.16, 0.44, -0.05], 0.26, 0.17, teal, -90),
        ];
      case 'rope':
        return [
          {
            shape: 'torus',
            at: [0, 0.05, 0],
            size: [0.42, 0.09, 0.42],
            color: '#c98f4e',
            rough: 0.9,
          },
          {
            shape: 'torus',
            at: [0, 0.13, 0],
            size: [0.32, 0.08, 0.32],
            color: '#a8743a',
            rough: 0.9,
          },
        ];
      case 'cup':
        return [
          disc3([0, 0.3, 0], 0.34, 0.34, gold, {
            taper: 0.62,
            metal: true,
            rough: 0.3,
          }),
          {
            shape: 'torus',
            at: [-0.2, 0.32, 0],
            size: [0.18, 0.035, 0.18],
            color: '#b97e14',
            metal: true,
            turn: [0, 0, 90],
          },
          {
            shape: 'torus',
            at: [0.2, 0.32, 0],
            size: [0.18, 0.035, 0.18],
            color: '#b97e14',
            metal: true,
            turn: [0, 0, 90],
          },
          disc3([0, 0.08, 0], 0.1, 0.14, '#b97e14', { metal: true }),
          box3([0, 0.02, 0], [0.3, 0.05, 0.22], '#7a5a33'),
        ];
      case 'ribbons':
      case 'badges':
      case 'medals':
        return [-0.18, 0, 0.18].flatMap((mx, i): Solid[] => [
          stick(
            [mx - 0.06, 0.44, 0],
            [mx, 0.22, 0],
            0.035,
            i === 1 ? coral : teal,
          ),
          stick(
            [mx + 0.06, 0.44, 0],
            [mx, 0.22, 0],
            0.035,
            i === 1 ? coral : teal,
          ),
          disc3([mx, 0.14, 0.02], 0.2, 0.035, gold, {
            turn: [0, 90, 0],
            metal: true,
            rough: 0.3,
          }),
          ball3([mx, 0.14, 0.05], 0.07, cream, { glow: 0.3 }),
        ]);
      case 'map':
      case 'list':
      case 'posters':
        return [
          box3([0, 0.24, 0], [0.46, 0.48, 0.03], '#fff8e6', {
            turn: [0, -12, 0],
            rough: 0.85,
          }),
          box3([-0.02, 0.3, 0.03], [0.3, 0.05, 0.02], coral, {
            turn: [0, -12, 0],
          }),
          box3([-0.02, 0.18, 0.03], [0.24, 0.05, 0.02], teal, {
            turn: [0, -12, 0],
          }),
          ball3([0.13, 0.4, 0.04], 0.07, miss),
        ];
      case 'cones':
        return [-0.2, 0.02, 0.22].flatMap((cx): Solid[] => [
          {
            shape: 'cone',
            at: [cx, 0.17, 0],
            size: [0.24, 0.34, 0.24],
            color: '#ff8c42',
            rough: 0.6,
          },
          disc3([cx, 0.16, 0], 0.17, 0.07, '#ffffff', { taper: 0.8 }),
          box3([cx, 0.02, 0], [0.28, 0.04, 0.28], '#c25e1e'),
        ]);
      case 'tickets':
        return [
          box3([-0.05, 0.16, 0], [0.52, 0.22, 0.03], '#ffe9b8', {
            turn: [-8, -14, 0],
          }),
          box3([0.06, 0.3, -0.04], [0.52, 0.22, 0.03], '#cdeffd', {
            turn: [6, -20, 0],
          }),
          ball3([0.16, 0.3, 0.02], 0.08, gold, { glow: 0.35 }),
        ];
      case 'ladder':
        return [
          stick([-0.16, 0, 0], [-0.1, 0.62, 0], 0.035, '#8a6d3b'),
          stick([0.16, 0, 0], [0.1, 0.62, 0], 0.035, '#8a6d3b'),
          ...[0.14, 0.3, 0.46].map((ry) =>
            stick(
              [-0.145 + ry * 0.1, ry, 0],
              [0.145 - ry * 0.1, ry, 0],
              0.028,
              '#c98f4e',
            ),
          ),
        ];
      case 'banners':
        return [
          ...rope([-0.34, 0.5, 0], [0.34, 0.5, 0], 0.08, 0.018, '#5b7189', 6),
          ...[-0.26, -0.13, 0, 0.13, 0.26].map((bx, i) =>
            pennant(
              [bx, 0.47 - Math.abs(bx) * 0.12, 0],
              0.13,
              [coral, gold, teal, '#9b8cf2', '#ff8fab'][i],
            ),
          ),
          box3([0, 0.14, 0], [0.58, 0.2, 0.03], cream),
          box3([0, 0.14, 0.025], [0.44, 0.05, 0.02], coral),
        ];
      case 'crate':
        return [
          box3([0, 0.22, 0], [0.52, 0.44, 0.44], '#3f7fbf', { rough: 0.65 }),
          box3([0, 0.22, 0.23], [0.54, 0.07, 0.03], '#26567f'),
          box3([0, 0.38, 0.23], [0.54, 0.07, 0.03], '#26567f'),
          box3([0, 0.06, 0.23], [0.54, 0.07, 0.03], '#26567f'),
          box3([0, 0.22, 0.24], [0.2, 0.16, 0.02], cream),
          ball3([0, 0.22, 0.26], 0.08, gold, { glow: 0.35 }),
        ];
      case 'tools':
        return [
          stick([-0.14, 0.02, 0], [0.08, 0.42, 0], 0.045, '#8a6d3b'),
          box3([0.14, 0.46, 0], [0.26, 0.12, 0.09], '#5b7189', { metal: true }),
          stick([0.18, 0.02, 0.06], [0.02, 0.34, 0.06], 0.04, coral),
          ball3([-0.02, 0.4, 0.06], 0.13, '#9db2c8', { metal: true }),
        ];
      case 'cart':
        return [
          box3([0, 0.28, 0], [0.58, 0.3, 0.4], '#7db8e8', { rough: 0.55 }),
          box3([0, 0.44, 0], [0.62, 0.05, 0.44], '#26567f'),
          stick([0.29, 0.36, 0], [0.46, 0.5, 0], 0.035, '#26567f'),
          disc3([-0.18, 0.08, 0.2], 0.17, 0.05, '#26384c', {
            turn: [0, 90, 0],
          }),
          disc3([0.18, 0.08, 0.2], 0.17, 0.05, '#26384c', { turn: [0, 90, 0] }),
        ];
      case 'sign':
        return [
          stick([-0.18, 0, 0], [-0.18, 0.34, 0], 0.04, '#7a5a33'),
          stick([0.18, 0, 0], [0.18, 0.34, 0], 0.04, '#7a5a33'),
          box3([0, 0.46, 0], [0.64, 0.34, 0.05], cream, { rough: 0.6 }),
          box3([0, 0.52, 0.035], [0.46, 0.06, 0.02], teal),
          box3([-0.06, 0.4, 0.035], [0.3, 0.06, 0.02], coral),
          triangle([0.18, 0.4, 0.04], 0.11, 0.11, coral, -90),
        ];
      default:
        return [ball3([0, 0.24, 0], 0.34, gold, { glow: 0.4, metal: true })];
    }
  })();
  return place(local, [x, y, z], 0, s);
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = robotData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [];

  /* arena floor, lanes and centre circle */
  solids.push(
    box3([0, FLOOR - 0.07, 0], [6.6, 0.14, 4.4], '#175e57', { rough: 0.8 }),
    box3([0, FLOOR + 0.005, 0], [5.6, 0.03, 3.4], '#1f7a6e', { rough: 0.75 }),
    ...ring3([0, 0.15], 1.05, FLOOR + 0.03, '#eaf5ff', {
      segments: 20,
      width: 0.045,
    }),
    disc3([0, FLOOR + 0.03, 0.15], 0.34, 0.02, gold, { glow: 0.25 }),
  );
  for (const lz of [-1.35, -0.75, 0.95, 1.5])
    solids.push(
      bar([-2.7, lz], [2.7, lz], FLOOR + 0.025, '#eaf5ff', {
        width: 0.05,
        height: 0.015,
      }),
    );

  /* tiered stands with a dotted crowd */
  const crowd = ['#ff8fab', '#ffd166', '#7db8e8', '#8ff2d2', '#f2a7c3'];
  for (let tier = 0; tier < 3; tier += 1) {
    const ty = FLOOR + 0.32 + tier * 0.34;
    const tz = -1.95 - tier * 0.34;
    solids.push(
      box3(
        [0, ty - 0.17, tz],
        [6.2, 0.34, 0.4],
        tier % 2 ? '#2b3a67' : '#33477c',
        { rough: 0.85 },
      ),
    );
    for (let i = 0; i < 15; i += 1)
      solids.push(
        ball3(
          [-2.8 + i * 0.4 + (tier % 2) * 0.14, ty + 0.1, tz + 0.08],
          0.15,
          crowd[(i + tier * 2) % crowd.length],
          { rough: 0.8 },
        ),
      );
  }

  /* floodlight towers */
  for (const fx of [-2.95, 2.95]) {
    solids.push(
      stick([fx, FLOOR, -1.5], [fx, FLOOR + 2.5, -1.5], 0.07, '#3d5480', {
        metal: true,
      }),
      box3([fx, FLOOR + 2.62, -1.5], [0.62, 0.34, 0.12], '#26384c', {
        metal: true,
      }),
    );
    for (const dx of [-0.19, 0, 0.19])
      solids.push(
        disc3([fx + dx, FLOOR + 2.62, -1.42], 0.15, 0.04, '#fff3c4', {
          turn: [0, 90, 0],
          glow: 1.4,
        }),
      );
  }

  /* finish gate with bunting, behind the action */
  const gateZ = -1.15;
  solids.push(
    stick(
      [-1.55, FLOOR, gateZ],
      [-1.55, FLOOR + 1.85, gateZ],
      0.07,
      '#5b7189',
      { metal: true },
    ),
    stick([1.55, FLOOR, gateZ], [1.55, FLOOR + 1.85, gateZ], 0.07, '#5b7189', {
      metal: true,
    }),
    bar([-1.55, gateZ], [1.55, gateZ], FLOOR + 1.85, '#5b7189', {
      width: 0.07,
      height: 0.07,
      metal: true,
    }),
    box3(
      [0, FLOOR + 1.58, gateZ],
      [2.5, 0.34, 0.05],
      solved ? '#d9f2e2' : cream,
      { rough: 0.6 },
    ),
    box3([0, FLOOR + 1.58, gateZ + 0.04], [1.9, 0.09, 0.02], coral),
    ball3([-1.55, FLOOR + 1.95, gateZ], 0.13, gold, { glow: 0.9 }),
    ball3([1.55, FLOOR + 1.95, gateZ], 0.13, gold, { glow: 0.9 }),
  );
  for (let i = 0; i < 7; i += 1)
    solids.push(
      pennant(
        [-1.35 + i * 0.45, FLOOR + 1.82, gateZ + 0.05],
        0.3,
        [coral, gold, teal, '#9b8cf2', '#ff8fab'][i % 5],
      ),
    );

  /* the teams and props, arranged by the current caption */
  if (data.mode === 'camera') {
    const receiver = teamOf(setup.receiver);
    const doer = teamOf(setup.doer);
    solids.push(
      ...ring3([0.55, 0.35], 0.62, FLOOR + 0.035, gold, {
        segments: 16,
        width: 0.05,
        glow: solved ? 0.7 : 0.25,
      }),
      ...place(robot3(doer, solved), [-1.2, FLOOR, 0.35], 18),
      ...place(
        robot3(receiver, solved),
        [0.55, FLOOR, 0.35],
        receiver === doer ? -160 : -14,
      ),
      ...place(robot3(data.bystander, false), [1.95, FLOOR, -0.55], -24, 0.8),
    );
    if (receiver !== doer)
      solids.push(
        ...rope(
          [-0.75, FLOOR + 0.42, 0.42],
          [0.12, FLOOR + 0.4, 0.42],
          0.1,
          0.025,
          gold,
          6,
        ),
      );
  } else if (data.mode === 'gears') {
    data.tracks.forEach((track, i) => {
      const px = i === 0 ? -1.15 : 1.15;
      solids.push(
        disc3(
          [px, FLOOR + 0.2, 0.3],
          0.95,
          0.4,
          track.day === 'tomorrow' ? blueprint : '#8a6d3b',
          { rough: 0.6 },
        ),
        disc3(
          [px, FLOOR + 0.42, 0.3],
          1.02,
          0.06,
          track.day === 'tomorrow' ? '#9fd0ff' : gold,
          { glow: 0.2 },
        ),
        ...prop3(track.prop, [px, FLOOR + 0.45, 0.3], 1.05),
        ...place(
          robot3(track.doer, solved),
          [px + (i === 0 ? -0.95 : 0.95), FLOOR, -0.35],
          i === 0 ? 24 : -24,
          0.85,
        ),
      );
    });
  } else {
    const doer = teamOf(setup.doer);
    const propKind = String(setup.prop).replace(/^the /, '');
    solids.push(
      disc3([0.45, FLOOR + 0.18, 0.35], 1.0, 0.36, '#33477c', { rough: 0.6 }),
      disc3([0.45, FLOOR + 0.39, 0.35], 1.06, 0.06, gold, {
        glow: solved ? 0.6 : 0.2,
      }),
      ...prop3(propKind, [0.45, FLOOR + 0.42, 0.35], 1.15),
      ...place(robot3(doer, solved), [-1.15, FLOOR, 0.35], 18),
      ...place(
        robot3(data.events[1 - data.target].doer, false),
        [2.0, FLOOR, -0.5],
        -24,
        0.8,
      ),
    );
  }

  /* broadcast caption desk in front, tiles lit by the verdict */
  const tiles = captions(data, setup).length + 3;
  solids.push(
    box3([0, FLOOR + 0.16, 1.72], [3.1, 0.34, 0.42], desk, { rough: 0.5 }),
    box3([0, FLOOR + 0.36, 1.66], [3.2, 0.06, 0.52], '#26384c', {
      metal: true,
    }),
  );
  for (let i = 0; i < tiles; i += 1)
    solids.push(
      box3(
        [-1.25 + i * (2.5 / Math.max(1, tiles - 1)), FLOOR + 0.42, 1.62],
        [0.34, 0.05, 0.24],
        solved
          ? good
          : outcome === 'try-again' && i === tiles - 1
            ? miss
            : cream,
        { glow: solved ? 0.55 : 0.15 },
      ),
    );

  if (solved)
    for (let i = 0; i < 18; i += 1)
      solids.push(
        box3(
          [
            -2 + ((i * 47) % 40) / 10,
            FLOOR + 1.5 + ((i * 29) % 10) / 12,
            0.5 - (i % 3) * 0.4,
          ],
          [0.09, 0.03, 0.05],
          crowd[i % crowd.length],
          { turn: [i * 37, i * 21, 0], glow: 0.35 },
        ),
      );

  return {
    solids,
    focus: [0, FLOOR + 0.85, -0.15],
    distance: 5.4,
    sky: '#141d38',
    horizon: '#2c3e6e',
    lighting: 'stage',
    shadowSpan: 3.6,
    sun: [2.5, 5, 3.5],
    lamps: [
      { at: [-2.9, FLOOR + 2.6, -1.2], color: '#fff3c4', power: 2.6, reach: 7 },
      { at: [2.9, FLOOR + 2.6, -1.2], color: '#ffe8bc', power: 2.6, reach: 7 },
      { at: [0, FLOOR + 1.8, 1.6], color: '#bfe0ff', power: 1.1, reach: 5 },
    ],
  };
}
