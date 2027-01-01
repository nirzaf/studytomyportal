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
import { wrapSvgLines } from './svg-text';
import {
  AngleRaySVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';

interface SceneProps {
  localTime: number; // 0 .. 30s
  idPrefix?: string;
}

export function Scene6ReflexAngles({
  localTime,
  idPrefix = 'l35',
}: SceneProps) {
  const clipId = `${idPrefix}-scene6-canvas-clip`;
  // 0..8s: Highlight the 250° reflex angle (note protractor maxes out at 180°)
  // 8..17s: Slide protractor in to measure smaller interior angle (110°)
  // 17..30s: Subtract 360° - 110° = 250° and highlight reflex angle result

  const vx = 435;
  const vy = 370;
  const smallerDeg = 110;
  const reflexDeg = 250;

  const protSlide = easeInOutCubic(segmentProgress(localTime, 7.5, 11));
  const showProtractor = localTime >= 7.5 && localTime < 23;
  const protExit = easeInOutCubic(segmentProgress(localTime, 20.5, 23));
  const protX =
    localTime < 20.5
      ? lerp(vx - 72, vx, protSlide)
      : lerp(vx, vx - 90, protExit);
  const protY =
    localTime < 20.5
      ? lerp(vy - 48, vy, protSlide)
      : lerp(vy, vy - 60, protExit);
  const protOpacity =
    localTime < 20.5 ? Math.min(0.95, protSlide * 1.3) : 1 - protExit;

  const smallerMeasured = localTime >= 13;
  const stepEq1 = easeInOutCubic(segmentProgress(localTime, 16, 18));
  const stepEq2 = easeInOutCubic(segmentProgress(localTime, 18.5, 20.5));
  const stepResult = easeInOutCubic(segmentProgress(localTime, 21, 23));

  const reflexLabelPt = polarToCartesian(vx, vy, 145, 235);
  const smallLabelPt = polarToCartesian(vx, vy, 86, 55);

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={64} y={108} width={742} height={476} rx={18} />
        </clipPath>
      </defs>

      {/* Left Geometry Canvas */}
      <rect
        x={64}
        y={108}
        width={742}
        height={476}
        rx={18}
        fill="#FFFFFF"
        stroke="#E0D9C3"
        strokeWidth={1.8}
      />

      <g clipPath={`url(#${clipId})`}>
        <text
          x={92}
          y={145}
          fill="#64748B"
          fontSize={14}
          fontWeight={600}
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        >
          Strategy: Measure the smaller angle, then subtract from 360°
        </text>

        {/* Outer Reflex Angle Sector (110° -> 360°, sweep = 250°) */}
        <path
          d={describeAngleSector(vx, vy, 118, smallerDeg, reflexDeg)}
          fill="rgba(225, 29, 72, 0.16)"
        />
        <path
          d={describeAngleArc(vx, vy, 118, smallerDeg, reflexDeg)}
          fill="none"
          stroke="#E11D48"
          strokeWidth={4.5}
        />

        {/* Smaller interior angle sector (0° -> 110°) */}
        <path
          d={describeAngleSector(vx, vy, 82, 0, smallerDeg)}
          fill={
            smallerMeasured
              ? 'rgba(2, 132, 199, 0.24)'
              : 'rgba(148, 163, 184, 0.16)'
          }
        />
        <path
          d={describeAngleArc(vx, vy, 82, 0, smallerDeg)}
          fill="none"
          stroke={smallerMeasured ? '#245570' : '#94A3B8'}
          strokeWidth={3}
          strokeDasharray={smallerMeasured ? undefined : '5 4'}
        />

        {/* Angle Rays */}
        <AngleRaySVG
          cx={vx}
          cy={vy}
          angleDeg={0}
          length={245}
          color="#003049"
          strokeWidth={5.2}
        />
        <AngleRaySVG
          cx={vx}
          cy={vy}
          angleDeg={smallerDeg}
          length={245}
          color="#003049"
          strokeWidth={5.2}
        />
        <VertexDotSVG cx={vx} cy={vy} radius={7.5} />

        {/* Protractor measuring the 110° smaller angle */}
        {showProtractor && (
          <ProtractorSVG
            cx={protX}
            cy={protY}
            radius={218}
            opacity={protOpacity}
            highlightScale={localTime >= 11 ? 'inner' : null}
            highlightAngleDeg={smallerMeasured ? smallerDeg : null}
          />
        )}
      </g>

      {/* Smaller angle label */}
      {smallerMeasured && (
        <g>
          <rect
            x={smallLabelPt.x - 36}
            y={smallLabelPt.y - 18}
            width={72}
            height={34}
            rx={8}
            fill="#F9EFCD"
            stroke="#245570"
            strokeWidth={1.6}
          />
          <text
            x={smallLabelPt.x}
            y={smallLabelPt.y + 5}
            textAnchor="middle"
            fill="#003049"
            fontSize={19}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            110°
          </text>
        </g>
      )}

      {/* Reflex angle label */}
      <g>
        <rect
          x={reflexLabelPt.x - 62}
          y={reflexLabelPt.y - 22}
          width={124}
          height={44}
          rx={10}
          fill={stepResult > 0.3 ? '#FFF1F2' : '#F9F7ED'}
          stroke="#E11D48"
          strokeWidth={2}
        />
        <text
          x={reflexLabelPt.x}
          y={reflexLabelPt.y + 7}
          textAnchor="middle"
          fill="#BE123C"
          fontSize={23}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', ui-monospace, monospace"
        >
          {stepResult > 0.3 ? '250°' : '?° Reflex'}
        </text>
      </g>

      {/* Right Calculation Panel */}
      <rect
        x={828}
        y={108}
        width={388}
        height={476}
        rx={18}
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth={1.8}
      />
      <text
        x={858}
        y={148}
        fill="#64748B"
        fontSize={13.5}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Reflex Angle Formula
      </text>
      <text
        x={858}
        y={186}
        fill="#2B2E44"
        fontSize={26}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Beyond 180°
      </text>

      <text
        x={858}
        y={220}
        fill="#5C5668"
        fontSize={15.5}
        fontWeight={500}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {wrapSvgLines(
          'A semicircular protractor only measures up to 180°. Use a full turn (360°) to find any reflex angle!',
          38,
        ).map((line, i) => (
          <tspan key={i} x={858} dy={i === 0 ? 0 : 22}>
            {line}
          </tspan>
        ))}
      </text>

      {/* Step 1 box */}
      <g opacity={Math.max(0.35, stepEq1)}>
        <rect
          x={858}
          y={292}
          width={328}
          height={58}
          rx={12}
          fill="#F0F9FF"
          stroke="#BAE6FD"
          strokeWidth={1.5}
        />
        <text
          x={878}
          y={316}
          fill="#003049"
          fontSize={13}
          fontWeight={700}
          fontFamily="'Outfit', system-ui, sans-serif"
        >
          Step 1: Measure the smaller angle
        </text>
        <text
          x={878}
          y={338}
          fill="#2B2E44"
          fontSize={17}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', ui-monospace, monospace"
        >
          Smaller angle = 110°
        </text>
      </g>

      {/* Step 2 box */}
      <g opacity={Math.max(0.25, stepEq2)}>
        <rect
          x={858}
          y={364}
          width={328}
          height={74}
          rx={12}
          fill="#FFFBEB"
          stroke="#FDE68A"
          strokeWidth={1.6}
        />
        <text
          x={878}
          y={388}
          fill="#92400E"
          fontSize={13}
          fontWeight={700}
          fontFamily="'Outfit', system-ui, sans-serif"
        >
          Step 2: Subtract from a full turn (360°)
        </text>
        <text
          x={878}
          y={422}
          fill="#2B2E44"
          fontSize={25}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', ui-monospace, monospace"
        >
          360° − 110° = 250°
        </text>
      </g>

      {/* Final result box */}
      <g opacity={stepResult}>
        <rect
          x={858}
          y={456}
          width={328}
          height={96}
          rx={14}
          fill="#FFF1F2"
          stroke="#FDA4AF"
          strokeWidth={2}
        />
        <text
          x={1022}
          y={488}
          textAnchor="middle"
          fill="#BE123C"
          fontSize={15}
          fontWeight={700}
          fontFamily="'Outfit', system-ui, sans-serif"
        >
          Therefore, the reflex angle is
        </text>
        <text
          x={1022}
          y={534}
          textAnchor="middle"
          fill="#E11D48"
          fontSize={40}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', ui-monospace, monospace"
        >
          250°
        </text>
      </g>
    </g>
  );
}
