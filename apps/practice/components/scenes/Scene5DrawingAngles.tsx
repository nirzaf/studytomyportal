import React from 'react';
import {
  describeAngleArc,
  describeAngleSector,
  easeInOutCubic,
  lerp,
  polarToCartesian,
  segmentProgress,
} from '@/lib/angles-math';
import { ProtractorSVG } from '@/components/geometry/ProtractorSVG';
import {
  AngleRaySVG,
  PencilSVG,
  RulerSVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';

interface SceneProps {
  localTime: number; // 0 .. 54s
}

const DRAW_STEPS = [
  '1. Draw a straight ray with a ruler',
  '2. Mark the endpoint as the vertex',
  '3. Place protractor centre on vertex',
  '4. Align baseline with the ray',
  '5. Locate target degree from 0°',
  '6. Make a small pencil mark',
  '7. Remove the protractor',
  '8. Draw second ray through mark',
  '9. Draw angle arc and label it',
];

export function Scene5DrawingAngles({ localTime }: SceneProps) {
  // Part A (0..31s): Draw a 65° acute angle
  // Part B (31..54s): Draw a 125° obtuse angle
  const isSecond = localTime >= 31;
  const targetDeg = isSecond ? 125 : 65;
  const segLen = isSecond ? 23 : 31;
  const p = segmentProgress(isSecond ? localTime - 31 : localTime, 0, segLen); // 0 .. 1 normalized

  const vx = 445;
  const vy = 472;
  const rayLen = 285;
  const protR = 250;

  // Step boundaries in normalized progress p (0..1)
  // Step 1: 0.00–0.14 Draw base ray with ruler
  // Step 2: 0.14–0.22 Mark vertex endpoint
  // Step 3: 0.22–0.34 Place protractor centre on vertex
  // Step 4: 0.34–0.44 Align baseline with ray
  // Step 5: 0.44–0.56 Locate targetDeg on inner scale
  // Step 6: 0.56–0.66 Pencil tick mark at targetDeg
  // Step 7: 0.66–0.74 Remove protractor
  // Step 8: 0.74–0.89 Ruler aligned at targetDeg + draw second ray
  // Step 9: 0.89–1.00 Draw angle arc & label
  const activeStepIdx =
    p < 0.14
      ? 0
      : p < 0.22
        ? 1
        : p < 0.34
          ? 2
          : p < 0.44
            ? 3
            : p < 0.56
              ? 4
              : p < 0.66
                ? 5
                : p < 0.74
                  ? 6
                  : p < 0.89
                    ? 7
                    : 8;

  // Base ray progress starts drawing immediately so t=0 shows active pencil + ray
  const baseRayProg = easeInOutCubic(segmentProgress(p, 0, 0.14));
  const baseRayLen = lerp(48, rayLen, baseRayProg);

  // Ruler 1 (horizontal) enters immediately and leaves smoothly
  const ruler1Opacity =
    p < 0.16 ? 1 : 1 - easeInOutCubic(segmentProgress(p, 0.16, 0.21));

  // Vertex dot appears clearly from step 1/2
  const showVertex = p >= 0.04;

  // Protractor slide in (step 3), align (step 4), exit (step 7) cleanly inside canvas
  const protEnter = easeInOutCubic(segmentProgress(p, 0.22, 0.33));
  const protAlign = easeInOutCubic(segmentProgress(p, 0.34, 0.42));
  const protExit = easeInOutCubic(segmentProgress(p, 0.66, 0.74));
  const showProtractor = p >= 0.22 && p < 0.75;
  const protX =
    p < 0.66 ? lerp(vx - 80, vx, protEnter) : lerp(vx, vx - 120, protExit);
  const protY =
    p < 0.66 ? lerp(vy - 60, vy, protEnter) : lerp(vy, vy - 90, protExit);
  const protRot = p < 0.66 ? lerp(10, 0, protAlign) : lerp(0, -8, protExit);
  const protOpacity = p < 0.66 ? Math.min(1, protEnter * 1.4) : 1 - protExit;

  // Pencil mark at outer rim of protractor at exact targetDeg
  const markPt = polarToCartesian(vx, vy, protR + 10, targetDeg);
  const showPencilMark = p >= 0.59;

  // Ruler 2 aligned at targetDeg during step 8
  const ruler2Enter = easeInOutCubic(segmentProgress(p, 0.74, 0.79));
  const ruler2Exit = easeInOutCubic(segmentProgress(p, 0.89, 0.94));
  const showRuler2 = p >= 0.74 && p < 0.95;
  const ruler2Opacity = p < 0.89 ? ruler2Enter : 1 - ruler2Exit;

  // Second ray drawn smoothly during step 8
  const secondRayProg = easeInOutCubic(segmentProgress(p, 0.79, 0.88));
  const secondRayLen = lerp(0, rayLen, secondRayProg);

  // Arc & final label appear at step 9
  const arcProg = easeInOutCubic(segmentProgress(p, 0.89, 0.96));

  // Compute live pencil tip position across drawing steps
  let pencilPos: { x: number; y: number; visible: boolean } = {
    x: vx,
    y: vy,
    visible: false,
  };
  if (p < 0.14) {
    pencilPos = { x: vx + baseRayLen, y: vy, visible: true };
  } else if (p >= 0.14 && p < 0.21) {
    pencilPos = { x: vx, y: vy, visible: true };
  } else if (p >= 0.56 && p < 0.65) {
    const moveT = easeInOutCubic(segmentProgress(p, 0.56, 0.6));
    pencilPos = {
      x: lerp(markPt.x + 65, markPt.x, moveT),
      y: lerp(markPt.y - 45, markPt.y, moveT),
      visible: true,
    };
  } else if (p >= 0.79 && p < 0.89) {
    const tip = polarToCartesian(vx, vy, secondRayLen, targetDeg);
    pencilPos = { x: tip.x, y: tip.y, visible: true };
  }

  const labelPos = polarToCartesian(vx, vy, 128, targetDeg / 2);

  return (
    <g>
      {/* Left drafting sheet */}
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

      <text
        x={92}
        y={145}
        fill="#64748B"
        fontSize={14}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Construction{' '}
        {isSecond ? '2 of 2 · Obtuse Angle' : '1 of 2 · Acute Angle'}
      </text>

      {/* Final angle sector & arc (Step 9) */}
      {arcProg > 0.05 && (
        <g opacity={arcProg}>
          <path
            d={describeAngleSector(vx, vy, 92, 0, targetDeg)}
            fill={
              isSecond ? 'rgba(217, 119, 6, 0.18)' : 'rgba(2, 132, 199, 0.18)'
            }
          />
          <path
            d={describeAngleArc(vx, vy, 92, 0, targetDeg)}
            fill="none"
            stroke={isSecond ? '#D97706' : '#245570'}
            strokeWidth={4}
          />
          <text
            x={labelPos.x}
            y={labelPos.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill={isSecond ? '#B45309' : '#003049'}
            fontSize={26}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            {targetDeg}°
          </text>
        </g>
      )}

      {/* Horizontal ruler (Step 1) */}
      {ruler1Opacity > 0.02 && (
        <RulerSVG
          x={vx - 14}
          y={vy + 2}
          angleDeg={0}
          length={330}
          opacity={ruler1Opacity}
          flipBelow
        />
      )}

      {/* Base ray */}
      <AngleRaySVG
        cx={vx}
        cy={vy}
        angleDeg={0}
        length={baseRayLen}
        color="#003049"
        strokeWidth={5}
      />

      {/* Second ray (Step 8) */}
      {secondRayLen > 1 && (
        <AngleRaySVG
          cx={vx}
          cy={vy}
          angleDeg={targetDeg}
          length={secondRayLen}
          color="#003049"
          strokeWidth={5}
        />
      )}

      {/* Angled ruler aligned to exact targetDeg (Step 8) */}
      {showRuler2 && (
        <RulerSVG
          x={vx}
          y={vy}
          angleDeg={targetDeg}
          length={320}
          opacity={ruler2Opacity}
          flipBelow={targetDeg <= 90}
        />
      )}

      {/* Vertex dot */}
      {showVertex && (
        <VertexDotSVG
          cx={vx}
          cy={vy}
          radius={7.5}
          highlight={activeStepIdx === 1 || activeStepIdx === 2}
          label="Vertex"
          labelOffset={{ x: -24, y: 34 }}
        />
      )}

      {/* Small pencil tick mark at targetDeg */}
      {showPencilMark && (
        <g>
          <circle
            cx={markPt.x}
            cy={markPt.y}
            r={5.5}
            fill="#E11D48"
            stroke="#FFFFFF"
            strokeWidth={1.8}
          />
          <text
            x={markPt.x + (isSecond ? -44 : 16)}
            y={markPt.y - 10}
            fill="#BE123C"
            fontSize={15}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            {targetDeg}° mark
          </text>
        </g>
      )}

      {/* Transparent Protractor */}
      {showProtractor && (
        <ProtractorSVG
          cx={protX}
          cy={protY}
          radius={protR}
          rotationDeg={protRot}
          opacity={protOpacity}
          highlightPart={
            activeStepIdx === 2
              ? 'centre'
              : activeStepIdx === 3
                ? 'baseline'
                : null
          }
          highlightScale={activeStepIdx >= 4 ? 'inner' : null}
          highlightAngleDeg={activeStepIdx >= 4 ? targetDeg : null}
        />
      )}

      {/* Animated Wooden Pencil */}
      {pencilPos.visible && <PencilSVG tipX={pencilPos.x} tipY={pencilPos.y} />}

      {/* Right 9-step construction list */}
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
        x={882}
        y={142}
        fill="#64748B"
        fontSize={13}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Step-by-Step Drawing
      </text>
      <text
        x={882}
        y={176}
        fill="#2B2E44"
        fontSize={25}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Draw a {targetDeg}° Angle
      </text>

      <g transform="translate(882, 194)">
        {DRAW_STEPS.map((label, idx) => {
          const isCurrent = idx === activeStepIdx;
          const isDone = idx < activeStepIdx;
          return (
            <g key={label} transform={`translate(0, ${idx * 41})`}>
              <rect
                x={0}
                y={0}
                width={310}
                height={35}
                rx={8}
                fill={isCurrent ? '#F9EFCD' : isDone ? '#F0FDF4' : '#F9F7ED'}
                stroke={isCurrent ? '#245570' : isDone ? '#86EFAC' : '#E0D9C3'}
                strokeWidth={isCurrent ? 1.8 : 1.1}
              />
              <text
                x={12}
                y={22}
                fill={isCurrent ? '#003049' : isDone ? '#166534' : '#5C5668'}
                fontSize={13}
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
