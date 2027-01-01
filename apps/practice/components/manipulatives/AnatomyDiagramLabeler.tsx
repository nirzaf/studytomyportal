import React from 'react';
import type {
  AnatomyPresetKind,
  ScienceManipulativeProps,
} from './science-types';

export interface AnatomyHotspot {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

export const ANATOMY_PRESETS: Readonly<
  Record<
    AnatomyPresetKind,
    { readonly title: string; readonly hotspots: readonly AnatomyHotspot[] }
  >
> = {
  skeleton: {
    title: 'Human Skeleton & Muscles',
    hotspots: [
      { id: 'skull', label: 'Skull (protects brain)', x: 560, y: 120 },
      {
        id: 'rib-cage',
        label: 'Rib cage (protects heart & lungs)',
        x: 560,
        y: 220,
      },
      { id: 'spine', label: 'Spine (backbone support)', x: 560, y: 310 },
      { id: 'biceps', label: 'Biceps & Triceps (muscle pair)', x: 340, y: 240 },
    ],
  },
  flower: {
    title: 'Parts of a Flowering Plant',
    hotspots: [
      { id: 'petal', label: 'Petal (attracts insects)', x: 340, y: 170 },
      { id: 'anther', label: 'Anther (makes pollen)', x: 430, y: 230 },
      { id: 'stigma', label: 'Stigma (receives pollen)', x: 560, y: 150 },
      { id: 'ovary', label: 'Ovary (contains ovules)', x: 560, y: 320 },
      { id: 'sepal', label: 'Sepal (protects bud)', x: 740, y: 340 },
    ],
  },
  'plant-water': {
    title: 'Plant Organs & Water Transport',
    hotspots: [
      { id: 'roots', label: 'Roots (absorb water & minerals)', x: 560, y: 410 },
      {
        id: 'stem',
        label: 'Stem (supports & transports water)',
        x: 560,
        y: 280,
      },
      { id: 'leaves', label: 'Leaves (make food using light)', x: 380, y: 220 },
      { id: 'flower', label: 'Flower (reproduction)', x: 560, y: 130 },
    ],
  },
  digestive: {
    title: 'Human Digestive System',
    hotspots: [
      { id: 'mouth', label: 'Mouth (chews food)', x: 560, y: 110 },
      { id: 'oesophagus', label: 'Oesophagus (food pipe)', x: 560, y: 185 },
      { id: 'stomach', label: 'Stomach (breaks down food)', x: 610, y: 265 },
      {
        id: 'small-intestine',
        label: 'Small intestine (absorbs nutrients)',
        x: 520,
        y: 340,
      },
      {
        id: 'large-intestine',
        label: 'Large intestine (absorbs water)',
        x: 650,
        y: 390,
      },
    ],
  },
  'water-cycle': {
    title: 'The Water Cycle (Sun-Driven)',
    hotspots: [
      {
        id: 'evaporation',
        label: 'Evaporation (liquid -> vapour)',
        x: 260,
        y: 340,
      },
      {
        id: 'condensation',
        label: 'Condensation (vapour -> cloud droplets)',
        x: 540,
        y: 140,
      },
      {
        id: 'precipitation',
        label: 'Precipitation (rain / snow falls)',
        x: 820,
        y: 240,
      },
      { id: 'collection', label: 'Collection (rivers & sea)', x: 560, y: 420 },
    ],
  },
};

export function AnatomyDiagramLabeler({
  spec,
  response,
  idPrefix,
  viewport,
}: ScienceManipulativeProps<'anatomy-diagram-labeler'>) {
  const preset = ANATOMY_PRESETS[spec.preset];
  const labels = { ...spec.labels, ...(response ?? {}) };

  return (
    <g id={`${idPrefix}-anatomy-labeler`}>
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
        y={viewport.y + 42}
        fontSize="20"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="system-ui, sans-serif"
      >
        {preset.title}
      </text>

      {/* Central schematic frame */}
      <rect
        x={viewport.x + 140}
        y={viewport.y + 72}
        width={viewport.width - 280}
        height={viewport.height - 110}
        rx="18"
        fill="#ffffff"
        stroke="#94a3b8"
        strokeWidth="2"
      />

      {preset.hotspots.map((spot, idx) => {
        const assigned = labels[spot.id];
        const x = viewport.x + spot.x - 80;
        const y = viewport.y + spot.y - 30;
        return (
          <g key={spot.id} transform={`translate(${x}, ${y})`}>
            <circle cx="14" cy="24" r="14" fill="#0284c7" />
            <text
              x="14"
              y="29"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="#ffffff"
              fontFamily="system-ui, sans-serif"
            >
              {idx + 1}
            </text>
            <rect
              x="36"
              y="4"
              width="210"
              height="40"
              rx="8"
              fill={assigned ? '#dcfce7' : '#f1f5f9'}
              stroke={assigned ? '#16a34a' : '#64748b'}
              strokeWidth="2"
            />
            <text
              x="48"
              y="29"
              fontSize="13"
              fontWeight="700"
              fill="#0f172a"
              fontFamily="system-ui, sans-serif"
            >
              {assigned || spot.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
