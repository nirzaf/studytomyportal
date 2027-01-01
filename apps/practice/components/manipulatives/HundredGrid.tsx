import React from 'react';
import { rationalToNumber } from '../../lib/math/rational';
import type { ManipulativeProps } from './types';

export function HundredGrid({
  spec,
  response,
  idPrefix,
  viewport,
  disabled,
  onChange,
  onSpecChange,
}: ManipulativeProps<'hundred-grid'>) {
  const responseCount =
    spec.mode !== 'explore' && response?.kind === 'rational'
      ? Math.round(
          rationalToNumber(response.value) *
            (response.unit === 'percent' ? 1 : 100),
        )
      : null;
  const shaded =
    responseCount === null
      ? spec.shaded
      : Array.from(
          { length: Math.max(0, Math.min(100, responseCount)) },
          (_, index) => index,
        );
  const seen = new Set<number>();
  for (const idx of shaded) {
    if (!Number.isInteger(idx) || idx < 0 || idx > 99 || seen.has(idx)) {
      throw new RangeError(
        `HundredGrid shaded contains invalid or duplicate index ${idx}`,
      );
    }
    seen.add(idx);
  }

  const size = Math.min(viewport.width * 0.42, viewport.height - 100, 380);
  const cell = size / 10;
  const left = viewport.x + 80;
  const top = viewport.y + 72;

  const toggleCell = (idx: number) => {
    if (disabled) return;
    const next = seen.has(idx)
      ? shaded.filter((v) => v !== idx)
      : [...shaded, idx].sort((a, b) => a - b);
    if (spec.mode === 'explore') {
      onSpecChange({ ...spec, shaded: next });
    } else {
      onChange({
        kind: 'rational',
        value: { n: next.length, d: 1 },
        unit: 'percent',
      });
    }
  };

  return (
    <g data-manipulative="hundred-grid">
      <title id={`${idPrefix}-hg-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-hg-desc`}>{spec.instructions}</desc>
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
      {Array.from({ length: 100 }, (_, idx) => {
        const r = Math.floor(idx / 10);
        const c = idx % 10;
        const x = left + c * cell;
        const y = top + r * cell;
        const active = seen.has(idx);
        return (
          <rect
            key={idx}
            x={x}
            y={y}
            width={cell}
            height={cell}
            fill={active ? '#245570' : '#FFFFFF'}
            stroke="#64748B"
            strokeWidth={1}
            role="checkbox"
            aria-label={`Square ${idx + 1}`}
            aria-checked={active}
            tabIndex={disabled ? undefined : 0}
            onClick={() => toggleCell(idx)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleCell(idx);
              }
            }}
            style={{
              cursor: disabled ? 'default' : 'pointer',
              touchAction: 'manipulation',
            }}
          />
        );
      })}
      <rect
        x={left}
        y={top}
        width={size}
        height={size}
        fill="none"
        stroke="#2B2E44"
        strokeWidth={2.5}
      />
      {spec.showAnswer && (
        <g>
          <text
            x={left + size + 48}
            y={top + 80}
            fill="#2B2E44"
            fontSize={24}
            fontWeight={800}
            fontFamily="'IBM Plex Mono', monospace"
          >
            {seen.size} / 100
          </text>
          <text
            x={left + size + 48}
            y={top + 124}
            fill="#245570"
            fontSize={24}
            fontWeight={800}
            fontFamily="'IBM Plex Mono', monospace"
          >
            {seen.size}% = {(seen.size / 100).toFixed(2)}
          </text>
        </g>
      )}
    </g>
  );
}
