import React from 'react';
import {
  polarToCartesian,
  describeAngleSector,
  describeAngleArc,
} from '@/lib/angles-math';

interface AnimatedExampleProps {
  cx: number;
  cy: number;
  progress: number; // 0..1 continuous animation phase
}

/** Analog wall clock showing live turning hands forming an angle */
export function ClockExampleSVG({ cx, cy, progress }: AnimatedExampleProps) {
  const hourDeg = 90; // 12 o'clock pointing up
  const minuteDeg = 90 - (30 + progress * 90); // sweeps from 1 o'clock (60° -> 30° sweep) to 4 o'clock (120° sweep)
  const sweepDeg = -(30 + progress * 90);
  const r = 64;
  const hourTip = polarToCartesian(cx, cy, r * 0.52, hourDeg);
  const minTip = polarToCartesian(cx, cy, r * 0.74, minuteDeg);

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="#FFFFFF"
        stroke="#49465B"
        strokeWidth={3}
      />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = 90 - i * 30;
        const p1 = polarToCartesian(cx, cy, r - 6, a);
        const p2 = polarToCartesian(cx, cy, r - (i % 3 === 0 ? 14 : 10), a);
        return (
          <line
            key={i}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="#64748B"
            strokeWidth={i % 3 === 0 ? 2.2 : 1.3}
            strokeLinecap="round"
          />
        );
      })}
      <path
        d={describeAngleSector(cx, cy, r * 0.45, hourDeg, sweepDeg)}
        fill="rgba(2, 132, 199, 0.24)"
      />
      <path
        d={describeAngleArc(cx, cy, r * 0.45, hourDeg, sweepDeg)}
        fill="none"
        stroke="#245570"
        strokeWidth={2.5}
      />
      <line
        x1={cx}
        y1={cy}
        x2={hourTip.x}
        y2={hourTip.y}
        stroke="#003049"
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      <line
        x1={cx}
        y1={cy}
        x2={minTip.x}
        y2={minTip.y}
        stroke="#245570"
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={5} fill="#E11D48" />
    </g>
  );
}

/** Top-down architectural open door showing hinge vertex & sweep angle */
export function OpenDoorExampleSVG({ cx, cy, progress }: AnimatedExampleProps) {
  const openDeg = 22 + progress * 68; // 22° to 90°
  const doorLen = 96;
  const hingeX = cx - 44;
  const hingeY = cy + 32;
  const leafEnd = polarToCartesian(hingeX, hingeY, doorLen, openDeg);
  const frameEnd = polarToCartesian(hingeX, hingeY, doorLen, 0);

  return (
    <g>
      {/* Wall segments */}
      <line
        x1={hingeX - 24}
        y1={hingeY}
        x2={hingeX}
        y2={hingeY}
        stroke="#49465B"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <line
        x1={frameEnd.x}
        y1={frameEnd.y}
        x2={frameEnd.x + 24}
        y2={frameEnd.y}
        stroke="#49465B"
        strokeWidth={8}
        strokeLinecap="round"
      />
      {/* Closed doorway dashed baseline */}
      <line
        x1={hingeX}
        y1={hingeY}
        x2={frameEnd.x}
        y2={frameEnd.y}
        stroke="#94A3B8"
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      {/* Door swing arc */}
      <path
        d={describeAngleSector(hingeX, hingeY, doorLen, 0, openDeg)}
        fill="rgba(5, 150, 105, 0.16)"
      />
      <path
        d={describeAngleArc(hingeX, hingeY, doorLen, 0, openDeg)}
        fill="none"
        stroke="#059669"
        strokeWidth={2.4}
        strokeDasharray="6 4"
      />
      {/* Door panel */}
      <line
        x1={hingeX}
        y1={hingeY}
        x2={leafEnd.x}
        y2={leafEnd.y}
        stroke="#B45309"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <line
        x1={hingeX}
        y1={hingeY}
        x2={leafEnd.x}
        y2={leafEnd.y}
        stroke="#F59E0B"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      {/* Hinge vertex */}
      <circle
        cx={hingeX}
        cy={hingeY}
        r={6}
        fill="#E11D48"
        stroke="#FFFFFF"
        strokeWidth={2}
      />
    </g>
  );
}

/** Animated scissors opening and closing around pivot vertex */
export function ScissorsExampleSVG({ cx, cy, progress }: AnimatedExampleProps) {
  const halfAngle = 8 + progress * 24; // total 16° to 64°
  const bladeLen = 74;
  const handleLen = 42;
  const b1 = polarToCartesian(cx, cy, bladeLen, halfAngle);
  const b2 = polarToCartesian(cx, cy, bladeLen, -halfAngle);
  const h1 = polarToCartesian(cx, cy, handleLen, 180 + halfAngle);
  const h2 = polarToCartesian(cx, cy, handleLen, 180 - halfAngle);

  return (
    <g>
      <path
        d={describeAngleSector(cx, cy, 48, -halfAngle, halfAngle * 2)}
        fill="rgba(217, 119, 6, 0.22)"
      />
      <path
        d={describeAngleArc(cx, cy, 48, -halfAngle, halfAngle * 2)}
        fill="none"
        stroke="#D97706"
        strokeWidth={2.4}
      />
      {/* Blades */}
      <line
        x1={cx}
        y1={cy}
        x2={b1.x}
        y2={b1.y}
        stroke="#5C5668"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <line
        x1={cx}
        y1={cy}
        x2={b2.x}
        y2={b2.y}
        stroke="#64748B"
        strokeWidth={6}
        strokeLinecap="round"
      />
      {/* Handles */}
      <line
        x1={cx}
        y1={cy}
        x2={h1.x}
        y2={h1.y}
        stroke="#003049"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <line
        x1={cx}
        y1={cy}
        x2={h2.x}
        y2={h2.y}
        stroke="#003049"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle
        cx={h1.x}
        cy={h1.y}
        r={12}
        fill="none"
        stroke="#245570"
        strokeWidth={4.5}
      />
      <circle
        cx={h2.x}
        cy={h2.y}
        r={12}
        fill="none"
        stroke="#245570"
        strokeWidth={4.5}
      />
      {/* Pivot vertex */}
      <circle
        cx={cx}
        cy={cy}
        r={5.5}
        fill="#E11D48"
        stroke="#FFFFFF"
        strokeWidth={1.8}
      />
    </g>
  );
}

/** Side-profile laptop opening from acute to obtuse hinge angle */
export function LaptopExampleSVG({ cx, cy, progress }: AnimatedExampleProps) {
  const hingeX = cx - 22;
  const hingeY = cy + 34;
  const baseLen = 84;
  const screenLen = 78;
  const openDeg = 75 + progress * 48; // 75° to 123°
  const screenTop = polarToCartesian(hingeX, hingeY, screenLen, openDeg);

  return (
    <g>
      <path
        d={describeAngleSector(hingeX, hingeY, 46, 0, openDeg)}
        fill="rgba(124, 58, 237, 0.18)"
      />
      <path
        d={describeAngleArc(hingeX, hingeY, 46, 0, openDeg)}
        fill="none"
        stroke="#7C3AED"
        strokeWidth={2.5}
      />
      {/* Base keyboard deck */}
      <line
        x1={hingeX}
        y1={hingeY}
        x2={hingeX + baseLen}
        y2={hingeY}
        stroke="#1E293B"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <line
        x1={hingeX + 8}
        y1={hingeY - 3}
        x2={hingeX + baseLen - 12}
        y2={hingeY - 3}
        stroke="#64748B"
        strokeWidth={2}
      />
      {/* Screen lid */}
      <line
        x1={hingeX}
        y1={hingeY}
        x2={screenTop.x}
        y2={screenTop.y}
        stroke="#1E293B"
        strokeWidth={7.5}
        strokeLinecap="round"
      />
      <line
        x1={hingeX}
        y1={hingeY}
        x2={screenTop.x}
        y2={screenTop.y}
        stroke="#38BDF8"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {/* Hinge vertex */}
      <circle
        cx={hingeX}
        cy={hingeY}
        r={6}
        fill="#E11D48"
        stroke="#FFFFFF"
        strokeWidth={2}
      />
    </g>
  );
}

/** Compact real-life vignette illustrations used in Scene 2 for each of the 7 angle types */
export function AngleTypeExampleVignette({
  kind,
  cx,
  cy,
}: {
  kind:
    | 'scissors-closed'
    | 'pizza'
    | 'book'
    | 'laptop'
    | 'ruler'
    | 'pie-reflex'
    | 'clock-full';
  cx: number;
  cy: number;
}) {
  switch (kind) {
    case 'scissors-closed':
      return (
        <g>
          <line
            x1={cx - 48}
            y1={cy}
            x2={cx + 52}
            y2={cy}
            stroke="#5C5668"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <circle
            cx={cx - 38}
            cy={cy - 12}
            r={10}
            fill="none"
            stroke="#245570"
            strokeWidth={3.5}
          />
          <circle
            cx={cx - 38}
            cy={cy + 12}
            r={10}
            fill="none"
            stroke="#245570"
            strokeWidth={3.5}
          />
          <circle cx={cx - 10} cy={cy} r={5} fill="#E11D48" />
        </g>
      );
    case 'pizza': {
      const tipX = cx - 42;
      const tipY = cy + 28;
      const p1 = polarToCartesian(tipX, tipY, 86, 0);
      const p2 = polarToCartesian(tipX, tipY, 86, 45);
      return (
        <g>
          <path
            d={describeAngleSector(tipX, tipY, 86, 0, 45)}
            fill="#FEF08A"
            stroke="#D97706"
            strokeWidth={2.5}
          />
          <path
            d={describeAngleArc(tipX, tipY, 86, 0, 45)}
            fill="none"
            stroke="#B45309"
            strokeWidth={8}
            strokeLinecap="round"
          />
          <circle cx={tipX + 46} cy={tipY - 14} r={6} fill="#DC2626" />
          <circle cx={tipX + 64} cy={tipY - 28} r={5} fill="#DC2626" />
          <circle cx={tipX + 30} cy={tipY - 8} r={4.5} fill="#DC2626" />
          <line
            x1={tipX}
            y1={tipY}
            x2={p1.x}
            y2={p1.y}
            stroke="#003049"
            strokeWidth={2.5}
          />
          <line
            x1={tipX}
            y1={tipY}
            x2={p2.x}
            y2={p2.y}
            stroke="#003049"
            strokeWidth={2.5}
          />
          <circle cx={tipX} cy={tipY} r={4.5} fill="#E11D48" />
        </g>
      );
    }
    case 'book':
      return (
        <g>
          <rect
            x={cx - 48}
            y={cy - 44}
            width={96}
            height={88}
            rx={4}
            fill="#ECFDF5"
            stroke="#059669"
            strokeWidth={3}
          />
          <line
            x1={cx - 32}
            y1={cy - 22}
            x2={cx + 32}
            y2={cy - 22}
            stroke="#94A3B8"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <line
            x1={cx - 32}
            y1={cy - 4}
            x2={cx + 22}
            y2={cy - 4}
            stroke="#CBD5E1"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <line
            x1={cx - 32}
            y1={cy + 14}
            x2={cx + 12}
            y2={cy + 14}
            stroke="#CBD5E1"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 48} ${cy + 24} L ${cx - 28} ${cy + 24} L ${cx - 28} ${cy + 44}`}
            fill="rgba(5,150,105,0.22)"
            stroke="#059669"
            strokeWidth={2.5}
          />
          <circle cx={cx - 48} cy={cy + 44} r={5} fill="#E11D48" />
        </g>
      );
    case 'laptop':
      return <LaptopExampleSVG cx={cx} cy={cy - 6} progress={1} />;
    case 'ruler':
      return (
        <g>
          <rect
            x={cx - 64}
            y={cy - 14}
            width={128}
            height={28}
            rx={3}
            fill="#FEF9C3"
            stroke="#CA8A04"
            strokeWidth={2.2}
          />
          {Array.from({ length: 11 }).map((_, i) => (
            <line
              key={i}
              x1={cx - 52 + i * 10.4}
              y1={cy - 14}
              x2={cx - 52 + i * 10.4}
              y2={cy - 14 + (i % 2 === 0 ? 11 : 6)}
              stroke="#5C5668"
              strokeWidth={1.3}
            />
          ))}
          <path
            d={describeAngleArc(cx, cy - 14, 28, 0, 180)}
            fill="none"
            stroke="#7C3AED"
            strokeWidth={2.5}
          />
          <circle cx={cx} cy={cy - 14} r={4.5} fill="#E11D48" />
        </g>
      );
    case 'pie-reflex':
      return (
        <g>
          <path
            d={describeAngleSector(cx, cy, 48, 0, 245)}
            fill="rgba(225, 29, 72, 0.22)"
            stroke="#E11D48"
            strokeWidth={2.5}
          />
          <path
            d={describeAngleArc(cx, cy, 26, 0, 245)}
            fill="none"
            stroke="#E11D48"
            strokeWidth={2.5}
          />
          <circle cx={cx} cy={cy} r={4.5} fill="#E11D48" />
        </g>
      );
    case 'clock-full':
      return (
        <g>
          <circle
            cx={cx}
            cy={cy}
            r={48}
            fill="#FFFFFF"
            stroke="#0D9488"
            strokeWidth={3}
          />
          <path
            d={describeAngleSector(cx, cy, 36, 0, 360)}
            fill="rgba(13, 148, 136, 0.18)"
          />
          <path
            d={describeAngleArc(cx, cy, 36, 0, 359.99)}
            fill="none"
            stroke="#0D9488"
            strokeWidth={2.6}
          />
          <line
            x1={cx}
            y1={cy}
            x2={cx + 34}
            y2={cy}
            stroke="#003049"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r={5} fill="#E11D48" />
        </g>
      );
  }
}
