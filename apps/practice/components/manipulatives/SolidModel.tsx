import React, { useEffect, useRef, useState } from 'react';
import type { SolidName } from '../../lib/curriculum/types';
import { POLYHEDRAL_MESHES, polyhedralCounts } from '../../lib/math/geometry';
import { foldNetFaces, NET_TEMPLATES } from '../../lib/math/nets';
import type { ManipulativeProps } from './types';

function isPolyhedralName(
  name: SolidName,
): name is keyof typeof POLYHEDRAL_MESHES {
  return Object.hasOwn(POLYHEDRAL_MESHES, name);
}

function project3D(
  pt: readonly [number, number, number],
  yawDeg: number,
  pitchDeg: number,
): { x: number; y: number } {
  const yr = (yawDeg * Math.PI) / 180;
  const pr = (pitchDeg * Math.PI) / 180;
  const x1 = pt[0] * Math.cos(yr) - pt[1] * Math.sin(yr);
  const y1 = pt[0] * Math.sin(yr) + pt[1] * Math.cos(yr);
  const z1 = pt[2];
  const y2 = y1 * Math.cos(pr) - z1 * Math.sin(pr);
  return { x: x1, y: -(y1 * Math.sin(pr) + z1 * Math.cos(pr)) + y2 * 0.2 };
}

export function SolidModel({
  spec,
  idPrefix,
  viewport,
  disabled,
  renderMode,
  reducedMotion,
}: ManipulativeProps<'solid'>) {
  const [yawDeg, setYawDeg] = useState(30);
  const [foldProgress, setFoldProgress] = useState(
    spec.view === 'solid' ? 1 : 0,
  );
  const [folding, setFolding] = useState(false);
  const previousView = useRef(spec.view);
  const rotationDrag = useRef<{ pointerId: number; lastX: number } | null>(
    null,
  );
  const effectiveYaw = renderMode === 'export' ? 30 : yawDeg;
  const netTemplate = spec.netTemplateId
    ? NET_TEMPLATES[spec.netTemplateId]
    : null;

  useEffect(() => {
    const previous = previousView.current;
    previousView.current = spec.view;
    if (
      !netTemplate ||
      !(
        (previous === 'net' && spec.view === 'solid') ||
        (previous === 'solid' && spec.view === 'net')
      )
    ) {
      return;
    }

    const target = spec.view === 'solid' ? 1 : 0;
    if (renderMode === 'export' || reducedMotion) {
      setFoldProgress(target);
      setFolding(false);
      return;
    }

    const start = target === 1 ? 0 : 1;
    setFoldProgress(start);
    setFolding(true);
    let frame = 0;
    let animationFrame = 0;
    const animate = (now: number) => {
      if (frame === 0) frame = now;
      const progress = Math.min(1, (now - frame) / 700);
      const eased =
        progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      setFoldProgress(start + (target - start) * eased);
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setFolding(false);
      }
    };
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [netTemplate, reducedMotion, renderMode, spec.view]);

  const renderHingedNet = (progress: number) => {
    if (!netTemplate) return null;
    const projected = foldNetFaces(netTemplate, progress).map((face) => ({
      id: face.id,
      points: face.vertices.map((point) => project3D(point, effectiveYaw, -20)),
    }));
    const allPoints = projected.flatMap((face) => face.points);
    const minX = Math.min(...allPoints.map((point) => point.x));
    const maxX = Math.max(...allPoints.map((point) => point.x));
    const minY = Math.min(...allPoints.map((point) => point.y));
    const maxY = Math.max(...allPoints.map((point) => point.y));
    const scale = Math.min(
      (viewport.width - 260) / Math.max(1, maxX - minX),
      (viewport.height - 190) / Math.max(1, maxY - minY),
    );
    const left = viewport.x + (viewport.width - (maxX - minX) * scale) / 2;
    const top =
      viewport.y + 100 + (viewport.height - 150 - (maxY - minY) * scale) / 2;
    const map = (point: { x: number; y: number }) => ({
      x: left + (point.x - minX) * scale,
      y: top + (point.y - minY) * scale,
    });
    return (
      <g data-manipulative="solid" data-fold-progress={progress.toFixed(3)}>
        <title id={`${idPrefix}-sol-title`}>{spec.label}</title>
        <desc id={`${idPrefix}-sol-desc`}>
          Each face rotates around its shared edge as the net folds.
        </desc>
        <text
          x={viewport.x + 24}
          y={viewport.y + 34}
          fill="#2B2E44"
          fontSize={22}
          fontWeight={700}
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        >
          {spec.label} · Folding {Math.round(progress * 100)}%
        </text>
        {projected.map((face) => {
          const points = face.points.map(map);
          const center = points.reduce(
            (sum, point) => ({
              x: sum.x + point.x / points.length,
              y: sum.y + point.y / points.length,
            }),
            { x: 0, y: 0 },
          );
          return (
            <g key={face.id}>
              <polygon
                points={points
                  .map((point) => `${point.x},${point.y}`)
                  .join(' ')}
                fill="#BAE6FD"
                fillOpacity={0.82}
                stroke="#003049"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <text
                x={center.x}
                y={center.y + 5}
                textAnchor="middle"
                fill="#2B2E44"
                fontSize={15}
                fontWeight={800}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                {face.id}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  if (
    netTemplate &&
    renderMode === 'live' &&
    !reducedMotion &&
    (folding ||
      (spec.view === 'solid' && foldProgress < 1) ||
      (spec.view === 'net' && foldProgress > 0))
  ) {
    return renderHingedNet(foldProgress);
  }

  if (spec.view === 'net') {
    const template = netTemplate;
    if (template) {
      const allPts = template.faces.flatMap((f) => f.vertices);
      const minX = Math.min(...allPts.map((p) => p.x));
      const maxX = Math.max(...allPts.map((p) => p.x));
      const minY = Math.min(...allPts.map((p) => p.y));
      const maxY = Math.max(...allPts.map((p) => p.y));
      const scale = Math.min(
        (viewport.width - 200) / Math.max(1, maxX - minX),
        (viewport.height - 160) / Math.max(1, maxY - minY),
      );
      const ox = viewport.x + 100;
      const oy = viewport.y + 84;
      return (
        <g data-manipulative="solid">
          <title id={`${idPrefix}-sol-title`}>{spec.label}</title>
          <desc id={`${idPrefix}-sol-desc`}>{spec.instructions}</desc>
          <text
            x={viewport.x + 24}
            y={viewport.y + 34}
            fill="#2B2E44"
            fontSize={22}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            {spec.label} (Flat net)
          </text>
          {template.faces.map((face) => {
            const ptsStr = face.vertices
              .map(
                (v) =>
                  `${ox + (v.x - minX) * scale},${oy + (maxY - v.y) * scale}`,
              )
              .join(' ');
            const cx =
              ox +
              (face.vertices.reduce((s, v) => s + v.x, 0) /
                face.vertices.length -
                minX) *
                scale;
            const cy =
              oy +
              (maxY -
                face.vertices.reduce((s, v) => s + v.y, 0) /
                  face.vertices.length) *
                scale;
            return (
              <g key={face.id}>
                <polygon
                  points={ptsStr}
                  fill="#F9EFCD"
                  stroke="#245570"
                  strokeWidth={2.5}
                />
                <text
                  x={cx}
                  y={cy + 6}
                  textAnchor="middle"
                  fill="#2B2E44"
                  fontSize={16}
                  fontWeight={800}
                  fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                >
                  {face.id}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    // Cell-based cube net (6 cells)
    const cells = spec.netCells;
    const minX = Math.min(0, ...cells.map((c) => c.x));
    const maxX = Math.max(1, ...cells.map((c) => c.x + 1));
    const minY = Math.min(0, ...cells.map((c) => c.y));
    const maxY = Math.max(1, ...cells.map((c) => c.y + 1));
    const cellPx = Math.min(
      (viewport.width - 200) / Math.max(1, maxX - minX),
      (viewport.height - 160) / Math.max(1, maxY - minY),
      84,
    );
    const ox = viewport.x + 160;
    const oy = viewport.y + 96;
    return (
      <g data-manipulative="solid">
        <title id={`${idPrefix}-sol-title`}>{spec.label}</title>
        <desc id={`${idPrefix}-sol-desc`}>{spec.instructions}</desc>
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
        {cells.map((c, idx) => (
          <rect
            key={idx}
            x={ox + (c.x - minX) * cellPx}
            y={oy + (maxY - c.y - 1) * cellPx}
            width={cellPx}
            height={cellPx}
            fill="#F9EFCD"
            stroke="#245570"
            strokeWidth={2.5}
          />
        ))}
      </g>
    );
  }

  if (spec.view === 'unit-cubes') {
    const w = Math.max(0, Math.floor(spec.dimensions.width));
    const d = Math.max(0, Math.floor(spec.dimensions.depth));
    const h = Math.max(0, Math.floor(spec.dimensions.height));
    const total = w * d * h;
    const cx = viewport.x + viewport.width * 0.45;
    const cy = viewport.y + viewport.height * 0.62;

    if (total === 0) {
      return (
        <g data-manipulative="solid">
          <title id={`${idPrefix}-sol-title`}>{spec.label}</title>
          <desc id={`${idPrefix}-sol-desc`}>{spec.instructions}</desc>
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
          <rect
            x={cx - 140}
            y={cy - 80}
            width={280}
            height={110}
            rx={14}
            fill="#F9F7ED"
            stroke="#94A3B8"
            strokeDasharray="8 6"
            strokeWidth={2}
          />
          <text
            x={cx}
            y={cy - 18}
            textAnchor="middle"
            fill="#5C5668"
            fontSize={22}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            0 unit cubes
          </text>
        </g>
      );
    }

    // Render at most 125 separate cubes; otherwise show 1 complete layer × h layers
    const renderLayers = total <= 125 ? h : 1;
    const cubeSize = Math.min(34, 240 / Math.max(w, d, renderLayers));
    const cubes: React.ReactNode[] = [];
    for (let z = 0; z < renderLayers; z += 1) {
      for (let y = d - 1; y >= 0; y -= 1) {
        for (let x = 0; x < w; x += 1) {
          const sx = cx + (x - y) * cubeSize * 0.85;
          const sy = cy + (x + y) * cubeSize * 0.42 - z * cubeSize * 0.92;
          cubes.push(
            <g key={`${x}-${y}-${z}`}>
              <polygon
                points={`${sx},${sy - cubeSize * 0.42} ${sx + cubeSize * 0.85},${sy} ${sx},${sy + cubeSize * 0.42} ${sx - cubeSize * 0.85},${sy}`}
                fill="#7DD3FC"
                stroke="#003049"
                strokeWidth={1.2}
              />
              <polygon
                points={`${sx - cubeSize * 0.85},${sy} ${sx},${sy + cubeSize * 0.42} ${sx},${sy + cubeSize * 1.34} ${sx - cubeSize * 0.85},${sy + cubeSize * 0.92}`}
                fill="#245570"
                stroke="#003049"
                strokeWidth={1.2}
              />
              <polygon
                points={`${sx},${sy + cubeSize * 0.42} ${sx + cubeSize * 0.85},${sy} ${sx + cubeSize * 0.85},${sy + cubeSize * 0.92} ${sx},${sy + cubeSize * 1.34}`}
                fill="#38BDF8"
                stroke="#003049"
                strokeWidth={1.2}
              />
            </g>,
          );
        }
      }
    }

    return (
      <g data-manipulative="solid">
        <title id={`${idPrefix}-sol-title`}>{spec.label}</title>
        <desc id={`${idPrefix}-sol-desc`}>{spec.instructions}</desc>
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
        {cubes}
        {total > 125 && (
          <text
            x={viewport.x + 24}
            y={viewport.y + 84}
            fill="#003049"
            fontSize={18}
            fontWeight={700}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Showing 1 layer of {w} × {d} = {w * d} cubes × {h} layers
          </text>
        )}
        {spec.showAnswer && (
          <text
            x={viewport.x + 24}
            y={viewport.y + viewport.height - 20}
            fill="#2B2E44"
            fontSize={20}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', monospace"
          >
            {w} × {d} × {h} = {total} unit cubes
          </text>
        )}
      </g>
    );
  }

  // 3D solid projection
  const cx = viewport.x + viewport.width * 0.42;
  const cy = viewport.y + viewport.height * 0.54;

  return (
    <g data-manipulative="solid">
      <title id={`${idPrefix}-sol-title`}>{spec.label}</title>
      <desc id={`${idPrefix}-sol-desc`}>{spec.instructions}</desc>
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
      {spec.name === 'cylinder' ||
      spec.name === 'cone' ||
      spec.name === 'sphere' ? (
        <g>
          {spec.name === 'sphere' && (
            <g>
              <circle
                cx={cx}
                cy={cy}
                r={120}
                fill="#F9EFCD"
                stroke="#245570"
                strokeWidth={3}
              />
              <ellipse
                cx={cx}
                cy={cy}
                rx={120}
                ry={34}
                fill="none"
                stroke="#245570"
                strokeDasharray="6 4"
                strokeWidth={2}
              />
            </g>
          )}
          {spec.name === 'cylinder' && (
            <g>
              <path
                d={`M ${cx - 90} ${cy - 90} L ${cx - 90} ${cy + 90} A 90 28 0 0 0 ${cx + 90} ${cy + 90} L ${cx + 90} ${cy - 90} Z`}
                fill="#F9EFCD"
                stroke="#245570"
                strokeWidth={3}
              />
              <ellipse
                cx={cx}
                cy={cy - 90}
                rx={90}
                ry={28}
                fill="#BAE6FD"
                stroke="#245570"
                strokeWidth={3}
              />
            </g>
          )}
          {spec.name === 'cone' && (
            <g>
              <path
                d={`M ${cx} ${cy - 120} L ${cx - 96} ${cy + 90} A 96 28 0 0 0 ${cx + 96} ${cy + 90} Z`}
                fill="#F9EFCD"
                stroke="#245570"
                strokeWidth={3}
              />
              <ellipse
                cx={cx}
                cy={cy + 90}
                rx={96}
                ry={28}
                fill="none"
                stroke="#245570"
                strokeDasharray="6 4"
                strokeWidth={2}
              />
            </g>
          )}
          {spec.showAnswer && (
            <text
              x={viewport.x + 24}
              y={viewport.y + viewport.height - 20}
              fill="#2B2E44"
              fontSize={19}
              fontWeight={700}
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            >
              {spec.name === 'cylinder'
                ? '2 flat circular surfaces · 1 curved surface'
                : spec.name === 'cone'
                  ? '1 flat circular surface · 1 curved surface'
                  : '0 flat surfaces · 1 curved surface'}
            </text>
          )}
        </g>
      ) : isPolyhedralName(spec.name) ? (
        (() => {
          const mesh = POLYHEDRAL_MESHES[spec.name];
          const counts = polyhedralCounts(spec.name);
          const scale =
            spec.name === 'cuboid' || spec.name === 'triangular-prism'
              ? 46
              : 120;
          const proj = mesh.vertices.map((v) => {
            const p = project3D(
              [v[0] - 0.5, v[1] - 0.5, v[2] - 0.5],
              effectiveYaw,
              24,
            );
            return { x: cx + p.x * scale, y: cy + p.y * scale };
          });
          return (
            <g
              onPointerDown={(event) => {
                if (disabled || renderMode !== 'live' || event.button !== 0)
                  return;
                rotationDrag.current = {
                  pointerId: event.pointerId,
                  lastX: event.clientX,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                const drag = rotationDrag.current;
                if (
                  disabled ||
                  renderMode !== 'live' ||
                  !drag ||
                  drag.pointerId !== event.pointerId ||
                  !event.currentTarget.hasPointerCapture(event.pointerId)
                )
                  return;
                const delta = event.clientX - drag.lastX;
                if (Math.abs(delta) >= 2)
                  setYawDeg((yaw) => (yaw + delta * 0.75 + 360) % 360);
                rotationDrag.current = {
                  pointerId: event.pointerId,
                  lastX: event.clientX,
                };
              }}
              onPointerUp={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId))
                  event.currentTarget.releasePointerCapture(event.pointerId);
                rotationDrag.current = null;
              }}
              onPointerCancel={() => {
                rotationDrag.current = null;
              }}
              style={
                !disabled && renderMode === 'live'
                  ? { cursor: 'grab', touchAction: 'none' }
                  : undefined
              }
            >
              {mesh.faces.map((face, fi) => (
                <polygon
                  key={fi}
                  points={face
                    .map((vi) => `${proj[vi].x},${proj[vi].y}`)
                    .join(' ')}
                  fill="#245570"
                  fillOpacity={0.14}
                  stroke="#2B2E44"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
              ))}
              {proj.map((p, vi) => (
                <circle key={vi} cx={p.x} cy={p.y} r={5} fill="#D97706" />
              ))}
              {!disabled && renderMode === 'live' && (
                <g
                  onClick={() => setYawDeg((y) => (y + 15) % 360)}
                  role="button"
                  aria-label="Rotate solid 15 degrees"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter' && event.key !== ' ') return;
                    event.preventDefault();
                    setYawDeg((y) => (y + 15) % 360);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={viewport.x + viewport.width - 170}
                    y={viewport.y + 16}
                    width={146}
                    height={44}
                    rx={8}
                    fill="#F4EFDA"
                    stroke="#CBD5E1"
                  />
                  <text
                    x={viewport.x + viewport.width - 97}
                    y={viewport.y + 43}
                    textAnchor="middle"
                    fill="#2B2E44"
                    fontSize={14}
                    fontWeight={700}
                    fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                  >
                    Rotate +15°
                  </text>
                </g>
              )}
              {spec.showAnswer && (
                <text
                  x={viewport.x + 24}
                  y={viewport.y + viewport.height - 20}
                  fill="#2B2E44"
                  fontSize={19}
                  fontWeight={700}
                  fontFamily="'IBM Plex Mono', monospace"
                >
                  Faces: {counts.faces} · Edges: {counts.edges} · Vertices:{' '}
                  {counts.vertices}
                </text>
              )}
            </g>
          );
        })()
      ) : null}
    </g>
  );
}
