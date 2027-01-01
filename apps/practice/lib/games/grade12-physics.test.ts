import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { model as yard } from '@studytomy/game-player/scenes/coupling-yard.tsx';
import { model as glass } from '@studytomy/game-player/scenes/glass-detective.tsx';
import { model as gate } from '@studytomy/game-player/scenes/noon-gate.tsx';
import type { GameDefinition, Level, Setup } from './types';
import { allLevels } from './engine';
import {
  couplingYard,
  pulseAt,
  convoy,
} from '@studytomy/game-engine/coupling-yard';
import { glassDetective, optics } from '@studytomy/game-engine/glass-detective';
import { noonGate, seam, inlay } from '@studytomy/game-engine/noon-gate';

function allSettings(game: GameDefinition, l: Level) {
  let records: Setup[] = [{}];
  for (const c of game.controls(l, l.start)) {
    const values =
      c.kind === 'choice'
        ? c.options.map((o) => o.value)
        : Array.from(
            { length: 1 + (c.max - c.min) / c.step },
            (_, i) => c.min + c.step * i,
          );
    records = records.flatMap((s) => values.map((v) => ({ ...s, [c.key]: v })));
  }
  return records;
}

function audit(
  game: GameDefinition,
  counts: Record<string, number>,
  total: number,
  alternate: Setup,
  otherDesign: Setup,
) {
  test(
    game.id + ' · exact domains, outcomes, design and alternate ending',
    () => {
      const seen = new Set<string>();
      let count = 0,
        correct = 0;
      for (const level of allLevels(game)) {
        const states = allSettings(game, level);
        assert.equal(states.length, counts[level.mode]);
        assert.equal(game.evaluate(level, level.start).ok, false);
        assert.equal(game.evaluate(level, level.solution).ok, true);
        let solutions = 0;
        for (const state of states) {
          const verdict = game.evaluate(level, state);
          if (verdict.ok) solutions++;
          else seen.add(verdict.misconception);
          const text = game.describe(level, state);
          assert.doesNotMatch(text, /NaN|undefined|Infinity/);
        }
        assert.equal(solutions, level.stage >= 7 ? 2 : 1);
        count += states.length;
        correct += solutions;
      }
      assert.deepEqual([count, correct], [total, 14]);
      assert.deepEqual(
        [...seen].sort(),
        Object.keys(game.misconceptions).sort(),
      );
      const finale = game.levels[7];
      assert.ok(game.evaluate(finale, alternate).ok);
      assert.ok(game.compareEndings?.isDifferent(finale.solution, alternate));
      assert.ok(!game.compareEndings?.isDifferent(alternate, alternate));
      assert.notEqual(
        game.successLine?.(finale, alternate),
        game.successLine?.(finale, finale.solution),
      );
      assert.notDeepEqual(
        game.contact?.(finale, alternate),
        game.contact?.(finale, finale.solution),
      );
      const design = game.design!;
      assert.ok(!game.evaluate(design, design.start).ok);
      assert.ok(game.evaluate(design, design.solution).ok);
      assert.ok(game.evaluate(design, otherDesign).ok);
    },
  );
}

audit(
  couplingYard,
  { load: 55, pulse: 52, join: 25 },
  528,
  { a: 2, b: 4 },
  { F: -4, t: 3, F2: -3, t2: 4 },
);
audit(
  glassDetective,
  { register: 72, frame: 432, sealed: 420 },
  3696,
  { x: 24, h: 2 },
  { D: 32, H: '3', x: 8, h: 9, x2: 24, h2: 1 },
);
audit(
  noonGate,
  { strip: 15, ring: 45, gate: 36 },
  384,
  { L: 5, R: 2 },
  { left: 'Sun', right: 'Reed', L: 2, R: 3, gap: '6' },
);

for (const [game, model] of [
  [couplingYard, yard],
  [glassDetective, glass],
  [noonGate, gate],
] as const) {
  test(
    game.id + ' · every bench stays within budget, including the design copy',
    () => {
      for (const level of [...allLevels(game), game.design!]) {
        for (const setup of [level.start, level.solution]) {
          const [frequency, duration, noise, hits] = game.contact!(
            level,
            setup,
          );
          assert.ok(
            frequency > 0 &&
              duration > 0 &&
              duration <= 1 &&
              noise >= 0 &&
              noise <= 1 &&
              hits >= 1 &&
              hits <= 4,
          );
          for (const outcome of ['none', 'try-again', 'solved'] as const) {
            const scene = model({ level, setup, outcome });
            assert.ok(scene.lamps.length <= 4);
            assert.ok(
              scene.solids.length > 0 && scene.solids.length <= 260,
              level.id,
            );
            for (const solid of scene.solids) {
              assert.ok(solid.at.every(Number.isFinite), level.id);
              assert.ok(
                solid.size.every((n) => Number.isFinite(n) && n > 0),
                level.id,
              );
              assert.match(solid.color, /^#[0-9a-f]{6}$/i);
            }
          }
        }
        const before = model({ level, setup: level.start, outcome: 'none' });
        assert.notDeepEqual(
          before,
          model({ level, setup: level.solution, outcome: 'none' }),
          level.id,
        );
      }
    },
  );
}

test('Yard · reversal, exact contact, energy and signed momentum through the latch', () => {
  assert.deepEqual(pulseAt(3, 2, -6, 2, 1), { x: 1, v: 0, p: 0 });
  assert.deepEqual(pulseAt(3, 2, -6, 2, 3), { x: -2, v: -2, p: -6 });
  const l5 = couplingYard.levels[4];
  assert.equal(convoy(l5, l5.start).total, 0);
  for (const a of [2, 4]) {
    const c = convoy(couplingYard.levels[7], { a, b: 6 - a });
    assert.deepEqual(c.at(0), { left: 0, right: 12 });
    assert.equal(c.contact, 2);
    assert.equal(c.at(2).left, c.at(2).right);
    assert.equal(c.at(3).left, c.at(3).right);
    assert.equal(c.total, c.w * 4);
    assert.equal(c.initial, 20);
    assert.equal(c.retained, 2);
  }
});
test('Glass · parallel rays, sharp but wrong brief, inverse scale and fixed seals', () => {
  const l5 = glassDetective.levels[4],
    l8 = glassDetective.levels[7];
  assert.equal(optics(l5, l5.start).plane, null);
  assert.equal(optics(l5, { x: 18, h: 3 }).fits, true);
  assert.deepEqual(glassDetective.evaluate(l5, { x: 18, h: 3 }), {
    ok: false,
    misconception: 'enlarge',
  });
  const a = optics(l8, l8.solution),
    b = optics(l8, { x: 24, h: 2 });
  assert.deepEqual(
    [a.product, b.product, a.magnification * b.magnification],
    [288, 288, 1],
  );
});
test('Gate · exact microunits, shrinking insert and stopping at first contact', () => {
  const l4 = noonGate.levels[3],
    l7 = noonGate.levels[6],
    l8 = noonGate.levels[7];
  assert.equal(inlay(l4, l4.start).clearance, 100000);
  assert.equal(noonGate.evaluate(l4, l4.start).ok, false);
  assert.ok(inlay(l7, l7.start).insert > inlay(l7, l7.solution).insert);
  const early = seam(l8, { L: 6, R: 6 });
  assert.equal(early.time, 175 / 6);
  assert.equal(early.at(1).x, early.at(1).y);
  for (const L of [2, 5]) {
    const gate = seam(l8, { L, R: 7 - L });
    assert.equal(gate.time, 50);
    assert.equal(gate.position, L);
  }
});
