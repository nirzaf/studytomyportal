import type { ComponentType } from 'react';
import type { ManipulativeViewport } from './types';

export const SCIENCE_MANIPULATIVE_KINDS = [
  'particle-model-lab',
  'circuit-builder',
  'force-arrow-canvas',
  'dichotomous-key-explorer',
  'ray-and-shadow-lab',
  'earth-orbit-and-layers',
  'mixture-separator-lab',
  'food-web-builder',
  'sound-wave-bench',
  'anatomy-diagram-labeler',
] as const;

export type ScienceManipulativeKind =
  (typeof SCIENCE_MANIPULATIVE_KINDS)[number];

export type ScienceManipulativeResponse = Readonly<Record<string, string>>;

export interface ScienceManipulativeBase {
  readonly id: string;
  readonly label: string;
  readonly instructions: string;
  readonly mode: 'explore' | 'guided' | 'assess';
}

export type ParticleState = 'solid' | 'liquid' | 'gas';
export type CircuitMaterial =
  'copper' | 'steel' | 'plastic' | 'wood' | 'rubber' | 'glass';
export type CircuitLoad = 'lamp' | 'buzzer';
export type ForceScenario =
  'falling-parachute' | 'floating-boat' | 'resting-book' | 'sliding-block';
export type ForceKind =
  | 'gravity'
  | 'normal'
  | 'applied'
  | 'friction'
  | 'air-resistance'
  | 'water-resistance'
  | 'upthrust';
export type ForceDirection = 'up' | 'down' | 'left' | 'right';
export type AnatomyPresetKind =
  'skeleton' | 'flower' | 'plant-water' | 'digestive' | 'water-cycle';

export type ScienceManipulativeSpec = ScienceManipulativeBase &
  (
    | {
        readonly kind: 'particle-model-lab';
        readonly state: ParticleState;
        readonly tempC: number;
        readonly dissolved: boolean;
      }
    | {
        readonly kind: 'circuit-builder';
        readonly cells: 1 | 2;
        readonly switchClosed: boolean;
        readonly load: CircuitLoad;
        readonly testMaterial: CircuitMaterial;
      }
    | {
        readonly kind: 'force-arrow-canvas';
        readonly scenario: ForceScenario;
        readonly forces: readonly {
          readonly id: string;
          readonly force: ForceKind;
          readonly direction: ForceDirection;
          readonly magnitudeN: number;
        }[];
      }
    | {
        readonly kind: 'dichotomous-key-explorer';
        readonly domain: 'animals' | 'plants';
        readonly answers: Readonly<Record<string, 'yes' | 'no'>>;
      }
    | {
        readonly kind: 'ray-and-shadow-lab';
        readonly labMode: 'reflection' | 'shadow';
        readonly incidentAngleDeg: number;
        readonly sunAngleDeg: number;
        readonly objectHeightCm: number;
      }
    | {
        readonly kind: 'earth-orbit-and-layers';
        readonly viewMode: 'layers' | 'orbit';
        readonly selectedLayer:
          'crust' | 'mantle' | 'outer-core' | 'inner-core';
        readonly rotationHour: number;
        readonly orbitMonth: number;
        readonly moonDay: number;
      }
    | {
        readonly kind: 'mixture-separator-lab';
        readonly mixture:
          'iron-sand-salt' | 'sand-water' | 'salt-water' | 'pebbles-sand';
        readonly steps: readonly (
          | 'magnet'
          | 'sieve'
          | 'add-water'
          | 'filter-funnel'
          | 'evaporating-dish'
        )[];
      }
    | {
        readonly kind: 'food-web-builder';
        readonly links: readonly {
          readonly fromId: string;
          readonly toId: string;
        }[];
        readonly removedId: string | null;
      }
    | {
        readonly kind: 'sound-wave-bench';
        readonly pitch: 'low' | 'medium' | 'high';
        readonly volume: 'quiet' | 'medium' | 'loud';
        readonly instrument: 'string' | 'drum' | 'bottle';
      }
    | {
        readonly kind: 'anatomy-diagram-labeler';
        readonly preset: AnatomyPresetKind;
        readonly labels: Readonly<Record<string, string>>;
      }
  );

export type ScienceSpecFor<K extends ScienceManipulativeKind> = Extract<
  ScienceManipulativeSpec,
  { kind: K }
>;

export interface ScienceManipulativeProps<K extends ScienceManipulativeKind> {
  spec: ScienceSpecFor<K>;
  response: ScienceManipulativeResponse | null;
  onChange: (response: ScienceManipulativeResponse) => void;
  onSpecChange: (spec: ScienceSpecFor<K>) => void;
  disabled: boolean;
  idPrefix: string;
  viewport: ManipulativeViewport;
  reducedMotion: boolean;
  renderMode: 'live' | 'export';
}

export type ScienceManipulativeRegistry = {
  [K in ScienceManipulativeKind]: ComponentType<ScienceManipulativeProps<K>>;
};
