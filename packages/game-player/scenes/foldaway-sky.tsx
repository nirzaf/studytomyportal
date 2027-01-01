import {
  KITS,
  foldawayData,
  railLengths,
  railReaches,
  trayResult,
  type FoldawayData,
  type Matrix,
} from '@studytomy/game-engine/foldaway-sky';
import type { Setup } from '@studytomy/game-engine/types';
import type { Model3D, Solid } from '../three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, bar, box3, disc3, useSvgId } from './grade7-kit';

const dusk = '#1b2340';
const panel = '#f3ead8';
const panelEdge = '#c9b48a';
const ink = '#26324d';
const brass = '#d9a441';
const rib = '#e76f51';
const link = '#2a9d8f';
const amber = '#ffb703';
const skyBlue = '#6ec6e8';
const miss = '#d64541';
const faint = '#aebadd';

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

function Style() {
  return (
    <style>{`
      .fs-move{transition:transform .6s cubic-bezier(.34,1.25,.5,1),opacity .4s}
      .fs-fade{transition:opacity .5s}
      .fs-tap{cursor:pointer}
      .fs-tap:hover{opacity:.86}
      @keyframes fs-twinkle{0%,100%{opacity:.2}50%{opacity:1}}
      @keyframes fs-spin{to{transform:rotate(360deg)}}
      @keyframes fs-glow{0%,100%{opacity:.45}50%{opacity:1}}
      .fs-twinkle{animation:fs-twinkle 3.4s ease-in-out infinite}
      .fs-spin{animation:fs-spin 14s linear infinite;transform-origin:center;transform-box:fill-box}
      .fs-glow{animation:fs-glow 2.4s ease-in-out infinite}
      @media (prefers-reduced-motion:reduce){
        .fs-move,.fs-fade{transition:none}
        .fs-twinkle,.fs-spin,.fs-glow{animation:none}
      }
    `}</style>
  );
}

/** Dusk over the plateau: amber horizon, mountains, first stars. */
function Plateau({ id, solved }: { id: string; solved: boolean }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141b36" />
          <stop offset="0.52" stopColor="#3b3a63" />
          <stop offset="0.78" stopColor="#b4654a" />
          <stop offset="1" stopColor="#e8975a" />
        </linearGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4460" />
          <stop offset="1" stopColor="#2b2742" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={amber} stopOpacity="0.5" />
          <stop offset="1" stopColor={amber} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      {[
        [30, 24],
        [84, 14],
        [150, 30],
        [226, 12],
        [310, 22],
        [386, 14],
        [448, 34],
        [118, 48],
        [352, 46],
        [60, 62],
        [428, 66],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i % 3 === 0 ? 1.9 : 1.2}
          fill="#eef3ff"
          className="fs-twinkle"
          style={{ animationDelay: `${i * 0.43}s` }}
          opacity={solved ? 1 : 0.55}
        />
      ))}
      <circle cx="240" cy="196" r="34" fill="#ffd9a0" opacity="0.85" />
      <path
        d="M0 168 L70 118 L128 156 L196 104 L268 158 L336 112 L410 160 L480 122 V260 H0z"
        fill="#2e2a4d"
        opacity="0.9"
      />
      <path
        d="M196 104 L214 122 L196 130 L180 120z M336 112 L352 128 L336 136 L322 126z"
        fill="#dfe8f5"
        opacity="0.8"
      />
      <path
        d="M0 206 C90 192 180 204 260 198 S420 190 480 202 V260 H0z"
        fill={`url(#${id}-ground)`}
      />
      {[36, 120, 300, 430].map((x, i) => (
        <g key={x} transform={`translate(${x} ${216 + (i % 2) * 12})`}>
          <path d="M0 0 L7 -16 L14 0z M3 -8 L7 -22 L11 -8z" fill="#1e2b33" />
        </g>
      ))}
      {solved && (
        <circle
          cx="352"
          cy="84"
          r="86"
          fill={`url(#${id}-halo)`}
          opacity="0.55"
        />
      )}
    </g>
  );
}

/** Nalin with his wrench and the loose hinge. */
function Nalin({ solved }: { solved: boolean }) {
  return (
    <g transform="translate(8 170) scale(0.92)">
      <ellipse cx="18" cy="78" rx="27" ry="5" fill="#000" opacity="0.35" />
      <path
        d="M10 54 L8 74 M26 54 L29 74"
        stroke="#26324d"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M2 76 h13 M23 76 h13"
        stroke="#141b36"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M4 28 Q18 20 32 28 L35 56 Q18 62 1 56z" fill="#2a9d8f" />
      <path d="M18 24 V58" stroke="#1d7268" strokeWidth="2.5" />
      <rect x="6" y="42" width="9" height="8" rx="2" fill={amber} />
      <g transform={`rotate(${solved ? -52 : 0} 32 32)`}>
        <path
          d="M32 32 L48 44"
          stroke="#2a9d8f"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <g transform="translate(52 47) rotate(38)">
          <rect
            x="-2.5"
            y="-12"
            width="5"
            height="17"
            rx="2.4"
            fill="#c9ced6"
          />
          <path d="M-6 -16 a7 7 0 1 1 12 0 l-4 4 h-4z" fill="#c9ced6" />
        </g>
      </g>
      <path
        d="M4 32 L-6 48"
        stroke="#2a9d8f"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="18" cy="14" r="11" fill="#6e4525" />
      <path
        d="M7 12 Q8 2 18 2 Q28 2 29 13 Q24 6 18 7 Q12 6 7 12z"
        fill="#100d0b"
      />
      <path
        d="M6 8 h24"
        stroke={amber}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <circle cx="22" cy="15" r="1.4" fill="#100d0b" />
      <path
        d="M21 21 Q24 23 27 21"
        fill="none"
        stroke="#100d0b"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Tab x={16} y={90} text="Nalin" fill="#1b2340" size={10} padding={4} />
    </g>
  );
}

/** A rib: square ends. A link: round ends. Shape, not just colour. */
function Part({
  x,
  y,
  length,
  kind,
  scale = 1,
}: {
  x: number;
  y: number;
  length: number;
  kind: 'rib' | 'link';
  scale?: number;
}) {
  const w = length * scale;
  if (kind === 'rib')
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect
          width={w}
          height="13"
          rx="1.5"
          fill={rib}
          stroke="#a83e24"
          strokeWidth="1.4"
        />
        <path d={`M4 2 V11 M${w - 4} 2 V11`} stroke="#ffd9cc" strokeWidth="2" />
      </g>
    );
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={w}
        height="13"
        rx="6.5"
        fill={link}
        stroke="#17685d"
        strokeWidth="1.4"
      />
      <circle cx="7" cy="6.5" r="2.6" fill="#c9f2ea" />
      <circle cx={w - 7} cy="6.5" r="2.6" fill="#c9f2ea" />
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
    <g className="fs-tap" onClick={onTap} role="button" aria-label={label}>
      <rect x={x - 16} y={y - 16} width="32" height="32" fill="transparent" />
      <circle
        cx={x}
        cy={y}
        r="11.5"
        fill={dusk}
        stroke={brass}
        strokeWidth="1.8"
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        fill="#ffe9a8"
      >
        {sign}
      </text>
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

interface Frame {
  tested: boolean;
  solved: boolean;
  supported: boolean;
  id: string;
  onSet: SceneProps['onSet'];
}

/** The bracketed board with row and column headers. */
function Board({
  x,
  y,
  rowLabels,
  colLabels,
  board,
  highlight,
  onCell,
  cellW = 44,
  cellH = 34,
}: {
  x: number;
  y: number;
  rowLabels: readonly string[];
  colLabels: readonly string[];
  board: Matrix;
  highlight?: readonly [number, number];
  onCell?: (row: number, column: number) => void;
  cellW?: number;
  cellH?: number;
}) {
  const labelW = 52;
  const headH = 20;
  const w = labelW + colLabels.length * cellW;
  const h = headH + rowLabels.length * cellH;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-8"
        y="-8"
        width={w + 16}
        height={h + 16}
        rx="12"
        fill={panel}
        stroke={panelEdge}
        strokeWidth="2"
      />
      <path
        d={`M2 4 v${h - 8} M2 4 h8 M2 ${h - 4} h8`}
        fill="none"
        stroke={ink}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d={`M${w + 3} 4 v${h - 8} M${w + 3} 4 h-8 M${w + 3} ${h - 4} h-8`}
        fill="none"
        stroke={ink}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {colLabels.map((label, c) => (
        <text
          key={label}
          x={labelW + c * cellW + cellW / 2}
          y={14}
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill={highlight && highlight[1] === c + 1 ? '#a83e24' : ink}
        >
          {label}
        </text>
      ))}
      {rowLabels.map((label, r) => (
        <text
          key={label}
          x={labelW - 6}
          y={headH + r * cellH + cellH / 2 + 4}
          textAnchor="end"
          fontSize="11"
          fontWeight="800"
          fill={highlight && highlight[0] === r + 1 ? '#a83e24' : ink}
        >
          {label}
        </text>
      ))}
      {board.map((row, r) =>
        row.map((value, c) => {
          const chosen =
            highlight && highlight[0] === r + 1 && highlight[1] === c + 1;
          return (
            <g
              key={`${r}-${c}`}
              className={onCell ? 'fs-tap' : undefined}
              onClick={onCell ? () => onCell(r + 1, c + 1) : undefined}
              role={onCell ? 'button' : undefined}
              aria-label={onCell ? `Row ${r + 1}, column ${c + 1}` : undefined}
            >
              <rect
                x={labelW + c * cellW + 3}
                y={headH + r * cellH + 3}
                width={cellW - 6}
                height={cellH - 6}
                rx="7"
                fill={chosen ? '#ffe3b3' : '#fffaf0'}
                stroke={chosen ? brass : panelEdge}
                strokeWidth={chosen ? 3 : 1.4}
                style={{ transition: 'all .35s' }}
              />
              <text
                x={labelW + c * cellW + cellW / 2}
                y={headH + r * cellH + cellH / 2 + 6}
                textAnchor="middle"
                fontSize="17"
                fontWeight="900"
                fill={value === 0 ? '#6b5d42' : ink}
              >
                {value}
              </text>
              {value === 0 && (
                <circle
                  cx={labelW + c * cellW + cellW / 2}
                  cy={headH + r * cellH + cellH / 2}
                  r="12"
                  fill="none"
                  stroke="#8a7a5c"
                  strokeWidth="1.6"
                  strokeDasharray="3.5 3.5"
                />
              )}
            </g>
          );
        }),
      )}
    </g>
  );
}

function DrawerScene({
  data,
  setup,
  frame,
}: {
  data: Extract<FoldawayData, { mode: 'drawer' }>;
  setup: Setup;
  frame: Frame;
}) {
  const row = Number(setup.row);
  const column = Number(setup.column);
  const clips = Number(setup.clips);
  const entry = data.board[row - 1][column - 1];
  const boardX = 86;
  const boardY = 34;
  const cellW = 46;
  const cellH = 38;
  const cellCx = boardX + 52 + (column - 1) * cellW + cellW / 2;
  const cellCy = boardY + 20 + (row - 1) * cellH + cellH / 2;
  return (
    <g>
      {/* Crosshair rails sliding to the chosen drawer. */}
      <g transform={`translate(${cellCx} 0)`}>
        <line
          x1="0"
          y1={boardY - 14}
          x2="0"
          y2={boardY + 20 + data.board.length * cellH + 12}
          stroke={brass}
          strokeWidth="2.4"
          strokeDasharray="6 4"
          opacity="0.9"
        />
      </g>
      <g transform={`translate(0 ${cellCy})`}>
        <line
          x1={boardX - 16}
          y1="0"
          x2={boardX + 52 + data.board[0].length * cellW + 14}
          y2="0"
          stroke={brass}
          strokeWidth="2.4"
          strokeDasharray="6 4"
          opacity="0.9"
        />
      </g>
      <Board
        x={boardX}
        y={boardY}
        rowLabels={data.rowLabels}
        colLabels={data.colLabels}
        board={data.board}
        highlight={[row, column]}
        cellW={cellW}
        cellH={cellH}
        onCell={
          frame.solved
            ? undefined
            : (r, c) => {
                frame.onSet('row', r);
                frame.onSet('column', c);
              }
        }
      />
      <Tab
        x={boardX + 52 + (data.board[0].length * cellW) / 2}
        y={boardY - 20}
        text={`row ${row} · column ${column}`}
        fill={dusk}
        size={11}
        padding={4}
      />
      {/* The folded sheet on the right, hinge sketch pinned to it. */}
      <g transform="translate(356 52)">
        <path d="M0 96 L34 18 L78 44 L96 96z" fill="#8fa3c8" opacity="0.5" />
        <path
          d="M34 18 L52 96 M78 44 L52 96"
          stroke="#dfe8f5"
          strokeWidth="2"
          opacity="0.7"
        />
        <circle
          cx="52"
          cy="96"
          r="6"
          fill={brass}
          stroke="#8a5a12"
          strokeWidth="1.6"
        />
        {frame.solved && (
          <g className="fs-fade">
            <path
              d="M52 96 L52 30"
              stroke={amber}
              strokeWidth="3"
              strokeDasharray="6 5"
            />
            <circle cx="52" cy="24" r="9" fill={amber} className="fs-glow" />
          </g>
        )}
        {!frame.solved && (
          <Tab
            x={48}
            y={116}
            text="folded sheet"
            fill={dusk}
            size={9.5}
            padding={3}
          />
        )}
      </g>
      {/* Prepared retaining clips, one per item. */}
      <g transform="translate(176 196)">
        <rect
          x="-58"
          y="-20"
          width="238"
          height="42"
          rx="11"
          fill={dusk}
          opacity="0.88"
          stroke={brass}
          strokeOpacity="0.6"
        />
        <text x="-48" y="5" fontSize="11" fontWeight="800" fill="#ffe9a8">
          clips
        </text>
        {Array.from({ length: 9 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${i * 19} 0)`}
            opacity={i < clips ? 1 : 0.22}
          >
            <path
              d="M-6 8 V-6 a6 6 0 0 1 12 0 V8"
              fill="none"
              stroke={i < clips ? amber : faint}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        ))}
        <text
          x="169"
          y="5"
          textAnchor="middle"
          fontSize="14"
          fontWeight="900"
          fill="#ffe9a8"
        >
          {clips}
        </text>
      </g>
      {!frame.solved && (
        <g>
          <Pad
            x={98}
            y={196}
            sign="−"
            label="Fewer clips"
            onTap={() => frame.onSet('clips', clamp(clips - 1, 0, 9))}
          />
          <Pad
            x={374}
            y={196}
            sign="+"
            label="More clips"
            onTap={() => frame.onSet('clips', clamp(clips + 1, 0, 9))}
          />
        </g>
      )}
      {frame.tested && !frame.solved && (
        <MissMark x={boardX + 82 + data.board[0].length * cellW} y={cellCy} />
      )}
      {frame.solved && (
        <g>
          {/* The drawer slides out and its contents roll into sockets. */}
          {Array.from({ length: Math.min(entry, 9) }, (_, i) => (
            <circle
              key={i}
              cx={330 + i * 15}
              cy={162}
              r="6"
              fill={link}
              stroke="#17685d"
              strokeWidth="1.6"
              className="fs-fade"
            />
          ))}
          <Tab
            x={392}
            y={142}
            text={entry === 0 ? 'empty drawer' : `${entry} accounted for`}
            fill="#17685d"
            size={10.5}
            padding={4}
          />
        </g>
      )}
      {frame.supported && (
        <g>
          <path
            d={`M${boardX + 16} ${cellCy + 12} H${cellCx - 26}`}
            stroke={amber}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d={`M${cellCx - 18} ${boardY + 17} V${cellCy - 24}`}
            stroke={skyBlue}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.75"
            strokeDasharray="2 6"
          />
          <Tab
            x={404}
            y={222}
            text="row, then column"
            fill="#8a5a12"
            size={10}
            padding={4}
          />
        </g>
      )}
    </g>
  );
}

function TrayScene({
  data,
  setup,
  frame,
}: {
  data: Extract<FoldawayData, { mode: 'tray' }>;
  setup: Setup;
  frame: Frame;
}) {
  const trays = Number(setup.trays);
  const remove = setup.operation === 'remove';
  const result = trayResult(data, setup);
  const shortage = result.some((r) => r.some((v) => v < 0));
  return (
    <g>
      <Tab x={136} y={22} text="stock A" fill={dusk} size={11} padding={4} />
      <Board
        x={58}
        y={38}
        rowLabels={['North', 'South']}
        colLabels={['Ribs', 'Links']}
        board={data.stock}
        highlight={[1, data.north.column + 1]}
        cellW={49}
        cellH={40}
      />
      {/* Keep earlier trays behind one legible copy of B. */}
      {Array.from({ length: trays }, (_, i) => (
        <g
          key={i}
          transform={`translate(${226 + i * 7} ${41 - i * 8})`}
          className="fs-move"
        >
          <rect
            width="148"
            height="96"
            rx="11"
            fill={remove ? '#f6c9c4' : '#bfe6dd'}
            opacity={i === trays - 1 ? 1 : 0.65}
            stroke={remove ? miss : link}
            strokeWidth="2.2"
            strokeDasharray="7 4"
          />
          {i === trays - 1 && (
            <>
              <text
                x="74"
                y="18"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="900"
                fill={remove ? '#8f2b28' : '#14554c'}
              >
                tray B · {trays} {trays === 1 ? 'copy' : 'copies'}
              </text>
              {data.tray.map((row, r) =>
                row.map((value, c) => (
                  <g
                    key={`${r}-${c}`}
                    transform={`translate(${17 + c * 62} ${24 + r * 35})`}
                  >
                    <rect
                      width="52"
                      height="30"
                      rx="7"
                      fill="#fffaf0"
                      opacity="0.85"
                      stroke={panelEdge}
                    />
                    <text
                      x="26"
                      y="21"
                      textAnchor="middle"
                      fontSize="16"
                      fontWeight="900"
                      fill={ink}
                    >
                      {remove ? '−' : '+'}
                      {value}
                    </text>
                  </g>
                )),
              )}
            </>
          )}
        </g>
      ))}
      {/* North requirement and the South prediction counters. */}
      <g transform="translate(76 188)">
        <rect
          width="384"
          height="56"
          rx="12"
          fill={dusk}
          opacity="0.9"
          stroke={brass}
          strokeOpacity="0.6"
        />
        <text x="14" y="22" fontSize="11" fontWeight="800" fill="#ffe9a8">
          North {data.north.column === 0 ? 'ribs' : 'links'} must be{' '}
          {data.north.value}
        </text>
        <text x="14" y="44" fontSize="11" fontWeight="700" fill={faint}>
          {frame.tested
            ? shortage
              ? 'Too little stock'
              : `North ${result[0][data.north.column]} · South ${result[1][0]}, ${result[1][1]}`
            : `${remove ? 'Remove' : 'Add'} ${trays} ${trays === 1 ? 'tray' : 'trays'} · South?`}
        </text>
        {[
          {
            key: 'southRibs',
            label: 'S ribs',
            value: Number(setup.southRibs),
            x: 186,
          },
          {
            key: 'southLinks',
            label: 'S links',
            value: Number(setup.southLinks),
            x: 297,
          },
        ].map((counter) => (
          <g key={counter.key} transform={`translate(${counter.x} 8)`}>
            <rect
              width="48"
              height="40"
              rx="9"
              fill="#fffaf0"
              stroke={panelEdge}
              strokeWidth="1.6"
            />
            <text
              x="24"
              y="15"
              textAnchor="middle"
              fontSize="9"
              fontWeight="800"
              fill={ink}
            >
              {counter.label}
            </text>
            <text
              x="24"
              y="35"
              textAnchor="middle"
              fontSize="17"
              fontWeight="900"
              fill={ink}
            >
              {counter.value}
            </text>
            {!frame.solved && (
              <>
                <Pad
                  x={-15}
                  y={20}
                  sign="−"
                  label={`Fewer predicted ${counter.label}`}
                  onTap={() =>
                    frame.onSet(counter.key, clamp(counter.value - 1, 0, 9))
                  }
                />
                <Pad
                  x={63}
                  y={20}
                  sign="+"
                  label={`More predicted ${counter.label}`}
                  onTap={() =>
                    frame.onSet(counter.key, clamp(counter.value + 1, 0, 9))
                  }
                />
              </>
            )}
          </g>
        ))}
      </g>
      {!frame.solved && (
        <g>
          <g
            className="fs-tap"
            onClick={() => frame.onSet('operation', remove ? 'add' : 'remove')}
            role="button"
            aria-label="Switch between adding and removing trays"
          >
            <rect
              x="238"
              y="150"
              width="96"
              height="34"
              rx="17"
              fill={remove ? '#8f2b28' : '#17685d'}
              stroke={brass}
              strokeWidth="1.8"
            />
            <text
              x="286"
              y="172"
              textAnchor="middle"
              fontSize="13"
              fontWeight="900"
              fill="#ffffff"
            >
              {remove ? 'Remove' : 'Add'} ⇄
            </text>
          </g>
          <Pad
            x={356}
            y={167}
            sign="−"
            label="Fewer trays"
            onTap={() => frame.onSet('trays', clamp(trays - 1, 1, 3))}
          />
          <Pad
            x={398}
            y={167}
            sign="+"
            label="More trays"
            onTap={() => frame.onSet('trays', clamp(trays + 1, 1, 3))}
          />
        </g>
      )}
      {frame.tested && !frame.solved && <MissMark x={207} y={165} />}
      {frame.solved && (
        <Tab
          x={320}
          y={164}
          text="board corrected"
          fill="#17685d"
          size={10.5}
          padding={4}
        />
      )}
      {frame.supported && (
        <g transform="translate(398 34)">
          <rect
            width="74"
            height="62"
            rx="9"
            fill={dusk}
            opacity="0.92"
            stroke={skyBlue}
            strokeOpacity="0.7"
          />
          <text
            x="37"
            y="16"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="900"
            fill={skyBlue}
          >
            {trays} × tray
          </text>
          {data.tray.map((row, r) => (
            <text
              key={r}
              x="37"
              y={34 + r * 18}
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill="#eef3ff"
            >
              {row.map((v) => v * trays).join('   ')}
            </text>
          ))}
        </g>
      )}
    </g>
  );
}

const RAIL_X = 188;
const RAIL_SCALE = 17.6;
const railPx = (metres: number) => RAIL_X + metres * RAIL_SCALE;

function Arm({
  y,
  counts,
  lengths,
  catchAt,
  actual,
  tested,
  solved,
  name,
  onPlace,
}: {
  y: number;
  counts: readonly number[];
  lengths: { rib: number; link: number };
  catchAt: number;
  actual: number;
  tested: boolean;
  solved: boolean;
  name: string;
  onPlace?: (metres: number) => void;
}) {
  let cursor = 0;
  const segments: { x: number; length: number; kind: 'rib' | 'link' }[] = [];
  for (let i = 0; i < counts[0]; i += 1) {
    segments.push({ x: cursor, length: lengths.rib, kind: 'rib' });
    cursor += lengths.rib;
  }
  for (let i = 0; i < counts[1]; i += 1) {
    segments.push({ x: cursor, length: lengths.link, kind: 'link' });
    cursor += lengths.link;
  }
  return (
    <g>
      <text x={RAIL_X} y={y - 8} fontSize="12" fontWeight="900" fill="#eef3ff">
        {name}
      </text>
      <line
        x1={RAIL_X}
        y1={y + 20}
        x2={railPx(15)}
        y2={y + 20}
        stroke="#5b6b96"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {Array.from({ length: 16 }, (_, m) => (
        <line
          key={m}
          x1={railPx(m)}
          y1={y + 16}
          x2={railPx(m)}
          y2={y + 24}
          stroke="#5b6b96"
          strokeWidth="1.6"
        />
      ))}
      {/* The arm itself: ribs then links, each at its own length. */}
      <g className="fs-move" style={{ opacity: tested ? 1 : 0.92 }}>
        {segments.map((segment, i) => (
          <Part
            key={i}
            x={railPx(segment.x) + 1}
            y={y}
            length={segment.length}
            kind={segment.kind}
            scale={RAIL_SCALE}
          />
        ))}
        {counts[0] === 0 && (
          <text
            x={railPx(0) + 4}
            y={y + 11}
            fontSize="9.5"
            fontWeight="800"
            fill={counts[1] > 0 ? '#06201d' : faint}
          >
            0 ribs
          </text>
        )}
      </g>
      {/* Gap or overshoot once tested. */}
      {tested && catchAt !== actual && (
        <rect
          x={railPx(Math.min(catchAt, actual))}
          y={y - 4}
          width={Math.abs(catchAt - actual) * RAIL_SCALE}
          height="21"
          fill={miss}
          opacity="0.3"
        />
      )}
      {tested && (
        <g transform={`translate(${railPx(actual)} ${y + 6})`}>
          <path
            d="M0 -12 V14"
            stroke={solved ? amber : '#eef3ff'}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cy="-15"
            r="4.5"
            fill={solved ? amber : '#eef3ff'}
            className={solved ? 'fs-glow' : undefined}
          />
        </g>
      )}
      {/* The catch pin the pupil places. */}
      <g transform={`translate(${railPx(catchAt)} 0)`}>
        <g transform={`translate(0 ${y + 6})`}>
          <path
            d="M-8 16 L0 2 L8 16z"
            fill={brass}
            stroke="#8a5a12"
            strokeWidth="1.6"
          />
          <Tab
            x={0}
            y={30}
            text={`${catchAt} m`}
            fill="#8a5a12"
            size={10}
            padding={3}
          />
        </g>
      </g>
      {onPlace &&
        Array.from({ length: 16 }, (_, m) => (
          <rect
            key={m}
            x={railPx(m) - RAIL_SCALE / 2}
            y={y - 8}
            width={RAIL_SCALE}
            height="46"
            fill="transparent"
            className="fs-tap"
            onClick={() => onPlace(m)}
            role="button"
            aria-label={`Place ${name} catch at ${m} metres`}
          />
        ))}
    </g>
  );
}

function RailScene({
  data,
  setup,
  frame,
  levelId,
}: {
  data: Extract<FoldawayData, { mode: 'rail' }>;
  setup: Setup;
  frame: Frame;
  levelId: string;
}) {
  const lengths = railLengths(data, setup);
  const [north, south] = railReaches(data, setup);
  const finale = levelId.endsWith('-l8');
  const bonus = levelId.endsWith('-bonus');
  return (
    <g>
      {/* Count board and length column on the left. */}
      <Board
        x={30}
        y={28}
        rowLabels={['North', 'South']}
        colLabels={['Ribs', 'Links']}
        board={data.board}
        cellW={36}
        cellH={32}
      />
      {data.lengths ? (
        <g transform="translate(52 124)">
          <rect
            width="128"
            height="52"
            rx="10"
            fill={dusk}
            opacity="0.9"
            stroke={brass}
            strokeOpacity="0.6"
          />
          <text
            x="64"
            y="17"
            textAnchor="middle"
            fontSize="10"
            fontWeight="900"
            fill="#ffe9a8"
          >
            length column
          </text>
          <Part x={14} y={24} length={1} kind="rib" scale={26} />
          <text x="48" y="35" fontSize="11" fontWeight="800" fill="#eef3ff">
            {lengths.rib} m
          </text>
          <Part x={74} y={24} length={1} kind="link" scale={26} />
          <text x="106" y="35" fontSize="11" fontWeight="800" fill="#eef3ff">
            {lengths.link} m
          </text>
        </g>
      ) : (
        <g transform="translate(52 124)">
          {Object.entries(KITS).map(([key, kit], i) => {
            const chosen = setup.kit === key;
            return (
              <g
                key={key}
                transform={`translate(${i * 46} 0)`}
                className={frame.solved ? undefined : 'fs-tap'}
                onClick={
                  frame.solved ? undefined : () => frame.onSet('kit', key)
                }
                aria-hidden="true"
              >
                <rect
                  width="42"
                  height="58"
                  rx="9"
                  fill={chosen ? '#ffe3b3' : dusk}
                  opacity={chosen ? 1 : 0.88}
                  stroke={chosen ? brass : '#5b6b96'}
                  strokeWidth={chosen ? 3 : 1.6}
                  style={{ transition: 'all .3s' }}
                />
                <text
                  aria-hidden="true"
                  x="21"
                  y="16"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="900"
                  fill={chosen ? ink : '#eef3ff'}
                >
                  {kit.name}
                </text>
                <Part x={5} y={22} length={1} kind="rib" scale={15} />
                <text
                  aria-hidden="true"
                  x="25"
                  y="33"
                  fontSize="10.5"
                  fontWeight="800"
                  fill={chosen ? ink : '#eef3ff'}
                >
                  {kit.rib}
                </text>
                <Part x={5} y={40} length={1} kind="link" scale={15} />
                <text
                  aria-hidden="true"
                  x="25"
                  y="51"
                  fontSize="10.5"
                  fontWeight="800"
                  fill={chosen ? ink : '#eef3ff'}
                >
                  {kit.link}
                </text>
              </g>
            );
          })}
        </g>
      )}
      {/* Shared zero mark and metre ruler. */}
      <line
        x1={RAIL_X}
        y1={48}
        x2={RAIL_X}
        y2={200}
        stroke={brass}
        strokeWidth="2.6"
        strokeDasharray="6 4"
      />
      <Tab x={RAIL_X} y={34} text="0" fill="#8a5a12" size={10} padding={3} />
      {[5, 10, 15].map((m) => (
        <text
          key={m}
          x={railPx(m)}
          y={212}
          textAnchor="middle"
          fontSize="10"
          fontWeight="800"
          fill={faint}
        >
          {m} m
        </text>
      ))}
      {bonus && (
        <g transform={`translate(${railPx(10)} 52)`}>
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="144"
            stroke={amber}
            strokeWidth="2.4"
            strokeDasharray="5 4"
            opacity="0.9"
          />
          <circle cy="-8" r="8" fill={amber} className="fs-glow" />
          <circle cy="-8" r="15" fill={`url(#${frame.id}-halo)`} />
          <Tab
            x={0}
            y={-26}
            text="lamp 10 m"
            fill="#8a5a12"
            size={10}
            padding={3}
          />
        </g>
      )}
      <Arm
        y={74}
        counts={data.board[0]}
        lengths={lengths}
        catchAt={Number(setup.northCatch)}
        actual={north}
        tested={frame.tested}
        solved={frame.solved}
        name="North"
        onPlace={frame.solved ? undefined : (m) => frame.onSet('northCatch', m)}
      />
      <Arm
        y={158}
        counts={data.board[1]}
        lengths={lengths}
        catchAt={Number(setup.southCatch)}
        actual={south}
        tested={frame.tested}
        solved={frame.solved}
        name="South"
        onPlace={frame.solved ? undefined : (m) => frame.onSet('southCatch', m)}
      />
      {frame.supported && (
        <g transform="translate(150 222)">
          <rect
            width="292"
            height="30"
            rx="9"
            fill={dusk}
            opacity="0.92"
            stroke={skyBlue}
            strokeOpacity="0.7"
          />
          <text
            x="146"
            y="20"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#eef3ff"
          >
            North {data.board[0][0]}×{lengths.rib} + {data.board[0][1]}×
            {lengths.link} · South {data.board[1][0]}×{lengths.rib} +{' '}
            {data.board[1][1]}×{lengths.link}
          </text>
        </g>
      )}
      {frame.tested && !frame.solved && <MissMark x={452} y={52} />}
      {/* The two windows: galaxies for Quartz, a comet for Opal. */}
      {frame.solved && finale && (
        <g className="fs-fade">
          {setup.kit === 'quartz' ? (
            <g>
              {[
                { x: 386, y: 58, flip: 1 },
                { x: 438, y: 92, flip: -1 },
              ].map((galaxy, i) => (
                <g
                  key={i}
                  transform={`translate(${galaxy.x} ${galaxy.y}) scale(${galaxy.flip} 1)`}
                >
                  <g className="fs-spin">
                    {[0, 120, 240].map((a) => (
                      <path
                        key={a}
                        d="M0 0 Q14 -10 24 2 Q12 6 0 0"
                        fill={skyBlue}
                        opacity="0.75"
                        transform={`rotate(${a})`}
                      />
                    ))}
                  </g>
                  <circle r="5" fill="#fff3c4" />
                </g>
              ))}
              <Tab
                x={412}
                y={128}
                text="two galaxies"
                fill="#14555a"
                size={10.5}
                padding={4}
              />
            </g>
          ) : (
            <g>
              <path
                d="M330 96 Q396 52 452 30 L446 44 Q392 74 338 108z"
                fill={skyBlue}
                opacity="0.55"
              />
              <path
                d="M338 104 Q398 64 448 40"
                fill="none"
                stroke="#eef3ff"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.8"
              />
              <circle
                cx="452"
                cy="36"
                r="9"
                fill="#fff3c4"
                className="fs-glow"
              />
              <Tab
                x={404}
                y={122}
                text="comet tail"
                fill="#14555a"
                size={10.5}
                padding={4}
              />
            </g>
          )}
        </g>
      )}
      {frame.solved && bonus && (
        <Tab
          x={railPx(10)}
          y={11}
          text={setup.kit === 'quartz' ? 'blue finder lit' : 'amber finder lit'}
          fill={setup.kit === 'quartz' ? '#14555a' : '#8a5a12'}
          size={10.5}
          padding={4}
        />
      )}
      {frame.solved && !finale && !bonus && (
        <Tab
          x={404}
          y={52}
          text="catches click"
          fill="#17685d"
          size={10.5}
          padding={4}
        />
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('fold');
  const data = foldawayData(props.level);
  const solved = props.outcome === 'solved';
  const frame: Frame = {
    tested: wasTested(props.outcome),
    solved,
    supported: props.supported ?? false,
    id,
    onSet: props.onSet,
  };
  return (
    <g>
      <Style />
      <Plateau id={id} solved={solved} />
      {data.mode === 'drawer' && (
        <DrawerScene data={data} setup={props.setup} frame={frame} />
      )}
      {data.mode === 'tray' && (
        <TrayScene data={data} setup={props.setup} frame={frame} />
      )}
      {data.mode === 'rail' && (
        <RailScene
          data={data}
          setup={props.setup}
          frame={frame}
          levelId={props.level.id}
        />
      )}
      <Nalin solved={solved} />
    </g>
  );
}

/* ---------- 3D ---------- */

function plateau3(solved: boolean): Solid[] {
  const solids: Solid[] = [
    box3([0, -0.72, 0.4], [9, 0.24, 4.6], '#3a3554', { rough: 1 }),
    ball3([0, 0.35, -3.4], 1.1, '#ffd9a0', { glow: 0.65 }),
  ];
  const peaks: readonly (readonly [number, number, number])[] = [
    [-3.4, 1.5, 1.6],
    [-1.6, 2.1, 2.0],
    [1.8, 1.8, 1.8],
    [3.6, 1.3, 1.4],
  ];
  for (const [x, h, w] of peaks)
    solids.push({
      shape: 'cone',
      at: [x, h / 2 - 0.6, -2.6],
      size: [w, h, w * 0.7],
      color: '#2e2a4d',
      sides: 5,
      rough: 1,
    });
  for (let i = 0; i < 14; i += 1)
    solids.push(
      ball3(
        [-3.6 + (i % 7) * 1.2, 1.7 + Math.floor(i / 7) * 0.55, -3.1],
        0.045,
        '#eef3ff',
        {
          glow: solved ? 1 : 0.55,
        },
      ),
    );
  for (const x of [-3.1, 3.2])
    solids.push({
      shape: 'cone',
      at: [x, -0.28, 1.5],
      size: [0.42, 0.75, 0.42],
      color: '#1e2b33',
      rough: 1,
    });
  return solids;
}

/** The observatory: base, dome that opens, and a telescope. */
function observatory3(solved: boolean, x = 1.9): Solid[] {
  const solids: Solid[] = [
    disc3([x, -0.28, -0.9], 1.5, 0.65, '#8fa3c8', { rough: 0.55 }),
    ball3([x, 0.12, -0.9], 1.45, '#dfe8f5', {
      size: [1.45, 0.95, 1.45],
      rough: 0.4,
      metal: true,
    }),
  ];
  if (solved)
    solids.push(
      {
        shape: 'cylinder',
        at: [x + 0.18, 0.62, -0.9],
        size: [0.3, 1.25, 0.3],
        color: brass,
        metal: true,
        rough: 0.3,
        taper: 0.72,
        turn: [0, 0, -48],
      },
      ball3([x + 0.62, 1.08, -0.9], 0.2, amber, { glow: 0.9 }),
      box3([x - 0.42, 0.42, -0.9], [0.5, 0.08, 0.9], '#5b6b96', {
        turn: [0, 0, 38],
      }),
    );
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = foldawayData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [...plateau3(solved)];
  if (data.mode === 'drawer') {
    const row = Number(setup.row);
    const column = Number(setup.column);
    const rows = data.board.length;
    const cols = data.board[0].length;
    // A cabinet of drawers; the chosen one slides towards the viewer.
    solids.push(
      box3(
        [-1.1, 0.05, -0.4],
        [cols * 0.62 + 0.3, rows * 0.52 + 0.3, 0.55],
        '#6e4525',
        { rough: 0.8 },
      ),
    );
    data.board.forEach((entries, r) =>
      entries.forEach((value, c) => {
        const chosen = r + 1 === row && c + 1 === column;
        const x = -1.1 + (c - (cols - 1) / 2) * 0.62;
        const y = 0.05 + ((rows - 1) / 2 - r) * 0.52;
        solids.push(
          box3(
            [x, y, chosen && outcome !== 'none' ? 0.28 : -0.08],
            [0.54, 0.44, 0.5],
            chosen ? '#ffe3b3' : panel,
            { rough: 0.7 },
          ),
          ball3(
            [x, y, chosen && outcome !== 'none' ? 0.56 : 0.2],
            0.09,
            brass,
            { metal: true },
          ),
        );
        if (chosen)
          for (let i = 0; i < Math.min(value, 9); i += 1)
            solids.push(
              ball3(
                [
                  x - 0.18 + (i % 3) * 0.18,
                  y + 0.16,
                  0.34 + Math.floor(i / 3) * 0.05,
                ],
                0.1,
                link,
                { glow: solved ? 0.5 : 0.15 },
              ),
            );
      }),
    );
    solids.push(...observatory3(solved));
  } else if (data.mode === 'tray') {
    const trays = Number(setup.trays);
    const remove = setup.operation === 'remove';
    // Stock crates in a two-by-two array, trays stacked beside them.
    data.stock.forEach((entries, r) =>
      entries.forEach((value, c) => {
        const x = -1.9 + c * 1.05;
        const z = -0.75 + r * 1.05;
        solids.push(
          box3([x, -0.32, z], [0.92, 0.55, 0.92], '#8a5a34', { rough: 0.85 }),
        );
        for (let i = 0; i < Math.min(value, 9); i += 1)
          solids.push(
            box3(
              [
                x - 0.28 + (i % 3) * 0.28,
                0.02,
                z - 0.28 + Math.floor(i / 3) * 0.28,
              ],
              [0.2, 0.14, 0.2],
              c === 0 ? rib : link,
              { rough: 0.6 },
            ),
          );
      }),
    );
    // The two South predictions sit on separate counting rails.
    for (const [index, value] of [
      setup.southRibs,
      setup.southLinks,
    ].entries()) {
      const x = -1.9 + index * 1.05;
      solids.push(box3([x, -0.32, 1.03], [0.93, 0.12, 0.28], '#624332'));
      for (let i = 0; i < Number(value); i++) {
        solids.push(
          box3(
            [x - 0.29 + (i % 3) * 0.29, -0.18 + 0.16 * Math.floor(i / 3), 1.03],
            [0.23, 0.13, 0.22],
            index === 0 ? rib : link,
            { glow: 0.25 },
          ),
        );
      }
    }
    for (let t = 0; t < trays; t += 1) {
      const y = -0.42 + t * 0.3;
      solids.push(
        box3([0.75, y, 0.1], [1.7, 0.12, 1.7], remove ? '#f6c9c4' : '#bfe6dd', {
          clear: 0.35,
          rough: 0.4,
        }),
      );
      for (const [row, entries] of data.tray.entries()) {
        for (const [column, n] of entries.entries()) {
          const x = 0.34 + column * 0.82;
          const z = -0.31 + row * 0.82;
          solids.push(
            box3(
              [x, y + 0.065, z],
              [0.76, 0.02, 0.76],
              remove ? '#ba6e68' : '#276b66',
            ),
          );
          for (let i = 0; i < n; i++) {
            solids.push(
              box3(
                [
                  x + ((i % 3) - 1) * 0.22,
                  y + 0.14,
                  z - 0.2 + Math.floor(i / 3) * 0.22,
                ],
                [0.18, 0.12, 0.18],
                column === 0 ? rib : link,
              ),
            );
          }
        }
      }
    }
    solids.push(
      bar([0.1, 0.1], [-0.6, 0.1], 0.55, remove ? miss : link, {
        width: 0.07,
        height: 0.07,
        glow: 0.4,
      }),
      ...observatory3(solved, 2.35),
    );
  } else {
    const lengths = railLengths(data, setup);
    const [north, south] = railReaches(data, setup);
    const scale = 0.21;
    const arms = [
      {
        counts: data.board[0],
        z: -0.55,
        catchAt: Number(setup.northCatch),
        actual: north,
      },
      {
        counts: data.board[1],
        z: 0.55,
        catchAt: Number(setup.southCatch),
        actual: south,
      },
    ];
    for (const arm of arms) {
      solids.push(
        bar([-2.5, arm.z], [0.85, arm.z], -0.48, '#5b6b96', {
          width: 0.09,
          height: 0.06,
          metal: true,
        }),
      );
      let cursor = 0;
      const add = (
        count: number,
        length: number,
        colour: string,
        round: boolean,
      ) => {
        for (let i = 0; i < count; i += 1) {
          const centre = -2.5 + (cursor + length / 2) * scale;
          solids.push(
            round
              ? {
                  shape: 'capsule' as const,
                  at: [centre, -0.3, arm.z] as const,
                  size: [0.17, length * scale, 0.17] as const,
                  color: colour,
                  turn: [0, 0, 90] as const,
                  rough: 0.5,
                }
              : box3(
                  [centre, -0.3, arm.z],
                  [length * scale - 0.03, 0.17, 0.2],
                  colour,
                  { rough: 0.55 },
                ),
          );
          cursor += length;
        }
      };
      add(arm.counts[0], lengths.rib, rib, false);
      add(arm.counts[1], lengths.link, link, true);
      solids.push(
        box3(
          [-2.5 + arm.catchAt * scale, -0.18, arm.z],
          [0.09, 0.42, 0.3],
          brass,
          { metal: true, rough: 0.3 },
        ),
      );
      if (outcome !== 'none')
        solids.push(
          ball3(
            [-2.5 + arm.actual * scale, -0.05, arm.z],
            0.15,
            solved ? amber : '#eef3ff',
            { glow: solved ? 0.95 : 0.4 },
          ),
        );
    }
    solids.push(...observatory3(solved, 2.15));
    if (solved && level.id.endsWith('-l8')) {
      if (setup.kit === 'quartz') {
        for (const [x, y] of [
          [1.5, 1.9],
          [2.7, 1.45],
        ] as const)
          solids.push(
            {
              shape: 'torus',
              at: [x, y, -2.2],
              size: [0.85, 0.16, 0.85],
              color: skyBlue,
              glow: 0.7,
              turn: [0, 62, 24],
            },
            ball3([x, y, -2.2], 0.22, '#fff3c4', { glow: 1 }),
          );
      } else {
        solids.push(
          bar([1.1, -2.2], [3.0, -2.2], 1.55, skyBlue, {
            width: 0.3,
            height: 0.12,
            glow: 0.65,
          }),
          ball3([3.05, 1.78, -2.2], 0.34, '#fff3c4', { glow: 1 }),
        );
      }
    }
    if (level.id.endsWith('-bonus'))
      solids.push(
        disc3([-2.5 + 10 * scale, -0.1, 0], 0.07, 0.95, '#5b6b96', {
          metal: true,
        }),
        ball3([-2.5 + 10 * scale, 0.48, 0], 0.24, amber, {
          glow: solved ? 1 : 0.6,
        }),
      );
  }
  return {
    solids,
    focus: [0, 0.15, -0.3],
    distance: 6.2,
    sky: '#141b36',
    horizon: '#e8975a',
    lighting: 'stage',
    shadowSpan: 4,
    sun: [-3, 2.2, 2.5],
    lamps: [
      { at: [-2.4, 1.3, 2.0], color: '#ffd9a0', power: 2.0, reach: 8 },
      {
        at: [2.2, 1.2, 1.6],
        color: skyBlue,
        power: solved ? 2.6 : 1.3,
        reach: 8,
      },
      { at: [0, 0.8, 2.6], color: amber, power: 1.2, reach: 7 },
    ],
  };
}
