import React from 'react';
import type { ManipulativeProps } from './types';

export function ArrayModel({
  spec,
  idPrefix,
  viewport,
  renderMode,
  reducedMotion,
}: ManipulativeProps<'arrays'>) {
  const rows = Math.max(0, Math.floor(spec.rows));
  const cols = Math.max(0, Math.floor(spec.columns));
  const rem = Math.max(0, Math.floor(spec.remainder));
  const product = rows * cols;
  const startX = viewport.x + 80;
  const startY = viewport.y + 88;
  const maxW = viewport.width - 260;
  const maxH = viewport.height - 170;

  const isEmpty = rows === 0 || cols === 0;
  const cellW = isEmpty ? 24 : Math.min(34, maxW / Math.max(1, cols));
  const cellH = isEmpty ? 24 : Math.min(34, maxH / Math.max(1, rows));
  const drawCols = Math.min(cols, 24);
  const drawRows = Math.min(rows, 14);

  return (
    <g data-manipulative="arrays">
      <title id={`${idPrefix}-arr-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-arr-desc`}>{spec.instructions}</desc>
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
      {isEmpty ? (
        <g>
          <rect
            x={startX}
            y={startY}
            width={340}
            height={140}
            rx={14}
            fill="#F9F7ED"
            stroke="#94A3B8"
            strokeDasharray="8 6"
            strokeWidth={2}
          />
          <text
            x={startX + 170}
            y={startY + 78}
            textAnchor="middle"
            fill="#5C5668"
            fontSize={22}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Empty array (0)
          </text>
        </g>
      ) : (
        <g>
          {cols <= 24 && rows <= 14 ? (
            Array.from({ length: drawRows }, (_, r) => (
              <g
                key={`${r}-${cols}-${rows}`}
                role="group"
                aria-label={`${cols} objects in group ${r + 1}`}
                className={
                  spec.mode === 'explore' &&
                  renderMode === 'live' &&
                  !reducedMotion
                    ? 'practice-group-assemble'
                    : undefined
                }
                style={
                  spec.mode === 'explore' &&
                  renderMode === 'live' &&
                  !reducedMotion
                    ? { animationDelay: `${r * 45}ms` }
                    : undefined
                }
              >
                <path
                  d={`M ${startX - 12} ${startY + r * cellH + 4} h -8 v ${Math.max(8, cellH - 12)} h 8`}
                  fill="none"
                  stroke="#059669"
                  strokeWidth={2}
                />
                <text
                  x={startX - 24}
                  y={startY + r * cellH + cellH / 2 + 4}
                  textAnchor="end"
                  fill="#047857"
                  fontSize={10}
                  fontWeight={700}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  G{r + 1}
                </text>
                {Array.from({ length: drawCols }, (_, c) => (
                  <rect
                    key={`${r}-${c}`}
                    x={startX + c * cellW}
                    y={startY + r * cellH}
                    width={Math.max(8, cellW - 4)}
                    height={Math.max(8, cellH - 4)}
                    rx={4}
                    fill="#245570"
                    opacity={0.85}
                  />
                ))}
              </g>
            ))
          ) : (
            <g>
              <rect
                x={startX}
                y={startY}
                width={380}
                height={180}
                rx={12}
                fill="#F9EFCD"
                stroke="#245570"
                strokeWidth={2.5}
              />
              <text
                x={startX + 190}
                y={startY + 98}
                textAnchor="middle"
                fill="#003049"
                fontSize={26}
                fontWeight={800}
                fontFamily="'IBM Plex Mono', monospace"
              >
                {rows} × {cols}
              </text>
            </g>
          )}
          <text
            x={startX}
            y={startY - 14}
            fill="#49465B"
            fontSize={16}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', monospace"
          >
            {rows} rows × {cols} columns
          </text>
        </g>
      )}
      {rem > 0 && (
        <g>
          <text
            x={startX}
            y={startY + (isEmpty ? 180 : Math.min(rows, 14) * cellH + 46)}
            fill="#D97706"
            fontSize={16}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Remainder: {rem}
          </text>
          {Array.from({ length: Math.min(rem, 12) }, (_, i) => (
            <circle
              key={i}
              cx={startX + 12 + i * 24}
              cy={startY + (isEmpty ? 208 : Math.min(rows, 14) * cellH + 74)}
              r={8}
              fill="#D97706"
            />
          ))}
        </g>
      )}
      {spec.showAnswer && (
        <text
          x={viewport.x + 24}
          y={viewport.y + viewport.height - 20}
          fill="#2B2E44"
          fontSize={20}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', monospace"
        >
          Total: {product + rem} ({rows} × {cols}
          {rem > 0 ? ` + ${rem} remainder` : ''})
        </text>
      )}
    </g>
  );
}
