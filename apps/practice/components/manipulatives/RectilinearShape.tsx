import React from 'react';
import {
  polygonShoelaceArea,
  validateSimplePolygon,
} from '../../lib/math/geometry';
import type { ManipulativeProps } from './types';

export function RectilinearShape({
  spec,
  idPrefix,
  viewport,
}: ManipulativeProps<'rectilinear'>) {
  const pts = validateSimplePolygon(spec.vertices);
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const minX = Math.min(0, ...xs);
  const maxX = Math.max(1, ...xs);
  const minY = Math.min(0, ...ys);
  const maxY = Math.max(1, ...ys);

  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scale = Math.min(
    (viewport.width - 260) / spanX,
    (viewport.height - 150) / spanY,
  );
  const ox = viewport.x + 120;
  const oy = viewport.y + 84;
  const mapX = (x: number) => ox + (x - minX) * scale;
  const mapY = (y: number) => oy + (maxY - y) * scale;

  // Disjointness check between fullCells and halfCells
  const fullSet = new Set(spec.fullCells.map((c) => `${c.x},${c.y}`));
  for (const h of spec.halfCells) {
    if (fullSet.has(`${h.x},${h.y}`)) {
      throw new RangeError(
        `RectilinearShape cell (${h.x},${h.y}) cannot be both full and half`,
      );
    }
  }

  const polyPoints = pts.map((p) => `${mapX(p.x)},${mapY(p.y)}`).join(' ');
  const exactArea = polygonShoelaceArea(pts);
  const estArea = spec.fullCells.length + spec.halfCells.length / 2;
  const isEstimate = spec.halfCells.length > 0;

  return (
    <g data-manipulative="rectilinear">
      <title id={`${idPrefix}-rect-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-rect-desc`}>{spec.instructions}</desc>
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
      {spec.gridVisible && (
        <g>
          {Array.from({ length: Math.ceil(spanX) + 1 }, (_, gx) => {
            const x = mapX(minX + gx);
            return (
              <line
                key={`gx-${gx}`}
                x1={x}
                y1={mapY(maxY)}
                x2={x}
                y2={mapY(minY)}
                stroke="#CBD5E1"
                strokeWidth={1}
              />
            );
          })}
          {Array.from({ length: Math.ceil(spanY) + 1 }, (_, gy) => {
            const y = mapY(minY + gy);
            return (
              <line
                key={`gy-${gy}`}
                x1={mapX(minX)}
                y1={y}
                x2={mapX(maxX)}
                y2={y}
                stroke="#CBD5E1"
                strokeWidth={1}
              />
            );
          })}
        </g>
      )}
      {spec.fullCells.map((c, i) => (
        <rect
          key={`full-${i}`}
          x={mapX(c.x)}
          y={mapY(c.y + 1)}
          width={scale}
          height={scale}
          fill="#38BDF8"
          opacity={0.38}
        />
      ))}
      {spec.halfCells.map((c, i) => (
        <rect
          key={`half-${i}`}
          x={mapX(c.x)}
          y={mapY(c.y + 1)}
          width={scale}
          height={scale}
          fill="#F59E0B"
          opacity={0.35}
        />
      ))}
      <polygon
        points={polyPoints}
        fill="#245570"
        fillOpacity={0.2}
        stroke="#2B2E44"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {spec.showAnswer && (
        <text
          x={viewport.x + 24}
          y={viewport.y + viewport.height - 20}
          fill="#2B2E44"
          fontSize={19}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', monospace"
        >
          {isEstimate
            ? `Estimated area ≈ ${estArea} ${spec.unit}² (${spec.fullCells.length} full + ${spec.halfCells.length} half cells)`
            : `Exact area: ${Number(exactArea.toFixed(2))} ${spec.unit}²`}
        </text>
      )}
    </g>
  );
}
