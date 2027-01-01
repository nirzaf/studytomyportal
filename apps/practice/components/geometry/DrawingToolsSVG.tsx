import React from 'react';
import { polarToCartesian } from '@/lib/angles-math';

interface AngleRaySVGProps {
  cx: number;
  cy: number;
  angleDeg: number;
  length: number;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  showArrow?: boolean;
  opacity?: number;
}

/**
 * Mathematically exact ray drawn from vertex (cx, cy) at angleDeg (0° right, CCW positive).
 */
export function AngleRaySVG({
  cx,
  cy,
  angleDeg,
  length,
  color = '#003049',
  strokeWidth = 4.5,
  dashed = false,
  showArrow = true,
  opacity = 1,
}: AngleRaySVGProps) {
  if (length <= 1) return null;
  const end = polarToCartesian(cx, cy, length, angleDeg);
  const arrowSize = Math.min(14, length * 0.35);
  const leftWing = polarToCartesian(end.x, end.y, arrowSize, angleDeg + 152);
  const rightWing = polarToCartesian(end.x, end.y, arrowSize, angleDeg - 152);

  return (
    <g opacity={opacity}>
      <line
        x1={cx}
        y1={cy}
        x2={end.x}
        y2={end.y}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? '8 6' : undefined}
      />
      {showArrow && length >= 18 && (
        <polygon
          points={`${end.x},${end.y} ${leftWing.x},${leftWing.y} ${rightWing.x},${rightWing.y}`}
          fill={color}
        />
      )}
    </g>
  );
}

interface RulerSVGProps {
  x: number;
  y: number;
  angleDeg?: number;
  length?: number;
  height?: number;
  opacity?: number;
  flipBelow?: boolean;
}

/**
 * Graduated translucent school ruler.
 * Its drawing edge runs from (0, 0) to (length, 0) in local space, so placing at
 * (vertexX, vertexY) with rotate(-angleDeg) aligns its edge cleanly along any ray.
 */
export function RulerSVG({
  x,
  y,
  angleDeg = 0,
  length = 340,
  height = 46,
  opacity = 1,
  flipBelow = true,
}: RulerSVGProps) {
  const yStart = flipBelow ? 0 : -height;
  const tickDir = flipBelow ? 1 : -1;
  const cmStep = 24;
  const totalMm = Math.floor((length - 28) / (cmStep / 10));

  const ticks: React.ReactNode[] = [];
  for (let mm = 0; mm <= totalMm; mm++) {
    const tx = 14 + mm * (cmStep / 10);
    const isCm = mm % 10 === 0;
    const isHalfCm = mm % 5 === 0 && !isCm;
    const tickH = isCm ? 15 : isHalfCm ? 10 : 6;
    ticks.push(
      <line
        key={`r-${mm}`}
        x1={tx}
        y1={0}
        x2={tx}
        y2={tickH * tickDir}
        stroke="#5C5668"
        strokeWidth={isCm ? 1.5 : 0.9}
      />,
    );
    if (isCm) {
      const cmVal = mm / 10;
      ticks.push(
        <text
          key={`rl-${mm}`}
          x={tx}
          y={flipBelow ? 28 : -20}
          textAnchor="middle"
          fill="#49465B"
          fontSize={10}
          fontWeight={600}
          fontFamily="'IBM Plex Mono', ui-monospace, monospace"
        >
          {cmVal}
        </text>,
      );
    }
  }

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${-angleDeg})`}
      opacity={opacity}
    >
      <rect
        x={0}
        y={yStart}
        width={length}
        height={height}
        rx={4}
        fill="rgba(254, 249, 195, 0.86)"
        stroke="#CA8A04"
        strokeWidth={1.8}
      />
      <line x1={0} y1={0} x2={length} y2={0} stroke="#A16207" strokeWidth={2} />
      {ticks}
    </g>
  );
}

interface PencilSVGProps {
  tipX: number;
  tipY: number;
  tiltDeg?: number;
  opacity?: number;
}

/**
 * Wooden school pencil whose sharp graphite tip is anchored at exact (0, 0) in local coordinates.
 */
export function PencilSVG({
  tipX,
  tipY,
  tiltDeg = -42,
  opacity = 1,
}: PencilSVGProps) {
  return (
    <g
      transform={`translate(${tipX}, ${tipY}) rotate(${tiltDeg})`}
      opacity={opacity}
    >
      {/* Sharpened wood cone */}
      <polygon
        points="0,0 24,-7 24,7"
        fill="#FDE68A"
        stroke="#92400E"
        strokeWidth={1.2}
      />
      {/* Graphite tip */}
      <polygon points="0,0 9,-2.7 9,2.7" fill="#1E293B" />
      {/* Hexagonal cedar body */}
      <rect
        x={24}
        y={-7}
        width={118}
        height={14}
        fill="#F59E0B"
        stroke="#B45309"
        strokeWidth={1.3}
      />
      <line
        x1={24}
        y1={-2.5}
        x2={142}
        y2={-2.5}
        stroke="#FBBF24"
        strokeWidth={2.2}
      />
      <line
        x1={24}
        y1={2.8}
        x2={142}
        y2={2.8}
        stroke="#D97706"
        strokeWidth={2.2}
      />
      {/* Metallic ferrule */}
      <rect
        x={142}
        y={-7.5}
        width={14}
        height={15}
        rx={1}
        fill="#CBD5E1"
        stroke="#64748B"
        strokeWidth={1.2}
      />
      <line
        x1={146}
        y1={-7.5}
        x2={146}
        y2={7.5}
        stroke="#94A3B8"
        strokeWidth={1}
      />
      <line
        x1={152}
        y1={-7.5}
        x2={152}
        y2={7.5}
        stroke="#94A3B8"
        strokeWidth={1}
      />
      {/* Eraser */}
      <rect
        x={156}
        y={-7}
        width={16}
        height={14}
        rx={3}
        fill="#FB7185"
        stroke="#BE123C"
        strokeWidth={1.2}
      />
    </g>
  );
}

interface VertexDotSVGProps {
  cx: number;
  cy: number;
  radius?: number;
  highlight?: boolean;
  label?: string;
  labelOffset?: { x: number; y: number };
}

export function VertexDotSVG({
  cx,
  cy,
  radius = 6.5,
  highlight = false,
  label,
  labelOffset = { x: -16, y: 28 },
}: VertexDotSVGProps) {
  return (
    <g>
      {highlight && (
        <circle
          cx={cx}
          cy={cy}
          r={radius + 9}
          fill="rgba(225, 29, 72, 0.16)"
          stroke="#E11D48"
          strokeWidth={1.6}
          strokeDasharray="4 3"
        />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="#E11D48"
        stroke="#FFFFFF"
        strokeWidth={2.2}
      />
      {label && (
        <text
          x={cx + labelOffset.x}
          y={cy + labelOffset.y}
          fill="#BE123C"
          fontSize={16}
          fontWeight={700}
          fontFamily="'Outfit', system-ui, sans-serif"
        >
          {label}
        </text>
      )}
    </g>
  );
}
