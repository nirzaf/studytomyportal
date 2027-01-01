import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Scene } from '@studytomy/game-player/scenes/orbit-station.tsx';
import { levelById } from './engine';
import { litPart, orbitStation } from '@studytomy/game-engine/orbit-station';
import { salvageLab, separate } from '@studytomy/game-engine/salvage-lab';
import type { Setup } from './types';

function scene(id: string, setup: Setup) {
  return renderToStaticMarkup(
    createElement(
      'svg',
      null,
      createElement(Scene, {
        level: levelById(orbitStation, id),
        setup,
        outcome: 'try-again',
        misconception: null,
        onSet: () => {},
      }),
    ),
  );
}

test('Orbit Station requires the exact phase, shown in the Earth view', () => {
  const full = levelById(orbitStation, 'os-moon-1');
  const half = levelById(orbitStation, 'os-moon-review');
  const night = levelById(orbitStation, 'os-final');
  for (let day = 1; day <= 28; day++) {
    const fraction = Math.sin((Math.PI * day) / 28) ** 2;
    assert.ok(Math.abs(litPart(day) - fraction) < 1e-12);
    assert.ok(
      scene(full.id, { day }).includes(Math.round(fraction * 100) + '% lit'),
    );
    assert.equal(orbitStation.evaluate(full, { day }).ok, day === 14);
    assert.equal(
      orbitStation.describe(full, { day }).includes('opposite side'),
      day === 14,
    );
    assert.equal(
      orbitStation
        .describe(full, { day })
        .includes('between the Earth and the Sun'),
      day === 28,
    );
    const answer = orbitStation.evaluate(half, { day });
    assert.equal(answer.ok, day === 7);
    if (!answer.ok)
      assert.equal(
        answer.misconception,
        day === 21
          ? 'shrinking'
          : fraction < 0.5
            ? 'too-little-lit'
            : 'too-much-lit',
      );
    for (let turn = 0; turn < 24; turn += 3) {
      const result = orbitStation.evaluate(night, { day, turn });
      assert.equal(result.ok, day === 14 && turn === 12);
      if (!result.ok && turn !== 12)
        assert.equal(
          result.misconception,
          [0, 3, 21].includes(turn) ? 'too-light' : 'wrong-hour',
        );
    }
  }
});

test('Orbit Station model balls use the same scale, with labelled 50× enlargements', () => {
  const html = scene('os-guided', {
    sun: 'giant',
    earth: 'bead',
    moon: 'grain',
  });
  const radii = Array.from(
    html.matchAll(
      /<circle cx="\d+" cy="\d+" r="([.\d]+)" fill="#[\da-f]{6}"\/?>/g,
    ),
    (r) => Number(r[1]),
  );
  assert.equal(radii.length, 5);
  const [sun, earth, bigEarth, moon, bigMoon] = radii;
  assert.ok(Math.abs(sun / earth - 109) < 1e-10);
  assert.ok(Math.abs(moon / earth - 0.27) < 1e-10);
  assert.equal(bigEarth, 50 * earth);
  assert.equal(bigMoon, 50 * moon);
  assert.equal(html.match(/×50/g)?.length, 2);
  const three = scene('os-guided', {
    sun: 'giant',
    earth: 'giant',
    moon: 'giant',
  });
  assert.equal(three.match(/cy="108" r="68"/g)?.length, 3);
});

test('Marlow collects pebbles from brine before heating, by either sieve or paper', () => {
  const l = levelById(salvageLab, 'sv-separating-review');
  const tools = ['magnet', 'sieve', 'water', 'filter', 'evaporate'];
  for (const s1 of tools)
    for (const s2 of tools) {
      const output = salvageLab.evaluate(l, { s1, s2 });
      assert.equal(
        output.ok,
        (s1 === 'sieve' || s1 === 'filter') && s2 === 'evaporate',
      );
      if (output.ok) {
        const { piles, left, wet } = separate(l, { s1, s2 });
        assert.deepEqual(piles, [['pebbles']]);
        assert.deepEqual(left, ['salt']);
        assert.equal(wet, false);
      }
    }
  assert.deepEqual(salvageLab.evaluate(l, { s1: 'evaporate', s2: 'sieve' }), {
    ok: false,
    misconception: 'pebbles-first',
  });
});

test('Marlow accepts either order where the prompt allows it', () => {
  for (const [id, other] of [
    ['sv-guided', 'sieve'],
    ['sv-final', 'water'],
    ['sv-bonus', 'sieve'],
  ] as const) {
    const l = levelById(salvageLab, id);
    for (const [s1, s2] of [
      ['magnet', other],
      [other, 'magnet'],
    ]) {
      const setup: Setup =
        id === 'sv-guided'
          ? { s1, s2 }
          : { s1, s2, s3: 'filter', s4: 'evaporate' };
      assert.ok(salvageLab.evaluate(l, setup).ok);
    }
  }
});
