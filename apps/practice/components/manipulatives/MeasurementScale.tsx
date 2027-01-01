import React from 'react';
import {
  add,
  compare,
  formatRationalDisplay,
  rational,
  rationalToNumber,
  roundToStep,
  subtract,
} from '../../lib/math/rational';
import type { ManipulativeProps } from './types';

export function MeasurementScale({
  spec,
  idPrefix,
  viewport,
  disabled,
  onSpecChange,
  renderMode,
}: ManipulativeProps<'measurement'>) {
  if (
    compare(spec.min, spec.max) >= 0 ||
    spec.step.n <= 0 ||
    compare(spec.start, spec.min) < 0 ||
    compare(spec.start, spec.max) > 0 ||
    compare(spec.value, spec.min) < 0 ||
    compare(spec.value, spec.max) > 0
  ) {
    throw new RangeError('MeasurementScale bounds violated');
  }
  if (spec.instrument === 'ruler' && compare(spec.value, spec.start) < 0) {
    throw new RangeError('Ruler requires value >= start');
  }

  const minN = rationalToNumber(spec.min);
  const maxN = rationalToNumber(spec.max);
  const startN = rationalToNumber(spec.start);
  const valN = rationalToNumber(spec.value);
  const span = maxN - minN;

  const ticks: { val: { n: number; d: number }; ratio: number }[] = [];
  let cur = spec.min;
  let guard = 0;
  while (compare(cur, spec.max) <= 0 && guard < 120) {
    ticks.push({
      val: cur,
      ratio: (rationalToNumber(cur) - minN) / span,
    });
    cur = add(cur, spec.step);
    guard += 1;
  }

  const left = viewport.x + 80;
  const width = viewport.width - 160;
  const baseY = viewport.y + 240;
  const canAdjust =
    !disabled && spec.mode === 'explore' && renderMode === 'live';
  const adjustedMin = spec.instrument === 'ruler' ? startN : minN;
  const setMeasuredValue = (value: number) => {
    if (!canAdjust) return;
    const bounded = Math.max(adjustedMin, Math.min(maxN, value));
    const stepped = roundToStep(
      rational(Math.round(bounded * 1000), 1000),
      spec.step,
    );
    onSpecChange({ ...spec, value: stepped });
  };
  const setValueFromPointer = (clientX: number, svg: SVGSVGElement) => {
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = 0;
    const local = point.matrixTransform(ctm.inverse());
    const ratio = Math.max(0, Math.min(1, (local.x - left) / width));
    setMeasuredValue(minN + ratio * span);
  };
  const nudgeMeasuredValue = (event: React.KeyboardEvent<SVGElement>) => {
    if (!canAdjust) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    setMeasuredValue(valN + rationalToNumber(spec.step) * direction);
  };
  const handlePointerDown = (event: React.PointerEvent<SVGElement>) => {
    if (!canAdjust || event.button !== 0) return;
    const svg = event.currentTarget.ownerSVGElement;
    if (!svg) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setValueFromPointer(event.clientX, svg);
  };
  const handlePointerMove = (event: React.PointerEvent<SVGElement>) => {
    if (!canAdjust || !event.currentTarget.hasPointerCapture(event.pointerId))
      return;
    const svg = event.currentTarget.ownerSVGElement;
    if (svg) setValueFromPointer(event.clientX, svg);
  };
  const handlePointerUp = (event: React.PointerEvent<SVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return (
    <g data-manipulative="measurement">
      <title id={`${idPrefix}-ms-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-ms-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + 24}
        y={viewport.y + 34}
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label} ({spec.unit})
      </text>

      {spec.instrument === 'ruler' && (
        <g>
          <rect
            x={left}
            y={baseY}
            width={width}
            height={78}
            rx={6}
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth={2}
          />
          {ticks.map((t, i) => {
            const tx = left + t.ratio * width;
            return (
              <g key={i}>
                <line
                  x1={tx}
                  y1={baseY}
                  x2={tx}
                  y2={baseY + 26}
                  stroke="#2B2E44"
                  strokeWidth={2}
                />
                <text
                  x={tx}
                  y={baseY + 52}
                  textAnchor="middle"
                  fill="#2B2E44"
                  fontSize={14}
                  fontWeight={600}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  {formatRationalDisplay(t.val)}
                </text>
              </g>
            );
          })}
          {/* Measured object bar from start to value */}
          <rect
            x={left + ((startN - minN) / span) * width}
            y={baseY - 46}
            width={Math.max(4, ((valN - startN) / span) * width)}
            height={32}
            rx={6}
            fill="#245570"
          />
          <circle
            cx={left + ((valN - minN) / span) * width}
            cy={baseY - 30}
            r={10}
            fill="#FFFFFF"
            stroke="#003049"
            strokeWidth={3}
            role={canAdjust ? 'slider' : undefined}
            aria-label="Move the ruler endpoint"
            aria-valuemin={adjustedMin}
            aria-valuemax={maxN}
            aria-valuenow={valN}
            aria-valuetext={`${formatRationalDisplay(spec.value)} ${spec.unit}`}
            tabIndex={canAdjust ? 0 : undefined}
            style={
              canAdjust
                ? { cursor: 'ew-resize', touchAction: 'none' }
                : undefined
            }
            onKeyDown={nudgeMeasuredValue}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          />
          {spec.showAnswer && (
            <text
              x={left}
              y={baseY + 130}
              fill="#245570"
              fontSize={20}
              fontWeight={700}
              fontFamily="'IBM Plex Mono', monospace"
            >
              Measured length:{' '}
              {formatRationalDisplay(subtract(spec.value, spec.start))}{' '}
              {spec.unit}
            </text>
          )}
        </g>
      )}

      {spec.instrument === 'thermometer' && (
        <g>
          {(() => {
            const tubeX = viewport.x + 260;
            const tubeTop = viewport.y + 88;
            const tubeH = 340;
            const ratio = (valN - minN) / span;
            const fillH = Math.max(0, Math.min(tubeH, ratio * tubeH));
            const zeroRatio = (0 - minN) / span;
            const zeroY = tubeTop + tubeH - zeroRatio * tubeH;
            return (
              <g>
                <rect
                  x={tubeX}
                  y={tubeTop}
                  width={36}
                  height={tubeH}
                  rx={18}
                  fill="#F4EFDA"
                  stroke="#49465B"
                  strokeWidth={2}
                />
                <rect
                  x={tubeX + 4}
                  y={tubeTop + tubeH - fillH}
                  width={28}
                  height={fillH}
                  rx={12}
                  fill="#E11D48"
                />
                <circle
                  cx={tubeX + 18}
                  cy={tubeTop + tubeH + 14}
                  r={24}
                  fill="#E11D48"
                  stroke="#49465B"
                  strokeWidth={2}
                />
                {minN <= 0 && maxN >= 0 && (
                  <g>
                    <line
                      x1={tubeX - 18}
                      y1={zeroY}
                      x2={tubeX + 54}
                      y2={zeroY}
                      stroke="#245570"
                      strokeWidth={2.5}
                    />
                    <text
                      x={tubeX - 28}
                      y={zeroY + 5}
                      textAnchor="end"
                      fill="#245570"
                      fontSize={16}
                      fontWeight={700}
                      fontFamily="'IBM Plex Mono', monospace"
                    >
                      0
                    </text>
                  </g>
                )}
                {ticks.map((t, i) => {
                  const ty = tubeTop + tubeH - t.ratio * tubeH;
                  return (
                    <g key={i}>
                      <line
                        x1={tubeX + 36}
                        y1={ty}
                        x2={tubeX + 52}
                        y2={ty}
                        stroke="#49465B"
                        strokeWidth={1.5}
                      />
                      <text
                        x={tubeX + 60}
                        y={ty + 5}
                        fill="#49465B"
                        fontSize={14}
                        fontFamily="'IBM Plex Mono', monospace"
                      >
                        {formatRationalDisplay(t.val)} {spec.unit}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })()}
        </g>
      )}

      {spec.instrument === 'vessel' && (
        <g>
          {(() => {
            const vx = viewport.x + 280;
            const vy = viewport.y + 88;
            const vw = 180;
            const vh = 340;
            const ratio = (valN - minN) / span;
            const fillH = Math.max(0, Math.min(vh, ratio * vh));
            return (
              <g>
                <rect
                  x={vx}
                  y={vy + vh - fillH}
                  width={vw}
                  height={fillH}
                  fill="#38BDF8"
                  opacity={0.55}
                />
                <rect
                  x={vx}
                  y={vy}
                  width={vw}
                  height={vh}
                  fill="none"
                  stroke="#2B2E44"
                  strokeWidth={3}
                />
                {ticks.map((t, i) => {
                  const ty = vy + vh - t.ratio * vh;
                  return (
                    <g key={i}>
                      <line
                        x1={vx + vw - 22}
                        y1={ty}
                        x2={vx + vw}
                        y2={ty}
                        stroke="#2B2E44"
                        strokeWidth={2}
                      />
                      <text
                        x={vx + vw + 14}
                        y={ty + 5}
                        fill="#2B2E44"
                        fontSize={14}
                        fontWeight={600}
                        fontFamily="'IBM Plex Mono', monospace"
                      >
                        {formatRationalDisplay(t.val)} {spec.unit}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })()}
        </g>
      )}

      {spec.instrument === 'scale' && (
        <g>
          <line
            x1={left}
            y1={baseY}
            x2={left + width}
            y2={baseY}
            stroke="#2B2E44"
            strokeWidth={3.5}
          />
          {ticks.map((t, i) => {
            const tx = left + t.ratio * width;
            return (
              <g key={i}>
                <line
                  x1={tx}
                  y1={baseY - 14}
                  x2={tx}
                  y2={baseY + 14}
                  stroke="#2B2E44"
                  strokeWidth={2}
                />
                <text
                  x={tx}
                  y={baseY + 38}
                  textAnchor="middle"
                  fill="#49465B"
                  fontSize={14}
                  fontWeight={600}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  {formatRationalDisplay(t.val)} {spec.unit}
                </text>
              </g>
            );
          })}
          <polygon
            points={`${left + ((valN - minN) / span) * width},${baseY - 16} ${left + ((valN - minN) / span) * width - 10},${baseY - 40} ${left + ((valN - minN) / span) * width + 10},${baseY - 40}`}
            fill="#E11D48"
            role={canAdjust ? 'slider' : undefined}
            aria-label="Move the scale marker"
            aria-valuemin={minN}
            aria-valuemax={maxN}
            aria-valuenow={valN}
            aria-valuetext={`${formatRationalDisplay(spec.value)} ${spec.unit}`}
            tabIndex={canAdjust ? 0 : undefined}
            style={
              canAdjust
                ? { cursor: 'ew-resize', touchAction: 'none' }
                : undefined
            }
            onKeyDown={nudgeMeasuredValue}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          />
        </g>
      )}

      {spec.showAnswer && spec.instrument !== 'ruler' && (
        <text
          x={viewport.x + 24}
          y={viewport.y + viewport.height - 20}
          fill="#245570"
          fontSize={20}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', monospace"
        >
          Reading: {formatRationalDisplay(spec.value)} {spec.unit}
        </text>
      )}
    </g>
  );
}
