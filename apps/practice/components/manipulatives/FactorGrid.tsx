import React, { useState } from 'react';
import type { Rational } from '../../lib/curriculum/types';
import type { ManipulativeProps } from './types';

export function FactorGrid({
  spec,
  response,
  idPrefix,
  viewport,
  disabled,
  onChange,
  onSpecChange,
}: ManipulativeProps<'factor-grid'>) {
  const max = Math.max(1, Math.min(1000, Math.floor(spec.max)));
  const pageSize = 100;
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(max / pageSize);
  const startNum = page * pageSize + 1;
  const endNum = Math.min(max, (page + 1) * pageSize);

  const draftSelected =
    spec.mode !== 'explore' && response?.kind === 'list'
      ? response.values
          .filter((value) => value.d === 1)
          .map((value: Rational) => value.n)
      : spec.selected;
  const selectedSet = new Set(draftSelected);
  const cols = 10;
  const count = endNum - startNum + 1;
  const rows = Math.ceil(count / cols);
  const gridX = viewport.x + 48;
  const gridY = viewport.y + 72;
  const cellW = Math.min(64, (viewport.width - 280) / cols);
  const cellH = Math.min(42, (viewport.height - 140) / Math.max(1, rows));

  const toggleNumber = (num: number) => {
    if (disabled) return;
    const next = selectedSet.has(num)
      ? spec.selected.filter((n) => n !== num)
      : [...draftSelected, num].sort((a, b) => a - b);
    if (spec.mode === 'explore') {
      onSpecChange({ ...spec, selected: next });
    } else {
      onChange({
        kind: 'list',
        values: next.map((n) => ({ n, d: 1 })),
        ordered: true,
      });
    }
  };

  return (
    <g data-manipulative="factor-grid">
      <title id={`${idPrefix}-fg-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-fg-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + 24}
        y={viewport.y + 34}
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label} ({startNum}–{endNum})
      </text>
      {Array.from({ length: count }, (_, idx) => {
        const num = startNum + idx;
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const x = gridX + c * cellW;
        const y = gridY + r * cellH;
        const active = selectedSet.has(num);

        return (
          <g
            key={num}
            onClick={() => toggleNumber(num)}
            tabIndex={disabled ? undefined : 0}
            role="checkbox"
            aria-label={`Select ${num}`}
            aria-checked={active}
            onKeyDown={(e) => {
              if (!disabled && (e.key === ' ' || e.key === 'Enter')) {
                e.preventDefault();
                toggleNumber(num);
              }
            }}
          >
            <rect
              x={x + 2}
              y={y + 2}
              width={cellW - 4}
              height={cellH - 4}
              rx={6}
              fill={active ? '#245570' : '#FFFFFF'}
              stroke={active ? '#003049' : '#CBD5E1'}
              strokeWidth={active ? 2.2 : 1}
            />
            <text
              x={x + cellW / 2}
              y={y + cellH / 2 + 5}
              textAnchor="middle"
              fill={active ? '#FFFFFF' : '#1E293B'}
              fontSize={14}
              fontWeight={active ? 800 : 600}
              fontFamily="'IBM Plex Mono', monospace"
            >
              {num}
            </text>
          </g>
        );
      })}
      {totalPages > 1 && (
        <g>
          <text
            x={gridX + cols * cellW + 24}
            y={gridY + 24}
            fill="#5C5668"
            fontSize={14}
            fontWeight={600}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Page {page + 1} / {totalPages}
          </text>
          <g
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={gridX + cols * cellW + 24}
              y={gridY + 40}
              width={90}
              height={44}
              rx={8}
              fill="#F4EFDA"
              stroke="#CBD5E1"
            />
            <text
              x={gridX + cols * cellW + 69}
              y={gridY + 67}
              textAnchor="middle"
              fill="#2B2E44"
              fontSize={14}
              fontWeight={700}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              Prev
            </text>
          </g>
          <g
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x={gridX + cols * cellW + 124}
              y={gridY + 40}
              width={90}
              height={44}
              rx={8}
              fill="#F4EFDA"
              stroke="#CBD5E1"
            />
            <text
              x={gridX + cols * cellW + 169}
              y={gridY + 67}
              textAnchor="middle"
              fill="#2B2E44"
              fontSize={14}
              fontWeight={700}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              Next
            </text>
          </g>
        </g>
      )}
    </g>
  );
}
