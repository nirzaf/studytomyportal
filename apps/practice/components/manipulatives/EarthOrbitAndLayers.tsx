import React from 'react';
import type { ScienceManipulativeProps } from './science-types';

export function describeEarthSpaceState(input: {
  readonly viewMode: 'layers' | 'orbit';
  readonly selectedLayer: 'crust' | 'mantle' | 'outer-core' | 'inner-core';
  readonly rotationHour: number;
  readonly orbitMonth: number;
  readonly moonDay: number;
}) {
  const hour = ((Math.round(input.rotationHour) % 24) + 24) % 24;
  const isDaylight = hour >= 6 && hour < 18;
  const month = Math.max(1, Math.min(12, Math.round(input.orbitMonth)));
  const northernSeason =
    month >= 6 && month <= 8
      ? 'Summer'
      : month >= 9 && month <= 11
        ? 'Autumn'
        : month >= 3 && month <= 5
          ? 'Spring'
          : 'Winter';
  const moonDay = ((Math.round(input.moonDay) % 28) + 28) % 28;
  const moonPhase =
    moonDay === 0
      ? 'New Moon'
      : moonDay < 7
        ? 'Waxing Crescent'
        : moonDay === 7
          ? 'First Quarter'
          : moonDay < 14
            ? 'Waxing Gibbous'
            : moonDay === 14
              ? 'Full Moon'
              : moonDay < 21
                ? 'Waning Gibbous'
                : moonDay === 21
                  ? 'Last Quarter'
                  : 'Waning Crescent';
  return {
    hour,
    isDaylight,
    northernSeason,
    moonDay,
    moonPhase,
  };
}

const LAYER_INFO = {
  crust: {
    label: 'Crust',
    detail:
      'Thin rocky outer shell (plate breaks form volcanoes & earthquakes)',
    fill: '#854d0e',
  },
  mantle: {
    label: 'Mantle',
    detail: 'Thick hot semi-solid rock layer below the crust',
    fill: '#ea580c',
  },
  'outer-core': {
    label: 'Outer Core',
    detail: 'Liquid iron and nickel surrounding the inner core',
    fill: '#f59e0b',
  },
  'inner-core': {
    label: 'Inner Core',
    detail: 'Solid hot iron and nickel ball at Earth’s centre',
    fill: '#fef08a',
  },
} as const;

export function EarthOrbitAndLayers({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'earth-orbit-and-layers'>) {
  const viewMode =
    response?.viewMode === 'layers' || response?.viewMode === 'orbit'
      ? response.viewMode
      : spec.viewMode;
  const selectedLayer =
    (response?.selectedLayer as typeof spec.selectedLayer | undefined) ??
    spec.selectedLayer;
  const rotationHour = response?.rotationHour
    ? Number(response.rotationHour)
    : spec.rotationHour;
  const orbitMonth = response?.orbitMonth
    ? Number(response.orbitMonth)
    : spec.orbitMonth;
  const moonDay = response?.moonDay ? Number(response.moonDay) : spec.moonDay;

  const info = describeEarthSpaceState({
    viewMode,
    selectedLayer,
    rotationHour,
    orbitMonth,
    moonDay,
  });

  const cx = viewport.x + viewport.width / 2;
  const cy = viewport.y + viewport.height / 2 + 10;

  if (viewMode === 'layers') {
    const activeInfo = LAYER_INFO[selectedLayer];
    return (
      <g id={`${idPrefix}-earth-layers`}>
        <rect
          x={viewport.x}
          y={viewport.y}
          width={viewport.width}
          height={viewport.height}
          rx="16"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="2"
        />
        <text
          x={viewport.x + 40}
          y={viewport.y + 42}
          fontSize="20"
          fontWeight="700"
          fill="#f8fafc"
          fontFamily="system-ui, sans-serif"
        >
          Earth Structure: {activeInfo.label} — {activeInfo.detail}
        </text>
        <circle
          cx={cx}
          cy={cy}
          r="190"
          fill={LAYER_INFO.crust.fill}
          stroke={selectedLayer === 'crust' ? '#38bdf8' : '#0f172a'}
          strokeWidth={selectedLayer === 'crust' ? 6 : 2}
        />
        <circle
          cx={cx}
          cy={cy}
          r="165"
          fill={LAYER_INFO.mantle.fill}
          stroke={selectedLayer === 'mantle' ? '#38bdf8' : '#0f172a'}
          strokeWidth={selectedLayer === 'mantle' ? 6 : 2}
        />
        <circle
          cx={cx}
          cy={cy}
          r="95"
          fill={LAYER_INFO['outer-core'].fill}
          stroke={selectedLayer === 'outer-core' ? '#38bdf8' : '#0f172a'}
          strokeWidth={selectedLayer === 'outer-core' ? 6 : 2}
        />
        <circle
          cx={cx}
          cy={cy}
          r="46"
          fill={LAYER_INFO['inner-core'].fill}
          stroke={selectedLayer === 'inner-core' ? '#38bdf8' : '#0f172a'}
          strokeWidth={selectedLayer === 'inner-core' ? 6 : 2}
        />
        <text
          x={cx + 220}
          y={cy - 120}
          fontSize="14"
          fontWeight="700"
          fill="#e2e8f0"
          fontFamily="system-ui, sans-serif"
        >
          Crust (outer layer)
        </text>
        <text
          x={cx + 220}
          y={cy - 50}
          fontSize="14"
          fontWeight="700"
          fill="#fdba74"
          fontFamily="system-ui, sans-serif"
        >
          Mantle
        </text>
        <text
          x={cx + 220}
          y={cy + 20}
          fontSize="14"
          fontWeight="700"
          fill="#fcd34d"
          fontFamily="system-ui, sans-serif"
        >
          Outer Core (liquid)
        </text>
        <text
          x={cx + 220}
          y={cy + 90}
          fontSize="14"
          fontWeight="700"
          fill="#fef08a"
          fontFamily="system-ui, sans-serif"
        >
          Inner Core (solid)
        </text>
      </g>
    );
  }

  const orbitAngle = ((orbitMonth - 1) / 12) * Math.PI * 2;
  const earthX = cx + Math.cos(orbitAngle) * 260;
  const earthY = cy - Math.sin(orbitAngle) * 145;
  // Seen from above the North Pole, new Moon points towards the Sun.
  // The reference direction changes as Earth travels around the Sun.
  const towardsSun = Math.atan2(cy - earthY, cx - earthX);
  const moonAngle = towardsSun - (info.moonDay / 28) * Math.PI * 2;
  const moonX = earthX + Math.cos(moonAngle) * 58;
  const moonY = earthY + Math.sin(moonAngle) * 58;
  const townAngle = towardsSun - ((info.hour - 12) * Math.PI) / 12;
  const degrees = 180 / Math.PI;

  return (
    <g id={`${idPrefix}-earth-orbit`}>
      <rect
        x={viewport.x}
        y={viewport.y}
        width={viewport.width}
        height={viewport.height}
        rx="16"
        fill="#0f172a"
        stroke="#334155"
        strokeWidth="2"
      />
      <text
        x={viewport.x + 40}
        y={viewport.y + 42}
        fontSize="18"
        fontWeight="700"
        fill="#f8fafc"
        fontFamily="system-ui, sans-serif"
      >
        Hour {info.hour}:00 ({info.isDaylight ? 'Day' : 'Night'}) · Month{' '}
        {orbitMonth} (N. Hemisphere: {info.northernSeason}) · {info.moonPhase}
      </text>
      <ellipse
        cx={cx}
        cy={cy}
        rx="260"
        ry="145"
        fill="none"
        stroke="#64748b"
        strokeDasharray="8 6"
        strokeWidth="2"
      />
      <circle
        cx={cx}
        cy={cy}
        r="54"
        fill="#fbbf24"
        stroke="#f59e0b"
        strokeWidth="4"
      />
      <text
        x={cx}
        y={cy + 6}
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill="#78350f"
        fontFamily="system-ui, sans-serif"
      >
        Sun
      </text>
      <circle
        cx={earthX}
        cy={earthY}
        r="26"
        fill="#1e3a8a"
        stroke="#e0f2fe"
        strokeWidth="2"
      />
      <path
        d="M0 -26A26 26 0 0 1 0 26Z"
        fill="#38bdf8"
        transform={`translate(${earthX} ${earthY}) rotate(${towardsSun * degrees})`}
      />
      <circle
        cx={earthX + Math.cos(townAngle) * 24}
        cy={earthY + Math.sin(townAngle) * 24}
        r="4.5"
        fill="#ef4444"
        stroke="#fff"
        strokeWidth="1.5"
      />
      <text
        x={earthX}
        y={earthY + 5}
        textAnchor="middle"
        fontSize="13"
        stroke="#172554"
        strokeWidth="2.5"
        paintOrder="stroke"
        fontWeight="700"
        fill="#f8fafc"
        fontFamily="system-ui, sans-serif"
      >
        Earth
      </text>
      <circle
        cx={moonX}
        cy={moonY}
        r="10"
        fill="#334155"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />
      <path
        d="M0 -10A10 10 0 0 1 0 10Z"
        fill="#f1f5f9"
        transform={`translate(${moonX} ${moonY}) rotate(${Math.atan2(cy - moonY, cx - moonX) * degrees})`}
      />
      <text
        x={cx}
        y={viewport.y + viewport.height - 16}
        textAnchor="middle"
        fontSize="17"
        fill="#cbd5e1"
      >
        Red dot marks the town · 28-day phase model · Sizes and distances are
        not to scale
      </text>
    </g>
  );
}
