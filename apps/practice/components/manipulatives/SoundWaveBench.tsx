import React from 'react';
import type { ScienceManipulativeProps } from './science-types';

const PITCH_CYCLES: Readonly<Record<'low' | 'medium' | 'high', number>> = {
  low: 2,
  medium: 4,
  high: 8,
};

const VOLUME_AMPLITUDE: Readonly<Record<'quiet' | 'medium' | 'loud', number>> =
  {
    quiet: 24,
    medium: 65,
    loud: 115,
  };

export function computeWaveformPath(
  pitch: 'low' | 'medium' | 'high',
  volume: 'quiet' | 'medium' | 'loud',
  width: number,
  centerY: number,
  startX = 0,
): string {
  const cycles = PITCH_CYCLES[pitch];
  const amp = VOLUME_AMPLITUDE[volume];
  const points: string[] = [];
  const steps = 80;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Number((startX + t * width).toFixed(1));
    const y = Number(
      (centerY - Math.sin(t * cycles * Math.PI * 2) * amp).toFixed(1),
    );
    points.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
  }
  return points.join(' ');
}

export function SoundWaveBench({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'sound-wave-bench'>) {
  const pitch =
    (response?.pitch as 'low' | 'medium' | 'high' | undefined) ?? spec.pitch;
  const volume =
    (response?.volume as 'quiet' | 'medium' | 'loud' | undefined) ??
    spec.volume;
  const startX = viewport.x + 120;
  const width = viewport.width - 240;
  const centerY = viewport.y + viewport.height / 2 + 10;
  const path = computeWaveformPath(pitch, volume, width, centerY, startX);

  const hzLabel =
    pitch === 'low' ? '220 Hz' : pitch === 'medium' ? '440 Hz' : '880 Hz';

  return (
    <g id={`${idPrefix}-sound-wave`}>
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
        x={viewport.x + 40}
        y={viewport.y + 44}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        Sound Wave Bench ({spec.instrument}): Pitch = {pitch} ({hzLabel}) ·
        Volume = {volume}
      </text>
      <line
        x1={startX}
        y1={centerY}
        x2={startX + width}
        y2={centerY}
        stroke="#94a3b8"
        strokeDasharray="6 6"
        strokeWidth="2"
      />
      <path
        d={path}
        fill="none"
        stroke="#0284c7"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <text
        x={viewport.x + 40}
        y={viewport.y + viewport.height - 36}
        fontSize="15"
        fontWeight="600"
        fill="#334155"
        fontFamily="system-ui, sans-serif"
      >
        Faster vibrations = higher pitch · Larger vibrations = louder volume
      </text>
    </g>
  );
}
