import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { allLevels, levelById } from '@/lib/games/engine';
import { lightkeepers } from '@studytomy/game-engine/lightkeepers';
import type { Level, Setup } from '@/lib/games/types';
import type { ModelProps } from '@studytomy/game-player/scene-kit';
import { model, Scene } from '@studytomy/game-player/scenes/lightkeepers.tsx';

function settings(level: Level) {
  let sets: Setup[] = [level.start];
  for (const control of lightkeepers.controls(level, level.start)) {
    const values =
      control.kind === 'range'
        ? Array.from(
            { length: (control.max - control.min) / control.step + 1 },
            (_, i) => control.min + i * control.step,
          )
        : control.options.map((o) => o.value);
    sets = sets.flatMap((s) => values.map((v) => ({ ...s, [control.key]: v })));
  }
  return sets;
}

function flat(props: ModelProps) {
  return renderToStaticMarkup(
    createElement(
      'svg',
      null,
      createElement(Scene, { ...props, misconception: null, onSet: () => {} }),
    ),
  );
}

const near = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) < 1e-8, a + ' ≠ ' + b);

// The glowing rods and their arrowheads share a position in the optical
// plane. A turn about the gallery's vertical axis preserves these headings.
function beams(level: Level, setup: Setup) {
  const { solids } = model({ level, setup, outcome: 'try-again' });
  return solids.filter(
    (s) =>
      s.shape === 'box' && s.glow && s.size[1] === 0.025 && s.size[2] === 0.025,
  );
}

test('Lightkeepers has a responsive, finite exhibit and playable flat picture at every station', () => {
  let total = 0,
    correct = 0;
  for (const level of allLevels(lightkeepers)) {
    const before: ModelProps = { level, setup: level.start, outcome: 'none' };
    const after: ModelProps = {
      level,
      setup: level.solution,
      outcome: 'solved',
    };
    assert.notDeepEqual(model(before).solids, model(after).solids, level.id);
    assert.notEqual(flat(before), flat(after), level.id);
    for (const setup of settings(level)) {
      total++;
      const ok = lightkeepers.evaluate(level, setup).ok;
      if (ok) correct++;
      const { solids } = model({
        level,
        setup,
        outcome: ok ? 'solved' : 'try-again',
      });
      assert.ok(solids.length > 10 && solids.length <= 260, level.id);
      for (const s of solids) {
        assert.ok(
          s.size.every((n) => Number.isFinite(n) && n > 0),
          level.id,
        );
        assert.ok(
          s.at.every(Number.isFinite) &&
            (!s.turn || s.turn.every(Number.isFinite)),
          level.id,
        );
      }
    }
  }
  assert.deepEqual([total, correct], [1736, 12]);
});

test('each combination of tunnel offsets stops the ray at the first obstruction', () => {
  const level = levelById(lightkeepers, 'lk-tunnel');
  for (const setup of settings(level)) {
    const block = [
      15 + Number(setup.c1),
      -10 + Number(setup.c2),
      5 + Number(setup.c3),
    ].findIndex((y) => y !== 0);
    const [beam] = beams(level, setup);
    near(beam.size[0], 1.79 + (block < 0 ? 2 : block - 1.03));
    near(beam.at[1], 1);
  }
});

test('the flat side view and 3D projection use the same similar triangles even at 50 cm', () => {
  for (const id of ['lk-puppet', 'lk-shadows-review']) {
    const level = levelById(lightkeepers, id);
    for (const setup of settings(level)) {
      const props: ModelProps = { level, setup, outcome: 'try-again' };
      const projected = (40 * 400) / Number(setup.distance);
      const svg = flat(props);
      const bar = svg.match(
        /<rect x="230" y="([^"]+)" width="11" height="([^"]+)" opacity="([^"]+)"/,
      );
      assert.ok(bar);
      near(Number(bar[2]), projected / 2);
      near(Number(bar[1]) + Number(bar[2]) / 2, 127);
      assert.equal(
        Number(bar[3]),
        setup.material === 'clear'
          ? 0
          : setup.material === 'tracing'
            ? 0.32
            : 1,
      );
      const [ray] = beams(level, setup);
      near(ray.size[0], 0.008 * Math.hypot(400, projected / 2));
      const shadow = model(props).solids.filter((s) => s.color === '#152137');
      assert.equal(
        shadow.length,
        setup.material === 'clear' ? 0 : id === 'lk-puppet' ? 3 : 1,
      );
      if (shadow.length) {
        const low = Math.min(...shadow.map((s) => s.at[1] - s.size[1] / 2));
        const high = Math.max(...shadow.map((s) => s.at[1] + s.size[1] / 2));
        near(high - low, projected * 0.008);
      }
    }
  }
});

test('mirror evidence keeps equal angles even when the prediction is reversed', () => {
  for (const id of ['lk-mirror', 'lk-mirrors-review']) {
    const level = levelById(lightkeepers, id);
    for (const setup of settings(level)) {
      const [incident, reflected, guess] = beams(level, setup);
      near(incident.turn![2]!, Number(level.goal.incidence) - 90);
      near(reflected.turn![2]!, 90 - Number(level.goal.incidence));
      assert.equal(Boolean(guess), !lightkeepers.evaluate(level, setup).ok);
    }
  }
});

test('the tunnel and periscope give different evidence for a mistaken bend', () => {
  for (const [id, evidence] of [
    ['lk-tunnel', /straight through air.*three holes/],
    ['lk-final', /top mirror reflects.*bottom mirror reflects/],
  ] as const) {
    const level = levelById(lightkeepers, id);
    const result = lightkeepers.evaluate(level, {
      ...level.solution,
      why: 'bends',
    });
    assert.ok(!result.ok);
    assert.match(lightkeepers.misconceptions[result.misconception], evidence);
  }
});

test('Lumi’s light follows each mirror and stops at the first wrong turn', () => {
  const level = levelById(lightkeepers, 'lk-final');
  for (const setup of settings(level)) {
    const { top, bottom } = setup;
    const rays = beams(level, setup);
    assert.equal(rays.length, top === 45 ? 3 : 2);
    near(rays[0].turn![2]!, 0);
    // At 90° a horizontal ray reverses direction. +180° and −180° coincide.
    near((rays[1].turn![2]! + 360) % 360, (360 - 2 * Number(top)) % 360);
    if (top === 45) near(rays[2].turn![2]!, 90 - 2 * Number(bottom));
  }
});

test('only the reflective strip shows a return beam, only calm water forms a clear inverted image', () => {
  const night = levelById(lightkeepers, 'lk-visibility');
  for (const setup of settings(night)) {
    assert.equal(beams(night, setup).length, setup.night === 'strip' ? 2 : 1);
  }
  const level = levelById(lightkeepers, 'lk-bonus');
  for (const setup of settings(level)) {
    const { solids } = model({ level, setup, outcome: 'try-again' });
    const trees = solids.filter((s) => s.shape === 'cone' && s.at[1] > 0);
    const images = solids.filter((s) => s.shape === 'cone' && s.at[1] < 0);
    assert.equal(images.length, setup.water === 'calm' ? trees.length : 0);
    for (const [i, image] of images.entries()) {
      near(image.at[1], -trees[i].at[1]);
      assert.equal(image.turn?.[1], 180);
    }
  }
});
