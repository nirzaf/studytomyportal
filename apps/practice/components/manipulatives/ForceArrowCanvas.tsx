import React from 'react';
import type {
  ForceDirection,
  ForceKind,
  ScienceManipulativeProps,
} from './science-types';

export interface ForceVectorItem {
  readonly id: string;
  readonly force: ForceKind;
  readonly direction: ForceDirection;
  readonly magnitudeN: number;
}

export interface ForceBalanceResult {
  readonly netVerticalN: number;
  readonly netHorizontalN: number;
  readonly balanced: boolean;
}

export function evaluateForceBalance(
  forces: readonly ForceVectorItem[],
): ForceBalanceResult {
  let netVerticalN = 0;
  let netHorizontalN = 0;
  for (const item of forces) {
    const mag = Number.isFinite(item.magnitudeN) ? item.magnitudeN : 0;
    if (item.direction === 'up') netVerticalN += mag;
    else if (item.direction === 'down') netVerticalN -= mag;
    else if (item.direction === 'right') netHorizontalN += mag;
    else if (item.direction === 'left') netHorizontalN -= mag;
  }
  return {
    netVerticalN,
    netHorizontalN,
    balanced: netVerticalN === 0 && netHorizontalN === 0,
  };
}

const FORCE_COLOURS: Readonly<Record<ForceKind, string>> = {
  gravity: '#dc2626',
  normal: '#0284c7',
  applied: '#16a34a',
  friction: '#ea580c',
  'air-resistance': '#7c3aed',
  'water-resistance': '#0891b2',
  upthrust: '#0d9488',
};

export function ForceArrowCanvas({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'force-arrow-canvas'>) {
  const forces: ForceVectorItem[] = spec.forces.map((item) => {
    const dirOverride = response?.[`${item.id}:dir`] as
      ForceDirection | undefined;
    const magOverride = response?.[`${item.id}:mag`];
    const parsedMag =
      magOverride !== undefined && Number.isFinite(Number(magOverride))
        ? Number(magOverride)
        : item.magnitudeN;
    return {
      ...item,
      direction: dirOverride ?? item.direction,
      magnitudeN: parsedMag,
    };
  });

  const balance = evaluateForceBalance(forces);
  const cx = viewport.x + viewport.width / 2;
  const cy = viewport.y + viewport.height / 2;

  return (
    <g id={`${idPrefix}-force-canvas`}>
      <rect
        x={viewport.x}
        y={viewport.y}
        width={viewport.width}
        height={viewport.height}
        rx="16"
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth="2"
      />
      <text
        x={viewport.x + 40}
        y={viewport.y + 42}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        Force Diagram: {spec.scenario.replace('-', ' ')} (
        {balance.balanced ? 'Balanced' : 'Unbalanced'})
      </text>

      {spec.scenario === 'floating-boat' && (
        <rect
          x={viewport.x + 80}
          y={cy + 20}
          width={viewport.width - 160}
          height="140"
          rx="10"
          fill="#bae6fd"
        />
      )}
      {(spec.scenario === 'resting-book' ||
        spec.scenario === 'sliding-block') && (
        <line
          x1={viewport.x + 120}
          y1={cy + 46}
          x2={viewport.x + viewport.width - 120}
          y2={cy + 46}
          stroke="#475569"
          strokeWidth="6"
        />
      )}

      {/* Object */}
      <rect
        x={cx - 65}
        y={cy - 45}
        width="130"
        height="90"
        rx="12"
        fill="#fed7aa"
        stroke="#9a3412"
        strokeWidth="3"
      />
      <text
        x={cx}
        y={cy + 6}
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill="#7c2d12"
        fontFamily="system-ui, sans-serif"
      >
        Object
      </text>

      {forces.map((item) => {
        const len = Math.max(45, Math.min(150, item.magnitudeN * 10));
        const color = FORCE_COLOURS[item.force];
        const x1 =
          item.direction === 'left'
            ? cx - 68
            : item.direction === 'right'
              ? cx + 68
              : cx;
        const y1 =
          item.direction === 'up'
            ? cy - 48
            : item.direction === 'down'
              ? cy + 48
              : cy;
        const x2 =
          item.direction === 'left'
            ? x1 - len
            : item.direction === 'right'
              ? x1 + len
              : x1;
        const y2 =
          item.direction === 'up'
            ? y1 - len
            : item.direction === 'down'
              ? y1 + len
              : y1;

        const labelX =
          item.direction === 'left'
            ? x2 - 8
            : item.direction === 'right'
              ? x2 + 8
              : x2 + 14;
        const labelY =
          item.direction === 'up'
            ? y2 + 4
            : item.direction === 'down'
              ? y2 - 4
              : y2 - 12;
        const anchor =
          item.direction === 'left'
            ? 'end'
            : item.direction === 'right'
              ? 'start'
              : 'start';

        return (
          <g key={item.id}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={color}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx={x2} cy={y2} r="6" fill={color} />
            <text
              x={labelX}
              y={labelY}
              textAnchor={anchor}
              fontSize="14"
              fontWeight="700"
              fill={color}
              fontFamily="system-ui, sans-serif"
            >
              {item.force} ({item.magnitudeN} N)
            </text>
          </g>
        );
      })}
    </g>
  );
}
