import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  describeEarthSpaceState,
  EarthOrbitAndLayers,
} from './EarthOrbitAndLayers';
import { DEFAULT_MANIPULATIVE_VIEWPORT } from './registry';
import { createDefaultScienceSpec } from './science-registry';

test('The 28-day phase model marks the four exact alignments and every intermediate day', () => {
  const spec = createDefaultScienceSpec('earth-orbit-and-layers');
  assert.equal(spec.kind, 'earth-orbit-and-layers');
  const names = [
    'New Moon',
    ...Array(6).fill('Waxing Crescent'),
    'First Quarter',
    ...Array(6).fill('Waxing Gibbous'),
    'Full Moon',
    ...Array(6).fill('Waning Gibbous'),
    'Last Quarter',
    ...Array(6).fill('Waning Crescent'),
    'New Moon',
  ];
  for (const [moonDay, name] of names.entries())
    assert.equal(describeEarthSpaceState({ ...spec, moonDay }).moonPhase, name);
});

test('Changing month keeps the Moon phase relative to sunlight and the town on the right side of Earth', () => {
  const spec = createDefaultScienceSpec('earth-orbit-and-layers');
  assert.equal(spec.kind, 'earth-orbit-and-layers');
  for (let month = 1; month <= 12; month++) {
    for (let day = 0; day <= 28; day++) {
      const hour = day % 24;
      const html = renderToStaticMarkup(
        <svg>
          <EarthOrbitAndLayers
            spec={{
              ...spec,
              moonDay: day,
              orbitMonth: month,
              rotationHour: hour,
            }}
            response={null}
            onChange={() => {}}
            onSpecChange={() => {}}
            disabled={true}
            idPrefix="test"
            viewport={DEFAULT_MANIPULATIVE_VIEWPORT}
            reducedMotion
            renderMode="export"
          />
        </svg>,
      );
      const centres = Array.from(
        html.matchAll(/<circle cx="([.\d]+)" cy="([.\d]+)"/g),
        (m) => [Number(m[1]), Number(m[2])],
      );
      assert.equal(centres.length, 4);
      const [sun, earth, town, moon] = centres;
      const bearing = ([x, y]: number[]) =>
        Math.atan2(earth[1] - y, x - earth[0]);
      const phase = bearing(moon) - bearing(sun);
      const fromNoon = bearing(town) - bearing(sun);
      assert.ok(Math.abs(Math.cos(phase - (day * Math.PI) / 14) - 1) < 1e-10);
      assert.ok(
        Math.abs(Math.cos(fromNoon - ((hour - 12) * Math.PI) / 12) - 1) < 1e-10,
      );
    }
  }
});
