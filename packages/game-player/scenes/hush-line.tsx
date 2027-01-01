import { minus } from '@studytomy/game-engine/words';
import { deepen } from '../contrast';
import { useEffect, useState, type ReactNode } from 'react';
import {
  MOTION_LABEL,
  MOTION_VALUE,
  facingPole,
  hushData,
  markOf,
  pulse,
  stripFinalGap,
  stripGaps,
  stripMarks,
  type HushData,
  type Mark,
  type Motion,
  type Pole,
} from '@studytomy/game-engine/hush-line';
import type { Model3D, Solid } from '../three-d/model';
import {
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { place, stick, table } from './grade7-props';

/*
 * The Hush Line: a magnet and coil on carriage tracks in a lamplit reading
 * room. Motion arrows live on the tracks; pulse marks live on a separate
 * embossed paper ribbon. A flat mark made during movement is a pressed blank,
 * quite different from the meter resting at zero after a slot. The result
 * strip only embosses when the pupil sends it.
 */

const ink = '#2a1f16';
const paper = '#f6ecd8';
const brass = '#b7862f';
const copper = '#c46a35';
const northRed = '#c0392b';
const southBlue = '#2e5f9e';
const teal = '#2f7d74';
const coral = '#c2410c';
const wood = '#7a5230';
const darkWood = '#4a3220';
const amberLamp = '#ffb84d';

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

function Juni({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="36" rx="13" ry="3.5" fill="#000" opacity="0.3" />
      <path d="M-9 36 L-6 8 L6 8 L10 36 Z" fill="#31556b" />
      <path d="M-6 8 L6 8 L7 22 L-7 22 Z" fill="#3d6a84" />
      <path
        d="M-7 12 q-10 4 -13 12"
        stroke="#31556b"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M7 12 q9 6 10 14"
        stroke="#31556b"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="0" cy="0" r="7.5" fill="#8a5a3b" />
      <path
        d="M-8 1 a8 8 0 0 1 16 0 l1 9 q-3 -6 -5 -7 l-8 0 q-2 1 -5 7 Z"
        fill="#17110c"
      />
      <rect
        x="-13"
        y="20"
        width="17"
        height="13"
        rx="1.5"
        fill={paper}
        stroke={brass}
        strokeWidth="1.4"
        transform="rotate(-8 -4 26)"
      />
      <path
        d="M-11 24 q5 -3 11 0 M-11 28 q5 -3 11 0"
        stroke="#b09a72"
        strokeWidth="1.2"
        fill="none"
      />
      {lit && <circle cx="17" cy="27" r="9" fill="#ffd166" opacity="0.35" />}
      <circle
        cx="17"
        cy="27"
        r="3.6"
        fill={lit ? '#ffd166' : '#c9a35c'}
        stroke="#8a5a1d"
      />
    </g>
  );
}

function Bookcase({
  x,
  y,
  w,
  h,
  seed,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  seed: number;
}) {
  const spine = [
    '#8c4a4a',
    '#3f6b5a',
    '#b7862f',
    '#4a5a8c',
    '#7a4a6e',
    '#a85f35',
    '#5a7d3a',
  ];
  const rows = Math.floor(h / 34);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} fill={darkWood} />
      <rect x="3" y="3" width={w - 6} height={h - 6} fill="#33220f" />
      {list(rows).map((row) => (
        <g key={row}>
          {list(Math.floor((w - 12) / 9)).map((i) => {
            const bh = 20 + ((seed + row * 7 + i * 5) % 8);
            return (
              <rect
                key={i}
                x={6 + i * 9}
                y={6 + row * 34 + (26 - bh)}
                width="6.5"
                height={bh}
                rx="1"
                fill={spine[(seed + row * 3 + i) % spine.length]}
                opacity="0.92"
              />
            );
          })}
          <rect
            x="3"
            y={34 + row * 34 - 3}
            width={w - 6}
            height="4"
            fill={wood}
          />
        </g>
      ))}
    </g>
  );
}

function Backdrop({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d2c1e" />
          <stop offset="0.6" stopColor="#5a4230" />
          <stop offset="1" stopColor="#6e5138" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`}>
          <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.85" />
          <stop offset="0.55" stopColor="#ffd166" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-desk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a6b3f" />
          <stop offset="1" stopColor="#6e4a28" />
        </linearGradient>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf6e3" />
          <stop offset="1" stopColor="#eadfc2" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-wall)`} />
      <Bookcase x={6} y={8} w={86} h={168} seed={2} />
      <Bookcase x={388} y={8} w={86} h={168} seed={5} />
      <Bookcase x={196} y={2} w={88} h={66} seed={9} />
      {/* Arched window glow behind the desk */}
      <path
        d="M206 150 L206 74 Q240 44 274 74 L274 150 Z"
        fill="#2c3e57"
        opacity="0.85"
      />
      <path
        d="M206 150 L206 74 Q240 44 274 74 L274 150"
        fill="none"
        stroke={brass}
        strokeWidth="3"
      />
      <path
        d="M240 58 L240 150 M206 104 L274 104"
        stroke={brass}
        strokeWidth="1.8"
        opacity="0.8"
      />
      <circle cx="256" cy="82" r="7" fill="#f2e3ac" opacity="0.9" />
      {/* Balcony rail */}
      <rect x="384" y="150" width="94" height="6" fill={darkWood} />
      {list(9).map((i) => (
        <rect
          key={i}
          x={390 + i * 10.5}
          y="156"
          width="3.4"
          height="22"
          fill={darkWood}
        />
      ))}
      <ellipse cx="240" cy="118" rx="215" ry="104" fill={`url(#${id}-lamp)`} />
      {/* The messaging desk */}
      <path d="M52 260 L66 196 L414 196 L428 260 Z" fill={`url(#${id}-desk)`} />
      <rect
        x="58"
        y="188"
        width="364"
        height="12"
        rx="4"
        fill="#a97a48"
        stroke={darkWood}
        strokeWidth="1.6"
      />
      <path
        d="M78 214 h324 M92 234 h296"
        stroke="#5a3d20"
        strokeWidth="2"
        opacity="0.55"
      />
      {children}
    </>
  );
}

/** Bar magnet with the facing pole on the right, labelled N or S. */
function Magnet({
  x,
  y,
  pole,
  ghost = false,
}: {
  x: number;
  y: number;
  pole: Pole;
  ghost?: boolean;
}) {
  const facing = pole === 'north' ? northRed : southBlue;
  const far = pole === 'north' ? southBlue : northRed;
  return (
    <g transform={`translate(${x} ${y})`} opacity={ghost ? 0.4 : 1}>
      {!ghost && (
        <ellipse cx="0" cy="24" rx="34" ry="5" fill="#000" opacity="0.28" />
      )}
      <rect
        x="-34"
        y="-17"
        width="34"
        height="34"
        rx="4"
        fill={far}
        stroke="#1d1410"
        strokeWidth="1.8"
      />
      <rect
        x="0"
        y="-17"
        width="34"
        height="34"
        rx="4"
        fill={facing}
        stroke="#1d1410"
        strokeWidth="1.8"
      />
      <rect
        x="-34"
        y="-17"
        width="68"
        height="10"
        rx="4"
        fill="#ffffff"
        opacity="0.22"
      />
      <text
        x="-17"
        y="6"
        textAnchor="middle"
        fontSize="17"
        fontWeight="800"
        fill="#fff"
      >
        {pole === 'north' ? 'S' : 'N'}
      </text>
      <text
        x="17"
        y="6"
        textAnchor="middle"
        fontSize="17"
        fontWeight="800"
        fill="#fff"
      >
        {pole === 'north' ? 'N' : 'S'}
      </text>
      {/* Field arcs from the facing tip */}
      {!ghost &&
        [-12, 0, 12].map((dy) => (
          <path
            key={dy}
            d={`M36 ${dy} q16 ${dy * 0.4} 26 0`}
            fill="none"
            stroke={facing}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            opacity="0.75"
          />
        ))}
      <rect
        x="-26"
        y="17"
        width="52"
        height="7"
        rx="3"
        fill={brass}
        stroke="#6e5320"
      />
      <circle
        cx="-16"
        cy="27"
        r="5"
        fill="#33220f"
        stroke={brass}
        strokeWidth="1.6"
      />
      <circle
        cx="16"
        cy="27"
        r="5"
        fill="#33220f"
        stroke={brass}
        strokeWidth="1.6"
      />
    </g>
  );
}

/** Coaxial coil: copper windings around a core, on its carriage. */
function Coil({
  x,
  y,
  groups = 1,
  ghost = false,
}: {
  x: number;
  y: number;
  groups?: number;
  ghost?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={ghost ? 0.4 : 1}>
      {!ghost && (
        <ellipse cx="0" cy="24" rx="32" ry="5" fill="#000" opacity="0.28" />
      )}
      <rect
        x="-30"
        y="-9"
        width="60"
        height="18"
        rx="8"
        fill="#5a4632"
        stroke="#33220f"
        strokeWidth="1.6"
      />
      {list(groups * 4).map((i) => {
        const cx = -24 + i * (48 / Math.max(1, groups * 4 - 1 || 1));
        return (
          <ellipse
            key={i}
            cx={groups * 4 === 1 ? 0 : cx}
            cy="0"
            rx="5.5"
            ry="19"
            fill="none"
            stroke={copper}
            strokeWidth="3.4"
          />
        );
      })}
      {list(groups * 4).map((i) => {
        const cx = -24 + i * (48 / Math.max(1, groups * 4 - 1 || 1));
        return (
          <ellipse
            key={`h${i}`}
            cx={groups * 4 === 1 ? 0 : cx}
            cy="-8"
            rx="4"
            ry="9"
            fill="none"
            stroke="#eda06a"
            strokeWidth="1.4"
            opacity="0.8"
          />
        );
      })}
      <rect
        x="-26"
        y="17"
        width="52"
        height="7"
        rx="3"
        fill={brass}
        stroke="#6e5320"
      />
      <circle
        cx="-16"
        cy="27"
        r="5"
        fill="#33220f"
        stroke={brass}
        strokeWidth="1.6"
      />
      <circle
        cx="16"
        cy="27"
        r="5"
        fill="#33220f"
        stroke={brass}
        strokeWidth="1.6"
      />
    </g>
  );
}

function Track({ y }: { y: number }) {
  return (
    <g>
      <rect x="86" y={y} width="308" height="7" rx="3.5" fill="#33220f" />
      <rect
        x="86"
        y={y}
        width="308"
        height="2.6"
        rx="1.3"
        fill={brass}
        opacity="0.85"
      />
      {list(15).map((i) => (
        <rect
          key={i}
          x={94 + i * 21}
          y={y + 7}
          width="9"
          height="4.5"
          rx="1.5"
          fill={darkWood}
        />
      ))}
    </g>
  );
}

function MotionArrow({
  x,
  y,
  motion,
  color = teal,
}: {
  x: number;
  y: number;
  motion: Motion;
  color?: string;
}) {
  if (motion === 'hold')
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r="9" fill={paper} stroke={color} strokeWidth="2.2" />
        <path
          d="M-4.5 -4.5 h9 M-4.5 4.5 h9"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
    );
  const dir = motion === 'right' ? 1 : -1;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <path
        d="M-16 -5 L4 -5 L4 -12 L18 0 L4 12 L4 5 L-16 5 Z"
        fill={color}
        stroke="#173d38"
        strokeWidth="1.4"
      />
    </g>
  );
}

/** Three tappable motion buttons. */
function MotionButtons({
  x,
  y,
  value,
  onPick,
  small = false,
}: {
  x: number;
  y: number;
  value: Motion;
  onPick: (motion: Motion) => void;
  small?: boolean;
}) {
  const motions: Motion[] = ['left', 'hold', 'right'];
  const w = small ? 34 : 40;
  return (
    <g transform={`translate(${x} ${y})`}>
      {motions.map((motion, i) => {
        const active = value === motion;
        return (
          <g key={motion} transform={`translate(${(i - 1) * (w + 4)} 0)`}>
            <rect
              x={-w / 2}
              y="-13"
              width={w}
              height="26"
              rx="7"
              fill={active ? teal : paper}
              stroke={active ? '#173d38' : brass}
              strokeWidth="1.8"
            />
            <text
              y="4"
              textAnchor="middle"
              fontSize={small ? 9.5 : 11}
              fontWeight="800"
              fill={active ? '#fff' : ink}
            >
              {MOTION_LABEL[motion]}
            </text>
            <rect
              className="ls-game-touch"
              x={-w / 2 - 2}
              y="-16"
              width={w + 4}
              height="32"
              fill="transparent"
              onClick={() => onPick(motion)}
            />
          </g>
        );
      })}
    </g>
  );
}

/** One embossed mark: raised triangle, pressed blank, or sunken dip. */
function MarkGlyph({
  x,
  y,
  mark,
  size = 15,
  faded = false,
}: {
  x: number;
  y: number;
  mark: Mark;
  size?: number;
  faded?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={faded ? 0.45 : 1}>
      {mark === 'up' && (
        <g>
          <path
            d={`M${-size * 0.72} ${size * 0.62 + 2.4} L0 ${-size * 0.78 + 2.4} L${size * 0.72} ${size * 0.62 + 2.4} Z`}
            fill="#b09a72"
          />
          <path
            d={`M${-size * 0.72} ${size * 0.62} L0 ${-size * 0.78} L${size * 0.72} ${size * 0.62} Z`}
            fill="#fffdf4"
            stroke="#8a744a"
            strokeWidth="1.6"
          />
          <path
            d={`M0 ${-size * 0.78} L${size * 0.72} ${size * 0.62} L0 ${size * 0.62} Z`}
            fill="#e8d9b8"
            opacity="0.85"
          />
        </g>
      )}
      {mark === 'down' && (
        <g>
          <path
            d={`M${-size * 0.72} ${-size * 0.62} L0 ${size * 0.78} L${size * 0.72} ${-size * 0.62} Z`}
            fill="#c9b489"
            stroke="#8a744a"
            strokeWidth="1.6"
          />
          <path
            d={`M${-size * 0.5} ${-size * 0.45} L0 ${size * 0.5} L${size * 0.5} ${-size * 0.45} Z`}
            fill="#a68d5c"
          />
          <path
            d={`M${-size * 0.72} ${-size * 0.62} L0 ${size * 0.78} L${-size * 0.2} ${-size * 0.62} Z`}
            fill="#8a744a"
            opacity="0.7"
          />
        </g>
      )}
      {mark === 'flat' && (
        <g>
          <rect
            x={-size * 0.85}
            y={-size * 0.42}
            width={size * 1.7}
            height={size * 0.84}
            rx="3"
            fill="#e2d2ac"
            stroke="#8a744a"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <line
            x1={-size * 0.62}
            y1="0"
            x2={size * 0.62}
            y2="0"
            stroke="#8a744a"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
}

/** A paper strip of three mark slots; blank slots are smooth and unpressed. */
function Strip({
  x,
  y,
  marks,
  label,
  highlight = -1,
}: {
  x: number;
  y: number;
  marks: readonly (Mark | null)[];
  label: string;
  highlight?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Shadow dx={3} dy={4} opacity={0.22}>
        <rect x="-78" y="-19" width="156" height="38" rx="5" />
      </Shadow>
      <rect
        x="-78"
        y="-19"
        width="156"
        height="38"
        rx="5"
        fill={paper}
        stroke={brass}
        strokeWidth="1.8"
      />
      {list(9).map((i) => (
        <circle key={i} cx={-70 + i * 17.5} cy="-14.5" r="1.5" fill="#c9b489" />
      ))}
      {marks.map((mark, i) => (
        <g key={i} transform={`translate(${(i - 1) * 50} 2)`}>
          <rect
            x="-21"
            y="-15"
            width="42"
            height="30"
            rx="4"
            fill={i === highlight ? '#ffe1d6' : '#f1e5c8'}
            stroke={i === highlight ? coral : '#c9b489'}
            strokeWidth={i === highlight ? 2.4 : 1.2}
          />
          {mark ? (
            <MarkGlyph x={0} y={0} mark={mark} size={13} />
          ) : (
            <path
              d="M-13 0 h26"
              stroke="#d8c69c"
              strokeWidth="2"
              strokeDasharray="3 4"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
      <Tab x={-112} y={0} text={label} fill={darkWood} size={9.5} />
    </g>
  );
}

/** Centre-zero meter; hollow needle is the forecast, solid is measured. */
function Meter({
  x,
  y,
  forecast,
  actual,
}: {
  x: number;
  y: number;
  forecast: number;
  actual: number | null;
}) {
  const angle = (value: number) =>
    -72 + ((Math.max(-9, Math.min(9, value)) + 9) / 18) * 144;
  const needle = (
    value: number,
    color: string,
    width: number,
    dash?: string,
  ) => (
    <g transform={`rotate(${angle(value)} 0 6)`}>
      <line
        x1="0"
        y1="6"
        x2="0"
        y2="-30"
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash}
        strokeLinecap="round"
      />
      <path d="M-4 -26 L0 -36 L4 -26 Z" fill={color} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-44 14 A46 46 0 0 1 44 14 Z"
        fill={paper}
        stroke={brass}
        strokeWidth="2.4"
      />
      {list(19).map((i) => {
        const v = i - 9;
        const a = ((angle(v) - 90) * Math.PI) / 180;
        const r1 = v % 3 === 0 ? 34 : 38;
        return (
          <line
            key={v}
            x1={Math.cos(a) * r1}
            y1={6 + Math.sin(a) * r1}
            x2={Math.cos(a) * 42}
            y2={6 + Math.sin(a) * 42}
            stroke={v === 0 ? coral : ink}
            strokeWidth={v === 0 ? 2.4 : 1.3}
          />
        );
      })}
      <text x="-36" y="12" fontSize="10" fontWeight="800" fill={southBlue}>
        −9
      </text>
      <text
        x="0"
        y="-18"
        textAnchor="middle"
        fontSize="10"
        fontWeight="800"
        fill={coral}
      >
        0
      </text>
      <text x="27" y="12" fontSize="10" fontWeight="800" fill={northRed}>
        +9
      </text>
      {needle(forecast, '#8a744a', 2.2, '4 3')}
      {actual !== null && needle(actual, coral, 3.2)}
      <circle cy="6" r="5" fill={brass} stroke="#6e5320" strokeWidth="1.6" />
      <Tab
        x={0}
        y={26}
        text={
          actual !== null
            ? `pen ${actual > 0 ? `+${actual}` : actual}`
            : 'at rest'
        }
        fill={darkWood}
        size={9.5}
      />
    </g>
  );
}

function CalibrationPlate({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-62"
        y="-17"
        width="124"
        height="34"
        rx="6"
        fill="#2c2118"
        stroke={brass}
        strokeWidth="1.8"
      />
      <circle
        cx="-44"
        cy="0"
        r="10"
        fill={northRed}
        stroke="#fff"
        strokeWidth="1.4"
      />
      <text
        x="-44"
        y="4.5"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill="#fff"
      >
        N
      </text>
      <path
        d="M-30 0 h20 M-16 -5 l8 5 l-8 5"
        stroke="#ffd166"
        strokeWidth="2.6"
        fill="none"
      />
      <MarkGlyph x={8} y={0} mark="up" size={11} />
      <text x="30" y="4" fontSize="10.5" fontWeight="800" fill={paper}>
        Up
      </text>
    </g>
  );
}

const TRACK_Y = 128;
const posX = (position: number) => 108 + position * 26.4;

function CarriagesScene({
  data,
  props,
}: {
  data: Extract<HushData, { mode: 'carriages' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const pole = facingPole(props.level, setup);
  const magnet = setup.magnet as Motion;
  const coil = setup.coil as Motion;
  const forecast = setup.forecast as Mark;
  const actualValue = pulse(pole, 1, MOTION_VALUE[magnet], MOTION_VALUE[coil]);
  const actual = markOf(actualValue);
  const gap = 10 + MOTION_VALUE[coil] - MOTION_VALUE[magnet];
  return (
    <g>
      <CalibrationPlate x={172} y={30} />
      {data.pole !== 'choose' && (
        <Tab
          x={330}
          y={30}
          text={`${pole === 'north' ? 'NORTH' : 'SOUTH'} POLE FACING`}
          fill={pole === 'north' ? northRed : southBlue}
          size={10.5}
        />
      )}
      {data.pole === 'choose' && (
        <g>
          {(['north', 'south'] as Pole[]).map((p, i) => (
            <g key={p} transform={`translate(${292 + i * 76} 30)`}>
              <rect
                x="-34"
                y="-12"
                width="68"
                height="24"
                rx="7"
                fill={
                  pole === p ? (p === 'north' ? northRed : southBlue) : paper
                }
                stroke={brass}
                strokeWidth="1.8"
              />
              <text
                y="4"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill={pole === p ? '#fff' : ink}
              >
                {p === 'north' ? 'N · North' : 'S · South'}
              </text>
              <rect
                className="ls-game-touch"
                x="-37"
                y="-15"
                width="74"
                height="30"
                fill="transparent"
                onClick={() => !solved && onSet('pole', p)}
              />
            </g>
          ))}
        </g>
      )}
      <Track y={TRACK_Y + 30} />
      {/* Ghost final positions */}
      <g
        className="ls-game-ease"
        transform={`translate(${MOTION_VALUE[magnet] * 26.4} 0)`}
      >
        <Magnet x={posX(0)} y={TRACK_Y} pole={pole} />
      </g>
      <g
        className="ls-game-ease"
        transform={`translate(${MOTION_VALUE[coil] * 26.4} 0)`}
      >
        <Coil x={posX(10)} y={TRACK_Y} />
      </g>
      <MotionArrow x={posX(0)} y={TRACK_Y - 42} motion={magnet} />
      <MotionArrow
        x={posX(10)}
        y={TRACK_Y - 42}
        motion={coil}
        color="#8c5a2b"
      />
      {data.coilMust === 'hold' && (
        <g transform={`translate(${posX(10) + 44} ${TRACK_Y - 6})`}>
          <rect
            x="-7"
            y="-12"
            width="14"
            height="24"
            rx="3"
            fill="#5a4632"
            stroke={brass}
            strokeWidth="1.8"
          />
          <path
            d="M-4 -6 h8 M-4 0 h8 M-4 6 h8"
            stroke={brass}
            strokeWidth="2"
          />
          <Tab x={0} y={24} text="clamped" fill={darkWood} size={8.5} />
        </g>
      )}
      {data.magnetMust === 'hold' && (
        <g transform={`translate(${posX(0) - 48} ${TRACK_Y - 6})`}>
          <rect
            x="-7"
            y="-12"
            width="14"
            height="24"
            rx="3"
            fill="#5a4632"
            stroke={brass}
            strokeWidth="1.8"
          />
          <path
            d="M-4 -6 h8 M-4 0 h8 M-4 6 h8"
            stroke={brass}
            strokeWidth="2"
          />
          <Tab x={0} y={24} text="on its dot" fill={darkWood} size={8.5} />
        </g>
      )}
      {/* Gap bar */}
      <g>
        <line
          x1={posX(MOTION_VALUE[magnet]) + 36}
          y1={TRACK_Y + 52}
          x2={posX(10 + MOTION_VALUE[coil]) - 34}
          y2={TRACK_Y + 52}
          stroke={brass}
          strokeWidth="2.4"
        />
        <path
          d={`M${posX(MOTION_VALUE[magnet]) + 36} ${TRACK_Y + 46} v12 M${posX(10 + MOTION_VALUE[coil]) - 34} ${TRACK_Y + 46} v12`}
          stroke={brass}
          strokeWidth="2.4"
        />
        <Tab
          x={240}
          y={TRACK_Y + 52}
          text={`gap ${gap}`}
          fill={darkWood}
          size={10.5}
        />
        {supported && (
          <Tab
            x={143}
            y={58}
            text="Start gap 10 · shared motion keeps it"
            fill={teal}
            size={9.5}
          />
        )}
      </g>
      <MotionButtons
        x={posX(0)}
        y={222}
        value={magnet}
        onPick={(m) => !solved && onSet('magnet', m)}
      />
      <MotionButtons
        x={posX(10)}
        y={222}
        value={coil}
        onPick={(m) => !solved && onSet('coil', m)}
      />
      <Tab x={posX(0)} y={200} text="magnet" fill={darkWood} size={9.5} />
      <Tab x={posX(10)} y={200} text="coil" fill={darkWood} size={9.5} />
      {/* Forecast chips and the received mark */}
      <g transform="translate(240 226)">
        {(['up', 'flat', 'down'] as Mark[]).map((mark, i) => (
          <g key={mark} transform={`translate(${(i - 1) * 46} 0)`}>
            <rect
              x="-20"
              y="-16"
              width="40"
              height="32"
              rx="8"
              fill={forecast === mark ? '#ffe9b0' : paper}
              stroke={forecast === mark ? brass : '#c9b489'}
              strokeWidth={forecast === mark ? 2.6 : 1.4}
            />
            <MarkGlyph x={0} y={0} mark={mark} size={11} />
            <rect
              className="ls-game-touch"
              x="-23"
              y="-19"
              width="46"
              height="38"
              fill="transparent"
              onClick={() => !solved && onSet('forecast', mark)}
            />
          </g>
        ))}
        <Tab x={0} y={-26} text="your forecast" fill={darkWood} size={9.5} />
      </g>
      {tested && (
        <g transform="translate(240 84)">
          <rect
            x="-64"
            y="-20"
            width="128"
            height="40"
            rx="8"
            fill={paper}
            stroke={solved ? teal : coral}
            strokeWidth="2.4"
          />
          <MarkGlyph x={-34} y={0} mark={actual} size={14} />
          <text x="-12" y="5" fontSize="13" fontWeight="800" fill={ink}>
            pen {actual}
          </text>
        </g>
      )}
      <Juni x={451} y={154} lit={solved} />
    </g>
  );
}

function AmplifierScene({
  data,
  props,
}: {
  data: Extract<HushData, { mode: 'amplifier' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const winding = Number(setup.winding);
  const speed = Number(setup.speed);
  const peak = Number(setup.peak);
  const actual = pulse(data.pole, winding, data.stroke * speed, 0);
  return (
    <g>
      <CalibrationPlate x={160} y={30} />
      <Tab
        x={330}
        y={30}
        text={`${data.pole.toUpperCase()} · STROKE ${data.stroke > 0 ? 'RIGHT' : 'LEFT'} · |peak| ${data.magnitude}`}
        fill={data.pole === 'north' ? northRed : southBlue}
        size={10}
      />
      <Track y={TRACK_Y + 30} />
      <Magnet x={posX(1.2)} y={TRACK_Y} pole={data.pole} />
      <MotionArrow
        x={posX(1.2)}
        y={TRACK_Y - 44}
        motion={data.stroke > 0 ? 'right' : 'left'}
      />
      <Coil x={posX(9)} y={TRACK_Y} groups={winding} />
      <Tab
        x={338}
        y={61}
        text={`${winding} ${winding === 1 ? 'group' : 'groups'}`}
        fill={darkWood}
        size={9.5}
      />
      {/* Winding cartridge selector */}
      <g transform="translate(140 208)">
        <Tab x={0} y={-30} text="winding groups" fill={darkWood} size={9.5} />
        {[1, 2, 3].map((n) => (
          <g key={n} transform={`translate(${(n - 2) * 52} 0)`}>
            <rect
              x="-23"
              y="-17"
              width="46"
              height="34"
              rx="8"
              fill={winding === n ? '#ffe9b0' : paper}
              stroke={data.maxWinding && n > data.maxWinding ? coral : brass}
              strokeWidth={winding === n ? 2.6 : 1.5}
            />
            {list(n).map((i) => (
              <ellipse
                key={i}
                cx={(i - (n - 1) / 2) * 11}
                cy="0"
                rx="4.4"
                ry="12"
                fill="none"
                stroke={copper}
                strokeWidth="2.8"
              />
            ))}
            {data.maxWinding && n > data.maxWinding && (
              <path d="M-20 -14 L20 14" stroke={coral} strokeWidth="2.4" />
            )}
            <rect
              className="ls-game-touch"
              x="-26"
              y="-20"
              width="52"
              height="40"
              fill="transparent"
              onClick={() => !solved && onSet('winding', n)}
            />
          </g>
        ))}
      </g>
      {/* Speed dial */}
      <g transform="translate(300 208)">
        <Tab x={0} y={-30} text="drive speed" fill={darkWood} size={9.5} />
        {[1, 2, 3].map((n) => (
          <g key={n} transform={`translate(${(n - 2) * 46} 0)`}>
            <circle
              r="17"
              fill={speed === n ? teal : paper}
              stroke={data.maxSpeed && n > data.maxSpeed ? coral : brass}
              strokeWidth={speed === n ? 2.8 : 1.6}
            />
            <text
              y="5"
              textAnchor="middle"
              fontSize="14"
              fontWeight="800"
              fill={speed === n ? '#fff' : ink}
            >
              {n}
            </text>
            {data.maxSpeed && n > data.maxSpeed && (
              <path d="M-13 -13 L13 13" stroke={coral} strokeWidth="2.4" />
            )}
            <circle
              className="ls-game-touch"
              r="21"
              fill="transparent"
              onClick={() => !solved && onSet('speed', n)}
            />
          </g>
        ))}
      </g>
      {supported && (
        <g transform="translate(240 74)">
          <rect
            x="-58"
            y="-24"
            width="116"
            height="48"
            rx="8"
            fill={paper}
            stroke={teal}
            strokeWidth="2.2"
          />
          {list(winding).map((row) =>
            list(speed).map((col) => (
              <circle
                key={`${row}-${col}`}
                cx={(col - (speed - 1) / 2) * 17}
                cy={(row - (winding - 1) / 2) * 15}
                r="5.4"
                fill={copper}
                stroke="#7c3c16"
              />
            )),
          )}
          <Tab
            x={0}
            y={36}
            text="every group sees the same change"
            fill={teal}
            size={9}
          />
        </g>
      )}
      {/* Predicted peak scale */}
      <g transform="translate(240 246)">
        <rect
          x="-150"
          y="-11"
          width="300"
          height="22"
          rx="8"
          fill={paper}
          stroke={brass}
          strokeWidth="1.8"
        />
        {list(19).map((i) => {
          const v = i - 9;
          const x = (v / 9) * 138;
          return (
            <g key={v}>
              <line
                x1={x}
                y1="-8"
                x2={x}
                y2={v % 3 === 0 ? 2 : -2}
                stroke={v === 0 ? coral : ink}
                strokeWidth={v === 0 ? 2.2 : 1.2}
              />
              {v % 3 === 0 && (
                <text
                  x={x}
                  y="9.5"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="800"
                  fill={ink}
                >
                  {v > 0 ? `+${v}` : minus(v)}
                </text>
              )}
              <rect
                className="ls-game-touch"
                x={x - 8}
                y="-14"
                width="16"
                height="28"
                fill="transparent"
                onClick={() => !solved && onSet('peak', v)}
              />
            </g>
          );
        })}
        <path
          d={`M${(peak / 9) * 138} -8 l5 -7 h-10 Z`}
          fill={brass}
          stroke="#6e5320"
        />
        <Tab x={-196} y={0} text="your peak" fill={darkWood} size={9.5} />
      </g>
      <Meter x={420} y={92} forecast={peak} actual={tested ? actual : null} />
      <Juni x={428} y={150} lit={solved} />
    </g>
  );
}

function StripScene({
  data,
  props,
  reduced,
}: {
  data: Extract<HushData, { mode: 'strip' }>;
  props: SceneProps;
  reduced: boolean;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const pole = setup.pole as Pole;
  const tiles = [setup.tile1, setup.tile2, setup.tile3] as Motion[];
  const marks = stripMarks(pole, tiles);
  const gaps = stripGaps(tiles);
  const finalGap = stripFinalGap(tiles);
  const stop = Number(setup.stop);
  const wrongAt =
    tested && !solved
      ? marks.findIndex((mark, i) => mark !== data.target[i])
      : -1;
  const isFinale = props.level.id === 'hush-line-l8';
  const isBonus = props.level.id === 'hush-line-bonus';
  return (
    <g>
      {/* The closed shutter hides both strips at the end of the bonus. */}
      {!(solved && isBonus) && (
        <>
          <Strip x={292} y={34} marks={[...data.target]} label="target" />
          <Strip
            x={292}
            y={84}
            marks={tested ? marks : [null, null, null]}
            label={tested ? 'received' : 'result'}
            highlight={wrongAt}
          />
        </>
      )}
      {supported && (
        <g>
          {gaps.map((gap, i) => (
            <Tab
              key={i}
              x={292 + (i - 1) * 50}
              y={112}
              text={`gap ${gap}`}
              fill={teal}
              size={9}
            />
          ))}
        </g>
      )}
      {/* Pole selector as a two-faced block */}
      <g transform="translate(104 60)">
        <Tab x={0} y={-42} text="facing pole" fill={darkWood} size={9.5} />
        {(['north', 'south'] as Pole[]).map((p, i) => (
          <g key={p} transform={`translate(${(i - 0.5) * 74} 0)`}>
            <rect
              x="-34"
              y="-16"
              width="68"
              height="32"
              rx="8"
              fill={pole === p ? (p === 'north' ? northRed : southBlue) : paper}
              stroke={brass}
              strokeWidth={pole === p ? 2.8 : 1.5}
            />
            <text
              y="5"
              textAnchor="middle"
              fontSize="12"
              fontWeight="800"
              fill={pole === p ? '#fff' : ink}
            >
              {p === 'north' ? 'N · North' : 'S · South'}
            </text>
            <rect
              className="ls-game-touch"
              x="-37"
              y="-19"
              width="74"
              height="38"
              fill="transparent"
              onClick={() => !solved && onSet('pole', p)}
            />
          </g>
        ))}
      </g>
      <Track y={166} />
      <g
        className={reduced ? undefined : 'ls-game-slide'}
        transform={`translate(${(10 - finalGap) * 13} 0)`}
      >
        <Magnet x={150} y={136} pole={pole} />
      </g>
      <Coil x={372} y={136} />
      <Tab
        x={261}
        y={136}
        text={`final gap ${finalGap}`}
        fill={darkWood}
        size={10}
      />
      {/* Three motion tiles */}
      {tiles.map((tile, i) => (
        <g key={i}>
          <MotionArrow x={252 + (i - 1) * 118} y={188} motion={tile} />
          <MotionButtons
            x={252 + (i - 1) * 118}
            y={216}
            value={tile}
            small
            onPick={(m) => !solved && onSet(`tile${i + 1}`, m)}
          />
          <Tab
            x={252 + (i - 1) * 118}
            y={174}
            text={['first', 'second', 'third'][i]}
            fill={darkWood}
            size={9}
          />
        </g>
      ))}
      {/* Final separation stop scale */}
      <g transform="translate(252 248)">
        <Tab x={-196} y={0} text="stop pin" fill={darkWood} size={9.5} />
        {list(7).map((i) => {
          const value = 7 + i;
          const x = (i - 3) * 42;
          return (
            <g key={value} transform={`translate(${x} 0)`}>
              <circle
                r="13"
                fill={stop === value ? deepen(brass) : paper}
                stroke={
                  stop === value && tested && stop !== finalGap
                    ? coral
                    : '#6e5320'
                }
                strokeWidth={stop === value ? 2.8 : 1.4}
              />
              <text
                y="4.5"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="800"
                fill={stop === value ? '#fff' : ink}
              >
                {minus(value)}
              </text>
              <circle
                className="ls-game-touch"
                r="17"
                fill="transparent"
                onClick={() => !solved && onSet('stop', value)}
              />
            </g>
          );
        })}
      </g>
      {/* The tray that opens, or the shutter that closes */}
      {solved && isFinale && pole === 'north' && (
        <g transform="translate(430 72)">
          <rect
            x="-34"
            y="-30"
            width="68"
            height="52"
            rx="5"
            fill={paper}
            stroke={brass}
            strokeWidth="2.4"
          />
          <path
            d="M-24 20 L-10 -22 M-24 8 h16 M-20 -4 h16 M-16 -16 h16"
            stroke={wood}
            strokeWidth="2.6"
          />
          <circle cx="6" cy="-8" r="6" fill="#c98a5e" />
          <path
            d="M6 -2 q2 12 -3 20 M6 2 q12 -2 18 -8"
            stroke="#31556b"
            strokeWidth="4.4"
            fill="none"
            strokeLinecap="round"
          />
          <Tab x={0} y={34} text="right tray" fill="#8a5a1d" size={9.5} />
        </g>
      )}
      {solved && isFinale && pole === 'south' && (
        <g transform="translate(52 100)">
          <rect
            x="-34"
            y="-30"
            width="68"
            height="52"
            rx="5"
            fill={paper}
            stroke={brass}
            strokeWidth="2.4"
          />
          <path
            d="M-26 12 L26 -18 L2 16 L-4 2 Z"
            fill="#fffdf4"
            stroke={teal}
            strokeWidth="2.2"
          />
          <path
            d="M-4 2 L26 -18 M-4 2 L-16 16"
            stroke={teal}
            strokeWidth="1.6"
          />
          <rect
            x="-24"
            y="-24"
            width="18"
            height="12"
            rx="2"
            fill="#ffe9b0"
            stroke={brass}
          />
          <Tab x={0} y={34} text="left tray" fill="#8a5a1d" size={9.5} />
        </g>
      )}
      {solved && isBonus && (
        <g>
          <rect
            x="196"
            y="8"
            width="196"
            height="104"
            rx="8"
            fill={pole === 'north' ? '#a87c2e' : '#7a5230'}
            opacity="0.94"
            stroke={darkWood}
            strokeWidth="2.4"
          />
          {list(6).map((i) => (
            <line
              key={i}
              x1="204"
              y1={24 + i * 15}
              x2="384"
              y2={24 + i * 15}
              stroke="#00000044"
              strokeWidth="2.4"
            />
          ))}
          <Tab
            x={294}
            y={60}
            text={pole === 'north' ? 'BRASS SHUTTER' : 'WOODEN SHUTTER'}
            fill={darkWood}
            size={11}
          />
          <Tab
            x={294}
            y={82}
            text="the evening shift is over"
            fill={paper}
            color={darkWood}
            size={10}
          />
        </g>
      )}
      <Juni x={451} y={154} lit={solved} />
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('hush');
  const reduced = useReducedMotion();
  const data = hushData(props.level);
  return (
    <Backdrop id={id}>
      {data.mode === 'carriages' && (
        <CarriagesScene data={data} props={props} />
      )}
      {data.mode === 'amplifier' && (
        <AmplifierScene data={data} props={props} />
      )}
      {data.mode === 'strip' && (
        <StripScene data={data} props={props} reduced={reduced} />
      )}
    </Backdrop>
  );
}

/* ---------- 3D: the desk between the bookcases ---------- */

function bookcase3(x: number, seed: number): Solid[] {
  const solids: Solid[] = [
    box3([x, 0.75, -1.15], [1.15, 2.3, 0.34], darkWood, { rough: 0.9 }),
  ];
  const spine = [
    '#8c4a4a',
    '#3f6b5a',
    '#b7862f',
    '#4a5a8c',
    '#7a4a6e',
    '#a85f35',
  ];
  for (let row = 0; row < 5; row += 1) {
    solids.push(box3([x, -0.18 + row * 0.44, -0.96], [1.05, 0.04, 0.06], wood));
    for (let i = 0; i < 9; i += 1) {
      const h = 0.3 + ((seed + row * 7 + i * 5) % 4) * 0.035;
      solids.push(
        box3(
          [x - 0.44 + i * 0.11, row * 0.44 - 0.16 + h / 2, -0.98],
          [0.085, h, 0.16],
          spine[(seed + row * 3 + i) % spine.length],
          { rough: 0.85 },
        ),
      );
    }
  }
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = hushData(level);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const pole = facingPole(level, setup);
  const solids: Solid[] = [
    box3([0, -0.62, 0], [6.4, 0.24, 3.6], '#5a4230', { rough: 0.95 }),
    ...bookcase3(-2.45, 2),
    ...bookcase3(2.45, 5),
    ...place(
      table({
        width: 3.9,
        depth: 1.5,
        height: 0.72,
        top: '#9a6b3f',
        legs: darkWood,
      }),
      [0, -0.5, 0.25],
    ),
  ];
  const deskY = 0.22;
  // Carriage track with sleepers
  solids.push(
    box3([0, deskY + 0.02, 0.1], [3.1, 0.035, 0.09], '#33220f', {
      metal: true,
      rough: 0.4,
    }),
  );
  for (let i = 0; i < 13; i += 1)
    solids.push(
      box3([-1.44 + i * 0.24, deskY, 0.1], [0.13, 0.03, 0.3], darkWood, {
        rough: 0.9,
      }),
    );
  // Magnet (facing half towards the coil) and coil windings
  let magnetShift = 0;
  let coilShift = 0;
  let groups = 1;
  if (data.mode === 'carriages') {
    magnetShift = MOTION_VALUE[setup.magnet as Motion] * 0.24;
    coilShift = MOTION_VALUE[setup.coil as Motion] * 0.24;
  }
  if (data.mode === 'amplifier') groups = Number(setup.winding);
  if (data.mode === 'strip') {
    const tiles = [setup.tile1, setup.tile2, setup.tile3] as Motion[];
    magnetShift = (10 - stripFinalGap(tiles)) * 0.16;
  }
  const magnetX = -1.05 + magnetShift;
  const coilX = 1.05 + coilShift;
  const facing = pole === 'north' ? northRed : southBlue;
  const far = pole === 'north' ? southBlue : northRed;
  solids.push(
    box3([magnetX - 0.17, deskY + 0.2, 0.1], [0.34, 0.34, 0.3], far, {
      rough: 0.45,
    }),
    box3([magnetX + 0.17, deskY + 0.2, 0.1], [0.34, 0.34, 0.3], facing, {
      rough: 0.45,
    }),
    box3([magnetX, deskY + 0.045, 0.1], [0.56, 0.05, 0.36], brass, {
      metal: true,
      rough: 0.35,
    }),
    disc3([magnetX - 0.18, deskY + 0.02, 0.1], 0.09, 0.05, '#33220f'),
    disc3([magnetX + 0.18, deskY + 0.02, 0.1], 0.09, 0.05, '#33220f'),
    stick(
      [coilX - 0.34, deskY + 0.2, 0.1],
      [coilX + 0.34, deskY + 0.2, 0.1],
      0.13,
      '#5a4632',
      { rough: 0.7 },
    ),
    box3([coilX, deskY + 0.045, 0.1], [0.56, 0.05, 0.36], brass, {
      metal: true,
      rough: 0.35,
    }),
    disc3([coilX - 0.18, deskY + 0.02, 0.1], 0.09, 0.05, '#33220f'),
    disc3([coilX + 0.18, deskY + 0.02, 0.1], 0.09, 0.05, '#33220f'),
  );
  for (let i = 0; i < groups * 4; i += 1) {
    const x =
      coilX - 0.26 + (groups * 4 === 1 ? 0.26 : (i / (groups * 4 - 1)) * 0.52);
    solids.push({
      shape: 'torus',
      at: [x, deskY + 0.2, 0.1],
      size: [0.42, 0.055, 0.42],
      color: copper,
      metal: true,
      rough: 0.35,
      turn: [90, 90],
    });
  }
  // A prediction pin and the three motion tiles are distinct from
  // the paper impressions, which are only revealed after a test.
  if (data.mode === 'strip') {
    const stop = Number(setup.stop);
    solids.push(
      disc3(
        [-1.05 + (10 - stop) * 0.16, deskY + 0.08, 0.33],
        0.11,
        0.14,
        teal,
        { glow: 0.3 },
      ),
    );
    for (const [i, tile] of [setup.tile1, setup.tile2, setup.tile3].entries()) {
      const dx = MOTION_VALUE[tile as Motion];
      const x = (i - 1) * 0.52;
      solids.push(box3([x, deskY + 0.07, 0.43], [0.4, 0.07, 0.16], paper));
      if (dx === 0)
        solids.push(disc3([x, deskY + 0.12, 0.43], 0.095, 0.05, teal));
      else
        solids.push({
          shape: 'cone',
          at: [x, deskY + 0.14, 0.43],
          size: [0.13, 0.22, 0.13],
          turn: [0, 0, -90 * dx],
          color: teal,
        });
    }
  }
  if (data.mode === 'amplifier') {
    // A signed dial compares the pointer set by the learner with the received peak.
    const peak = pulse(data.pole, groups, data.stroke * Number(setup.speed), 0);
    solids.push(
      disc3([0, 0.94, -0.34], 0.91, 0.1, brass, { turn: [0, 90] }),
      disc3([0, 0.94, -0.28], 0.83, 0.05, paper, { turn: [0, 90] }),
    );
    function needle(value: number, length: number, z: number) {
      const angle = (Math.PI * value) / 18;
      return [
        Math.sin(angle) * length,
        0.94 + Math.cos(angle) * length,
        z,
      ] as const;
    }
    for (let n = -9; n <= 9; n++) {
      solids.push(
        stick(
          needle(n, n % 3 === 0 ? 0.31 : 0.35, -0.24),
          needle(n, 0.39, -0.24),
          0.015,
          n === 0 ? coral : ink,
        ),
      );
    }
    solids.push(
      stick(
        [0, 0.94, -0.21],
        needle(Number(setup.peak), 0.36, -0.21),
        0.028,
        brass,
      ),
    );
    if (tested)
      solids.push(
        stick([0, 0.94, -0.18], needle(peak, 0.32, -0.18), 0.027, teal),
      );
    solids.push(ball3([0, 0.94, -0.15], 0.06, ink));
    for (let n = 0; n < Number(setup.speed); n++)
      solids.push(ball3([magnetX + (n - 1) * 0.12, 0.75, 0.1], 0.085, brass));
  }
  // Paper strip with embossed relief once sent
  solids.push(
    box3([0, deskY + 0.03, 0.78], [1.7, 0.035, 0.44], paper, { rough: 0.9 }),
  );
  const marks: (Mark | null)[] =
    data.mode === 'strip'
      ? tested
        ? stripMarks(pole, [setup.tile1, setup.tile2, setup.tile3] as Motion[])
        : [null, null, null]
      : data.mode === 'carriages'
        ? tested
          ? [
              markOf(
                pulse(
                  pole,
                  1,
                  MOTION_VALUE[setup.magnet as Motion],
                  MOTION_VALUE[setup.coil as Motion],
                ),
              ),
            ]
          : [null]
        : [null];
  marks.forEach((mark, i) => {
    const x = marks.length === 1 ? 0 : (i - 1) * 0.52;
    solids.push(
      box3([x, deskY + 0.055, 0.78], [0.42, 0.02, 0.34], '#f1e5c8', {
        rough: 0.9,
      }),
    );
    if (mark === 'up')
      solids.push({
        shape: 'cone',
        at: [x, deskY + 0.13, 0.78],
        size: [0.3, 0.15, 0.26],
        color: '#fffdf4',
        sides: 4,
        turn: [45, 0],
        rough: 0.85,
      });
    if (mark === 'down')
      solids.push({
        shape: 'cone',
        at: [x, deskY + 0.1, 0.78],
        size: [0.3, 0.12, 0.26],
        color: '#a68d5c',
        sides: 4,
        turn: [45, 180],
        rough: 0.9,
      });
    if (mark === 'flat')
      solids.push(
        box3([x, deskY + 0.07, 0.78], [0.32, 0.025, 0.07], '#c9b489', {
          rough: 0.9,
        }),
      );
  });
  // Desk lamp and Juni on the balcony
  solids.push(
    stick([-1.7, deskY, 0.55], [-1.55, deskY + 0.55, 0.45], 0.035, brass, {
      metal: true,
    }),
    {
      shape: 'cone',
      at: [-1.5, deskY + 0.62, 0.43],
      size: [0.34, 0.26, 0.34],
      color: teal,
      rough: 0.5,
    },
    ball3([-1.5, deskY + 0.52, 0.43], 0.11, '#ffd166', { glow: 1 }),
    box3([2.05, 0.62, -0.55], [0.9, 0.08, 0.5], darkWood),
    box3([2.05, 0.95, -0.55], [0.26, 0.6, 0.22], '#31556b', { rough: 0.8 }),
    ball3([2.05, 1.4, -0.55], 0.19, '#8a5a3b'),
    ball3([2.05, 1.5, -0.6], 0.2, '#17110c', { size: [0.2, 0.16, 0.2] }),
    box3([1.82, 0.98, -0.42], [0.3, 0.22, 0.03], paper, { turn: [18, 0] }),
  );
  // The opened tray picture for the finale ending
  if (solved && level.id === 'hush-line-l8') {
    const side = pole === 'north' ? 1 : -1;
    solids.push(
      box3([side * 1.62, deskY + 0.1, 0.78], [0.62, 0.16, 0.5], wood, {
        rough: 0.85,
      }),
      box3([side * 1.62, deskY + 0.34, 0.72], [0.54, 0.42, 0.03], paper, {
        turn: [side * -14, -12],
      }),
      ball3(
        [side * 1.62, deskY + 0.42, 0.66],
        0.12,
        pole === 'north' ? '#c98a5e' : '#fffdf4',
        { glow: 0.25 },
      ),
    );
  }
  return {
    solids,
    focus: [0, 0.45, 0],
    distance: 5.6,
    sky: '#2c2118',
    horizon: '#6e5138',
    lighting: 'stage',
    shadowSpan: 3.6,
    lamps: [
      { at: [-1.5, 1.0, 0.9], color: '#ffd166', power: 2.4, reach: 5 },
      { at: [0, 1.6, 1.6], color: '#ffe9b0', power: 1.2, reach: 6 },
      { at: [2.05, 1.5, 0.2], color: amberLamp, power: 0.9, reach: 3 },
    ],
  };
}
