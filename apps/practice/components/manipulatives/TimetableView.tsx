import React from 'react';
import { formatTime24h } from '../../lib/math/measurement';
import type { ManipulativeProps } from './types';

export function TimetableView({
  spec,
  idPrefix,
  viewport,
  disabled,
  onSpecChange,
}: ManipulativeProps<'timetable'>) {
  const { stops, services } = spec.data;
  const cols = services.length + 1;
  const rows = stops.length + 1;
  const left = viewport.x + 48;
  const top = viewport.y + 72;
  const tableW = viewport.width - 96;
  const colW = tableW / Math.max(1, cols);
  const rowH = Math.min(58, (viewport.height - 120) / Math.max(1, rows));

  return (
    <g data-manipulative="timetable">
      <title id={`${idPrefix}-tt-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-tt-desc`}>
        {spec.instructions} Empty cells marked with an em dash mean the service
        does not stop there.
      </desc>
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
      <rect x={left} y={top} width={tableW} height={rowH} fill="#E0D9C3" />
      <text
        x={left + 16}
        y={top + rowH / 2 + 6}
        fill="#2B2E44"
        fontSize={16}
        fontWeight={800}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Stop
      </text>
      {services.map((svc, si) => {
        const x = left + (si + 1) * colW;
        const highlighted = spec.highlightedServiceId === svc.id;
        return (
          <g
            key={svc.id}
            onClick={() => {
              if (!disabled && spec.mode === 'explore') {
                onSpecChange({ ...spec, highlightedServiceId: svc.id });
              }
            }}
          >
            <rect
              x={x}
              y={top}
              width={colW}
              height={rowH}
              fill={highlighted ? '#245570' : '#E0D9C3'}
              stroke="#CBD5E1"
            />
            <text
              x={x + colW / 2}
              y={top + rowH / 2 + 6}
              textAnchor="middle"
              fill={highlighted ? '#FFFFFF' : '#2B2E44'}
              fontSize={16}
              fontWeight={800}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              Service {svc.id}
            </text>
          </g>
        );
      })}
      {stops.map((stop, ri) => {
        const y = top + (ri + 1) * rowH;
        return (
          <g key={stop}>
            <rect
              x={left}
              y={y}
              width={colW}
              height={rowH}
              fill="#F9F7ED"
              stroke="#CBD5E1"
            />
            <text
              x={left + 16}
              y={y + rowH / 2 + 6}
              fill="#2B2E44"
              fontSize={15}
              fontWeight={700}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              {stop}
            </text>
            {services.map((svc, si) => {
              const x = left + (si + 1) * colW;
              const min = svc.minutes[ri];
              const highlighted = spec.highlightedServiceId === svc.id;
              return (
                <g
                  key={svc.id}
                  role={spec.mode === 'explore' ? 'button' : undefined}
                  tabIndex={
                    spec.mode === 'explore' && !disabled ? 0 : undefined
                  }
                  aria-label={`Select Service ${svc.id} at ${stop}`}
                  onClick={() => {
                    if (!disabled && spec.mode === 'explore') {
                      onSpecChange({ ...spec, highlightedServiceId: svc.id });
                    }
                  }}
                  onKeyDown={(event) => {
                    if (
                      !disabled &&
                      spec.mode === 'explore' &&
                      (event.key === 'Enter' || event.key === ' ')
                    ) {
                      event.preventDefault();
                      onSpecChange({ ...spec, highlightedServiceId: svc.id });
                    }
                  }}
                  style={
                    spec.mode === 'explore'
                      ? { cursor: 'pointer', touchAction: 'manipulation' }
                      : undefined
                  }
                >
                  <rect
                    x={x}
                    y={y}
                    width={colW}
                    height={rowH}
                    fill={highlighted ? '#F9EFCD' : '#FFFFFF'}
                    stroke="#CBD5E1"
                  />
                  <text
                    x={x + colW / 2}
                    y={y + rowH / 2 + 6}
                    textAnchor="middle"
                    fill={min === null ? '#64748B' : '#2B2E44'}
                    fontSize={16}
                    fontWeight={600}
                    fontFamily="'IBM Plex Mono', monospace"
                    aria-label={
                      min === null
                        ? `${svc.id} at ${stop}: does not stop`
                        : undefined
                    }
                  >
                    {min === null ? '—' : formatTime24h(min)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
      {spec.showAnswer &&
        (() => {
          const service = services.find(
            (item) => item.id === spec.highlightedServiceId,
          );
          const journey =
            service?.minutes
              .map((minute, index) =>
                minute === null ? null : { minute, index },
              )
              .filter(
                (entry): entry is { minute: number; index: number } =>
                  entry !== null,
              ) ?? [];
          if (!service || journey.length < 2) return null;
          const first = journey[0];
          const last = journey[journey.length - 1];
          return (
            <text
              x={left}
              y={viewport.y + viewport.height - 16}
              fill="#003049"
              fontSize={18}
              fontWeight={800}
              fontFamily="'IBM Plex Mono', monospace"
              aria-live="polite"
            >
              Service {service.id}: {stops[first.index]}{' '}
              {formatTime24h(first.minute)} → {stops[last.index]}{' '}
              {formatTime24h(last.minute)} = {last.minute - first.minute}{' '}
              minutes
            </text>
          );
        })()}
    </g>
  );
}
