import React from 'react';
import type { ParticleState, ScienceManipulativeProps } from './science-types';

export interface DerivedParticleModel {
  readonly state: ParticleState;
  readonly tempC: number;
  readonly motionLevel: 'vibrate' | 'slide' | 'rapid';
  readonly waterPhaseLabel: string;
  readonly dissolved: boolean;
}

export function deriveParticleState(
  tempC: number,
  dissolved: boolean,
): DerivedParticleModel {
  const safeTemp = Number.isFinite(tempC)
    ? Math.max(-20, Math.min(120, Math.round(tempC)))
    : 20;
  if (safeTemp < 0) {
    return {
      state: 'solid',
      tempC: safeTemp,
      motionLevel: 'vibrate',
      waterPhaseLabel: 'Solid ice (particles vibrate in fixed positions)',
      dissolved,
    };
  }
  if (safeTemp < 100) {
    return {
      state: 'liquid',
      tempC: safeTemp,
      motionLevel: 'slide',
      waterPhaseLabel: dissolved
        ? 'Liquid solution (solute particles spread evenly among solvent)'
        : 'Liquid water (particles close together, sliding past each other)',
      dissolved,
    };
  }
  return {
    state: 'gas',
    tempC: safeTemp,
    motionLevel: 'rapid',
    waterPhaseLabel:
      'Water vapour gas (particles spread far apart, moving fast)',
    dissolved,
  };
}

export function ParticleModelLab({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'particle-model-lab'>) {
  const activeState =
    (response?.state as ParticleState | undefined) ?? spec.state;
  const activeTemp = response?.tempC ? Number(response.tempC) : spec.tempC;
  const activeDissolved =
    response?.dissolved !== undefined
      ? response.dissolved === 'true'
      : spec.dissolved;
  const derived = deriveParticleState(activeTemp, activeDissolved);
  const displayState = response?.state ? activeState : derived.state;

  const boxX = viewport.x + 80;
  const boxY = viewport.y + 60;
  const boxW = 460;
  const boxH = 340;

  const particles: { cx: number; cy: number; solute?: boolean }[] = [];
  if (displayState === 'solid') {
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        particles.push({ cx: boxX + 125 + c * 52, cy: boxY + 115 + r * 52 });
      }
    }
  } else if (displayState === 'liquid') {
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        const jitter = ((r + c) % 2) * 14 - 7;
        particles.push({
          cx: boxX + 70 + c * 78 + jitter,
          cy: boxY + 170 + r * 38 + ((c % 3) - 1) * 6,
          solute: activeDissolved && (r + c) % 4 === 1,
        });
      }
    }
  } else {
    const coords = [
      [75, 55],
      [185, 80],
      [310, 48],
      [405, 95],
      [115, 165],
      [250, 145],
      [380, 185],
      [80, 275],
      [205, 255],
      [325, 290],
      [415, 260],
      [155, 210],
    ];
    for (const [dx, dy] of coords) {
      particles.push({ cx: boxX + dx, cy: boxY + dy });
    }
  }

  const thermX = boxX + boxW + 90;
  const thermY = boxY + 20;
  const thermH = 300;
  const ratio = Math.max(0, Math.min(1, (derived.tempC + 20) / 140));
  const fillH = Math.round(ratio * (thermH - 20));
  const zeroY = thermY + (thermH - 20) * (1 - 20 / 140) + 10;
  const boilY = thermY + (thermH - 20) * (1 - 120 / 140) + 10;

  return (
    <g id={`${idPrefix}-particle-lab`}>
      <rect
        x={viewport.x}
        y={viewport.y}
        width={viewport.width}
        height={viewport.height}
        rx="16"
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth="2"
      />
      <text
        x={boxX}
        y={viewport.y + 38}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        Particle Model: {displayState.toUpperCase()} ({derived.tempC} °C)
      </text>

      <rect
        x={boxX}
        y={boxY}
        width={boxW}
        height={boxH}
        rx="12"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="3"
      />
      {particles.map((p, idx) => (
        <circle
          key={idx}
          cx={p.cx}
          cy={p.cy}
          r={p.solute ? 12 : 16}
          fill={
            p.solute
              ? '#f59e0b'
              : displayState === 'solid'
                ? '#0284c7'
                : displayState === 'liquid'
                  ? '#0ea5e9'
                  : '#7c3aed'
          }
          stroke="#0f172a"
          strokeWidth="1.5"
        />
      ))}

      {/* Thermometer in °C */}
      <rect
        x={thermX}
        y={thermY}
        width="36"
        height={thermH}
        rx="18"
        fill="#e2e8f0"
        stroke="#334155"
        strokeWidth="2"
      />
      <rect
        x={thermX + 6}
        y={thermY + thermH - 10 - fillH}
        width="24"
        height={fillH}
        rx="10"
        fill={
          derived.tempC >= 100
            ? '#dc2626'
            : derived.tempC < 0
              ? '#0284c7'
              : '#ea580c'
        }
      />
      <line
        x1={thermX - 10}
        y1={zeroY}
        x2={thermX + 46}
        y2={zeroY}
        stroke="#0284c7"
        strokeWidth="2"
      />
      <text
        x={thermX + 54}
        y={zeroY + 5}
        fontSize="14"
        fontWeight="700"
        fill="#0369a1"
        fontFamily="system-ui, sans-serif"
      >
        0 °C (Melting/Freezing)
      </text>
      <line
        x1={thermX - 10}
        y1={boilY}
        x2={thermX + 46}
        y2={boilY}
        stroke="#dc2626"
        strokeWidth="2"
      />
      <text
        x={thermX + 54}
        y={boilY + 5}
        fontSize="14"
        fontWeight="700"
        fill="#b91c1c"
        fontFamily="system-ui, sans-serif"
      >
        100 °C (Boiling)
      </text>

      <text
        x={boxX}
        y={boxY + boxH + 42}
        fontSize="16"
        fontWeight="600"
        fill="#334155"
        fontFamily="system-ui, sans-serif"
      >
        {derived.waterPhaseLabel}
      </text>
    </g>
  );
}
