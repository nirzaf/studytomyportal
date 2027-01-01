import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Scene, model } from '@studytomy/game-player/scenes/skykeepers.tsx';
import { everySetup } from '../../tests/game-settings';
import { allLevels } from './engine';
import { skykeepers, shadowCm } from '@studytomy/game-engine/skykeepers';
import type { Setup } from './types';

test('the lamp ray passes through the tip of the post at every angle and height in both views', () => {
  for (const level of allLevels(skykeepers).filter(
    (l) => l.mode === 'shadow',
  )) {
    for (const setup of everySetup(skykeepers, level)) {
      const props = {
        level,
        setup,
        outcome: 'none' as const,
        misconception: null,
        onSet: () => {},
      };
      const h = Number(setup.height);
      const degrees = Number(setup.angle);
      const slope = Math.tan((degrees * Math.PI) / 180);
      const markup = renderToStaticMarkup(createElement(Scene, props));
      const ray = markup.match(/<line data-shadow-ray=""[^>]+>/)?.[0] ?? '';
      const [x, y, tip, ground] = ['x1', 'y1', 'x2', 'y2'].map((k) =>
        Number(ray.match(new RegExp(k + '="([^"]+)"'))?.[1]),
      );
      assert.ok(x > 12 && y > 12 && tip < 480);
      assert.ok(Math.abs((ground - y) / (tip - x) - slope) < 1e-8);
      assert.ok(Math.abs((tip - 124) * slope - h * 2.8) < 1e-8);
      const { solids, sun } = model(props);
      const [table, post, shade, lamp] = solids;
      const end = shade.at[0] + shade.size[0] / 2;
      assert.ok(end <= table.at[0] + table.size[0] / 2);
      assert.ok(Math.abs((end - post.at[0]) * slope - post.size[1]) < 1e-8);
      assert.ok(Math.abs((end - lamp.at[0]) * slope - lamp.at[1]) < 1e-8);
      assert.ok(sun && Math.abs(-sun[1] / sun[0] - slope) < 1e-8);
      assert.ok(Math.abs(shadowCm(h, degrees) - h / slope) <= 0.051);
    }
  }
});

test('Skykeepers accepts all interior day and night pins, both shadow tasks and the specified astronomy answers', () => {
  const inside = (s: Setup) => [135, 180, 225].includes(Number(s.turn));
  const key: Record<string, (s: Setup) => boolean> = {
    'sk-roles': (s) =>
      s.star === 'sun' && s.light === 'reflects' && s.orbits === 'earth',
    'sk-gates': (s) =>
      s.g1 === 'mars' && s.g2 === 'jupiter' && s.group === 'outer',
    'sk-solar-system-review': (s) =>
      s.g1 === 'saturn' && s.g2 === 'uranus' && s.group === 'outer',
    'sk-moons': (s) =>
      s.phobos === 'mars' &&
      s.ganymede === 'jupiter' &&
      s.largest === 'ganymede',
    'sk-clocks': (s) =>
      s.spin === 'day' && s.orbit === 'year' && s.moon === 'month',
    'sk-daynight': (s) => inside(s) && s.cause === 'spin',
    'sk-motion-review': (s) => inside(s) && s.cause === 'spin',
    'sk-shadow': (s) => s.height === '20' && s.angle === 30,
    'sk-shadows-review': (s) => s.height === '20' && s.angle === 60,
    'sk-sundial': (s) =>
      s.morning === 'west' && s.midday === 'north' && s.night === 'none',
    'sk-final': (s) => inside(s) && s.moon === 'earth' && s.count === 'dated',
    'sk-bonus': (s) =>
      s.old === 'earth' && s.modern === 'sun' && s.evidence === 'jupiter',
  };
  for (const level of allLevels(skykeepers)) {
    for (const setup of everySetup(skykeepers, level)) {
      assert.equal(
        skykeepers.evaluate(level, setup).ok,
        key[level.id](setup),
        level.id,
      );
      if (setup.turn === 90 || setup.turn === 270)
        assert.match(skykeepers.describe(level, setup), /boundary/);
    }
  }
});

test('both observatory centres, the lunar orbit and globe respond to the controls', () => {
  const show = (id: string, choices: Setup = {}) => {
    const level = allLevels(skykeepers).find((l) => l.id === id)!;
    const setup = { ...level.start, ...choices };
    return model({ level, setup, outcome: 'none' }).solids;
  };
  for (const old of ['earth', 'sun', 'moon'])
    for (const modern of ['earth', 'sun', 'moon']) {
      const globes = show('sk-bonus', { old, modern }).filter(
        (s) => s.surface && s.size[0] > 0.5,
      );
      assert.deepEqual(
        globes.map((s) => s.surface),
        [old, modern],
      );
    }
  for (const host of ['earth', 'sun', 'mars']) {
    const solids = show('sk-roles', { orbits: host });
    const path = solids.find((s) => s.shape === 'torus')!;
    const moon = solids.find((s) => s.surface === 'moon')!;
    const body = solids.find((s) =>
      host === 'mars' ? s.color === '#c1440e' : s.surface === host,
    )!;
    assert.deepEqual(path.at, body.at);
    const radius = (path.size[0] - path.size[1]) / 2;
    assert.ok(radius > (body.size[0] + moon.size[0]) / 2);
    assert.ok(
      Math.abs(
        Math.hypot(moon.at[0] - path.at[0], moon.at[2] - path.at[2]) - radius,
      ) < 1e-8,
    );
  }
  for (let turn = 0; turn < 360; turn += 45) {
    const [sun, earth, pin] = show('sk-daynight', { turn });
    assert.equal(sun.castShadow, false);
    assert.equal(earth.surface, 'earth');
    assert.ok(earth.turn);
    const angle = (Number(earth.turn[0]) * Math.PI) / 180;
    assert.ok(
      Math.abs(pin.at[0] - earth.at[0] + 0.85 * Math.cos(angle)) < 1e-8,
    );
    assert.ok(
      Math.abs(pin.at[2] - earth.at[2] - 0.85 * Math.sin(angle)) < 1e-8,
    );
  }
});
