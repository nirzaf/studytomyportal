import React from 'react';
import {
  formatRationalDisplay,
  rationalToNumber,
} from '../../lib/math/rational';
import type { ManipulativeProps } from './types';

export function ChartCanvas({
  spec,
  response,
  idPrefix,
  viewport,
  disabled,
  onChange,
  onSpecChange,
  reducedMotion,
  renderMode,
}: ManipulativeProps<'chart'>) {
  if (
    spec.xDomain[0] >= spec.xDomain[1] ||
    spec.yDomain[0] >= spec.yDomain[1] ||
    spec.xStep <= 0 ||
    spec.yStep <= 0 ||
    spec.symbolValue.n <= 0
  ) {
    throw new RangeError('ChartCanvas domains and steps must be positive');
  }

  const left = viewport.x + 120;
  const top = viewport.y + 84;
  const plotW = viewport.width - 200;
  const plotH = viewport.height - 170;
  const sym = rationalToNumber(spec.symbolValue);

  const xSpan = spec.xDomain[1] - spec.xDomain[0];
  const ySpan = spec.yDomain[1] - spec.yDomain[0];
  const mapX = (x: number) => left + ((x - spec.xDomain[0]) / xSpan) * plotW;
  const mapY = (y: number) =>
    top + plotH - ((y - spec.yDomain[0]) / ySpan) * plotH;

  const primary = spec.series[0];
  const updateDataPoint = (
    seriesIndex: number,
    pointIndex: number,
    x: number,
    y: number,
  ) => {
    if (disabled || spec.mode !== 'explore') return;
    const nextX = Math.max(
      spec.xDomain[0],
      Math.min(spec.xDomain[1], Math.round(x / spec.xStep) * spec.xStep),
    );
    const nextY = Math.max(
      spec.yDomain[0],
      Math.min(spec.yDomain[1], Math.round(y / spec.yStep) * spec.yStep),
    );
    onSpecChange({
      ...spec,
      series: spec.series.map((series, currentSeries) =>
        currentSeries !== seriesIndex
          ? series
          : {
              ...series,
              points: series.points.map((point, currentPoint) =>
                currentPoint !== pointIndex ? point : { x: nextX, y: nextY },
              ),
            },
      ),
    });
  };
  const dragDataPoint = (
    seriesIndex: number,
    pointIndex: number,
    event: React.PointerEvent<SVGCircleElement>,
  ) => {
    if (disabled || spec.mode !== 'explore') return;
    const svg = event.currentTarget.ownerSVGElement;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const pointer = svg.createSVGPoint();
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const local = pointer.matrixTransform(ctm.inverse());
    updateDataPoint(
      seriesIndex,
      pointIndex,
      spec.xDomain[0] + ((local.x - left) / plotW) * xSpan,
      spec.yDomain[0] + ((top + plotH - local.y) / plotH) * ySpan,
    );
  };

  return (
    <g data-manipulative="chart">
      <title id={`${idPrefix}-ch-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-ch-desc`}>{spec.instructions}</desc>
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

      {spec.chartType === 'pictogram' && primary ? (
        <g>
          <text
            x={left}
            y={top - 12}
            fill="#245570"
            fontSize={16}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Key: 1 symbol = {formatRationalDisplay(spec.symbolValue)}
          </text>
          {primary.points.map((pt, rowIdx) => {
            const ry = top + 24 + rowIdx * 54;
            const fullCount = Math.floor(pt.y);
            const hasHalf = pt.y - fullCount >= 0.49;
            const clipId = `${idPrefix}-half-${rowIdx}`;
            return (
              <g key={rowIdx}>
                <text
                  x={left - 12}
                  y={ry + 22}
                  textAnchor="end"
                  fill="#2B2E44"
                  fontSize={15}
                  fontWeight={700}
                  fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                >
                  Row {pt.x}
                </text>
                {Array.from({ length: fullCount }, (_, si) => (
                  <circle
                    key={si}
                    cx={left + 28 + si * 40}
                    cy={ry + 16}
                    r={14}
                    fill="#245570"
                  />
                ))}
                {hasHalf && (
                  <g>
                    <defs>
                      <clipPath id={clipId}>
                        <rect
                          x={left + 28 + fullCount * 40 - 15}
                          y={ry}
                          width={15}
                          height={34}
                        />
                      </clipPath>
                    </defs>
                    <circle
                      cx={left + 28 + fullCount * 40}
                      cy={ry + 16}
                      r={14}
                      fill="#245570"
                      clipPath={`url(#${clipId})`}
                    />
                    <circle
                      cx={left + 28 + fullCount * 40}
                      cy={ry + 16}
                      r={14}
                      fill="none"
                      stroke="#94A3B8"
                      strokeDasharray="4 3"
                    />
                  </g>
                )}
                {spec.showAnswer && (
                  <text
                    x={left + plotW - 10}
                    y={ry + 22}
                    textAnchor="end"
                    fill="#49465B"
                    fontSize={15}
                    fontWeight={700}
                    fontFamily="'IBM Plex Mono', monospace"
                  >
                    {pt.y * sym}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      ) : (
        <g>
          {/* Y-axis ticks */}
          {Array.from(
            { length: Math.floor(ySpan / spec.yStep) + 1 },
            (_, i) => {
              const yVal = spec.yDomain[0] + i * spec.yStep;
              const py = mapY(yVal);
              return (
                <g key={`yt-${i}`}>
                  <line
                    x1={left}
                    y1={py}
                    x2={left + plotW}
                    y2={py}
                    stroke="#E0D9C3"
                    strokeWidth={1}
                  />
                  <text
                    x={left - 12}
                    y={py + 5}
                    textAnchor="end"
                    fill="#5C5668"
                    fontSize={13}
                    fontFamily="'IBM Plex Mono', monospace"
                  >
                    {yVal}
                  </text>
                </g>
              );
            },
          )}
          {/* X-axis ticks */}
          {Array.from(
            { length: Math.floor(xSpan / spec.xStep) + 1 },
            (_, i) => {
              const xVal = spec.xDomain[0] + i * spec.xStep;
              const px = mapX(xVal);
              return (
                <text
                  key={`xt-${i}`}
                  x={px}
                  y={top + plotH + 24}
                  textAnchor="middle"
                  fill="#5C5668"
                  fontSize={13}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  {xVal}
                </text>
              );
            },
          )}
          <line
            x1={left}
            y1={top}
            x2={left}
            y2={top + plotH}
            stroke="#2B2E44"
            strokeWidth={2.5}
          />
          <line
            x1={left}
            y1={top + plotH}
            x2={left + plotW}
            y2={top + plotH}
            stroke="#2B2E44"
            strokeWidth={2.5}
          />

          {spec.chartType === 'bar' && primary && (
            <g>
              {primary.points.map((pt, idx) => {
                const barW = Math.min(
                  54,
                  plotW / Math.max(2, primary.points.length * 1.8),
                );
                const bx = mapX(pt.x) - barW / 2;
                const yZero = mapY(0);
                const yVal = mapY(pt.y * sym);
                return (
                  <rect
                    key={idx}
                    x={bx}
                    y={Math.min(yZero, yVal)}
                    width={barW}
                    height={Math.abs(yZero - yVal)}
                    rx={4}
                    fill="#245570"
                    opacity={0.85}
                  />
                );
              })}
            </g>
          )}

          {spec.chartType === 'line' &&
            spec.series.map((s, si) => {
              const color = si === 0 ? '#245570' : '#D97706';
              const d = s.points
                .map(
                  (pt, i) =>
                    `${i === 0 ? 'M' : 'L'} ${mapX(pt.x)} ${mapY(pt.y * sym)}`,
                )
                .join(' ');
              return (
                <g key={s.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={3.5}
                    strokeLinejoin="round"
                  />
                  {s.points.map((pt, pi) => (
                    <circle
                      key={pi}
                      cx={mapX(pt.x)}
                      cy={mapY(pt.y * sym)}
                      r={spec.mode === 'explore' ? 10 : 6}
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                      tabIndex={!disabled ? 0 : undefined}
                      role={spec.mode === 'explore' ? 'slider' : 'button'}
                      aria-label={
                        spec.mode === 'explore'
                          ? `${s.label} point ${pi + 1}`
                          : `Select ${s.label} point ${pi + 1}`
                      }
                      style={
                        spec.mode === 'explore'
                          ? {
                              cursor: 'grab',
                              touchAction: 'none',
                              transition:
                                renderMode === 'live' && !reducedMotion
                                  ? 'cx 320ms ease, cy 320ms ease'
                                  : undefined,
                            }
                          : undefined
                      }
                      onKeyDown={(event) => {
                        if (
                          spec.mode !== 'explore' &&
                          (event.key === 'Enter' || event.key === ' ')
                        ) {
                          event.preventDefault();
                          onChange({
                            kind: 'points',
                            values: [pt],
                            ordered: true,
                          });
                          return;
                        }
                        if (
                          event.key !== 'ArrowLeft' &&
                          event.key !== 'ArrowRight' &&
                          event.key !== 'ArrowUp' &&
                          event.key !== 'ArrowDown'
                        )
                          return;
                        event.preventDefault();
                        const dx =
                          event.key === 'ArrowLeft'
                            ? -spec.xStep
                            : event.key === 'ArrowRight'
                              ? spec.xStep
                              : 0;
                        const dy =
                          event.key === 'ArrowDown'
                            ? -spec.yStep
                            : event.key === 'ArrowUp'
                              ? spec.yStep
                              : 0;
                        updateDataPoint(si, pi, pt.x + dx, pt.y + dy);
                      }}
                      onPointerDown={(event) => {
                        if (disabled) return;
                        if (spec.mode !== 'explore') {
                          onChange({
                            kind: 'points',
                            values: [pt],
                            ordered: true,
                          });
                          return;
                        }
                        event.currentTarget.setPointerCapture(event.pointerId);
                        dragDataPoint(si, pi, event);
                      }}
                      onPointerMove={(event) => {
                        if (
                          event.currentTarget.hasPointerCapture(event.pointerId)
                        )
                          dragDataPoint(si, pi, event);
                      }}
                      onPointerUp={(event) => {
                        if (
                          event.currentTarget.hasPointerCapture(event.pointerId)
                        )
                          event.currentTarget.releasePointerCapture(
                            event.pointerId,
                          );
                      }}
                    />
                  ))}
                </g>
              );
            })}

          <text
            x={left + plotW / 2}
            y={top + plotH + 50}
            textAnchor="middle"
            fill="#49465B"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            {spec.xLabel}
          </text>
          <text
            x={left - 72}
            y={top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 ${left - 72} ${top + plotH / 2})`}
            fill="#49465B"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            {spec.yLabel}
          </text>
        </g>
      )}
    </g>
  );
}
