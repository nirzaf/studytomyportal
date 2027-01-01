import React from 'react';
import {
  formatRationalDisplay,
  rational,
  rationalToNumber,
  reduceRational,
} from '../../lib/math/rational';
import type { ManipulativeProps } from './types';

export function FractionBars({
  spec,
  response,
  idPrefix,
  viewport,
  disabled,
  onChange,
  onSpecChange,
  reducedMotion,
  renderMode,
}: ManipulativeProps<'fraction-bars'>) {
  if (!Number.isFinite(spec.wholeWidth) || spec.wholeWidth <= 0) {
    throw new RangeError('FractionBars wholeWidth must be positive');
  }
  const padX = 48;
  const displayBars =
    spec.mode !== 'explore' &&
    response?.kind === 'rational' &&
    spec.bars.length === 1
      ? spec.bars.map((bar) => ({ ...bar, value: response.value }))
      : spec.mode !== 'explore' &&
          response?.kind === 'list' &&
          response.values.length === spec.bars.length
        ? spec.bars.map((bar, index) => ({
            ...bar,
            value: response.values[index],
          }))
        : spec.bars;
  const maxVal = Math.max(
    1,
    ...displayBars.map((b) =>
      Math.ceil(Math.max(1, rationalToNumber(b.value))),
    ),
  );
  const availableW = viewport.width - padX * 2 - 110;
  const wholePx = Math.min(spec.wholeWidth, availableW / maxVal);
  const startX = viewport.x + padX;
  const startY = viewport.y + 84;
  const barH = Math.min(
    54,
    (viewport.height - 140) / Math.max(1, displayBars.length) - 18,
  );

  return (
    <g data-manipulative="fraction-bars">
      <title id={`${idPrefix}-fb-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-fb-desc`}>{spec.instructions}</desc>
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
      {spec.mode !== 'explore' &&
        spec.bars.length > 1 &&
        response?.kind === 'rational' && (
          <text
            x={viewport.x + 24}
            y={viewport.y + 60}
            fill="#003049"
            fontSize={16}
            fontWeight={800}
            fontFamily="'IBM Plex Mono', monospace"
            aria-live="polite"
          >
            Submitted answer: {formatRationalDisplay(response.value)}
          </text>
        )}
      {displayBars.map((bar, bi) => {
        if (!Number.isInteger(bar.partitions) || bar.partitions <= 0) {
          throw new RangeError(
            'FractionBar partitions must be a positive integer',
          );
        }
        const y = startY + bi * (barH + 28);
        const valNum = Math.max(0, rationalToNumber(bar.value));
        const wholesCount = Math.max(1, Math.ceil(valNum || 1));
        const totalSegments = wholesCount * bar.partitions;
        const partW = wholePx / bar.partitions;
        const shadedWidth = valNum * wholePx;
        const red = reduceRational(bar.value);

        return (
          <g key={bar.id}>
            {Array.from({ length: totalSegments }, (_, si) => {
              const sx = startX + si * partW;
              const segStartPx = si * partW;
              const segEndPx = (si + 1) * partW;
              const fillRatio = Math.max(
                0,
                Math.min(1, (shadedWidth - segStartPx) / partW),
              );
              const isWholeBoundary = (si + 1) % bar.partitions === 0;
              const chooseFraction = () => {
                if (disabled) return;
                const value = rational(si + 1, bar.partitions);
                const candidate = { n: si + 1, d: bar.partitions };
                if (spec.mode === 'explore') {
                  onSpecChange({
                    ...spec,
                    bars: spec.bars.map((current) =>
                      current.id === bar.id ? { ...current, value } : current,
                    ),
                  });
                } else {
                  const values = displayBars.map((current) =>
                    current.id === bar.id ? candidate : current.value,
                  );
                  onChange(
                    values.length === 1
                      ? { kind: 'rational', value: candidate, unit: 'none' }
                      : { kind: 'list', values, ordered: true },
                  );
                }
              };
              return (
                <g key={si}>
                  <rect
                    x={sx}
                    y={y}
                    width={partW}
                    height={barH}
                    fill="#FFFFFF"
                    stroke="#94A3B8"
                    strokeWidth={1.2}
                    role={'button'}
                    aria-label={`${bar.id} section ${si + 1} of ${totalSegments}`}
                    tabIndex={!disabled ? 0 : undefined}
                    onClick={chooseFraction}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        chooseFraction();
                      }
                    }}
                    style={{
                      cursor: disabled ? 'default' : 'pointer',
                      touchAction: 'manipulation',
                    }}
                  />
                  {fillRatio > 0 && (
                    <rect
                      x={sx + 0.5}
                      y={y + 0.5}
                      width={Math.max(0, partW * fillRatio - 1)}
                      height={barH - 1}
                      fill={bi % 2 === 0 ? '#245570' : '#059669'}
                      opacity={0.78}
                      pointerEvents="none"
                      style={
                        spec.mode === 'explore' &&
                        renderMode === 'live' &&
                        !reducedMotion
                          ? { transition: 'x 280ms ease, width 280ms ease' }
                          : undefined
                      }
                    />
                  )}
                  {isWholeBoundary && segEndPx > 0 && (
                    <line
                      x1={sx + partW}
                      y1={y - 6}
                      x2={sx + partW}
                      y2={y + barH + 6}
                      stroke="#2B2E44"
                      strokeWidth={2.5}
                    />
                  )}
                </g>
              );
            })}
            <rect
              x={startX}
              y={y}
              width={wholesCount * wholePx}
              height={barH}
              fill="none"
              stroke="#2B2E44"
              strokeWidth={2}
            />
            {spec.showAnswer && (
              <text
                x={startX + wholesCount * wholePx + 18}
                y={y + barH / 2 + 6}
                fill="#2B2E44"
                fontSize={18}
                fontWeight={700}
                fontFamily="'IBM Plex Mono', monospace"
              >
                {`${red.n}/${red.d} (${formatRationalDisplay(bar.value)})`}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
