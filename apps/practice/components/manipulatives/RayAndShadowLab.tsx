import React from 'react';
import type { ScienceManipulativeProps } from './science-types';

export function computeShadowLengthCm(
  objectHeightCm: number,
  sunAngleDeg: number,
): number {
  const safeHeight = Number.isFinite(objectHeightCm)
    ? Math.max(1, objectHeightCm)
    : 20;
  const clampedAngle = Number.isFinite(sunAngleDeg)
    ? Math.max(15, Math.min(90, sunAngleDeg))
    : 45;
  if (clampedAngle >= 89.5) return 0;
  const rad = (clampedAngle * Math.PI) / 180;
  return Number((safeHeight / Math.tan(rad)).toFixed(1));
}

export function RayAndShadowLab({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'ray-and-shadow-lab'>) {
  const labMode =
    response?.labMode === 'shadow' || response?.labMode === 'reflection'
      ? response.labMode
      : spec.labMode;
  const incidentDeg = response?.incidentAngleDeg
    ? Math.max(15, Math.min(75, Number(response.incidentAngleDeg)))
    : Math.max(15, Math.min(75, spec.incidentAngleDeg));
  const sunDeg = response?.sunAngleDeg
    ? Math.max(15, Math.min(90, Number(response.sunAngleDeg)))
    : Math.max(15, Math.min(90, spec.sunAngleDeg));

  const cx = viewport.x + viewport.width / 2;
  const groundY = viewport.y + 390;

  if (labMode === 'reflection') {
    const mirrorY = viewport.y + 340;
    const rad = (incidentDeg * Math.PI) / 180;
    const rayLen = 220;
    const dx = Math.sin(rad) * rayLen;
    const dy = Math.cos(rad) * rayLen;
    return (
      <g id={`${idPrefix}-ray-shadow-lab`}>
        <rect
          x={viewport.x}
          y={viewport.y}
          width={viewport.width}
          height={viewport.height}
          rx="16"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        <text
          x={viewport.x + 40}
          y={viewport.y + 44}
          fontSize="20"
          fontWeight="700"
          fill="#0f172a"
          fontFamily="system-ui, sans-serif"
        >
          Light Ray Reflection: Angle of Incidence = {incidentDeg}° | Angle of
          Reflection = {incidentDeg}°
        </text>
        <line
          x1={cx}
          y1={mirrorY - 240}
          x2={cx}
          y2={mirrorY}
          stroke="#94a3b8"
          strokeDasharray="6 6"
          strokeWidth="2"
        />
        <line
          x1={cx - dx}
          y1={mirrorY - dy}
          x2={cx}
          y2={mirrorY}
          stroke="#eab308"
          strokeWidth="6"
        />
        <line
          x1={cx}
          y1={mirrorY}
          x2={cx + dx}
          y2={mirrorY - dy}
          stroke="#eab308"
          strokeWidth="6"
        />
        <rect
          x={cx - 220}
          y={mirrorY}
          width="440"
          height="14"
          rx="4"
          fill="#0284c7"
        />
        <text
          x={cx}
          y={mirrorY + 42}
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="#0369a1"
          fontFamily="system-ui, sans-serif"
        >
          Flat Mirror (Light travels in straight lines and reflects at equal
          angles)
        </text>
      </g>
    );
  }

  const shadowCm = computeShadowLengthCm(spec.objectHeightCm, sunDeg);
  const shadowPx = Math.min(340, Math.round(shadowCm * 3.5));
  const sunRad = (sunDeg * Math.PI) / 180;
  const sunX = cx - Math.cos(sunRad) * 260;
  const sunY = groundY - Math.sin(sunRad) * 260;

  return (
    <g id={`${idPrefix}-ray-shadow-lab`}>
      <rect
        x={viewport.x}
        y={viewport.y}
        width={viewport.width}
        height={viewport.height}
        rx="16"
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth="2"
      />
      <text
        x={viewport.x + 40}
        y={viewport.y + 44}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        Shadow Lab: Object {spec.objectHeightCm} cm · Sun {sunDeg}° · Shadow{' '}
        {shadowCm} cm
      </text>
      <circle
        cx={sunX}
        cy={sunY}
        r="28"
        fill="#facc15"
        stroke="#ca8a04"
        strokeWidth="3"
      />
      <line
        x1={sunX}
        y1={sunY}
        x2={cx + shadowPx}
        y2={groundY}
        stroke="#fde047"
        strokeDasharray="8 6"
        strokeWidth="3"
      />
      <line
        x1={viewport.x + 80}
        y1={groundY}
        x2={viewport.x + viewport.width - 80}
        y2={groundY}
        stroke="#475569"
        strokeWidth="4"
      />
      <rect
        x={cx - 12}
        y={groundY - 90}
        width="24"
        height="90"
        fill="#334155"
      />
      <rect
        x={cx + 12}
        y={groundY - 10}
        width={Math.max(4, shadowPx)}
        height="10"
        fill="#0f172a"
      />
    </g>
  );
}
