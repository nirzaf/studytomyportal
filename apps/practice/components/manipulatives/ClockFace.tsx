import React, { useRef } from 'react';
import {
  computeClockHandAngles,
  formatTime12h,
  formatTime24h,
} from '../../lib/math/measurement';
import type { ManipulativeProps } from './types';

export function ClockFace({
  spec,
  idPrefix,
  viewport,
  disabled,
  onSpecChange,
  renderMode,
}: ManipulativeProps<'clock'>) {
  const minuteDrag = useRef<{
    pointerId: number;
    lastAngle: number;
    remainderDeg: number;
  } | null>(null);
  const { hourAngleDeg, minuteAngleDeg } = computeClockHandAngles(
    spec.totalMinutes,
  );
  const cx = viewport.x + viewport.width * 0.36;
  const cy = viewport.y + viewport.height * 0.52;
  const r = Math.min(viewport.width, viewport.height) * 0.34;
  const dayOffset = Math.floor(spec.totalMinutes / 1440);

  const clockPoint = (degClockwiseFrom12: number, radius: number) => {
    const rad = ((degClockwiseFrom12 - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const hourTip = clockPoint(hourAngleDeg, r * 0.52);
  const minuteTip = clockPoint(minuteAngleDeg, r * 0.78);
  const digitalText =
    spec.format === '24-hour'
      ? formatTime24h(spec.totalMinutes)
      : formatTime12h(spec.totalMinutes);
  const canRotateMinute =
    !disabled && spec.mode === 'explore' && renderMode === 'live';
  const pointerAngle = (event: React.PointerEvent<SVGLineElement>) => {
    const svg = event.currentTarget.ownerSVGElement;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(ctm.inverse());
    return (
      ((Math.atan2(local.y - cy, local.x - cx) * 180) / Math.PI + 450) % 360
    );
  };
  const signedAngleDelta = (from: number, to: number) =>
    ((to - from + 540) % 360) - 180;
  const updateFromAngle = (angle: number) => {
    const currentMinuteAngle = (spec.totalMinutes % 60) * 6;
    const deltaMinutes = Math.round(
      signedAngleDelta(currentMinuteAngle, angle) / 6,
    );
    const totalMinutes = Math.max(
      0,
      Math.min(2879, spec.totalMinutes + deltaMinutes),
    );
    onSpecChange({ ...spec, totalMinutes });
  };
  const nudgeMinuteHand = (minutes: number) => {
    const totalMinutes = Math.max(
      0,
      Math.min(2879, spec.totalMinutes + minutes),
    );
    onSpecChange({ ...spec, totalMinutes });
  };

  return (
    <g data-manipulative="clock">
      <title id={`${idPrefix}-clk-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-clk-desc`}>{spec.instructions}</desc>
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
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#FFFFFF"
        stroke="#2B2E44"
        strokeWidth={4}
      />
      {Array.from({ length: 60 }, (_, m) => {
        const isHour = m % 5 === 0;
        const p1 = clockPoint(m * 6, r * (isHour ? 0.85 : 0.92));
        const p2 = clockPoint(m * 6, r * 0.96);
        return (
          <line
            key={m}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke={isHour ? '#2B2E44' : '#94A3B8'}
            strokeWidth={isHour ? 3 : 1.2}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, idx) => {
        const num = idx === 0 ? 12 : idx;
        const pt = clockPoint(idx * 30, r * 0.72);
        return (
          <text
            key={num}
            x={pt.x}
            y={pt.y + 7}
            textAnchor="middle"
            fill="#2B2E44"
            fontSize={20}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            {num}
          </text>
        );
      })}
      <line
        x1={cx}
        y1={cy}
        x2={hourTip.x}
        y2={hourTip.y}
        stroke="#2B2E44"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <line
        x1={cx}
        y1={cy}
        x2={minuteTip.x}
        y2={minuteTip.y}
        stroke="#245570"
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      {canRotateMinute && (
        <line
          x1={cx}
          y1={cy}
          x2={minuteTip.x}
          y2={minuteTip.y}
          stroke="transparent"
          strokeWidth={20}
          pointerEvents="stroke"
          role="slider"
          aria-label="Move the minute hand"
          aria-valuemin={0}
          aria-valuemax={2879}
          aria-valuenow={spec.totalMinutes}
          aria-valuetext={`${formatTime24h(spec.totalMinutes)}, minute hand at ${spec.totalMinutes % 60} minutes`}
          tabIndex={0}
          style={{ cursor: 'grab', touchAction: 'none' }}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const direction = event.key === 'ArrowRight' ? 1 : -1;
            nudgeMinuteHand(direction * (event.shiftKey ? 5 : 1));
          }}
          onPointerDown={(event) => {
            if (!canRotateMinute || event.button !== 0) return;
            const angle = pointerAngle(event);
            if (angle === null) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            updateFromAngle(angle);
            const delta = signedAngleDelta((spec.totalMinutes % 60) * 6, angle);
            minuteDrag.current = {
              pointerId: event.pointerId,
              lastAngle: angle,
              remainderDeg: delta - Math.round(delta / 6) * 6,
            };
          }}
          onPointerMove={(event) => {
            const drag = minuteDrag.current;
            if (
              !drag ||
              drag.pointerId !== event.pointerId ||
              !event.currentTarget.hasPointerCapture(event.pointerId)
            )
              return;
            const angle = pointerAngle(event);
            if (angle === null) return;
            const accumulated =
              signedAngleDelta(drag.lastAngle, angle) + drag.remainderDeg;
            const deltaMinutes = Math.round(accumulated / 6);
            const totalMinutes = Math.max(
              0,
              Math.min(2879, spec.totalMinutes + deltaMinutes),
            );
            if (totalMinutes !== spec.totalMinutes)
              onSpecChange({ ...spec, totalMinutes });
            minuteDrag.current = {
              pointerId: event.pointerId,
              lastAngle: angle,
              remainderDeg: accumulated - deltaMinutes * 6,
            };
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              event.currentTarget.releasePointerCapture(event.pointerId);
            minuteDrag.current = null;
          }}
          onPointerCancel={() => {
            minuteDrag.current = null;
          }}
        />
      )}
      <circle cx={cx} cy={cy} r={7} fill="#245570" />
      {(spec.showDigital || spec.showAnswer) && (
        <g>
          <rect
            x={cx + r + 56}
            y={cy - 44}
            width={220}
            height={88}
            rx={14}
            fill="#2B2E44"
          />
          <text
            x={cx + r + 166}
            y={cy + 10}
            textAnchor="middle"
            fill="#38BDF8"
            fontSize={32}
            fontWeight={800}
            fontFamily="'IBM Plex Mono', monospace"
          >
            {digitalText}
          </text>
          {dayOffset > 0 && (
            <text
              x={cx + r + 166}
              y={cy + 68}
              textAnchor="middle"
              fill="#D97706"
              fontSize={16}
              fontWeight={700}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              Day +{dayOffset} (next day)
            </text>
          )}
        </g>
      )}
    </g>
  );
}
