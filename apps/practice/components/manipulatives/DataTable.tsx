import React from 'react';
import { formatRationalDisplay } from '../../lib/math/rational';
import type { ManipulativeProps } from './types';

export function DataTable({
  spec,
  response,
  idPrefix,
  viewport,
  disabled,
  onChange,
}: ManipulativeProps<'table'>) {
  const { rowLabels, columnLabels, cells, rowTotals, columnTotals } = spec.data;
  const cols = columnLabels.length + 2;
  const rows = rowLabels.length + 2;
  const left = viewport.x + 48;
  const top = viewport.y + 72;
  const tableW = viewport.width - 96;
  const colW = tableW / Math.max(1, cols);
  const rowH = Math.min(54, (viewport.height - 120) / Math.max(1, rows));
  const editableSet = new Set(spec.editableCells.map((p) => `${p.x},${p.y}`));

  return (
    <g data-manipulative="table">
      <title id={`${idPrefix}-tbl-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-tbl-desc`}>{spec.instructions}</desc>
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
      {spec.mode !== 'explore' && response?.kind === 'rational' && (
        <text
          x={viewport.x + 24}
          y={viewport.y + 60}
          fill="#003049"
          fontSize={16}
          fontWeight={800}
          fontFamily="'IBM Plex Mono', monospace"
          aria-live="polite"
        >
          Selected answer: {formatRationalDisplay(response.value)}
        </text>
      )}
      {/* Header row */}
      <rect
        x={left}
        y={top}
        width={colW}
        height={rowH}
        fill="#E0D9C3"
        stroke="#CBD5E1"
      />
      {columnLabels.map((label, c) => (
        <g key={label}>
          <rect
            x={left + (c + 1) * colW}
            y={top}
            width={colW}
            height={rowH}
            fill="#E0D9C3"
            stroke="#CBD5E1"
          />
          <text
            x={left + (c + 1.5) * colW}
            y={top + rowH / 2 + 6}
            textAnchor="middle"
            fill="#2B2E44"
            fontSize={15}
            fontWeight={800}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            {label}
          </text>
        </g>
      ))}
      <rect
        x={left + (cols - 1) * colW}
        y={top}
        width={colW}
        height={rowH}
        fill="#F9EFCD"
        stroke="#CBD5E1"
      />
      <text
        x={left + (cols - 0.5) * colW}
        y={top + rowH / 2 + 6}
        textAnchor="middle"
        fill="#003049"
        fontSize={15}
        fontWeight={800}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Total
      </text>

      {rowLabels.map((rLabel, r) => {
        const y = top + (r + 1) * rowH;
        const rt = rowTotals[r];
        return (
          <g key={rLabel}>
            <rect
              x={left}
              y={y}
              width={colW}
              height={rowH}
              fill="#F9F7ED"
              stroke="#CBD5E1"
            />
            <text
              x={left + 12}
              y={y + rowH / 2 + 6}
              fill="#2B2E44"
              fontSize={15}
              fontWeight={700}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              {rLabel}
            </text>
            {cells[r].map((cell, c) => {
              const isEditable = editableSet.has(`${c},${r}`);
              const canAnswer =
                cell !== null && spec.mode !== 'explore' && !disabled;
              return (
                <g key={c}>
                  <rect
                    x={left + (c + 1) * colW}
                    y={y}
                    width={colW}
                    height={rowH}
                    fill={isEditable ? '#FEF3C7' : '#FFFFFF'}
                    stroke={isEditable ? '#D97706' : '#CBD5E1'}
                    strokeWidth={isEditable ? 2.2 : 1}
                    role={
                      cell !== null && spec.mode !== 'explore'
                        ? 'button'
                        : undefined
                    }
                    tabIndex={canAnswer ? 0 : undefined}
                    aria-label={`Select ${rLabel}, ${columnLabels[c]} value`}
                    onClick={() => {
                      if (canAnswer && cell)
                        onChange({
                          kind: 'rational',
                          value: cell,
                          unit: 'none',
                        });
                    }}
                    onKeyDown={(event) => {
                      if (
                        canAnswer &&
                        cell &&
                        (event.key === 'Enter' || event.key === ' ')
                      ) {
                        event.preventDefault();
                        onChange({
                          kind: 'rational',
                          value: cell,
                          unit: 'none',
                        });
                      }
                    }}
                    style={
                      canAnswer
                        ? { cursor: 'pointer', touchAction: 'manipulation' }
                        : undefined
                    }
                  />
                  <text
                    x={left + (c + 1.5) * colW}
                    y={y + rowH / 2 + 6}
                    pointerEvents="none"
                    textAnchor="middle"
                    fill={cell === null ? '#64748B' : '#2B2E44'}
                    fontSize={17}
                    fontWeight={700}
                    fontFamily="'IBM Plex Mono', monospace"
                  >
                    {cell === null ? '—' : formatRationalDisplay(cell)}
                  </text>
                </g>
              );
            })}
            <rect
              x={left + (cols - 1) * colW}
              y={y}
              width={colW}
              height={rowH}
              fill="#FFF8E5"
              stroke="#CBD5E1"
              role={
                rt !== null && spec.mode !== 'explore' ? 'button' : undefined
              }
              tabIndex={
                rt !== null && spec.mode !== 'explore' && !disabled
                  ? 0
                  : undefined
              }
              aria-label={`Select ${rLabel} total`}
              onClick={() => {
                if (rt !== null && !disabled && spec.mode !== 'explore')
                  onChange({ kind: 'rational', value: rt, unit: 'none' });
              }}
              onKeyDown={(event) => {
                if (
                  rt !== null &&
                  !disabled &&
                  spec.mode !== 'explore' &&
                  (event.key === 'Enter' || event.key === ' ')
                ) {
                  event.preventDefault();
                  onChange({ kind: 'rational', value: rt, unit: 'none' });
                }
              }}
            />
            <text
              x={left + (cols - 0.5) * colW}
              y={y + rowH / 2 + 6}
              pointerEvents="none"
              textAnchor="middle"
              fill="#003049"
              fontSize={17}
              fontWeight={700}
              fontFamily="'IBM Plex Mono', monospace"
            >
              {rt === null ? '—' : formatRationalDisplay(rt)}
            </text>
          </g>
        );
      })}

      {/* Column totals row */}
      {(() => {
        const y = top + (rowLabels.length + 1) * rowH;
        return (
          <g>
            <rect
              x={left}
              y={y}
              width={colW}
              height={rowH}
              fill="#F9EFCD"
              stroke="#CBD5E1"
            />
            <text
              x={left + 12}
              y={y + rowH / 2 + 6}
              fill="#003049"
              fontSize={15}
              fontWeight={800}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              Total
            </text>
            {columnTotals.map((ct, c) => (
              <g key={c}>
                <rect
                  x={left + (c + 1) * colW}
                  y={y}
                  width={colW}
                  height={rowH}
                  fill="#FFF8E5"
                  stroke="#CBD5E1"
                  role={
                    ct !== null && spec.mode !== 'explore'
                      ? 'button'
                      : undefined
                  }
                  tabIndex={
                    ct !== null && spec.mode !== 'explore' && !disabled
                      ? 0
                      : undefined
                  }
                  aria-label={`Select ${columnLabels[c]} total`}
                  onClick={() => {
                    if (ct !== null && !disabled && spec.mode !== 'explore')
                      onChange({ kind: 'rational', value: ct, unit: 'none' });
                  }}
                  onKeyDown={(event) => {
                    if (
                      ct !== null &&
                      !disabled &&
                      spec.mode !== 'explore' &&
                      (event.key === 'Enter' || event.key === ' ')
                    ) {
                      event.preventDefault();
                      onChange({ kind: 'rational', value: ct, unit: 'none' });
                    }
                  }}
                />
                <text
                  x={left + (c + 1.5) * colW}
                  y={y + rowH / 2 + 6}
                  pointerEvents="none"
                  textAnchor="middle"
                  fill="#003049"
                  fontSize={17}
                  fontWeight={700}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  {ct === null ? '—' : formatRationalDisplay(ct)}
                </text>
              </g>
            ))}
          </g>
        );
      })()}
    </g>
  );
}
