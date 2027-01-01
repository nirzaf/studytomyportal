import React from 'react';
import type { ManipulativeProps } from './types';

export function formatQarMinor(minor: number): string {
  const safe = Math.max(0, Math.round(minor));
  const riyals = Math.floor(safe / 100);
  const dirhams = safe % 100;
  return `QAR ${riyals}.${String(dirhams).padStart(2, '0')}`;
}

export function MoneyModel({
  spec,
  idPrefix,
  viewport,
}: ManipulativeProps<'money'>) {
  let totalMinor = 0;
  for (let i = 0; i < spec.pricesMinor.length; i += 1) {
    totalMinor +=
      Math.max(0, spec.pricesMinor[i]) * Math.max(0, spec.quantities[i] ?? 0);
  }
  const hasTender = spec.tenderMinor > 0;
  const sufficient = spec.tenderMinor >= totalMinor;
  const changeMinor = sufficient ? spec.tenderMinor - totalMinor : 0;

  const startX = viewport.x + 48;
  const startY = viewport.y + 84;
  const cardW = Math.min(
    260,
    (viewport.width - 120) / Math.max(1, spec.pricesMinor.length) - 16,
  );

  return (
    <g data-manipulative="money">
      <title id={`${idPrefix}-mon-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-mon-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + 24}
        y={viewport.y + 34}
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label} ({spec.currency})
      </text>
      {spec.pricesMinor.map((price, idx) => {
        const qty = spec.quantities[idx] ?? 0;
        const cx = startX + idx * (cardW + 18);
        return (
          <g key={idx}>
            <rect
              x={cx}
              y={startY}
              width={cardW}
              height={130}
              rx={12}
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth={2}
            />
            <text
              x={cx + 16}
              y={startY + 34}
              fill="#5C5668"
              fontSize={15}
              fontWeight={700}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              Item {idx + 1} × {qty}
            </text>
            <text
              x={cx + 16}
              y={startY + 76}
              fill="#2B2E44"
              fontSize={22}
              fontWeight={800}
              fontFamily="'IBM Plex Mono', monospace"
            >
              {formatQarMinor(price)}
            </text>
            <text
              x={cx + 16}
              y={startY + 108}
              fill="#245570"
              fontSize={15}
              fontWeight={600}
              fontFamily="'IBM Plex Mono', monospace"
            >
              Subtotal: {formatQarMinor(price * qty)}
            </text>
          </g>
        );
      })}
      {hasTender && (
        <g>
          <rect
            x={startX}
            y={startY + 170}
            width={420}
            height={68}
            rx={12}
            fill={sufficient ? '#ECFDF5' : '#FEF2F2'}
            stroke={sufficient ? '#059669' : '#DC2626'}
            strokeWidth={2}
          />
          <text
            x={startX + 20}
            y={startY + 210}
            fill={sufficient ? '#065F46' : '#991B1B'}
            fontSize={20}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', monospace"
          >
            Paid: {formatQarMinor(spec.tenderMinor)}
            {!sufficient ? ' (Insufficient payment)' : ''}
          </text>
        </g>
      )}
      {spec.showAnswer && (
        <text
          x={startX}
          y={viewport.y + viewport.height - 24}
          fill="#2B2E44"
          fontSize={22}
          fontWeight={800}
          fontFamily="'IBM Plex Mono', monospace"
        >
          Total: {formatQarMinor(totalMinor)}
          {hasTender && sufficient
            ? ` · Change: ${formatQarMinor(changeMinor)}`
            : ''}
        </text>
      )}
    </g>
  );
}
