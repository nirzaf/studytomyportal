import { minus } from '@studytomy/game-engine/words';
import { useId, type PointerEvent } from 'react';
import {
  appliedLine,
  clipLine,
  equation,
  references,
  targets,
  type Line,
  type Point,
} from '@studytomy/game-engine/meridian-relay';
import type { Model3D, Solid } from '../three-d/model';
import { type SceneProps, type ModelProps } from '../scene-kit';

const navy = '#082d47',
  teal = '#40e2d0',
  gold = '#f5c66c',
  violet = '#c6a9ff';
const grid = Array.from({ length: 13 }, (_, i) => i - 6);
const project = ([x, y]: Point) => [264 + x * 30, 225 - y * 30] as const;
const path = (line: Line) => {
  const [a, b] = clipLine(line).map(project);
  return 'M' + a.join(' ') + 'L' + b.join(' ');
};

/** The spot beside a marker that is furthest from every line on the map. */
function clearSpot([px, py]: Point, lines: readonly Line[]) {
  let best: readonly [number, number] = [22, -18];
  let widest = -1;
  for (let turn = 0; turn < 16; turn++) {
    const angle = (turn * Math.PI) / 8 - Math.PI / 4;
    const spot = [Math.cos(angle) * 27, Math.sin(angle) * 27] as const;
    const [x, y] = [px + spot[0] / 30, py - spot[1] / 30];
    if (Math.max(Math.abs(x), Math.abs(y)) > 5.6) continue;
    const gap = Math.min(
      ...lines.map(([m, b]) => Math.abs(m * x - y + b) / Math.hypot(m, 1)),
    );
    // Half a square is clear enough: prefer the usual place, up and right.
    if (gap > widest + 0.01 && widest < 0.5) [best, widest] = [spot, gap];
  }
  return best;
}

export function Scene({ level, setup, outcome, onSet, readOnly }: SceneProps) {
  const id = useId();
  const solved = outcome === 'solved';
  const line = appliedLine(setup),
    pts =
      level.mode === 'junction' && !solved
        ? [targets(level)[0]]
        : targets(level),
    refs = references(level);
  const bHandle = project([0, line[1]]);
  const slopeX = Math.abs(line[0] + line[1]) <= 6 ? 1 : -1;
  const slopeHandle = project([slopeX, line[0] * slopeX + line[1]]);
  function drag(
    e: PointerEvent<SVGCircleElement>,
    key: 'b' | 'm',
    initial = false,
  ) {
    if (
      readOnly ||
      solved ||
      (!initial && !e.currentTarget.hasPointerCapture(e.pointerId))
    )
      return;
    const svg = e.currentTarget.ownerSVGElement;
    const transform = svg?.getScreenCTM();
    if (!transform) return;
    if (initial) e.currentTarget.setPointerCapture(e.pointerId);
    const xy = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      transform.inverse(),
    );
    const y = Math.round((225 - xy.y) / 30);
    const next =
      key === 'b'
        ? Math.max(-6, Math.min(6, y))
        : Math.max(-4, Math.min(4, (y - line[1]) / slopeX));
    onSet(key, next);
  }
  return (
    <g className="meridian-scene">
      <defs>
        <linearGradient id={id + 'sea'} x2="1" y2="1">
          <stop stopColor="#173f58" />
          <stop offset="1" stopColor="#071b30" />
        </linearGradient>
        <clipPath id={id + 'map'}>
          <rect x="84" y="45" width="360" height="360" rx="2" />
        </clipPath>
        <linearGradient id={id + 'bg'}>
          <stop stopColor="#183e57" />
          <stop offset="1" stopColor={navy} />
        </linearGradient>
      </defs>
      <rect
        x="40"
        width="440"
        height="450"
        rx="14"
        fill={'url(#' + id + 'sea)'}
      />
      <path
        d="M40 110Q80 165 52 260T73 450H40ZM480 21Q440 115 460 184T435 450H480Z"
        fill="#28636a"
        opacity=".38"
      />
      <rect
        x="63"
        y="24"
        width="402"
        height="402"
        rx="10"
        fill="#776348"
        stroke={gold}
        strokeWidth="2"
      />
      <rect x="73" y="34" width="382" height="382" rx="5" fill="#102d40" />
      <g clipPath={'url(#' + id + 'map)'}>
        <rect
          x="84"
          y="45"
          width="360"
          height="360"
          fill={'url(#' + id + 'bg)'}
        />
        <path
          d="M84 96L142 45H84ZM84 345Q127 294 157 319T197 405H84ZM444 45V131Q397 106 379 45Z"
          fill="#235c60"
          opacity=".8"
        />
        {grid.map((i) => (
          <g
            key={i}
            stroke={i === 0 ? '#aac3ca' : '#527487'}
            strokeOpacity={i === 0 ? 0.94 : 0.45}
            strokeWidth={i === 0 ? 2 : 1}
          >
            <line x1={264 + i * 30} y1="45" x2={264 + i * 30} y2="405" />
            <line x1="84" y1={225 - i * 30} x2="444" y2={225 - i * 30} />
          </g>
        ))}
        {refs.map((r, i) => (
          <path
            key={i}
            d={path(r)}
            stroke={i === 0 ? gold : violet}
            strokeWidth="4"
            fill="none"
            strokeDasharray={i === 0 ? '12 7' : '3 6'}
            strokeLinecap="round"
          />
        ))}
        <path
          d={path(line)}
          stroke={teal}
          opacity=".18"
          strokeWidth="15"
          fill="none"
        />
        <path
          d={path(line)}
          stroke={teal}
          strokeWidth={solved ? 5 : 4}
          fill="none"
          strokeLinecap="round"
          className={solved ? 'meridian-restored' : undefined}
        />
        {pts.map((p, i) => {
          const [x, y] = project(p);
          const [nameX, nameY] = clearSpot(p, [line, ...refs]);
          return (
            <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
              <circle r="14" fill="#102d40" stroke={gold} strokeWidth="2" />
              <circle r="8" fill={solved ? teal : gold} />
              <path d="M0-8V8M-8 0H8" stroke="#102d40" strokeWidth="2" />
              <text
                x={nameX}
                y={nameY + 5.5}
                textAnchor="middle"
                fill="#fff4cc"
                fontSize="16"
                fontWeight="700"
                stroke={navy}
                strokeWidth="3"
                paintOrder="stroke"
              >
                {i === 0 ? 'A' : level.mode === 'junction' ? 'J' : 'B'}
              </text>
            </g>
          );
        })}
      </g>
      {grid
        .filter((i) => i % 2 === 0)
        .map((i) => (
          <g key={i} fill="#f7e8c7" fontSize="15" fontWeight="700">
            <text x={264 + i * 30} y="419" textAnchor="middle">
              {minus(i)}
            </text>
            <text x="80" y={229 - i * 30} textAnchor="end">
              {minus(i)}
            </text>
          </g>
        ))}
      {/* Each letter stands at the end of its own axis, away from the numbers. */}
      <text x="447" y="229" fill="#f7e8c7" fontSize="13" fontWeight="700">
        x
      </text>
      <text
        x="264"
        y="41"
        textAnchor="middle"
        fill="#f7e8c7"
        fontSize="13"
        fontWeight="700"
      >
        y
      </text>
      {!readOnly && !solved && (
        <g>
          <circle
            cx={bHandle[0]}
            cy={bHandle[1]}
            r="14"
            stroke="#fff"
            strokeWidth="2"
            fill="#007072"
            style={{ touchAction: 'none', cursor: 'ns-resize' }}
            onPointerDown={(e) => drag(e, 'b', true)}
            onPointerMove={(e) => drag(e, 'b')}
          />
          <circle
            cx={slopeHandle[0]}
            cy={slopeHandle[1]}
            r="13"
            stroke="#fff"
            strokeWidth="2"
            fill="#007072"
            style={{ touchAction: 'none', cursor: 'ns-resize' }}
            onPointerDown={(e) => drag(e, 'm', true)}
            onPointerMove={(e) => drag(e, 'm')}
          />
        </g>
      )}
      <text
        x="264"
        y="19"
        fill="#e2f6f5"
        textAnchor="middle"
        fontSize="15"
        fontWeight="700"
      >
        {equation(line)}
      </text>
      <text
        x="264"
        y="442"
        fill={solved ? teal : '#f7e8c7'}
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
      >
        {solved ? 'RELAY CONNECTED' : 'MERIDIAN SURVEY'}
      </text>
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solids: Solid[] = [
    {
      shape: 'box',
      at: [0, -0.28, 0],
      size: [6.4, 0.42, 6.4],
      color: '#93754f',
      metal: true,
    },
    {
      shape: 'box',
      at: [0, -0.08, 0],
      size: [6.08, 0.1, 6.08],
      color: '#173b53',
    },
  ];
  for (const i of grid) {
    solids.push(
      {
        shape: 'box',
        at: [i * 0.5, 0, 0],
        size: [i === 0 ? 0.025 : 0.009, 0.014, 6],
        color: i === 0 ? '#afc3c8' : '#47687b',
      },
      {
        shape: 'box',
        at: [0, 0, -i * 0.5],
        size: [6, 0.014, i === 0 ? 0.025 : 0.009],
        color: i === 0 ? '#afc3c8' : '#47687b',
      },
    );
  }
  const rails = [
    ...references(level).map((r, i) => ({
      r,
      color: i === 0 ? gold : violet,
      live: false,
    })),
    { r: appliedLine(setup), color: teal, live: true },
  ];
  for (const { r, color, live } of rails) {
    const [a, b] = clipLine(r),
      dx = (b[0] - a[0]) * 0.5,
      dz = -(b[1] - a[1]) * 0.5;
    solids.push({
      shape: 'box',
      at: [(a[0] + b[0]) * 0.25, live ? 0.075 : 0.035, -(a[1] + b[1]) * 0.25],
      size: [Math.hypot(dx, dz), live ? 0.04 : 0.025, live ? 0.055 : 0.036],
      color,
      turn: [(-Math.atan2(dz, dx) * 180) / Math.PI, 0],
      glow: live ? (outcome === 'solved' ? 0.55 : 0.2) : 0.12,
    });
  }
  for (const [x, y] of level.mode === 'junction' && outcome !== 'solved'
    ? [targets(level)[0]]
    : targets(level)) {
    const at = [x * 0.5, 0, -y * 0.5] as const;
    solids.push(
      {
        shape: 'cylinder',
        at: [at[0], 0.06, at[2]],
        size: [0.22, 0.12, 0.22],
        color: '#8c673d',
        metal: true,
      },
      {
        shape: 'cylinder',
        at: [at[0], 0.25, at[2]],
        size: [0.09, 0.36, 0.09],
        color: '#f4d181',
        metal: true,
      },
      {
        shape: 'sphere',
        at: [at[0], 0.48, at[2]],
        size: [0.18, 0.18, 0.18],
        color: outcome === 'solved' ? teal : gold,
        glow: 0.38,
      },
    );
  }
  for (const x of [-3.11, 3.11])
    for (const z of [-3.11, 3.11]) {
      solids.push({
        shape: 'cylinder',
        at: [x, 0.06, z],
        size: [0.16, 0.14, 0.16],
        color: gold,
        metal: true,
      });
    }
  return {
    solids,
    focus: [0, 0, 0],
    distance: 8.8,
    sky: '#102638',
    horizon: '#345461',
    lighting: 'studio',
    shadowSpan: 4,
  };
}
