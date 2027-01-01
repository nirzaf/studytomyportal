import React from 'react';
import type { ManipulativeProps } from './types';

export function SequenceStrip({
  spec,
  idPrefix,
  viewport,
}: ManipulativeProps<'sequence'>) {
  const count = Math.max(1, spec.terms.length);
  const padX = 48;
  const cardW = Math.min(140, (viewport.width - padX * 2) / count - 16);
  const gap = 16;
  const startX =
    viewport.x + (viewport.width - (count * cardW + (count - 1) * gap)) / 2;
  const cardY = viewport.y + 180;
  const cardH = 88;

  // Compute common step from any two adjacent non-null terms
  let step: number | null = null;
  for (let i = 0; i < spec.terms.length - 1; i += 1) {
    const a = spec.terms[i];
    const b = spec.terms[i + 1];
    if (a !== null && b !== null) {
      step = b - a;
      break;
    }
  }

  return (
    <g data-manipulative="sequence">
      <title id={`${idPrefix}-seq-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-seq-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + 24}
        y={viewport.y + 34}
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label}
      </text>
      {spec.terms.map((term, idx) => {
        const cx = startX + idx * (cardW + gap);
        const isNull = term === null;
        return (
          <g key={idx}>
            <rect
              x={cx}
              y={cardY}
              width={cardW}
              height={cardH}
              rx={12}
              fill={isNull ? '#FEF3C7' : '#FFFFFF'}
              stroke={isNull ? '#D97706' : '#245570'}
              strokeWidth={2.5}
            />
            <text
              x={cx + cardW / 2}
              y={cardY + 54}
              textAnchor="middle"
              fill={isNull ? '#B45309' : '#2B2E44'}
              fontSize={28}
              fontWeight={800}
              fontFamily="'IBM Plex Mono', monospace"
            >
              {isNull ? '□' : term}
            </text>
            <text
              x={cx + cardW / 2}
              y={cardY + cardH + 26}
              textAnchor="middle"
              fill="#64748B"
              fontSize={13}
              fontWeight={600}
              fontFamily="'IBM Plex Mono', monospace"
            >
              Term {idx + 1}
            </text>
            {spec.showJumps && idx < spec.terms.length - 1 && (
              <g>
                <path
                  d={`M ${cx + cardW * 0.7} ${cardY - 8} Q ${cx + cardW + gap / 2} ${cardY - 64} ${cx + cardW + gap + cardW * 0.3} ${cardY - 8}`}
                  fill="none"
                  stroke="#059669"
                  strokeWidth={2.5}
                />
                {spec.showAnswer && step !== null && (
                  <text
                    x={cx + cardW + gap / 2}
                    y={cardY - 46}
                    textAnchor="middle"
                    fill="#059669"
                    fontSize={16}
                    fontWeight={800}
                    fontFamily="'IBM Plex Mono', monospace"
                  >
                    {step >= 0 ? `+${step}` : String(step)}
                  </text>
                )}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
