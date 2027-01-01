import { agree } from '@studytomy/game-engine/words';
import { honeyLabels } from '@studytomy/game-engine/honeycomb-works';
import type { Model3D } from '../three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Room } from './backdrops';
import { bee, place } from './cast-3d';
import { bench, clamp } from './physics-kit';
import { flower, lawn, sign } from './set-3d';

const amber = '#f2b01e';
const deep = '#b54708';
const cream = '#fff7e0';

function hexPoints(cx: number, cy: number, r: number) {
  return list(6)
    .map((i) => {
      const angle = (Math.PI / 3) * i + Math.PI / 6;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    })
    .join(' ');
}

/** One honey frame: a wooden border holding b hexagonal cells. */
function Frame({
  x,
  y,
  cells,
  w,
  h,
}: {
  x: number;
  y: number;
  cells: number;
  w: number;
  h: number;
}) {
  const cols = Math.ceil(Math.sqrt(Math.max(cells, 1)));
  const rows = Math.ceil(Math.max(cells, 1) / cols);
  const inW = w - 14;
  const inH = h - 14;
  const r = Math.min(16, inW / (cols * 1.85), inH / (rows * 2.1));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#8a5a2b" />
      <rect
        x={x + 4}
        y={y + 4}
        width={w - 8}
        height={h - 8}
        rx="4"
        fill={cream}
      />
      <g data-count="cell">
        {list(Math.min(cells, 12)).map((i) => {
          const cx = x + 7 + ((i % cols) + 0.5) * (inW / cols);
          const cy = y + 7 + (Math.floor(i / cols) + 0.5) * (inH / rows);
          return (
            <polygon
              key={i}
              points={hexPoints(cx, cy, r)}
              fill={amber}
              stroke={deep}
              strokeWidth="1.5"
            />
          );
        })}
      </g>
    </g>
  );
}

interface Pot {
  x: number;
  y: number;
  dots: number;
  /** Fewer pots are drawn larger, so their contents are easy to count. */
  s: number;
}

function Jar({ x, y, dots, s }: Pot) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-16" y="-34" width="32" height="10" rx="3" fill={deep} />
      <path
        d="M-13-24h26v34a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z"
        fill="#ffe9a8"
        stroke={deep}
        strokeWidth="2.5"
      />
      <g data-count="cell">
        {list(Math.min(dots, 12)).map((i) => (
          <circle
            key={i}
            cx={-8 + (i % 3) * 8}
            cy={12 - Math.floor(i / 3) * 9}
            r="3.2"
            fill={amber}
            stroke={deep}
            strokeWidth="0.8"
          />
        ))}
      </g>
    </g>
  );
}

function Bowl({ x, y, dots, s }: Pot) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-24-8h48a24 18 0 0 1-48 0z"
        fill="#c94f30"
        stroke="#7c2d12"
        strokeWidth="2.5"
      />
      <rect
        x="-26"
        y="-14"
        width="52"
        height="7"
        rx="3"
        fill="#e8e3d5"
        stroke="#7c2d12"
        strokeWidth="1.5"
      />
      <g data-count="cell">
        {list(Math.min(dots, 12)).map((i) => (
          <circle
            key={i}
            cx={-15 + (i % 5) * 7.5}
            cy={-18 - Math.floor(i / 5) * 7}
            r="3"
            fill={amber}
            stroke={deep}
            strokeWidth="0.8"
          />
        ))}
      </g>
    </g>
  );
}

function Bee({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-4" cy="-12" rx="12" ry="7" fill="#cfe8f5" opacity="0.85" />
      <ellipse cx="10" cy="-12" rx="10" ry="6" fill="#cfe8f5" opacity="0.85" />
      <ellipse rx="18" ry="13" fill={amber} stroke={ink} strokeWidth="2" />
      <path d="M-6-12v24M4-13v26" stroke={ink} strokeWidth="5" />
      <circle cx="14" cy="-3" r="2.5" fill={ink} />
      <Label x={0} y={32} size={15}>
        Mira’s bee
      </Label>
    </g>
  );
}

function GroupGrid({
  groups,
  per,
  kind,
}: {
  groups: number;
  per: number;
  kind: 'frames' | 'jars' | 'bowls';
}) {
  const shown = Math.min(Math.max(groups, 0), 12);
  const cols = shown <= 4 ? Math.max(shown, 1) : shown <= 8 ? 4 : 6;
  const rows = Math.ceil(Math.max(shown, 1) / cols);
  const cellW = 380 / cols;
  const cellH = 150 / rows;
  const s = Math.min(1.9, (cellW - 6) / 54, (cellH - 4) / 58);
  return (
    <>
      <g data-count="group">
        {list(shown).map((i) => {
          const x = 50 + (i % cols) * cellW;
          const y = 58 + Math.floor(i / cols) * cellH;
          if (kind === 'frames')
            return (
              <Frame
                key={i}
                x={x + 4}
                y={y}
                cells={per}
                w={cellW - 8}
                h={cellH - 10}
              />
            );
          if (kind === 'jars')
            return (
              <Jar
                key={i}
                x={x + cellW / 2}
                y={y + cellH / 2 + 6 * s}
                dots={per}
                s={s}
              />
            );
          return (
            <Bowl
              key={i}
              x={x + cellW / 2}
              y={y + cellH / 2 + 10 * s}
              dots={per}
              s={s}
            />
          );
        })}
      </g>
      {shown === 0 && (
        <Label x={240} y={140} size={17}>
          Nothing here yet
        </Label>
      )}
    </>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'design-frames') {
    return (
      <>
        <Room look="hive" floor={260} />
        <Label x={125} y={32} size={17}>
          {agree(`Set A: ${setup.framesA} frames of ${setup.perA}`)}
        </Label>
        <Label x={355} y={32} size={17}>
          {agree(`Set B: ${setup.framesB} frames of ${setup.perB}`)}
        </Label>
        <g transform="translate(-20 26) scale(0.58)">
          <GroupGrid
            groups={Number(setup.framesA)}
            per={Number(setup.perA)}
            kind="frames"
          />
        </g>
        <g transform="translate(220 26) scale(0.58)">
          <GroupGrid
            groups={Number(setup.framesB)}
            per={Number(setup.perB)}
            kind="frames"
          />
        </g>
        <path
          d="M240 48v168"
          stroke={deep}
          strokeWidth="3"
          strokeDasharray="8 7"
        />
        <Label x={240} y={242} size={16}>
          {tested
            ? 'Each set should make 24 cells'
            : 'Design two ways to make 24'}
        </Label>
      </>
    );
  }
  const a = Number(setup.a);
  const b = Number(setup.b);
  const [aLabel, bLabel] = honeyLabels(level);
  const kind =
    level.mode === 'frames'
      ? 'frames'
      : level.mode === 'jars'
        ? 'jars'
        : 'bowls';
  return (
    <>
      <Room look="hive" floor={260} />
      <rect
        x="34"
        y="46"
        width="412"
        height="168"
        rx="12"
        fill="#ffedb8"
        stroke={deep}
        strokeWidth="3"
      />
      <GroupGrid groups={a} per={b} kind={kind} />
      <Label x={220} y={32} size={17}>
        {`${a} × ${b} — ${aLabel.toLowerCase()}, ${b} in each`}
      </Label>
      <Bee x={436} y={196} />
      <Label x={220} y={242} size={16}>
        {tested
          ? `Your total is ${setup.total} (${bLabel.toLowerCase()}: ${b})`
          : `Needed total: ${level.goal.total}`}
      </Label>
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const b = bench();
  const { solids, box, disc, ball } = b;
  lawn(b, 6, 3.8);
  // Two hives, flowers and Mira's bee.
  for (const x of [-2.55, 2.55]) {
    for (let i = 0; i < 3; i++)
      box(
        x,
        0.3 + i * 0.36,
        -1.35,
        0.8,
        0.34,
        0.7,
        i % 2 ? '#f0c365' : '#dda032',
      );
    box(x, 1.32, -1.35, 0.94, 0.1, 0.84, '#8a5a2b');
    box(x, 0.2, -0.99, 0.34, 0.07, 0.03, '#4a2f16');
    for (const z of [-1.6, -1.1]) box(x, 0.07, z, 0.7, 0.14, 0.1, '#8a5a2b');
  }
  [-2.7, -2.3, 1.7, 2.1].forEach((x, i) =>
    flower(
      b,
      x,
      1.45 - (i % 2) * 0.25,
      ['#e2603f', '#fff3e0', '#c0397a', '#ffd45c'][i],
    ),
  );
  solids.push(...place(bee(), [2.5, 1.35, 0.6], 0.55, -28));

  const design = level.mode === 'design-frames';
  const kind =
    design || level.mode === 'frames'
      ? 'frames'
      : level.mode === 'jars'
        ? 'jars'
        : 'bowls';
  const sets = design
    ? ([
        [setup.framesA, setup.perA, -1.08, 2],
        [setup.framesB, setup.perB, 1.08, 2],
      ] as const)
    : ([[setup.a, setup.b, 0, 4.1]] as const);
  // The display rack stands behind everything that is counted.
  box(0, 1.22, -0.72, 4.5, 2.3, 0.06, '#ffedb8');
  box(0, 1.22, -0.77, 4.66, 2.46, 0.06, '#b45309');
  if (design) box(0, 1.22, -0.68, 0.04, 2.2, 0.04, '#b45309');

  for (const [groupsRaw, perRaw, centre, width] of sets) {
    const groups = clamp(Math.round(Number(groupsRaw)) || 0, 0, 12);
    const per = clamp(Math.round(Number(perRaw)) || 0, 0, 12);
    const columns = groups <= 4 ? Math.max(groups, 1) : groups <= 8 ? 4 : 6;
    const rows = Math.ceil(Math.max(groups, 1) / columns);
    const cellW = width / columns;
    const cellH = 2.1 / rows;
    if (kind !== 'frames')
      for (let row = 0; row < rows; row++)
        box(0, 2.27 - (row + 1) * cellH, -0.4, 4.4, 0.06, 0.6, '#8a5a2b');
    for (let i = 0; i < groups; i++) {
      const x = centre - width / 2 + ((i % columns) + 0.5) * cellW;
      const foot = 2.3 - (Math.floor(i / columns) + 1) * cellH;
      if (kind === 'frames') {
        const w = Math.min(cellW - 0.1, 1.3);
        const h = Math.min(cellH - 0.1, 1.3);
        const y = foot + cellH / 2;
        box(x, y, -0.62, w, h, 0.1, '#8a5a2b');
        box(x, y, -0.58, w - 0.1, h - 0.1, 0.08, '#fff6dd');
        // Six-sided cells in the same rows and columns as the flat picture.
        const across = Math.ceil(Math.sqrt(per));
        const down = Math.ceil(per / across);
        const inW = w - 0.14;
        const inH = h - 0.14;
        const size = Math.min(0.34, (inW / across) * 1.05, (inH / down) * 0.94);
        for (let j = 0; j < per; j++)
          disc(
            x - inW / 2 + ((j % across) + 0.5) * (inW / across),
            y + inH / 2 - (Math.floor(j / across) + 0.5) * (inH / down),
            -0.52,
            size,
            0.1,
            size,
            amber,
            { sides: 6, turn: [0, 90], rough: 0.3 },
          );
        continue;
      }
      const s = Math.min(1.5, (cellW - 0.05) / 0.62, (cellH - 0.12) / 0.86);
      const drop = 0.115 * s;
      if (kind === 'jars') {
        disc(x, foot + 0.34 * s, -0.4, 0.5 * s, 0.6 * s, 0.5 * s, '#fff3cf', {
          clear: 0.72,
          rough: 0.05,
          castShadow: false,
        });
        disc(x, foot + 0.68 * s, -0.4, 0.46 * s, 0.1 * s, 0.46 * s, '#b45309');
      } else {
        disc(x, foot + 0.2 * s, -0.4, 0.34 * s, 0.3 * s, 0.34 * s, '#c94f30', {
          taper: 1.75,
        });
        disc(x, foot + 0.36 * s, -0.4, 0.64 * s, 0.05 * s, 0.64 * s, '#f3ead6');
      }
      for (let j = 0; j < per; j++) {
        const columns3 = kind === 'jars' ? 3 : 4;
        ball(
          x + ((j % columns3) - (columns3 - 1) / 2) * 0.13 * s,
          foot +
            (kind === 'jars' ? 0.12 : 0.43) * s +
            Math.floor(j / columns3) * drop * 1.08,
          -0.4 + 0.12 * s,
          drop,
          drop,
          drop,
          amber,
          { rough: 0.25 },
        );
      }
    }
  }
  sign(
    b,
    [0, 2.74, -0.72],
    [4.1, 0.38],
    design
      ? `${setup.framesA} × ${setup.perA}   and   ${setup.framesB} × ${setup.perB}`
      : `Your groups: ${setup.a} × ${setup.b}. Needed: ${level.goal.total}`,
    { letters: 0.23 },
  );
  return {
    solids,
    focus: [0, 1.15, 0],
    distance: 6.6,
    sky: '#a9dbf5',
    horizon: '#fff3cf',
    lighting: 'day',
    sun: [1.4, 3.4, 4.6],
    shadowSpan: 3.6,
  };
}
