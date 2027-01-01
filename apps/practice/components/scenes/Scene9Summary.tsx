import React from 'react';
import {
  describeAngleArc,
  describeAngleSector,
  describeRightAngleSquare,
  easeInOutCubic,
  segmentProgress,
} from '@/lib/angles-math';
import { ANGLE_TYPES_CATALOG } from '@/lib/lesson-timeline';
import { wrapSvgLines } from './svg-text';
import {
  AngleRaySVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';

interface SceneProps {
  localTime: number; // 0 .. 22s
}

const GOLDEN_RULES = [
  {
    num: '1',
    title: 'Centre',
    detail: 'Place the protractor centre point exactly on the vertex.',
    accent: '#E11D48',
    bg: '#FFF1F2',
    border: '#FDA4AF',
  },
  {
    num: '2',
    title: 'Align',
    detail: 'Line up the baseline flush with one arm of the angle.',
    accent: '#245570',
    bg: '#F0F9FF',
    border: '#7DD3FC',
  },
  {
    num: '3',
    title: 'Read from zero',
    detail:
      'Follow the scale that begins at 0° on that arm — and estimate first!',
    accent: '#059669',
    bg: '#ECFDF5',
    border: '#6EE7B7',
  },
];

export function Scene9Summary({ localTime }: SceneProps) {
  const rulesAppear = easeInOutCubic(segmentProgress(localTime, 8, 12));

  return (
    <g>
      <text
        x={640}
        y={132}
        textAnchor="middle"
        fill="#2B2E44"
        fontSize={30}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Lesson Summary: Angle Types &amp; Protractor Rules
      </text>

      {/* Top Strip: All 7 Angle Types */}
      <g transform="translate(64, 160)">
        {ANGLE_TYPES_CATALOG.map((item, idx) => {
          const cardAppear = easeInOutCubic(
            segmentProgress(localTime, idx * 0.7, idx * 0.7 + 1.2),
          );
          const cardW = 156;
          const gap = 10;
          const x = idx * (cardW + gap);
          const cx = x + cardW / 2;
          const cy = 96;
          const r = 44;

          return (
            <g key={item.id} opacity={cardAppear}>
              <rect
                x={x}
                y={0}
                width={cardW}
                height={180}
                rx={14}
                fill="#FFFFFF"
                stroke="#E0D9C3"
                strokeWidth={1.6}
              />
              {item.sampleDeg > 0 && (
                <path
                  d={describeAngleSector(cx, cy, 24, 0, item.sampleDeg)}
                  fill={`${item.color}24`}
                />
              )}
              {item.sampleDeg === 90 ? (
                <path
                  d={describeRightAngleSquare(cx, cy, 14, 0, 1)}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={2.2}
                />
              ) : (
                item.sampleDeg > 0 && (
                  <path
                    d={describeAngleArc(cx, cy, 24, 0, item.sampleDeg)}
                    fill="none"
                    stroke={item.color}
                    strokeWidth={2.5}
                  />
                )
              )}
              <AngleRaySVG
                cx={cx}
                cy={cy}
                angleDeg={0}
                length={r}
                color="#003049"
                strokeWidth={3}
                showArrow={false}
              />
              <AngleRaySVG
                cx={cx}
                cy={cy}
                angleDeg={item.sampleDeg}
                length={r}
                color={item.color}
                strokeWidth={3}
                showArrow={false}
              />
              <VertexDotSVG cx={cx} cy={cy} radius={4} />

              <text
                x={cx}
                y={146}
                textAnchor="middle"
                fill="#2B2E44"
                fontSize={14.5}
                fontWeight={700}
                fontFamily="'Outfit', system-ui, sans-serif"
              >
                {item.name}
              </text>
              <text
                x={cx}
                y={166}
                textAnchor="middle"
                fill={item.color}
                fontSize={12.5}
                fontWeight={700}
                fontFamily="'IBM Plex Mono', ui-monospace, monospace"
              >
                {item.sampleDeg === 0 ||
                item.sampleDeg === 90 ||
                item.sampleDeg === 180 ||
                item.sampleDeg === 360
                  ? `${item.sampleDeg}°`
                  : item.id === 'acute'
                    ? '0°–90°'
                    : item.id === 'obtuse'
                      ? '90°–180°'
                      : '180°–360°'}
              </text>
            </g>
          );
        })}
      </g>

      {/* Bottom Hero Banner: The Three Golden Rules */}
      <g opacity={Math.max(0.25, rulesAppear)} transform="translate(64, 368)">
        <rect
          x={0}
          y={0}
          width={1152}
          height={214}
          rx={18}
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth={1.8}
        />
        <text
          x={576}
          y={38}
          textAnchor="middle"
          fill="#2B2E44"
          fontSize={22}
          fontWeight={700}
          fontFamily="'Outfit', system-ui, sans-serif"
        >
          The Three Golden Rules of Using a Protractor: Centre → Align → Read
          from zero
        </text>

        {GOLDEN_RULES.map((rule, idx) => {
          const cardX = 28 + idx * 372;
          return (
            <g key={rule.title} transform={`translate(${cardX}, 58)`}>
              <rect
                x={0}
                y={0}
                width={352}
                height={132}
                rx={14}
                fill={rule.bg}
                stroke={rule.border}
                strokeWidth={1.8}
              />
              <circle cx={34} cy={38} r={18} fill={rule.accent} />
              <text
                x={34}
                y={44}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={16}
                fontWeight={700}
                fontFamily="'IBM Plex Mono', ui-monospace, monospace"
              >
                {rule.num}
              </text>
              <text
                x={64}
                y={45}
                fill="#2B2E44"
                fontSize={23}
                fontWeight={700}
                fontFamily="'Outfit', system-ui, sans-serif"
              >
                {rule.title}
              </text>
              <text
                x={22}
                y={84}
                fill="#49465B"
                fontSize={14.5}
                fontWeight={500}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                {wrapSvgLines(rule.detail, 36).map((line, i) => (
                  <tspan key={i} x={22} dy={i === 0 ? 0 : 20}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
      </g>
    </g>
  );
}
