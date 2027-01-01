import type { ReactNode } from 'react';
import {
  beadCount,
  lanternData,
  pictureSize,
  recoveredPosition,
  sockets,
  DRUMS,
  DRUM_BUILD,
  DRUM_NAMES,
  DRUM_RULE,
  type Drum,
  type LanternData,
} from '@studytomy/game-engine/lantern-arcade';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { planks, spool, stick, table, type V3 } from './grade7-props';

/*
 * An evening lantern arcade: deep indigo arches, brass trim and warm glass
 * beads. The left window holds the reference or surviving panel, the right
 * window the pupil's mechanism, and the workbench below carries the drum
 * rack, the ratchet and the supply reel. Beads only fill their sockets when
 * the arch is lit, so editing never confirms a match early.
 */

const cream = '#fff6e0';
const brass = '#d9a441';
const brassDark = '#8a5a1e';
const panelBg = '#211d4d';
const socketInk = '#9a94d6';
const miss = '#ff8a5b';
const good = '#7be0a3';
const beadCore = '#fff3c4';

const DRUM_COLOUR: Readonly<Record<Drum, string>> = {
  columns: '#4ecdc4',
  elbow: '#ff9e6b',
  square: '#ffd166',
  steps: '#c792ea',
};

/** The brass plaque over the arcade, one commission per arch. */
const PLAQUE: Readonly<Record<string, string>> = {
  l1: 'First arch · three high',
  l2: 'The maker’s stamp',
  l3: 'Both arms, one corner',
  l4: 'The garden staircase',
  l5: 'A crate without a label',
  l6: 'The growing fan',
  l7: 'Only the new rim',
  l8: 'One tray, two panels',
  r1: 'Repair · tall reeds',
  r2: 'Repair · the side door',
  r3: 'Repair · the roundabout',
  bonus: 'Design an extra arch',
};

const shortOf = (id: string) => id.slice('lantern-arcade-'.length);

/* ---------- small drawing pieces ---------- */

function Star({
  x,
  y,
  r,
  fill = cream,
  opacity = 1,
}: {
  x: number;
  y: number;
  r: number;
  fill?: string;
  opacity?: number;
}) {
  return (
    <path
      d={`M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

/** A hanging paper lantern with a warm core. */
function Lantern({
  x,
  y,
  colour,
  lit,
}: {
  x: number;
  y: number;
  colour: string;
  lit: boolean;
}) {
  return (
    <g>
      <line
        x1={x}
        y1={y - 34}
        x2={x}
        y2={y - 12}
        stroke="#0e0c2a"
        strokeWidth="2"
      />
      {lit && <circle cx={x} cy={y} r="21" fill={colour} opacity="0.22" />}
      <ellipse
        cx={x}
        cy={y}
        rx="11"
        ry="13"
        fill={colour}
        opacity={lit ? 0.95 : 0.55}
      />
      <path
        d={`M${x - 11} ${y} Q${x} ${y + 5} ${x + 11} ${y} M${x - 9} ${y - 7} Q${x} ${y - 3} ${x + 9} ${y - 7} M${x - 9} ${y + 7} Q${x} ${y + 11} ${x + 9} ${y + 7}`}
        fill="none"
        stroke="#00000033"
        strokeWidth="1.4"
      />
      <rect
        x={x - 5}
        y={y - 15}
        width="10"
        height="4"
        rx="1.5"
        fill={brassDark}
      />
      <rect
        x={x - 5}
        y={y + 11}
        width="10"
        height="4"
        rx="1.5"
        fill={brassDark}
      />
      <path
        d={`M${x} ${y + 15} v7 M${x - 3} ${y + 15} l-2 6 M${x + 3} ${y + 15} l2 6`}
        stroke={brass}
        strokeWidth="1.6"
      />
      <circle cx={x} cy={y} r="4" fill={beadCore} opacity={lit ? 1 : 0.4} />
    </g>
  );
}

/** The raised symbol on a drum face: its picture at position three. */
function DrumSymbol({
  drum,
  x,
  y,
  cell,
}: {
  drum: Drum;
  x: number;
  y: number;
  cell: number;
}) {
  const size = pictureSize(drum, 3);
  const ox = x - ((size.width - 1) * cell) / 2;
  const oy = y - ((size.height - 1) * cell) / 2;
  return (
    <g>
      {sockets(drum, 3).map((s, i) => (
        <circle
          key={i}
          cx={ox + s.col * cell}
          cy={oy + s.row * cell}
          r={cell * 0.34}
          fill={DRUM_COLOUR[drum]}
          stroke="#00000040"
          strokeWidth="0.8"
        />
      ))}
    </g>
  );
}

type CellState = 'outline' | 'filled' | 'empty' | 'lit' | 'hatched';

interface Cell {
  readonly col: number;
  readonly row: number;
  readonly state: CellState;
}

/** A bead picture centred in a box: sockets, and beads once tested. */
function Picture({
  cells,
  width,
  height,
  cx,
  cy,
  maxW,
  maxH,
  colour,
  glow,
}: {
  cells: readonly Cell[];
  width: number;
  height: number;
  cx: number;
  cy: number;
  maxW: number;
  maxH: number;
  colour: string;
  glow: boolean;
}) {
  const cell = Math.min(maxW / width, maxH / height, 21);
  const ox = cx - ((width - 1) * cell) / 2;
  const oy = cy - ((height - 1) * cell) / 2;
  const r = Math.max(2.6, cell * 0.36);
  return (
    <g>
      {cells.map((c, i) => {
        const x = ox + c.col * cell;
        const y = oy + c.row * cell;
        if (c.state === 'filled' || c.state === 'lit')
          return (
            <g key={i}>
              {glow && (
                <circle
                  cx={x}
                  cy={y}
                  r={r * 1.9}
                  fill={colour}
                  opacity="0.28"
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={r}
                fill={colour}
                stroke="#00000045"
                strokeWidth="0.8"
              />
              <circle
                cx={x - r * 0.32}
                cy={y - r * 0.32}
                r={r * 0.34}
                fill={beadCore}
              />
            </g>
          );
        if (c.state === 'hatched')
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={colour} opacity="0.35" />
              <path
                d={`M${x - r} ${y + r * 0.4} L${x + r * 0.4} ${y - r} M${x - r * 0.4} ${y + r} L${x + r} ${y - r * 0.4}`}
                stroke={colour}
                strokeWidth="1.6"
              />
              <circle
                cx={x}
                cy={y}
                r={r}
                fill="none"
                stroke={colour}
                strokeWidth="1.4"
              />
            </g>
          );
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={r}
              fill="#ffffff10"
              stroke={c.state === 'empty' ? miss : socketInk}
              strokeWidth={c.state === 'empty' ? 2 : 1.4}
              strokeDasharray={c.state === 'empty' ? '3 2' : undefined}
            />
            <circle
              cx={x}
              cy={y}
              r={Math.max(1, r * 0.22)}
              fill={socketInk}
              opacity="0.7"
            />
          </g>
        );
      })}
    </g>
  );
}

/** Cells for a drum picture, filled in reading order once tested. */
function pictureCells(
  drum: Drum,
  n: number,
  filled: number,
  tested: boolean,
): Cell[] {
  return sockets(drum, n).map((s, i) => ({
    ...s,
    state: !tested ? 'outline' : i < filled ? 'filled' : 'empty',
  }));
}

/** An arched window with brass trim and a caption tab. */
function Window({
  x,
  caption,
  tone,
  children,
}: {
  x: number;
  caption: string;
  tone: 'plain' | 'miss' | 'good';
  children: ReactNode;
}) {
  const w = 212;
  const top = 40;
  const bottom = 192;
  const arch = `M${x} ${bottom} V${top + 52} Q${x} ${top} ${x + w / 2} ${top} Q${x + w} ${top} ${x + w} ${top + 52} V${bottom} Z`;
  return (
    <g>
      <path d={arch} fill={panelBg} opacity="0.92" />
      <path
        d={arch}
        fill="none"
        stroke={tone === 'miss' ? miss : tone === 'good' ? good : brass}
        strokeWidth={tone === 'plain' ? 2.4 : 3.2}
        strokeDasharray={tone === 'miss' ? '7 5' : undefined}
      />
      <path
        d={`M${x + 7} ${bottom} V${top + 54} Q${x + 7} ${top + 7} ${x + w / 2} ${top + 7} Q${x + w - 7} ${top + 7} ${x + w - 7} ${top + 54} V${bottom}`}
        fill="none"
        stroke="#ffffff22"
        strokeWidth="1.4"
      />
      {children}
      <Tab
        x={x + w / 2}
        y={top + 13}
        text={caption}
        fill="#14113a"
        color={cream}
        size={12}
        padding={7}
      />
    </g>
  );
}

/** A wooden crate spilling glass beads, for a surviving stock. */
function Crate({ cx, cy, colour }: { cx: number; cy: number; colour: string }) {
  const pile = [
    [-34, -16],
    [-18, -22],
    [0, -25],
    [18, -22],
    [34, -16],
    [-26, -8],
    [-8, -12],
    [10, -12],
    [27, -8],
    [-16, -2],
    [2, -4],
    [18, -2],
  ] as const;
  return (
    <g>
      {pile.map(([dx, dy], i) => (
        <g key={i}>
          <circle cx={cx + dx} cy={cy + dy} r="8" fill={colour} opacity="0.3" />
          <circle
            cx={cx + dx}
            cy={cy + dy}
            r="5.4"
            fill={colour}
            stroke="#00000045"
          />
          <circle
            cx={cx + dx - 1.8}
            cy={cy + dy - 1.8}
            r="1.8"
            fill={beadCore}
          />
        </g>
      ))}
      <path
        d={`M${cx - 52} ${cy - 6} L${cx - 44} ${cy + 42} H${cx + 44} L${cx + 52} ${cy - 6} Z`}
        fill="#7b4f2e"
        stroke="#4e3018"
        strokeWidth="2"
      />
      <path
        d={`M${cx - 49} ${cy + 10} H${cx + 49} M${cx - 46} ${cy + 26} H${cx + 46} M${cx - 20} ${cy - 4} L${cx - 17} ${cy + 42} M${cx + 20} ${cy - 4} L${cx + 17} ${cy + 42}`}
        stroke="#5d3a20"
        strokeWidth="2.4"
        fill="none"
      />
      <rect
        x={cx - 56}
        y={cy - 12}
        width="112"
        height="9"
        rx="3"
        fill="#96683c"
        stroke="#4e3018"
        strokeWidth="1.6"
      />
    </g>
  );
}

/* ---------- the reference (left) window ---------- */

function Reference({ data, short }: { data: LanternData; short: string }) {
  const cx = 124;
  if (data.mode === 'fit') {
    // The fixed growth diagram: the first three pictures of the wanted drum.
    return (
      <g>
        {[1, 2, 3].map((n, i) => {
          const x = 58 + i * 66;
          const size = pictureSize(data.drum, n);
          return (
            <g key={n}>
              <rect
                x={x - 29}
                y="76"
                width="58"
                height="62"
                rx="7"
                fill="#ffffff0d"
                stroke="#ffffff2a"
              />
              <Picture
                cells={pictureCells(
                  data.drum,
                  n,
                  beadCount(data.drum, n),
                  true,
                )}
                width={size.width}
                height={size.height}
                cx={x}
                cy={104}
                maxW={46}
                maxH={48}
                colour={DRUM_COLOUR[data.drum]}
                glow={false}
              />
              <Tab
                x={x}
                y={150}
                text={`${beadCount(data.drum, n)}`}
                fill="#14113a"
                color={cream}
                size={12}
              />
              {i < 2 && (
                <path
                  d={`M${x + 31} 104 h8 m-4 -4 l5 4 l-5 4`}
                  stroke={brass}
                  strokeWidth="2.2"
                  fill="none"
                />
              )}
            </g>
          );
        })}
        <text
          x={cx}
          y="170"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill={cream}
        >
          {DRUM_BUILD[data.drum]}
        </text>
        <Tab
          x={cx}
          y={184}
          text={`picture ${data.position} wanted`}
          fill={brass}
          color="#2a1a05"
          size={12}
          padding={7}
        />
      </g>
    );
  }
  if (data.mode === 'wind') {
    const size = pictureSize(data.drum, data.position);
    return (
      <g>
        <circle
          cx="66"
          cy="92"
          r="27"
          fill="#2b2766"
          stroke={brass}
          strokeWidth="3"
        />
        <DrumSymbol drum={data.drum} x={66} y={92} cell={11} />
        <text
          x="66"
          y="134"
          textAnchor="middle"
          fontSize="13"
          fontWeight="800"
          fill={cream}
        >
          {DRUM_NAMES[data.drum]}
        </text>
        <text x="66" y="150" textAnchor="middle" fontSize="12.5" fill="#cfc9f2">
          {DRUM_RULE[data.drum]}
        </text>
        <Picture
          cells={
            data.existing === undefined
              ? pictureCells(data.drum, data.position, 0, false)
              : sockets(data.drum, data.position).map((s) => ({
                  ...s,
                  state:
                    s.col < data.existing! && s.row < data.existing!
                      ? ('lit' as const)
                      : ('outline' as const),
                }))
          }
          width={size.width}
          height={size.height}
          cx={162}
          cy={110}
          maxW={104}
          maxH={84}
          colour={DRUM_COLOUR[data.drum]}
          glow={data.existing !== undefined}
        />
        {short === 'l1' &&
          [1, 2, 3, 4].map((n) => (
            <text
              key={n}
              x={162 + (n - 2.5) * 24}
              y="156"
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill={brass}
            >
              {n}
            </text>
          ))}
        <text
          x={cx}
          y="170"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill={cream}
        >
          {data.existing === undefined
            ? DRUM_BUILD[data.drum]
            : 'the old square still works'}
        </text>
        <Tab
          x={cx}
          y={184}
          text={`picture ${data.position} ordered`}
          fill={brass}
          color="#2a1a05"
          size={12}
          padding={7}
        />
      </g>
    );
  }
  if (data.mode === 'restore') {
    if (data.combined)
      return (
        <g>
          <Crate cx={cx} cy={104} colour={DRUM_COLOUR.square} />
          <DrumSymbol drum="square" x={74} y={161} cell={7} />
          <DrumSymbol drum="steps" x={174} y={161} cell={7} />
          <text
            x={cx}
            y="170"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill={cream}
          >
            one crank
          </text>
          <Tab
            x={cx}
            y={184}
            text={`${data.stock} beads in the tray`}
            fill={brass}
            color="#2a1a05"
            size={12}
            padding={7}
          />
        </g>
      );
    if (short === 'r3') {
      const n = recoveredPosition(data);
      const size = pictureSize(data.source, n);
      return (
        <g>
          <Picture
            cells={pictureCells(data.source, n, data.stock, true)}
            width={size.width}
            height={size.height}
            cx={cx}
            cy={106}
            maxW={176}
            maxH={76}
            colour={DRUM_COLOUR[data.source]}
            glow
          />
          <text
            x={cx}
            y="160"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill={cream}
          >
            the three-high rail
          </text>
          <Tab
            x={cx}
            y={180}
            text={`${data.stock} beads · position ?`}
            fill={brass}
            color="#2a1a05"
            size={12}
            padding={7}
          />
        </g>
      );
    }
    return (
      <g>
        <Crate cx={cx} cy={100} colour={DRUM_COLOUR[data.source]} />
        <g transform={`rotate(-7 ${cx + 38} 140)`}>
          <rect
            x={cx + 14}
            y="130"
            width="52"
            height="20"
            rx="4"
            fill="#efe3c2"
            stroke={brassDark}
          />
          <circle
            cx={cx + 21}
            cy="140"
            r="3"
            fill="none"
            stroke={brassDark}
            strokeWidth="1.6"
          />
          <text
            x={cx + 44}
            y="145"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill="#5d3a20"
          >
            n = ?
          </text>
        </g>
        <DrumSymbol drum={data.source} x={64} y={140} cell={10} />
        <text
          x={cx}
          y="170"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill={cream}
        >
          a sealed {DRUM_NAMES[data.source]} panel
        </text>
        <Tab
          x={cx}
          y={184}
          text={`${data.stock} beads inside`}
          fill={brass}
          color="#2a1a05"
          size={12}
          padding={7}
        />
      </g>
    );
  }
  return (
    <g>
      <Crate cx={cx} cy={102} colour={DRUM_COLOUR.square} />
      <rect
        x="52"
        y="156"
        width="34"
        height="34"
        rx="4"
        fill="none"
        stroke={socketInk}
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <rect
        x="150"
        y="138"
        width="42"
        height="42"
        rx="4"
        fill="none"
        stroke={socketInk}
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <text
        x={cx}
        y="166"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="700"
        fill={cream}
      >
        smaller
      </text>
      <Tab
        x={cx}
        y={184}
        text={`${data.stock} beads to spend`}
        fill={brass}
        color="#2a1a05"
        size={12}
        padding={7}
      />
    </g>
  );
}

/* ---------- support: another way to picture it ---------- */

function SupportArt({
  short,
  setup,
}: {
  short: string;
  setup: SceneProps['setup'];
}) {
  const cx = 124;
  const frame = (
    <rect
      x="26"
      y="60"
      width="196"
      height="124"
      rx="10"
      fill="#ffffff08"
      stroke={brass}
      strokeWidth="2"
      strokeDasharray="6 4"
    />
  );
  const caption = (text: string) => (
    <text
      x={cx}
      y="178"
      textAnchor="middle"
      fontSize="12.5"
      fontWeight="700"
      fill={cream}
    >
      {text}
    </text>
  );
  if (short === 'l1')
    return (
      <g>
        {frame}
        {[0, 1, 2, 3].map((t) => (
          <g key={t}>
            <rect
              x={38 + t * 46}
              y="92"
              width="38"
              height="58"
              rx="6"
              fill="#3a2c1c"
              stroke={brassDark}
              strokeWidth="2"
            />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <circle
                  cx={57 + t * 46}
                  cy={106 + i * 17}
                  r="6"
                  fill={DRUM_COLOUR.columns}
                />
                <circle
                  cx={55 + t * 46}
                  cy={104 + i * 17}
                  r="2"
                  fill={beadCore}
                />
              </g>
            ))}
          </g>
        ))}
        {caption('four trays, three beads in each')}
      </g>
    );
  if (short === 'l2')
    return (
      <g>
        {frame}
        <Picture
          cells={sockets('square', 5).map((s) => ({
            ...s,
            state: s.row < 2 ? ('hatched' as const) : ('filled' as const),
          }))}
          width={5}
          height={5}
          cx={cx}
          cy={116}
          maxW={110}
          maxH={92}
          colour={DRUM_COLOUR.square}
          glow={false}
        />
        {caption('two extra rows make it square')}
      </g>
    );
  if (short === 'l3' || short === 'r2') {
    const n = short === 'l3' ? 8 : 12;
    return (
      <g>
        {frame}
        <Picture
          cells={sockets('elbow', n).map((s) => ({
            ...s,
            state: 'filled' as const,
          }))}
          width={n}
          height={n}
          cx={cx - 14}
          cy={118}
          maxW={130}
          maxH={96}
          colour={DRUM_COLOUR.elbow}
          glow={false}
        />
        {/* The duplicate corner, lifted away. */}
        <g opacity="0.85">
          <circle
            cx={cx + 62}
            cy="84"
            r="9"
            fill="none"
            stroke={miss}
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <path
            d={`M${cx + 52} 92 Q${cx + 30} 116 ${cx - 52} 156`}
            fill="none"
            stroke={miss}
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <text
            x={cx + 62}
            y="76"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill={miss}
          >
            counted twice
          </text>
        </g>
        {caption('one corner serves both arms')}
      </g>
    );
  }
  if (short === 'l4')
    return (
      <g>
        {frame}
        {Array.from({ length: 6 }, (_, row) =>
          Array.from({ length: 7 }, (_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={cx - 66 + col * 22}
              cy={82 + row * 15}
              r="5.6"
              fill={col <= row ? DRUM_COLOUR.steps : '#4ecdc4'}
              opacity={col <= row ? 1 : 0.75}
            />
          )),
        )}
        {caption('two staircases fill 6 by 7')}
      </g>
    );
  if (short === 'l5')
    return (
      <g>
        {frame}
        {Array.from({ length: 9 }, (_, row) =>
          Array.from({ length: 10 }, (_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={cx - 72 + col * 16}
              cy={76 + row * 10}
              r="3.8"
              fill={col <= row ? DRUM_COLOUR.steps : '#4ecdc4'}
              opacity={col <= row ? 1 : 0.7}
            />
          )),
        )}
        {caption('two copies make ninety spaces')}
      </g>
    );
  if (short === 'l6')
    return (
      <g>
        {frame}
        <Picture
          cells={sockets('steps', 6).map((s) => ({
            ...s,
            state: s.row === 5 ? ('hatched' as const) : ('filled' as const),
          }))}
          width={6}
          height={6}
          cx={cx}
          cy={114}
          maxW={120}
          maxH={94}
          colour={DRUM_COLOUR.steps}
          glow={false}
        />
        {caption('earlier rows never change')}
      </g>
    );
  if (short === 'l7')
    return (
      <g>
        {frame}
        <Picture
          cells={sockets('square', 7)
            .filter((s) => s.col === 6 || s.row === 6)
            .map((s) => ({ ...s, state: 'filled' as const }))}
          width={7}
          height={7}
          cx={cx}
          cy={114}
          maxW={120}
          maxH={94}
          colour={DRUM_COLOUR.square}
          glow
        />
        {caption('the new L-shaped edge alone')}
      </g>
    );
  if (short === 'l8' || short === 'bonus') {
    const position = Number(setup.position ?? 7);
    const parts =
      short === 'l8'
        ? [
            {
              label: 'Square',
              value: beadCount('square', position),
              colour: DRUM_COLOUR.square,
            },
            {
              label: 'Steps',
              value: beadCount('steps', position),
              colour: DRUM_COLOUR.steps,
            },
          ]
        : [
            {
              label: 'Left',
              value: Number(setup.left) ** 2,
              colour: DRUM_COLOUR.square,
            },
            {
              label: 'Right',
              value: Number(setup.right) ** 2,
              colour: '#4ecdc4',
            },
          ];
    const stock = short === 'l8' ? 100 : 65;
    const scale = 168 / Math.max(stock, parts[0].value + parts[1].value);
    let x = cx - 84;
    return (
      <g>
        {frame}
        {parts.map((part) => {
          const w = part.value * scale;
          const node = (
            <g key={part.label}>
              <rect
                x={x}
                y="96"
                width={Math.max(w, 2)}
                height="26"
                rx="4"
                fill={part.colour}
              />
              <text
                x={x + w / 2}
                y="114"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="800"
                fill="#241a05"
              >
                {part.value}
              </text>
              <text
                x={x + w / 2}
                y="140"
                textAnchor="middle"
                fontSize="12"
                fill={cream}
              >
                {part.label}
              </text>
            </g>
          );
          x += w;
          return node;
        })}
        <line
          x1={cx - 84}
          y1="86"
          x2={cx - 84 + stock * scale}
          y2="86"
          stroke={cream}
          strokeWidth="2.4"
        />
        <path
          d={`M${cx - 84 + stock * scale} 80 v12`}
          stroke={cream}
          strokeWidth="2.4"
        />
        <text
          x={cx - 84 + stock * scale}
          y="74"
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="800"
          fill={cream}
        >
          {stock}
        </text>
        {caption('both demands against the tray')}
      </g>
    );
  }
  if (short === 'r1')
    return (
      <g>
        {frame}
        <Picture
          cells={pictureCells('columns', 8, 24, true)}
          width={8}
          height={3}
          cx={cx}
          cy={94}
          maxW={160}
          maxH={52}
          colour={DRUM_COLOUR.columns}
          glow={false}
        />
        <rect
          x={cx - 34}
          y="126"
          width="68"
          height="40"
          fill="none"
          stroke={DRUM_COLOUR.square}
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
        {caption('reeds stay three high')}
      </g>
    );
  // r3: the eleven column tags turn onto both square axes.
  return (
    <g>
      {frame}
      <rect
        x={cx - 44}
        y="72"
        width="88"
        height="88"
        rx="5"
        fill="#ffffff08"
        stroke={DRUM_COLOUR.square}
        strokeWidth="2.4"
      />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i} stroke={brass} strokeWidth="2.4">
          <path d={`M${cx - 44 + i * 8.8} 64 v8`} />
          <path d={`M${cx - 52} ${72 + i * 8.8} h8`} />
        </g>
      ))}
      {caption('eleven marks each side')}
    </g>
  );
}

/* ---------- the mechanism (right) window ---------- */

function Mechanism({ data, props }: { data: LanternData; props: SceneProps }) {
  const { setup, outcome } = props;
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const cx = 358;
  const beads = Number(setup.beads ?? 0);

  if (data.mode === 'fit') {
    const drum = setup.drum as Drum;
    const size = pictureSize(drum, data.position);
    return (
      <g>
        <Picture
          cells={pictureCells(drum, data.position, beads, tested)}
          width={size.width}
          height={size.height}
          cx={cx}
          cy={118}
          maxW={178}
          maxH={96}
          colour={DRUM_COLOUR[drum]}
          glow={solved}
        />
        <Tab
          x={cx}
          y={182}
          text={`${DRUM_NAMES[drum]} · ${DRUM_RULE[drum]}`}
          fill="#14113a"
          color={cream}
          size={12}
          padding={7}
        />
      </g>
    );
  }
  if (data.mode === 'wind') {
    const position = Number(setup.position);
    const size = pictureSize(data.drum, position);
    const cells: Cell[] =
      data.existing === undefined
        ? pictureCells(data.drum, position, beads, tested)
        : sockets(data.drum, Math.max(position, data.existing)).map((s) => {
            const old = s.col < data.existing! && s.row < data.existing!;
            if (old) return { ...s, state: 'lit' as const };
            const rimIndex = sockets(data.drum, position)
              .filter(
                (t) => !(t.col < data.existing! && t.row < data.existing!),
              )
              .findIndex((t) => t.col === s.col && t.row === s.row);
            if (rimIndex < 0) return { ...s, state: 'outline' as const };
            return {
              ...s,
              state: !tested
                ? 'outline'
                : rimIndex < beads
                  ? 'filled'
                  : 'empty',
            } as Cell;
          });
    const shown = Math.max(position, data.existing ?? 0);
    return (
      <g>
        <Picture
          cells={cells}
          width={data.existing === undefined ? size.width : shown}
          height={data.existing === undefined ? size.height : shown}
          cx={cx}
          cy={118}
          maxW={172}
          maxH={96}
          colour={DRUM_COLOUR[data.drum]}
          glow={solved || data.existing !== undefined}
        />
        <Tab
          x={cx}
          y={182}
          text={`${DRUM_NAMES[data.drum]} · position ${position}`}
          fill="#14113a"
          color={cream}
          size={12}
          padding={7}
        />
      </g>
    );
  }
  if (data.mode === 'restore') {
    const position = Number(setup.position);
    if (data.combined) {
      const squareSize = pictureSize('square', position);
      const stepsSize = pictureSize('steps', position);
      const balance = Math.max(0, data.stock - beads);
      return (
        <g>
          <Picture
            cells={pictureCells('square', position, beads, tested)}
            width={squareSize.width}
            height={squareSize.height}
            cx={308}
            cy={108}
            maxW={92}
            maxH={92}
            colour={DRUM_COLOUR.square}
            glow={solved}
          />
          <Picture
            cells={pictureCells('steps', position, balance, tested)}
            width={stepsSize.width}
            height={stepsSize.height}
            cx={410}
            cy={108}
            maxW={92}
            maxH={92}
            colour={DRUM_COLOUR.steps}
            glow={solved}
          />
          <text
            x="322"
            y="167"
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="700"
            fill={cream}
          >
            Square {beads}
          </text>
          <text
            x="410"
            y="167"
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="700"
            fill={cream}
          >
            Steps {beads > data.stock ? 0 : data.stock - beads}
          </text>
          <Tab
            x={cx + 12}
            y={182}
            text={`common position ${position}`}
            fill="#14113a"
            color={cream}
            size={12}
            padding={7}
          />
        </g>
      );
    }
    const size = pictureSize(data.dest, position);
    return (
      <g>
        <Picture
          cells={pictureCells(data.dest, position, beads, tested)}
          width={size.width}
          height={size.height}
          cx={cx}
          cy={118}
          maxW={176}
          maxH={96}
          colour={DRUM_COLOUR[data.dest]}
          glow={solved}
        />
        <Tab
          x={cx}
          y={182}
          text={`${DRUM_NAMES[data.dest]} · position ${position}`}
          fill="#14113a"
          color={cream}
          size={12}
          padding={7}
        />
      </g>
    );
  }
  const left = Number(setup.left);
  const right = Number(setup.right);
  const leftCells = pictureCells(
    'square',
    left,
    tested ? Math.min(data.stock, left * left) : 0,
    tested,
  );
  const rightFilled = Math.max(
    0,
    Math.min(right * right, data.stock - left * left),
  );
  return (
    <g>
      <Picture
        cells={leftCells}
        width={left}
        height={left}
        cx={308}
        cy={112}
        maxW={92}
        maxH={92}
        colour={DRUM_COLOUR.square}
        glow={solved}
      />
      <Picture
        cells={pictureCells('square', right, rightFilled, tested)}
        width={right}
        height={right}
        cx={410}
        cy={112}
        maxW={92}
        maxH={92}
        colour="#4ecdc4"
        glow={solved}
      />
      <text
        x="308"
        y="166"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="700"
        fill={cream}
      >
        {left}² = {left * left}
      </text>
      <text
        x="410"
        y="166"
        textAnchor="middle"
        fontSize="12.5"
        fontWeight="700"
        fill={cream}
      >
        {right}² = {right * right}
      </text>
      <Tab
        x={cx}
        y={182}
        text={`together ${left * left + right * right} of ${data.stock}`}
        fill="#14113a"
        color={cream}
        size={12}
        padding={7}
      />
    </g>
  );
}

/* ---------- the workbench ---------- */

/** The supply reel with its bead count, and any surplus left in the tray. */
function Reel({
  beads,
  surplus,
  empty,
  tested,
  stripes,
  unit = 'beads',
}: {
  stripes: string;
  beads: number;
  /** What the count is of, where two panels share the tray. */
  unit?: string;
  surplus: number;
  empty: number;
  tested: boolean;
}) {
  const wound = Math.min(1, beads / 144);
  return (
    <g>
      <rect
        x="356"
        y="206"
        width="112"
        height="46"
        rx="8"
        fill="#3a2c1c"
        stroke={brassDark}
        strokeWidth="2"
      />
      {/* Spool with wound beads. */}
      <ellipse
        cx="382"
        cy="229"
        rx="7"
        ry="17"
        fill="#96683c"
        stroke="#4e3018"
        strokeWidth="1.6"
      />
      <rect
        x="382"
        y={229 - 13 * wound - 2}
        width="34"
        height={26 * wound + 4}
        fill="#ffd166"
        opacity="0.9"
      />
      {Array.from({ length: 5 }, (_, i) => (
        <line
          key={i}
          x1={388 + i * 6}
          y1="214"
          x2={388 + i * 6}
          y2="244"
          stroke="#b8860b"
          strokeWidth="1.6"
          opacity={wound > i / 5 ? 0.9 : 0.25}
        />
      ))}
      <ellipse
        cx="416"
        cy="229"
        rx="7"
        ry="17"
        fill="#96683c"
        stroke="#4e3018"
        strokeWidth="1.6"
      />
      <circle cx="416" cy="229" r="3.4" fill={brass} />
      <text
        x="442"
        y="226"
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill={cream}
      >
        {beads}
      </text>
      <text x="442" y="241" textAnchor="middle" fontSize="12" fill="#cfc9f2">
        {unit}
      </text>
      {tested && surplus > 0 && (
        <g>
          <rect
            x="356"
            y="206"
            width="112"
            height="10"
            rx="5"
            fill={`url(#${stripes})`}
            opacity="0.85"
          />
          <Tab
            x={412}
            y={201}
            text={`${surplus} left over`}
            fill={miss}
            color="#2a1205"
            size={12}
            padding={6}
          />
        </g>
      )}
      {tested && surplus === 0 && empty > 0 && (
        <Tab
          x={412}
          y={201}
          text={`${empty} sockets empty`}
          fill={miss}
          color="#2a1205"
          size={12}
          padding={6}
        />
      )}
    </g>
  );
}

function Bench({
  data,
  props,
  surplus,
  empty,
  stripes,
}: {
  stripes: string;
  data: LanternData;
  props: SceneProps;
  surplus: number;
  empty: number;
}) {
  const { setup, outcome, onSet } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const beads = Number(setup.beads ?? 0);
  return (
    <g>
      {/* Bench top and front. */}
      <rect x="6" y="198" width="468" height="10" rx="4" fill="#96683c" />
      <rect x="6" y="206" width="468" height="50" rx="8" fill="#5d3a20" />
      <path
        d="M6 222 H474 M6 240 H474"
        stroke="#4e3018"
        strokeWidth="2"
        opacity="0.7"
      />
      {data.mode === 'fit' ? (
        <g>
          {DRUMS.map((drum, i) => {
            const x = 52 + i * 78;
            const chosen = setup.drum === drum;
            return (
              <g
                key={drum}
                className={solved ? undefined : 'ls-game-touch'}
                onClick={solved ? undefined : () => onSet('drum', drum)}
              >
                <g
                  className="ls-game-ease"
                  style={{
                    transform: chosen ? 'translateY(-4px)' : 'translateY(0px)',
                  }}
                >
                  <circle
                    cx={x}
                    cy="226"
                    r="19"
                    fill="#2b2766"
                    stroke={chosen ? brass : '#6b5a8a'}
                    strokeWidth={chosen ? 3.4 : 2}
                  />
                  <DrumSymbol drum={drum} x={x} y={226} cell={8.4} />
                </g>
                <text
                  x={x}
                  y="253"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={chosen ? '800' : '600'}
                  fill={chosen ? cream : '#cfc9f2'}
                >
                  {DRUM_NAMES[drum]}
                </text>
              </g>
            );
          })}
          <Reel
            beads={beads}
            surplus={surplus}
            empty={empty}
            tested={tested}
            stripes={stripes}
          />
        </g>
      ) : data.mode === 'twin' ? (
        <g>
          <text x="30" y="222" fontSize="13" fontWeight="700" fill={cream}>
            The box holds {data.stock} beads.
          </text>
          <text x="30" y="242" fontSize="12.5" fill="#cfc9f2">
            {solved
              ? 'Both squares are lit. Pin the twin arch!'
              : tested
                ? 'Compare the two totals with the box.'
                : 'Set both positions, then light the arch.'}
          </text>
          <Reel
            beads={Number(setup.left) ** 2 + Number(setup.right) ** 2}
            surplus={surplus}
            empty={empty}
            tested={tested}
            stripes={stripes}
          />
        </g>
      ) : (
        <g>
          {/* The ratchet: twelve notches, tap one to set the position. */}
          <text x="30" y="218" fontSize="12.5" fontWeight="700" fill={cream}>
            Position
          </text>
          <rect
            x="28"
            y="228"
            width="300"
            height="8"
            rx="4"
            fill="#2b2766"
            stroke={brassDark}
            strokeWidth="1.6"
          />
          {Array.from({ length: 12 }, (_, i) => {
            const x = 42 + i * 25.4;
            const active = Number(setup.position) === i + 1;
            return (
              <g
                key={i}
                className={solved ? undefined : 'ls-game-touch'}
                onClick={solved ? undefined : () => onSet('position', i + 1)}
              >
                <rect
                  x={x - 11}
                  y="220"
                  width="22"
                  height="26"
                  fill="transparent"
                />
                <circle
                  cx={x}
                  cy="232"
                  r={active ? 6.4 : 3.6}
                  fill={active ? brass : '#8f8fc7'}
                  stroke="#14113a"
                  strokeWidth="1.4"
                />
                {(i === 0 || i === 5 || i === 11) && (
                  <text
                    x={x}
                    y="254"
                    textAnchor="middle"
                    fontSize="12"
                    fill="#cfc9f2"
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}
          <g
            className="ls-game-ease"
            style={{
              transform: `translateX(${(Number(setup.position) - 1) * 25.4}px)`,
            }}
          >
            <path d="M42 214 l-6 -9 h12 Z" fill={brass} />
          </g>
          <Reel
            unit={
              data.mode === 'restore' && data.combined ? 'in square' : 'beads'
            }
            beads={beads}
            surplus={surplus}
            empty={empty}
            tested={tested}
            stripes={stripes}
          />
        </g>
      )}
    </g>
  );
}

/* ---------- the whole scene ---------- */

export function Scene(props: SceneProps) {
  const id = useSvgId('lantern');
  const data = lanternData(props.level);
  const short = shortOf(props.level.id);
  const { setup, outcome, supported, runs } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);

  // Surplus and empty counts for the tray, once the arch has been lit.
  let surplus = 0;
  let empty = 0;
  if (tested) {
    const beads = Number(setup.beads ?? 0);
    if (data.mode === 'fit') {
      const shown = beadCount(setup.drum as Drum, data.position);
      surplus = Math.max(0, beads - shown);
      empty = Math.max(0, shown - beads);
    } else if (data.mode === 'wind') {
      const need =
        data.existing === undefined
          ? beadCount(data.drum, Number(setup.position))
          : Math.max(
              0,
              beadCount(data.drum, Number(setup.position)) -
                beadCount(data.drum, data.existing),
            );
      surplus = Math.max(0, beads - need);
      empty = Math.max(0, need - beads);
    } else if (data.mode === 'restore') {
      const position = Number(setup.position);
      if (data.combined) {
        surplus = Math.max(0, beads - data.stock);
        empty =
          Math.max(0, beadCount('square', position) - beads) +
          Math.max(
            0,
            beadCount('steps', position) - Math.max(0, data.stock - beads),
          );
      } else {
        const need = beadCount(data.dest, position);
        surplus = Math.max(0, beads - need);
        empty = Math.max(0, need - beads);
      }
    } else {
      const total = Number(setup.left) ** 2 + Number(setup.right) ** 2;
      surplus = Math.max(0, data.stock - total);
      empty = Math.max(0, total - data.stock);
    }
  }

  const stars = [
    [26, 18],
    [74, 10],
    [128, 22],
    [196, 12],
    [286, 16],
    [348, 9],
    [404, 20],
    [452, 12],
    [240, 26],
    [160, 30],
    [320, 30],
  ] as const;
  const bulbs = Array.from({ length: 13 }, (_, i) => {
    const x = 18 + i * 37;
    const y = 6 + Math.sin((i / 12) * Math.PI) * 13;
    return {
      x,
      y,
      colour: ['#ffd166', '#4ecdc4', '#ff9e6b', '#c792ea'][i % 4],
    };
  });

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14113a" />
          <stop offset="55%" stopColor="#34255e" />
          <stop offset="100%" stopColor="#7a3f4d" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.42" r="0.75">
          <stop offset="0%" stopColor="#ffd166" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${id}-stripes`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" fill="#ff8a5b" />
          <rect width="4" height="8" fill="#c2502e" />
        </pattern>
      </defs>

      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      {stars.map(([x, y], i) => (
        <Star
          key={i}
          x={x}
          y={y}
          r={i % 3 === 0 ? 3.4 : 2.2}
          opacity={0.55 + (i % 4) * 0.12}
        />
      ))}
      {/* Receding arches behind the windows, for depth. */}
      {[0, 1, 2].map((i) => {
        const inset = i * 26;
        return (
          <path
            key={i}
            d={`M${6 + inset} 200 V${86 + i * 10} Q${6 + inset} ${30 + i * 8} 240 ${30 + i * 8} Q${474 - inset} ${30 + i * 8} ${474 - inset} ${86 + i * 10} V200`}
            fill="none"
            stroke={i === 0 ? '#4a3f7d' : '#3d3468'}
            strokeWidth={7 - i * 1.6}
            opacity={0.85 - i * 0.18}
          />
        );
      })}
      <rect
        x="0"
        y="40"
        width="480"
        height="160"
        fill={`url(#${id}-glow)`}
        opacity={solved ? 1 : 0.55}
      />

      {/* String lights across the top. */}
      <path
        d={`M4 4 Q240 ${34} 476 4`}
        fill="none"
        stroke="#0e0c2a"
        strokeWidth="2"
      />
      {bulbs.map((bulb, i) => (
        <g key={i}>
          {(solved || i % 2 === 0) && (
            <circle
              cx={bulb.x}
              cy={bulb.y + 7}
              r="10"
              fill={bulb.colour}
              opacity={solved ? 0.4 : 0.2}
            />
          )}
          <line
            x1={bulb.x}
            y1={bulb.y}
            x2={bulb.x}
            y2={bulb.y + 4}
            stroke="#0e0c2a"
            strokeWidth="1.6"
          />
          <circle
            cx={bulb.x}
            cy={bulb.y + 8}
            r="4"
            fill={bulb.colour}
            opacity={solved ? 1 : 0.85}
          />
          <circle cx={bulb.x - 1.2} cy={bulb.y + 6.6} r="1.3" fill={beadCore} />
        </g>
      ))}

      {/* Brass plaque with the commission. */}
      <g>
        <rect
          x="140"
          y="14"
          width="200"
          height="24"
          rx="12"
          fill="#2a1a05"
          stroke={brass}
          strokeWidth="2"
        />
        <circle cx="152" cy="26" r="2.6" fill={brass} />
        <circle cx="328" cy="26" r="2.6" fill={brass} />
        <text
          x="240"
          y="30.5"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill={cream}
        >
          {PLAQUE[short] ?? 'The Lantern Arcade'}
        </text>
      </g>

      <Window
        x={18}
        caption={
          supported
            ? 'Another way to look'
            : data.mode === 'fit'
              ? 'The growth diagram'
              : data.mode === 'wind'
                ? 'The order'
                : data.mode === 'restore'
                  ? 'The surviving panel'
                  : 'The bead box'
        }
        tone="plain"
      >
        {supported ? (
          <SupportArt short={short} setup={setup} />
        ) : (
          <Reference data={data} short={short} />
        )}
      </Window>
      <Window
        x={250}
        caption={
          tested &&
          data.mode === 'wind' &&
          data.existing !== undefined &&
          Number(setup.position) <= data.existing
            ? 'Your arch: too small'
            : 'Your arch'
        }
        tone={solved ? 'good' : tested ? 'miss' : 'plain'}
      >
        <Mechanism data={data} props={props} />
        {solved && (
          <g key={runs} className="ls-game-wobble">
            {/* On the frame, clear of the beads the learner counts. */}
            <Star x={253} y={62} r={9} fill="#ffd166" />
            <Star x={461} y={58} r={7} fill="#4ecdc4" />
            <Star x={464} y={168} r={8} fill="#ff9e6b" />
            <Star x={250} y={150} r={6.4} fill="#c792ea" />
          </g>
        )}
        {solved && (
          <g>
            <circle
              cx="276"
              cy="176"
              r="15"
              fill={brass}
              stroke="#2a1a05"
              strokeWidth="2"
            />
            <path
              d="M268 184 V172 Q268 164 276 164 Q284 164 284 172 V184"
              fill="none"
              stroke="#2a1a05"
              strokeWidth="2.4"
            />
            <circle cx="276" cy="176" r="3" fill="#2a1a05" />
          </g>
        )}
      </Window>

      {/* Foreground lanterns framing the arcade. */}
      <Lantern x={10} y={128} colour="#ff9e6b" lit={solved} />
      <Lantern x={470} y={118} colour="#4ecdc4" lit={solved} />

      <Bench
        data={data}
        props={props}
        surplus={surplus}
        empty={empty}
        stripes={`${id}-stripes`}
      />
    </g>
  );
}

/* ---------- 3D: the arcade at night, two bead panels on stands ---------- */

const FLOOR = -1.05;

/** One arcade arch: two posts and a segmented curve, with hanging lanterns. */
function arch3(
  z: number,
  halfWidth: number,
  height: number,
  colour: string,
): Solid[] {
  const solids: Solid[] = [];
  for (const side of [-1, 1]) {
    solids.push(
      disc3([side * halfWidth, FLOOR + height / 2, z], 0.17, height, colour, {
        sides: 8,
        rough: 0.8,
      }),
      disc3([side * halfWidth, FLOOR + 0.07, z], 0.3, 0.14, colour, {
        sides: 8,
      }),
      ball3([side * halfWidth, FLOOR + height + 0.05, z], 0.15, brass, {
        metal: true,
      }),
    );
  }
  const segments = 9;
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI;
    const b = ((i + 1) / segments) * Math.PI;
    solids.push(
      stick(
        [
          Math.cos(a) * halfWidth,
          FLOOR + height + Math.sin(a) * halfWidth * 0.52,
          z,
        ],
        [
          Math.cos(b) * halfWidth,
          FLOOR + height + Math.sin(b) * halfWidth * 0.52,
          z,
        ],
        0.11,
        colour,
        { rough: 0.8 },
      ),
    );
  }
  return solids;
}

function lantern3(at: V3, colour: string, lit: boolean): Solid[] {
  return [
    stick(
      [at[0], at[1] + 0.42, at[2]],
      [at[0], at[1] + 0.13, at[2]],
      0.012,
      '#14113a',
    ),
    {
      shape: 'capsule',
      at,
      size: [0.21, 0.3, 0.21],
      color: colour,
      glow: lit ? 0.95 : 0.45,
      rough: 0.6,
    },
    disc3([at[0], at[1] + 0.16, at[2]], 0.13, 0.035, brassDark, {
      metal: true,
    }),
    disc3([at[0], at[1] - 0.16, at[2]], 0.13, 0.035, brassDark, {
      metal: true,
    }),
  ];
}

interface PanelBeads {
  readonly drum: Drum;
  readonly n: number;
  readonly filled: number;
  readonly lit: boolean;
}

/** A bead panel on a stand; beads are spheres in their socket coordinates. */
function panel3(
  centreX: number,
  panels: readonly PanelBeads[],
  budget: number,
): Solid[] {
  const solids: Solid[] = [
    box3([centreX, 0.32, -0.55], [1.34, 1.5, 0.07], '#2b2766', { rough: 0.75 }),
    box3([centreX, 0.32, -0.5], [1.22, 1.38, 0.03], panelBg, { rough: 0.9 }),
    // Brass trim and stand.
    box3([centreX, 1.09, -0.52], [1.4, 0.06, 0.1], brass, { metal: true }),
    box3([centreX, -0.45, -0.52], [1.4, 0.06, 0.1], brass, { metal: true }),
    stick(
      [centreX - 0.5, FLOOR, -0.3],
      [centreX - 0.42, -0.42, -0.52],
      0.05,
      '#5d3a20',
    ),
    stick(
      [centreX + 0.5, FLOOR, -0.3],
      [centreX + 0.42, -0.42, -0.52],
      0.05,
      '#5d3a20',
    ),
    stick([centreX, FLOOR, -0.85], [centreX, -0.42, -0.56], 0.05, '#5d3a20'),
  ];
  const total = panels.reduce((sum, p) => sum + beadCount(p.drum, p.n), 0);
  // Keep the whole scene inside its solid budget on the largest pictures.
  const stride = total > budget ? Math.ceil(total / budget) : 1;
  panels.forEach((panel, index) => {
    const size = pictureSize(panel.drum, panel.n);
    const slotW = panels.length > 1 ? 0.56 : 1.1;
    const slotX =
      centreX + (panels.length > 1 ? (index === 0 ? -0.31 : 0.31) : 0);
    const cell = Math.min(slotW / size.width, 1.24 / size.height, 0.16);
    const d = Math.max(0.028, cell * 0.72);
    sockets(panel.drum, panel.n).forEach((s, i) => {
      if (i % stride !== 0) return;
      const filled = i < panel.filled;
      solids.push(
        ball3(
          [
            slotX + (s.col - (size.width - 1) / 2) * cell,
            0.34 + ((size.height - 1) / 2 - s.row) * cell,
            -0.46,
          ],
          d,
          filled ? DRUM_COLOUR[panel.drum] : '#4a4580',
          filled
            ? { glow: panel.lit ? 0.9 : 0.55, rough: 0.35 }
            : { rough: 0.85 },
        ),
      );
    });
  });
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = lanternData(level);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const beads = Number(setup.beads ?? 0);

  let reference: PanelBeads[];
  let mechanism: PanelBeads[];
  if (data.mode === 'fit') {
    const drum = setup.drum as Drum;
    reference = [
      { drum: data.drum, n: 3, filled: beadCount(data.drum, 3), lit: false },
    ];
    mechanism = [
      {
        drum,
        n: data.position,
        filled: tested ? Math.min(beads, beadCount(drum, data.position)) : 0,
        lit: solved,
      },
    ];
  } else if (data.mode === 'wind') {
    const position = Number(setup.position);
    reference = [
      {
        drum: data.drum,
        n: data.position,
        filled:
          data.existing === undefined ? 0 : beadCount(data.drum, data.existing),
        lit: data.existing !== undefined,
      },
    ];
    mechanism = [
      {
        drum: data.drum,
        n: position,
        filled: tested
          ? Math.min(
              beadCount(data.drum, position),
              (data.existing === undefined
                ? 0
                : beadCount(data.drum, data.existing)) + beads,
            )
          : data.existing === undefined
            ? 0
            : Math.min(
                beadCount(data.drum, position),
                beadCount(data.drum, data.existing),
              ),
        lit: solved || data.existing !== undefined,
      },
    ];
  } else if (data.mode === 'restore') {
    const position = Number(setup.position);
    if (data.combined) {
      reference = [
        { drum: 'square', n: 3, filled: 9, lit: false },
        { drum: 'steps', n: 3, filled: 6, lit: false },
      ];
      mechanism = [
        {
          drum: 'square',
          n: position,
          filled: tested ? Math.min(beads, beadCount('square', position)) : 0,
          lit: solved,
        },
        {
          drum: 'steps',
          n: position,
          filled: tested
            ? Math.min(
                Math.max(0, data.stock - beads),
                beadCount('steps', position),
              )
            : 0,
          lit: solved,
        },
      ];
    } else {
      const sourceN = recoveredPosition(data);
      reference = [
        {
          drum: data.source,
          n: Math.min(sourceN, 6),
          filled: beadCount(data.source, Math.min(sourceN, 6)),
          lit: false,
        },
      ];
      mechanism = [
        {
          drum: data.dest,
          n: position,
          filled: tested ? Math.min(beads, beadCount(data.dest, position)) : 0,
          lit: solved,
        },
      ];
    }
  } else {
    const left = Number(setup.left);
    const right = Number(setup.right);
    reference = [{ drum: 'square', n: 4, filled: 16, lit: false }];
    mechanism = [
      {
        drum: 'square',
        n: left,
        filled: tested ? Math.min(data.stock, left * left) : 0,
        lit: solved,
      },
      {
        drum: 'square',
        n: right,
        filled: tested
          ? Math.max(0, Math.min(right * right, data.stock - left * left))
          : 0,
        lit: solved,
      },
    ];
  }

  const solids: Solid[] = [
    ...planks(7.4, 5.2, ['#3a2c4a', '#33263f'], 7, FLOOR).map((plank) => ({
      ...plank,
      at: [plank.at[0], plank.at[1], plank.at[2] - 0.5] as const,
    })),
    // Warm pools of light on the walkway.
    disc3([-1.05, FLOOR + 0.012, 0.1], 1.7, 0.012, '#7a4a2e', { glow: 0.25 }),
    disc3([1.05, FLOOR + 0.012, 0.1], 1.7, 0.012, '#7a4a2e', {
      glow: solved ? 0.55 : 0.25,
    }),
    // The arcade receding behind the panels.
    ...arch3(-1.35, 2.5, 2.05, '#3d3468'),
    ...arch3(-2.5, 3.1, 2.5, '#342b5c'),
    ...lantern3([-1.7, 1.62, -1.35], '#ff9e6b', solved),
    ...lantern3([1.7, 1.62, -1.35], '#4ecdc4', solved),
    ...lantern3([0, 2.05, -1.35], '#ffd166', solved),
    ...lantern3([-2.45, 1.8, -0.2], '#c792ea', solved),
    // The two windows of the workbench, as panels on stands.
    ...panel3(-1.05, reference, 30),
    ...panel3(1.05, mechanism, 128),
    // Workbench with the supply reel and spare drums.
    ...table({
      width: 2.5,
      depth: 0.72,
      height: 0.78,
      top: '#7b4f2e',
      legs: '#4e3018',
    }).map((part) => ({
      ...part,
      at: [part.at[0], part.at[1] + FLOOR, part.at[2] + 0.78] as const,
    })),
    ...spool([0.82, FLOOR + 0.78, 0.78], '#ffd166', 0.24),
    ...DRUMS.map((drum, i) =>
      disc3(
        [-0.95 + i * 0.34, FLOOR + 0.86, 0.78],
        0.24,
        0.07,
        DRUM_COLOUR[drum],
        {
          turn: [0, 78, 0],
          rough: 0.5,
        },
      ),
    ),
    // A crate of spare beads beside the bench.
    box3([-1.85, FLOOR + 0.2, 0.72], [0.56, 0.4, 0.44], '#7b4f2e', {
      rough: 0.85,
    }),
    ...[
      [-1.98, 0.62],
      [-1.82, 0.78],
      [-1.68, 0.64],
      [-1.9, 0.88],
      [-1.74, 0.9],
    ].map(([x, z], i) =>
      ball3(
        [x, FLOOR + 0.43, z],
        0.11,
        ['#ffd166', '#4ecdc4', '#ff9e6b', '#c792ea', '#ffd166'][i],
        {
          glow: 0.5,
          rough: 0.35,
        },
      ),
    ),
  ];

  return {
    solids,
    focus: [0, 0.45, -0.35],
    distance: 5.1,
    sky: '#14113a',
    horizon: '#7a3f4d',
    lighting: 'night',
    shadowSpan: 3.4,
    sun: [1.6, 4.2, 3.2],
    lamps: [
      { at: [0, 2.0, -0.9], color: '#ffd9a0', power: 2.2, reach: 5 },
      { at: [-1.7, 1.6, -0.6], color: '#ffb37a', power: 1.3, reach: 3.4 },
      { at: [1.7, 1.6, -0.6], color: '#8fe8dd', power: 1.1, reach: 3.4 },
      ...(solved
        ? [
            {
              at: [1.05, 0.5, 0.4] as const,
              color: '#ffe8bc',
              power: 1.6,
              reach: 3,
            },
          ]
        : []),
    ],
  };
}
