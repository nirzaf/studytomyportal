import React, { useState } from 'react';
import {
  ANATOMY_PRESETS,
  AnatomyDiagramLabeler,
} from './AnatomyDiagramLabeler';
import { CircuitBuilder } from './CircuitBuilder';
import {
  DICHOTOMOUS_TREES,
  DichotomousKeyExplorer,
  stepDichotomousKey,
} from './DichotomousKeyExplorer';
import { EarthOrbitAndLayers } from './EarthOrbitAndLayers';
import { FOOD_WEB_NODES, FoodWebBuilder } from './FoodWebBuilder';
import { ForceArrowCanvas } from './ForceArrowCanvas';
import {
  MixtureSeparatorLab,
  type SeparationStep,
} from './MixtureSeparatorLab';
import { ParticleModelLab } from './ParticleModelLab';
import { RayAndShadowLab } from './RayAndShadowLab';
import { SoundWaveBench } from './SoundWaveBench';
import { assertValidViewport, DEFAULT_MANIPULATIVE_VIEWPORT } from './registry';
import type {
  CircuitMaterial,
  ForceDirection,
  ParticleState,
  ScienceManipulativeKind,
  ScienceManipulativeProps,
  ScienceManipulativeRegistry,
  ScienceManipulativeResponse,
  ScienceManipulativeSpec,
} from './science-types';
import type { ManipulativeViewport } from './types';

export const scienceManipulativeRegistry: ScienceManipulativeRegistry = {
  'particle-model-lab': ParticleModelLab,
  'circuit-builder': CircuitBuilder,
  'force-arrow-canvas': ForceArrowCanvas,
  'dichotomous-key-explorer': DichotomousKeyExplorer,
  'ray-and-shadow-lab': RayAndShadowLab,
  'earth-orbit-and-layers': EarthOrbitAndLayers,
  'mixture-separator-lab': MixtureSeparatorLab,
  'food-web-builder': FoodWebBuilder,
  'sound-wave-bench': SoundWaveBench,
  'anatomy-diagram-labeler': AnatomyDiagramLabeler,
};

export function createDefaultScienceSpec(
  kind: ScienceManipulativeKind,
  scenario?: string,
): ScienceManipulativeSpec {
  switch (kind) {
    case 'particle-model-lab':
      return {
        id: 'sci-particle',
        kind,
        label: 'Particle Model Lab',
        instructions: 'Adjust temperature (°C) and state to observe particles.',
        mode: 'explore',
        state: 'liquid',
        tempC: 20,
        dissolved: false,
      };
    case 'circuit-builder':
      return {
        id: 'sci-circuit',
        kind,
        label: 'Circuit Builder',
        instructions:
          'Test switches, cells, and materials in a series circuit.',
        mode: 'explore',
        cells: 1,
        switchClosed: true,
        load: 'lamp',
        testMaterial: 'copper',
      };
    case 'force-arrow-canvas':
      return {
        id: 'sci-forces',
        kind,
        label: 'Force Arrow Canvas',
        instructions: 'Adjust force directions and sizes (in N).',
        mode: 'explore',
        scenario:
          scenario === 'floating-boat' ||
          scenario === 'resting-book' ||
          scenario === 'sliding-block'
            ? scenario
            : 'falling-parachute',
        forces: [
          { id: 'down', force: 'gravity', direction: 'down', magnitudeN: 10 },
          {
            id: 'up',
            force:
              scenario === 'floating-boat'
                ? 'upthrust'
                : scenario === 'resting-book'
                  ? 'normal'
                  : 'air-resistance',
            direction: 'up',
            magnitudeN: scenario === 'falling-parachute' ? 6 : 10,
          },
        ],
      };
    case 'dichotomous-key-explorer':
      return {
        id: 'sci-key',
        kind,
        label: 'Dichotomous Key Explorer',
        instructions: 'Answer yes/no questions to classify the organism.',
        mode: 'explore',
        domain: scenario === 'plants' ? 'plants' : 'animals',
        answers: {},
      };
    case 'ray-and-shadow-lab':
      return {
        id: 'sci-ray',
        kind,
        label: 'Ray and Shadow Lab',
        instructions: 'Adjust mirror or Sun angle to observe rays and shadows.',
        mode: 'explore',
        labMode: scenario === 'shadow' ? 'shadow' : 'reflection',
        incidentAngleDeg: 40,
        sunAngleDeg: 45,
        objectHeightCm: 20,
      };
    case 'earth-orbit-and-layers':
      return {
        id: 'sci-earth',
        kind,
        label: 'Earth Orbit & Layers',
        instructions: 'Explore Earth layers or Sun–Earth–Moon motion.',
        mode: 'explore',
        viewMode: scenario === 'layers' ? 'layers' : 'orbit',
        selectedLayer: 'crust',
        rotationHour: 12,
        orbitMonth: 6,
        moonDay: 14,
      };
    case 'mixture-separator-lab':
      return {
        id: 'sci-mixture',
        kind,
        label: 'Mixture Separator Lab',
        instructions: 'Select separation apparatus steps in the right order.',
        mode: 'explore',
        mixture:
          scenario === 'sand-water' ||
          scenario === 'salt-water' ||
          scenario === 'pebbles-sand'
            ? scenario
            : 'iron-sand-salt',
        steps: [],
      };
    case 'food-web-builder':
      return {
        id: 'sci-food-web',
        kind,
        label: 'Food Web Builder',
        instructions:
          'Simulate removing a species to observe population ripple.',
        mode: 'explore',
        links: [
          { fromId: 'sun', toId: 'grass' },
          { fromId: 'sun', toId: 'clover' },
          { fromId: 'grass', toId: 'rabbit' },
          { fromId: 'clover', toId: 'snail' },
          { fromId: 'rabbit', toId: 'fox' },
          { fromId: 'snail', toId: 'fox' },
        ],
        removedId: null,
      };
    case 'sound-wave-bench':
      return {
        id: 'sci-sound',
        kind,
        label: 'Sound Wave Bench',
        instructions:
          'Change pitch and volume to see how the sound wave changes.',
        mode: 'explore',
        pitch: 'medium',
        volume: 'medium',
        instrument: 'string',
      };
    case 'anatomy-diagram-labeler':
      return {
        id: 'sci-anatomy',
        kind,
        label: 'Anatomy Diagram Labeler',
        instructions: 'Inspect and label parts of the scientific diagram.',
        mode: 'explore',
        preset:
          scenario === 'flower' ||
          scenario === 'plant-water' ||
          scenario === 'digestive' ||
          scenario === 'water-cycle'
            ? scenario
            : 'skeleton',
        labels: {},
      };
  }
}

export function ScienceManipulativeSvg(props: {
  spec: ScienceManipulativeSpec;
  response: ScienceManipulativeResponse | null;
  onChange: (response: ScienceManipulativeResponse) => void;
  onSpecChange: (spec: ScienceManipulativeSpec) => void;
  disabled: boolean;
  idPrefix: string;
  viewport?: ManipulativeViewport;
  reducedMotion: boolean;
  renderMode: 'live' | 'export';
  registry?: ScienceManipulativeRegistry;
}): React.ReactElement {
  const viewport = props.viewport ?? DEFAULT_MANIPULATIVE_VIEWPORT;
  assertValidViewport(viewport);
  const registry = props.registry ?? scienceManipulativeRegistry;
  const { spec } = props;

  switch (spec.kind) {
    case 'particle-model-lab': {
      const C = registry['particle-model-lab'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'particle-model-lab'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'circuit-builder': {
      const C = registry['circuit-builder'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'circuit-builder'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'force-arrow-canvas': {
      const C = registry['force-arrow-canvas'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'force-arrow-canvas'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'dichotomous-key-explorer': {
      const C = registry['dichotomous-key-explorer'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'dichotomous-key-explorer'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'ray-and-shadow-lab': {
      const C = registry['ray-and-shadow-lab'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'ray-and-shadow-lab'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'earth-orbit-and-layers': {
      const C = registry['earth-orbit-and-layers'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'earth-orbit-and-layers'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'mixture-separator-lab': {
      const C = registry['mixture-separator-lab'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'mixture-separator-lab'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'food-web-builder': {
      const C = registry['food-web-builder'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'food-web-builder'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'sound-wave-bench': {
      const C = registry['sound-wave-bench'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'sound-wave-bench'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
    case 'anatomy-diagram-labeler': {
      const C = registry['anatomy-diagram-labeler'];
      return (
        <C
          {...(props as ScienceManipulativeProps<'anatomy-diagram-labeler'>)}
          spec={spec}
          viewport={viewport}
        />
      );
    }
  }
}

export function ScienceManipulativeControls({
  spec,
  response,
  onChange,
  disabled,
}: {
  spec: ScienceManipulativeSpec;
  response: ScienceManipulativeResponse | null;
  onChange: (response: ScienceManipulativeResponse) => void;
  disabled?: boolean;
}) {
  const [toneEnabled, setToneEnabled] = useState(false);
  const current = response ?? {};
  const setField = (patch: Record<string, string>) => {
    if (disabled) return;
    onChange({ ...current, ...patch });
  };

  switch (spec.kind) {
    case 'particle-model-lab': {
      const tempC = current.tempC ? Number(current.tempC) : spec.tempC;
      const state = (current.state as ParticleState | undefined) ?? spec.state;
      const dissolved =
        current.dissolved !== undefined
          ? current.dissolved === 'true'
          : spec.dissolved;
      return (
        <div className="ls-science-controls">
          <div className="ls-viewer-controls">
            {(['solid', 'liquid', 'gas'] as const).map((s) => (
              <button
                key={s}
                type="button"
                className="ls-filter-pill"
                aria-pressed={state === s}
                disabled={disabled}
                onClick={() => setField({ state: s })}
              >
                {s[0].toUpperCase() + s.slice(1)}
              </button>
            ))}
            <button
              type="button"
              className="ls-filter-pill"
              aria-pressed={dissolved}
              disabled={disabled}
              onClick={() => setField({ dissolved: String(!dissolved) })}
            >
              {dissolved ? 'Solute dissolved' : 'Dissolve solute'}
            </button>
          </div>
          <label className="ls-match-field">
            <span>Temperature: {tempC} °C</span>
            <input
              type="range"
              min={-20}
              max={120}
              step={5}
              value={tempC}
              disabled={disabled}
              onChange={(e) => setField({ tempC: e.currentTarget.value })}
            />
          </label>
        </div>
      );
    }

    case 'circuit-builder': {
      const cells = current.cells ?? String(spec.cells);
      const switchClosed = current.switchClosed ?? String(spec.switchClosed);
      const testMaterial =
        (current.testMaterial as CircuitMaterial | undefined) ??
        spec.testMaterial;
      return (
        <div className="ls-science-controls">
          <div className="ls-viewer-controls">
            <button
              type="button"
              className="ls-filter-pill"
              aria-pressed={switchClosed === 'true'}
              disabled={disabled}
              onClick={() =>
                setField({
                  switchClosed: switchClosed === 'true' ? 'false' : 'true',
                })
              }
            >
              Switch: {switchClosed === 'true' ? 'Closed' : 'Open'}
            </button>
            <button
              type="button"
              className="ls-filter-pill"
              aria-pressed={cells === '2'}
              disabled={disabled}
              onClick={() => setField({ cells: cells === '2' ? '1' : '2' })}
            >
              Cells: {cells}
            </button>
          </div>
          <label className="ls-match-field">
            <span>Test material</span>
            <select
              value={testMaterial}
              disabled={disabled}
              onChange={(e) =>
                setField({ testMaterial: e.currentTarget.value })
              }
            >
              {(
                [
                  'copper',
                  'steel',
                  'plastic',
                  'wood',
                  'rubber',
                  'glass',
                ] as const
              ).map((mat) => (
                <option key={mat} value={mat}>
                  {mat[0].toUpperCase() + mat.slice(1)}
                </option>
              ))}
            </select>
          </label>
        </div>
      );
    }

    case 'force-arrow-canvas': {
      return (
        <div className="ls-science-controls">
          {spec.forces.map((item) => {
            const dir =
              (current[`${item.id}:dir`] as ForceDirection | undefined) ??
              item.direction;
            const mag = current[`${item.id}:mag`] ?? String(item.magnitudeN);
            return (
              <div key={item.id} className="ls-viewer-controls">
                <span>
                  <strong>{item.force}</strong>
                </span>
                <select
                  aria-label={`${item.force} direction`}
                  value={dir}
                  disabled={disabled}
                  onChange={(e) =>
                    setField({ [`${item.id}:dir`]: e.currentTarget.value })
                  }
                >
                  {(['up', 'down', 'left', 'right'] as const).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  aria-label={`${item.force} force (N)`}
                  min={0}
                  max={50}
                  value={mag}
                  disabled={disabled}
                  onChange={(e) =>
                    setField({ [`${item.id}:mag`]: e.currentTarget.value })
                  }
                />
                <span>N</span>
              </div>
            );
          })}
        </div>
      );
    }

    case 'dichotomous-key-explorer': {
      const tree = DICHOTOMOUS_TREES[spec.domain];
      const answers: Record<string, 'yes' | 'no'> = {};
      for (const [k, v] of Object.entries(current)) {
        if (v === 'yes' || v === 'no') answers[k] = v;
      }
      const state = stepDichotomousKey(tree, answers);
      return (
        <div className="ls-science-controls">
          {state.currentNode ? (
            <div className="ls-viewer-controls">
              <span>{state.currentNode.question}</span>
              <button
                type="button"
                className="ls-filter-pill"
                disabled={disabled}
                onClick={() => setField({ [state.currentNode!.id]: 'yes' })}
              >
                Yes
              </button>
              <button
                type="button"
                className="ls-filter-pill"
                disabled={disabled}
                onClick={() => setField({ [state.currentNode!.id]: 'no' })}
              >
                No
              </button>
            </div>
          ) : (
            <div className="ls-viewer-controls">
              <span>Classification complete: {state.outcome}</span>
              <button
                type="button"
                className="ls-filter-pill"
                disabled={disabled}
                onClick={() => onChange({})}
              >
                Reset key
              </button>
            </div>
          )}
        </div>
      );
    }

    case 'ray-and-shadow-lab': {
      const labMode = current.labMode ?? spec.labMode;
      const incident = Number(
        current.incidentAngleDeg ?? spec.incidentAngleDeg,
      );
      const sunAngle = Number(current.sunAngleDeg ?? spec.sunAngleDeg);
      return (
        <div className="ls-science-controls">
          <div className="ls-viewer-controls">
            <button
              type="button"
              className="ls-filter-pill"
              aria-pressed={labMode === 'reflection'}
              disabled={disabled}
              onClick={() => setField({ labMode: 'reflection' })}
            >
              Reflection
            </button>
            <button
              type="button"
              className="ls-filter-pill"
              aria-pressed={labMode === 'shadow'}
              disabled={disabled}
              onClick={() => setField({ labMode: 'shadow' })}
            >
              Shadows
            </button>
          </div>
          {labMode === 'reflection' ? (
            <label className="ls-match-field">
              <span>Incident ray angle: {incident}°</span>
              <input
                type="range"
                min={15}
                max={75}
                step={5}
                value={incident}
                disabled={disabled}
                onChange={(e) =>
                  setField({ incidentAngleDeg: e.currentTarget.value })
                }
              />
            </label>
          ) : (
            <label className="ls-match-field">
              <span>Sun elevation angle: {sunAngle}°</span>
              <input
                type="range"
                min={15}
                max={90}
                step={5}
                value={sunAngle}
                disabled={disabled}
                onChange={(e) =>
                  setField({ sunAngleDeg: e.currentTarget.value })
                }
              />
            </label>
          )}
        </div>
      );
    }

    case 'earth-orbit-and-layers': {
      const viewMode = current.viewMode ?? spec.viewMode;
      const selectedLayer = current.selectedLayer ?? spec.selectedLayer;
      const rotationHour = Number(current.rotationHour ?? spec.rotationHour);
      const orbitMonth = Number(current.orbitMonth ?? spec.orbitMonth);
      const moonDay = Number(current.moonDay ?? spec.moonDay);
      return (
        <div className="ls-science-controls">
          <div className="ls-viewer-controls">
            <button
              type="button"
              className="ls-filter-pill"
              aria-pressed={viewMode === 'layers'}
              disabled={disabled}
              onClick={() => setField({ viewMode: 'layers' })}
            >
              Earth Layers
            </button>
            <button
              type="button"
              className="ls-filter-pill"
              aria-pressed={viewMode === 'orbit'}
              disabled={disabled}
              onClick={() => setField({ viewMode: 'orbit' })}
            >
              Orbit & Seasons
            </button>
          </div>
          {viewMode === 'layers' ? (
            <div className="ls-viewer-controls">
              {(['crust', 'mantle', 'outer-core', 'inner-core'] as const).map(
                (layer) => (
                  <button
                    key={layer}
                    type="button"
                    className="ls-filter-pill"
                    aria-pressed={selectedLayer === layer}
                    disabled={disabled}
                    onClick={() => setField({ selectedLayer: layer })}
                  >
                    {layer}
                  </button>
                ),
              )}
            </div>
          ) : (
            <>
              <label className="ls-match-field">
                <span>Earth rotation hour: {rotationHour}:00</span>
                <input
                  type="range"
                  min={0}
                  max={23}
                  value={rotationHour}
                  disabled={disabled}
                  onChange={(e) =>
                    setField({ rotationHour: e.currentTarget.value })
                  }
                />
              </label>
              <label className="ls-match-field">
                <span>Orbit month: {orbitMonth}</span>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={orbitMonth}
                  disabled={disabled}
                  onChange={(e) =>
                    setField({ orbitMonth: e.currentTarget.value })
                  }
                />
              </label>
              <label className="ls-match-field">
                <span>Moon cycle day: {moonDay} / 28</span>
                <input
                  type="range"
                  min={0}
                  max={28}
                  value={moonDay}
                  disabled={disabled}
                  onChange={(e) => setField({ moonDay: e.currentTarget.value })}
                />
              </label>
            </>
          )}
        </div>
      );
    }

    case 'mixture-separator-lab': {
      const steps = current.steps
        ? (current.steps.split(',').filter(Boolean) as SeparationStep[])
        : [...spec.steps];
      const allSteps: SeparationStep[] = [
        'magnet',
        'sieve',
        'add-water',
        'filter-funnel',
        'evaporating-dish',
      ];
      return (
        <div className="ls-science-controls">
          <div className="ls-viewer-controls">
            {allSteps.map((step) => (
              <button
                key={step}
                type="button"
                className="ls-filter-pill"
                disabled={disabled}
                onClick={() => setField({ steps: [...steps, step].join(',') })}
              >
                + {step}
              </button>
            ))}
            <button
              type="button"
              className="ls-filter-pill"
              disabled={disabled || steps.length === 0}
              onClick={() => setField({ steps: '' })}
            >
              Clear steps
            </button>
          </div>
        </div>
      );
    }

    case 'food-web-builder': {
      const removedId = current.removedId ?? spec.removedId ?? '';
      return (
        <div className="ls-science-controls">
          <label className="ls-match-field">
            <span>Simulate species decline</span>
            <select
              value={removedId}
              disabled={disabled}
              onChange={(e) => setField({ removedId: e.currentTarget.value })}
            >
              <option value="">None (stable ecosystem)</option>
              {FOOD_WEB_NODES.filter((n) => n.id !== 'sun').map((node) => (
                <option key={node.id} value={node.id}>
                  Remove {node.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      );
    }

    case 'sound-wave-bench': {
      const pitch = current.pitch ?? spec.pitch;
      const volume = current.volume ?? spec.volume;
      return (
        <div className="ls-science-controls">
          <div className="ls-viewer-controls">
            <span>Pitch:</span>
            {(['low', 'medium', 'high'] as const).map((p) => (
              <button
                key={p}
                type="button"
                className="ls-filter-pill"
                aria-pressed={pitch === p}
                disabled={disabled}
                onClick={() => setField({ pitch: p })}
              >
                {p}
              </button>
            ))}
            <span>Volume:</span>
            {(['quiet', 'medium', 'loud'] as const).map((v) => (
              <button
                key={v}
                type="button"
                className="ls-filter-pill"
                aria-pressed={volume === v}
                disabled={disabled}
                onClick={() => setField({ volume: v })}
              >
                {v}
              </button>
            ))}
            <button
              type="button"
              className="ls-filter-pill"
              aria-pressed={toneEnabled}
              onClick={() => {
                const next = !toneEnabled;
                setToneEnabled(next);
                if (
                  next &&
                  typeof window !== 'undefined' &&
                  'AudioContext' in window
                ) {
                  try {
                    const ctx = new window.AudioContext();
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.frequency.value =
                      pitch === 'low' ? 220 : pitch === 'medium' ? 440 : 880;
                    gain.gain.value =
                      volume === 'quiet'
                        ? 0.04
                        : volume === 'medium'
                          ? 0.12
                          : 0.25;
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.2);
                  } catch {
                    // AudioContext blocked or unavailable
                  }
                }
              }}
            >
              {toneEnabled
                ? 'Tone preview on (200 ms)'
                : 'Tone muted (tap to preview)'}
            </button>
          </div>
        </div>
      );
    }

    case 'anatomy-diagram-labeler': {
      const preset = ANATOMY_PRESETS[spec.preset];
      return (
        <div className="ls-science-controls">
          {preset.hotspots.map((spot) => (
            <label key={spot.id} className="ls-match-field">
              <span>{spot.id}</span>
              <input
                type="text"
                value={current[spot.id] ?? ''}
                disabled={disabled}
                placeholder={spot.label}
                onChange={(e) => setField({ [spot.id]: e.currentTarget.value })}
              />
            </label>
          ))}
        </div>
      );
    }
  }
}
