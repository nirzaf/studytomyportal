import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { model } from '@studytomy/game-player/scenes/glass-reef.tsx';
import { allLevels } from './engine';
import { finaleOf, successLine } from './ending';
import {
  glassReef as game,
  partner,
  reefData,
  trace,
  PORTS,
  type Port,
} from '@studytomy/game-engine/glass-reef';
import type { GameDefinition, Level, Setup } from './types';

/*
 * Checks taken from the quality requirements of The Glass Reef script:
 * 2,368 settings across twelve scenes with sixteen accepted, the named
 * rejections and both routes of every Weave scene.
 */

function everySetup(g: GameDefinition, level: Level): Setup[] {
  let setups: Setup[] = [level.start];
  for (const control of g.controls(level, level.start)) {
    const values =
      control.kind === 'choice'
        ? control.options.map(({ value }) => value)
        : Array.from(
            { length: (control.max - control.min) / control.step + 1 },
            (_, i) => control.min + i * control.step,
          );
    setups = setups.flatMap((setup) =>
      values.map((value) => ({ ...setup, [control.key]: value })),
    );
  }
  return setups;
}

const level = (name: string) =>
  allLevels(game).find((item) => item.id === `glass-reef-${name}`) as Level;
const judged = (name: string, setup: Setup) => {
  const item = level(name);
  return game.evaluate(item, { ...item.start, ...setup });
};
const route = (a: string, b: string, c: string, d: string, turns: number) => ({
  a,
  b,
  c,
  d,
  turns,
});

test('Glass Reef: 2,368 settings across twelve scenes, sixteen accepted', () => {
  let settings = 0;
  let accepted = 0;
  const perMode: Record<string, number[]> = {
    fan: [],
    apparition: [],
    weave: [],
  };
  for (const item of allLevels(game)) {
    const setups = everySetup(game, item);
    const ok = setups.filter((setup) => game.evaluate(item, setup).ok).length;
    settings += setups.length;
    accepted += ok;
    perMode[item.mode].push(setups.length);
    assert.equal(ok, item.mode === 'weave' ? 2 : 1, `${item.id} accepted`);
    assert.ok(ok / setups.length <= 1 / 66, `${item.id} accepted fraction`);
  }
  assert.deepEqual(perMode, {
    fan: [66, 66, 66, 66],
    apparition: [121, 121, 121, 121],
    weave: [405, 405, 405, 405],
  });
  assert.deepEqual({ settings, accepted }, { settings: 2_368, accepted: 16 });
});

test('Glass Reef: uses the scripted level ids, stages, skills and review order', () => {
  assert.deepEqual(
    allLevels(game).map((item) => item.id),
    [
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `glass-reef-l${n}`),
      'glass-reef-r1',
      'glass-reef-r2',
      'glass-reef-r3',
      'glass-reef-bonus',
    ],
  );
  assert.deepEqual(
    game.levels.map((item) => item.stage),
    [2, 3, 4, 4, 5, 5, 6, 7],
  );
  assert.deepEqual(
    game.levels.slice(2).map((item) => item.skill),
    ['angle', 'image', 'route', 'angle', 'image', 'route'],
  );
  assert.deepEqual(
    game.reviews.map((item) => [item.stage, item.skill]),
    [
      [4, 'angle'],
      [4, 'image'],
      [4, 'route'],
    ],
  );
  assert.equal(game.bonus.stage, 8);
  assert.equal(game.testLabel, 'Send the light');
});

test('Glass Reef: every start is rejected with its scripted line', () => {
  const expected: Record<string, string> = {
    l1: 'reef-l1-same',
    l2: 'reef-l2-surface',
    l3: 'reef-l3-floor',
    l4: 'reef-l4-swap',
    l5: 'reef-l5-north-b',
    l6: 'reef-l6-gap',
    l7: 'reef-gaps',
    l8: 'reef-l8-east-d',
    r1: 'reef-normal',
    r2: 'reef-side',
    r3: 'reef-exit-nb',
    bonus: 'reef-spare-c',
  };
  for (const [name, misconception] of Object.entries(expected))
    assert.deepEqual(game.evaluate(level(name), level(name).start), {
      ok: false,
      misconception,
    });
});

test('Glass Reef: Fan checks the angle first, then the catcher', () => {
  // A right catcher with a wrong angle still fails on the angle.
  assert.deepEqual(judged('l1', { angle: 45, catcher: 'R30' }), {
    ok: false,
    misconception: 'reef-normal',
  });
  assert.deepEqual(judged('l1', { angle: 30, catcher: 'R45' }), {
    ok: false,
    misconception: 'reef-copy',
  });
  // The painted arc is measured from the floor: 90 − 30 = 60, 90 − 15 = 75.
  assert.equal(judged('l3', { angle: 60, catcher: 'L60' }).ok, true);
  assert.equal(judged('l3', { angle: 60, catcher: 'R60' }).ok, false);
  assert.deepEqual(judged('r1', { angle: 15, catcher: 'R75' }), {
    ok: false,
    misconception: 'reef-normal',
  });
  assert.equal(judged('r1', { angle: 75, catcher: 'R75' }).ok, true);
  // At normal incidence the receiver shares the source position.
  assert.equal(judged('l6', { angle: 0, catcher: 'C' }).ok, true);
  assert.deepEqual(judged('l6', { angle: 0, catcher: 'R15' }), {
    ok: false,
    misconception: 'reef-copy',
  });
});

test('Glass Reef: Apparition checks side, then the coordinate along the mirror, then distance', () => {
  assert.deepEqual(judged('l2', { x: 2, y: 6 }), {
    ok: false,
    misconception: 'reef-side',
  });
  assert.deepEqual(judged('l2', { x: 6, y: 5 }), {
    ok: false,
    misconception: 'reef-keep',
  });
  assert.deepEqual(judged('l2', { x: 7, y: 6 }), {
    ok: false,
    misconception: 'reef-gaps',
  });
  // A horizontal mirror keeps the column; swapping coordinates is named.
  assert.deepEqual(judged('l4', { x: 3, y: 9 }), {
    ok: false,
    misconception: 'reef-l4-swap',
  });
  assert.deepEqual(judged('l4', { x: 7, y: 3 }), {
    ok: false,
    misconception: 'reef-side',
  });
  assert.equal(judged('r2', { x: 3, y: 2 }).ok, true);
  // L7: a bead on or behind the mirror cannot light its face.
  for (const x of [6, 7, 9, 10])
    assert.deepEqual(judged('l7', { x, y: 4 }), {
      ok: false,
      misconception: 'reef-l7-front',
    });
  assert.equal(judged('l7', { x: 3, y: 4 }).ok, true);
  // A reflected position beyond the grid is kept exact, never clamped.
  const l7 = reefData(level('l7'));
  assert.ok(l7.mode === 'apparition');
  assert.deepEqual(partner(l7, [0, 4]), [12, 4]);
});

test('Glass Reef: the marked image is the meeting point of the backward extensions', () => {
  for (const name of ['l2', 'l4', 'r2', 'l7']) {
    const data = reefData(level(name));
    assert.ok(data.mode === 'apparition');
    const object =
      data.kind === 'restore'
        ? ([
            Number(level(name).solution.x),
            Number(level(name).solution.y),
          ] as const)
        : data.point;
    // Two incident rays hit the mirror one interval either side of the foot.
    const foot: [number, number] =
      data.axis === 'x' ? [data.mirror, object[1]] : [object[0], data.mirror];
    const hits = [-1, 1].map((d): [number, number] =>
      data.axis === 'x' ? [foot[0], foot[1] + d] : [foot[0] + d, foot[1]],
    );
    const lines = hits.map((hit) => {
      const incoming = [hit[0] - object[0], hit[1] - object[1]];
      const out =
        data.axis === 'x'
          ? [-incoming[0], incoming[1]]
          : [incoming[0], -incoming[1]];
      return { hit, back: [-out[0], -out[1]] };
    });
    // Intersect the two backward extensions.
    const [p, q] = lines;
    const det = p.back[0] * -q.back[1] - p.back[1] * -q.back[0];
    const t =
      ((q.hit[0] - p.hit[0]) * -q.back[1] -
        (q.hit[1] - p.hit[1]) * -q.back[0]) /
      det;
    const meet = [p.hit[0] + p.back[0] * t, p.hit[1] + p.back[1] * t];
    const marked =
      data.kind === 'restore'
        ? data.point
        : [Number(level(name).solution.x), Number(level(name).solution.y)];
    assert.deepEqual(meet, [...marked], name);
    assert.deepEqual(partner(data, object), [...marked], name);
  }
});

test('Glass Reef: Weave routes, spare mirrors and turn counts', () => {
  // L5: both crossings reach East D in two turns.
  assert.equal(judged('l5', route('O', 'F', 'O', 'F', 2)).ok, true);
  assert.equal(judged('l5', route('F', 'O', 'F', 'O', 2)).ok, true);
  assert.deepEqual(judged('l5', route('O', 'F', 'R', 'F', 2)), {
    ok: false,
    misconception: 'reef-spare-c',
  });
  assert.deepEqual(judged('l5', route('O', 'F', 'O', 'F', 1)), {
    ok: false,
    misconception: 'reef-count',
  });
  // L8: the one-turn and three-turn routes both open the roof.
  assert.equal(judged('l8', route('O', 'R', 'O', 'O', 1)).ok, true);
  assert.equal(judged('l8', route('F', 'O', 'F', 'R', 3)).ok, true);
  assert.deepEqual(judged('l8', route('O', 'R', 'O', 'F', 1)), {
    ok: false,
    misconception: 'reef-spare-d',
  });
  assert.deepEqual(judged('l8', route('F', 'O', 'F', 'R', 2)), {
    ok: false,
    misconception: 'reef-count',
  });
  // R3: drop from B, or turn at D.
  assert.equal(judged('r3', route('O', 'F', 'O', 'O', 1)).ok, true);
  assert.equal(judged('r3', route('F', 'O', 'F', 'F', 3)).ok, true);
  // Bonus: the start has the right exit and count but a spare mirror at C.
  const start = trace('EB', level('bonus').start);
  assert.equal(start.exit, 'WA');
  assert.equal(start.turns, Number(level('bonus').start.turns));
  assert.equal(game.evaluate(level('bonus'), level('bonus').start).ok, false);
  assert.equal(judged('bonus', route('O', 'O', 'O', 'O', 0)).ok, true);
  assert.equal(judged('bonus', route('F', 'R', 'F', 'R', 4)).ok, true);
  assert.deepEqual(
    trace('EB', route('F', 'R', 'F', 'R', 4)).steps.map((s) => s.socket),
    ['B', 'D', 'C', 'A'],
  );
});

test('Glass Reef: a pulse from any port always leaves the stage', () => {
  const fittings = ['O', 'R', 'F'];
  for (const entry of PORTS as readonly Port[])
    for (const a of fittings)
      for (const b of fittings)
        for (const c of fittings)
          for (const d of fittings)
            assert.notEqual(trace(entry, { a, b, c, d }).exit, null);
});

test('Glass Reef: success lines follow the route actually built', () => {
  const l8 = level('l8');
  const one = successLine(game, l8, route('O', 'R', 'O', 'O', 1));
  const three = successLine(game, l8, route('F', 'O', 'F', 'R', 3));
  assert.match(one, /Different journeys delivered the same light/);
  assert.match(one, /jellyfish/);
  assert.match(three, /seahorse/);
  assert.match(three, /A, C, D, B/);
  assert.match(
    successLine(game, level('l5'), route('O', 'F', 'O', 'F', 2)),
    /curling wave/,
  );
  assert.match(
    successLine(game, level('l5'), route('F', 'O', 'F', 'O', 2)),
    /diving wave/,
  );
  assert.match(
    successLine(game, level('bonus'), route('O', 'O', 'O', 'O', 0)),
    /silver thread/,
  );
  assert.match(
    successLine(game, level('bonus'), route('F', 'R', 'F', 'R', 4)),
    /woven knot/,
  );
  assert.equal(
    successLine(game, level('l3'), level('l3').solution),
    level('l3').success,
  );
  // The ending comparison starts from the winning mirrors with the other count.
  const ending = game.ending;
  assert.ok(ending);
  assert.equal(finaleOf(game).id, 'glass-reef-l8');
  const alternate = ending.alternate(route('O', 'R', 'O', 'O', 1));
  assert.equal(alternate.turns, 3);
  assert.equal(game.evaluate(l8, alternate).ok, false);
  assert.equal(ending.alternate(route('F', 'O', 'F', 'R', 3)).turns, 1);
  assert.equal(ending.name(l8, route('O', 'R', 'O', 'O', 1)), 'Jellyfish');
  assert.equal(ending.name(l8, route('F', 'O', 'F', 'R', 3)), 'Seahorse');
});

test('Glass Reef: every 3D scene stays within its budget and uses valid solids', () => {
  const setups = (item: Level) => {
    const out: [Setup, 'none' | 'solved' | 'try-again'][] = [
      [item.start, 'none'],
      [item.start, 'try-again'],
      [item.solution, 'solved'],
    ];
    if (item.id === 'glass-reef-l8')
      out.push([route('F', 'O', 'F', 'R', 3), 'solved']);
    if (item.id === 'glass-reef-bonus')
      out.push([route('F', 'R', 'F', 'R', 4), 'solved']);
    if (item.id === 'glass-reef-l7') out.push([{ x: 0, y: 4 }, 'try-again']);
    return out;
  };
  for (const item of allLevels(game))
    for (const [setup, outcome] of setups(item)) {
      const scene = model({ level: item, setup, outcome });
      assert.ok(
        scene.solids.length <= 260,
        `${item.id}: ${scene.solids.length} solids`,
      );
      assert.ok((scene.lamps?.length ?? 0) <= 4, `${item.id}: too many lamps`);
      for (const solid of scene.solids) {
        assert.ok(
          solid.size.every((v) => Number.isFinite(v) && v > 0),
          `${item.id}: bad size`,
        );
        assert.ok(solid.at.every(Number.isFinite), `${item.id}: bad position`);
        assert.match(solid.color, /^#[0-9a-f]{6}$/i, `${item.id}: bad colour`);
      }
    }
});
