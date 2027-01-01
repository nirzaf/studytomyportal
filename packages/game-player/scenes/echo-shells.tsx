import { useState } from 'react';
import { crossGrid, gametes, type Genotype } from '@studytomy/game-engine/echo-shells';
import type { Model3D, Solid } from '../three-d/model';
import type { ModelProps, SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, useSvgId } from './grade7-kit';
import { place, stick, table } from './grade7-props';

const torus3 = (
  at: readonly [number, number, number],
  d: number,
  tube: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'torus', at, size: [d, tube, d], color, ...extra });

function ShellGlyph({
  x,
  y,
  g,
  size = 24,
  hideLetters,
}: {
  x: number;
  y: number;
  g: Genotype;
  size?: number;
  hideLetters?: boolean;
}) {
  const striped = g !== 'ss';
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle
        r={size}
        fill={striped ? '#1d5c63' : '#f4ede1'}
        stroke="#17383c"
        strokeWidth="2.5"
      />
      {striped && (
        <g stroke="#f4ede1" strokeWidth="3" strokeLinecap="round">
          <line
            x1={-size * 0.56}
            y1={-size * 0.5}
            x2={size * 0.56}
            y2={-size * 0.5}
          />
          <line
            x1={-size * 0.56}
            y1={size * 0.5}
            x2={size * 0.56}
            y2={size * 0.5}
          />
        </g>
      )}
      {!hideLetters && (
        <text
          y="5"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill={striped ? '#ffffff' : '#17383c'}
        >
          {g}
        </text>
      )}
    </g>
  );
}

/** Monochrome-safe allele header: solid square for dominant S, rounded circle for recessive s. */
function AlleleBadge({
  x,
  y,
  allele,
}: {
  x: number;
  y: number;
  allele: string;
}) {
  const dom = allele === 'S';
  return dom ? (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-16"
        y="-14"
        width="32"
        height="28"
        rx="4"
        fill="#1d5c63"
        stroke="#103236"
        strokeWidth="2"
      />
      <text
        y="5"
        textAnchor="middle"
        fontSize="14.5"
        fontWeight="800"
        fill="#ffffff"
      >
        S
      </text>
    </g>
  ) : (
    <g transform={`translate(${x} ${y})`}>
      <circle r="15" fill="#f4ede1" stroke="#17383c" strokeWidth="2.2" />
      <text
        y="5"
        textAnchor="middle"
        fontSize="14.5"
        fontWeight="800"
        fill="#17383c"
      >
        s
      </text>
    </g>
  );
}

function BandArc({
  cx,
  cy,
  r,
  quarters,
  colour,
  dashed,
  onPick,
}: {
  cx: number;
  cy: number;
  r: number;
  quarters: number;
  colour: string;
  dashed?: boolean;
  onPick?: (q: number) => void;
}) {
  return (
    <g>
      {[0, 1, 2, 3].map((q) => {
        const a0 = ((q * 90 - 86) * Math.PI) / 180;
        const a1 = (((q + 1) * 90 - 94) * Math.PI) / 180;
        const x1 = cx + r * Math.cos(a0);
        const y1 = cy + r * Math.sin(a0);
        const x2 = cx + r * Math.cos(a1);
        const y2 = cy + r * Math.sin(a1);
        const on = q < quarters;
        return (
          <path
            key={q}
            d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`}
            fill="none"
            stroke={on ? colour : '#cbd5d2'}
            strokeWidth={on ? 11 : 6}
            strokeLinecap="round"
            strokeDasharray={on && dashed ? '6 4' : undefined}
            className={onPick ? 'ls-game-touch' : undefined}
            onClick={onPick ? () => onPick(q + 1) : undefined}
          />
        );
      })}
    </g>
  );
}

function poolState(level: ModelProps['level'], setup: ModelProps['setup']) {
  const rowLabels: [string, string] =
    level.mode === 'crossings'
      ? [String(level.goal.r0), String(level.goal.r1)]
      : level.mode === 'bands'
        ? gametes(level.goal.left as Genotype)
        : gametes(setup.left as Genotype);
  const colLabels: [string, string] =
    level.mode === 'crossings'
      ? [String(level.goal.c0), String(level.goal.c1)]
      : level.mode === 'bands'
        ? gametes(level.goal.right as Genotype)
        : gametes(setup.right as Genotype);

  const cells: [Genotype, Genotype, Genotype, Genotype] =
    level.mode === 'crossings'
      ? [
          setup.tl as Genotype,
          setup.tr as Genotype,
          setup.bl as Genotype,
          setup.br as Genotype,
        ]
      : crossGrid(rowLabels, colLabels);

  const outerQ =
    level.mode === 'bands'
      ? Number(setup.striped)
      : level.mode === 'histories'
        ? Number(setup.forecast)
        : cells.filter((c) => c !== 'ss').length;
  const innerQ =
    level.mode === 'bands'
      ? Number(setup.mixed)
      : cells.filter((c) => c === 'Ss').length;

  return { rowLabels, colLabels, cells, outerQ, innerQ };
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('es');
  const [markingsOnly, setMarkingsOnly] = useState(
    Number(level.goal.hideLetters ?? 0) === 1,
  );
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';

  const { rowLabels, colLabels, cells, outerQ, innerQ } = poolState(
    level,
    setup,
  );
  const cellKeys = ['tl', 'tr', 'bl', 'br'] as const;

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f5eee2" />
          <stop offset="100%" stopColor="#e0d0b8" />
        </linearGradient>
        <linearGradient id={`${id}-pool`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d9ecea" />
          <stop offset="100%" stopColor="#b8dad6" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-sand)`} />
      {/* Tide-pool sandstone basin */}
      <Shadow dy={4} opacity={0.14}>
        <rect x="16" y="14" width="272" height="232" rx="18" />
      </Shadow>
      <rect
        x="16"
        y="14"
        width="272"
        height="232"
        rx="18"
        fill={`url(#${id}-pool)`}
        stroke="#1d5c63"
        strokeWidth="2.5"
      />

      {/* Explicit Column headers (square S vs circle s) */}
      {colLabels.map((lbl, ci) => (
        <AlleleBadge key={`c-${ci}`} x={122 + ci * 86} y={40} allele={lbl} />
      ))}
      {/* Explicit Row headers */}
      {rowLabels.map((lbl, ri) => (
        <AlleleBadge key={`r-${ri}`} x={48} y={108 + ri * 80} allele={lbl} />
      ))}

      {/* Support ripple paths */}
      {supported && (
        <g
          stroke="#1d5c63"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.55"
        >
          <line x1="66" y1="108" x2="250" y2="108" />
          <line x1="66" y1="188" x2="250" y2="188" />
          <line x1="122" y1="58" x2="122" y2="224" />
          <line x1="208" y1="58" x2="208" y2="224" />
        </g>
      )}

      {/* 2x2 Punnett Shell Chambers — clickable in Crossings mode */}
      {cells.map((g, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = 122 + col * 86;
        const cy = 108 + row * 80;
        const isCross = level.mode === 'crossings';
        return (
          <g
            key={i}
            className={isCross ? 'ls-game-touch' : undefined}
            onClick={
              isCross
                ? () => {
                    const order: Genotype[] = ['SS', 'Ss', 'ss'];
                    const next = order[(order.indexOf(g) + 1) % 3];
                    onSet(cellKeys[i], next);
                  }
                : undefined
            }
          >
            <rect
              x={cx - 38}
              y={cy - 34}
              width="76"
              height="68"
              rx="12"
              fill={solved ? '#dff2ea' : '#f9f5ee'}
              stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#4a7376'}
              strokeWidth="2.1"
            />
            <ShellGlyph
              x={cx}
              y={cy}
              g={g}
              size={23}
              hideLetters={
                markingsOnly && !solved && level.mode !== 'crossings'
              }
            />
          </g>
        );
      })}

      {/* Toggle markings vs letters */}
      <g className="ls-game-touch" onClick={() => setMarkingsOnly((v) => !v)}>
        <rect x="26" y="218" width="110" height="20" rx="10" fill="#17383c" />
        <text
          x="81"
          y="232"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill="#fff"
        >
          {markingsOnly ? 'See letters' : 'See markings'}
        </text>
      </g>

      {/* L7 past observation shelf */}
      {Number(level.goal.observedCount ?? 0) > 0 && (
        <Tab
          x={218}
          y={228}
          text="Past: 3 striped"
          fill="#fef3d6"
          color="#5e3b21"
          size={8.8}
          padding={3}
        />
      )}

      {/* Right Probability Band Dial */}
      <Shadow dy={4} opacity={0.14}>
        <rect x="302" y="14" width="162" height="232" rx="18" />
      </Shadow>
      <rect
        x="302"
        y="14"
        width="162"
        height="232"
        rx="18"
        fill="#fcfaf5"
        stroke="#1d5c63"
        strokeWidth="2.2"
      />
      <text
        x="383"
        y="38"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="800"
        fill="#17383c"
      >
        {level.mode === 'crossings' ? 'CHAMBER SUMMARY' : 'PROBABILITY BANDS'}
      </text>

      <BandArc
        cx={383}
        cy={118}
        r={54}
        quarters={outerQ}
        colour={solved ? '#1d6b3a' : '#1d5c63'}
        onPick={
          level.mode === 'bands'
            ? (q) => onSet('striped', q)
            : level.mode === 'histories'
              ? (q) => onSet('forecast', q)
              : undefined
        }
      />
      <BandArc
        cx={383}
        cy={118}
        r={35}
        quarters={innerQ}
        colour="#c97e38"
        dashed
        onPick={level.mode === 'bands' ? (q) => onSet('mixed', q) : undefined}
      />

      <text
        x="383"
        y="116"
        textAnchor="middle"
        fontSize="16"
        fontWeight="800"
        fill="#17383c"
      >
        {outerQ}/4
      </text>
      <text
        x="383"
        y="132"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fill="#4b7074"
      >
        striped
      </text>

      <text
        x="383"
        y="194"
        textAnchor="middle"
        fontSize="10"
        fontWeight="800"
        fill="#1d5c63"
      >
        Outer: {outerQ}/4 striped (SS, Ss)
      </text>
      <text
        x="383"
        y="211"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill="#9a5b1e"
      >
        Inner: {innerQ}/4 mixed (Ss)
      </text>
      {solved && level.id === 'echo-shells-l8' && (
        <Tab
          x={383}
          y={231}
          text={
            setup.right === 'SS' ? 'All striped (4/4)!' : 'Half striped (2/4)!'
          }
          fill="#dff2ea"
          color="#1d6b3a"
          size={9.5}
          padding={3.5}
        />
      )}
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const { rowLabels, colLabels, cells, outerQ, innerQ } = poolState(
    level,
    setup,
  );
  const solids: Solid[] = [
    ...table({
      width: 5.0,
      depth: 2.9,
      height: 0.8,
      top: '#e2d4be',
      legs: '#8c765a',
    }),
    // Sandy rock frame & turquoise water pool
    box3([-0.55, 0.88, 0.05], [2.68, 0.14, 2.52], '#cbb494', { rough: 0.92 }),
    box3([-0.42, 0.9, 0.15], [2.1, 0.14, 1.9], '#397b82', {
      clear: 0.3,
      rough: 0.12,
    }),
    stick([1.45, 0.8, -0.47], [1.45, 1.6, -0.47], 0.14, '#8c765a'),
    {
      shape: 'cylinder',
      at: [1.45, 1.62, -0.39],
      size: [1.62, 0.08, 1.62],
      turn: [0, 90],
      color: '#273f4b',
    },
    ball3([1.45, 1.62, -0.304], 0.115, solved ? '#4cdda4' : '#fff6da'),
  ];
  // Four visibly separated quarters on each dial. Preserve the learner's
  // prediction even if a different outcome follows from the parent shells.
  function band(radius: number, fraction: number, color: string) {
    const point = (q: number): [number, number, number] => [
      1.45 + radius * Math.sin((q * Math.PI) / 2),
      1.62 + radius * Math.cos((q * Math.PI) / 2),
      -0.318,
    ];
    for (let q = 0; q < 4; q++) {
      for (let segment = 0; segment < 8; segment++) {
        const from = q + 0.069 + segment * 0.108;
        solids.push(
          stick(
            point(from),
            point(from + 0.108),
            0.136,
            q < fraction ? color : '#91a9af',
          ),
        );
      }
    }
  }
  band(0.669, outerQ, '#3cdec4');
  band(0.399, innerQ, '#ffb555');
  // Distinct square S pillars vs round s pebbles for column parent labels
  colLabels.forEach((lbl, i) => {
    const cx = -0.84 + i * 0.86;
    solids.push(
      lbl === 'S'
        ? box3([cx, 1.14, -1.04], [0.24, 0.3, 0.24], '#1d5c63')
        : ball3([cx, 1.12, -1.04], 0.26, '#f4ede1'),
    );
  });
  // Distinct square S pillars vs round s pebbles for row parent labels
  rowLabels.forEach((lbl, i) => {
    const rz = -0.26 + i * 0.86;
    solids.push(
      lbl === 'S'
        ? box3([-1.66, 1.14, rz], [0.24, 0.3, 0.24], '#1d5c63')
        : ball3([-1.66, 1.12, rz], 0.26, '#f4ede1'),
    );
  });
  cells.forEach((g, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const striped = g !== 'ss';
    const cx = -0.84 + col * 0.86;
    const cz = -0.26 + row * 0.86;
    solids.push(
      ball3([cx, 1.18, cz], 0.56, striped ? '#1d5c63' : '#f4ede1', {
        rough: 0.32,
      }),
    );
    for (const [j, allele] of [...g].entries()) {
      const p: [number, number, number] = [
        cx + (j ? 0.104 : -0.104),
        1.472,
        cz,
      ];
      solids.push(
        allele === 'S'
          ? box3(p, [0.142, 0.136, 0.142], '#0c4c57')
          : ball3(p, 0.152, '#fffcf4'),
      );
    }
    if (striped) {
      solids.push(torus3([cx, 1.18, cz], 0.61, 0.055, '#f4ede1'));
    }
  });
  return {
    // Face the initial camera squarely so distances are comparable on both sides.
    solids: place(solids, [0, 0, 0], 25),
    focus: [0, 0.91, 0],
    distance: 5.29,
    lighting: 'day',
    sky: '#d9ecef',
    horizon: '#f4ede1',
    lamps: [
      { at: [-1.2, 2.6, 1.3], color: '#fff8eb', power: 1.9, reach: 7 },
      { at: [1.4, 2.2, 0.8], color: '#c4edf0', power: 1.1, reach: 6 },
    ],
  };
}
