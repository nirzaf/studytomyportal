import React, { useRef } from 'react';
import type { ManipulativeProps } from './types';

export function CoordinateGrid({
  spec,
  response,
  idPrefix,
  viewport,
  disabled,
  onChange,
  onSpecChange,
  reducedMotion,
  renderMode,
}: ManipulativeProps<'coordinates'>) {
  const draggingPointerId = useRef<number | null>(null);
  if (
    !Number.isFinite(spec.xMin) ||
    !Number.isFinite(spec.xMax) ||
    !Number.isFinite(spec.yMin) ||
    !Number.isFinite(spec.yMax) ||
    spec.xMin >= spec.xMax ||
    spec.yMin >= spec.yMax
  ) {
    throw new RangeError(
      'CoordinateGrid requires finite bounds with min < max',
    );
  }

  const size = Math.min(viewport.width - 260, viewport.height - 130, 420);
  const left = viewport.x + 120;
  const top = viewport.y + 72;
  const xSpan = spec.xMax - spec.xMin;
  const ySpan = spec.yMax - spec.yMin;

  const mapX = (x: number) => left + (size * (x - spec.xMin)) / xSpan;
  const mapY = (y: number) => top + (size * (spec.yMax - y)) / ySpan;

  const activePoints =
    spec.mode !== 'explore' && response?.kind === 'points'
      ? response.values.map((p, idx) => ({ id: `resp-${idx}`, point: p }))
      : spec.points;

  const pointAtPointer = (
    clientX: number,
    clientY: number,
    svg: SVGSVGElement,
  ) => {
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const local = pt.matrixTransform(ctm.inverse());
    const rawX = spec.xMin + ((local.x - left) / size) * xSpan;
    const rawY = spec.yMax - ((local.y - top) / size) * ySpan;
    const sx = Math.max(spec.xMin, Math.min(spec.xMax, Math.round(rawX)));
    const sy = Math.max(spec.yMin, Math.min(spec.yMax, Math.round(rawY)));
    return { x: sx, y: sy };
  };

  const setPoint = (index: number, point: { x: number; y: number }) => {
    if (disabled) return;
    if (spec.mode === 'explore') {
      const updated =
        spec.points.length > 0
          ? spec.points.map((p, i) => (i === index ? { ...p, point } : p))
          : [{ id: 'p1', point }];
      onSpecChange({ ...spec, points: updated });
    } else {
      const existing = response?.kind === 'points' ? response.values : [];
      const values =
        existing.length > 0
          ? existing.map((current, pointIndex) =>
              pointIndex === index ? point : current,
            )
          : [point];
      onChange({
        kind: 'points',
        values,
        ordered: true,
      });
    }
  };

  const placePoint = (e: React.PointerEvent<SVGRectElement>, index = 0) => {
    if (disabled) return;
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const point = pointAtPointer(e.clientX, e.clientY, svg);
    if (point) setPoint(index, point);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGRectElement>) => {
    if (disabled) return;
    draggingPointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    placePoint(e);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (draggingPointerId.current !== e.pointerId) return;
    placePoint(e);
  };

  return (
    <g data-manipulative="coordinates">
      <title id={`${idPrefix}-coord-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-coord-desc`}>{spec.instructions}</desc>
      <text
        x={viewport.x + 24}
        y={viewport.y + 34}
        pointerEvents="none"
        fill="#2B2E44"
        fontSize={22}
        fontWeight={700}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {spec.label}
      </text>
      <rect
        x={left}
        y={top}
        width={size}
        height={size}
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth={1.5}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => {
          draggingPointerId.current = null;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          draggingPointerId.current = null;
        }}
        style={{
          touchAction: 'none',
          cursor: disabled ? 'default' : 'crosshair',
        }}
      />
      {spec.gridVisible &&
        Array.from({ length: Math.floor(xSpan) + 1 }, (_, i) => {
          const val = spec.xMin + i;
          const px = mapX(val);
          return (
            <g key={`x-${val}`}>
              <line
                x1={px}
                y1={top}
                x2={px}
                y2={top + size}
                pointerEvents="none"
                stroke="#E0D9C3"
                strokeWidth={1}
              />
              <text
                x={px}
                y={top + size + 22}
                pointerEvents="none"
                textAnchor="middle"
                fill="#5C5668"
                fontSize={13}
                fontWeight={600}
                fontFamily="'IBM Plex Mono', monospace"
              >
                {val}
              </text>
            </g>
          );
        })}
      {spec.gridVisible &&
        Array.from({ length: Math.floor(ySpan) + 1 }, (_, i) => {
          const val = spec.yMin + i;
          const py = mapY(val);
          return (
            <g key={`y-${val}`}>
              <line
                x1={left}
                y1={py}
                x2={left + size}
                y2={py}
                pointerEvents="none"
                stroke="#E0D9C3"
                strokeWidth={1}
              />
              <text
                x={left - 14}
                y={py + 4}
                pointerEvents="none"
                textAnchor="end"
                fill="#5C5668"
                fontSize={13}
                fontWeight={600}
                fontFamily="'IBM Plex Mono', monospace"
              >
                {val}
              </text>
            </g>
          );
        })}
      {/* Axes */}
      {spec.yMin <= 0 && spec.yMax >= 0 && (
        <line
          x1={left}
          y1={mapY(0)}
          x2={left + size}
          y2={mapY(0)}
          pointerEvents="none"
          stroke="#2B2E44"
          strokeWidth={2.5}
        />
      )}
      {spec.xMin <= 0 && spec.xMax >= 0 && (
        <line
          x1={mapX(0)}
          y1={top}
          x2={mapX(0)}
          y2={top + size}
          pointerEvents="none"
          stroke="#2B2E44"
          strokeWidth={2.5}
        />
      )}
      {spec.mirror && (
        <line
          x1={spec.mirror.axis === 'x' ? mapX(spec.mirror.at) : left}
          y1={spec.mirror.axis === 'y' ? mapY(spec.mirror.at) : top}
          x2={spec.mirror.axis === 'x' ? mapX(spec.mirror.at) : left + size}
          y2={spec.mirror.axis === 'y' ? mapY(spec.mirror.at) : top + size}
          pointerEvents="none"
          stroke="#E11D48"
          strokeWidth={2.5}
          strokeDasharray="8 5"
        />
      )}
      {activePoints.length >= 2 && (
        <polygon
          points={activePoints
            .map((p) => `${mapX(p.point.x)},${mapY(p.point.y)}`)
            .join(' ')}
          pointerEvents="none"
          fill="#245570"
          fillOpacity={0.14}
          stroke="#245570"
          strokeWidth={2}
        />
      )}
      {activePoints.map((pt, ptIndex) => (
        <g key={pt.id}>
          <circle
            cx={mapX(pt.point.x)}
            cy={mapY(pt.point.y)}
            r={7}
            fill="#245570"
            stroke="#FFFFFF"
            strokeWidth={2}
            role={spec.mode === 'explore' ? 'slider' : undefined}
            aria-label={`Move point ${pt.id}`}
            aria-valuemin={spec.xMin}
            aria-valuemax={spec.xMax}
            aria-valuenow={pt.point.x}
            aria-valuetext={`Point ${pt.id}: ${pt.point.x}, ${pt.point.y}`}
            tabIndex={spec.mode === 'explore' && !disabled ? 0 : undefined}
            onKeyDown={(event) => {
              if (spec.mode !== 'explore' || disabled) return;
              const dx =
                event.key === 'ArrowLeft'
                  ? -1
                  : event.key === 'ArrowRight'
                    ? 1
                    : 0;
              const dy =
                event.key === 'ArrowDown'
                  ? -1
                  : event.key === 'ArrowUp'
                    ? 1
                    : 0;
              if (!dx && !dy) return;
              event.preventDefault();
              event.stopPropagation();
              setPoint(ptIndex, {
                x: Math.max(spec.xMin, Math.min(spec.xMax, pt.point.x + dx)),
                y: Math.max(spec.yMin, Math.min(spec.yMax, pt.point.y + dy)),
              });
            }}
            onPointerDown={(event) => {
              if (spec.mode !== 'explore' || disabled) return;
              event.stopPropagation();
              event.currentTarget.setPointerCapture(event.pointerId);
              const svg = event.currentTarget.ownerSVGElement;
              const point = svg
                ? pointAtPointer(event.clientX, event.clientY, svg)
                : null;
              if (point) setPoint(ptIndex, point);
            }}
            onPointerMove={(event) => {
              if (
                spec.mode !== 'explore' ||
                disabled ||
                !event.currentTarget.hasPointerCapture(event.pointerId)
              )
                return;
              const svg = event.currentTarget.ownerSVGElement;
              const point = svg
                ? pointAtPointer(event.clientX, event.clientY, svg)
                : null;
              if (point) setPoint(ptIndex, point);
            }}
            onPointerUp={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId))
                event.currentTarget.releasePointerCapture(event.pointerId);
            }}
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
          />
          {spec.showAnswer && (
            <text
              x={mapX(pt.point.x) + 10}
              y={mapY(pt.point.y) - 8}
              fill="#2B2E44"
              fontSize={14}
              fontWeight={700}
              fontFamily="'IBM Plex Mono', monospace"
            >
              ({pt.point.x}, {pt.point.y})
            </text>
          )}
        </g>
      ))}
    </g>
  );
}
