import React from 'react';
import {
  ProtractorSVG,
  type ProtractorHighlightPart,
} from '@/components/geometry/ProtractorSVG';
import { wrapSvgLines } from './svg-text';
import {
  AngleRaySVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';

interface SceneProps {
  localTime: number; // 0 .. 36s
}

interface AnatomyStep {
  start: number;
  end: number;
  part: ProtractorHighlightPart;
  title: string;
  body: string;
  tip: string;
  pointerFrom: { x: number; y: number };
  pointerTo: { x: number; y: number };
}

const ANATOMY_STEPS: AnatomyStep[] = [
  {
    start: 0,
    end: 6,
    part: 'centre',
    title: '1. Centre Point',
    body: 'The exact crosshair in the middle of the baseline. Always place this directly over the vertex of your angle.',
    tip: 'No gap between the vertex and the centre point!',
    pointerFrom: { x: 855, y: 390 },
    pointerTo: { x: 468, y: 472 },
  },
  {
    start: 6,
    end: 12,
    part: 'baseline',
    title: '2. Baseline',
    body: 'The straight horizontal line connecting 0° to 180° across the bottom. Line this up flush with one arm of the angle.',
    tip: 'Align with the 0° line, not the plastic bottom edge.',
    pointerFrom: { x: 855, y: 440 },
    pointerTo: { x: 645, y: 474 },
  },
  {
    start: 12,
    end: 18,
    part: 'ticks',
    title: '3. Degree Markings',
    body: 'Each tiny tick equals 1°. Medium ticks mark every 5°, and long numbered ticks mark every 10° up to 180°.',
    tip: 'Count carefully between 10° marks for exact readings.',
    pointerFrom: { x: 855, y: 265 },
    pointerTo: { x: 655, y: 270 },
  },
  {
    start: 18,
    end: 24,
    part: 'inner',
    title: '4. Inner Scale (Blue)',
    body: 'Starts at 0° on the RIGHT and counts counter-clockwise to 180° on the left.',
    tip: 'Use the inner scale when your starting arm points RIGHT.',
    pointerFrom: { x: 855, y: 335 },
    pointerTo: { x: 612, y: 365 },
  },
  {
    start: 24,
    end: 30,
    part: 'outer',
    title: '5. Outer Scale (Dark)',
    body: 'Starts at 0° on the LEFT and counts clockwise to 180° on the right.',
    tip: 'Use the outer scale when your starting arm points LEFT.',
    pointerFrom: { x: 855, y: 280 },
    pointerTo: { x: 262, y: 315 },
  },
  {
    start: 30,
    end: 36,
    part: 'zeros',
    title: '6. Two Starting Points at 0°',
    body: 'A protractor has two scales so you can measure angles facing either left or right without flipping it upside down.',
    tip: 'Always choose the scale that begins at 0° on your arm!',
    pointerFrom: { x: 855, y: 425 },
    pointerTo: { x: 700, y: 465 },
  },
];

export function Scene3ProtractorAnatomy({ localTime }: SceneProps) {
  const step =
    ANATOMY_STEPS.find((s) => localTime >= s.start && localTime < s.end) ??
    ANATOMY_STEPS[ANATOMY_STEPS.length - 1];

  const cx = 450;
  const cy = 474;

  return (
    <g>
      {/* Left main protractor showcase */}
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

      <ProtractorSVG
        cx={cx}
        cy={cy}
        radius={295}
        highlightPart={step.part}
        showBaselineExtension={step.part === 'baseline'}
      />

      {/* Visual callout connector line */}
      <line
        x1={step.pointerFrom.x}
        y1={step.pointerFrom.y}
        x2={step.pointerTo.x}
        y2={step.pointerTo.y}
        stroke="#E11D48"
        strokeWidth={2.5}
        strokeDasharray="6 4"
      />
      <circle
        cx={step.pointerTo.x}
        cy={step.pointerTo.y}
        r={6}
        fill="#E11D48"
      />

      {/* Right explanation card */}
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
        x={888}
        y={148}
        fill="#64748B"
        fontSize={14}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        180° Semicircular Protractor
      </text>
      <text
        x={888}
        y={190}
        fill="#2B2E44"
        fontSize={26}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        {step.title}
      </text>

      <text
        x={888}
        y={224}
        fill="#49465B"
        fontSize={16}
        fontWeight={500}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {wrapSvgLines(step.body, 34).map((line, i) => (
          <tspan key={i} x={888} dy={i === 0 ? 0 : 24}>
            {line}
          </tspan>
        ))}
      </text>

      {/* Practical Tip Box */}
      <rect
        x={888}
        y={338}
        width={298}
        height={78}
        rx={12}
        fill="#F0F9FF"
        stroke="#BAE6FD"
        strokeWidth={1.5}
      />
      <text
        x={902}
        y={366}
        fill="#0C4A6E"
        fontSize={14}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {wrapSvgLines(`Rule: ${step.tip}`, 34).map((line, i) => (
          <tspan key={i} x={902} dy={i === 0 ? 0 : 20}>
            {line}
          </tspan>
        ))}
      </text>

      {/* Mini dual-scale visual key */}
      <g transform="translate(888, 434)">
        <rect
          x={0}
          y={0}
          width={142}
          height={122}
          rx={12}
          fill="#F9F7ED"
          stroke={
            step.part === 'inner' || step.part === 'zeros'
              ? '#245570'
              : '#E0D9C3'
          }
          strokeWidth={1.8}
        />
        <text
          x={71}
          y={24}
          textAnchor="middle"
          fill="#003049"
          fontSize={13}
          fontWeight={700}
          fontFamily="'Outfit', system-ui, sans-serif"
        >
          Arm points right
        </text>
        <AngleRaySVG
          cx={34}
          cy={76}
          angleDeg={0}
          length={78}
          color="#003049"
          strokeWidth={3.5}
        />
        <AngleRaySVG
          cx={34}
          cy={76}
          angleDeg={55}
          length={66}
          color="#245570"
          strokeWidth={3.5}
        />
        <VertexDotSVG cx={34} cy={76} radius={4.5} />
        <text
          x={71}
          y={108}
          textAnchor="middle"
          fill="#245570"
          fontSize={12.5}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', ui-monospace, monospace"
        >
          Inner Scale
        </text>

        <rect
          x={156}
          y={0}
          width={142}
          height={122}
          rx={12}
          fill="#F9F7ED"
          stroke={
            step.part === 'outer' || step.part === 'zeros'
              ? '#D97706'
              : '#E0D9C3'
          }
          strokeWidth={1.8}
        />
        <text
          x={227}
          y={24}
          textAnchor="middle"
          fill="#B45309"
          fontSize={13}
          fontWeight={700}
          fontFamily="'Outfit', system-ui, sans-serif"
        >
          Arm points left
        </text>
        <AngleRaySVG
          cx={264}
          cy={76}
          angleDeg={180}
          length={78}
          color="#003049"
          strokeWidth={3.5}
        />
        <AngleRaySVG
          cx={264}
          cy={76}
          angleDeg={125}
          length={66}
          color="#D97706"
          strokeWidth={3.5}
        />
        <VertexDotSVG cx={264} cy={76} radius={4.5} />
        <text
          x={227}
          y={108}
          textAnchor="middle"
          fill="#B45309"
          fontSize={12.5}
          fontWeight={700}
          fontFamily="'IBM Plex Mono', ui-monospace, monospace"
        >
          Outer Scale
        </text>
      </g>
    </g>
  );
}
