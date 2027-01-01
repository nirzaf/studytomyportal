import React from 'react';
import {
  classifyAngle,
  describeAngleArc,
  describeAngleSector,
  describeRightAngleSquare,
  easeInOutCubic,
  lerp,
  segmentProgress,
} from '@/lib/angles-math';
import { ANGLE_TYPES_CATALOG } from '@/lib/lesson-timeline';
import {
  AngleRaySVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';
import { AngleTypeExampleVignette } from '@/components/geometry/RealWorldIconsSVG';

interface SceneProps {
  localTime: number; // 0 .. 52s
}

// 7 segments timed directly to Scene 2 cues (42..94s -> local 0..52s)
const SEGMENTS = [
  { start: 0, end: 8, targetDeg: 0, idx: 0 },
  { start: 8, end: 16, targetDeg: 45, idx: 1 },
  { start: 16, end: 23, targetDeg: 90, idx: 2 },
  { start: 23, end: 30, targetDeg: 130, idx: 3 },
  { start: 30, end: 37, targetDeg: 180, idx: 4 },
  { start: 37, end: 44, targetDeg: 245, idx: 5 },
  { start: 44, end: 52, targetDeg: 360, idx: 6 },
];

export function Scene2TypesOfAngles({ localTime }: SceneProps) {
  let activeSegIdx = 0;
  for (let i = 0; i < SEGMENTS.length; i++) {
    if (localTime >= SEGMENTS[i].start) {
      activeSegIdx = i;
    }
  }

  const seg = SEGMENTS[activeSegIdx];
  const prevDeg = activeSegIdx === 0 ? 0 : SEGMENTS[activeSegIdx - 1].targetDeg;
  // Smoothly sweep in first 2.2s of each segment, then hold clearly for reading
  const sweepT = easeInOutCubic(
    segmentProgress(localTime, seg.start, seg.start + 2.2),
  );
  const currentDeg =
    activeSegIdx === 0 ? 0 : lerp(prevDeg, seg.targetDeg, sweepT);
  const displayDeg = Math.round(currentDeg);

  const catalogItem = ANGLE_TYPES_CATALOG[activeSegIdx];
  const classified = classifyAngle(displayDeg);
  const isRightAngle = Math.abs(currentDeg - 90) < 0.8;

  const cx = 395;
  const cy = 368;
  const rayLen = 215;

  return (
    <g>
      {/* Left geometry stage */}
      <rect
        x={68}
        y={108}
        width={654}
        height={476}
        rx={18}
        fill="#FFFFFF"
        stroke="#E0D9C3"
        strokeWidth={1.8}
      />

      {/* Subtle reference circle & 90°/180° axes */}
      <circle
        cx={cx}
        cy={cy}
        r={rayLen}
        fill="none"
        stroke="#E0D9C3"
        strokeWidth={1.5}
        strokeDasharray="6 6"
      />
      <line
        x1={cx - rayLen - 16}
        y1={cy}
        x2={cx + rayLen + 16}
        y2={cy}
        stroke="#F4EFDA"
        strokeWidth={1.5}
      />
      <line
        x1={cx}
        y1={cy - rayLen - 16}
        x2={cx}
        y2={cy + rayLen + 16}
        stroke="#F4EFDA"
        strokeWidth={1.5}
      />

      {/* Angle sector & arc */}
      {currentDeg > 0.5 && (
        <g>
          <path
            d={describeAngleSector(cx, cy, 108, 0, currentDeg)}
            fill={classified.fill}
          />
          {!isRightAngle && (
            <path
              d={describeAngleArc(cx, cy, 108, 0, currentDeg)}
              fill="none"
              stroke={classified.color}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {/* Mandatory small square for 90° right angle */}
      {isRightAngle && (
        <g>
          <path
            d={describeRightAngleSquare(cx, cy, 38, 0, 1)}
            fill="rgba(5, 150, 105, 0.24)"
            stroke="#059669"
            strokeWidth={3.8}
          />
          <text
            x={cx + 50}
            y={cy - 44}
            fill="#047857"
            fontSize={14}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            Right-angle square
          </text>
        </g>
      )}

      {/* Base arm (fixed at 0°) */}
      <AngleRaySVG
        cx={cx}
        cy={cy}
        angleDeg={0}
        length={rayLen}
        color="#003049"
        strokeWidth={5.5}
      />

      {/* Rotating arm */}
      <AngleRaySVG
        cx={cx}
        cy={cy}
        angleDeg={currentDeg}
        length={rayLen}
        color={classified.color}
        strokeWidth={5.5}
      />

      {/* Vertex */}
      <VertexDotSVG cx={cx} cy={cy} radius={8} />

      {/* Live degree readout inside stage corner */}
      <rect
        x={92}
        y={130}
        width={152}
        height={74}
        rx={12}
        fill="#F9F7ED"
        stroke="#CBD5E1"
        strokeWidth={1.5}
      />
      <text
        x={110}
        y={154}
        fill="#64748B"
        fontSize={13}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Current Turn
      </text>
      <text
        x={110}
        y={190}
        fill={classified.color}
        fontSize={34}
        fontWeight={700}
        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
      >
        {displayDeg}°
      </text>

      {/* Right info card */}
      <rect
        x={754}
        y={108}
        width={458}
        height={476}
        rx={18}
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth={1.8}
      />

      <text
        x={792}
        y={152}
        fill="#64748B"
        fontSize={14}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Angle Type {activeSegIdx + 1} of 7
      </text>
      <text
        x={792}
        y={198}
        fill={catalogItem.color}
        fontSize={36}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        {catalogItem.name}
      </text>
      <text
        x={792}
        y={236}
        fill="#2B2E44"
        fontSize={20}
        fontWeight={600}
        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
      >
        {catalogItem.range}
      </text>

      {/* Real-life example vignette box */}
      <rect
        x={792}
        y={262}
        width={382}
        height={192}
        rx={14}
        fill="#F9F7ED"
        stroke="#E0D9C3"
        strokeWidth={1.5}
      />
      <text
        x={814}
        y={292}
        fill="#64748B"
        fontSize={13.5}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Real-life example
      </text>
      <AngleTypeExampleVignette
        kind={catalogItem.exampleIcon}
        cx={983}
        cy={366}
      />
      <text
        x={983}
        y={438}
        textAnchor="middle"
        fill="#1E293B"
        fontSize={16}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {catalogItem.example}
      </text>

      {/* 7-step visual type progress row */}
      <g transform="translate(792, 488)">
        {ANGLE_TYPES_CATALOG.map((item, i) => {
          const isActive = i === activeSegIdx;
          const isVisited = i < activeSegIdx;
          const xPos = i * 55;
          return (
            <g key={item.id} transform={`translate(${xPos}, 0)`}>
              <rect
                x={0}
                y={0}
                width={49}
                height={64}
                rx={8}
                fill={isActive ? item.color : isVisited ? '#F4EFDA' : '#FFFFFF'}
                stroke={isActive ? item.color : '#CBD5E1'}
                strokeWidth={1.5}
              />
              <text
                x={24.5}
                y={26}
                textAnchor="middle"
                fill={isActive ? '#FFFFFF' : '#49465B'}
                fontSize={13}
                fontWeight={700}
                fontFamily="'IBM Plex Mono', ui-monospace, monospace"
              >
                {item.sampleDeg}°
              </text>
              <text
                x={24.5}
                y={48}
                textAnchor="middle"
                fill={isActive ? '#FFFFFF' : '#64748B'}
                fontSize={9.5}
                fontWeight={600}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                {item.name.split(' ')[0]}
              </text>
            </g>
          );
        })}
      </g>
    </g>
  );
}
