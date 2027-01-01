import React from 'react';
import {
  describeAngleArc,
  describeAngleSector,
  easeInOutCubic,
  lerp,
  polarToCartesian,
  segmentProgress,
} from '@/lib/angles-math';
import {
  AngleRaySVG,
  VertexDotSVG,
} from '@/components/geometry/DrawingToolsSVG';
import {
  ClockExampleSVG,
  LaptopExampleSVG,
  OpenDoorExampleSVG,
  ScissorsExampleSVG,
} from '@/components/geometry/RealWorldIconsSVG';

interface SceneProps {
  localTime: number; // 0 .. 42s
}

export function Scene1WhatIsAngle({ localTime }: SceneProps) {
  // Phase 1 (0–11s): Everyday examples
  // Phase 2 (11–26s): Parts of an angle (Vertex, Arms, Angle, Degree symbol)
  // Phase 3 (26–42s): Arm length vs rotation proof (45° remains 45°)

  if (localTime < 11) {
    const wave = (Math.sin(localTime * 1.4 - Math.PI / 4) + 1) / 2;
    const activeSpotlight = Math.min(3, Math.floor(localTime / 2.6));
    const cards = [
      { title: 'Clock hands', subtitle: 'Turning around the centre', x: 205 },
      { title: 'Open door', subtitle: 'Swinging from the hinge', x: 495 },
      { title: 'Scissors', subtitle: 'Opening around the pivot', x: 785 },
      { title: 'Laptop screen', subtitle: 'Tilting at the hinge', x: 1075 },
    ];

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
          Angles are all around us in everyday life
        </text>
        <text
          x={640}
          y={166}
          textAnchor="middle"
          fill="#5C5668"
          fontSize={18}
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        >
          Whenever two straight lines meet and turn away from each other, they
          form an angle.
        </text>

        {cards.map((card, idx) => {
          const isFocused = idx === activeSpotlight;
          return (
            <g key={card.title}>
              <rect
                x={card.x - 128}
                y={210}
                width={256}
                height={330}
                rx={16}
                fill="#FFFFFF"
                stroke={isFocused ? '#245570' : '#E0D9C3'}
                strokeWidth={isFocused ? 2.4 : 1.6}
              />
              {idx === 0 && (
                <ClockExampleSVG cx={card.x} cy={340} progress={wave} />
              )}
              {idx === 1 && (
                <OpenDoorExampleSVG cx={card.x} cy={340} progress={wave} />
              )}
              {idx === 2 && (
                <ScissorsExampleSVG cx={card.x} cy={340} progress={wave} />
              )}
              {idx === 3 && (
                <LaptopExampleSVG cx={card.x} cy={340} progress={wave} />
              )}

              <text
                x={card.x}
                y={476}
                textAnchor="middle"
                fill="#2B2E44"
                fontSize={21}
                fontWeight={700}
                fontFamily="'Outfit', system-ui, sans-serif"
              >
                {card.title}
              </text>
              <text
                x={card.x}
                y={506}
                textAnchor="middle"
                fill="#64748B"
                fontSize={15}
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              >
                {card.subtitle}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (localTime < 26) {
    const t = localTime - 11; // 0 .. 15s
    const ray1Len = lerp(0, 320, easeInOutCubic(segmentProgress(t, 0, 2.2)));
    const ray2Len = lerp(0, 320, easeInOutCubic(segmentProgress(t, 1.2, 3.6)));
    const sweepDeg = lerp(0, 48, easeInOutCubic(segmentProgress(t, 2.6, 5.2)));

    const vertexAppear = easeInOutCubic(segmentProgress(t, 3.4, 4.6));
    const armsAppear = easeInOutCubic(segmentProgress(t, 5.2, 6.4));
    const angleAppear = easeInOutCubic(segmentProgress(t, 7.2, 8.6));
    const degreeAppear = easeInOutCubic(segmentProgress(t, 9.6, 11.2));

    const cx = 390;
    const cy = 465;
    const arm2Mid = polarToCartesian(cx, cy, 200, sweepDeg);
    const arcLabelPos = polarToCartesian(cx, cy, 128, sweepDeg / 2);

    return (
      <g>
        <text
          x={640}
          y={130}
          textAnchor="middle"
          fill="#2B2E44"
          fontSize={30}
          fontWeight={700}
          fontFamily="'Outfit', system-ui, sans-serif"
        >
          Anatomy of an Angle
        </text>

        {/* Angle sector and arc */}
        {sweepDeg > 1 && (
          <g>
            <path
              d={describeAngleSector(cx, cy, 94, 0, sweepDeg)}
              fill="rgba(2, 132, 199, 0.2)"
            />
            <path
              d={describeAngleArc(cx, cy, 94, 0, sweepDeg)}
              fill="none"
              stroke="#245570"
              strokeWidth={4}
            />
          </g>
        )}

        {/* Two rays (Arms) */}
        <AngleRaySVG
          cx={cx}
          cy={cy}
          angleDeg={0}
          length={ray1Len}
          color="#003049"
          strokeWidth={5.5}
        />
        <AngleRaySVG
          cx={cx}
          cy={cy}
          angleDeg={sweepDeg}
          length={ray2Len}
          color="#003049"
          strokeWidth={5.5}
        />

        {/* Vertex */}
        <VertexDotSVG
          cx={cx}
          cy={cy}
          radius={8}
          highlight={vertexAppear > 0.2}
        />

        {/* Callout 1: Vertex */}
        <g opacity={vertexAppear}>
          <line
            x1={cx - 10}
            y1={cy + 14}
            x2={cx - 88}
            y2={cy + 78}
            stroke="#E11D48"
            strokeWidth={2.2}
          />
          <rect
            x={cx - 265}
            y={cy + 62}
            width={180}
            height={64}
            rx={10}
            fill="#FFF1F2"
            stroke="#FDA4AF"
            strokeWidth={1.6}
          />
          <text
            x={cx - 175}
            y={cy + 90}
            textAnchor="middle"
            fill="#BE123C"
            fontSize={20}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            Vertex
          </text>
          <text
            x={cx - 175}
            y={cy + 112}
            textAnchor="middle"
            fill="#881337"
            fontSize={13.5}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Common meeting point
          </text>
        </g>

        {/* Callout 2: Arms */}
        <g opacity={armsAppear}>
          <line
            x1={arm2Mid.x - 10}
            y1={arm2Mid.y - 12}
            x2={arm2Mid.x - 74}
            y2={arm2Mid.y - 60}
            stroke="#003049"
            strokeWidth={2.2}
          />
          <rect
            x={arm2Mid.x - 245}
            y={arm2Mid.y - 110}
            width={175}
            height={58}
            rx={10}
            fill="#FFF8E5"
            stroke="#93C5FD"
            strokeWidth={1.6}
          />
          <text
            x={arm2Mid.x - 158}
            y={arm2Mid.y - 82}
            textAnchor="middle"
            fill="#003049"
            fontSize={20}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            Arms (Rays)
          </text>
          <text
            x={arm2Mid.x - 158}
            y={arm2Mid.y - 62}
            textAnchor="middle"
            fill="#1E40AF"
            fontSize={13.5}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Two straight sides
          </text>
          {/* Second arm label */}
          <text
            x={cx + 225}
            y={cy + 34}
            textAnchor="middle"
            fill="#003049"
            fontSize={18}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            Arm
          </text>
        </g>

        {/* Callout 3: Angle */}
        <g opacity={angleAppear}>
          <text
            x={arcLabelPos.x + 28}
            y={arcLabelPos.y - 4}
            fill="#245570"
            fontSize={24}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            48°
          </text>
          <text
            x={arcLabelPos.x + 28}
            y={arcLabelPos.y + 20}
            fill="#003049"
            fontSize={16}
            fontWeight={600}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            Angle (turn)
          </text>
        </g>

        {/* Callout 4: Degree symbol explanatory card */}
        <g opacity={degreeAppear}>
          <rect
            x={805}
            y={205}
            width={400}
            height={310}
            rx={18}
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth={1.8}
          />
          <circle
            cx={1005}
            cy={292}
            r={48}
            fill="#F9EFCD"
            stroke="#245570"
            strokeWidth={2.5}
          />
          <text
            x={1005}
            y={308}
            textAnchor="middle"
            fill="#003049"
            fontSize={52}
            fontWeight={700}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            °
          </text>
          <text
            x={1005}
            y={378}
            textAnchor="middle"
            fill="#2B2E44"
            fontSize={24}
            fontWeight={700}
            fontFamily="'Outfit', system-ui, sans-serif"
          >
            The Degree Symbol (°)
          </text>
          <text
            x={1005}
            y={414}
            textAnchor="middle"
            fill="#5C5668"
            fontSize={16.5}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Angles are measured in degrees.
          </text>
          <text
            x={1005}
            y={442}
            textAnchor="middle"
            fill="#5C5668"
            fontSize={16.5}
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            We write 48 degrees as 48°.
          </text>
          <text
            x={1005}
            y={482}
            textAnchor="middle"
            fill="#245570"
            fontSize={15}
            fontWeight={600}
            fontFamily="'IBM Plex Mono', ui-monospace, monospace"
          >
            1 full circle = 360°
          </text>
        </g>
      </g>
    );
  }

  // Phase 3 (26–42s): Arm length does NOT change angle size!
  const t = localTime - 26; // 0 .. 16s
  const pulse = (Math.sin(t * 1.15 - Math.PI / 2) + 1) / 2;
  const dynamicLen = lerp(115, 310, pulse);
  const fixedDeg = 45;

  return (
    <g>
      <text
        x={640}
        y={130}
        textAnchor="middle"
        fill="#2B2E44"
        fontSize={30}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Key Idea: Rotation Matters — Not Arm Length!
      </text>
      <text
        x={640}
        y={164}
        textAnchor="middle"
        fill="#5C5668"
        fontSize={18}
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
      >
        Making the arms longer or shorter does not change the size of the angle.
      </text>

      {/* Left panel: Short fixed arms */}
      <rect
        x={85}
        y={205}
        width={470}
        height={355}
        rx={18}
        fill="#FFFFFF"
        stroke="#E0D9C3"
        strokeWidth={1.8}
      />
      <text
        x={320}
        y={248}
        textAnchor="middle"
        fill="#49465B"
        fontSize={19}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Short Arms
      </text>
      <path
        d={describeAngleSector(210, 480, 78, 0, fixedDeg)}
        fill="rgba(2, 132, 199, 0.22)"
      />
      <path
        d={describeAngleArc(210, 480, 78, 0, fixedDeg)}
        fill="none"
        stroke="#245570"
        strokeWidth={3.5}
      />
      <AngleRaySVG
        cx={210}
        cy={480}
        angleDeg={0}
        length={145}
        color="#003049"
        strokeWidth={5}
      />
      <AngleRaySVG
        cx={210}
        cy={480}
        angleDeg={fixedDeg}
        length={145}
        color="#003049"
        strokeWidth={5}
      />
      <VertexDotSVG cx={210} cy={480} radius={7} />
      <text
        x={312}
        y={456}
        fill="#245570"
        fontSize={26}
        fontWeight={700}
        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
      >
        45°
      </text>

      {/* Center equals sign */}
      <circle
        cx={640}
        cy={382}
        r={44}
        fill="#ECFDF5"
        stroke="#059669"
        strokeWidth={2.5}
      />
      <text
        x={640}
        y={393}
        textAnchor="middle"
        fill="#059669"
        fontSize={36}
        fontWeight={700}
        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
      >
        =
      </text>
      <text
        x={640}
        y={455}
        textAnchor="middle"
        fill="#047857"
        fontSize={15}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Same Angle!
      </text>

      {/* Right panel: Growing & shrinking arms */}
      <rect
        x={725}
        y={205}
        width={470}
        height={355}
        rx={18}
        fill="#FFFFFF"
        stroke="#245570"
        strokeWidth={2}
      />
      <text
        x={960}
        y={248}
        textAnchor="middle"
        fill="#003049"
        fontSize={19}
        fontWeight={700}
        fontFamily="'Outfit', system-ui, sans-serif"
      >
        Changing Arm Length ({Math.round(dynamicLen / 20)} cm)
      </text>
      <path
        d={describeAngleSector(815, 480, 78, 0, fixedDeg)}
        fill="rgba(2, 132, 199, 0.22)"
      />
      <path
        d={describeAngleArc(815, 480, 78, 0, fixedDeg)}
        fill="none"
        stroke="#245570"
        strokeWidth={3.5}
      />
      <AngleRaySVG
        cx={815}
        cy={480}
        angleDeg={0}
        length={dynamicLen}
        color="#003049"
        strokeWidth={5}
      />
      <AngleRaySVG
        cx={815}
        cy={480}
        angleDeg={fixedDeg}
        length={dynamicLen}
        color="#003049"
        strokeWidth={5}
      />
      <VertexDotSVG cx={815} cy={480} radius={7} />
      <text
        x={918}
        y={456}
        fill="#245570"
        fontSize={26}
        fontWeight={700}
        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
      >
        45°
      </text>
    </g>
  );
}
