import React from 'react';
import { validateSimplePolygon } from '../../lib/math/geometry';
import type { ManipulativeProps } from './types';

export function PolygonModel({
  spec,
  idPrefix,
  viewport,
  disabled,
  onSpecChange,
  reducedMotion,
  renderMode,
}: ManipulativeProps<'polygon'>) {
  const pts = validateSimplePolygon(spec.vertices);
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const stableFrame = spec.viewBounds ?? {
    minX: minX - spanX * 0.5,
    maxX: maxX + spanX * 0.5,
    minY: minY - spanY * 0.5,
    maxY: maxY + spanY * 0.5,
  };
  const scale = Math.min(
    (viewport.width - 240) / Math.max(1, stableFrame.maxX - stableFrame.minX),
    (viewport.height - 160) / Math.max(1, stableFrame.maxY - stableFrame.minY),
  );
  const ox =
    viewport.x +
    (viewport.width - (stableFrame.maxX - stableFrame.minX) * scale) / 2;
  const oy =
    viewport.y +
    (viewport.height - (stableFrame.maxY - stableFrame.minY) * scale) / 2;

  const mapX = (x: number) => ox + (x - stableFrame.minX) * scale;
  const mapY = (y: number) => oy + (stableFrame.maxY - y) * scale;

  const mapped = pts.map((p) => ({ x: mapX(p.x), y: mapY(p.y) }));
  const updateVertex = (index: number, x: number, y: number) => {
    if (disabled || spec.mode !== 'explore') return;
    const candidate = spec.vertices.map((point, pointIndex) =>
      pointIndex === index
        ? {
            x: Math.max(
              stableFrame.minX,
              Math.min(stableFrame.maxX, Number(x.toFixed(1))),
            ),
            y: Math.max(
              stableFrame.minY,
              Math.min(stableFrame.maxY, Number(y.toFixed(1))),
            ),
          }
        : point,
    );
    try {
      validateSimplePolygon(candidate);
      onSpecChange({ ...spec, vertices: candidate });
    } catch {
      // Keep the last valid outline if a vertex would cross another edge.
    }
  };
  const dragVertex = (
    index: number,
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
    updateVertex(
      index,
      stableFrame.minX + (local.x - ox) / scale,
      stableFrame.maxY - (local.y - oy) / scale,
    );
  };

  return (
    <g data-manipulative="polygon">
      <title id={`${idPrefix}-poly-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-poly-desc`}>{spec.instructions}</desc>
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
      <polygon
        points={mapped.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="#245570"
        fillOpacity={0.14}
        stroke="#2B2E44"
        strokeWidth={3.5}
        strokeLinejoin="round"
        style={
          spec.mode === 'explore' && renderMode === 'live' && !reducedMotion
            ? { transition: 'points 360ms ease-in-out' }
            : undefined
        }
      />
      {mapped.map((p, i) => {
        const next = mapped[(i + 1) % mapped.length];
        const prev = mapped[(i - 1 + mapped.length) % mapped.length];
        const v1 = { x: next.x - p.x, y: next.y - p.y };
        const v2 = { x: prev.x - p.x, y: prev.y - p.y };
        const dot = v1.x * v2.x + v1.y * v2.y;
        const len1 = Math.hypot(v1.x, v1.y);
        const len2 = Math.hypot(v2.x, v2.y);
        const isRight =
          len1 > 0 && len2 > 0 && Math.abs(dot) / (len1 * len2) < 1e-6;
        const sideLen = Math.hypot(
          pts[(i + 1) % pts.length].x - pts[i].x,
          pts[(i + 1) % pts.length].y - pts[i].y,
        );

        return (
          <g key={i}>
            {spec.showAngleMarks && isRight && len1 > 20 && len2 > 20 && (
              <path
                d={`M ${p.x + (v1.x / len1) * 16} ${p.y + (v1.y / len1) * 16} L ${p.x + (v1.x / len1) * 16 + (v2.x / len2) * 16} ${p.y + (v1.y / len1) * 16 + (v2.y / len2) * 16} L ${p.x + (v2.x / len2) * 16} ${p.y + (v2.y / len2) * 16}`}
                fill="none"
                stroke="#059669"
                strokeWidth={2.2}
              />
            )}
            <circle
              cx={p.x}
              cy={p.y}
              r={spec.mode === 'explore' ? 9 : 5.5}
              fill="#245570"
              stroke={spec.mode === 'explore' ? '#FFFFFF' : undefined}
              strokeWidth={spec.mode === 'explore' ? 2 : undefined}
              tabIndex={spec.mode === 'explore' && !disabled ? 0 : undefined}
              role={spec.mode === 'explore' ? 'slider' : undefined}
              aria-label={`Move vertex ${spec.labels[i] ?? i + 1}`}
              style={
                spec.mode === 'explore'
                  ? {
                      cursor: 'grab',
                      touchAction: 'none',
                      transition:
                        renderMode === 'live' && !reducedMotion
                          ? 'cx 360ms ease-in-out, cy 360ms ease-in-out'
                          : undefined,
                    }
                  : undefined
              }
              onKeyDown={(event) => {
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
                    ? -1
                    : event.key === 'ArrowRight'
                      ? 1
                      : 0;
                const dy =
                  event.key === 'ArrowUp'
                    ? 1
                    : event.key === 'ArrowDown'
                      ? -1
                      : 0;
                updateVertex(i, pts[i].x + dx, pts[i].y + dy);
              }}
              onPointerDown={(event) => {
                if (spec.mode !== 'explore' || disabled) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                dragVertex(i, event);
              }}
              onPointerMove={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId))
                  dragVertex(i, event);
              }}
              onPointerUp={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId))
                  event.currentTarget.releasePointerCapture(event.pointerId);
              }}
            />
            {spec.labels[i] && (
              <text
                x={p.x - 14}
                y={p.y - 12}
                fill="#2B2E44"
                fontSize={16}
                fontWeight={800}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                {spec.labels[i]}
              </text>
            )}
            {spec.showSideLengths && (
              <text
                x={(p.x + next.x) / 2}
                y={(p.y + next.y) / 2 - 8}
                textAnchor="middle"
                fill="#49465B"
                fontSize={14}
                fontWeight={700}
                fontFamily="'IBM Plex Mono', monospace"
              >
                {Number(sideLen.toFixed(2))}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
