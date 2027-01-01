import React, { useEffect, useRef } from 'react';
import type { ManipulativeProps } from './types';

export interface BaseTenBucket {
  power: number;
  count: number;
}

/**
 * Computes place-value block counts up to 1,000,000 while applying any
 * active regroupedPowers exchanges (exchanging one 10^p for ten 10^(p-1))
 * so total numerical value stays strictly invariant.
 */
export function computeBaseTenBuckets(
  value: number,
  largestPower: number,
  regroupedPowers: readonly number[],
): BaseTenBucket[] {
  const safeVal = Math.max(0, Math.min(1_000_000, Math.floor(value)));
  const maxP = Math.max(0, Math.min(6, Math.floor(largestPower)));
  const counts = new Map<number, number>();
  let rem = safeVal;
  for (let p = maxP; p >= 0; p -= 1) {
    const unit = Math.pow(10, p);
    const c = Math.floor(rem / unit);
    rem -= c * unit;
    counts.set(p, c);
  }
  for (const p of regroupedPowers) {
    if (p >= 1 && (counts.get(p) ?? 0) >= 1) {
      counts.set(p, (counts.get(p) ?? 0) - 1);
      counts.set(p - 1, (counts.get(p - 1) ?? 0) + 10);
    }
  }
  const result: BaseTenBucket[] = [];
  for (let p = maxP; p >= 0; p -= 1) {
    result.push({ power: p, count: counts.get(p) ?? 0 });
  }
  return result;
}

export function BaseTenBlocks({
  spec,
  idPrefix,
  viewport,
  reducedMotion,
  renderMode,
}: ManipulativeProps<'base-ten'>) {
  const exchangeMotion = useRef<SVGAnimateMotionElement | null>(null);
  const buckets = computeBaseTenBuckets(
    spec.value,
    spec.largestPower,
    spec.regroupedPowers,
  );
  const padX = 24;
  const colW = (viewport.width - padX * 2) / Math.max(1, buckets.length);
  const startY = viewport.y + 72;
  const boxH = viewport.height - 130;
  const exchangePower = spec.regroupedPowers.at(-1);
  useEffect(() => {
    if (
      exchangePower !== undefined &&
      spec.mode === 'explore' &&
      renderMode === 'live' &&
      !reducedMotion
    ) {
      exchangeMotion.current?.beginElement();
    }
  }, [exchangePower, reducedMotion, renderMode, spec.mode]);

  return (
    <g data-manipulative="base-ten">
      <title id={`${idPrefix}-b10-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-b10-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + padX}
        y={viewport.y + 34}
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label}
      </text>
      {buckets.map((b, idx) => {
        const bx = viewport.x + padX + idx * colW;
        const unitLabel = Math.pow(10, b.power).toLocaleString('en-GB');
        const visibleGlyphs = Math.min(b.count, 50);
        const cols = b.count > 10 ? 5 : 2;
        const glyphSize = b.count > 20 ? 12 : 18;
        const fill =
          b.power >= 3
            ? '#7C3AED'
            : b.power === 2
              ? '#245570'
              : b.power === 1
                ? '#059669'
                : '#D97706';

        return (
          <g key={b.power}>
            <rect
              x={bx + 6}
              y={startY}
              width={Math.max(30, colW - 12)}
              height={boxH}
              rx={12}
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth={1.5}
            />
            <text
              x={bx + colW / 2}
              y={startY + 28}
              textAnchor="middle"
              fill="#49465B"
              fontSize={16}
              fontWeight={700}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              {unitLabel}s
            </text>
            {b.count <= 50 ? (
              Array.from({ length: visibleGlyphs }, (_, gi) => {
                const row = Math.floor(gi / cols);
                const col = gi % cols;
                const gx = bx + 20 + col * (glyphSize + 6);
                const gy = startY + 52 + row * (glyphSize + 6);
                if (gy + glyphSize > startY + boxH - 42) return null;
                return (
                  <rect
                    key={gi}
                    x={gx}
                    y={gy}
                    width={b.power === 1 ? glyphSize * 1.4 : glyphSize}
                    height={glyphSize}
                    rx={3}
                    fill={fill}
                    opacity={0.88}
                  />
                );
              })
            ) : (
              <g>
                <rect
                  x={bx + colW / 2 - 24}
                  y={startY + 84}
                  width={48}
                  height={48}
                  rx={8}
                  fill={fill}
                />
                <text
                  x={bx + colW / 2}
                  y={startY + 158}
                  textAnchor="middle"
                  fill="#2B2E44"
                  fontSize={20}
                  fontWeight={700}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  ×{b.count}
                </text>
              </g>
            )}
            <text
              x={bx + colW / 2}
              y={startY + boxH - 16}
              textAnchor="middle"
              fill="#2B2E44"
              fontSize={16}
              fontWeight={700}
              fontFamily="'IBM Plex Mono', monospace"
            >
              Count: {b.count}
            </text>
          </g>
        );
      })}
      {exchangePower !== undefined &&
        spec.mode === 'explore' &&
        renderMode === 'live' &&
        !reducedMotion &&
        (() => {
          const sourceIndex = buckets.findIndex(
            (bucket) => bucket.power === exchangePower,
          );
          const targetIndex = buckets.findIndex(
            (bucket) => bucket.power === exchangePower - 1,
          );
          if (sourceIndex < 0 || targetIndex < 0) return null;
          const sourceX = viewport.x + padX + sourceIndex * colW + colW / 2;
          const targetX = viewport.x + padX + targetIndex * colW + colW / 2;
          return (
            <g
              key={`${exchangePower}-${spec.regroupedPowers.length}`}
              pointerEvents="none"
            >
              <g transform={`translate(${sourceX} ${startY + 76})`}>
                <circle
                  cx={0}
                  cy={0}
                  r={18}
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth={2.5}
                />
                <text
                  x={0}
                  y={5}
                  textAnchor="middle"
                  fill="#92400E"
                  fontSize={15}
                  fontWeight={800}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  1
                </text>
                <animateMotion
                  ref={exchangeMotion}
                  begin="indefinite"
                  path={`M 0 0 Q ${(targetX - sourceX) / 2} -44 ${targetX - sourceX} 0`}
                  dur="560ms"
                  fill="freeze"
                />
              </g>
              <text
                x={(sourceX + targetX) / 2}
                y={startY + 40}
                textAnchor="middle"
                fill="#003049"
                fontSize={13}
                fontWeight={800}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                1 block becomes 10
              </text>
            </g>
          );
        })()}
      {spec.showAnswer && (
        <text
          x={viewport.x + padX}
          y={viewport.y + viewport.height - 16}
          fill="#245570"
          fontSize={18}
          fontWeight={700}
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        >
          Total conserved value: {spec.value.toLocaleString('en-GB')}
        </text>
      )}
    </g>
  );
}
