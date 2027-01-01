import { deepen } from '../contrast';
import {
  FINALE_GUESS,
  LOCKERS,
  LOCKER_TABLE,
  MODALS,
  claimSentence,
  openIn,
  parcelData,
  type Locker,
  type LogLine,
  type ParcelData,
} from '@studytomy/game-engine/parcel-zero';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import {
  chair,
  lamp,
  place,
  planks,
  shelves,
  stick,
  table,
  type V3,
} from './grade7-props';

/*
 * Parcel Zero: a noir locker-room investigation board. Records are solid
 * lines with a square stamp; guesses are pencil-textured and cannot close a
 * route. Both surviving routes stay visible beside the route under
 * inspection, and uncertainty is never carried by opacity alone.
 */

const ink = '#141a24';
const paper = '#f2e8d5';
const amber = '#e8a33d';
const red = '#d64541';
const teal = '#3fa7a0';
const slate = '#5b6b7d';
const good = '#3fae6a';
const pencil = '#8a8f98';

function wrap(text: string, width: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

const Leaf = ({
  x,
  y,
  s = 1,
  colour = good,
}: {
  x: number;
  y: number;
  s?: number;
  colour?: string;
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M0 10 C-11 4 -12 -8 0 -13 C12 -8 11 4 0 10z"
      fill={colour}
      stroke={ink}
      strokeWidth="1.5"
    />
    <path
      d="M0 10 V-11 M0 -2 l-6 -4 M0 3 l6 -4"
      stroke={ink}
      strokeWidth="1.3"
      fill="none"
      opacity="0.65"
    />
    <path
      d="M0 10 q-2 4 -5 6"
      stroke={ink}
      strokeWidth="1.6"
      fill="none"
      strokeLinecap="round"
    />
  </g>
);

const StarBadge = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -13 L3.8 -4.6 L13 -4 L6 2.4 L8 11.5 L0 6.4 L-8 11.5 L-6 2.4 L-13 -4 L-3.8 -4.6z"
    fill={amber}
    stroke={ink}
    strokeWidth="1.5"
    strokeLinejoin="round"
  />
);

const WheelMark = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className="pz-wheel">
    <circle r="11" fill="none" stroke={ink} strokeWidth="3" />
    <path
      d="M-11 0 h22 M0 -11 v22 M-8 -8 l16 16 M8 -8 l-16 16"
      stroke={slate}
      strokeWidth="1.8"
    />
    <circle r="3" fill={amber} stroke={ink} strokeWidth="1.2" />
  </g>
);

const Feather = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(24)`}>
    <path
      d="M0 13 C-9 2 -7 -11 4 -15 C10 -6 8 7 0 13z"
      fill="#cfe3ee"
      stroke={ink}
      strokeWidth="1.5"
    />
    <path
      d="M0 13 C1 4 2 -5 4 -14 M1 2 l-6 -2 M2 -5 l-6 -2"
      stroke={slate}
      strokeWidth="1.3"
      fill="none"
    />
  </g>
);

const ParcelBox = ({
  x,
  y,
  s = 1,
  ghost = false,
  label,
}: {
  x: number;
  y: number;
  s?: number;
  ghost?: boolean;
  label?: string;
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={ghost ? 0.82 : 1}>
    <path
      d="M-17 -6 L0 -15 L17 -6 V13 L0 20 L-17 13z"
      fill={ghost ? '#bfe3ea' : '#c99a5b'}
      stroke={ink}
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeDasharray={ghost ? '4 3' : undefined}
    />
    <path
      d="M-17 -6 L0 2 L17 -6 M0 2 V20"
      fill="none"
      stroke={ink}
      strokeWidth="1.5"
      opacity="0.7"
    />
    <path
      d="M-9 -11 L9 7 M9 -11 L-9 7"
      stroke={ghost ? teal : red}
      strokeWidth="1.6"
      opacity="0.75"
    />
    <rect
      x="-13.5"
      y="5"
      width="27"
      height="9"
      fill={paper}
      stroke={ink}
      strokeWidth="1.1"
    />
    <text y="12" textAnchor="middle" fontSize="7.5" fontWeight="900" fill={ink}>
      {label ?? 'ZERO'}
    </text>
  </g>
);

/** One log line: solid stamped record, or pencil-textured guess. */
function LogCard({
  x,
  y,
  w,
  line,
  index,
  pinned,
  onPin,
  alarm,
  dimmed,
  compact = false,
}: {
  x: number;
  y: number;
  w: number;
  line: LogLine;
  index: number;
  pinned: boolean;
  onPin?: () => void;
  alarm: boolean;
  dimmed: boolean;
  compact?: boolean;
}) {
  const recordLine = line.kind === 'record';
  const lines = wrap(line.text, compact ? 26 : 27);
  const h = (compact ? 23 : 27) + lines.length * (compact ? 10 : 11.5);
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${index % 2 ? 0.7 : -0.7} ${w / 2} ${h / 2})`}
      onClick={onPin}
      style={{ cursor: onPin ? 'pointer' : 'default' }}
      opacity={dimmed ? 0.62 : 1}
    >
      <rect
        x="2.5"
        y="3.5"
        width={w}
        height={h}
        rx="4"
        fill="#000"
        opacity="0.4"
      />
      <rect
        width={w}
        height={h}
        rx="4"
        fill={recordLine ? paper : '#d8d5cc'}
        stroke={alarm ? red : recordLine ? ink : pencil}
        strokeWidth={alarm ? 3.4 : recordLine ? 2.2 : 1.8}
        strokeDasharray={recordLine ? undefined : '6 4'}
        className={alarm ? 'pz-alarm' : undefined}
      />
      {!recordLine &&
        Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d={`M${6 + i * 4} ${h - 4} l14 -${h - 12}`}
            stroke={pencil}
            strokeWidth="1"
            opacity="0.35"
          />
        ))}
      <circle
        cx={w / 2}
        cy="1"
        r="5"
        fill={pinned ? red : slate}
        stroke={ink}
        strokeWidth="1.4"
        className={pinned ? 'pz-pulse' : undefined}
      />
      {pinned && <circle cx={w / 2} cy="1" r="2" fill={paper} />}
      {pinned ? null : recordLine ? (
        <g transform={`translate(${w - 27} 7) rotate(-6)`}>
          <rect
            width="22"
            height="15"
            fill="none"
            stroke={teal}
            strokeWidth="2"
          />
          <path
            d="M4 8 l4 4 l9 -9"
            fill="none"
            stroke={teal}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <path
          d={`M${w - 30} 18 l14 -11 l4 4 l-14 11 l-6 2z`}
          fill="#e8c15a"
          stroke={ink}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      )}
      <text
        x="9"
        y="17"
        fontSize="9"
        fontWeight="900"
        fill={recordLine ? deepen(teal, '#f2e8d5') : '#555b61'}
        letterSpacing="1.2"
      >
        {recordLine ? '■ RECORD' : '✎ GUESS'} · LINE {index + 1}
      </text>
      {lines.map((text, i) => (
        <text
          key={i}
          x="9"
          y={(compact ? 27 : 31) + i * (compact ? 10 : 11.5)}
          fontSize={compact ? 9.25 : 10}
          fontWeight="650"
          fontStyle={recordLine ? 'normal' : 'italic'}
          fill={ink}
        >
          {text}
        </text>
      ))}
      {pinned && (
        <Tab
          x={w - 22}
          y={11}
          text="PINNED"
          size={7.5}
          padding={3.5}
          fill={red}
        />
      )}
    </g>
  );
}

/** Ravi, the guide, in a dispatcher's cap with a torch. */
function Ravi({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M14 6 L86 -16 L86 30z" fill="#ffe9a8" opacity="0.16" />
      <ellipse cx="0" cy="58" rx="17" ry="3.4" fill="#000" opacity="0.4" />
      <path
        d="M-4 30 L-7 56 M5 30 L8 56"
        stroke="#22304f"
        strokeWidth="5.4"
        strokeLinecap="round"
      />
      <path
        d="M-10 32 L-8 4 Q0 0 8 4 L10 32 Q0 36 -10 32z"
        fill={teal}
        stroke={ink}
        strokeWidth="1.6"
      />
      <path
        d="M-8 10 L-20 26 M8 10 L20 4"
        stroke="#8d5524"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <rect
        x="17"
        y="-2"
        width="13"
        height="7"
        rx="3"
        fill={ink}
        transform="rotate(-14 23 1)"
      />
      <circle cx="31" cy="-2" r="4" fill="#ffe9a8" className="pz-pulse" />
      <circle
        cx="0"
        cy="-8"
        r="9.5"
        fill="#8d5524"
        stroke={ink}
        strokeWidth="1.5"
      />
      <path
        d="M-10 -12 a10 8 0 0 1 20 0 h6 v3 h-32z"
        fill={amber}
        stroke={ink}
        strokeWidth="1.3"
      />
      <circle cx="-3.4" cy="-7" r="1.15" fill={ink} />
      <circle cx="3.4" cy="-7" r="1.15" fill={ink} />
      <path
        d="M-3 -2 q3 2.6 6 0"
        stroke={ink}
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <Tab
        x={0}
        y={68}
        text="Ravi"
        size={8.5}
        padding={3.5}
        fill={ink}
        color={amber}
      />
    </g>
  );
}

const nextIn = <T,>(order: readonly T[], value: T): T =>
  order[(order.indexOf(value) + 1) % order.length];

export function Scene(props: SceneProps) {
  const { level, setup, outcome, misconception, onSet, supported } = props;
  const id = useSvgId('parcel');
  const data: ParcelData = parcelData(level);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const selected = (setup.locker as Locker) ?? null;
  const claim = claimSentence(setup);
  const open = openIn(setup);

  const disputedLocker: Locker | null =
    !tested || solved
      ? null
      : misconception?.includes('l1') || misconception?.includes('r1')
        ? 'C'
        : misconception?.includes('l3') || misconception?.includes('r3')
          ? 'B'
          : misconception?.includes('l5')
            ? 'C'
            : misconception?.includes('l6')
              ? 'D'
              : misconception?.includes('l8')
                ? 'B'
                : null;
  const pinAlarm = Boolean(
    tested &&
    !solved &&
    (misconception?.includes('pin') ||
      misconception?.includes('deck') ||
      misconception?.includes('voice') ||
      misconception?.includes('guess')),
  );
  const modalAlarm = Boolean(
    tested &&
    !solved &&
    (misconception?.includes('modal') ||
      misconception?.includes('neither') ||
      misconception?.includes('carrier') ||
      misconception?.includes('l8')),
  );

  const lockerPos: Record<Locker, readonly [number, number]> = {
    A: [292, 62],
    B: [404, 62],
    C: [292, 142],
    D: [404, 142],
  };
  const source: readonly [number, number] = [216, 102];

  const tapLocker = (locker: Locker) => {
    if (solved) return;
    if (data.mode === 'claim') onSet('locker', locker);
    else {
      const key = locker.toLowerCase();
      onSet(key, setup[key] === 'open' ? 'closed' : 'open');
    }
  };

  const logLines: LogLine[] =
    data.mode === 'report' && data.receipt
      ? [...data.lines, { kind: 'guess', text: FINALE_GUESS }]
      : [...data.lines];

  return (
    <>
      <style>{`
        .pz-wheel { animation: pzSpin 5s linear infinite; transform-origin: center; transform-box: fill-box; }
        .pz-pulse { animation: pzPulse 1.8s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
        .pz-alarm { animation: pzAlarm .5s ease-in-out 3 alternate; }
        .pz-stamp { animation: pzStamp .5s cubic-bezier(.2,1.4,.4,1) both; transform-origin: center; transform-box: fill-box; }
        .pz-route { stroke-dasharray: 8 6; animation: pzFlow 1.2s linear infinite; }
        .pz-ghost { animation: pzGhost 2.2s ease-in-out infinite alternate; }
        .pz-flicker { animation: pzFlicker 3.4s steps(1) infinite; }
        @keyframes pzSpin { to { transform: rotate(360deg); } }
        @keyframes pzPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.12); } }
        @keyframes pzAlarm { from { opacity: .3; } to { opacity: 1; } }
        @keyframes pzStamp { from { transform: scale(2.1) rotate(-16deg); opacity: 0; } to { transform: scale(1) rotate(-7deg); opacity: 1; } }
        @keyframes pzFlow { to { stroke-dashoffset: -14; } }
        @keyframes pzGhost { from { transform: translateY(-2.5px); } to { transform: translateY(2.5px); } }
        @keyframes pzFlicker { 0%,92% { opacity: 1; } 94% { opacity: .55; } 96% { opacity: 1; } 98% { opacity: .7; } 100% { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .pz-wheel,.pz-pulse,.pz-alarm,.pz-stamp,.pz-route,.pz-ghost,.pz-flicker { animation: none !important; }
        }
      `}</style>
      <defs>
        <linearGradient id={`${id}-room`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#232d3a" />
          <stop offset="0.55" stopColor="#18202b" />
          <stop offset="1" stopColor="#10161f" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`} cx="0.72" cy="0.16" r="0.85">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.42" />
          <stop offset="0.55" stopColor="#ffd9a0" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-locker`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5a6c" />
          <stop offset="0.5" stopColor="#35434f" />
          <stop offset="1" stopColor="#26313d" />
        </linearGradient>
        <pattern
          id={`${id}-cork`}
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <rect width="9" height="9" fill="#6e5136" />
          <circle cx="2" cy="3" r="1" fill="#85643f" />
          <circle cx="7" cy="7" r="1.2" fill="#5d422a" />
        </pattern>
      </defs>

      <rect width="480" height="260" fill={`url(#${id}-room)`} />
      {/* Venetian-blind light, the noir signature */}
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          d={`M${300 + i * 4} 0 L480 ${26 + i * 30} V${44 + i * 30} L${292 + i * 4} 0z`}
          fill="#ffe9a8"
          opacity={0.05 + (i % 2) * 0.02}
        />
      ))}
      <rect width="480" height="260" fill={`url(#${id}-lamp)`} />

      {/* Investigation board: the log */}
      <g>
        <rect
          x="8"
          y="8"
          width="178"
          height="196"
          rx="8"
          fill={`url(#${id}-cork)`}
          stroke="#3d2c1c"
          strokeWidth="3"
        />
        <rect
          x="8"
          y="8"
          width="178"
          height="196"
          rx="8"
          fill="#000"
          opacity="0.16"
        />
        <Tab
          x={97}
          y={22}
          text="THE FILE · READ EVERY LINE"
          size={8.5}
          padding={4.5}
          fill={ink}
          color={amber}
        />
        {data.mode === 'report' && data.receipt && (
          <g transform="translate(18 34) rotate(-1.4 79 13)">
            <rect
              width="158"
              height="27"
              rx="3"
              fill="#fff8e6"
              stroke={ink}
              strokeWidth="1.8"
              strokeDasharray="5 3"
            />
            <text
              x="79"
              y="12"
              textAnchor="middle"
              fontSize="9"
              fontWeight="900"
              fill={deepen(red, '#fff8e6')}
              letterSpacing="1.4"
            >
              RECEIPT
            </text>
            <text
              x="79"
              y="23"
              textAnchor="middle"
              textLength="144"
              lengthAdjust="spacingAndGlyphs"
              fontSize="9"
              fontWeight="700"
              fill={ink}
            >
              {data.receipt}
            </text>
          </g>
        )}
        {logLines.map((line, i) => {
          const cardY =
            (data.mode === 'report' && data.receipt ? 64 : 34) +
            logLines
              .slice(0, i)
              .reduce(
                (sum, l) =>
                  sum +
                  (logLines.length > 2 ? 28 : 34) +
                  wrap(l.text, logLines.length > 2 ? 26 : 27).length *
                    (logLines.length > 2 ? 10 : 11.5),
                0,
              );
          return (
            <LogCard
              key={i}
              x={18}
              y={cardY}
              w={158}
              line={line}
              index={i}
              pinned={data.mode === 'claim' && setup.pin === String(i + 1)}
              onPin={
                data.mode === 'claim' && !solved && i < 2
                  ? () => onSet('pin', String(i + 1))
                  : undefined
              }
              alarm={
                pinAlarm && data.mode === 'claim' && setup.pin === String(i + 1)
              }
              dimmed={Boolean(supported) && line.kind === 'guess'}
              compact={logLines.length > 2}
            />
          );
        })}
        {logLines.length < 3 && (
          <Tab
            x={96}
            y={194}
            text={
              data.mode === 'claim'
                ? 'Tap a line to pin it'
                : 'Solid = record · pencil = guess'
            }
            size={8}
            padding={4}
            fill="rgba(16,22,31,0.85)"
            color={paper}
          />
        )}
      </g>

      {/* The depot map */}
      <g>
        <rect
          x="192"
          y="8"
          width="280"
          height="196"
          rx="8"
          fill="#1b2634"
          stroke="#35434f"
          strokeWidth="2.4"
        />
        <path
          d="M192 102 h280"
          stroke="#35434f"
          strokeWidth="2"
          strokeDasharray="7 5"
        />
        <Tab
          x={238}
          y={20}
          text="ROOF"
          size={8.5}
          padding={4}
          fill="#35434f"
          color="#cfe3ee"
        />
        <Tab
          x={264}
          y={183}
          text="QUAY"
          size={8}
          padding={2.5}
          fill="#35434f"
          color="#cfe3ee"
        />
        {/* Quay water and roof skyline hints */}
        <path
          d="M196 192 q18 -8 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0"
          fill="none"
          stroke={teal}
          strokeWidth="2.6"
          opacity="0.55"
        />
        <path
          d="M330 30 l14 -12 l14 12 M398 30 l12 -10 l12 10"
          fill="none"
          stroke={amber}
          strokeWidth="2"
          opacity="0.5"
        />
        {/* Routes from the sorting desk */}
        {LOCKERS.map((locker) => {
          const [lx, ly] = lockerPos[locker];
          const isOpen =
            data.mode === 'claim'
              ? true
              : setup[locker.toLowerCase()] === 'open';
          const isSelected = selected === locker;
          const midX = (source[0] + lx) / 2;
          return (
            <g key={locker}>
              <path
                d={`M${source[0] + 14} ${source[1]} C${midX} ${source[1]}, ${midX} ${ly}, ${lx - 42} ${ly}`}
                fill="none"
                stroke={isOpen ? (isSelected ? amber : teal) : '#46545f'}
                strokeWidth={isSelected ? 5 : isOpen ? 3.6 : 2.2}
                strokeDasharray={isOpen ? undefined : '3 6'}
                strokeLinecap="round"
                className={isOpen && tested ? 'pz-route' : undefined}
                opacity={isOpen ? 1 : 0.65}
              />
              {!isOpen && (
                <g transform={`translate(${midX} ${(source[1] + ly) / 2})`}>
                  <circle r="9" fill="#26313d" stroke={red} strokeWidth="2" />
                  <path
                    d="M-4.5 -4.5 L4.5 4.5 M4.5 -4.5 L-4.5 4.5"
                    stroke={red}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </g>
              )}
              {isOpen && data.mode !== 'claim' && (
                <circle
                  cx={midX}
                  cy={(source[1] + ly) / 2}
                  r="3.4"
                  fill={isSelected ? amber : teal}
                  stroke={ink}
                  strokeWidth="1.2"
                />
              )}
            </g>
          );
        })}
        <ParcelBox x={source[0]} y={source[1]} s={0.92} />
        <Tab
          x={source[0]}
          y={source[1] + 34}
          text="sorting desk"
          size={8}
          padding={3.5}
          fill={ink}
          color={paper}
        />

        <g transform="translate(216 158) scale(0.58)">
          <Ravi x={0} y={0} />
        </g>
        {/* Lockers */}
        {LOCKERS.map((locker) => {
          const info = LOCKER_TABLE[locker];
          const [lx, ly] = lockerPos[locker];
          const isOpen =
            data.mode === 'claim'
              ? true
              : setup[locker.toLowerCase()] === 'open';
          const isSelected = selected === locker;
          const zeroLit = level.id.endsWith('l8') && info.badge === 'Star';
          return (
            <g
              key={locker}
              transform={`translate(${lx} ${ly})`}
              onClick={() => tapLocker(locker)}
              style={{ cursor: solved ? 'default' : 'pointer' }}
            >
              <rect x="-44" y="-38" width="88" height="76" fill="transparent" />
              <rect
                x="-40"
                y="-33"
                width="80"
                height="70"
                rx="7"
                fill="#000"
                opacity="0.45"
              />
              <rect
                x="-42"
                y="-36"
                width="80"
                height="70"
                rx="7"
                fill={`url(#${id}-locker)`}
                stroke={
                  disputedLocker === locker
                    ? red
                    : isSelected
                      ? amber
                      : isOpen
                        ? teal
                        : '#46545f'
                }
                strokeWidth={
                  isSelected || disputedLocker === locker ? 3.6 : 2.2
                }
                className={disputedLocker === locker ? 'pz-alarm' : undefined}
              />
              <path
                d="M-42 -14 h80 M-42 16 h80"
                stroke="#1b2634"
                strokeWidth="2"
                opacity="0.7"
              />
              {[-28, -22, -16].map((dy) => (
                <path
                  key={dy}
                  d={`M-34 ${dy} h18`}
                  stroke="#141a24"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.8"
                />
              ))}
              <circle
                cx="28"
                cy="0"
                r="6.5"
                fill="none"
                stroke={amber}
                strokeWidth="2.6"
              />
              <circle cx="28" cy="0" r="2" fill={amber} />
              <text x="-35" y="8" fontSize="21" fontWeight="900" fill={paper}>
                {locker}
              </text>
              {info.badge === 'Leaf' ? (
                <Leaf x={6} y={-24} s={0.85} />
              ) : (
                <StarBadge x={6} y={-24} s={0.85} />
              )}
              {info.carrier === 'Wheel' ? (
                <WheelMark x={26} y={-24} s={0.8} />
              ) : (
                <Feather x={26} y={-24} s={0.85} />
              )}
              <text
                x="-2"
                y="28"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="750"
                fill="#cfe3ee"
              >
                {info.badge} · {info.carrier}
              </text>
              {zeroLit && (
                <g className="pz-flicker">
                  <rect
                    // The locker's own display, clear of the locker above.
                    x="-38"
                    y="-32"
                    width="35"
                    height="14"
                    rx="3"
                    fill="#10161f"
                    stroke={amber}
                    strokeWidth="1.4"
                  />
                  <text
                    x="-20.5"
                    y="-22"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="900"
                    fill={amber}
                    letterSpacing=".4"
                  >
                    ZERO
                  </text>
                </g>
              )}
              {!isOpen && (
                <g opacity="0.92">
                  <rect
                    x="-42"
                    y="-36"
                    width="80"
                    height="70"
                    rx="7"
                    fill="#10161f"
                    opacity="0.45"
                  />
                  <path
                    d="M-14 -12 L28 12 M28 -12 L-14 12"
                    stroke={red}
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                  <Tab
                    x={14}
                    y={0}
                    text="CLOSED"
                    size={8.5}
                    padding={4}
                    fill={red}
                  />
                </g>
              )}
              {isOpen && data.mode !== 'claim' && !zeroLit && (
                <Tab
                  x={-2}
                  y={-42}
                  text="OPEN"
                  size={8}
                  padding={3.5}
                  fill={teal}
                  color={ink}
                />
              )}
              {isSelected && tested && setup.modal === 'cannot' && (
                <g transform="translate(-2 -9)">
                  <circle r="25" fill="none" stroke={red} strokeWidth="4" />
                  <path
                    d="M-17.5 17.5 L17.5 -17.5"
                    stroke={red}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </g>
              )}
              {isSelected && tested && setup.modal !== 'cannot' && (
                <g className="pz-ghost" transform="translate(0 -6)">
                  <ParcelBox x={0} y={0} s={0.78} ghost label={locker} />
                </g>
              )}
            </g>
          );
        })}
      </g>

      {supported && !solved && (
        <g>
          <rect
            x="4"
            y="4"
            width="472"
            height="204"
            rx="11"
            fill="none"
            stroke={amber}
            strokeWidth="2.4"
            strokeDasharray="7 5"
          />
          <Tab
            x={332}
            y={212}
            text="Records close routes · guesses cannot"
            size={9.5}
            padding={5}
            fill={amber}
            color={ink}
          />
        </g>
      )}

      {/* Report strip */}
      <g>
        <rect
          x="8"
          y="220"
          width="464"
          height="34"
          rx="9"
          fill={paper}
          stroke={ink}
          strokeWidth="2.2"
        />
        {claim ? (
          <>
            <Tab
              x={52}
              y={237}
              text="REPORT"
              size={8.5}
              padding={4.5}
              fill={ink}
              color={amber}
            />
            <text x="96" y="243" fontSize="14.5" fontWeight="750" fill={ink}>
              {claim}
            </text>
            <g
              onClick={
                solved
                  ? undefined
                  : () =>
                      onSet(
                        'modal',
                        nextIn(MODALS, setup.modal as (typeof MODALS)[number]),
                      )
              }
              style={{ cursor: solved ? 'default' : 'pointer' }}
            >
              <rect x="386" y="224" width="80" height="26" fill="transparent" />
              <Tab
                x={426}
                y={237}
                text={`${String(setup.modal)} be`}
                size={11.5}
                padding={7}
                fill={modalAlarm ? red : amber}
                color={modalAlarm ? '#fff' : ink}
              />
            </g>
          </>
        ) : (
          <>
            <Tab
              x={52}
              y={237}
              text="MAP"
              size={8.5}
              padding={4.5}
              fill={ink}
              color={amber}
            />
            <text x="96" y="243" fontSize="13.5" fontWeight="750" fill={ink}>
              {open
                ? `Open ${open.split('').join(' · ')} · Tap a locker to change it.`
                : 'All routes closed. Where can the parcel go?'}
            </text>
          </>
        )}
      </g>

      {solved && (
        <g transform="translate(352 202) scale(.84 1)" className="pz-stamp">
          <rect
            x="-140"
            y="-12"
            width="280"
            height="24"
            rx="7"
            fill="rgba(16,22,31,0.9)"
            stroke={good}
            strokeWidth="3.4"
          />
          <text
            textAnchor="middle"
            y="6"
            fontSize="13"
            fontWeight="900"
            fill={good}
            letterSpacing="1.2"
          >
            {level.id.endsWith('l8')
              ? selected === 'D'
                ? 'FILED · QUAY ROUTE TRACED'
                : 'FILED · ROOF ROUTE TRACED'
              : level.id.endsWith('bonus')
                ? selected === 'D'
                  ? 'FILED · LOCKER D POSSIBLE'
                  : 'FILED · LOCKER A POSSIBLE'
                : 'FILE STAMPED · ROUTE TESTED'}
          </text>
        </g>
      )}
    </>
  );
}

/* ---------- 3D: the floating depot locker room ---------- */

const FLOOR = -1.0;

function locker3(
  at: V3,
  colour: string,
  badge: 'Leaf' | 'Star',
  carrier: 'Wheel' | 'Feather',
  open: boolean,
  selected: boolean,
): Solid[] {
  const [x, y, z] = at;
  const solids: Solid[] = [
    box3(at, [0.92, 0.86, 0.42], colour, { metal: true, rough: 0.45 }),
    box3(
      [x, y, z + 0.22],
      [0.8, 0.74, 0.04],
      selected ? '#5a6b7d' : '#46545f',
      {
        metal: true,
        rough: 0.4,
        glow: selected ? 0.18 : 0,
      },
    ),
    ...[-0.24, -0.16, -0.08].map((dy) =>
      box3([x - 0.2, y + dy + 0.34, z + 0.25], [0.3, 0.03, 0.02], ink),
    ),
    disc3([x + 0.26, y, z + 0.26], 0.15, 0.04, amber, {
      turn: [0, 90, 0],
      metal: true,
    }),
    // Badge and carrier mark on the door.
    ...(badge === 'Leaf'
      ? [
          ball3([x - 0.22, y + 0.24, z + 0.26], 0.17, good, {
            size: [0.13, 0.2, 0.03],
            rough: 0.7,
          }),
        ]
      : [
          {
            shape: 'cylinder' as const,
            at: [x - 0.22, y + 0.24, z + 0.26] as const,
            size: [0.19, 0.03, 0.19] as const,
            color: amber,
            sides: 5,
            turn: [0, 90, 0] as const,
            glow: 0.25,
          },
        ]),
    ...(carrier === 'Wheel'
      ? [
          {
            shape: 'torus' as const,
            at: [x + 0.05, y + 0.24, z + 0.26] as const,
            size: [0.19, 0.035, 0.19] as const,
            color: ink,
            turn: [0, 0, 0] as const,
            rough: 0.5,
          },
        ]
      : [
          ball3([x + 0.05, y + 0.24, z + 0.26], 0.18, '#cfe3ee', {
            size: [0.1, 0.24, 0.03],
            turn: [0, 0, 24],
            rough: 0.7,
          }),
        ]),
  ];
  if (!open)
    solids.push(
      stick(
        [x - 0.34, y - 0.3, z + 0.27],
        [x + 0.34, y + 0.3, z + 0.27],
        0.045,
        red,
      ),
      stick(
        [x - 0.34, y + 0.3, z + 0.27],
        [x + 0.34, y - 0.3, z + 0.27],
        0.045,
        red,
      ),
    );
  return solids;
}

function parcel3(at: V3, ghost: boolean): Solid[] {
  const [x, y, z] = at;
  return [
    box3(at, [0.42, 0.34, 0.42], ghost ? '#bfe3ea' : '#c99a5b', {
      clear: ghost ? 0.35 : 0,
      glow: ghost ? 0.4 : 0.05,
      rough: 0.8,
    }),
    box3([x, y + 0.18, z], [0.44, 0.03, 0.12], ghost ? teal : red, {
      rough: 0.7,
    }),
    box3([x, y + 0.18, z], [0.12, 0.03, 0.44], ghost ? teal : red, {
      rough: 0.7,
    }),
    box3([x, y, z + 0.22], [0.24, 0.13, 0.02], paper, { rough: 0.9 }),
  ];
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = parcelData(level);
  const solved = outcome === 'solved';
  const selected = (setup.locker as Locker) ?? null;
  const spots: Record<Locker, V3> = {
    A: [0.55, 0.62, -1.15],
    B: [1.65, 0.62, -1.15],
    C: [0.55, -0.32, -1.15],
    D: [1.65, -0.32, -1.15],
  };
  const desk: V3 = [-0.55, FLOOR + 0.95, 0.15];
  const solids: Solid[] = [
    ...planks(7, 6.0, ['#26313d', '#212c37'], 13, FLOOR),
    box3([0, 0.8, -1.75], [6.8, 3.8, 0.12], '#18202b', { rough: 0.95 }),
    // Venetian blinds high on the back wall.
    ...Array.from({ length: 6 }, (_, i) =>
      box3([2.55, 1.95 - i * 0.17, -1.66], [1.5, 0.09, 0.04], '#3d4c5c', {
        turn: [0, 18, 0],
        rough: 0.8,
      }),
    ),
    // Investigation board with pinned cards and string.
    box3([-1.95, 0.75, -1.55], [1.7, 2.1, 0.09], '#6e5136', { rough: 0.9 }),
    box3([-1.95, 0.75, -1.49], [1.56, 1.96, 0.03], '#85643f', { rough: 0.95 }),
    ...data.lines.map((line, i) =>
      box3(
        [-1.95 + (i ? 0.08 : -0.06), 1.28 - i * 0.62, -1.44],
        [1.3, 0.48, 0.03],
        line.kind === 'record' ? paper : '#d8d5cc',
        { turn: [i ? 2 : -2, 0, 0], rough: 0.9 },
      ),
    ),
    ...data.lines.map((line, i) =>
      ball3(
        [-1.95, 1.5 - i * 0.62, -1.4],
        setup.pin === String(i + 1) ? 0.14 : 0.07,
        setup.pin === String(i + 1)
          ? amber
          : line.kind === 'record'
            ? teal
            : red,
        {
          glow: setup.pin === String(i + 1) ? 0.95 : 0.3,
        },
      ),
    ),
    stick([-1.95, 1.5, -1.4], [-0.2, 0.75, -1.2], 0.016, red),
    stick([-1.87, 0.88, -1.4], [0.4, -0.1, -1.2], 0.016, red),
    // Locker bank: roof row above, quay row below.
    box3([1.1, 0.15, -1.42], [2.5, 2.15, 0.18], '#1b2634', { rough: 0.85 }),
    ...LOCKERS.flatMap((locker) => {
      const info = LOCKER_TABLE[locker];
      const open =
        data.mode === 'claim' ? true : setup[locker.toLowerCase()] === 'open';
      return locker3(
        spots[locker],
        locker === selected ? '#54687c' : '#3d4c5c',
        info.badge,
        info.carrier,
        open,
        locker === selected,
      );
    }),
    // ZERO displays over the star lockers in the finale.
    ...(level.id.endsWith('l8')
      ? (['B', 'D'] as Locker[]).map((locker) =>
          box3(
            [spots[locker][0], spots[locker][1] + 0.58, -0.88],
            [0.62, 0.17, 0.05],
            amber,
            { glow: solved ? 1.1 : 0.8 },
          ),
        )
      : []),
    // Sorting desk with the one real parcel.
    ...place(
      table({
        width: 1.5,
        depth: 0.85,
        height: 0.85,
        top: '#5e4630',
        legs: '#3d2c1c',
      }),
      [-0.55, FLOOR, 0.15],
    ),
    ...parcel3([desk[0] - 0.3, desk[1] + 0.18, desk[2]], false),
    box3(
      [desk[0] + 0.42, desk[1] + 0.05, desk[2] + 0.12],
      [0.5, 0.07, 0.36],
      paper,
      {
        turn: [-8, 0, 0],
        rough: 0.9,
      },
    ),
    disc3([desk[0] + 0.42, desk[1] + 0.12, desk[2] + 0.12], 0.16, 0.05, teal, {
      rough: 0.5,
    }),
    // Routes: solid for open, broken red for closed.
    ...LOCKERS.flatMap((locker) => {
      const open =
        data.mode === 'claim' ? true : setup[locker.toLowerCase()] === 'open';
      const to: V3 = [spots[locker][0] - 0.3, spots[locker][1], -0.8];
      if (!open)
        return [
          stick(
            [desk[0] + 0.2, desk[1] + 0.1, desk[2]],
            [0.05, (desk[1] + to[1]) / 2, -0.35],
            0.025,
            red,
          ),
        ];
      return [
        stick(
          [desk[0] + 0.2, desk[1] + 0.1, desk[2]],
          to,
          locker === selected ? 0.045 : 0.03,
          locker === selected ? amber : teal,
          { glow: locker === selected ? 0.7 : 0.4 },
        ),
      ];
    }),
    // Show claim strength on the selected route. A single ring marks
    // possibility, a second confirms certainty and a cross rules it out.
    ...(selected
      ? ((): Solid[] => {
          const x = spots[selected][0] + 0.24;
          const y = spots[selected][1];
          if (setup.modal === 'cannot')
            return [-1, 1].map((dir) =>
              stick(
                [x - 0.1, y - dir * 0.1, -0.65],
                [x + 0.1, y + dir * 0.1, -0.65],
                0.043,
                red,
                { glow: 0.65 },
              ),
            );
          return (setup.modal === 'must' ? [0.25, 0.14] : [0.25]).map((d) => ({
            shape: 'torus',
            at: [x, y, -0.65],
            turn: [0, 90],
            size: [d, 0.031, d],
            color: amber,
            glow: 0.55,
          }));
        })()
      : []),
    // Ghost test parcel on the selected route once tested.
    ...(selected && outcome !== 'none' && setup.modal !== 'cannot'
      ? parcel3(
          [
            (desk[0] + spots[selected][0]) / 2 + 0.15,
            (desk[1] + spots[selected][1]) / 2 + 0.25,
            -0.3,
          ],
          true,
        )
      : []),
    // Ravi with his torch, beside the desk.
    ...(() => {
      const x = -1.75;
      const z = 0.55;
      return [
        stick(
          [x - 0.08, FLOOR + 0.55, z],
          [x - 0.12, FLOOR, z],
          0.09,
          '#22304f',
        ),
        stick(
          [x + 0.08, FLOOR + 0.55, z],
          [x + 0.12, FLOOR, z],
          0.09,
          '#22304f',
        ),
        {
          shape: 'capsule' as const,
          at: [x, FLOOR + 0.82, z] as const,
          size: [0.34, 0.58, 0.22] as const,
          color: teal,
          rough: 0.75,
        },
        stick(
          [x + 0.16, FLOOR + 1.0, z],
          [x + 0.42, FLOOR + 1.12, z],
          0.07,
          '#8d5524',
        ),
        ball3([x, FLOOR + 1.32, z], 0.28, '#8d5524', { rough: 0.6 }),
        disc3([x, FLOOR + 1.46, z], 0.34, 0.09, amber, { rough: 0.7 }),
        box3([x + 0.48, FLOOR + 1.14, z], [0.16, 0.09, 0.09], ink, {
          metal: true,
        }),
        ball3([x + 0.58, FLOOR + 1.14, z], 0.09, '#ffe9a8', { glow: 1.2 }),
      ];
    })(),
    ...chair([-0.1, FLOOR, 0.95], '#3d2c1c', -30),
    // Shelves of archived parcels.
    ...place(
      shelves([0, FLOOR, 0], 1.15, 1.8, 4, '#35434f'),
      [-3.0, 0, -0.7],
      90,
    ),
    ...place(
      shelves([0, FLOOR, 0], 1.15, 1.8, 4, '#35434f'),
      [3.0, 0, -0.7],
      -90,
    ),
    // Quay water strip and a small boat silhouette at the front.
    box3([1.4, FLOOR + 0.04, 1.55], [3.4, 0.06, 0.7], '#1d5a66', {
      clear: 0.25,
      rough: 0.3,
      glow: 0.15,
    }),
    box3([2.2, FLOOR + 0.16, 1.55], [0.85, 0.16, 0.3], '#5e4630', {
      rough: 0.85,
    }),
    stick(
      [2.2, FLOOR + 0.2, 1.55],
      [2.2, FLOOR + 0.85, 1.55],
      0.035,
      '#3d2c1c',
    ),
    box3([2.38, FLOOR + 0.58, 1.55], [0.34, 0.44, 0.02], paper, { rough: 0.9 }),
  ];
  for (const side of [-1, 1])
    for (let shelf = 0; shelf < 4; shelf += 1)
      for (let i = 0; i < 3; i += 1)
        solids.push(
          box3(
            [side * 2.93, FLOOR + 0.3 + shelf * 0.45, -1.05 + i * 0.36],
            [0.3, 0.3, 0.3],
            ['#c99a5b', '#a87f4a', '#8a6a42'][(shelf + i) % 3],
            { rough: 0.9 },
          ),
        );
  solids.push(...lamp([-0.15, FLOOR + 0.85, 0.42], 0.52, '#2f6f62'));
  return {
    solids,
    focus: [0.1, 0.3, -0.35],
    distance: 4.9,
    sky: '#10161f',
    horizon: '#26313d',
    lighting: 'night',
    shadowSpan: 3.5,
    sun: [2.5, 4, 3],
    lamps: [
      {
        at: [-0.15, FLOOR + 1.45, 0.5],
        color: '#ffd9a0',
        power: 1.6,
        reach: 3.2,
      },
      { at: [1.6, 1.9, 0.4], color: '#ffe8bc', power: 1.5, reach: 4 },
      {
        at: [-1.2, FLOOR + 1.2, 0.7],
        color: '#ffe9a8',
        power: 0.9,
        reach: 2.6,
      },
    ],
  };
}
