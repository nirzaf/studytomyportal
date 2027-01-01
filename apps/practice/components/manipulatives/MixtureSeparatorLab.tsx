import React from 'react';
import type { ScienceManipulativeProps } from './science-types';

export type SeparationStep =
  'magnet' | 'sieve' | 'add-water' | 'filter-funnel' | 'evaporating-dish';

export const EXPECTED_SEPARATION_SEQUENCES: Readonly<
  Record<
    'iron-sand-salt' | 'sand-water' | 'salt-water' | 'pebbles-sand',
    readonly SeparationStep[]
  >
> = {
  'iron-sand-salt': [
    'magnet',
    'add-water',
    'filter-funnel',
    'evaporating-dish',
  ],
  'sand-water': ['filter-funnel'],
  'salt-water': ['evaporating-dish'],
  'pebbles-sand': ['sieve'],
};

export function evaluateSeparationSequence(
  mixture: keyof typeof EXPECTED_SEPARATION_SEQUENCES,
  steps: readonly SeparationStep[],
): {
  readonly complete: boolean;
  readonly expected: readonly SeparationStep[];
} {
  const expected = EXPECTED_SEPARATION_SEQUENCES[mixture];
  const complete =
    steps.length === expected.length &&
    expected.every((step, idx) => steps[idx] === step);
  return { complete, expected };
}

const STEP_LABELS: Readonly<Record<SeparationStep, string>> = {
  magnet: 'Magnet (attracts iron)',
  sieve: 'Sieve (separates sizes)',
  'add-water': 'Add water (dissolve salt)',
  'filter-funnel': 'Filter funnel (traps solid)',
  'evaporating-dish': 'Evaporating dish (recovers solute)',
};

export function MixtureSeparatorLab({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'mixture-separator-lab'>) {
  const steps = response?.steps
    ? (response.steps.split(',').filter(Boolean) as SeparationStep[])
    : spec.steps;
  const evaluation = evaluateSeparationSequence(spec.mixture, steps);

  const startX = viewport.x + 60;
  const startY = viewport.y + 90;

  return (
    <g id={`${idPrefix}-mixture-separator`}>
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
        x={startX}
        y={viewport.y + 44}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        Mixture Separator Workbench: {spec.mixture.replace(/-/g, ' + ')}
      </text>

      {steps.length === 0 ? (
        <text
          x={startX}
          y={startY + 40}
          fontSize="16"
          fill="#475569"
          fontFamily="system-ui, sans-serif"
        >
          No apparatus steps added yet. Choose separation steps in order.
        </text>
      ) : (
        steps.map((step, index) => {
          const x = startX + (index % 2) * 480;
          const y = startY + Math.floor(index / 2) * 120;
          return (
            <g key={`${step}-${index}`} transform={`translate(${x}, ${y})`}>
              <rect
                x="0"
                y="0"
                width="440"
                height="86"
                rx="12"
                fill="#ffffff"
                stroke="#0284c7"
                strokeWidth="2.5"
              />
              <text
                x="20"
                y="34"
                fontSize="16"
                fontWeight="700"
                fill="#0c4a6e"
                fontFamily="system-ui, sans-serif"
              >
                Step {index + 1}: {STEP_LABELS[step] ?? step}
              </text>
              <text
                x="20"
                y="62"
                fontSize="13"
                fill="#475569"
                fontFamily="system-ui, sans-serif"
              >
                Apparatus selected
              </text>
            </g>
          );
        })
      )}

      <text
        x={startX}
        y={viewport.y + viewport.height - 40}
        fontSize="16"
        fontWeight="700"
        fill={evaluation.complete ? '#15803d' : '#334155'}
        fontFamily="system-ui, sans-serif"
      >
        {evaluation.complete
          ? 'Mixture separated cleanly into pure components!'
          : `Steps chosen: ${steps.length} (target: ${evaluation.expected.length})`}
      </text>
    </g>
  );
}
