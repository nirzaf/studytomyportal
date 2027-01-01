import React from 'react';
import type {
  CircuitLoad,
  CircuitMaterial,
  ScienceManipulativeProps,
} from './science-types';

const CONDUCTING_MATERIALS = new Set<CircuitMaterial>(['copper', 'steel']);

export interface CircuitEvaluation {
  readonly closed: boolean;
  readonly conducts: boolean;
  readonly lit: boolean;
  readonly brightness: 'off' | 'normal' | 'bright';
  readonly fault: string | null;
}

export function evaluateSeriesCircuit(input: {
  readonly cells: 1 | 2;
  readonly switchClosed: boolean;
  readonly testMaterial: CircuitMaterial;
}): CircuitEvaluation {
  const conducts = CONDUCTING_MATERIALS.has(input.testMaterial);
  if (!input.switchClosed) {
    return {
      closed: false,
      conducts,
      lit: false,
      brightness: 'off',
      fault: 'The switch is open, so there is a break in the circuit.',
    };
  }
  if (!conducts) {
    return {
      closed: false,
      conducts: false,
      lit: false,
      brightness: 'off',
      fault: `${input.testMaterial} is an electrical insulator and blocks current.`,
    };
  }
  return {
    closed: true,
    conducts: true,
    lit: true,
    brightness: input.cells === 2 ? 'bright' : 'normal',
    fault: null,
  };
}

export function CircuitBuilder({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'circuit-builder'>) {
  const cells =
    response?.cells === '2' ? 2 : response?.cells === '1' ? 1 : spec.cells;
  const switchClosed =
    response?.switchClosed !== undefined
      ? response.switchClosed === 'true'
      : spec.switchClosed;
  const load = (response?.load as CircuitLoad | undefined) ?? spec.load;
  const testMaterial =
    (response?.testMaterial as CircuitMaterial | undefined) ??
    spec.testMaterial;

  const evalResult = evaluateSeriesCircuit({
    cells,
    switchClosed,
    testMaterial,
  });

  const cx = viewport.x + 140;
  const cy = viewport.y + 80;
  const w = 780;
  const h = 320;

  return (
    <g id={`${idPrefix}-circuit-builder`}>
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
        x={cx}
        y={viewport.y + 44}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        Series Circuit Workbench ({cells} {cells === 1 ? 'cell' : 'cells'})
      </text>

      {/* Main circuit loop */}
      <rect
        x={cx}
        y={cy}
        width={w}
        height={h}
        rx="24"
        fill="none"
        stroke="#1e293b"
        strokeWidth="6"
      />

      {/* Cells on left edge */}
      <g transform={`translate(${cx - 28}, ${cy + 100})`}>
        <rect
          x="0"
          y="0"
          width="56"
          height="110"
          rx="8"
          fill="#0284c7"
          stroke="#0f172a"
          strokeWidth="2"
        />
        <text
          x="28"
          y="48"
          textAnchor="middle"
          fontSize="14"
          fontWeight="700"
          fill="#ffffff"
          fontFamily="system-ui, sans-serif"
        >
          {cells}×
        </text>
        <text
          x="28"
          y="72"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="#e0f2fe"
          fontFamily="system-ui, sans-serif"
        >
          Cell
        </text>
      </g>

      {/* Load (lamp or buzzer) on top edge */}
      <g transform={`translate(${cx + w / 2}, ${cy})`}>
        {evalResult.lit && (
          <circle
            cx="0"
            cy="0"
            r={evalResult.brightness === 'bright' ? 54 : 40}
            fill="#fef08a"
            opacity="0.7"
          />
        )}
        <circle
          cx="0"
          cy="0"
          r="30"
          fill={evalResult.lit ? '#facc15' : '#e2e8f0'}
          stroke="#0f172a"
          strokeWidth="3"
        />
        <text
          x="0"
          y="5"
          textAnchor="middle"
          fontSize="14"
          fontWeight="700"
          fill="#0f172a"
          fontFamily="system-ui, sans-serif"
        >
          {load === 'lamp' ? 'Lamp' : 'Buzzer'}
        </text>
      </g>

      {/* Test material slot on right edge */}
      <g transform={`translate(${cx + w - 58}, ${cy + 110})`}>
        <rect
          x="0"
          y="0"
          width="116"
          height="90"
          rx="10"
          fill={evalResult.conducts ? '#bbf7d0' : '#fee2e2'}
          stroke="#0f172a"
          strokeWidth="2.5"
        />
        <text
          x="58"
          y="38"
          textAnchor="middle"
          fontSize="14"
          fontWeight="700"
          fill="#0f172a"
          fontFamily="system-ui, sans-serif"
        >
          {testMaterial.toUpperCase()}
        </text>
        <text
          x="58"
          y="62"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill={evalResult.conducts ? '#166534' : '#991b1b'}
          fontFamily="system-ui, sans-serif"
        >
          {evalResult.conducts ? 'Conductor' : 'Insulator'}
        </text>
      </g>

      {/* Switch on bottom edge */}
      <g transform={`translate(${cx + w / 2 - 70}, ${cy + h - 22})`}>
        <rect
          x="0"
          y="0"
          width="140"
          height="44"
          rx="8"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="2"
        />
        <line
          x1="20"
          y1="22"
          x2="120"
          y2={switchClosed ? '22' : '4'}
          stroke={switchClosed ? '#16a34a' : '#dc2626'}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <text
          x="70"
          y="38"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="#334155"
          fontFamily="system-ui, sans-serif"
        >
          Switch: {switchClosed ? 'CLOSED' : 'OPEN'}
        </text>
      </g>

      <text
        x={cx}
        y={cy + h + 56}
        fontSize="16"
        fontWeight="700"
        fill={evalResult.lit ? '#15803d' : '#b91c1c'}
        fontFamily="system-ui, sans-serif"
      >
        {evalResult.lit
          ? `Circuit complete! ${load === 'lamp' ? 'Lamp lit' : 'Buzzer sounding'} (${evalResult.brightness}).`
          : evalResult.fault}
      </text>
    </g>
  );
}
