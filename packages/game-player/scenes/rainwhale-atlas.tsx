import type { ReactNode } from 'react';
import {
  BELL,
  CREASES,
  CREASE_LABELS,
  HOOKS,
  REED,
  atlasData,
  atlasVerdict,
  creaseTrails,
  finaleFin,
  pinOf,
  reflect,
  sheetById,
  sweepTrails,
  type AtlasData,
  type CreaseId,
  type HookId,
  type Mark,
  type Point,
  type Trail,
} from '@studytomy/game-engine/rainwhale-atlas';
import type { Lamp, Model3D, Solid } from '../three-d/model';
import { ink, wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, useSvgId } from './grade7-kit';
import { kite as kite3, stick, type V3 } from './grade7-props';

/* ---------- Palette ---------- */

const pegInk = '#9fb0bf';
const gridInk = '#e3e8ee';
const brass = '#b7862c';
const brassLight = '#e8c46a';
const water = '#5aa6c9';
const waterDeep = '#2f7ea6';
const wake = '#2a6f97';
const teal = '#17806f';
const coral = '#cf4b5a';
const violet = '#5b4b8a';
const gold = '#e9a726';
const miss = '#c2410c';
const stone = '#8d8778';

/* ---------- The map ---------- */

const CELL = 19;
const GX = 146;
const GY = 226;
const px = (x: number) => GX + x * CELL;
const py = (y: number) => GY - y * CELL;
const pt = ([x, y]: Point) => [px(x), py(y)] as const;
const CLIP = { x: GX - 9, y: py(10) - 9, w: 10 * CELL + 18, h: 10 * CELL + 18 };
const PEGS: Point[] = [];
for (let x = 0; x <= 10; x += 1)
  for (let y = 0; y <= 10; y += 1) PEGS.push([x, y]);

const shortId = (id: string) => id.split('-').at(-1) ?? '';
const sheetLabel = (short: string) =>
  short === 'bonus'
    ? 'BONUS'
    : short.startsWith('r')
      ? `SURVEY ${short.slice(1)}`
      : `SHEET ${short.slice(1)} OF 8`;

/** Sheets restored before this one, plus this one once it is solved. */
function restored(levelId: string, solved: boolean) {
  const short = shortId(levelId);
  const base =
    short === 'bonus'
      ? 8
      : short.startsWith('r')
        ? 7
        : Math.max(0, Number(short.slice(1)) - 1);
  return Math.min(8, base + (solved ? 1 : 0));
}

const STAMPS: Readonly<Record<string, string>> = {
  l1: 'Water lily',
  l2: 'Twin towers',
  l3: 'Double reed',
  l4: 'Cloud chimney',
  l5: 'Rising drop',
  l6: 'Silver curl',
  l7: 'Crossed feather',
  l8: 'Rainwhale',
  r1: 'Lock gates',
  r2: 'Meeting wings',
  r3: 'Rain drum',
  bonus: 'Night sail',
};

/** A short observation for the panel after an unsuccessful flight. */
const OBSERVED: Readonly<Record<string, string>> = {
  'sweep-hook': 'Wrong hook',
  'sweep-reach': 'Reach differs',
  'sweep-wake': 'Pin off the wake',
  'sweep-window': 'Outside window',
  'sweep-side': 'Wrong direction',
  'fold-family': 'Marks stay apart',
  'fold-index': 'Crease off-centre',
  'locate-duplicate': 'Same clue twice',
  'locate-pair': 'Substitute sheet',
  'locate-crossing': 'Misses a trail',
  'locate-side': 'Other crossing',
  'rainwhale-l1-centre': 'Pin on the hook',
  'rainwhale-l2-level': 'Towers stay apart',
  'rainwhale-l3-bell': 'Cord on the Bell',
  'rainwhale-l4-three': 'Crease off-centre',
  'rainwhale-l5-banks': 'Substitute sheet',
  'rainwhale-l6-north': 'Not west yet',
  'rainwhale-l7-single': 'One bisector only',
  'rainwhale-l8-locks': 'Substitute sheet',
  'rainwhale-l8-south': 'Southern crossing',
  'rainwhale-r1-brook': 'Cord on the Brook',
  'rainwhale-r2-rising': 'Towers stay apart',
  'rainwhale-r3-circle': 'Substitute sheet',
  'rainwhale-bonus-shores': 'Substitute sheet',
};

/* ---------- Backdrop ---------- */

function Backdrop({ id, night }: { id: string; night: boolean }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          {night ? (
            <>
              <stop offset="0" stopColor="#141c3d" />
              <stop offset="0.6" stopColor="#2c3a6b" />
              <stop offset="1" stopColor="#5a5f8e" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#8fadd2" />
              <stop offset="0.55" stopColor="#cfdcea" />
              <stop offset="1" stopColor="#f5e4d0" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`${id}-lake`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#33406e' : '#9cc3d6'} />
          <stop offset="1" stopColor={night ? '#1b2346' : '#5e93b0'} />
        </linearGradient>
        <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf7" />
          <stop offset="1" stopColor={night ? '#e9e6ef' : '#f3ecdc'} />
        </linearGradient>
        <pattern
          id={`${id}-rain`}
          width="18"
          height="22"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(14)"
        >
          <line
            x1="4"
            y1="0"
            x2="4"
            y2="9"
            stroke="#ffffff"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.55"
          />
          <line
            x1="13"
            y1="11"
            x2="13"
            y2="17"
            stroke="#ffffff"
            strokeWidth="0.8"
            strokeLinecap="round"
            opacity="0.4"
          />
        </pattern>
        <pattern
          id={`${id}-fibre`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M2 6q5-2 9 1M14 18q4-3 8 0M6 15q2 2 5 1"
            fill="none"
            stroke="#d9cdb4"
            strokeWidth="0.6"
            opacity="0.5"
          />
        </pattern>
        <clipPath id={`${id}-clip`}>
          <rect x={CLIP.x} y={CLIP.y} width={CLIP.w} height={CLIP.h} />
        </clipPath>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      {night ? (
        <g fill="#fff7d6">
          {[
            [24, 18],
            [62, 40],
            [98, 14],
            [20, 92],
            [372, 8],
            [410, 30],
            [462, 14],
            [446, 46],
            [104, 70],
            [80, 110],
          ].map(([x, y], i) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={i % 3 ? 0.9 : 1.5} />
          ))}
          <circle cx="458" cy="70" r="11" fill="#fff3c8" opacity="0.9" />
          <circle cx="463" cy="66" r="9" fill="#3a4677" />
        </g>
      ) : (
        <circle cx="440" cy="40" r="20" fill="#fff4dc" opacity="0.65" />
      )}
      {/* Distant hills fading into the rain. */}
      <path
        d="M0 196 C40 176 80 172 118 186 S200 170 260 182 S380 168 480 184 V214 H0z"
        fill={night ? '#3a4573' : '#a9bccd'}
        opacity="0.8"
      />
      <path
        d="M0 206 C60 192 120 198 170 204 S330 192 480 200 V220 H0z"
        fill={night ? '#2d3762' : '#8ea7bc'}
        opacity="0.75"
      />
      <rect y="210" width="480" height="50" fill={`url(#${id}-lake)`} />
      <g stroke="#ffffff" strokeWidth="1" opacity="0.45">
        <line x1="20" y1="222" x2="60" y2="222" />
        <line x1="390" y1="230" x2="440" y2="230" />
        <line x1="360" y1="246" x2="400" y2="246" />
        <line x1="70" y1="238" x2="96" y2="238" />
      </g>
      <rect
        width="480"
        height="210"
        fill={`url(#${id}-rain)`}
        opacity={night ? 0.25 : 0.6}
      />
    </g>
  );
}

/** The rainwhale's eight segments, head first, one for each restored sheet. */
const WHALE_PARTS = [
  'M8 48 C6 32 18 24 32 24 C44 24 50 32 50 44 C50 56 42 64 28 64 C14 64 8 58 8 48z',
  'M40 30 C44 20 58 18 64 26 C70 34 68 54 58 60 C50 64 42 58 40 48z',
  'M58 30 C62 22 74 22 78 30 C82 38 80 54 72 58 C64 60 58 54 58 44z',
  'M72 34 C76 28 86 28 89 34 C92 42 90 52 84 55 C78 57 72 52 72 44z',
  'M84 38 C87 33 95 33 97 38 C99 44 97 50 93 52 C88 53 84 50 84 45z',
  'M93 41 C96 38 101 38 103 41 C105 45 103 49 100 50 C97 51 93 48 93 45z',
  'M100 44 C106 34 112 26 118 22 C116 32 112 40 104 47z M100 46 C110 46 118 42 122 36 C120 46 112 50 102 49z',
  'M20 60 C30 70 56 70 70 58 C64 66 44 72 28 68z M34 64 C30 72 22 76 14 76 C20 72 24 68 26 64z',
];

/** The rainwhale cloud: each restored sheet fills in one more segment. */
function Whale({
  id,
  shown,
  fin,
  night,
}: {
  id: string;
  shown: number;
  fin: 'west' | 'east' | null;
  night: boolean;
}) {
  const fill = night ? '#d6dcf7' : '#ffffff';
  const shade = night ? '#8e9bd0' : '#b9cbe0';
  return (
    <g transform="translate(-2 4)">
      <defs>
        <radialGradient id={`${id}-whale`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor={fill} />
          <stop offset="1" stopColor={shade} />
        </radialGradient>
      </defs>
      {WHALE_PARTS.map((d, i) =>
        i < shown ? (
          <path
            key={d}
            d={d}
            fill={`url(#${id}-whale)`}
            stroke={night ? '#aab5e6' : '#d5e1ee'}
            strokeWidth="0.8"
          />
        ) : (
          <path
            key={d}
            d={d}
            fill={fill}
            fillOpacity="0.14"
            stroke={fill}
            strokeOpacity="0.8"
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />
        ),
      )}
      {shown > 0 && (
        <g>
          <circle cx="22" cy="42" r="2.8" fill={ink} />
          <circle cx="21.2" cy="41.2" r="0.9" fill="#ffffff" />
          <path
            d="M10 50 q-8 1 -10 8 M12 54 q-6 6 -6 13"
            fill="none"
            stroke={fill}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M14 56 q6 3 12 1"
            fill="none"
            stroke={shade}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      )}
      {/* Rain falls from under the cloud. */}
      <g
        stroke={night ? '#9fb0e8' : '#6f9fca'}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity={0.35 + 0.08 * shown}
      >
        {[40, 54, 68, 82].map((x, i) => (
          <line
            key={x}
            x1={x}
            y1={70 + (i % 2) * 4}
            x2={x - 2}
            y2={78 + (i % 2) * 4}
          />
        ))}
      </g>
      {fin === 'west' && (
        <g>
          {[
            [4, 78],
            [16, 84],
            [28, 80],
          ].map(([x, y]) => (
            <g key={x}>
              <path
                d={`M${x} ${y} q6 -8 11 0 q-6 6 -11 0z`}
                fill="#5fa868"
                stroke="#2f6b3c"
                strokeWidth="0.7"
              />
              <circle
                cx={x + 6}
                cy={y + 7}
                r="2.6"
                fill="none"
                stroke="#5f9fd0"
                strokeWidth="1"
              />
            </g>
          ))}
        </g>
      )}
      {fin === 'east' && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${78 + i * 11} ${66 + i * 2})`}>
              <rect
                width="9"
                height="12"
                rx="1"
                fill={['#c2533a', '#3d6fa5', '#7a5aa6'][i]}
                stroke="#ffffff"
                strokeWidth="0.6"
              />
              <path
                d="M2.5 13 V21 M6.5 13 V21"
                stroke={brass}
                strokeWidth="1.2"
              />
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

/** Veni on the jetty with her survey reel, flying the kite. */
function Veni({ night, solved }: { night: boolean; solved: boolean }) {
  return (
    <g>
      {/* The jetty. */}
      <path d="M0 236 H118 V244 H0z" fill="#8a5d3b" />
      <path d="M0 244 H118 V250 H0z" fill="#6c4528" />
      {[10, 40, 70, 100].map((x) => (
        <rect key={x} x={x} y="248" width="5" height="12" fill="#5a3a22" />
      ))}
      {/* The kite string from the reel up to the survey kite. */}
      <path
        d="M70 182 Q88 150 98 112"
        fill="none"
        stroke="#f8f3e6"
        strokeWidth="0.9"
      />
      <g transform="translate(98 104) rotate(12)">
        <path
          d="M0 -10 L7 0 L0 13 L-7 0z"
          fill={solved ? gold : '#e76f51'}
          stroke="#ffffff"
          strokeWidth="1"
        />
        <path d="M0 -10 V13 M-7 0 H7" stroke="#7a4b2a" strokeWidth="0.8" />
        <path
          d="M0 13 q4 6 -1 10 q-5 4 0 9"
          fill="none"
          stroke="#f8f3e6"
          strokeWidth="0.9"
        />
        <path d="M2 21l4 -2v4z M-2 28l-4 -2v4z" fill="#2a9d8f" />
      </g>
      <Shadow dy={3} opacity={0.2}>
        <ellipse cx="58" cy="236" rx="26" ry="4" />
      </Shadow>
      {/* Legs and boots. */}
      <rect x="47" y="214" width="8" height="20" rx="3" fill="#2f3b4c" />
      <rect x="60" y="214" width="8" height="20" rx="3" fill="#2f3b4c" />
      <path d="M44 232h13v5h-15z M58 232h13l2 5h-15z" fill="#4a2f22" />
      {/* Raincoat. */}
      <path
        d="M40 218 L46 170 Q57 160 70 170 L77 218 Q58 224 40 218z"
        fill={night ? '#c99a3a' : '#e3b341'}
      />
      <path
        d="M57 166 V220"
        stroke="#b38420"
        strokeWidth="1.2"
        strokeDasharray="0.5 6"
        strokeLinecap="round"
      />
      <path d="M48 172 L66 210" stroke="#6b4a2b" strokeWidth="3" />
      <rect x="62" y="204" width="14" height="11" rx="2" fill="#8b5a33" />
      {/* Arm and the brass reel. */}
      <path
        d="M66 176 Q76 182 72 190"
        fill="none"
        stroke={night ? '#c99a3a' : '#e3b341'}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="71" cy="186" r="7" fill={brassLight} stroke={brass} />
      <circle cx="71" cy="186" r="2.5" fill={brass} />
      {/* Head, hair and the folded-paper hair clip. */}
      <rect x="53" y="156" width="8" height="8" fill="#8f5d3d" />
      <circle cx="57" cy="146" r="13" fill="#a5704a" />
      <path
        d="M44 146 q-2 -18 14 -18 q15 0 13 18 q-3 -10 -13 -11 q-10 1 -14 11z"
        fill="#24170f"
      />
      <circle cx="61" cy="128" r="7" fill="#24170f" />
      <path
        d="M64 120 l8 2 -4 7z"
        fill="#f4efe3"
        stroke="#7a6a8f"
        strokeWidth="0.6"
      />
      <circle cx="52" cy="147" r="1.6" fill={ink} />
      <circle cx="62" cy="147" r="1.6" fill={ink} />
      <path
        d="M53 153 q4 3 8 0"
        fill="none"
        stroke={ink}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {night && (
        <g>
          <line
            x1="40"
            y1="196"
            x2="34"
            y2="208"
            stroke="#4a3a2a"
            strokeWidth="1.5"
          />
          <rect x="28" y="206" width="12" height="15" rx="2" fill="#3a3a44" />
          <rect x="31" y="209" width="6" height="9" rx="1" fill="#ffd27a" />
        </g>
      )}
    </g>
  );
}

/* ---------- Paper, pegs and axes ---------- */

function Paper({ id, night }: { id: string; night: boolean }) {
  return (
    <g>
      {/* Two earlier sheets of the atlas lie underneath. */}
      <rect
        x="121"
        y="19"
        width="232"
        height="236"
        rx="4"
        fill={night ? '#cfd0de' : '#e9e1cf'}
        transform="rotate(-1.6 237 137)"
      />
      <rect
        x="120"
        y="18"
        width="232"
        height="236"
        rx="4"
        fill={night ? '#dcdce8' : '#f1ead9'}
        transform="rotate(1.1 237 137)"
      />
      <Shadow dy={4} opacity={0.18}>
        <rect x="118" y="16" width="232" height="236" rx="4" />
      </Shadow>
      <path
        d="M118 20 a4 4 0 0 1 4 -4 H336 L350 30 V248 a4 4 0 0 1 -4 4 H122 a4 4 0 0 1 -4 -4z"
        fill={`url(#${id}-paper)`}
        stroke="#d8ccb2"
        strokeWidth="0.8"
      />
      <path
        d="M118 20 a4 4 0 0 1 4 -4 H336 L350 30 V248 a4 4 0 0 1 -4 4 H122 a4 4 0 0 1 -4 -4z"
        fill={`url(#${id}-fibre)`}
      />
      {/* The raised corner casts a small shadow onto the sheet below. */}
      <path d="M336 16 L350 30 L340 32z" fill="#0b1b28" opacity="0.12" />
      <path
        d="M336 16 L350 30 L338 28z"
        fill="#efe6d2"
        stroke="#d3c4a3"
        strokeWidth="0.6"
      />
    </g>
  );
}

function Grid() {
  return (
    <g>
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <line
            x1={px(i)}
            y1={py(0)}
            x2={px(i)}
            y2={py(10)}
            stroke={gridInk}
            strokeWidth={i === 0 ? 1.4 : 0.8}
          />
          <line
            x1={px(0)}
            y1={py(i)}
            x2={px(10)}
            y2={py(i)}
            stroke={gridInk}
            strokeWidth={i === 0 ? 1.4 : 0.8}
          />
          <text
            x={px(i)}
            y={py(0) + 18}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#6c7d8c"
          >
            {i}
          </text>
          <text
            x={px(0) - 9}
            y={py(i) + 4}
            textAnchor="end"
            fontSize="11"
            fontWeight="700"
            fill="#6c7d8c"
          >
            {i}
          </text>
        </g>
      ))}
      <path
        d={`M${px(0)} ${py(0)} H${px(10) + 6}`}
        stroke="#8296a6"
        strokeWidth="1.2"
      />
      <path
        d={`M${px(0)} ${py(0)} V${py(10) - 6}`}
        stroke="#8296a6"
        strokeWidth="1.2"
      />
    </g>
  );
}

function Pegs({ hidden }: { hidden?: Point }) {
  return (
    <g fill={pegInk}>
      {PEGS.filter(
        (p) => !hidden || p[0] !== hidden[0] || p[1] !== hidden[1],
      ).map((p) => (
        <circle key={p.join()} cx={px(p[0])} cy={py(p[1])} r="1.7" />
      ))}
    </g>
  );
}

/** Invisible tap targets on every peg. */
function PegTaps({ onTap }: { onTap: (point: Point) => void }) {
  return (
    <g className="ls-game-touch">
      {PEGS.map((p) => (
        <circle
          key={p.join()}
          cx={px(p[0])}
          cy={py(p[1])}
          r={CELL / 2}
          fill="transparent"
          onClick={() => onTap(p)}
        />
      ))}
    </g>
  );
}

/* ---------- Landmarks ---------- */

function Brook({ y = 5 }: { y?: number }) {
  const yy = py(y);
  return (
    <g>
      <path
        d={`M${CLIP.x} ${yy} q12 -3 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`}
        fill="none"
        stroke={water}
        strokeWidth="9"
        opacity="0.55"
      />
      <path
        d={`M${CLIP.x} ${yy} q12 -3 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`}
        fill="none"
        stroke="#ffffff"
        strokeWidth="1"
        strokeDasharray="5 9"
        opacity="0.9"
      />
      <path
        d={`M${px(9.4)} ${yy - 2.5} l4 2.5 -4 2.5`}
        fill="none"
        stroke={waterDeep}
        strokeWidth="1.4"
      />
    </g>
  );
}

function Channel({ x = 5, canal }: { x?: number; canal?: boolean }) {
  const xx = px(x);
  return (
    <g>
      <rect
        x={xx - 4.5}
        y={CLIP.y}
        width="9"
        height={CLIP.h}
        fill={water}
        opacity="0.5"
      />
      {canal && (
        <>
          <line
            x1={xx - 5}
            y1={CLIP.y}
            x2={xx - 5}
            y2={CLIP.y + CLIP.h}
            stroke={stone}
            strokeWidth="1.4"
            strokeDasharray="6 2"
          />
          <line
            x1={xx + 5}
            y1={CLIP.y}
            x2={xx + 5}
            y2={CLIP.y + CLIP.h}
            stroke={stone}
            strokeWidth="1.4"
            strokeDasharray="6 2"
          />
        </>
      )}
      <path
        d={`M${xx - 2.5} ${py(9.4)} l2.5 -4 2.5 4`}
        fill="none"
        stroke={waterDeep}
        strokeWidth="1.4"
      />
    </g>
  );
}

function Bell({ active }: { active?: boolean }) {
  const [x, y] = pt(BELL);
  return (
    <g>
      {active && (
        <circle cx={x} cy={y} r="9" fill={brassLight} opacity="0.45" />
      )}
      <ellipse cx={x} cy={y + 4} rx="6" ry="2" fill="#0b1b28" opacity="0.2" />
      <path
        d={`M${x - 5} ${y + 3} q0 -9 5 -10 q5 1 5 10z`}
        fill={brassLight}
        stroke={brass}
        strokeWidth="1"
      />
      <circle cx={x} cy={y + 4} r="1.4" fill={brass} />
      <circle cx={x} cy={y - 8} r="1.5" fill={brass} />
    </g>
  );
}

function Reed({ active }: { active?: boolean }) {
  const [x, y] = pt(REED);
  return (
    <g>
      {active && <circle cx={x} cy={y} r="9" fill="#bfe0a8" opacity="0.6" />}
      <path
        d={`M${x - 3} ${y + 3} q-1 -8 -3 -12 M${x} ${y + 3} V${y - 11} M${x + 3} ${y + 3} q1 -7 4 -10`}
        fill="none"
        stroke="#3f7d3a"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <rect
        x={x - 1.5}
        y={y - 13}
        width="3"
        height="6"
        rx="1.5"
        fill="#7a4b2a"
      />
    </g>
  );
}

function Tower({ mark, ghost }: { mark: Mark; ghost?: boolean }) {
  const [x, y] = pt(mark.at);
  return (
    <g transform={`translate(${x} ${y}) scale(1.3) translate(${-x} ${-y})`}>
      <TowerIcon mark={mark} ghost={ghost} />
    </g>
  );
}

function TowerIcon({ mark, ghost }: { mark: Mark; ghost?: boolean }) {
  const [x, y] = pt(mark.at);
  if (ghost)
    return (
      <g opacity="0.75">
        <path
          d={`M${x - 5} ${y + 2} V${y - 9} L${x} ${y - 16} L${x + 5} ${y - 9} V${y + 2}z`}
          fill="none"
          stroke={miss}
          strokeWidth="1.2"
          strokeDasharray="2.5 2"
        />
      </g>
    );
  if (mark.kind === 'chimney')
    return (
      <g>
        <ellipse cx={x} cy={y + 2} rx="6" ry="2" fill="#0b1b28" opacity="0.2" />
        <path
          d={`M${x - 5} ${y + 2} L${x - 3.5} ${y - 12} H${x + 3.5} L${x + 5} ${y + 2}z`}
          fill="#9a6b55"
          stroke="#6b4636"
          strokeWidth="0.8"
        />
        <rect
          x={x - 4.5}
          y={y - 14}
          width="9"
          height="3"
          rx="1"
          fill="#6b4636"
        />
        <circle cx={x + 2} cy={y - 18} r="3.5" fill="#ffffff" opacity="0.9" />
        <circle cx={x + 6} cy={y - 21} r="2.6" fill="#ffffff" opacity="0.8" />
      </g>
    );
  return (
    <g>
      <ellipse cx={x} cy={y + 2} rx="6" ry="2" fill="#0b1b28" opacity="0.2" />
      <rect
        x={x - 4.5}
        y={y - 10}
        width="9"
        height="12"
        fill="#c9b79a"
        stroke="#8c7a5c"
        strokeWidth="0.8"
      />
      <rect x={x - 1.5} y={y - 6} width="3" height="4" fill="#5a4a3a" />
      <path
        d={`M${x - 6} ${y - 10} L${x} ${y - 17} L${x + 6} ${y - 10}z`}
        fill="#8a3b3b"
      />
      <line
        x1={x}
        y1={y - 17}
        x2={x}
        y2={y - 22}
        stroke="#5a4a3a"
        strokeWidth="0.8"
      />
      <path d={`M${x} ${y - 22} l5 1.5 -5 1.5z`} fill={gold} />
    </g>
  );
}

/* ---------- Trails ---------- */

/** Draws a trail as SVG; lines run past the paper and are clipped. */
function TrailShape({
  trail,
  stroke,
  width,
  dash,
  opacity = 1,
  cap = 'round',
}: {
  trail: Trail;
  stroke: string;
  width: number;
  dash?: string;
  opacity?: number;
  cap?: 'round' | 'butt';
}) {
  const style = {
    fill: 'none',
    stroke,
    strokeWidth: width,
    strokeDasharray: dash,
    opacity,
    strokeLinecap: cap,
  } as const;
  if (trail.kind === 'circle') {
    const [x, y] = pt(trail.at);
    return <circle cx={x} cy={y} r={trail.r * CELL} {...style} />;
  }
  if (trail.kind === 'v')
    return (
      <line
        x1={px(trail.x)}
        y1={CLIP.y - 4}
        x2={px(trail.x)}
        y2={CLIP.y + CLIP.h + 4}
        {...style}
      />
    );
  if (trail.kind === 'h')
    return (
      <line
        x1={CLIP.x - 4}
        y1={py(trail.y)}
        x2={CLIP.x + CLIP.w + 4}
        y2={py(trail.y)}
        {...style}
      />
    );
  const [ax, ay] = trail.at;
  const from: Point = [ax - 12, ay - 12 * trail.slope];
  const to: Point = [ax + 12, ay + 12 * trail.slope];
  return (
    <line
      x1={px(from[0])}
      y1={py(from[1])}
      x2={px(to[0])}
      y2={py(to[1])}
      {...style}
    />
  );
}

type Look = 'wake' | 'one' | 'two' | 'crease' | 'gold';

/** A trail in one of the game's textures, so sheets differ by pattern too. */
function Path({ trail, look }: { trail: Trail; look: Look }) {
  if (look === 'wake')
    return (
      <g>
        <TrailShape trail={trail} stroke="#ffffff" width={8} opacity={0.75} />
        <TrailShape trail={trail} stroke={wake} width={2.4} dash="7 4" />
      </g>
    );
  if (look === 'gold')
    return (
      <g>
        <TrailShape trail={trail} stroke="#fff1c2" width={10} opacity={0.8} />
        <TrailShape trail={trail} stroke={gold} width={3.2} />
      </g>
    );
  if (look === 'one')
    return (
      <g>
        <TrailShape trail={trail} stroke="#ffffff" width={7} opacity={0.6} />
        <TrailShape trail={trail} stroke={teal} width={3.4} />
        <TrailShape trail={trail} stroke="#ffffff" width={1.6} dash="0.1 6" />
      </g>
    );
  if (look === 'two')
    return (
      <g>
        <TrailShape trail={trail} stroke="#ffffff" width={7} opacity={0.6} />
        <TrailShape
          trail={trail}
          stroke={coral}
          width={4.2}
          dash="9 5"
          cap="butt"
        />
        <TrailShape
          trail={trail}
          stroke="#ffffff"
          width={1}
          dash="9 5"
          cap="butt"
        />
      </g>
    );
  return (
    <g>
      <TrailShape trail={trail} stroke="#efe4ff" width={7} opacity={0.7} />
      <TrailShape trail={trail} stroke={violet} width={2} dash="11 4" />
    </g>
  );
}

/* ---------- Pin and markers ---------- */

function BrassPin({ at, solved }: { at: Point; solved: boolean }) {
  const [x, y] = pt(at);
  const right = at[0] < 8;
  const up = at[1] < 9;
  return (
    <g>
      {solved && (
        <g fill="none" stroke={gold}>
          <circle cx={x} cy={y} r="11" strokeWidth="1.6" opacity="0.7" />
          <circle cx={x} cy={y} r="16" strokeWidth="1" opacity="0.45" />
        </g>
      )}
      <circle cx={x + 1} cy={y + 2} r="6.5" fill="#0b1b28" opacity="0.2" />
      <circle
        cx={x}
        cy={y}
        r="6.5"
        fill="#fff7e0"
        stroke={brass}
        strokeWidth="1.6"
      />
      <path
        d={`M${x - 4.5} ${y} H${x + 4.5} M${x} ${y - 4.5} V${y + 4.5}`}
        stroke={brass}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Tab
        x={x + (right ? 22 : -22)}
        y={y + (up ? -12 : 12)}
        text={`(${at[0]}, ${at[1]})`}
        fill={solved ? '#8a5a12' : ink}
        size={11}
        padding={3}
      />
    </g>
  );
}

const MissRing = ({ at }: { at: Point }) => {
  const [x, y] = pt(at);
  return (
    <circle
      cx={x}
      cy={y}
      r="12"
      fill="none"
      stroke={miss}
      strokeWidth="2.4"
      strokeDasharray="4 3"
    />
  );
};

function KiteGlyph({
  at,
  colour,
}: {
  at: readonly [number, number];
  colour: string;
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(-14)`}>
      <path
        d="M0 -7 L5 0 L0 9 L-5 0z"
        fill={colour}
        stroke="#ffffff"
        strokeWidth="1"
      />
      <path d="M0 -7 V9 M-5 0 H5" stroke="#7a4b2a" strokeWidth="0.6" />
    </g>
  );
}

/* ---------- The side panel ---------- */

function Compass({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="13" fill="#ffffff" stroke="#d8ccb2" />
      <path d="M0 -11 L3 0 L0 11 L-3 0z" fill="#c9b79a" />
      <path d="M0 -11 L3 0 H-3z" fill={coral} />
      <path d="M-11 0 L0 -3 L11 0 L0 3z" fill="#9fb0bf" opacity="0.8" />
      <text
        y="-15"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={ink}
      >
        N
      </text>
    </g>
  );
}

function Chip({
  x,
  y,
  w,
  text,
  chosen,
  onClick,
  swatch,
}: {
  x: number;
  y: number;
  w: number;
  text: string;
  chosen: boolean;
  onClick?: () => void;
  swatch?: ReactNode;
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={onClick ? 'ls-game-touch' : undefined}
      onClick={onClick}
    >
      <rect
        width={w}
        height="18"
        rx="9"
        fill={chosen ? '#fff1c9' : '#f6f2ea'}
        stroke={chosen ? brass : '#ddd3c0'}
        strokeWidth={chosen ? 1.6 : 1}
      />
      {swatch}
      <text
        x={swatch ? w / 2 + 6 : w / 2}
        y="12.6"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={ink}
      >
        {text}
      </text>
    </g>
  );
}

/** A small original icon for each stamp, in a 28 by 28 box centred on 0. */
function StampIcon({ short }: { short: string }) {
  const s = { fill: 'none', stroke: '#8a3b2a', strokeWidth: 1.5 } as const;
  switch (short) {
    case 'l1':
      return (
        <g {...s}>
          <path d="M-9 4 q9 -16 18 0 M-6 4 q6 -10 12 0 M-10 6 h20" />
        </g>
      );
    case 'l2':
      return (
        <g {...s}>
          <path d="M-9 8 v-10 l3 -4 3 4 v10 M3 8 v-10 l3 -4 3 4 v10 M0 -10 v20" />
        </g>
      );
    case 'l3':
      return (
        <g {...s}>
          <path d="M-4 9 q-2 -10 -1 -18 M4 9 q2 -10 1 -18 M-7 -6 h14" />
        </g>
      );
    case 'l4':
      return (
        <g {...s}>
          <path d="M-4 9 l1 -12 h6 l1 12z M0 -6 q4 -4 2 -8 q5 1 4 6" />
        </g>
      );
    case 'l5':
      return (
        <g {...s}>
          <path d="M0 -10 q8 10 0 18 q-8 -8 0 -18z M-9 -4 v-6 M9 -4 v-6" />
        </g>
      );
    case 'l6':
      return (
        <g {...s}>
          <path d="M-8 6 a9 9 0 0 1 12 -14 a5 5 0 0 1 -3 8" />
        </g>
      );
    case 'l7':
      return (
        <g {...s}>
          <path d="M-8 -8 L8 8 M8 -8 L-8 8 M-8 -8 q4 0 5 4 M8 -8 q-4 0 -5 4" />
        </g>
      );
    case 'l8':
      return (
        <g {...s}>
          <path d="M-10 2 q0 -8 10 -8 q9 0 9 7 q0 4 -6 4 h-9 q-4 0 -4 -3z M9 0 l4 -6 M9 1 l5 -1" />
        </g>
      );
    case 'r1':
      return (
        <g {...s}>
          <path d="M-8 -8 v16 M8 -8 v16 M-8 -2 h6 M8 -2 h-6 M-2 -8 v16 M2 -8 v16" />
        </g>
      );
    case 'r2':
      return (
        <g {...s}>
          <path d="M0 6 q-6 -10 -11 -10 q4 8 11 10 q6 -10 11 -10 q-4 8 -11 10z" />
        </g>
      );
    case 'r3':
      return (
        <g {...s}>
          <path d="M-8 -4 v8 a8 3 0 0 0 16 0 v-8 a8 3 0 0 0 -16 0 a8 3 0 0 0 16 0" />
        </g>
      );
    default:
      return (
        <g {...s}>
          <path d="M0 -10 V8 M0 -9 L8 4 H0 M-9 8 h18 l-3 3 h-12z M-8 -8 l1 2 M8 -10 l-1 2" />
        </g>
      );
  }
}

function Stamp({ short }: { short: string }) {
  return (
    <g transform="translate(415 214)">
      <circle r="24" fill="#fff4e6" stroke="#b5533c" strokeWidth="2" />
      <circle
        r="20"
        fill="none"
        stroke="#b5533c"
        strokeWidth="0.8"
        strokeDasharray="2 2"
      />
      <g transform="translate(0 -3) scale(0.9)">
        <StampIcon short={short} />
      </g>
      <Tab
        x={0}
        y={20}
        text={STAMPS[short] ?? 'Stamp'}
        fill="#b5533c"
        size={11}
        padding={4}
      />
    </g>
  );
}

/** The finale's ending, drawn in the panel: rain gardens or the travelling library. */
function Ending({ fin }: { fin: 'west' | 'east' }) {
  const west = fin === 'west';
  return (
    <g transform="translate(364 182)">
      <rect
        width="102"
        height="62"
        rx="8"
        fill={west ? '#eef7ee' : '#f8efe8'}
        stroke={west ? '#2f6b3c' : '#7a2f20'}
      />
      {west ? (
        <g>
          {[18, 38, 58, 78].map((x, i) => (
            <g key={x}>
              <path
                d={`M${x} 26 q0 -12 0 -16`}
                stroke="#2f6b3c"
                strokeWidth="1.2"
              />
              <path
                d={`M${x} ${16 + (i % 2) * 3} q-8 -6 -10 2 q6 4 10 -2z M${x} ${12 + (i % 2) * 3} q8 -6 10 2 q-6 4 -10 -2z`}
                fill={i % 2 ? '#4f9a5c' : '#7ab88a'}
              />
              <circle
                cx={x}
                cy={33}
                r={3 + (i % 2)}
                fill="none"
                stroke="#5f9fd0"
                strokeWidth="1.2"
              />
            </g>
          ))}
        </g>
      ) : (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect
                x={20 + i * 17}
                y={8 + (i % 2) * 2}
                width="12"
                height="20"
                rx="1.5"
                fill={['#c2533a', '#3d6fa5', '#7a5aa6', '#2f7d5b'][i]}
              />
              <path
                d={`M${23 + i * 17} 30 V40 M${29 + i * 17} 30 V40`}
                stroke={brass}
                strokeWidth="1.4"
              />
            </g>
          ))}
        </g>
      )}
      <text
        x="51"
        y="55"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fill={west ? '#2f6b3c' : '#7a2f20'}
      >
        {west ? 'Rain gardens' : 'Travelling library'}
      </text>
    </g>
  );
}

function PanelFrame({
  title,
  night,
  sheet,
}: {
  title: string;
  night: boolean;
  sheet: string;
}) {
  return (
    <g>
      <Shadow dy={3} opacity={0.14}>
        <rect x="356" y="14" width="118" height="236" rx="12" />
      </Shadow>
      <rect
        x="356"
        y="14"
        width="118"
        height="236"
        rx="12"
        fill={night ? '#eef0fb' : '#ffffff'}
        opacity="0.93"
        stroke="#e2d8c4"
      />
      <Compass x={378} y={44} />
      <text x="398" y="36" fontSize="11" fontWeight="700" fill="#7a6a4f">
        {sheet}
      </text>
      <text x="398" y="52" fontSize="14" fontWeight="800" fill={ink}>
        {title}
      </text>
    </g>
  );
}

const Line = ({
  y,
  label,
  value,
}: {
  y: number;
  label: string;
  value: string;
}) => (
  <g>
    <text x="366" y={y} fontSize="11" fontWeight="700" fill="#7a6a4f">
      {label}
    </text>
    <text
      x="464"
      y={y}
      textAnchor="end"
      fontSize="11"
      fontWeight="800"
      fill={ink}
    >
      {value}
    </text>
  </g>
);

function Status({
  solved,
  misconception,
  tested,
  y = 172,
}: {
  solved: boolean;
  misconception: string | null;
  tested: boolean;
  y?: number;
}) {
  if (!tested || solved || !misconception) return null;
  return (
    <g transform={`translate(364 ${y})`}>
      <rect
        x="-2"
        width="106"
        height="34"
        rx="8"
        fill="#fff1ea"
        stroke={miss}
      />
      <text
        x="51"
        y="14"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={miss}
      >
        Observed
      </text>
      <text
        x="51"
        y="27"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={ink}
      >
        {OBSERVED[misconception] ?? 'Check the flight'}
      </text>
    </g>
  );
}

/* ---------- Support pictures ---------- */

function RightTriangles({
  centre,
  pairs,
}: {
  centre: Point;
  pairs: readonly Point[];
}) {
  const [cx, cy] = pt(centre);
  return (
    <g fill="#ffe7a8" fillOpacity="0.35" stroke={brass} strokeWidth="1.4">
      {pairs.map((p) => {
        const [x, y] = pt(p);
        return (
          <g key={p.join()}>
            <path d={`M${cx} ${cy} L${x} ${cy} L${x} ${y}z`} />
            <path
              d={`M${x + (x > cx ? -5 : 5)} ${cy} v${y < cy ? -5 : 5} h${x > cx ? 5 : -5}`}
              fill="none"
            />
          </g>
        );
      })}
    </g>
  );
}

function Rulers({ points }: { points: readonly (readonly [Point, Point])[] }) {
  return (
    <g stroke={brass} strokeWidth="3" strokeLinecap="round" opacity="0.8">
      {points.map(([a, b]) => {
        const [x1, y1] = pt(a);
        const [x2, y2] = pt(b);
        return (
          <g key={`${a.join()}-${b.join()}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} />
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#fff6d8"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
          </g>
        );
      })}
    </g>
  );
}

function Support({ short, data }: { short: string; data: AtlasData }) {
  if (short === 'l1') {
    const [x, y] = pt(BELL);
    return (
      <g>
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a} ${x} ${y})`}>
            <line
              x1={x}
              y1={y}
              x2={x + 2 * CELL}
              y2={y}
              stroke={brass}
              strokeWidth="2"
              strokeDasharray={`${CELL - 2} 2`}
            />
            <circle cx={x + CELL} cy={y} r="2.2" fill={brass} />
          </g>
        ))}
        <path
          d={`M${x + 2 * CELL} ${y} A${2 * CELL} ${2 * CELL} 0 0 0 ${x} ${y - 2 * CELL}`}
          fill="none"
          stroke={brass}
          strokeWidth="1.2"
          markerEnd=""
        />
      </g>
    );
  }
  if (short === 'l2') {
    return (
      <g fill={brass}>
        {[-3, -2, -1, 1, 2, 3].map((d) => (
          <rect key={d} x={px(5 + d) - 1} y={py(3) - 6} width="2" height="12" />
        ))}
        <circle
          cx={px(5)}
          cy={py(3)}
          r="3.5"
          fill="none"
          stroke={brass}
          strokeWidth="1.5"
        />
      </g>
    );
  }
  if (short === 'l3' || short === 'r1') {
    const vertical = short === 'r1';
    const reach = vertical ? 4 : 2;
    const along = [2, 8];
    return (
      <g fill="none" stroke={brass} strokeWidth="1.8">
        {along.flatMap((a) =>
          [-1, 1].map((side) => {
            const base: Point = vertical ? [5, a] : [a, 5];
            const end: Point = vertical
              ? [5 + side * reach, a]
              : [a, 5 + side * reach];
            const [x1, y1] = pt(base);
            const [x2, y2] = pt(end);
            const sq = 5;
            return (
              <g key={`${a}-${side}`}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} />
                {vertical ? (
                  <path d={`M${x1 + side * sq} ${y1} v-${sq} h${-side * sq}`} />
                ) : (
                  <path d={`M${x1} ${y1 - side * sq} h${sq} v${side * sq}`} />
                )}
              </g>
            );
          }),
        )}
      </g>
    );
  }
  if (short === 'l4' && data.mode === 'fold') {
    const [a, b] = data.marks.map((m) => pt(m.at));
    const target = pt([3, 4]);
    return (
      <g stroke={brass} strokeWidth="1.6" strokeDasharray="5 3" fill="none">
        <line x1={a[0]} y1={a[1]} x2={target[0]} y2={target[1]} />
        <line x1={b[0]} y1={b[1]} x2={target[0]} y2={target[1]} />
        <circle
          cx={target[0]}
          cy={target[1]}
          r="4"
          fill={brassLight}
          strokeDasharray=""
        />
      </g>
    );
  }
  if (short === 'l6')
    return (
      <RightTriangles
        centre={BELL}
        pairs={[
          [2, 9],
          [1, 8],
        ]}
      />
    );
  if (short === 'l8')
    return (
      <RightTriangles
        centre={[5, 5]}
        pairs={[
          [1, 8],
          [9, 8],
        ]}
      />
    );
  if (short === 'l7' || short === 'bonus') {
    const c: Point = short === 'l7' ? [4, 5] : [5, 5];
    const d = 2;
    const pts: Point[] = [
      [c[0] + d, c[1] + d],
      [c[0] - d, c[1] + d],
      [c[0] - d, c[1] - d],
      [c[0] + d, c[1] - d],
    ];
    return (
      <Rulers
        points={pts.flatMap(
          (p) =>
            [
              [p, [c[0], p[1]]],
              [p, [p[0], c[1]]],
            ] as const,
        )}
      />
    );
  }
  if (short === 'r2') {
    const [x, y] = pt([5, 5]);
    return (
      <g>
        <path
          d={`M${x} ${y} L${x + 3 * CELL} ${y - 3 * CELL} M${x} ${y} L${x - 3 * CELL} ${y - 3 * CELL}`}
          stroke={brass}
          strokeWidth="2"
          fill="none"
        />
        <path
          d={`M${x + 8} ${y - 8} L${x} ${y - 16} L${x - 8} ${y - 8}`}
          stroke={brass}
          strokeWidth="1.4"
          fill="#ffe7a8"
          fillOpacity="0.5"
        />
      </g>
    );
  }
  if (short === 'r3') {
    return (
      <g stroke={brass} strokeWidth="1.8" fill="none" strokeDasharray="4 3">
        {[1, 9].map((x) => (
          <line key={x} x1={px(x)} y1={py(3)} x2={px(x)} y2={py(7)} />
        ))}
      </g>
    );
  }
  return null;
}

/* ---------- Mode scenes ---------- */

type Inner = SceneProps & { readonly id: string };

function SweepScene({
  data,
  props,
}: {
  data: Extract<AtlasData, { mode: 'sweep' }>;
  props: Inner;
}) {
  const { setup, outcome, onSet, misconception, supported, level } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const hook = (
    HOOKS.includes(setup.hook as HookId) ? setup.hook : 'bell'
  ) as HookId;
  const reach = Number(setup.reach);
  const pin = pinOf(setup);
  const trails = sweepTrails(hook, reach);
  const short = shortId(level.id);
  // Where the cord reaches the trail: towards the pin for a point hook.
  const cords: (readonly [
    readonly [number, number],
    readonly [number, number],
  ])[] = [];
  if (hook === 'bell' || hook === 'reed') {
    const c = hook === 'bell' ? BELL : REED;
    const dx = pin[0] - c[0];
    const dy = pin[1] - c[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = len === 1 && dx === 0 && dy === 0 ? 1 : dx / len;
    const uy = dx === 0 && dy === 0 ? 0 : dy / len;
    cords.push([pt(c), [px(c[0] + ux * reach), py(c[1] + uy * reach)]]);
  } else if (hook === 'brook') {
    const x = Math.min(10, Math.max(0, pin[0]));
    cords.push(
      [pt([x, 5]), pt([x, 5 + reach])],
      [pt([x, 5]), pt([x, 5 - reach])],
    );
  } else {
    const y = Math.min(10, Math.max(0, pin[1]));
    cords.push(
      [pt([5, y]), pt([5 + reach, y])],
      [pt([5, y]), pt([5 - reach, y])],
    );
  }
  return (
    <g>
      {data.northwest && (
        <rect
          x={px(0) - 6}
          y={py(10) - 6}
          width={5 * CELL + 6}
          height={5 * CELL + 6}
          fill="#cfe3f3"
          opacity="0.45"
          rx="4"
        />
      )}
      {data.window && (
        <rect
          x={data.window.axis === 'x' ? px(data.window.value) - 8 : CLIP.x}
          y={data.window.axis === 'x' ? CLIP.y : py(data.window.value) - 8}
          width={data.window.axis === 'x' ? 16 : CLIP.w}
          height={data.window.axis === 'x' ? CLIP.h : 16}
          fill="#ffe08a"
          opacity="0.4"
          rx="8"
        />
      )}
      <Brook />
      <Channel canal />
      <Pegs hidden={pin} />
      <g clipPath={`url(#${props.id})`}>
        {supported && <Support short={short} data={data} />}
        {trails.map((trail) => (
          <Path
            key={JSON.stringify(trail)}
            trail={trail}
            look={solved ? 'gold' : 'wake'}
          />
        ))}
        {cords.map(([a, b]) => (
          <g key={`${a.join()}-${b.join()}`}>
            <line
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke="#7a4b2a"
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
            <KiteGlyph at={b} colour={solved ? gold : '#e76f51'} />
          </g>
        ))}
        {(hook === 'brook' || hook === 'canal') && (
          <rect
            x={cords[0][0][0] - 5}
            y={cords[0][0][1] - 4}
            width="10"
            height="8"
            rx="2"
            fill="#8b5a33"
            stroke="#5a3a22"
          />
        )}
      </g>
      <Reed active={hook === 'reed'} />
      <Bell active={hook === 'bell'} />
      {data.window && (
        <Tab
          // On the band, at the end the pin is not using.
          x={
            data.window.axis === 'x'
              ? px(data.window.value)
              : px(pin[0] > 5 ? 1.2 : 8.8)
          }
          y={data.window.axis === 'x' ? py(10) - 15 : py(data.window.value)}
          text="window"
          fill="#9a6b12"
          size={11}
          padding={3}
        />
      )}
      {tested && <MissRing at={pin} />}
      <BrassPin at={pin} solved={solved} />
      {!solved && (
        <PegTaps onTap={([x, y]) => (onSet('x', x), onSet('y', y))} />
      )}
      <PanelFrame title="Sweep" sheet={sheetLabel(short)} night={false} />
      <text x="366" y="78" fontSize="11" fontWeight="700" fill="#7a6a4f">
        Hook the cord
      </text>
      {HOOKS.map((h, i) => (
        <Chip
          key={h}
          x={364 + (i % 2) * 52}
          y={84 + Math.floor(i / 2) * 22}
          w={48}
          text={h[0].toUpperCase() + h.slice(1)}
          chosen={hook === h}
          onClick={solved ? undefined : () => onSet('hook', h)}
        />
      ))}
      <Line
        y={146}
        label="Reach"
        value={`${reach} unit${reach === 1 ? '' : 's'}`}
      />
      <Line y={162} label="Pin" value={`(${pin[0]}, ${pin[1]})`} />
      <Status solved={solved} misconception={misconception} tested={tested} />
      {!tested && !solved && (
        <g transform="translate(366 178)">
          <line x1="0" y1="4" x2="22" y2="4" stroke="#ffffff" strokeWidth="7" />
          <line
            x1="0"
            y1="4"
            x2="22"
            y2="4"
            stroke={wake}
            strokeWidth="2.4"
            strokeDasharray="7 4"
          />
          <text x="28" y="8" fontSize="11" fontWeight="700" fill={ink}>
            kite’s wake
          </text>
        </g>
      )}
      {solved && <Stamp short={short} />}
    </g>
  );
}

function FoldScene({
  data,
  props,
}: {
  data: Extract<AtlasData, { mode: 'fold' }>;
  props: Inner;
}) {
  const { setup, outcome, onSet, misconception, supported, level } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const crease = (
    CREASES.includes(setup.crease as CreaseId) ? setup.crease : 'upright'
  ) as CreaseId;
  const k = Number(setup.k);
  const creases = creaseTrails(crease, k);
  const short = shortId(level.id);
  const [a, b] = data.marks;
  const ghost = a && b && tested ? reflect(creases[0], a.at) : null;
  const mid: Point | null =
    a && b ? [(a.at[0] + b.at[0]) / 2, (a.at[1] + b.at[1]) / 2] : null;
  const pick = ([x, y]: Point) => {
    const value =
      crease === 'upright'
        ? x
        : crease === 'level'
          ? y
          : crease === 'rising'
            ? x - (y - 5)
            : x + (y - 5);
    if (value >= 1 && value <= 9) onSet('k', value);
  };
  return (
    <g>
      {data.streams.map((s) =>
        s.kind === 'h' ? (
          <Brook key="h" y={s.y} />
        ) : s.kind === 'v' ? (
          <Channel key="v" x={s.x} />
        ) : null,
      )}
      <Pegs />
      <g clipPath={`url(#${props.id})`}>
        {/* The far side of a single crease is shaded, like a lifted flap. */}
        {creases.length === 1 && creases[0].kind !== 'circle' && (
          <Flap trail={creases[0]} />
        )}
        {supported && <Support short={short} data={data} />}
        {data.thread && a && b && (
          <line
            x1={px(a.at[0])}
            y1={py(a.at[1])}
            x2={px(b.at[0])}
            y2={py(b.at[1])}
            stroke="#8a6a4a"
            strokeWidth="1.4"
            strokeDasharray="2 2"
          />
        )}
        {creases.map((trail) => (
          <Path
            key={JSON.stringify(trail)}
            trail={trail}
            look={solved ? 'gold' : 'crease'}
          />
        ))}
      </g>
      {data.streams.length > 0 && (
        <g>
          <Tab
            x={px(4)}
            y={py(10) - 2}
            text="channel"
            fill={waterDeep}
            size={11}
            padding={3}
          />
          <Tab
            x={px(9.3)}
            y={py(5) - 13}
            text="Brook"
            fill={waterDeep}
            size={11}
            padding={3}
          />
        </g>
      )}
      {data.marks.map((mark) => (
        <Tower key={mark.name} mark={mark} />
      ))}
      {ghost && b && (ghost[0] !== b.at[0] || ghost[1] !== b.at[1]) && (
        <g>
          {ghost[0] >= -0.5 &&
            ghost[0] <= 10.5 &&
            ghost[1] >= -0.5 &&
            ghost[1] <= 10.5 && <Tower mark={{ ...a, at: ghost }} ghost />}
          <MissRing at={b.at} />
        </g>
      )}
      {tested && !a && <MissRing at={[4, 5]} />}
      {solved && mid && (
        <g>
          {[a, b].map((m) => {
            const [x, y] = pt(m.at);
            const [mx, my] = pt(mid);
            return (
              <path
                key={m.name}
                d={`M${x} ${y - 8} Q${(x + mx) / 2 + (my - y) * 0.3} ${(y + my) / 2 - 18 + (x - mx) * 0.1} ${mx} ${my - 6}`}
                fill="none"
                stroke={gold}
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
            );
          })}
          <circle
            cx={pt(mid)[0]}
            cy={pt(mid)[1]}
            r="6"
            fill={gold}
            opacity="0.85"
          />
        </g>
      )}
      {solved && !a && (
        <circle cx={px(4)} cy={py(5)} r="7" fill={gold} opacity="0.85" />
      )}
      {!solved && <PegTaps onTap={pick} />}
      <PanelFrame title="Fold" sheet={sheetLabel(short)} night={false} />
      <text x="366" y="78" fontSize="11" fontWeight="700" fill="#7a6a4f">
        Crease family
      </text>
      {CREASES.map((c, i) => (
        <Chip
          key={c}
          x={364 + (i % 2) * 52}
          y={84 + Math.floor(i / 2) * 22}
          w={i === 4 ? 100 : 48}
          text={CREASE_LABELS[c].split(/[ :]/)[0]}
          chosen={crease === c}
          onClick={solved ? undefined : () => onSet('crease', c)}
        />
      ))}
      <Line y={162} label="Index k" value={String(k)} />
      <Status solved={solved} misconception={misconception} tested={tested} />
      {!tested && !solved && (
        <g transform="translate(366 178)">
          <line x1="0" y1="4" x2="22" y2="4" stroke="#efe4ff" strokeWidth="7" />
          <line
            x1="0"
            y1="4"
            x2="22"
            y2="4"
            stroke={violet}
            strokeWidth="2"
            strokeDasharray="11 4"
          />
          <text x="28" y="8" fontSize="11" fontWeight="700" fill={ink}>
            your crease
          </text>
        </g>
      )}
      {solved && <Stamp short={short} />}
    </g>
  );
}

/** Light shading on one side of a straight crease. */
function Flap({ trail }: { trail: Trail }) {
  const big = 40;
  let d = '';
  if (trail.kind === 'v')
    d = `M${px(trail.x)} ${-big} H${480 + big} V${260 + big} H${px(trail.x)}z`;
  else if (trail.kind === 'h')
    d = `M${-big} ${py(trail.y)} H${480 + big} V${-big} H${-big}z`;
  else if (trail.kind === 'diag') {
    const [ax, ay] = trail.at;
    const a = pt([ax - 14, ay - 14 * trail.slope]);
    const b = pt([ax + 14, ay + 14 * trail.slope]);
    d = `M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${b[0] + 300} ${b[1] - 300 * trail.slope} L${a[0] + 300} ${a[1] - 300}z`;
  }
  return <path d={d} fill="#e9e2f5" opacity="0.4" />;
}

function SheetCard({
  y,
  label,
  name,
  look,
  onClick,
  raised,
}: {
  y: number;
  label: string;
  name: string;
  look: 'one' | 'two';
  onClick?: () => void;
  raised?: boolean;
}) {
  return (
    <g
      transform={`translate(364 ${y})`}
      className={onClick ? 'ls-game-touch' : undefined}
      onClick={onClick}
    >
      {raised && (
        <path
          d="M84 0 h18 v18z"
          fill="#0b1b28"
          opacity="0.12"
          transform="translate(2 3)"
        />
      )}
      <rect width="102" height="34" rx="6" fill="#fdfbf6" stroke="#d8ccb2" />
      {raised && (
        <path
          d="M86 0 h10 a6 6 0 0 1 6 6 v10z"
          fill="#efe6d2"
          stroke="#d3c4a3"
          strokeWidth="0.6"
        />
      )}
      <text x="8" y="14" fontSize="11" fontWeight="700" fill="#7a6a4f">
        {label}
      </text>
      <text x="8" y="28" fontSize="12" fontWeight="800" fill={ink}>
        {name}
      </text>
      <g transform="translate(58 22)">
        {look === 'one' ? (
          <>
            <line
              x1="0"
              y1="0"
              x2="34"
              y2="0"
              stroke={teal}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="0"
              x2="34"
              y2="0"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeDasharray="0.1 6"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <line
              x1="0"
              y1="0"
              x2="34"
              y2="0"
              stroke={coral}
              strokeWidth="4.2"
              strokeDasharray="9 5"
            />
            <line
              x1="0"
              y1="0"
              x2="34"
              y2="0"
              stroke="#ffffff"
              strokeWidth="1"
              strokeDasharray="9 5"
            />
          </>
        )}
      </g>
    </g>
  );
}

function LocateScene({
  data,
  props,
}: {
  data: Extract<AtlasData, { mode: 'locate' }>;
  props: Inner;
}) {
  const { setup, outcome, onSet, misconception, supported, level } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const one = sheetById(data, setup.one);
  const two = sheetById(data, setup.two);
  const pin = pinOf(setup);
  const short = shortId(level.id);
  const night = short === 'bonus';
  const cycle = (key: 'one' | 'two', current: string) => {
    const i = data.sheets.findIndex((s) => s.id === current);
    onSet(key, data.sheets[(i + 1) % data.sheets.length].id);
  };
  const fin = short === 'l8' && solved ? finaleFin(setup) : null;
  return (
    <g>
      {data.features.includes('brook') && <Brook />}
      {data.features.includes('canal') && <Channel canal />}
      <Pegs hidden={pin} />
      <g clipPath={`url(#${props.id})`}>
        {supported && <Support short={short} data={data} />}
        {one.trails.map((trail) => (
          <Path
            key={`1-${JSON.stringify(trail)}`}
            trail={trail}
            look={solved ? 'gold' : 'one'}
          />
        ))}
        {two.trails.map((trail) => (
          <Path
            key={`2-${JSON.stringify(trail)}`}
            trail={trail}
            look={solved ? 'gold' : 'two'}
          />
        ))}
      </g>
      {data.features.includes('bell') && <Bell />}
      {data.marks.map((mark) => (
        <Tower key={mark.name} mark={mark} />
      ))}
      {solved && short === 'l5' && (
        <path
          d={`M${px(5)} ${py(8) - 8} q-6 -8 0 -14 q6 -6 0 -12`}
          fill="none"
          stroke={water}
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}
      {fin && (
        <g>
          {fin === 'west' ? (
            <path
              d={`M${px(1)} ${py(8)} m-10 0 q4 -12 10 -12 q6 0 10 12`}
              fill="#7ab88a"
              opacity="0.6"
            />
          ) : (
            <path
              d={`M${px(9) - 8} ${py(8) - 3} h16 v-12 h-16z M${px(9)} ${py(8) - 15} v12`}
              fill="#c2533a"
              opacity="0.5"
              stroke="#7a2f20"
            />
          )}
        </g>
      )}
      {tested && <MissRing at={pin} />}
      <BrassPin at={pin} solved={solved} />
      {!solved && (
        <PegTaps onTap={([x, y]) => (onSet('x', x), onSet('y', y))} />
      )}
      <PanelFrame title="Locate" sheet={sheetLabel(short)} night={night} />
      <SheetCard
        y={66}
        label="Sheet one"
        name={one.name}
        look="one"
        onClick={solved ? undefined : () => cycle('one', one.id)}
      />
      <SheetCard
        y={104}
        label="Sheet two"
        name={two.name}
        look="two"
        raised
        onClick={solved ? undefined : () => cycle('two', two.id)}
      />
      <Line y={154} label="Land" value={data.side.words} />
      <Line y={170} label="Pin" value={`(${pin[0]}, ${pin[1]})`} />
      <Status
        solved={solved}
        misconception={misconception}
        tested={tested}
        y={180}
      />
      {!tested && !solved && (
        <text
          x="415"
          y="196"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#7a6a4f"
        >
          <tspan x="415">Tap a card to</tspan>
          <tspan x="415" dy="13">
            change its sheet
          </tspan>
        </text>
      )}
      {solved && !fin && <Stamp short={short} />}
      {fin && <Ending fin={fin} />}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('rainwhale');
  const data = atlasData(props.level);
  const short = shortId(props.level.id);
  const night = short === 'bonus';
  const solved = props.outcome === 'solved';
  const fin = short === 'l8' && solved ? finaleFin(props.setup) : null;
  const inner = { ...props, id: `${id}-clip` };
  return (
    <g>
      <Backdrop id={id} night={night} />
      <Whale
        id={id}
        shown={restored(props.level.id, solved)}
        fin={fin}
        night={night}
      />
      <Veni night={night} solved={solved} />
      <Paper id={id} night={night} />
      <Grid />
      {data.mode === 'sweep' && <SweepScene data={data} props={inner} />}
      {data.mode === 'fold' && <FoldScene data={data} props={inner} />}
      {data.mode === 'locate' && <LocateScene data={data} props={inner} />}
    </g>
  );
}

/* ---------- 3D ---------- */

/** The drafting board tilts towards the viewer so the sheet reads clearly. */
const TILT = 32;
const T = (TILT * Math.PI) / 180;
const S = 0.2;
const BOARD: V3 = [0, 0.36, 0];
const FLOOR = -0.9;

/** A point on the board: map x and y, then height above the paper. */
function on([x, y]: readonly [number, number], h = 0): V3 {
  const u = (x - 5) * S;
  const v = (y - 5) * S;
  return [
    BOARD[0] + u,
    BOARD[1] + v * Math.sin(T) + h * Math.cos(T),
    BOARD[2] - v * Math.cos(T) + h * Math.sin(T),
  ];
}
const flat = { turn: [0, TILT] as [number, number] };

/** Clips a straight trail to the sheet, returning its two ends in map units. */
function ends(trail: Trail, lo = -0.4, hi = 10.4): [Point, Point] | null {
  if (trail.kind === 'v')
    return trail.x < lo || trail.x > hi
      ? null
      : [
          [trail.x, lo],
          [trail.x, hi],
        ];
  if (trail.kind === 'h')
    return trail.y < lo || trail.y > hi
      ? null
      : [
          [lo, trail.y],
          [hi, trail.y],
        ];
  if (trail.kind === 'diag') {
    const [ax, ay] = trail.at;
    const s = trail.slope;
    // y = ay + s (x - ax); keep x and y within [lo, hi].
    const xs = [lo, hi, ax + (lo - ay) / s, ax + (hi - ay) / s]
      .filter((x) => x >= lo - 1e-9 && x <= hi + 1e-9)
      .map((x) => [x, ay + s * (x - ax)] as Point)
      .filter(([, y]) => y >= lo - 1e-9 && y <= hi + 1e-9);
    if (xs.length < 2) return null;
    xs.sort((p, q) => p[0] - q[0]);
    return [xs[0], xs[xs.length - 1]];
  }
  return null;
}

function trail3(
  trail: Trail,
  color: string,
  h: number,
  extra: Partial<Solid> = {},
  thick = 0.035,
): Solid[] {
  if (trail.kind === 'circle') {
    const d = trail.r * S * 2;
    return [
      {
        shape: 'torus',
        at: on(trail.at, h),
        size: [d + thick, thick, d + thick],
        color,
        ...flat,
        ...extra,
      },
    ];
  }
  const e = ends(trail);
  if (!e) return [];
  return [stick(on(e[0], h), on(e[1], h), thick, color, extra)];
}

function setting3(night: boolean, shown: number): Solid[] {
  const solids: Solid[] = [];
  // The lake, the far shore and misty hills.
  solids.push(
    {
      shape: 'box',
      at: [0, FLOOR - 0.12, -6],
      size: [40, 0.04, 22],
      color: night ? '#26315a' : '#6f9db6',
      rough: 0.12,
    },
    {
      shape: 'box',
      at: [0, FLOOR - 0.09, -14],
      size: [40, 0.05, 4],
      color: night ? '#2b3658' : '#7d9a86',
      rough: 0.9,
    },
  );
  const hills: [number, number, number, number, string][] = [
    [-7, -15, 6, 2.6, night ? '#323c66' : '#9db2c5'],
    [-1.5, -16, 7, 3.4, night ? '#2b345c' : '#8ea7bc'],
    [5, -15.5, 6, 2.4, night ? '#36416c' : '#a6bacb'],
    [10, -14, 5, 1.8, night ? '#2f3962' : '#9ab0c2'],
  ];
  for (const [x, z, w, hgt, c] of hills)
    solids.push({
      shape: 'sphere',
      at: [x, FLOOR, z],
      size: [w, hgt, w * 0.5],
      color: c,
      rough: 1,
    });
  // The wooden jetty.
  for (let i = 0; i < 7; i += 1)
    solids.push({
      shape: 'box',
      at: [0, FLOOR - 0.03, -1.5 + i * 0.5],
      size: [4.4, 0.06, 0.46],
      color: i % 2 ? '#8a5d3b' : '#9a6a44',
      rough: 0.75,
    });
  for (const x of [-2.1, 2.1])
    for (const z of [-1.6, 1.5])
      solids.push({
        shape: 'cylinder',
        at: [x, FLOOR - 0.3, z],
        size: [0.14, 0.6, 0.14],
        color: '#5a3a22',
        sides: 8,
      });
  // Reeds at the jetty's edge.
  for (const [x, z] of [
    [-2.4, -1.2],
    [2.5, 0.6],
  ] as const)
    for (let k = 0; k < 3; k += 1)
      solids.push({
        shape: 'cone',
        at: [x + k * 0.08, FLOOR + 0.18 + k * 0.04, z + (k % 2) * 0.06],
        size: [0.04, 0.5 + k * 0.08, 0.04],
        color: k % 2 ? '#5e8a48' : '#73a052',
        turn: [k * 50, 6 - k * 5, 0],
      });
  // The drafting table: board, trestles, pencil ledge.
  const [bx, by, bz] = BOARD;
  solids.push({
    shape: 'box',
    at: [bx, by - 0.04 * Math.cos(T), bz - 0.04 * Math.sin(T)],
    size: [2.7, 0.06, 2.7],
    color: '#7a5034',
    rough: 0.55,
    ...flat,
  });
  const bottom = on([5, -1.8], -0.05);
  const top = on([5, 11.8], -0.05);
  solids.push({
    shape: 'box',
    at: on([5, -1.95], 0.02),
    size: [2.6, 0.06, 0.1],
    color: '#6b4430',
    ...flat,
  });
  for (const sx of [-1.15, 1.15]) {
    solids.push(
      stick(
        [sx, FLOOR, bottom[2] - 0.05],
        [sx, bottom[1], bottom[2]],
        0.07,
        '#5d3b26',
        { sides: 6 },
      ),
      stick([sx, FLOOR, top[2] + 0.05], [sx, top[1], top[2]], 0.07, '#5d3b26', {
        sides: 6,
      }),
      stick(
        [sx, FLOOR + 0.35, bottom[2]],
        [sx, FLOOR + 0.35, top[2]],
        0.05,
        '#6b4430',
      ),
    );
  }
  // A pencil and a roll of spare sheets on the ledge.
  solids.push(
    stick(on([1.5, -2.1], 0.06), on([3.6, -2.1], 0.06), 0.035, '#e3b341', {
      sides: 6,
    }),
    {
      shape: 'cylinder',
      at: on([7.6, -2.1], 0.08),
      size: [0.12, 0.7, 0.12],
      color: '#f3ead8',
      turn: [0, TILT, 90],
      rough: 0.9,
    },
  );
  // Brass corner clips and ticks along both axes, so the scale stays readable.
  for (const [cx, cy] of [
    [-0.7, -0.7],
    [10.7, -0.7],
    [-0.7, 10.7],
  ] as const)
    solids.push({
      shape: 'box',
      at: on([cx, cy], 0.03),
      size: [0.14, 0.03, 0.14],
      color: brass,
      metal: true,
      rough: 0.35,
      ...flat,
    });
  for (let i = 0; i <= 10; i += 1) {
    const big = i % 5 === 0;
    const len = big ? 0.12 : 0.07;
    solids.push(
      {
        shape: 'box',
        at: on([i, -0.45], 0.026),
        size: [0.022, 0.01, len],
        color: big ? '#5f7486' : '#8fa1b1',
        ...flat,
      },
      {
        shape: 'box',
        at: on([-0.45, i], 0.026),
        size: [len, 0.01, 0.022],
        color: big ? '#5f7486' : '#8fa1b1',
        ...flat,
      },
    );
  }
  // Veni beside her drafting table, survey reel in hand.
  const vx = -1.9;
  const vz = 1.05;
  const coat = night ? '#c99a3a' : '#e3b341';
  solids.push(
    {
      shape: 'capsule',
      at: [vx - 0.07, FLOOR + 0.2, vz],
      size: [0.1, 0.42, 0.1],
      color: '#2f3b4c',
    },
    {
      shape: 'capsule',
      at: [vx + 0.07, FLOOR + 0.2, vz],
      size: [0.1, 0.42, 0.1],
      color: '#2f3b4c',
    },
    {
      shape: 'cylinder',
      at: [vx, FLOOR + 0.66, vz],
      size: [0.36, 0.62, 0.3],
      color: coat,
      taper: 0.62,
      rough: 0.55,
    },
    ball3([vx, FLOOR + 1.06, vz], 0.24, '#a5704a', { rough: 0.7 }),
    ball3([vx - 0.01, FLOOR + 1.1, vz - 0.03], 0.25, '#24170f', {
      size: [0.25, 0.2, 0.25],
    }),
    ball3([vx - 0.02, FLOOR + 1.24, vz - 0.06], 0.12, '#24170f'),
    {
      shape: 'cone',
      at: [vx + 0.04, FLOOR + 1.3, vz - 0.06],
      size: [0.07, 0.08, 0.02],
      color: '#fbf7ee',
      sides: 3,
      turn: [0, 0, -30],
    },
    stick(
      [vx + 0.14, FLOOR + 0.84, vz],
      [vx + 0.3, FLOOR + 0.7, vz + 0.12],
      0.07,
      coat,
    ),
    {
      shape: 'torus',
      at: [vx + 0.33, FLOOR + 0.7, vz + 0.14],
      size: [0.14, 0.04, 0.14],
      color: brassLight,
      metal: true,
      turn: [40, 0, 90],
    },
  );
  // A tall lantern behind the table, lit through the rain.
  solids.push(
    stick([-1.85, FLOOR, -1.3], [-1.85, 1.15, -1.3], 0.06, '#3b3742', {
      metal: true,
    }),
    stick([-1.85, 1.12, -1.3], [-1.6, 1.12, -1.3], 0.03, '#3b3742', {
      metal: true,
    }),
    {
      shape: 'box',
      at: [-1.6, 0.98, -1.3],
      size: [0.14, 0.18, 0.14],
      color: '#ffe3a1',
      glow: 0.9,
      clear: 0.15,
    },
    {
      shape: 'cone',
      at: [-1.6, 1.11, -1.3],
      size: [0.2, 0.09, 0.2],
      color: '#2d2a32',
      metal: true,
      sides: 4,
    },
  );
  // A crate of rolled atlas sheets beside the table.
  solids.push(
    {
      shape: 'box',
      at: [1.85, FLOOR + 0.2, 0.75],
      size: [0.62, 0.4, 0.46],
      color: '#a77a4f',
      rough: 0.85,
    },
    {
      shape: 'box',
      at: [1.85, FLOOR + 0.41, 0.75],
      size: [0.66, 0.03, 0.5],
      color: '#8a5d3b',
    },
  );
  (
    [
      ['#f3ead8', -0.12, 0.0],
      ['#dbe8f3', 0.0, 0.1],
      ['#f2d9d4', 0.12, -0.04],
    ] as const
  ).forEach(([c, dz, dy], i) =>
    solids.push({
      shape: 'cylinder',
      at: [1.85 + (i - 1) * 0.04, FLOOR + 0.5 + dy, 0.75 + dz],
      size: [0.1, 0.72, 0.1],
      color: c,
      rough: 0.9,
      turn: [8 * (i - 1), 0, 90],
    }),
  );
  // Twin watchtowers on the far shore, lily pads and low mist on the lake.
  for (const x of [-4.2, -2.6]) {
    solids.push(
      {
        shape: 'cylinder',
        at: [x, FLOOR + 0.45, -11],
        size: [0.4, 1.0, 0.4],
        color: night ? '#5a5f86' : '#c9b79a',
        sides: 6,
        rough: 0.9,
      },
      {
        shape: 'cone',
        at: [x, FLOOR + 1.15, -11],
        size: [0.46, 0.4, 0.46],
        color: night ? '#4a3a5a' : '#8a3b3b',
        sides: 6,
      },
    );
  }
  for (const [x, z, d] of [
    [-2.4, 1.2, 0.34],
    [-2.9, 0.4, 0.26],
    [2.7, -0.6, 0.3],
    [3.1, 0.6, 0.38],
  ] as const)
    solids.push({
      shape: 'cylinder',
      at: [x, FLOOR - 0.085, z],
      size: [d, 0.02, d],
      color: night ? '#2f5a4a' : '#5e9a5a',
      rough: 0.7,
    });
  solids.push(
    ball3([-2.4, FLOOR - 0.03, 1.2], 0.1, night ? '#c9a6d6' : '#f2b8d0', {
      rough: 0.5,
    }),
  );
  // The rainwhale floats behind the board, more solid as sheets are restored.
  const clear = Math.max(0.15, 0.78 - shown * 0.08);
  const cloud = night ? '#cdd5f5' : '#ffffff';
  const belly = night ? '#9aa6d8' : '#c9d8ea';
  const segs: [number, number, number][] = [
    [-1.35, 0.95, 0.85],
    [-0.62, 1.12, 1.0],
    [0.15, 1.08, 0.95],
    [0.85, 0.92, 0.8],
    [1.4, 0.72, 0.6],
    [1.82, 0.5, 0.42],
  ];
  const wy = 1.95;
  const wz = -2.5;
  segs.forEach(([x, w, hgt], i) =>
    solids.push({
      shape: 'sphere',
      at: [x, wy + (i === 0 ? 0.04 : 0) - i * 0.03, wz],
      size: [w, hgt * 0.8, w * 0.8],
      color: i % 2 ? belly : cloud,
      clear,
      rough: 0.95,
    }),
  );
  solids.push(
    {
      shape: 'sphere',
      at: [-0.5, wy - 0.32, wz + 0.1],
      size: [1.9, 0.35, 0.7],
      color: belly,
      clear,
      rough: 1,
    },
    {
      shape: 'sphere',
      at: [2.15, wy + 0.25, wz],
      size: [0.55, 0.16, 0.3],
      color: cloud,
      clear,
      turn: [0, 0, 38],
    },
    {
      shape: 'sphere',
      at: [2.15, wy + 0.0, wz],
      size: [0.5, 0.14, 0.28],
      color: cloud,
      clear,
      turn: [0, 0, -30],
    },
    ball3([-1.55, wy + 0.08, wz + 0.36], 0.08, '#172b3a', {
      clear: Math.min(0.6, clear),
    }),
    stick(
      [-1.7, wy - 0.12, wz + 0.3],
      [-2.35, wy - 0.42, wz + 0.5],
      0.025,
      cloud,
      { clear },
    ),
    stick(
      [-1.7, wy - 0.18, wz + 0.25],
      [-2.25, wy - 0.62, wz + 0.4],
      0.025,
      cloud,
      { clear },
    ),
  );
  // Rain beneath the cloud.
  for (let i = 0; i < 7; i += 1)
    solids.push({
      shape: 'capsule',
      at: [
        -1.2 + i * 0.42,
        wy - 0.9 - (i % 3) * 0.25,
        wz + 0.2 + (i % 2) * 0.2,
      ],
      size: [0.025, 0.2, 0.025],
      color: night ? '#9fb0e8' : '#8fb7da',
      clear: 0.35,
      turn: [0, 0, 10],
    });
  if (night) {
    const stars: V3[] = [
      [-4.4, 2.2, -10],
      [-3.0, 3.0, -11],
      [-5.6, 2.9, -11],
      [3.4, 3.1, -11],
      [4.8, 2.3, -10],
      [6.4, 2.9, -11],
      [-1.2, 3.3, -12],
      [2.4, 3.4, -12],
    ];
    for (const s of stars) solids.push(ball3(s, 0.09, '#fff7d6', { glow: 1 }));
    solids.push(ball3([-5.2, 2.6, -12], 0.8, '#fff3c8', { glow: 0.9 }));
  }
  return solids;
}

function sheet3(clearness = 0.05, lift = 0, tint = '#fbf7ee'): Solid[] {
  return [
    {
      shape: 'box',
      at: on([5, 5], 0.012 + lift),
      size: [2.32, 0.012, 2.32],
      color: tint,
      rough: 0.9,
      clear: clearness,
      ...flat,
    },
  ];
}

function grid3(): Solid[] {
  const solids: Solid[] = [];
  for (let i = 0; i <= 10; i += 1) {
    const strong = i === 0;
    const c = strong ? '#7d91a3' : i === 5 ? '#b9c6d3' : '#cdd6e0';
    const t = strong ? 0.016 : 0.009;
    solids.push(
      stick(on([i, 0], 0.022), on([i, 10], 0.022), t, c),
      stick(on([0, i], 0.022), on([10, i], 0.022), t, c),
    );
  }
  // A compass rose in the corner beyond the grid.
  solids.push(
    {
      shape: 'cylinder',
      at: on([10.8, 10.8], 0.025),
      size: [0.16, 0.01, 0.16],
      color: '#ffffff',
      ...flat,
    },
    {
      shape: 'cone',
      at: on([10.8, 10.95], 0.03),
      size: [0.05, 0.12, 0.02],
      color: coral,
      turn: [0, TILT - 90, 0],
    },
  );
  return solids;
}

function bell3(active: boolean): Solid[] {
  return [
    {
      shape: 'cylinder',
      at: on(BELL, 0.03),
      size: [0.26, 0.06, 0.26],
      color: '#7a6a5a',
      sides: 8,
      rough: 0.8,
      ...flat,
    },
    stick(on([4.6, 5], 0.06), on([4.6, 5], 0.36), 0.025, '#5d3b26'),
    stick(on([5.4, 5], 0.06), on([5.4, 5], 0.36), 0.025, '#5d3b26'),
    stick(on([4.55, 5], 0.37), on([5.45, 5], 0.37), 0.03, '#5d3b26'),
    {
      shape: 'cylinder',
      at: on(BELL, 0.24),
      size: [0.2, 0.17, 0.2],
      color: active ? '#f3d27a' : brassLight,
      metal: true,
      taper: 0.5,
      rough: 0.22,
      glow: active ? 0.25 : 0,
      ...flat,
    },
    ball3(on(BELL, 0.14), 0.06, brass, { metal: true }),
  ];
}

function reed3(): Solid[] {
  return [0, 1, 2].map((k) => ({
    shape: 'cone' as const,
    at: on([REED[0] - 0.15 + k * 0.15, REED[1]], 0.1 + k * 0.02),
    size: [0.03, 0.2 + k * 0.04, 0.03],
    color: k % 2 ? '#5e8a48' : '#3f7d3a',
    turn: [0, TILT, (k - 1) * 12] as [number, number, number],
  }));
}

function water3(trail: Trail, canal = false): Solid[] {
  if (trail.kind !== 'v' && trail.kind !== 'h') return [];
  const vertical = trail.kind === 'v';
  const along = 11.4 * S;
  const centre: Point = vertical ? [trail.x, 5] : [5, trail.y];
  const solids: Solid[] = [
    {
      shape: 'box',
      at: on(centre, 0.034),
      size: vertical ? [0.15, 0.014, along] : [along, 0.014, 0.15],
      color: water,
      clear: 0.25,
      rough: 0.08,
      ...flat,
    },
    {
      shape: 'box',
      at: on(centre, 0.044),
      size: vertical ? [0.04, 0.008, along] : [along, 0.008, 0.04],
      color: '#d8f0fb',
      glow: 0.2,
      clear: 0.4,
      ...flat,
    },
  ];
  if (canal && vertical)
    for (const d of [-0.45, 0.45])
      solids.push({
        shape: 'box',
        at: on([trail.x + d, 5], 0.05),
        size: [0.035, 0.05, along],
        color: stone,
        rough: 0.9,
        ...flat,
      });
  return solids;
}

function tower3(mark: Mark): Solid[] {
  if (mark.kind === 'chimney')
    return [
      {
        shape: 'cylinder',
        at: on(mark.at, 0.18),
        size: [0.18, 0.36, 0.18],
        color: '#9a6b55',
        taper: 0.7,
        sides: 6,
        rough: 0.85,
        ...flat,
      },
      {
        shape: 'cylinder',
        at: on(mark.at, 0.37),
        size: [0.15, 0.04, 0.15],
        color: '#6b4636',
        sides: 6,
        ...flat,
      },
      ball3(on(mark.at, 0.48), 0.16, '#ffffff', { clear: 0.15 }),
      ball3(on([mark.at[0] + 0.4, mark.at[1] + 0.3], 0.6), 0.12, '#ffffff', {
        clear: 0.3,
      }),
    ];
  return [
    {
      shape: 'cylinder',
      at: on(mark.at, 0.16),
      size: [0.18, 0.32, 0.18],
      color: '#d2c1a3',
      sides: 6,
      rough: 0.85,
      ...flat,
    },
    {
      shape: 'cylinder',
      at: on(mark.at, 0.33),
      size: [0.22, 0.03, 0.22],
      color: '#a8957a',
      sides: 6,
      ...flat,
    },
    {
      shape: 'cone',
      at: on(mark.at, 0.43),
      size: [0.22, 0.18, 0.22],
      color: '#8a3b3b',
      sides: 6,
      ...flat,
    },
    stick(on(mark.at, 0.5), on(mark.at, 0.64), 0.01, '#5a4a3a'),
    {
      shape: 'cone',
      at: on([mark.at[0] + 0.25, mark.at[1]], 0.6),
      size: [0.04, 0.1, 0.02],
      color: gold,
      turn: [0, TILT, -90],
    },
  ];
}

function pin3(at: Point, solved: boolean): Solid[] {
  return [
    {
      shape: 'torus',
      at: on(at, 0.03),
      size: [0.24, 0.04, 0.24],
      color: solved ? gold : brass,
      metal: true,
      glow: solved ? 0.5 : 0,
      ...flat,
    },
    stick(
      on([at[0] - 0.45, at[1]], 0.04),
      on([at[0] + 0.45, at[1]], 0.04),
      0.032,
      brass,
      { metal: true },
    ),
    stick(
      on([at[0], at[1] - 0.45], 0.04),
      on([at[0], at[1] + 0.45], 0.04),
      0.032,
      brass,
      { metal: true },
    ),
    stick(on(at, 0.0), on(at, 0.24), 0.018, '#c9ced6', { metal: true }),
    ball3(on(at, 0.27), 0.1, solved ? gold : brassLight, {
      metal: true,
      rough: 0.25,
    }),
  ];
}

/** The far half of the sheet lifted along a straight crease, once a fold works. */
function flap3(trail: Trail): Solid[] {
  const lift = 34;
  const f = (lift * Math.PI) / 180;
  if (trail.kind === 'v') {
    const w = Math.max(0.4, 10.4 - trail.x) * S;
    const base = on([trail.x, 5], 0.03);
    const dir: V3 = [
      Math.cos(f),
      Math.sin(f) * Math.cos(T),
      Math.sin(f) * Math.sin(T),
    ];
    return [
      {
        shape: 'box',
        at: [
          base[0] + dir[0] * (w / 2),
          base[1] + dir[1] * (w / 2),
          base[2] + dir[2] * (w / 2),
        ],
        size: [w, 0.012, 2.2],
        color: '#fff6dc',
        clear: 0.5,
        rough: 0.9,
        turn: [0, TILT, lift],
      },
    ];
  }
  if (trail.kind === 'h') {
    const w = Math.max(0.4, 10.4 - trail.y) * S;
    const a = T + f;
    const base = on([5, trail.y], 0.03);
    return [
      {
        shape: 'box',
        at: [
          base[0],
          base[1] + Math.sin(a) * (w / 2),
          base[2] - Math.cos(a) * (w / 2),
        ],
        size: [2.2, 0.012, w],
        color: '#fff6dc',
        clear: 0.5,
        rough: 0.9,
        turn: [0, TILT + lift],
      },
    ];
  }
  return [];
}

/** The whale's open fin above the lake: rain gardens to the west, a library to the east. */
function finale3(fin: 'west' | 'east'): Solid[] {
  const wy = 1.95;
  const wz = -2.5;
  const x = fin === 'west' ? -0.85 : 1.15;
  const solids: Solid[] = [
    {
      shape: 'sphere',
      at: [x, wy - 0.5, wz + 0.45],
      size: [0.6, 0.12, 0.34],
      color: '#ffffff',
      rough: 0.95,
      turn: [fin === 'west' ? 30 : -30, 0, fin === 'west' ? 24 : -24],
    },
    {
      shape: 'sphere',
      at: [x, wy - 0.86, wz + 0.6],
      size: [0.8, 0.16, 0.5],
      color: '#eef3f9',
      rough: 1,
    },
  ];
  if (fin === 'west')
    for (let i = 0; i < 5; i += 1) {
      const lx = x - 0.28 + i * 0.14;
      solids.push(
        {
          shape: 'sphere',
          at: [lx, wy - 0.74 + (i % 2) * 0.06, wz + 0.6 + (i % 3) * 0.05],
          size: [0.14, 0.06, 0.1],
          color: i % 2 ? '#4f9a5c' : '#7ab88a',
          rough: 0.6,
          turn: [i * 37, 0, (i - 2) * 14],
        },
        {
          shape: 'torus',
          at: [lx, wy - 1.0 - (i % 2) * 0.1, wz + 0.62],
          size: [0.09 - (i % 2) * 0.02, 0.012, 0.09 - (i % 2) * 0.02],
          color: '#8fc4e8',
          glow: 0.5,
          turn: [0, 90, 0],
        },
      );
    }
  else
    for (let i = 0; i < 4; i += 1) {
      const bx = x - 0.21 + i * 0.14;
      solids.push(
        {
          shape: 'box',
          at: [bx, wy - 0.68, wz + 0.6],
          size: [0.08, 0.2, 0.15],
          color: ['#c2533a', '#3d6fa5', '#7a5aa6', '#2f7d5b'][i],
          rough: 0.7,
          turn: [0, 0, (i - 1.5) * 6],
        },
        stick(
          [bx, wy - 0.92, wz + 0.7],
          [bx + 0.05, wy - 1.05, wz + 1.25],
          0.014,
          brassLight,
          { glow: 0.6 },
        ),
      );
    }
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = atlasData(level);
  const short = shortId(level.id);
  const solved = outcome === 'solved';
  const night = short === 'bonus';
  const tested = outcome !== 'none' && !solved;
  const verdict = tested ? atlasVerdict(level, setup) : null;
  const solids: Solid[] = [
    ...setting3(night, restored(level.id, solved)),
    ...sheet3(),
    ...grid3(),
  ];
  const lamps: Lamp[] = [
    {
      at: [-1.6, 0.98, -1.05],
      color: '#ffd9a0',
      power: night ? 2.4 : 1.2,
      reach: 3.4,
    },
  ];
  const pin = pinOf(setup);
  let kiteFrom: V3 | null = null;
  if (data.mode === 'sweep') {
    const hook = (
      HOOKS.includes(setup.hook as HookId) ? setup.hook : 'bell'
    ) as HookId;
    const reach = Number(setup.reach);
    solids.push(
      ...water3({ kind: 'h', y: 5 }),
      ...water3({ kind: 'v', x: 5 }, true),
    );
    solids.push(...bell3(hook === 'bell'), ...reed3());
    for (const trail of sweepTrails(hook, reach))
      solids.push(
        ...trail3(
          trail,
          solved ? gold : '#e9f4ff',
          0.05,
          { glow: solved ? 0.3 : 0.35, clear: 0.1 },
          0.045,
        ),
      );
    const c =
      hook === 'bell'
        ? BELL
        : hook === 'reed'
          ? REED
          : hook === 'brook'
            ? ([pin[0], 5] as Point)
            : ([5, pin[1]] as Point);
    const len = Math.hypot(pin[0] - c[0], pin[1] - c[1]);
    let tip: Point;
    if (hook === 'bell' || hook === 'reed')
      tip = len
        ? [
            c[0] + ((pin[0] - c[0]) / len) * reach,
            c[1] + ((pin[1] - c[1]) / len) * reach,
          ]
        : [c[0] + reach, c[1]];
    else if (hook === 'brook') tip = [c[0], 5 + (pin[1] >= 5 ? reach : -reach)];
    else tip = [5 + (pin[0] >= 5 ? reach : -reach), c[1]];
    solids.push(stick(on(c, 0.08), on(tip, 0.08), 0.012, '#7a4b2a'));
    if (hook === 'brook' || hook === 'canal')
      solids.push({
        shape: 'box',
        at: on(c, 0.06),
        size: [0.12, 0.06, 0.12],
        color: '#8b5a33',
        ...flat,
      });
    kiteFrom = on(tip, 0.08);
    if (data.window) {
      const trail: Trail =
        data.window.axis === 'x'
          ? { kind: 'v', x: data.window.value }
          : { kind: 'h', y: data.window.value };
      const vertical = trail.kind === 'v';
      const centre: Point = vertical
        ? [data.window.value, 5]
        : [5, data.window.value];
      solids.push({
        shape: 'box',
        at: on(centre, 0.02),
        size: vertical ? [0.16, 0.006, 2.2] : [2.2, 0.006, 0.16],
        color: '#ffd76a',
        clear: 0.35,
        glow: 0.2,
        ...flat,
      });
    }
  } else if (data.mode === 'fold') {
    const crease = (
      CREASES.includes(setup.crease as CreaseId) ? setup.crease : 'upright'
    ) as CreaseId;
    const creases = creaseTrails(crease, Number(setup.k));
    for (const s of data.streams) solids.push(...water3(s));
    for (const m of data.marks) solids.push(...tower3(m));
    if (data.thread && data.marks.length === 2)
      solids.push(
        stick(
          on(data.marks[0].at, 0.05),
          on(data.marks[1].at, 0.05),
          0.01,
          '#8a6a4a',
        ),
      );
    for (const trail of creases) {
      solids.push(
        ...trail3(
          trail,
          solved ? gold : violet,
          0.055,
          { glow: solved ? 0.6 : 0.15, sides: 3 },
          0.055,
        ),
      );
      if (solved && creases.length === 1) solids.push(...flap3(trail));
    }
    if (tested && data.marks.length === 2) {
      const g = reflect(creases[0], data.marks[0].at);
      if (g[0] >= 0 && g[0] <= 10 && g[1] >= 0 && g[1] <= 10)
        solids.push({
          shape: 'torus',
          at: on(g, 0.03),
          size: [0.2, 0.03, 0.2],
          color: miss,
          ...flat,
        });
    }
    if (solved && data.marks.length === 2) {
      const [a, b] = data.marks.map((m) => m.at);
      solids.push(
        ball3(on([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0.1), 0.12, gold, {
          glow: 0.8,
        }),
      );
    }
    kiteFrom = on([10, 10], 0.05);
  } else {
    const one = sheetById(data, setup.one);
    const two = sheetById(data, setup.two);
    if (data.features.includes('brook'))
      solids.push(...water3({ kind: 'h', y: 5 }));
    if (data.features.includes('canal'))
      solids.push(...water3({ kind: 'v', x: 5 }, true));
    if (data.features.includes('bell')) solids.push(...bell3(false));
    for (const m of data.marks) solids.push(...tower3(m));
    for (const trail of one.trails)
      solids.push(
        ...trail3(
          trail,
          solved ? gold : teal,
          0.04,
          { glow: solved ? 0.3 : 0.12, rough: 0.4 },
          0.04,
        ),
      );
    // The second sheet lies a little above the first, with one corner raised.
    solids.push(...sheet3(0.72, 0.09, '#f6f9ff'));
    solids.push({
      shape: 'box',
      at: on([10.2, 10.2], 0.16),
      size: [0.36, 0.01, 0.36],
      color: '#f2ead8',
      clear: 0.3,
      turn: [45, TILT + 24, 0],
    });
    for (const trail of two.trails)
      solids.push(
        ...trail3(
          trail,
          solved ? gold : coral,
          0.11,
          { glow: solved ? 0.3 : 0.12, rough: 0.4 },
          0.05,
        ),
      );
    if (short === 'l8' && solved) solids.push(...finale3(finaleFin(setup)));
    kiteFrom = on(pin, 0.22);
  }
  if (data.mode !== 'fold') solids.push(...pin3(pin, solved));
  if (tested && data.mode !== 'fold' && verdict && !verdict.ok)
    solids.push({
      shape: 'torus',
      at: on(pin, 0.05),
      size: [0.3, 0.03, 0.3],
      color: miss,
      ...flat,
    });
  if (kiteFrom) {
    const sky: V3 = [kiteFrom[0] * 0.5 + 0.55, 1.95, -1.05];
    solids.push(
      ...kite3(sky, 0.34, solved ? gold : '#e76f51', '#2a9d8f', 2, 0.4),
      stick(kiteFrom, [sky[0], sky[1] - 0.3, sky[2]], 0.006, '#fdf8ea', {
        rough: 0.9,
      }),
    );
  }
  if (night)
    lamps.push({ at: [4, 4, -6], color: '#b9c8ff', power: 2, reach: 14 });
  if (solved)
    lamps.push({
      at: [...on(pin, 0.7)] as [number, number, number],
      color: '#ffd27a',
      power: 0.45,
      reach: 1.4,
    });
  return {
    solids,
    lamps,
    lighting: night ? 'night' : 'studio',
    sky: night ? '#141c3d' : '#86a9d2',
    horizon: night ? '#4a4f82' : '#ece3e2',
    focus: [0.1, 0.55, -0.45],
    distance: 6.0,
    shadowSpan: 3.4,
    sun: [2.6, 5, 3],
  };
}
