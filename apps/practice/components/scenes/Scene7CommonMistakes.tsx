import React from 'react';
import { describeAngleArc, describeAngleSector } from '@/lib/angles-math';
import { ProtractorSVG } from '@/components/geometry/ProtractorSVG';
import { wrapSvgLines } from './svg-text';
import {
  AngleRaySVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';

interface SceneProps {
  localTime: number; // 0 .. 42s (6 mistakes × 7s each)
}

interface MistakeCase {
  id: number;
  title: string;
  wrongNote: string;
  rightNote: string;
}

const MISTAKES: MistakeCase[] = [
  {
    id: 1,
    title: 'Mistake 1: Placing the protractor away from the vertex',
    wrongNote: 'Centre point is shifted off the vertex — measurement is wrong.',
    rightNote: 'Snap the centre crosshair directly onto the vertex dot.',
  },
  {
    id: 2,
    title: 'Mistake 2: Incorrect baseline alignment',
    wrongNote:
      'Baseline is tilted away from the arm (or placed on the plastic bottom edge).',
    rightNote: 'Line up the 0°–180° baseline flush along the starting arm.',
  },
  {
    id: 3,
    title: 'Mistake 3: Reading the wrong scale',
    wrongNote:
      'Read 120° on the outer scale even though this angle is clearly acute!',
    rightNote: 'Starting arm points right → read inner scale from 0° = 60°.',
  },
  {
    id: 4,
    title: 'Mistake 4: Starting from 180° instead of 0°',
    wrongNote: 'Counting from 180° gives the backwards reading (130°).',
    rightNote: 'Always begin counting from 0° on the aligned arm (50°).',
  },
  {
    id: 5,
    title: 'Mistake 5: Assuming longer arms make a bigger angle',
    wrongNote:
      'Thinking the long-arm angle is bigger because its lines stretch further.',
    rightNote: 'Both angles turn the exact same amount: 50° = 50°.',
  },
  {
    id: 6,
    title: 'Mistake 6: Confusing acute and obtuse angles',
    wrongNote: 'Calling a wide 130° angle "acute" without comparing it to 90°.',
    rightNote: '130° is wider than a 90° right angle, so it must be obtuse.',
  },
];

function StatusBadge({
  kind,
  x,
  y,
}: {
  kind: 'wrong' | 'right';
  x: number;
  y: number;
}) {
  const isWrong = kind === 'wrong';
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={136}
        height={38}
        rx={10}
        fill={isWrong ? '#FEF2F2' : '#ECFDF5'}
        stroke={isWrong ? '#DC2626' : '#059669'}
        strokeWidth={2}
      />
      <text
        x={68}
        y={25}
        textAnchor="middle"
        fill={isWrong ? '#B91C1C' : '#047857'}
        fontSize={16}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        {isWrong ? '✗ Incorrect' : '✓ Correct'}
      </text>
    </g>
  );
}

export function Scene7CommonMistakes({ localTime }: SceneProps) {
  const idx = Math.min(5, Math.floor(localTime / 7));
  const item = MISTAKES[idx];

  const lx = 345;
  const rx = 935;
  const cy = 438;

  return (
    <g>
      {/* Header & progress dots */}
      <text
        x={640}
        y={132}
        textAnchor="middle"
        fill="#2B2E44"
        fontSize={27}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        {item.title}
      </text>
      <text
        x={640}
        y={162}
        textAnchor="middle"
        fill="#64748B"
        fontSize={15}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Check {idx + 1} of 6 · Spot the error on the left and apply the fix on
        the right
      </text>

      {/* Left Card: INCORRECT */}
      <rect
        x={68}
        y={184}
        width={554}
        height={398}
        rx={18}
        fill="#FFFFFF"
        stroke="#FCA5A5"
        strokeWidth={2.2}
      />
      <StatusBadge kind="wrong" x={92} y={206} />

      {/* Right Card: CORRECT */}
      <rect
        x={658}
        y={184}
        width={554}
        height={398}
        rx={18}
        fill="#FFFFFF"
        stroke="#6EE7B7"
        strokeWidth={2.2}
      />
      <StatusBadge kind="right" x={682} y={206} />

      {/* Case 1: Off-vertex vs On-vertex */}
      {idx === 0 && (
        <g>
          {/* Left wrong */}
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={60}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={lx} cy={cy} radius={7} highlight />
          <ProtractorSVG
            cx={lx + 52}
            cy={cy - 22}
            radius={185}
            opacity={0.92}
            highlightPart="centre"
          />
          <text
            x={lx + 24}
            y={cy + 34}
            fill="#DC2626"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✗ Centre missed vertex!
          </text>

          {/* Right correct */}
          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={60}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={rx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={rx}
            cy={cy}
            radius={185}
            opacity={0.92}
            highlightPart="centre"
          />
          <text
            x={rx - 10}
            y={cy + 42}
            textAnchor="middle"
            fill="#047857"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✓ Centre locked on vertex
          </text>
        </g>
      )}

      {/* Case 2: Tilted baseline vs Aligned baseline */}
      {idx === 1 && (
        <g>
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={70}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={lx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={lx}
            cy={cy}
            radius={185}
            rotationDeg={-16}
            opacity={0.92}
            highlightPart="baseline"
          />
          <text
            x={lx}
            y={cy + 48}
            textAnchor="middle"
            fill="#DC2626"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✗ Baseline tilted off the arm
          </text>

          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={70}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={rx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={rx}
            cy={cy}
            radius={185}
            rotationDeg={0}
            opacity={0.92}
            highlightPart="baseline"
          />
          <text
            x={rx}
            y={cy + 48}
            textAnchor="middle"
            fill="#047857"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✓ Baseline flush with 0° arm
          </text>
        </g>
      )}

      {/* Case 3: Wrong scale (120° vs 60°) */}
      {idx === 2 && (
        <g>
          <path
            d={describeAngleSector(lx, cy, 80, 0, 60)}
            fill="rgba(220, 38, 38, 0.14)"
          />
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={60}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={lx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={lx}
            cy={cy}
            radius={185}
            opacity={0.92}
            highlightScale="outer"
            highlightAngleDeg={60}
          />
          <text
            x={lx}
            y={cy + 48}
            textAnchor="middle"
            fill="#DC2626"
            fontSize={16}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            ✗ Read 120° (wrong scale!)
          </text>

          <path
            d={describeAngleSector(rx, cy, 80, 0, 60)}
            fill="rgba(5, 150, 105, 0.16)"
          />
          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={60}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={rx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={rx}
            cy={cy}
            radius={185}
            opacity={0.92}
            highlightScale="inner"
            highlightAngleDeg={60}
          />
          <text
            x={rx}
            y={cy + 48}
            textAnchor="middle"
            fill="#047857"
            fontSize={16}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            ✓ Read 60° (inner scale from 0°)
          </text>
        </g>
      )}

      {/* Case 4: Starting from 180° instead of 0° */}
      {idx === 3 && (
        <g>
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={50}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={lx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={lx}
            cy={cy}
            radius={185}
            opacity={0.92}
            highlightScale="outer"
            highlightAngleDeg={50}
          />
          <circle
            cx={lx + 158}
            cy={cy}
            r={16}
            fill="#FEE2E2"
            stroke="#DC2626"
            strokeWidth={2.5}
          />
          <text
            x={lx + 158}
            y={cy + 4}
            textAnchor="middle"
            fill="#B91C1C"
            fontSize={11}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            180
          </text>
          <text
            x={lx}
            y={cy + 48}
            textAnchor="middle"
            fill="#DC2626"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✗ Started at 180° → got 130°
          </text>

          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={50}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={rx} cy={cy} radius={7} />
          <ProtractorSVG
            cx={rx}
            cy={cy}
            radius={185}
            opacity={0.92}
            highlightScale="inner"
            highlightAngleDeg={50}
          />
          <circle
            cx={rx + 138}
            cy={cy}
            r={15}
            fill="#DCFCE7"
            stroke="#059669"
            strokeWidth={2.5}
          />
          <text
            x={rx + 138}
            y={cy + 4}
            textAnchor="middle"
            fill="#047857"
            fontSize={12}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            0°
          </text>
          <text
            x={rx}
            y={cy + 48}
            textAnchor="middle"
            fill="#047857"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✓ Started at 0° → 50°
          </text>
        </g>
      )}

      {/* Case 5: Longer arms != larger angle */}
      {idx === 4 && (
        <g>
          {/* Left misconception */}
          <path
            d={describeAngleSector(140, 445, 52, 0, 50)}
            fill="rgba(2, 132, 199, 0.2)"
          />
          <AngleRaySVG
            cx={140}
            cy={445}
            angleDeg={0}
            length={95}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={140}
            cy={445}
            angleDeg={50}
            length={95}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={140} cy={445} radius={6} />

          <text
            x={290}
            y={405}
            textAnchor="middle"
            fill="#DC2626"
            fontSize={32}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            &lt; ?
          </text>

          <path
            d={describeAngleSector(350, 445, 52, 0, 50)}
            fill="rgba(220, 38, 38, 0.16)"
          />
          <AngleRaySVG
            cx={350}
            cy={445}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={350}
            cy={445}
            angleDeg={50}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={350} cy={445} radius={6} />
          <text
            x={345}
            y={488}
            textAnchor="middle"
            fill="#DC2626"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✗ Longer lines do NOT make a larger angle
          </text>

          {/* Right truth */}
          <path
            d={describeAngleSector(730, 445, 52, 0, 50)}
            fill="rgba(5, 150, 105, 0.2)"
          />
          <AngleRaySVG
            cx={730}
            cy={445}
            angleDeg={0}
            length={95}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={730}
            cy={445}
            angleDeg={50}
            length={95}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={730} cy={445} radius={6} />
          <text
            x={785}
            y={432}
            fill="#047857"
            fontSize={18}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            50°
          </text>

          <text
            x={885}
            y={405}
            textAnchor="middle"
            fill="#059669"
            fontSize={34}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            =
          </text>

          <path
            d={describeAngleSector(945, 445, 52, 0, 50)}
            fill="rgba(5, 150, 105, 0.2)"
          />
          <AngleRaySVG
            cx={945}
            cy={445}
            angleDeg={0}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <AngleRaySVG
            cx={945}
            cy={445}
            angleDeg={50}
            length={210}
            color="#003049"
            strokeWidth={4.5}
          />
          <VertexDotSVG cx={945} cy={445} radius={6} />
          <text
            x={1000}
            y={432}
            fill="#047857"
            fontSize={18}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            50°
          </text>
          <text
            x={935}
            y={488}
            textAnchor="middle"
            fill="#047857"
            fontSize={15}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✓ Same rotation = exact same 50° angle
          </text>
        </g>
      )}

      {/* Case 6: Confusing acute and obtuse */}
      {idx === 5 && (
        <g>
          {/* Left wrong */}
          <path
            d={describeAngleSector(lx, cy, 84, 0, 130)}
            fill="rgba(220, 38, 38, 0.16)"
          />
          <path
            d={describeAngleArc(lx, cy, 84, 0, 130)}
            fill="none"
            stroke="#DC2626"
            strokeWidth={3.5}
          />
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={0}
            length={185}
            color="#003049"
            strokeWidth={5}
          />
          <AngleRaySVG
            cx={lx}
            cy={cy}
            angleDeg={130}
            length={185}
            color="#003049"
            strokeWidth={5}
          />
          <VertexDotSVG cx={lx} cy={cy} radius={7} />
          <text
            x={lx}
            y={cy + 48}
            textAnchor="middle"
            fill="#DC2626"
            fontSize={18}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✗ &ldquo;130° is an acute angle&rdquo;
          </text>

          {/* Right correct with 90° dotted guide */}
          <line
            x1={rx}
            y1={cy}
            x2={rx}
            y2={cy - 180}
            stroke="#059669"
            strokeWidth={2.2}
            strokeDasharray="6 5"
          />
          <text
            x={rx + 12}
            y={cy - 160}
            fill="#059669"
            fontSize={14}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            90° guide
          </text>
          <path
            d={describeAngleSector(rx, cy, 84, 0, 130)}
            fill="rgba(217, 119, 6, 0.2)"
          />
          <path
            d={describeAngleArc(rx, cy, 84, 0, 130)}
            fill="none"
            stroke="#D97706"
            strokeWidth={3.5}
          />
          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={0}
            length={185}
            color="#003049"
            strokeWidth={5}
          />
          <AngleRaySVG
            cx={rx}
            cy={cy}
            angleDeg={130}
            length={185}
            color="#003049"
            strokeWidth={5}
          />
          <VertexDotSVG cx={rx} cy={cy} radius={7} />
          <text
            x={rx}
            y={cy + 48}
            textAnchor="middle"
            fill="#047857"
            fontSize={18}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            ✓ Wider than 90° → 130° is Obtuse!
          </text>
        </g>
      )}

      {/* Bottom comparison notes inside cards */}
      <text
        x={92}
        y={534}
        fill="#9F1239"
        fontSize={14.5}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {wrapSvgLines(item.wrongNote, 56).map((line, i) => (
          <tspan key={i} x={92} dy={i === 0 ? 0 : 20}>
            {line}
          </tspan>
        ))}
      </text>
      <text
        x={682}
        y={534}
        fill="#065F46"
        fontSize={14.5}
        fontWeight={600}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        {wrapSvgLines(item.rightNote, 56).map((line, i) => (
          <tspan key={i} x={682} dy={i === 0 ? 0 : 20}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}
