import assert from 'node:assert/strict';
import { test } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { ANATOMY_PRESETS } from './AnatomyDiagramLabeler';
import { evaluateSeriesCircuit } from './CircuitBuilder';
import {
  DICHOTOMOUS_TREES,
  stepDichotomousKey,
} from './DichotomousKeyExplorer';
import { describeEarthSpaceState } from './EarthOrbitAndLayers';
import { simulateFoodWebRipple } from './FoodWebBuilder';
import { evaluateForceBalance } from './ForceArrowCanvas';
import { evaluateSeparationSequence } from './MixtureSeparatorLab';
import { deriveParticleState } from './ParticleModelLab';
import { computeShadowLengthCm } from './RayAndShadowLab';
import { SoundWaveBench, computeWaveformPath } from './SoundWaveBench';
import { DEFAULT_MANIPULATIVE_VIEWPORT } from './registry';
import {
  createDefaultScienceSpec,
  scienceManipulativeRegistry,
  ScienceManipulativeSvg,
} from './science-registry';
import {
  SCIENCE_MANIPULATIVE_KINDS,
  type ScienceManipulativeSpec,
} from './science-types';

const SCIENCE_FIXTURES: readonly ScienceManipulativeSpec[] =
  SCIENCE_MANIPULATIVE_KINDS.map((kind) => createDefaultScienceSpec(kind));

test('all 10 Science manipulatives render finite portable SVG without export violations', () => {
  assert.equal(Object.keys(scienceManipulativeRegistry).length, 10);

  for (const spec of SCIENCE_FIXTURES) {
    const markupA = renderToStaticMarkup(
      <svg viewBox="0 0 1280 720">
        <ScienceManipulativeSvg
          spec={spec}
          response={null}
          onChange={() => {}}
          onSpecChange={() => {}}
          disabled={true}
          idPrefix="sciA"
          viewport={DEFAULT_MANIPULATIVE_VIEWPORT}
          reducedMotion={true}
          renderMode="export"
        />
      </svg>,
    );
    const markupB = renderToStaticMarkup(
      <svg viewBox="0 0 1280 720">
        <ScienceManipulativeSvg
          spec={spec}
          response={null}
          onChange={() => {}}
          onSpecChange={() => {}}
          disabled={true}
          idPrefix="sciB"
          viewport={DEFAULT_MANIPULATIVE_VIEWPORT}
          reducedMotion={true}
          renderMode="export"
        />
      </svg>,
    );

    assert.ok(!markupA.includes('NaN'), `${spec.kind} contains NaN`);
    assert.ok(!markupA.includes('Infinity'), `${spec.kind} contains Infinity`);
    assert.ok(
      !markupA.includes('<foreignObject'),
      `${spec.kind} uses foreignObject in export`,
    );
    assert.ok(
      !markupA.includes('<canvas'),
      `${spec.kind} uses canvas in export`,
    );
    assert.ok(
      !markupA.includes('var(--'),
      `${spec.kind} uses CSS variables in export`,
    );

    const idsA = [...markupA.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    const idsB = [...markupB.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(idsA).size, idsA.length);
    for (const id of idsA) {
      assert.ok(!idsB.includes(id), `Colliding id ${id} across instances`);
    }
  }
});

test('Science manipulative simulation helpers compute deterministic SI outputs', () => {
  // 1. ParticleModelLab
  assert.equal(deriveParticleState(-10, false).state, 'solid');
  assert.equal(deriveParticleState(25, true).state, 'liquid');
  assert.equal(deriveParticleState(25, true).dissolved, true);
  assert.equal(deriveParticleState(110, false).state, 'gas');

  // 2. CircuitBuilder
  const closedCopper = evaluateSeriesCircuit({
    cells: 2,
    switchClosed: true,
    testMaterial: 'copper',
  });
  assert.equal(closedCopper.lit, true);
  assert.equal(closedCopper.brightness, 'bright');
  const openSwitch = evaluateSeriesCircuit({
    cells: 1,
    switchClosed: false,
    testMaterial: 'copper',
  });
  assert.equal(openSwitch.lit, false);
  const plasticInsulator = evaluateSeriesCircuit({
    cells: 1,
    switchClosed: true,
    testMaterial: 'plastic',
  });
  assert.equal(plasticInsulator.conducts, false);
  assert.equal(plasticInsulator.lit, false);

  // 3. ForceArrowCanvas
  const balanced = evaluateForceBalance([
    { id: 'g', force: 'gravity', direction: 'down', magnitudeN: 10 },
    { id: 'u', force: 'upthrust', direction: 'up', magnitudeN: 10 },
  ]);
  assert.equal(balanced.balanced, true);
  assert.equal(balanced.netVerticalN, 0);

  const unbalanced = evaluateForceBalance([
    { id: 'g', force: 'gravity', direction: 'down', magnitudeN: 10 },
    { id: 'a', force: 'air-resistance', direction: 'up', magnitudeN: 4 },
  ]);
  assert.equal(unbalanced.balanced, false);
  assert.equal(unbalanced.netVerticalN, -6);

  // 4. DichotomousKeyExplorer
  const bird = stepDichotomousKey(DICHOTOMOUS_TREES.animals, {
    'has-backbone': 'yes',
    'has-feathers': 'yes',
  });
  assert.equal(bird.outcome, 'Vertebrate: Bird');
  const fern = stepDichotomousKey(DICHOTOMOUS_TREES.plants, {
    'produces-flowers': 'no',
    'has-fronds': 'yes',
  });
  assert.equal(fern.outcome, 'Non-flowering plant: Fern (spores)');

  // 5. RayAndShadowLab
  assert.equal(computeShadowLengthCm(20, 45), 20);
  assert.ok(computeShadowLengthCm(20, 30) > computeShadowLengthCm(20, 60));

  // 6. EarthOrbitAndLayers
  const summerFullMoon = describeEarthSpaceState({
    viewMode: 'orbit',
    selectedLayer: 'crust',
    rotationHour: 13,
    orbitMonth: 7,
    moonDay: 14,
  });
  assert.equal(summerFullMoon.isDaylight, true);
  assert.equal(summerFullMoon.northernSeason, 'Summer');
  assert.equal(summerFullMoon.moonPhase, 'Full Moon');

  // 7. MixtureSeparatorLab
  assert.equal(
    evaluateSeparationSequence('iron-sand-salt', [
      'magnet',
      'add-water',
      'filter-funnel',
      'evaporating-dish',
    ]).complete,
    true,
  );
  assert.equal(
    evaluateSeparationSequence('iron-sand-salt', ['filter-funnel', 'magnet'])
      .complete,
    false,
  );

  // 8. FoodWebBuilder
  const ripple = simulateFoodWebRipple(
    [
      { fromId: 'sun', toId: 'grass' },
      { fromId: 'grass', toId: 'rabbit' },
      { fromId: 'rabbit', toId: 'fox' },
    ],
    'grass',
  );
  assert.deepEqual(ripple.declinedIds, ['grass', 'rabbit', 'fox']);

  // 9. SoundWaveBench
  const wavePath = computeWaveformPath('high', 'loud', 400, 150, 50);
  assert.ok(wavePath.startsWith('M 50 150'));
  assert.ok(SoundWaveBench);

  // 10. AnatomyDiagramLabeler
  assert.equal(Object.keys(ANATOMY_PRESETS).length, 5);
  assert.ok(ANATOMY_PRESETS.flower.hotspots.some((h) => h.id === 'stigma'));
});
