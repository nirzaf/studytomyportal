import React from 'react';
import { polarToCartesian } from '@/lib/angles-math';

export type ProtractorHighlightPart =
  'centre' | 'baseline' | 'inner' | 'outer' | 'ticks' | 'zeros' | null;

interface ProtractorSVGProps {
  cx: number;
  cy: number;
  radius?: number;
  rotationDeg?: number;
  opacity?: number;
  highlightPart?: ProtractorHighlightPart;
  highlightScale?: 'inner' | 'outer' | null;
  highlightAngleDeg?: number | null; // Math angle 0..180 along protractor
  showBaselineExtension?: boolean;
}

/**
 * Mathematically accurate transparent 180° semicircular protractor.
 * Local origin (0,0) is the exact centre point where the baseline meets the 90° line.
 * - Inner scale: 0° on the RIGHT -> 180° on the LEFT (counter-clockwise).
 * - Outer scale: 0° on the LEFT  -> 180° on the RIGHT (clockwise).
 */
export function ProtractorSVG({
  cx,
  cy,
  radius = 230,
  rotationDeg = 0,
  opacity = 1,
  highlightPart = null,
  highlightScale = null,
  highlightAngleDeg = null,
  showBaselineExtension = false,
}: ProtractorSVGProps) {
  const R = radius;
  const baseDrop = Math.round(R * 0.13);
  const cutoutR = Math.round(R * 0.5);
  const cutoutBaseY = -Math.round(R * 0.08);
  const outerLabelR = R - Math.round(R * 0.135);
  const innerLabelR = R - Math.round(R * 0.255);
  const scaleDividerR = R - Math.round(R * 0.195);
  const innerRimR = R - Math.round(R * 0.315);

  // Outer semicircular silhouette + transparent base lip
  const bodyPath = [
    `M ${-R} ${baseDrop}`,
    `L ${-R} 0`,
    `A ${R} ${R} 0 0 1 ${R} 0`,
    `L ${R} ${baseDrop}`,
    `Z`,
    // Inner semicircular cutout (evenodd creates crystal transparent window)
    `M ${-cutoutR} ${cutoutBaseY}`,
    `A ${cutoutR} ${cutoutR} 0 0 1 ${cutoutR} ${cutoutBaseY}`,
    `Z`,
  ].join(' ');

  const ticks: React.ReactNode[] = [];
  const outerLabels: React.ReactNode[] = [];
  const innerLabels: React.ReactNode[] = [];

  const outerEmphasized =
    highlightPart === 'outer' || highlightScale === 'outer';
  const innerEmphasized =
    highlightPart === 'inner' || highlightScale === 'inner';
  const ticksEmphasized = highlightPart === 'ticks';

  for (let d = 0; d <= 180; d++) {
    const isMajor = d % 10 === 0;
    const isMid = d % 5 === 0 && !isMajor;
    const outerPt = polarToCartesian(0, 0, R, d);
    const tickLen = isMajor ? R * 0.082 : isMid ? R * 0.056 : R * 0.034;
    const innerPt = polarToCartesian(0, 0, R - tickLen, d);

    const strokeColor = ticksEmphasized
      ? isMajor
        ? '#245570'
        : '#0EA5E9'
      : isMajor
        ? '#2B2E44'
        : isMid
          ? '#49465B'
          : '#64748B';

    ticks.push(
      <line
        key={`t-${d}`}
        x1={outerPt.x}
        y1={outerPt.y}
        x2={innerPt.x}
        y2={innerPt.y}
        stroke={strokeColor}
        strokeWidth={isMajor ? 1.8 : isMid ? 1.25 : 0.75}
        strokeLinecap="round"
      />,
    );

    if (isMajor) {
      // Subtle radial reading tick on inner scale border
      const innerTickOuter = polarToCartesian(0, 0, innerRimR + 6, d);
      const innerTickInner = polarToCartesian(0, 0, innerRimR - 4, d);
      ticks.push(
        <line
          key={`it-${d}`}
          x1={innerTickOuter.x}
          y1={innerTickOuter.y}
          x2={innerTickInner.x}
          y2={innerTickInner.y}
          stroke={innerEmphasized ? '#245570' : '#003049'}
          strokeWidth={1.1}
          opacity={0.75}
        />,
      );

      // Outer scale value: 0 on LEFT (d=180), 180 on RIGHT (d=0)
      // Lift 0° and 180° slightly above the baseline (3.2°) just like real classroom protractors
      const labelAngle = d === 0 ? 3.2 : d === 180 ? 176.8 : d;
      const outerVal = 180 - d;
      const oPos = polarToCartesian(0, 0, outerLabelR, labelAngle);
      const textRotation = 90 - labelAngle;
      const isOuterZero = outerVal === 0;
      const zeroHighlightOuter = highlightPart === 'zeros' && isOuterZero;

      outerLabels.push(
        <g
          key={`ol-${d}`}
          transform={`translate(${oPos.x}, ${oPos.y}) rotate(${textRotation})`}
        >
          {zeroHighlightOuter && (
            <circle
              cx={0}
              cy={0}
              r={14}
              fill="#FEF3C7"
              stroke="#D97706"
              strokeWidth={2.2}
            />
          )}
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            fill={
              zeroHighlightOuter
                ? '#B45309'
                : outerEmphasized
                  ? '#B45309'
                  : '#2B2E44'
            }
            fontSize={R * 0.056}
            fontWeight={
              outerEmphasized || zeroHighlightOuter || d === 90 ? 700 : 600
            }
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            {outerVal}
          </text>
        </g>,
      );

      // Inner scale value: 0 on RIGHT (d=0), 180 on LEFT (d=180)
      const innerVal = d;
      const iPos = polarToCartesian(0, 0, innerLabelR, labelAngle);
      const isInnerZero = innerVal === 0;
      const zeroHighlightInner = highlightPart === 'zeros' && isInnerZero;

      innerLabels.push(
        <g
          key={`il-${d}`}
          transform={`translate(${iPos.x}, ${iPos.y}) rotate(${textRotation})`}
        >
          {zeroHighlightInner && (
            <circle
              cx={0}
              cy={0}
              r={14}
              fill="#F9EFCD"
              stroke="#245570"
              strokeWidth={2.2}
            />
          )}
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            fill={
              zeroHighlightInner
                ? '#003049'
                : innerEmphasized
                  ? '#245570'
                  : '#003049'
            }
            fontSize={R * 0.05}
            fontWeight={
              innerEmphasized || zeroHighlightInner || d === 90 ? 700 : 500
            }
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            {innerVal}
          </text>
        </g>,
      );
    }
  }

  // Optional reading callout dot on exact highlighted degree
  let readingMarker: React.ReactNode = null;
  if (
    highlightAngleDeg !== null &&
    highlightAngleDeg !== undefined &&
    highlightAngleDeg >= 0 &&
    highlightAngleDeg <= 180
  ) {
    const markerR = highlightScale === 'outer' ? outerLabelR : innerLabelR;
    const pt = polarToCartesian(0, 0, markerR, highlightAngleDeg);
    const rimPt = polarToCartesian(0, 0, R, highlightAngleDeg);
    const accent = highlightScale === 'outer' ? '#D97706' : '#245570';
    readingMarker = (
      <g>
        <line
          x1={0}
          y1={0}
          x2={rimPt.x}
          y2={rimPt.y}
          stroke={accent}
          strokeWidth={2}
          strokeDasharray="6 4"
          opacity={0.75}
        />
        <circle
          cx={pt.x}
          cy={pt.y}
          r={16}
          fill={
            highlightScale === 'outer'
              ? 'rgba(254, 243, 199, 0.92)'
              : 'rgba(224, 242, 254, 0.92)'
          }
          stroke={accent}
          strokeWidth={2.6}
        />
        <text
          x={pt.x}
          y={pt.y}
          textAnchor="middle"
          dominantBaseline="central"
          fill={accent}
          fontSize={12}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', ui-monospace, monospace"
        >
          {Math.round(
            highlightScale === 'outer'
              ? 180 - highlightAngleDeg
              : highlightAngleDeg,
          )}
          °
        </text>
      </g>
    );
  }

  return (
    <g
      transform={`translate(${cx}, ${cy}) rotate(${-rotationDeg})`}
      opacity={opacity}
      aria-label="Transparent 180 degree semicircular protractor"
    >
      {/* Translucent polycarbonate protractor body */}
      <path
        d={bodyPath}
        fill="rgba(224, 242, 254, 0.44)"
        fillRule="evenodd"
        stroke="#245570"
        strokeWidth={2}
      />

      {/* Scale highlight bands */}
      {outerEmphasized && (
        <path
          d={`M ${-outerLabelR} 0 A ${outerLabelR} ${outerLabelR} 0 0 1 ${outerLabelR} 0`}
          fill="none"
          stroke="rgba(217, 119, 6, 0.28)"
          strokeWidth={24}
        />
      )}
      {innerEmphasized && (
        <path
          d={`M ${-innerLabelR} 0 A ${innerLabelR} ${innerLabelR} 0 0 1 ${innerLabelR} 0`}
          fill="none"
          stroke="rgba(2, 132, 199, 0.25)"
          strokeWidth={22}
        />
      )}

      {/* Concentric divider rings between outer and inner scales */}
      <path
        d={`M ${-scaleDividerR} 0 A ${scaleDividerR} ${scaleDividerR} 0 0 1 ${scaleDividerR} 0`}
        fill="none"
        stroke="#245570"
        strokeWidth={0.85}
        opacity={0.45}
      />
      <path
        d={`M ${-innerRimR} 0 A ${innerRimR} ${innerRimR} 0 0 1 ${innerRimR} 0`}
        fill="none"
        stroke="#245570"
        strokeWidth={1.1}
        opacity={0.6}
      />

      {/* 90-degree vertical crosshair guide */}
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={-innerRimR}
        stroke="#245570"
        strokeWidth={1}
        strokeDasharray="4 4"
        opacity={0.55}
      />

      {/* Degree ticks and scale labels */}
      <g>{ticks}</g>
      <g>{outerLabels}</g>
      <g>{innerLabels}</g>

      {/* Baseline (0° to 180° line) */}
      <line
        x1={showBaselineExtension ? -R - 24 : -R + 4}
        y1={0}
        x2={showBaselineExtension ? R + 24 : R - 4}
        y2={0}
        stroke={highlightPart === 'baseline' ? '#D97706' : '#2B2E44'}
        strokeWidth={highlightPart === 'baseline' ? 4 : 1.8}
        strokeLinecap="round"
      />

      {/* Centre point crosshair */}
      <line x1={-12} y1={0} x2={12} y2={0} stroke="#E11D48" strokeWidth={2} />
      <line x1={0} y1={-12} x2={0} y2={12} stroke="#E11D48" strokeWidth={2} />
      <circle
        cx={0}
        cy={0}
        r={highlightPart === 'centre' ? 14 : 6}
        fill={
          highlightPart === 'centre'
            ? 'rgba(225, 29, 72, 0.22)'
            : 'rgba(255, 255, 255, 0.8)'
        }
        stroke="#E11D48"
        strokeWidth={highlightPart === 'centre' ? 3 : 2}
      />

      {/* Highlighted measurement reading indicator */}
      {readingMarker}
    </g>
  );
}
