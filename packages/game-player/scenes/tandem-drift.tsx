import {
  CLAUSE_LINKS,
  LANES,
  REN_FROM,
  REN_TO,
  STARTS,
  TIME_LINKS,
  commentary,
  driftData,
  timingWords,
  type DriftData,
  type Lane,
  type LaneInfo,
} from '@studytomy/game-engine/tandem-drift';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, box3, disc3, ring3, useSvgId, bar } from './grade7-kit';
import { place, planks, shelves, stick, type V3 } from './grade7-props';

/*
 * Tandem Drift: an overhead plan of two transparent depot floors, linked to
 * a two-row movement timeline. Ren rides marks 3 to 5 on the upper floor;
 * Asha's strip slides beneath. Start and finish marks and the spoken
 * clauses stay visible while the routine runs.
 */

const ink = '#10222e';
const coral = '#ff6b5e';
const gold = '#ffb43a';
const teal = '#2ec4b6';
const violet = '#8b7bff';
const paper = '#f4fbff';
const good = '#2fbf71';
const miss = '#e5484d';

function wrap(text: string, width: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

/** A BMX rider seen from the side, drawn around the origin facing right. */
function Rider({
  x,
  y,
  colour,
  skin = '#c68642',
  s = 1,
  flip = false,
  label,
}: {
  x: number;
  y: number;
  colour: string;
  skin?: string;
  s?: number;
  flip?: boolean;
  label?: string;
}) {
  const d = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${d * s} ${s})`}>
      <ellipse cx="0" cy="17" rx="26" ry="3.4" fill="#000" opacity="0.28" />
      {[-17, 17].map((wx) => (
        <g key={wx} className="td-wheel">
          <circle
            cx={wx}
            cy="8"
            r="10.5"
            fill="none"
            stroke={ink}
            strokeWidth="3.4"
          />
          <circle
            cx={wx}
            cy="8"
            r="10.5"
            fill="none"
            stroke={colour}
            strokeWidth="1.4"
            strokeDasharray="4 5"
          />
          <path
            d={`M${wx - 8} 8 h16 M${wx} 0 v16 M${wx - 6} 2 l12 12 M${wx + 6} 2 l-12 12`}
            stroke="#cfe3ee"
            strokeWidth="1.1"
            opacity="0.8"
          />
          <circle cx={wx} cy="8" r="2.2" fill={gold} stroke={ink} />
        </g>
      ))}
      <path
        d="M-17 8 L-3 -6 L12 -4 L17 8 M-3 -6 L0 8 L17 8 M-3 -6 L-8 -12 M12 -4 L15 -13"
        fill="none"
        stroke={colour}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10 -14 h9" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <rect x="-13" y="-15" width="11" height="4" rx="2" fill={ink} />
      {/* Rider leaning over the bars */}
      <path
        d="M-7 -13 L4 -26"
        stroke={colour}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M2 -24 L14 -14 M-6 -14 L-12 2 L-3 7 M-6 -14 L4 -4 L0 8"
        fill="none"
        stroke={skin}
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M-6 -14 L-12 2 M-6 -14 L4 -4"
        fill="none"
        stroke="#22304f"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle
        cx="8"
        cy="-31"
        r="7"
        fill={skin}
        stroke={ink}
        strokeWidth="1.4"
      />
      <path
        d="M1 -33 a7 7 0 0 1 14 0 l2 2 h-18z"
        fill={colour}
        stroke={ink}
        strokeWidth="1.2"
      />
      <circle cx="11" cy="-30" r="1.1" fill={ink} />
      {label && (
        <Tab
          x={0}
          y={-48}
          text={label}
          size={9}
          padding={4}
          fill={ink}
          color={colour === violet ? '#cfc6ff' : '#ffd9d4'}
        />
      )}
    </g>
  );
}

const Star = ({
  x,
  y,
  r = 9,
  fill = gold,
}: {
  x: number;
  y: number;
  r?: number;
  fill?: string;
}) => (
  <path
    d={`M${x} ${y - r} L${x + r * 0.32} ${y - r * 0.32} L${x + r} ${y - r * 0.3} L${x + r * 0.48} ${y + r * 0.18} L${x + r * 0.62} ${y + r * 0.85} L${x} ${y + r * 0.45} L${x - r * 0.62} ${y + r * 0.85} L${x - r * 0.48} ${y + r * 0.18} L${x - r} ${y - r * 0.3} L${x - r * 0.32} ${y - r * 0.32}z`}
    fill={fill}
    stroke={ink}
    strokeWidth="1.4"
    strokeLinejoin="round"
  />
);

const Moon = ({ x, y, r = 9 }: { x: number; y: number; r?: number }) => (
  <path
    d={`M${x + r * 0.7} ${y - r} a${r} ${r} 0 1 0 0 ${2 * r} a${r * 0.78} ${r * 0.78} 0 1 1 0 ${-2 * r}z`}
    fill="#ffe9a8"
    stroke={ink}
    strokeWidth="1.4"
    strokeLinejoin="round"
  />
);

const Cone = ({ x, y }: { x: number; y: number }) => (
  <g>
    <path
      d={`M${x} ${y - 14} L${x + 8} ${y + 8} H${x - 8}z`}
      fill="#ff8c42"
      stroke={ink}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d={`M${x - 4.5} ${y - 2} h9 M${x - 6.5} ${y + 4} h13`}
      stroke={paper}
      strokeWidth="3"
    />
    <rect x={x - 10} y={y + 8} width="20" height="4" rx="2" fill={ink} />
  </g>
);

const Flag = ({
  x,
  y,
  colour = coral,
}: {
  x: number;
  y: number;
  colour?: string;
}) => (
  <g>
    <path
      d={`M${x} ${y + 12} V${y - 14}`}
      stroke={ink}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d={`M${x} ${y - 14} q11 -5 20 0 q-9 6 -20 3z`}
      fill={colour}
      stroke={ink}
      strokeWidth="1.4"
      strokeLinejoin="round"
      className="td-flag"
    />
  </g>
);

const Bell = ({ x, y }: { x: number; y: number }) => (
  <g className="td-bell">
    <path
      d={`M${x} ${y - 13} q9 2 9 13 l3 6 H${x - 12} l3 -6 q0 -11 9 -13z`}
      fill={gold}
      stroke={ink}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx={x} cy={y + 10} r="3.4" fill={ink} />
    <circle cx={x} cy={y - 14} r="3" fill={gold} stroke={ink} />
  </g>
);

const SunDisc = ({
  x,
  y,
  r = 13,
  colour = gold,
}: {
  x: number;
  y: number;
  r?: number;
  colour?: string;
}) => (
  <g className="td-sun">
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return (
        <line
          key={i}
          x1={x + Math.cos(a) * (r + 2)}
          y1={y + Math.sin(a) * (r + 2)}
          x2={x + Math.cos(a) * (r + 6.5)}
          y2={y + Math.sin(a) * (r + 6.5)}
          stroke={colour}
          strokeWidth="3"
          strokeLinecap="round"
        />
      );
    })}
    <circle cx={x} cy={y} r={r} fill={colour} stroke={ink} strokeWidth="1.8" />
    <circle cx={x - 4} cy={y - 2} r="1.6" fill={ink} />
    <circle cx={x + 4} cy={y - 2} r="1.6" fill={ink} />
    <path
      d={`M${x - 4} ${y + 4} q4 4 8 0`}
      stroke={ink}
      strokeWidth="1.6"
      fill="none"
      strokeLinecap="round"
    />
  </g>
);

/** Path for one lane across the overhead floor. */
function lanePath(info: LaneInfo, y: number): string {
  const x0 = 58;
  const x1 = 408;
  switch (info.shape) {
    case 'bend':
      return `M${x0} ${y} C150 ${y - 16}, 240 ${y + 16}, ${x1} ${y - 4}`;
    case 'double':
      return `M${x0} ${y - 7} H330 Q372 ${y - 7} 372 ${y + 2} Q372 ${y + 11} 330 ${y + 11} H150`;
    case 'fork':
      return `M${x0} ${y} H250 Q320 ${y} 356 ${y - 13} M250 ${y} Q320 ${y} 356 ${y + 13}`;
    case 'wave':
      return `M${x0} ${y} q28 -20 56 0 t56 0 t56 0 t56 0 t56 0 t56 0`;
    case 'rim':
      return `M${x0} ${y} H330`;
    case 'stamps':
    case 'flags':
    case 'suns':
      return `M${x0} ${y} C160 ${y - 12}, 300 ${y + 12}, ${x1} ${y}`;
    default:
      return `M${x0} ${y} H${x1}`;
  }
}

function LaneFeature({
  info,
  y,
  active,
}: {
  info: LaneInfo;
  y: number;
  active: boolean;
}) {
  const f = info.feature;
  const dim = active ? 1 : 0.55;
  return (
    <g opacity={dim}>
      {info.shape === 'rim' && (
        <g>
          <circle
            cx="372"
            cy={y}
            r="21"
            fill="none"
            stroke={gold}
            strokeWidth="6"
          />
          <circle
            cx="372"
            cy={y}
            r="21"
            fill="none"
            stroke={ink}
            strokeWidth="1.6"
            strokeDasharray="4 5"
          />
          <circle
            cx="372"
            cy={y}
            r="12"
            fill="none"
            stroke="#ffe9a8"
            strokeWidth="2.4"
          />
        </g>
      )}
      {info.shape === 'stamps' && (
        <>
          <Star x={205} y={y - 4} r={12} />
          {f.includes('moon') && !f.includes('only the star') && (
            <Moon x={305} y={y + 2} r={11} />
          )}
          {f.includes('only the moon') && <Moon x={205} y={y - 4} r={11} />}
        </>
      )}
      {info.shape === 'fork' && (
        <>
          <Bell x={382} y={y - 14} />
          <Flag x={376} y={y + 14} colour={teal} />
        </>
      )}
      {info.shape === 'flags' && (
        <>
          {f.includes('blue') && <Flag x={215} y={y - 2} colour="#4aa8ff" />}
          {f.includes('gold') && <Flag x={315} y={y - 2} colour={gold} />}
        </>
      )}
      {info.shape === 'suns' && (
        <>
          <SunDisc x={225} y={y - 2} r={14} />
          <SunDisc
            x={f.includes('overlapping') ? 252 : 325}
            y={y - 2}
            r={14}
            colour="#ff9e57"
          />
        </>
      )}
      {info.shape === 'wave' && (
        <path
          d={`M300 ${y - 18} q14 -12 28 0 t28 0 t28 0`}
          fill="none"
          stroke={teal}
          strokeWidth="3.4"
          strokeLinecap="round"
          opacity="0.8"
        />
      )}
      {f.includes('cone') && <Cone x={420} y={y} />}
      {f.includes('flag') && info.shape !== 'fork' && <Flag x={416} y={y} />}
      {f.includes('banner') && (
        <g>
          <path
            d={`M398 ${y - 16} h44 v20 h-44z`}
            fill={violet}
            stroke={ink}
            strokeWidth="1.6"
          />
          <path d={`M404 ${y - 6} h32`} stroke={paper} strokeWidth="3" />
        </g>
      )}
      {f.includes('arch') && (
        <path
          d={`M392 ${y + 14} V${y - 8} a24 20 0 0 1 48 0 V${y + 14} h-12 V${y - 6} a12 10 0 0 0 -24 0 V${y + 14}z`}
          fill="#9adbe8"
          stroke={ink}
          strokeWidth="1.8"
          opacity="0.9"
        />
      )}
      {f.includes('bell') && info.shape !== 'fork' && (
        <Bell x={392} y={y - 2} />
      )}
      {info.shape === 'blank' && (
        <text
          x="364"
          y={y - 7}
          fontSize="10"
          fontWeight="700"
          fill="#9fc6d8"
          fontStyle="italic"
        >
          blank tiles
        </text>
      )}
    </g>
  );
}

const nextIn = <T,>(order: readonly T[], value: T): T =>
  order[(order.indexOf(value) + 1) % order.length];

export function Scene(props: SceneProps) {
  const { level, setup, outcome, misconception, onSet, supported } = props;
  const id = useSvgId('drift');
  const data: DriftData = driftData(level);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const start = data.mode === 'fork' ? 3 : Number(setup.start);
  const lane = (setup.lane as Lane) ?? 'A';
  const lines = commentary(data, setup);

  const disputed =
    !tested || solved
      ? null
      : misconception?.includes('lane') ||
          misconception?.includes('entrance') ||
          misconception?.includes('both') ||
          misconception?.includes('gold') ||
          misconception?.includes('settle') ||
          misconception?.includes('rhythm')
        ? 'lane'
        : misconception?.includes('time')
          ? 'time'
          : misconception?.includes('link') ||
              misconception?.includes('and') ||
              misconception?.includes('or') ||
              misconception?.includes('surprise')
            ? 'link'
            : 'start';

  const markX = (mark: number) => 92 + mark * 42;
  const laneY = [58, 94, 130];
  const chosenLaneIndex = LANES.indexOf(lane);
  const overlap = Math.max(
    0,
    Math.min(start + 2, REN_TO) - Math.max(start, REN_FROM),
  );

  const cycleTime = () => {
    if (!solved && data.mode !== 'fork')
      onSet(
        'timeLink',
        nextIn(TIME_LINKS, setup.timeLink as (typeof TIME_LINKS)[number]),
      );
  };
  const cycleLink = () => {
    if (!solved && data.mode !== 'score')
      onSet(
        'link',
        nextIn(CLAUSE_LINKS, setup.link as (typeof CLAUSE_LINKS)[number]),
      );
  };

  return (
    <>
      <style>{`
        .td-wheel { animation: tdSpin 1.6s linear infinite; transform-origin: center; transform-box: fill-box; }
        .td-trail { stroke-dasharray: 7 6; animation: tdFlow 1.1s linear infinite; }
        .td-pulse { animation: tdPulse 1.8s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
        .td-alarm { animation: tdAlarm .5s ease-in-out 3 alternate; }
        .td-stamp { animation: tdStamp .5s cubic-bezier(.2,1.4,.4,1) both; transform-origin: center; transform-box: fill-box; }
        .td-flag { animation: tdWave 1.4s ease-in-out infinite alternate; transform-origin: left center; transform-box: fill-box; }
        .td-bell { animation: tdSwing 1.8s ease-in-out infinite alternate; transform-origin: top center; transform-box: fill-box; }
        .td-sun { animation: tdPulse 3.2s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
        .td-rise { animation: tdRise 1.4s ease-out both; }
        @keyframes tdSpin { to { transform: rotate(360deg); } }
        @keyframes tdFlow { to { stroke-dashoffset: -13; } }
        @keyframes tdPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.07); } }
        @keyframes tdAlarm { from { opacity: .2; } to { opacity: 1; } }
        @keyframes tdStamp { from { transform: scale(2) rotate(-14deg); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes tdWave { from { transform: skewY(-4deg); } to { transform: skewY(5deg); } }
        @keyframes tdSwing { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
        @keyframes tdRise { from { transform: translateY(16px); opacity: .3; } to { transform: translateY(0); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .td-wheel,.td-trail,.td-pulse,.td-alarm,.td-stamp,.td-flag,.td-bell,.td-sun,.td-rise { animation: none !important; }
        }
      `}</style>
      <defs>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#173a4d" />
          <stop offset="0.6" stopColor="#0f2c3d" />
          <stop offset="1" stopColor="#0a1f2c" />
        </linearGradient>
        <radialGradient id={`${id}-spot`} cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#bfefff" stopOpacity="0.34" />
          <stop offset="1" stopColor="#bfefff" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${id}-tiles`}
          width="34"
          height="34"
          patternUnits="userSpaceOnUse"
        >
          <rect
            width="34"
            height="34"
            fill="none"
            stroke="#7fd4e8"
            strokeWidth="1"
            opacity="0.35"
          />
          <circle cx="2" cy="2" r="1.4" fill="#bfefff" opacity="0.5" />
        </pattern>
        <linearGradient id={`${id}-asha`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff9a8a" />
          <stop offset="1" stopColor={coral} />
        </linearGradient>
        <linearGradient id={`${id}-ren`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b3a6ff" />
          <stop offset="1" stopColor={violet} />
        </linearGradient>
      </defs>

      <rect width="480" height="260" fill={`url(#${id}-floor)`} />
      <rect width="480" height="260" fill={`url(#${id}-spot)`} />

      {/* Overhead depot: two transparent floors, offset so both read */}
      <g>
        <rect
          x="10"
          y="8"
          width="460"
          height="142"
          rx="12"
          fill="#12384c"
          stroke="#2e6b84"
          strokeWidth="2"
        />
        <rect
          x="10"
          y="8"
          width="460"
          height="142"
          rx="12"
          fill={`url(#${id}-tiles)`}
        />
        <rect
          x="22"
          y="16"
          width="436"
          height="126"
          rx="9"
          fill="none"
          stroke={violet}
          strokeWidth="2"
          strokeDasharray="8 6"
          opacity="0.75"
        />
        <rect
          x="30"
          y="24"
          width="420"
          height="118"
          rx="9"
          fill="none"
          stroke={coral}
          strokeWidth="1.6"
          opacity="0.4"
        />
        <Tab
          x={64}
          y={17}
          text="REN · UPPER FLOOR"
          size={8}
          padding={4}
          fill={violet}
        />
        <Tab
          x={396}
          y={17}
          text="ASHA · LOWER FLOOR"
          size={8}
          padding={4}
          fill={coral}
        />
        {/* Depot arches in the background */}
        {[70, 170, 270, 370].map((x) => (
          <path
            key={x}
            d={`M${x} 142 V52 a34 34 0 0 1 68 0 V142`}
            fill="none"
            stroke="#7fd4e8"
            strokeWidth="2"
            opacity="0.18"
          />
        ))}
      </g>

      {/* Ren's glowing arc on the upper floor */}
      <g opacity={data.mode === 'fork' ? 0.45 : 1}>
        <path
          d="M120 132 A96 62 0 0 1 360 132"
          fill="none"
          stroke={violet}
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.28"
        />
        <path
          d="M120 132 A96 62 0 0 1 360 132"
          fill="none"
          stroke="#cfc6ff"
          strokeWidth="3"
          strokeLinecap="round"
          className="td-trail"
        />
        <circle
          cx="240"
          cy="70"
          r="30"
          fill="none"
          stroke={violet}
          strokeWidth="2.4"
          strokeDasharray="5 5"
          opacity="0.8"
        />
        <circle cx="240" cy="70" r="4" fill={gold} stroke={ink} />
      </g>

      {/* Asha's lanes */}
      {data.mode !== 'score' &&
        data.fork.lanes.map((info, i) => {
          const y = laneY[i];
          const active = info.lane === lane;
          return (
            <g
              key={info.lane}
              onClick={solved ? undefined : () => onSet('lane', info.lane)}
              style={{ cursor: solved ? 'default' : 'pointer' }}
            >
              <rect
                x="14"
                y={y - 17}
                width="452"
                height="34"
                fill="transparent"
              />
              <path
                d={lanePath(info, y)}
                fill="none"
                stroke={ink}
                strokeWidth={active ? 11 : 7}
                strokeLinecap="round"
                opacity="0.55"
              />
              <path
                d={lanePath(info, y)}
                fill="none"
                stroke={active ? coral : '#5f93a8'}
                strokeWidth={active ? 6.4 : 3.4}
                strokeLinecap="round"
                className={active ? 'td-trail' : undefined}
                opacity={active ? 1 : 0.75}
              />
              <LaneFeature info={info} y={y} active={active} />
              <circle
                cx="38"
                cy={y}
                r={active ? 14 : 11.5}
                fill={active ? gold : '#173a4d'}
                stroke={active ? ink : '#7fd4e8'}
                strokeWidth="2.2"
                className={active ? 'td-pulse' : undefined}
              />
              <text
                x="38"
                y={y + 4.5}
                textAnchor="middle"
                fontSize="13"
                fontWeight="900"
                fill={active ? ink : paper}
              >
                {info.lane}
              </text>
              {disputed === 'lane' && active && (
                <rect
                  x="16"
                  y={y - 16}
                  width="448"
                  height="32"
                  rx="9"
                  fill="none"
                  stroke={miss}
                  strokeWidth="3.4"
                  className="td-alarm"
                />
              )}
            </g>
          );
        })}

      {/* Score-only scenes: both circles drawn large */}
      {data.mode === 'score' && (
        <g>
          <circle
            cx="240"
            cy="82"
            r="46"
            fill="none"
            stroke={coral}
            strokeWidth="5"
            strokeDasharray="9 7"
            opacity="0.9"
            className="td-trail"
          />
          <circle
            cx="240"
            cy="82"
            r="34"
            fill="none"
            stroke={gold}
            strokeWidth="2.4"
            opacity="0.8"
          />
          {!solved && (
            <Tab
              x={240}
              y={140}
              text={data.score.asha}
              size={9.5}
              padding={5}
              fill={ink}
              color="#ffd9d4"
            />
          )}
        </g>
      )}

      {/* Solved finale pictures: which ending was chosen */}
      {solved && level.id.endsWith('l8') && start === 3 && (
        <g className="td-rise">
          <circle
            cx="240"
            cy="78"
            r="44"
            fill="none"
            stroke={gold}
            strokeWidth="8"
          />
          <path
            d="M196 78 a44 44 0 0 1 88 0"
            fill="none"
            stroke={coral}
            strokeWidth="8"
          />
          <path
            d="M284 78 a44 44 0 0 1 -88 0"
            fill="none"
            stroke={violet}
            strokeWidth="8"
          />
          {[0, 60, 120].map((deg) => (
            <line
              key={deg}
              x1={240 - 40 * Math.cos((deg * Math.PI) / 180)}
              y1={78 - 40 * Math.sin((deg * Math.PI) / 180)}
              x2={240 + 40 * Math.cos((deg * Math.PI) / 180)}
              y2={78 + 40 * Math.sin((deg * Math.PI) / 180)}
              stroke="#ffe9a8"
              strokeWidth="3.4"
            />
          ))}
          <circle
            cx="240"
            cy="78"
            r="8"
            fill={paper}
            stroke={ink}
            strokeWidth="2"
          />
        </g>
      )}
      {solved && level.id.endsWith('l8') && start === 6 && (
        <g className="td-rise">
          <path
            d="M96 96 q36 -44 72 0 t72 0 t72 0 t72 0"
            fill="none"
            stroke={violet}
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M96 78 q36 -44 72 0 t72 0 t72 0 t72 0"
            fill="none"
            stroke={teal}
            strokeWidth="7"
            strokeLinecap="round"
            className="td-trail"
          />
          <path
            d="M96 60 q36 -44 72 0 t72 0 t72 0 t72 0"
            fill="none"
            stroke={coral}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      )}
      {solved && level.id.endsWith('bonus') && (
        <g className="td-rise">
          {start === 3 ? (
            <>
              <SunDisc x={222} y={76} r={30} />
              <SunDisc x={262} y={76} r={30} colour="#ff9e57" />
            </>
          ) : (
            <>
              <SunDisc x={176} y={92} r={26} />
              <SunDisc x={304} y={58} r={26} colour="#ff9e57" />
              <path
                d="M206 92 q34 -26 68 -30"
                fill="none"
                stroke={gold}
                strokeWidth="3.4"
                strokeDasharray="6 5"
              />
            </>
          )}
        </g>
      )}

      {/* The riders themselves */}
      <Rider
        x={data.mode === 'fork' ? 150 : 318}
        y={54}
        colour={violet}
        skin="#8d5524"
        s={0.82}
        label="Ren"
      />
      <Rider
        x={data.mode === 'score' ? 150 + start * 26 : 118}
        y={data.mode === 'score' ? 112 : laneY[chosenLaneIndex] - 8}
        colour={coral}
        s={0.88}
        label="Asha"
      />

      {/* Two-row movement timeline */}
      <g>
        <rect
          x="10"
          y="156"
          width="460"
          height="62"
          rx="10"
          fill="#0d2a3a"
          stroke="#2e6b84"
          strokeWidth="1.8"
        />
        <text
          x="20"
          y="172"
          fontSize="9"
          fontWeight="800"
          fill="#9fc6d8"
          letterSpacing="1"
        >
          MARKS 0–8
        </text>
        {Array.from({ length: 9 }, (_, mark) => (
          <g key={mark}>
            <line
              x1={markX(mark)}
              y1="178"
              x2={markX(mark)}
              y2="210"
              stroke="#2e6b84"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <text
              x={markX(mark)}
              y="218"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#cfe3ee"
            >
              {mark}
            </text>
          </g>
        ))}
        {/* Ren's row */}
        <Tab x={52} y={186} text="Ren" size={9} padding={4} fill={violet} />
        <rect
          x={markX(REN_FROM)}
          y="178"
          width={markX(REN_TO) - markX(REN_FROM)}
          height="15"
          rx="7.5"
          fill={`url(#${id}-ren)`}
          stroke={ink}
          strokeWidth="1.6"
        />
        <text
          x={(markX(REN_FROM) + markX(REN_TO)) / 2}
          y="189.5"
          textAnchor="middle"
          fontSize="9"
          fontWeight="800"
          fill="#fff"
        >
          {REN_FROM} → {REN_TO}
        </text>
        {/* Asha's row: tap a start mark to slide the strip */}
        <Tab x={52} y={205} text="Asha" size={9} padding={4} fill={coral} />
        {data.mode !== 'fork' &&
          STARTS.map((mark) => (
            <rect
              key={mark}
              x={markX(mark) - 19}
              y="194"
              width={38}
              height="22"
              fill="transparent"
              onClick={solved ? undefined : () => onSet('start', String(mark))}
              style={{ cursor: solved ? 'default' : 'pointer' }}
            />
          ))}
        {data.mode !== 'fork' && (
          <rect
            x={markX(start)}
            y="194"
            width={markX(start + 2) - markX(start)}
            height="15"
            rx="7.5"
            fill={`url(#${id}-asha)`}
            stroke={disputed === 'start' ? miss : ink}
            strokeWidth={disputed === 'start' ? 3.2 : 1.6}
            className={disputed === 'start' ? 'td-alarm' : undefined}
            pointerEvents="none"
          />
        )}
        {data.mode !== 'fork' && (
          <text
            x={(markX(start) + markX(start + 2)) / 2}
            y="205.5"
            textAnchor="middle"
            fontSize="9"
            fontWeight="800"
            fill="#fff"
            pointerEvents="none"
          >
            {start} → {start + 2}
          </text>
        )}
        {/* Timing relation between the strips */}
        {data.mode !== 'fork' && overlap > 0 && (
          <g>
            <rect
              x={markX(Math.max(start, REN_FROM))}
              y="174"
              width={overlap * 42}
              height="42"
              fill={gold}
              opacity="0.2"
            />
            <path
              d={`M${markX(Math.max(start, REN_FROM))} 174 h${overlap * 42}`}
              stroke={gold}
              strokeWidth="3"
            />
            <Tab
              x={markX(Math.max(start, REN_FROM)) + overlap * 21}
              y={168}
              text="together"
              size={8.5}
              padding={3.5}
              fill={gold}
              color={ink}
            />
          </g>
        )}
        {data.mode !== 'fork' && start === 1 && (
          <g>
            <line
              x1={markX(3)}
              y1="172"
              x2={markX(3)}
              y2="214"
              stroke={gold}
              strokeWidth="3.4"
            />
            <circle
              cx={markX(3)}
              cy="172"
              r="5"
              fill={gold}
              stroke={ink}
              strokeWidth="1.6"
              className="td-pulse"
            />
            <Tab
              x={markX(3)}
              y={166}
              text="handover · no overlap"
              size={8.5}
              padding={3.5}
              fill={gold}
              color={ink}
            />
          </g>
        )}
        {data.mode !== 'fork' && start === 6 && (
          <g>
            <rect
              x={markX(5)}
              y="176"
              width="42"
              height="38"
              fill="none"
              stroke={teal}
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
            <Tab
              x={markX(5) + 21}
              y={168}
              text="one-mark pause"
              size={8.5}
              padding={3.5}
              fill={teal}
              color={ink}
            />
          </g>
        )}
        {data.mode !== 'fork' && start === 0 && (
          <Tab
            x={markX(2) + 21}
            y={168}
            text="a gap before Ren"
            size={8.5}
            padding={3.5}
            fill="#5f93a8"
          />
        )}
        {data.mode === 'fork' && (
          <Tab
            x={300}
            y={202}
            text={`Lane ${lane} chosen · Ren rides 3 → 5 above`}
            size={9.5}
            padding={5}
            fill={ink}
            color="#cfe3ee"
          />
        )}
      </g>

      {supported && !solved && (
        <g>
          <rect
            x="6"
            y="4"
            width="468"
            height="218"
            rx="13"
            fill="none"
            stroke={gold}
            strokeWidth="2.4"
            strokeDasharray="7 5"
          />
          <Tab
            x={240}
            y={152}
            text={
              data.mode === 'fork'
                ? `Lane ${lane} ${data.fork.lanes[chosenLaneIndex].feature}`
                : `Asha is ${timingWords(start)}`
            }
            size={9.5}
            padding={5}
            fill={gold}
            color={ink}
          />
        </g>
      )}

      {/* Commentary strip: tap a link word to change it */}
      <g>
        <rect
          x="10"
          y="220"
          width="460"
          height="38"
          rx="9"
          fill={paper}
          stroke={ink}
          strokeWidth="2"
        />
        <Tab
          x={52}
          y={238}
          text="ASHA SAYS"
          size={8}
          padding={4}
          fill={coral}
        />
        {wrap(
          lines.join(' '),
          data.mode === 'score' || data.mode === 'fork' ? 46 : 47,
        ).map((line, i, all) => (
          <text
            key={i}
            x="87"
            y={
              all.length === 1
                ? 242
                : all.length === 2
                  ? 236 + i * 12
                  : 231 + i * 11
            }
            fontSize={data.mode === 'score' || data.mode === 'fork' ? 11 : 9.8}
            fontWeight="700"
            fill={ink}
          >
            {line}
          </text>
        ))}
        {data.mode !== 'fork' && (
          <g
            onClick={cycleTime}
            style={{ cursor: solved ? 'default' : 'pointer' }}
          >
            <rect x="398" y="226" width="64" height="24" fill="transparent" />
            <Tab
              x={430}
              y={238}
              text={String(setup.timeLink)}
              size={11}
              padding={6}
              fill={disputed === 'time' ? miss : violet}
            />
          </g>
        )}
        {data.mode !== 'score' && (
          <g
            onClick={cycleLink}
            style={{ cursor: solved ? 'default' : 'pointer' }}
          >
            <rect
              x={data.mode === 'fork' ? 398 : 338}
              y="226"
              width="58"
              height="24"
              fill="transparent"
            />
            <Tab
              x={data.mode === 'fork' ? 427 : 367}
              y={238}
              text={String(setup.link)}
              size={11}
              padding={6}
              fill={disputed === 'link' ? miss : teal}
              color={disputed === 'link' ? '#fff' : ink}
            />
          </g>
        )}
      </g>

      {solved && (
        // The riders wait on the left of a lane, and further right on a lap.
        <g
          transform={`translate(${data.mode === 'fork' ? 256 : 217} 17)`}
          className="td-stamp"
        >
          <rect
            x="-85"
            y="-12"
            width="170"
            height="24"
            rx="7"
            fill="rgba(13,42,58,0.88)"
            stroke={good}
            strokeWidth="3.2"
          />
          <text
            textAnchor="middle"
            y="4"
            fontSize="10"
            fontWeight="900"
            fill={good}
            letterSpacing=".3"
          >
            {level.id.endsWith('l8')
              ? start === 6
                ? 'ROOF SIGN · THE WAVE'
                : 'ROOF SIGN · SPLIT WHEEL'
              : level.id.endsWith('bonus')
                ? start === 6
                  ? 'TWIN SUNS · IN SUCCESSION'
                  : 'TWIN SUNS · JOINED'
                : 'TILE LIT · ROUTINE SAVED'}
          </text>
        </g>
      )}
    </>
  );
}

/* ---------- 3D: the converted bus depot, floor above floor ---------- */

const FLOOR = -1.0;

function bike3(at: V3, colour: string, skin: string, yaw = 0): Solid[] {
  const parts: Solid[] = [];
  for (const dx of [-0.34, 0.34]) {
    parts.push({
      shape: 'torus',
      at: [dx, 0.21, 0],
      size: [0.42, 0.045, 0.42],
      color: ink,
      rough: 0.5,
      turn: [0, 0, 90],
    });
    parts.push(
      disc3([dx, 0.21, 0], 0.09, 0.05, gold, { turn: [0, 0, 90], metal: true }),
    );
    for (let k = 0; k < 3; k += 1) {
      const a = (k * Math.PI) / 3;
      parts.push(
        stick(
          [dx - Math.cos(a) * 0.18, 0.21 - Math.sin(a) * 0.18, 0],
          [dx + Math.cos(a) * 0.18, 0.21 + Math.sin(a) * 0.18, 0],
          0.014,
          '#cfe3ee',
          { metal: true },
        ),
      );
    }
  }
  parts.push(
    stick([-0.34, 0.21, 0], [-0.06, 0.52, 0], 0.04, colour, { metal: true }),
    stick([-0.06, 0.52, 0], [0.24, 0.48, 0], 0.04, colour, { metal: true }),
    stick([0.24, 0.48, 0], [0.34, 0.21, 0], 0.04, colour, { metal: true }),
    stick([-0.06, 0.52, 0], [0, 0.21, 0], 0.04, colour, { metal: true }),
    stick([0, 0.21, 0], [0.34, 0.21, 0], 0.035, colour, { metal: true }),
    box3([-0.12, 0.58, 0], [0.22, 0.05, 0.11], ink),
    stick([0.24, 0.48, -0.16], [0.28, 0.62, 0.16], 0.03, ink, { metal: true }),
    // Rider leaning over the bars.
    stick([-0.1, 0.62, 0], [0.12, 0.92, 0], 0.17, colour, { rough: 0.75 }),
    stick([0.1, 0.9, 0], [0.28, 0.62, 0.05], 0.07, skin),
    stick([-0.1, 0.62, 0], [-0.24, 0.34, 0.06], 0.085, '#22304f'),
    stick([-0.24, 0.34, 0.06], [-0.02, 0.2, 0.06], 0.07, skin),
    stick([-0.1, 0.62, 0], [0.1, 0.42, -0.06], 0.085, '#22304f'),
    stick([0.1, 0.42, -0.06], [0, 0.2, -0.06], 0.07, skin),
    ball3([0.2, 1.04, 0], 0.24, skin, { rough: 0.6 }),
    ball3([0.19, 1.12, 0], 0.26, colour, {
      size: [0.26, 0.16, 0.26],
      rough: 0.55,
    }),
  );
  return place(parts, at, yaw);
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = driftData(level);
  const solved = outcome === 'solved';
  const start = data.mode === 'fork' ? 3 : Number(setup.start);
  const lane = (setup.lane as Lane) ?? 'A';
  const laneZ = { A: -0.85, B: 0, C: 0.85 } as const;
  const solids: Solid[] = [
    ...planks(7, 6.2, ['#173a4d', '#143243'], 14, FLOOR),
    box3([0, 0.75, -2.15], [7.2, 3.7, 0.12], '#0d2a3a', { rough: 0.95 }),
    // Depot arches and pillars.
    ...[-2.7, -0.9, 0.9, 2.7].map((x) =>
      box3([x, 0.55, -2.0], [0.24, 3.1, 0.24], '#1d4a61', { rough: 0.8 }),
    ),
    ...[-1.8, 0, 1.8].map((x) => ({
      shape: 'torus' as const,
      at: [x, 1.55, -2.0] as const,
      size: [1.7, 0.09, 1.7] as const,
      color: '#2e6b84',
      turn: [0, 0, 0] as const,
      rough: 0.7,
    })),
    // Lower transparent floor with its tile grid.
    box3([0, FLOOR + 0.06, 0], [5.6, 0.07, 3.1], '#9adbe8', {
      clear: 0.72,
      rough: 0.25,
    }),
    ...Array.from({ length: 9 }, (_, i) =>
      bar(
        [-2.8, -1.55 + i * 0.39],
        [2.8, -1.55 + i * 0.39],
        FLOOR + 0.105,
        '#7fd4e8',
        {
          width: 0.018,
          height: 0.012,
          glow: 0.25,
        },
      ),
    ),
    // Upper transparent floor on slender columns.
    box3([0, 0.62, -0.25], [4.6, 0.06, 2.3], '#cfc6ff', {
      clear: 0.78,
      rough: 0.25,
    }),
    ...[
      [-2.2, -1.3],
      [2.2, -1.3],
      [-2.2, 0.8],
      [2.2, 0.8],
    ].map(([x, z]) =>
      stick([x, FLOOR, z], [x, 0.62, z], 0.055, '#8b7bff', { metal: true }),
    ),
    // Ren's glowing arc above, Asha's lanes below.
    ...ring3([0, -0.25], 1.05, 0.68, violet, {
      segments: 18,
      width: 0.05,
      glow: 0.8,
    }),
    ...LANES.map((letter) =>
      bar(
        [-2.55, laneZ[letter]],
        [2.55, laneZ[letter]],
        FLOOR + 0.13,
        letter === lane ? coral : '#5f93a8',
        {
          width: letter === lane ? 0.11 : 0.055,
          height: 0.03,
          glow: letter === lane ? 0.85 : 0.25,
        },
      ),
    ),
    // Lane-end features: cones, a brass rim, flags and stamps.
    ...[-0.85, 0.85].map((z) => ({
      shape: 'cone' as const,
      at: [2.62, FLOOR + 0.28, z] as const,
      size: [0.3, 0.42, 0.3] as const,
      color: '#ff8c42',
      rough: 0.7,
    })),
    {
      shape: 'torus',
      at: [2.62, FLOOR + 0.42, 0],
      size: [0.62, 0.07, 0.62],
      color: gold,
      metal: true,
      rough: 0.3,
      turn: [0, 0, 90],
      glow: 0.35,
    },
    stick([-2.62, FLOOR + 0.1, -0.85], [-2.62, FLOOR + 0.72, -0.85], 0.03, ink),
    box3([-2.48, FLOOR + 0.62, -0.85], [0.3, 0.17, 0.02], coral, { glow: 0.3 }),
    stick([-2.62, FLOOR + 0.1, 0.85], [-2.62, FLOOR + 0.72, 0.85], 0.03, ink),
    box3([-2.48, FLOOR + 0.62, 0.85], [0.3, 0.17, 0.02], teal, { glow: 0.3 }),
    // Timeline strip along the front edge, marks 0 to 8.
    box3([0, FLOOR + 0.16, 1.78], [4.9, 0.3, 0.09], '#0d2a3a', { rough: 0.8 }),
    ...Array.from({ length: 9 }, (_, mark) =>
      box3(
        [-2.1 + mark * 0.525, FLOOR + 0.16, 1.84],
        [0.035, 0.2, 0.02],
        '#cfe3ee',
        {
          glow: 0.3,
        },
      ),
    ),
    box3([-2.1 + 4 * 0.525, FLOOR + 0.24, 1.85], [1.05, 0.11, 0.03], violet, {
      glow: 0.7,
    }),
    ...(data.mode === 'fork'
      ? []
      : [
          box3(
            [-2.1 + (start + 1) * 0.525, FLOOR + 0.09, 1.85],
            [1.05, 0.11, 0.03],
            coral,
            { glow: 0.7 },
          ),
        ]),
    // The riders: Ren above, Asha on her chosen lane below.
    ...bike3([0.85, 0.65, -0.25], violet, '#8d5524', -18),
    ...bike3(
      [
        -1.55 + (data.mode === 'fork' ? 0 : start * 0.32),
        FLOOR + 0.1,
        laneZ[lane],
      ],
      coral,
      '#c68642',
      8,
    ),
    // Shelves of spare tyres and tools at the sides.
    ...place(
      shelves([0, FLOOR, 0], 1.1, 1.7, 4, '#1d4a61'),
      [-3.15, 0, -0.6],
      90,
    ),
    ...place(
      shelves([0, FLOOR, 0], 1.1, 1.7, 4, '#1d4a61'),
      [3.15, 0, -0.6],
      -90,
    ),
  ];
  for (const side of [-1, 1])
    for (let shelf = 0; shelf < 4; shelf += 1)
      for (let i = 0; i < 3; i += 1)
        solids.push({
          shape: 'torus',
          at: [side * 3.08, FLOOR + 0.3 + shelf * 0.43, -0.95 + i * 0.36],
          size: [0.3, 0.05, 0.3],
          color: [ink, coral, teal][(shelf + i) % 3],
          turn: [0, 0, 90],
          rough: 0.6,
        });
  // Roof display: the picture the routine earned.
  if (solved && level.id.endsWith('l8') && start === 3) {
    solids.push(
      ...ring3([0, -1.85], 0.62, 2.05, gold, {
        segments: 16,
        width: 0.07,
        glow: 1,
      }),
      ball3([0, 2.05, -1.85], 0.18, paper, { glow: 0.8 }),
      stick([-0.62, 2.05, -1.85], [0.62, 2.05, -1.85], 0.045, coral, {
        glow: 0.8,
      }),
      stick([0, 1.43, -1.85], [0, 2.67, -1.85], 0.045, violet, { glow: 0.8 }),
    );
  } else if (solved && level.id.endsWith('l8')) {
    for (let i = 0; i < 12; i += 1) {
      const x = -1.65 + i * 0.3;
      solids.push(
        ball3([x, 2.0 + Math.sin(i * 0.9) * 0.22, -1.85], 0.13, teal, {
          glow: 1,
        }),
        ball3([x, 1.78 + Math.sin(i * 0.9) * 0.22, -1.85], 0.1, violet, {
          glow: 0.8,
        }),
      );
    }
  } else if (solved && level.id.endsWith('bonus')) {
    const suns: V3[] =
      start === 3
        ? [
            [-0.3, 2.05, -1.85],
            [0.3, 2.05, -1.85],
          ]
        : [
            [-0.85, 1.85, -1.85],
            [0.85, 2.25, -1.85],
          ];
    for (const at of suns)
      solids.push(
        ball3(at, 0.72, gold, { glow: 1 }),
        ...ring3([at[0], at[2]], 0.48, at[1], '#ff9e57', {
          segments: 10,
          width: 0.05,
          glow: 0.9,
        }).map((part) => ({
          ...part,
          at: [part.at[0], at[1] + (part.at[2] - at[2]), at[2]] as const,
          turn: [0, 0, 0] as const,
        })),
      );
  } else if (solved) {
    solids.push(
      ...ring3([0, -1.85], 0.45, 2.0, good, {
        segments: 14,
        width: 0.06,
        glow: 0.9,
      }),
      ball3([0, 2.0, -1.85], 0.16, paper, { glow: 0.8 }),
    );
  }
  return {
    solids,
    focus: [0, 0.35, -0.2],
    distance: 6.2,
    sky: '#0a1f2c',
    horizon: '#173a4d',
    lighting: 'stage',
    shadowSpan: 3.6,
    sun: [2.5, 4.5, 3],
    lamps: [
      { at: [0, 2.4, 0.8], color: '#bfefff', power: 2.4, reach: 6 },
      { at: [-2.2, 1.4, 1.2], color: '#ff9a8a', power: 1.0, reach: 3.4 },
      { at: [2.2, 1.6, 0.6], color: '#cfc6ff', power: 1.0, reach: 3.4 },
    ],
  };
}
