import React from 'react';
import {
  describeAngleArc,
  describeAngleSector,
  describeRightAngleSquare,
  easeInOutCubic,
  lerp,
  segmentProgress,
} from '@/lib/angles-math';
import { ProtractorSVG } from '@/components/geometry/ProtractorSVG';
import {
  AngleRaySVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';

interface SceneProps {
  localTime: number; // 0 .. 58s
  idPrefix?: string;
}

interface MeasureDemo {
  start: number;
  end: number;
  angleDeg: number;
  baseDirection: 'right' | 'left';
  estimateLabel: string;
  scale: 'inner' | 'outer';
  wrongScaleReadout: number;
}

const DEMOS: MeasureDemo[] = [
  {
    start: 0,
    end: 18,
    angleDeg: 60,
    baseDirection: 'right',
    estimateLabel: 'Smaller than 90° → Acute',
    scale: 'inner',
    wrongScaleReadout: 120,
  },
  {
    start: 18,
    end: 29,
    angleDeg: 90,
    baseDirection: 'right',
    estimateLabel: 'Exact square corner → Right',
    scale: 'inner',
    wrongScaleReadout: 90,
  },
  {
    start: 29,
    end: 44,
    angleDeg: 120,
    baseDirection: 'left',
    estimateLabel: 'Wider than 90° → Obtuse',
    scale: 'outer',
    wrongScaleReadout: 60,
  },
  {
    start: 44,
    end: 58,
    angleDeg: 145,
    baseDirection: 'right',
    estimateLabel: 'Wider than 90° → Obtuse',
    scale: 'inner',
    wrongScaleReadout: 35,
  },
];

export function Scene4MeasuringAngles({
  localTime,
  idPrefix = 'l35',
}: SceneProps) {
  const clipId = `${idPrefix}-scene4-canvas-clip`;
  const demoIdx = Math.max(
    0,
    DEMOS.findIndex((d) => localTime >= d.start && localTime < d.end),
  );
  const demo = DEMOS[demoIdx] ?? DEMOS[DEMOS.length - 1];
  const dTime = localTime - demo.start;
  const duration = demo.end - demo.start;

  // Normalized stage timings inside each example
  const slideT = easeInOutCubic(segmentProgress(dTime, 0.8, 3.2));
  const alignT = easeInOutCubic(segmentProgress(dTime, 3.2, 5.0));
  const scaleReady = dTime >= 5.0;
  const readReady = dTime >= Math.min(7.4, duration * 0.56);
  const recordReady = dTime >= Math.min(9.5, duration * 0.72);

  const vx = 450;
  const vy = 486;

  // Protractor slides neatly within the canvas bounds onto vertex + baseline
  const protX = lerp(vx - 68, vx, slideT);
  const protY = lerp(vy - 46, vy, slideT);
  const protRot = lerp(10, 0, alignT);

  const baseAngle = demo.baseDirection === 'right' ? 0 : 180;
  const secondRayMathDeg =
    demo.baseDirection === 'right' ? demo.angleDeg : 180 - demo.angleDeg;
  const sweepDeg =
    demo.baseDirection === 'right' ? demo.angleDeg : -demo.angleDeg;

  const activeStepNum = !scaleReady
    ? dTime < 3.2
      ? 1
      : 2
    : !readReady
      ? 3
      : !recordReady
        ? 4
        : 5;

  const steps = [
    '1. Place centre point on the vertex',
    '2. Align baseline with the starting arm',
    `3. Estimate first & find 0° (${demo.scale} scale)`,
    `4. Follow second arm to ${demo.angleDeg}°`,
    `5. Record measurement: ${demo.angleDeg}°`,
  ];

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={64} y={108} width={772} height={476} rx={18} />
        </clipPath>
      </defs>

      {/* Main measuring canvas */}
      <rect
        x={64}
        y={108}
        width={772}
        height={476}
        rx={18}
        fill="#FFFFFF"
        stroke="#E0D9C3"
        strokeWidth={1.8}
      />

      <g clipPath={`url(#${clipId})`}>
        {/* Angle wedge */}
        <path
          d={describeAngleSector(vx, vy, 102, baseAngle, sweepDeg)}
          fill={
            demo.angleDeg === 90
              ? 'rgba(5, 150, 105, 0.16)'
              : demo.scale === 'outer'
                ? 'rgba(217, 119, 6, 0.16)'
                : 'rgba(2, 132, 199, 0.16)'
          }
        />
        {demo.angleDeg === 90 ? (
          <path
            d={describeRightAngleSquare(vx, vy, 34, 0, 1)}
            fill="rgba(5, 150, 105, 0.25)"
            stroke="#059669"
            strokeWidth={3.2}
          />
        ) : (
          <path
            d={describeAngleArc(vx, vy, 102, baseAngle, sweepDeg)}
            fill="none"
            stroke={demo.scale === 'outer' ? '#D97706' : '#245570'}
            strokeWidth={3.5}
          />
        )}

        {/* Angle rays (long enough to cross the protractor scale clearly!) */}
        <AngleRaySVG
          cx={vx}
          cy={vy}
          angleDeg={baseAngle}
          length={285}
          color="#003049"
          strokeWidth={5}
        />
        <AngleRaySVG
          cx={vx}
          cy={vy}
          angleDeg={secondRayMathDeg}
          length={285}
          color="#003049"
          strokeWidth={5}
        />
        <VertexDotSVG
          cx={vx}
          cy={vy}
          radius={7.5}
          highlight={activeStepNum === 1}
        />

        {/* Animated transparent protractor */}
        <ProtractorSVG
          cx={protX}
          cy={protY}
          radius={246}
          rotationDeg={protRot}
          opacity={0.96}
          highlightPart={
            activeStepNum === 1
              ? 'centre'
              : activeStepNum === 2
                ? 'baseline'
                : null
          }
          highlightScale={scaleReady ? demo.scale : null}
          highlightAngleDeg={readReady ? secondRayMathDeg : null}
        />
      </g>

      {/* Example selector ribbon sits cleanly above geometry */}
      <text
        x={92}
        y={142}
        fill="#64748B"
        fontSize={14}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Example {demoIdx + 1} of 4 · Starting arm points{' '}
        {demo.baseDirection.toUpperCase()}
      </text>

      {/* Recorded measurement callout */}
      {recordReady && (
        <g>
          <rect
            x={vx - 72}
            y={522}
            width={144}
            height={46}
            rx={10}
            fill="#ECFDF5"
            stroke="#059669"
            strokeWidth={2}
          />
          <text
            x={vx}
            y={552}
            textAnchor="middle"
            fill="#047857"
            fontSize={24}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            ✓ {demo.angleDeg}°
          </text>
        </g>
      )}

      {/* Right step-by-step measurement panel */}
      <rect
        x={858}
        y={108}
        width={358}
        height={476}
        rx={18}
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth={1.8}
      />

      <text
        x={884}
        y={146}
        fill="#64748B"
        fontSize={13.5}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Measuring Checklist
      </text>
      <text
        x={884}
        y={182}
        fill="#2B2E44"
        fontSize={26}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Target: {recordReady ? `${demo.angleDeg}°` : 'Measure Angle'}
      </text>

      {/* Estimation sanity check card */}
      <rect
        x={884}
        y={200}
        width={306}
        height={74}
        rx={12}
        fill="#FFFBEB"
        stroke="#FDE68A"
        strokeWidth={1.6}
      />
      <text
        x={900}
        y={226}
        fill="#92400E"
        fontSize={13}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Estimate First Check
      </text>
      <text
        x={900}
        y={248}
        fill="#78350F"
        fontSize={14.5}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {demo.estimateLabel}
      </text>
      {demo.angleDeg !== 90 && (
        <text
          x={900}
          y={266}
          fill="#B45309"
          fontSize={12}
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        >
          Avoids misreading {demo.wrongScaleReadout}° on the wrong scale
        </text>
      )}

      {/* 5 steps */}
      <g transform="translate(884, 294)">
        {steps.map((label, idx) => {
          const stepNum = idx + 1;
          const isCurrent = stepNum === activeStepNum;
          const isDone = stepNum < activeStepNum;
          return (
            <g key={label} transform={`translate(0, ${idx * 52})`}>
              <rect
                x={0}
                y={0}
                width={306}
                height={44}
                rx={10}
                fill={isCurrent ? '#F9EFCD' : isDone ? '#F0FDF4' : '#F9F7ED'}
                stroke={isCurrent ? '#245570' : isDone ? '#86EFAC' : '#E0D9C3'}
                strokeWidth={isCurrent ? 2 : 1.3}
              />
              <text
                x={14}
                y={27}
                fill={isCurrent ? '#003049' : isDone ? '#166534' : '#5C5668'}
                fontSize={13.5}
                fontWeight={isCurrent ? 700 : 500}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                {isDone ? '✓ ' : ''}
                {label}
              </text>
            </g>
          );
        })}
      </g>
    </g>
  );
}
