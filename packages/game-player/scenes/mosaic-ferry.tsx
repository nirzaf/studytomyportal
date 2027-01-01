import type { ReactNode } from 'react';
import { frameEdges, parseRows, stampInfo } from '@studytomy/game-engine/mosaic-ferry';
import type { Model3D, Solid } from '../three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

/**
 * The Mosaic Ferry — top-down sunlit tropical river ferry workshop.
 * All <defs> IDs are prefixed with `mf-` to prevent collisions.
 */

const COLORS = {
  riverTop: '#0e6f7b',
  riverMid: '#158a96',
  riverDeep: '#0a5561',
  teakLight: '#b97a45',
  teakDark: '#8b5328',
  brass: '#d4a23d',
  brassDark: '#9e7019',
  tileTop: '#2ea89c',
  tileRim: '#1f7a72',
  tileAlt: '#3b82b6',
  tileWarm: '#f0b95a',
  copperH: '#e06b2b',
  copperV: '#226597',
  parchment: '#fff8e8',
  boardWood: '#e7cf9f',
  boardEdge: '#8a5d32',
};

function RiverDefs() {
  return (
    <defs>
      <linearGradient id="mf-river" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={COLORS.riverTop} />
        <stop offset="55%" stopColor={COLORS.riverMid} />
        <stop offset="100%" stopColor={COLORS.riverDeep} />
      </linearGradient>
      <linearGradient id="mf-deck" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#c88d55" />
        <stop offset="50%" stopColor={COLORS.teakLight} />
        <stop offset="100%" stopColor="#9f6435" />
      </linearGradient>
      <linearGradient id="mf-tile-teal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#5ed0c3" />
        <stop offset="55%" stopColor={COLORS.tileTop} />
        <stop offset="100%" stopColor={COLORS.tileRim} />
      </linearGradient>
      <linearGradient id="mf-tile-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffe194" />
        <stop offset="55%" stopColor="#f0b95a" />
        <stop offset="100%" stopColor="#c88823" />
      </linearGradient>
      <linearGradient id="mf-tile-coral" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f79b7e" />
        <stop offset="55%" stopColor="#e26e4b" />
        <stop offset="100%" stopColor="#b04427" />
      </linearGradient>
      <linearGradient id="mf-board" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f3e1ba" />
        <stop offset="100%" stopColor="#ddc089" />
      </linearGradient>
      <pattern
        id="mf-hatch-h"
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="6" height="6" fill={COLORS.copperH} />
        <line x1="0" y1="0" x2="0" y2="6" stroke="#fff0de" strokeWidth="1.5" />
      </pattern>
      <pattern
        id="mf-hatch-v"
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-45)"
      >
        <rect width="6" height="6" fill={COLORS.copperV} />
        <line x1="0" y1="0" x2="0" y2="6" stroke="#dceeff" strokeWidth="1.5" />
      </pattern>
      <pattern
        id="mf-planks"
        width="48"
        height="24"
        patternUnits="userSpaceOnUse"
      >
        <rect width="48" height="24" fill="url(#mf-deck)" />
        <line
          x1="0"
          y1="23.5"
          x2="48"
          y2="23.5"
          stroke={COLORS.teakDark}
          strokeWidth="1"
          opacity="0.55"
        />
        <line
          x1="24"
          y1="0"
          x2="24"
          y2="24"
          stroke={COLORS.teakDark}
          strokeWidth="0.7"
          opacity="0.28"
        />
      </pattern>
      <filter id="mf-shadow" x="-10%" y="-10%" width="125%" height="130%">
        <feDropShadow
          dx="0"
          dy="3"
          stdDeviation="2.5"
          floodColor="#102530"
          floodOpacity="0.28"
        />
      </filter>
    </defs>
  );
}

function WorkshopBackdrop({ children }: { children: ReactNode }) {
  return (
    <>
      <RiverDefs />
      <rect width="480" height="260" fill="url(#mf-river)" />
      {/* Gentle river ripple arcs kept near the water margins */}
      <g
        fill="none"
        stroke="#8de1e6"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      >
        <path d="M12 36q14-6 28 0" />
        <path d="M8 96q10-4 20 0" />
        <path d="M14 204q16-6 32 0" />
        <path d="M438 42q16-6 32 0" />
        <path d="M446 130q12-4 24 0" />
        <path d="M434 218q16-6 32 0" />
      </g>
      {/* Floating teak ferry deck with brass trim rails */}
      <g filter="url(#mf-shadow)">
        <path
          d="M36 22h408l14 16v184l-14 16H36l-14-16V38z"
          fill="url(#mf-planks)"
          stroke="#5c3518"
          strokeWidth="3"
        />
        <path
          d="M42 28h396l10 12v180l-10 12H42l-10-12V40z"
          fill="none"
          stroke={COLORS.brass}
          strokeWidth="2"
          opacity="0.7"
        />
      </g>
      {/* Corner brass cleats (outside counting grid) */}
      {[
        [44, 38],
        [436, 38],
        [44, 222],
        [436, 222],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle
            cx={cx}
            cy={cy}
            r="5"
            fill={COLORS.brass}
            stroke={COLORS.brassDark}
            strokeWidth="1.5"
          />
          <circle cx={cx - 1} cy={cy - 1} r="1.5" fill="#fff2b5" />
        </g>
      ))}
      {children}
    </>
  );
}

/** A glossy ceramic unit tile with subtle inner sheen. */
function Tile({
  x,
  y,
  size,
  tone = 'teal',
  highlight,
}: {
  x: number;
  y: number;
  size: number;
  tone?: 'teal' | 'gold' | 'coral' | 'empty';
  highlight?: boolean;
}) {
  if (tone === 'empty') {
    return (
      <rect
        x={x + 1}
        y={y + 1}
        width={size - 2}
        height={size - 2}
        rx={3}
        fill="#f9edd0"
        fillOpacity="0.45"
        stroke={highlight ? '#c93a2b' : '#b28b59'}
        strokeWidth={highlight ? 2.2 : 1.2}
        strokeDasharray={highlight ? '4 2' : undefined}
      />
    );
  }
  const fill =
    tone === 'gold'
      ? 'url(#mf-tile-gold)'
      : tone === 'coral'
        ? 'url(#mf-tile-coral)'
        : 'url(#mf-tile-teal)';
  return (
    <g>
      <rect
        x={x + 1}
        y={y + 1}
        width={size - 2}
        height={size - 2}
        rx={3.5}
        fill={fill}
        stroke={highlight ? '#c93a2b' : ink}
        strokeWidth={highlight ? 2.4 : 1.3}
      />
      <path
        d={`M${x + 4} ${y + 5}h${Math.max(2, size - 10)}`}
        stroke="#ffffff"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.5"
      />
    </g>
  );
}

/** Decorative landmark badge placed cleanly outside the active grid. */
function Landmark({ kind, x, y }: { kind: string; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity="0.95">
      <circle
        r="19"
        fill={COLORS.parchment}
        stroke={COLORS.brassDark}
        strokeWidth="2"
      />
      {kind === 'crab' && (
        <g>
          <ellipse
            cy="3"
            rx="9"
            ry="6"
            fill="#d94e34"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path
            d="M-9 1c-5-4-4-10 1-9M9 1c5-4 4-10-1-9"
            fill="none"
            stroke="#d94e34"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="-3" cy="1" r="1.3" fill="#fff" />
          <circle cx="3" cy="1" r="1.3" fill="#fff" />
        </g>
      )}
      {kind === 'kite' && (
        <g>
          <polygon
            points="0,-11 9,0 0,11 -9,0"
            fill="#e85d3a"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path d="M0 -11v22M-9 0h18" stroke={ink} strokeWidth="1" />
        </g>
      )}
      {kind === 'falls' && (
        <g>
          <path
            d="M-10 -8h10v6h5v6h5v6h-20z"
            fill="#3a9fd8"
            stroke={ink}
            strokeWidth="1.3"
          />
          <path
            d="M-7 -4h4M-2 2h4M3 8h4"
            stroke="#e4f7ff"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}
      {kind === 'fish' && (
        <g>
          <ellipse
            cx="-2"
            rx="8"
            ry="5"
            fill="#2e9f93"
            stroke={ink}
            strokeWidth="1.4"
          />
          <polygon
            points="6,0 12,-5 12,5"
            fill="#f0b95a"
            stroke={ink}
            strokeWidth="1.3"
          />
          <circle cx="-6" cy="-1" r="1.2" fill={ink} />
        </g>
      )}
      {kind === 'heron' && (
        <g>
          <path
            d="M-5 10V2q0-9 7-11l8 2-6 3q-4 3-3 14z"
            fill="#e9eff5"
            stroke={ink}
            strokeWidth="1.4"
          />
          <circle cx="2" cy="-7" r="1.1" fill={ink} />
        </g>
      )}
      {kind === 'butterfly' && (
        <g>
          <ellipse
            cx="-6"
            cy="-2"
            rx="6"
            ry="7"
            fill="#f0a830"
            stroke={ink}
            strokeWidth="1.3"
          />
          <ellipse
            cx="6"
            cy="-2"
            rx="6"
            ry="7"
            fill="#f0a830"
            stroke={ink}
            strokeWidth="1.3"
          />
          <line y1="-7" y2="8" stroke={ink} strokeWidth="2" />
        </g>
      )}
      {kind === 'posts' && (
        <g>
          <rect
            x="-9"
            y="-8"
            width="5"
            height="18"
            rx="1.5"
            fill="#8b5328"
            stroke={ink}
            strokeWidth="1.3"
          />
          <rect
            x="4"
            y="-8"
            width="5"
            height="18"
            rx="1.5"
            fill="#8b5328"
            stroke={ink}
            strokeWidth="1.3"
          />
          <path d="M-4 0h8" stroke="#f0b95a" strokeWidth="2.5" />
        </g>
      )}
    </g>
  );
}

/** A brass ruler strip at the bottom of the board area. */
function ScaleRuler({
  x,
  y,
  units,
  cell,
}: {
  x: number;
  y: number;
  units: number;
  cell: number;
}) {
  const w = units * cell;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={w}
        height="13"
        rx="2"
        fill="#f2cf78"
        stroke={COLORS.brassDark}
        strokeWidth="1.2"
      />
      {list(units + 1).map((i) => (
        <line
          key={i}
          x1={i * cell}
          y1={0}
          x2={i * cell}
          y2={i % 2 === 0 ? 7 : 4.5}
          stroke={ink}
          strokeWidth="1"
        />
      ))}
      <Label x={w / 2} y={24} size={11} fill={COLORS.parchment}>
        {`Each square = 1 cm × 1 cm`}
      </Label>
    </g>
  );
}

export function Scene({
  level,
  setup,
  outcome,
  misconception,
  supported,
  onSet,
}: SceneProps) {
  const tested = wasTested(outcome);
  const solved = outcome === 'solved';
  const { mode, goal } = level;

  if (mode === 'stamp') {
    const info = stampInfo(level, setup);
    const cell = Math.min(
      34,
      Math.floor(220 / info.boardW),
      Math.floor(136 / info.boardH),
    );
    const boardPxW = info.boardW * cell;
    const boardPxH = info.boardH * cell;
    const bx = 175 - boardPxW / 2;
    const by = 118 - boardPxH / 2;
    const presses = Number(setup.impressions ?? 0);
    const placed = Math.min(presses, info.capacity);
    const spare = Math.max(0, presses - info.capacity);

    return (
      <WorkshopBackdrop>
        {/* Board badge */}
        <Label
          x={bx + boardPxW / 2}
          y={by - 14}
          size={13}
          fill={COLORS.parchment}
        >
          {`Plaque: ${info.boardW} cm × ${info.boardH} cm`}
        </Label>
        {/* Wooden plaque */}
        <g filter="url(#mf-shadow)">
          <rect
            x={bx - 6}
            y={by - 6}
            width={boardPxW + 12}
            height={boardPxH + 12}
            rx={6}
            fill={COLORS.boardEdge}
            stroke="#4c2c12"
            strokeWidth="2"
          />
          <rect
            x={bx}
            y={by}
            width={boardPxW}
            height={boardPxH}
            fill="url(#mf-board)"
            stroke={ink}
            strokeWidth="1.5"
          />
        </g>
        {/* Unit cell grid lines */}
        {list(info.boardW).map((cx) =>
          list(info.boardH).map((cy) => (
            <Tile
              key={`${cx}-${cy}`}
              x={bx + cx * cell}
              y={by + cy * cell}
              size={cell}
              tone="empty"
              highlight={misconception === 'stamp-one-row' && cy === 1}
            />
          )),
        )}
        {/* Placed stamps */}
        {list(placed).map((idx) => {
          const col = idx % info.cols;
          const row = Math.floor(idx / info.cols);
          const sx = bx + col * info.blockW * cell;
          const sy = by + row * info.blockH * cell;
          return (
            <g key={idx}>
              <rect
                x={sx + 2}
                y={sy + 2}
                width={info.blockW * cell - 4}
                height={info.blockH * cell - 4}
                rx={4}
                fill={info.fits ? 'url(#mf-tile-teal)' : 'url(#mf-tile-coral)'}
                stroke={ink}
                strokeWidth="2"
              />
              {/* Show inner unit-square splits when support is active or blockArea > 1 */}
              {(supported || misconception === 'stamp-counted-presses') &&
                list(info.blockW).map((dx) =>
                  list(info.blockH).map((dy) => (
                    <rect
                      key={`${dx}-${dy}`}
                      x={sx + dx * cell + 4}
                      y={sy + dy * cell + 4}
                      width={cell - 8}
                      height={cell - 8}
                      rx={2}
                      fill="none"
                      stroke="#fff7d6"
                      strokeWidth="1.5"
                      strokeDasharray="3 2"
                    />
                  )),
                )}
              <circle
                cx={sx + (info.blockW * cell) / 2}
                cy={sy + (info.blockH * cell) / 2}
                r={3.5}
                fill="#fff8e8"
                opacity="0.7"
              />
            </g>
          );
        })}
        {/* Bare strip indicator when stamp does not divide evenly */}
        {!info.fits && (
          <g>
            {info.boardW % info.blockW !== 0 && (
              <rect
                x={bx + info.cols * info.blockW * cell}
                y={by}
                width={(info.boardW - info.cols * info.blockW) * cell}
                height={boardPxH}
                fill="#c93a2b"
                fillOpacity="0.32"
                stroke="#c93a2b"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
            )}
            {info.boardH % info.blockH !== 0 && (
              <rect
                x={bx}
                y={by + info.rows * info.blockH * cell}
                width={boardPxW}
                height={(info.boardH - info.rows * info.blockH) * cell}
                fill="#c93a2b"
                fillOpacity="0.32"
                stroke="#c93a2b"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
            )}
          </g>
        )}
        {/* Ruler touching one side when cm misconception fires */}
        {misconception === 'stamp-unit-cm' && (
          <line
            x1={bx}
            y1={by + boardPxH + 5}
            x2={bx + boardPxW}
            y2={by + boardPxH + 5}
            stroke="#ffd166"
            strokeWidth="5"
          />
        )}
        <ScaleRuler
          x={bx}
          y={by + boardPxH + 12}
          units={info.boardW}
          cell={cell}
        />
        {/* Right-side stamp tray & live readouts */}
        <g transform="translate(318, 42)">
          <rect
            width="124"
            height="174"
            rx="10"
            fill={COLORS.parchment}
            stroke={COLORS.brassDark}
            strokeWidth="2"
          />
          <Label x={62} y={22} size={13}>
            Printing block
          </Label>
          <g
            transform="translate(62, 54)"
            className={goal.rotatable ? 'ls-game-touch' : undefined}
            onClick={
              goal.rotatable
                ? () => onSet('dir', setup.dir === 'across' ? 'down' : 'across')
                : undefined
            }
          >
            <rect
              x={(-info.blockW * 20) / 2}
              y={(-info.blockH * 20) / 2}
              width={info.blockW * 20}
              height={info.blockH * 20}
              rx={4}
              fill="url(#mf-tile-gold)"
              stroke={ink}
              strokeWidth="2"
            />
            {list(info.blockW).map((dx) =>
              list(info.blockH).map((dy) => (
                <rect
                  key={`${dx}-${dy}`}
                  x={(-info.blockW * 20) / 2 + dx * 20 + 2}
                  y={(-info.blockH * 20) / 2 + dy * 20 + 2}
                  width={16}
                  height={16}
                  rx={2}
                  fill="none"
                  stroke={ink}
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              )),
            )}
          </g>
          <Label x={62} y={95} size={12}>
            {`${info.blockW} × ${info.blockH} (${info.blockArea} cm²)`}
          </Label>
          {Boolean(goal.rotatable) && (
            <g transform="translate(14, 104)">
              <rect
                width="96"
                height="22"
                rx="11"
                fill="#e9eff6"
                stroke={ink}
                strokeWidth="1.2"
              />
              <Label x={48} y={15} size={11}>
                {`Turn: ${String(setup.dir)}`}
              </Label>
            </g>
          )}
          <line
            x1="12"
            y1="134"
            x2="112"
            y2="134"
            stroke="#d5c2a0"
            strokeWidth="1.5"
          />
          <Label x={62} y={150} size={12}>
            {`Presses: ${presses}${spare > 0 ? ` (+${spare})` : ''}`}
          </Label>
          <Label x={62} y={166} size={12} fill={solved ? '#1d6b3a' : ink}>
            {`Label: ${setup.area} ${setup.unit === 'cm2' ? 'cm²' : setup.unit === 'cm' ? 'cm' : '?'}`}
          </Label>
        </g>
      </WorkshopBackdrop>
    );
  }

  if (mode === 'frame') {
    const rowList = parseRows(goal.rows);
    const edges = frameEdges(rowList);
    const maxRow = Math.max(...rowList);
    const cell = Math.min(
      34,
      Math.floor(195 / maxRow),
      Math.floor(126 / rowList.length),
    );
    const bx = 64;
    const by = Math.max(57, 114 - (rowList.length * cell) / 2);

    return (
      <WorkshopBackdrop>
        <Landmark kind={String(goal.landmark)} x={414} y={64} />
        <Label x={208} y={by - 18} size={13} fill={COLORS.parchment}>
          {`Copper edging round every exposed side`}
        </Label>
        {/* Tiles */}
        <g filter="url(#mf-shadow)">
          {rowList.map((w, r) =>
            list(w).map((c) => (
              <Tile
                key={`${r}-${c}`}
                x={bx + c * cell}
                y={by + r * cell}
                size={cell}
                tone="teal"
              />
            )),
          )}
        </g>
        {/* Horizontal exposed edges (orange hatched with arrowheads) */}
        <g stroke="url(#mf-hatch-h)" strokeWidth="6" strokeLinecap="round">
          {/* Top */}
          <line x1={bx} y1={by} x2={bx + rowList[0] * cell} y2={by} />
          {/* Bottom */}
          <line
            x1={bx}
            y1={by + rowList.length * cell}
            x2={bx + rowList[rowList.length - 1] * cell}
            y2={by + rowList.length * cell}
          />
          {/* Step ledges */}
          {rowList.slice(1).map((w, i) => {
            const prev = rowList[i];
            if (w === prev) return null;
            const y = by + (i + 1) * cell;
            return (
              <line
                key={i}
                x1={bx + Math.min(prev, w) * cell}
                y1={y}
                x2={bx + Math.max(prev, w) * cell}
                y2={y}
              />
            );
          })}
        </g>
        {/* Vertical exposed edges (blue hatched) */}
        <g stroke="url(#mf-hatch-v)" strokeWidth="6" strokeLinecap="round">
          <line x1={bx} y1={by} x2={bx} y2={by + rowList.length * cell} />
          {rowList.map((w, r) => (
            <line
              key={r}
              x1={bx + w * cell}
              y1={by + r * cell}
              x2={bx + w * cell}
              y2={by + (r + 1) * cell}
            />
          ))}
        </g>
        {/* Width labels on each row */}
        {rowList.map((w, r) => (
          <Label
            key={r}
            x={bx - 16}
            y={by + r * cell + cell / 2 + 5}
            size={12}
            fill={COLORS.parchment}
          >
            {`${w}`}
          </Label>
        ))}
        {/* Misconception highlight: bare shelves in notch */}
        {(misconception === 'frame-spanned-notch' ||
          misconception === 'frame-one-shelf' ||
          misconception === 'frame-missing-turns') &&
          rowList.slice(1).map((w, i) => {
            const prev = rowList[i];
            if (w === prev) return null;
            return (
              <line
                key={i}
                x1={bx + Math.min(prev, w) * cell}
                y1={by + (i + 1) * cell}
                x2={bx + Math.max(prev, w) * cell}
                y2={by + (i + 1) * cell}
                stroke="#ffd166"
                strokeWidth="5"
                strokeDasharray="5 3"
              />
            );
          })}
        {/* Order readout card */}
        <g transform="translate(274, 96)">
          <rect
            width="166"
            height="94"
            rx="10"
            fill={COLORS.parchment}
            stroke={COLORS.brassDark}
            strokeWidth="2"
          />
          <Label x={83} y={20} size={13}>
            Your copper order
          </Label>
          <rect
            x="14"
            y="30"
            width="16"
            height="10"
            rx="2"
            fill="url(#mf-hatch-h)"
            stroke={ink}
            strokeWidth="1"
          />
          <Label x={38} y={39} size={12} anchor="start">
            {`Across: ${setup.horiz} cm`}
          </Label>
          <rect
            x="14"
            y="49"
            width="16"
            height="10"
            rx="2"
            fill="url(#mf-hatch-v)"
            stroke={ink}
            strokeWidth="1"
          />
          <Label x={38} y={58} size={12} anchor="start">
            {`Upright: ${setup.vert} cm`}
          </Label>
          <line
            x1="14"
            y1="68"
            x2="152"
            y2="68"
            stroke="#d5c2a0"
            strokeWidth="1.5"
          />
          <Label x={83} y={84} size={13} fill={solved ? '#1d6b3a' : ink}>
            {`Total cut: ${setup.total} cm`}
          </Label>
        </g>
        {/* Support unfolded strip bar */}
        {supported && (
          <g transform="translate(56, 204)">
            <rect
              width="368"
              height="24"
              rx="6"
              fill={COLORS.parchment}
              stroke={ink}
              strokeWidth="1.5"
            />
            <rect
              x="8"
              y="6"
              width="170"
              height="12"
              rx="2"
              fill="url(#mf-hatch-h)"
            />
            <rect
              x="182"
              y="6"
              width="90"
              height="12"
              rx="2"
              fill="url(#mf-hatch-v)"
            />
            <Label x={320} y={16} size={11}>
              {`Unfold every side`}
            </Label>
          </g>
        )}
        {solved && (
          <g transform="translate(56, 204)">
            <rect
              width="368"
              height="24"
              rx="6"
              fill="#e5f6ed"
              stroke="#1d6b3a"
              strokeWidth="1.8"
            />
            <Label x={184} y={16} size={12} fill="#1d6b3a">
              {`Verified loop: ${edges.horizontal} + ${edges.vertical} = ${edges.total} cm`}
            </Label>
          </g>
        )}
      </WorkshopBackdrop>
    );
  }

  if (mode === 'rect') {
    const w = Number(setup.width);
    const h = Number(setup.height);
    const target = Number(goal.total);
    const used = w * h;
    const cell = 28;
    const bx = 68;
    const by = 114 - (h * cell) / 2;

    return (
      <WorkshopBackdrop>
        <Landmark kind={String(goal.landmark)} x={414} y={64} />
        {/* Mounting rail */}
        <rect
          x="52"
          y={by - 12}
          width="206"
          height="8"
          rx="4"
          fill={COLORS.brass}
          stroke={COLORS.brassDark}
          strokeWidth="1.5"
        />
        <Label x={155} y={by - 20} size={12} fill={COLORS.parchment}>
          {`Horizontal mounting rail`}
        </Label>
        <g filter="url(#mf-shadow)">
          {list(h).map((r) =>
            list(w).map((c) => {
              const idx = r * w + c;
              const missing = idx >= target;
              return (
                <Tile
                  key={`${r}-${c}`}
                  x={bx + c * cell}
                  y={by + r * cell}
                  size={cell}
                  tone={missing ? 'empty' : w > h ? 'teal' : 'gold'}
                  highlight={missing}
                />
              );
            }),
          )}
        </g>
        <Label
          x={bx + (w * cell) / 2}
          y={by + h * cell + 20}
          size={12}
          fill={COLORS.parchment}
        >
          {`${w} cm wide × ${h} cm tall`}
        </Label>
        {/* Stock readout */}
        <g transform="translate(278, 96)">
          <rect
            width="160"
            height="96"
            rx="10"
            fill={COLORS.parchment}
            stroke={COLORS.brassDark}
            strokeWidth="2"
          />
          <Label x={80} y={24} size={13}>
            Tile tray
          </Label>
          <Label
            x={80}
            y={48}
            size={16}
            fill={used === target ? '#1d6b3a' : '#a8361f'}
          >
            {`${used} / ${target} used`}
          </Label>
          <Label x={80} y={70} size={12}>
            {used < target
              ? `${target - used} tiles left in tray`
              : used > target
                ? `Need ${used - target} more tiles`
                : 'Tray is empty!'}
          </Label>
        </g>
        {supported && (
          <g transform="translate(64, 206)">
            <rect
              width="352"
              height="22"
              rx="6"
              fill={COLORS.parchment}
              stroke={ink}
              strokeWidth="1.2"
            />
            <Label x={176} y={15} size={11}>
              {`Share ${target} tiles into equal rows — try 3 trays!`}
            </Label>
          </g>
        )}
      </WorkshopBackdrop>
    );
  }

  if (mode === 'rows') {
    const rVals = [Number(setup.top), Number(setup.mid), Number(setup.base)];
    const target = Number(goal.total);
    const used = rVals[0] + rVals[1] + rVals[2];
    const cell = 30;
    const bx = 74;
    const by = 68;
    const labels = ['Top', 'Middle', 'Base'];

    return (
      <WorkshopBackdrop>
        <Landmark kind={String(goal.landmark)} x={414} y={64} />
        <Label x={156} y={50} size={13} fill={COLORS.parchment}>
          {goal.kind === 'wings'
            ? 'Equal wings, shorter waist'
            : `Strictly widening · Base = ${goal.base}`}
        </Label>
        <g filter="url(#mf-shadow)">
          {rVals.map((count, r) => (
            <g key={r}>
              <Label
                x={bx - 12}
                y={by + r * (cell + 6) + 20}
                size={11}
                anchor="end"
                fill={COLORS.parchment}
              >
                {labels[r]}
              </Label>
              {list(count).map((c) => (
                <Tile
                  key={c}
                  x={bx + c * cell}
                  y={by + r * (cell + 6)}
                  size={cell}
                  tone={r === 1 ? 'gold' : 'teal'}
                />
              ))}
              <Label
                x={bx + count * cell + 14}
                y={by + r * (cell + 6) + 20}
                size={12}
                fill={COLORS.parchment}
              >
                {`${count}`}
              </Label>
            </g>
          ))}
        </g>
        <g transform="translate(278, 96)">
          <rect
            width="160"
            height="86"
            rx="10"
            fill={COLORS.parchment}
            stroke={COLORS.brassDark}
            strokeWidth="2"
          />
          <Label x={80} y={24} size={13}>
            Tile stock
          </Label>
          <Label
            x={80}
            y={50}
            size={17}
            fill={used === target ? '#1d6b3a' : '#a8361f'}
          >
            {`${used} / ${target} tiles`}
          </Label>
          <Label x={80} y={70} size={11}>
            {used === target
              ? 'Every tile placed'
              : `${Math.abs(target - used)} ${used < target ? 'spare' : 'short'}`}
          </Label>
        </g>
        {supported && (
          <g transform="translate(64, 198)">
            <rect
              width="352"
              height="24"
              rx="6"
              fill={COLORS.parchment}
              stroke={ink}
              strokeWidth="1.2"
            />
            <Label x={176} y={16} size={11}>
              {goal.kind === 'wings'
                ? 'Pair tiles in Top and Base, then put the rest in Middle'
                : `Reserve ${goal.base} for Base, split ${target - Number(goal.base)} unevenly above`}
            </Label>
          </g>
        )}
      </WorkshopBackdrop>
    );
  }

  // reframe (L8 Lantern Quay)
  const w = Number(setup.width);
  const h = Number(setup.height);
  const cell = 24;
  const oldW = Number(goal.oldW);
  const oldH = Number(goal.oldH);
  const newCut = 2 * (w + h);

  return (
    <WorkshopBackdrop>
      {/* Lantern glow icon */}
      <g transform="translate(414, 62)">
        <circle r="22" fill="#ffd166" opacity={solved ? 0.5 : 0.18} />
        <rect
          x="-10"
          y="-12"
          width="20"
          height="22"
          rx="4"
          fill={solved ? '#ffd166' : '#c9d6e0'}
          stroke={ink}
          strokeWidth="2"
        />
        <path
          d="M-8 -12q8-10 16 0"
          fill="none"
          stroke={COLORS.brassDark}
          strokeWidth="2.5"
        />
      </g>
      {/* Old sign preview */}
      <g transform="translate(60, 58)">
        <Label x={0} y={-8} anchor="start" size={11} fill={COLORS.parchment}>
          {`Old sign: ${oldW} × ${oldH} (16 cm rim)`}
        </Label>
        {list(oldH).map((r) =>
          list(oldW).map((c) => (
            <Tile
              key={`${r}-${c}`}
              x={c * 16}
              y={r * 16}
              size={16}
              tone="gold"
            />
          )),
        )}
      </g>
      {/* New editable plaque */}
      <g transform="translate(48, 118)">
        <Label x={-6} y={-10} anchor="start" size={12} fill={COLORS.parchment}>
          {`New plaque: ${w} × ${h} (${w * h} tiles)`}
        </Label>
        <g filter="url(#mf-shadow)">
          {list(h).map((r) =>
            list(w).map((c) => (
              <Tile
                key={`${r}-${c}`}
                x={c * cell}
                y={r * cell}
                size={cell}
                tone="teal"
              />
            )),
          )}
        </g>
        <rect
          width={w * cell}
          height={h * cell}
          fill="none"
          stroke={
            newCut <= Number(goal.maxCut) ? 'url(#mf-hatch-h)' : '#c93a2b'
          }
          strokeWidth="5"
        />
      </g>
      {/* Comparison card */}
      <g transform="translate(248, 96)">
        <rect
          width="190"
          height="106"
          rx="10"
          fill={COLORS.parchment}
          stroke={COLORS.brassDark}
          strokeWidth="2"
        />
        <Label x={95} y={22} size={13}>
          Lantern Quay order
        </Label>
        <Label x={95} y={44} size={12}>
          {`Limit: at most ${goal.maxCut} cm`}
        </Label>
        <Label x={95} y={64} size={13} fill={solved ? '#1d6b3a' : ink}>
          {`Your cut: ${setup.cut} cm`}
        </Label>
        <Label x={95} y={84} size={13} fill={solved ? '#1d6b3a' : ink}>
          {`Copper saved: ${setup.saving} cm`}
        </Label>
        {tested && solved && (
          <Label x={95} y={100} size={11} fill="#1d6b3a">
            Spare loop fits the lantern!
          </Label>
        )}
      </g>
    </WorkshopBackdrop>
  );
}

const box = (
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'box', at, size, color, ...extra });

/** The Mosaic Ferry workshop as a tabletop 3D model matching the flat scene. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    // Water plane
    box([0, -0.18, 0], [4.6, 0.08, 3.2], COLORS.riverMid),
    // Teak ferry deck
    box([0, -0.06, 0], [3.2, 0.16, 2.1], COLORS.teakLight),
    // Bevelled deck planks trim
    box([0, 0.03, -1.01], [3.16, 0.06, 0.08], COLORS.boardWood),
    box([0, 0.03, 1.01], [3.16, 0.06, 0.08], COLORS.boardWood),
    box([-1.56, 0.03, 0], [0.08, 0.06, 2.08], COLORS.boardWood),
    box([1.56, 0.03, 0], [0.08, 0.06, 2.08], COLORS.boardWood),
    // Brass border rails
    box([0, 0.07, -0.96], [2.98, 0.04, 0.05], COLORS.brass, { metal: true }),
    box([0, 0.07, 0.96], [2.98, 0.04, 0.05], COLORS.brass, { metal: true }),
    // Brass corner rivets
    {
      shape: 'cylinder',
      at: [-1.42, 0.08, -0.84],
      size: [0.1, 0.05, 0.1],
      color: COLORS.brass,
      metal: true,
    },
    {
      shape: 'cylinder',
      at: [1.42, 0.08, -0.84],
      size: [0.1, 0.05, 0.1],
      color: COLORS.brass,
      metal: true,
    },
    {
      shape: 'cylinder',
      at: [-1.42, 0.08, 0.84],
      size: [0.1, 0.05, 0.1],
      color: COLORS.brass,
      metal: true,
    },
    {
      shape: 'cylinder',
      at: [1.42, 0.08, 0.84],
      size: [0.1, 0.05, 0.1],
      color: COLORS.brass,
      metal: true,
    },
  ];

  const { mode, goal } = level;
  if (mode === 'frame') {
    const rowList = parseRows(goal.rows);
    const cell = 0.28;
    const z0 = -((rowList.length - 1) * cell) / 2;
    rowList.forEach((w, r) => {
      list(w).forEach((c) => {
        solids.push(
          box(
            [-0.8 + c * cell, 0.07, z0 + r * cell],
            [cell * 0.92, 0.09, cell * 0.92],
            COLORS.tileTop,
          ),
        );
      });
    });
  } else if (mode === 'stamp') {
    const info = stampInfo(level, setup);
    const cell = 0.26;
    const bx = -0.35;
    const x0 = bx - ((info.boardW - 1) * cell) / 2;
    const z0 = -((info.boardH - 1) * cell) / 2;
    const bw = info.boardW * cell + 0.14;
    const bh = info.boardH * cell + 0.14;
    // Recessed wooden plaque tray + raised dark rim
    solids.push(box([bx, 0.05, 0], [bw, 0.06, bh], COLORS.boardWood));
    solids.push(box([bx, 0.09, -bh / 2 + 0.03], [bw, 0.06, 0.06], '#5c3c22'));
    solids.push(box([bx, 0.09, bh / 2 - 0.03], [bw, 0.06, 0.06], '#5c3c22'));
    solids.push(
      box([bx - bw / 2 + 0.03, 0.09, 0], [0.06, 0.06, bh], '#5c3c22'),
    );
    solids.push(
      box([bx + bw / 2 - 0.03, 0.09, 0], [0.06, 0.06, bh], '#5c3c22'),
    );
    // Empty grid cells matching 2D enamel recesses
    list(info.boardH).forEach((r) => {
      list(info.boardW).forEach((c) => {
        solids.push(
          box(
            [x0 + c * cell, 0.09, z0 + r * cell],
            [cell * 0.88, 0.02, cell * 0.88],
            COLORS.parchment,
          ),
        );
      });
    });
    // Brass ruler bar below plaque
    solids.push(
      box(
        [bx, 0.06, bh / 2 + 0.14],
        [info.boardW * cell, 0.04, 0.08],
        '#d6a43e',
        {
          metal: true,
        },
      ),
    );
    // Cream reference card & printing block stamp on right side
    solids.push(box([0.92, 0.05, 0], [0.84, 0.04, 1.18], COLORS.parchment));
    solids.push(
      box(
        [0.92, 0.13, -0.14],
        [info.blockW * 0.24, 0.12, info.blockH * 0.24],
        '#d6a43e',
        { metal: true },
      ),
    );
    solids.push(box([0.92, 0.24, -0.14], [0.12, 0.12, 0.12], COLORS.boardWood));
    const placed = Math.min(Number(setup.impressions ?? 0), info.capacity);
    list(placed).forEach((idx) => {
      const col = idx % info.cols;
      const row = Math.floor(idx / info.cols);
      solids.push(
        box(
          [
            x0 + (col * info.blockW + (info.blockW - 1) / 2) * cell,
            0.13,
            z0 + (row * info.blockH + (info.blockH - 1) / 2) * cell,
          ],
          [info.blockW * cell - 0.03, 0.08, info.blockH * cell - 0.03],
          info.fits ? COLORS.tileTop : COLORS.copperH,
        ),
      );
    });
  } else if (mode === 'rows') {
    const rVals = [Number(setup.top), Number(setup.mid), Number(setup.base)];
    const cell = 0.28;
    rVals.forEach((count, r) => {
      list(count).forEach((c) => {
        solids.push(
          box(
            [-0.85 + c * cell, 0.08, -0.3 + r * cell],
            [cell * 0.92, 0.1, cell * 0.92],
            r === 1 ? COLORS.tileWarm : COLORS.tileTop,
          ),
        );
      });
    });
  } else {
    const w = Number(setup.width ?? 4);
    const h = Number(setup.height ?? 3);
    const cell = 0.28;
    const x0 = -((w - 1) * cell) / 2;
    const z0 = -((h - 1) * cell) / 2;
    list(h).forEach((r) => {
      list(w).forEach((c) => {
        solids.push(
          box(
            [x0 + c * cell, 0.08, z0 + r * cell],
            [cell * 0.92, 0.1, cell * 0.92],
            COLORS.tileTop,
          ),
        );
      });
    });
    if (mode === 'reframe') {
      solids.push({
        shape: 'cylinder',
        at: [1.15, 0.28, -0.55],
        size: [0.22, 0.34, 0.22],
        color: solved ? '#ffd166' : '#c9d6e0',
        glow: solved ? 0.8 : 0.1,
      });
    }
  }

  return {
    solids,
    focus: [0, 0.1, 0],
    distance: 3.6,
    sky: '#d9f2f2',
  };
}
