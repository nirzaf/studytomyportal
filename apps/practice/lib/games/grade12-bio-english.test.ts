import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { colourOfAsh, film } from '@studytomy/game-engine/colour-of-ash';
import { midnightLeaf, mpa } from '@studytomy/game-engine/midnight-leaf';
import { cue, roomInWords } from '@studytomy/game-engine/room-in-words';
import type { GameDefinition, Level, Setup, Control } from './types';

function* domain(
  controls: readonly Control[],
  i = 0,
  s: Setup = {},
): Generator<Setup> {
  if (i === controls.length) {
    yield s;
    return;
  }
  const c = controls[i];
  const values =
    c.kind === 'choice'
      ? c.options.map((o) => o.value)
      : Array.from(
          { length: (c.max - c.min) / c.step + 1 },
          (_, j) => c.min + j * c.step,
        );
  for (const value of values)
    yield* domain(controls, i + 1, { ...s, [c.key]: value });
}
function accepted(game: GameDefinition, l: Level) {
  return [...domain(game.controls(l, l.start))].filter(
    (s) => game.evaluate(l, s).ok,
  );
}
for (const [game, expected] of [
  [colourOfAsh, 15792],
  [midnightLeaf, 1684],
  [roomInWords, 4416],
] as const) {
  test(game.title + ' scored domain and first-error coverage', () => {
    const used = new Set<string>();
    let tested = 0,
      passes = 0;
    for (const l of [...game.levels, ...game.reviews, game.bonus]) {
      const controls = game.controls(l, l.start);
      assert.deepEqual(
        controls.map((c) => c.key),
        Object.keys(l.start),
      );
      assert.equal(game.evaluate(l, l.start).ok, false);
      assert.equal(game.evaluate(l, l.solution).ok, true);
      for (const bad of [
        { ...l.solution, bogus: 1 },
        { ...l.solution, [controls[0].key]: 0.1 },
        {},
      ])
        assert.equal(game.evaluate(l, bad).ok, false);
      const ok: Setup[] = [];
      for (const s of domain(controls)) {
        tested++;
        const result = game.evaluate(l, s);
        if (result.ok) {
          passes++;
          ok.push(s);
        } else {
          used.add(result.misconception);
          assert.ok(game.feedback?.(l, s, result.misconception));
        }
      }
      assert.equal(ok.length, l.stage >= 7 ? 2 : 1, l.id);
      if (l.stage === 7) {
        const compare = game.compareEndings!;
        assert.ok(compare.isDifferent(ok[0], ok[1]));
        assert.ok(!compare.isDifferent(ok[0], ok[0]));
        assert.notEqual(
          compare.describeEnding!(l, ok[0]),
          compare.describeEnding!(l, ok[1]),
        );
        assert.notEqual(
          game.successLine!(l, ok[0]),
          game.successLine!(l, ok[1]),
        );
      }
    }
    assert.equal(tested, expected);
    assert.equal(passes, 14);
    assert.deepEqual(used, new Set(Object.keys(game.misconceptions)));
    const d = game.design!;
    assert.equal(game.evaluate(d, d.start).ok, false);
    assert.equal(game.evaluate(d, d.solution).ok, true);
  });
}
test('A population must be counted in full and the middle frame must follow the first strip', () => {
  const game = colourOfAsh;
  assert.ok(
    !game.evaluate(game.levels[5], { dark: 2, whole: 5, trend: 'Same' }).ok,
  );
  assert.deepEqual(film(game.levels[6], game.levels[6].start).next, [8, 6]);
  const l = game.levels[7];
  assert.ok(
    !game.evaluate(l, { ...l.solution, first: 'Sand', second: 'Ash' }).ok,
  );
  const histories = accepted(game, l).map((s) => film(l, s));
  assert.deepEqual(
    histories.map((h) => h.next),
    [
      [6, 4],
      [3, 8],
    ],
  );
  assert.deepEqual(
    histories.map((h) => h.end),
    [
      [6, 8],
      [6, 8],
    ],
  );
  assert.equal(accepted(game, game.design!).length, 6);
});
test('Zero movement still requires the commissioned pressure and an exact zero band', () => {
  const game = midnightLeaf;
  assert.equal(mpa(2), '+0.2 MPa');
  assert.equal(mpa(0), '0.0 MPa');
  assert.equal(mpa(-9), '−0.9 MPa');
  const l = game.levels[6];
  assert.ok(!game.evaluate(l, { direction: 'Still', length: 1 }).ok);
  assert.ok(!game.evaluate(l, { direction: 'In', length: 0 }).ok);
  assert.ok(!game.evaluate(game.levels[7], { solute: -7, pressure: 3 }).ok);
  const d = game.design!;
  assert.ok(
    game.evaluate(d, {
      outside: -2,
      solute1: -3,
      pressure1: 1,
      solute2: -5,
      pressure2: 3,
      solute3: -9,
      pressure3: 7,
    }).ok,
  );
  assert.ok(!game.evaluate(d, { ...d.solution, pressure2: 0, solute2: -3 }).ok);
});
test('A present role is different from continuity. Both signals require a complete, coherent sentence.', () => {
  const game = roomInWords,
    l = game.levels[3];
  const verdict = game.evaluate(l, l.start);
  assert.ok(!verdict.ok);
  assert.match(
    game.misconceptions[verdict.misconception],
    /across both scenes/,
  );
  const end = game.levels[7];
  assert.deepEqual(
    accepted(game, end)
      .map((s) => cue(end, s).line)
      .sort(),
    [
      'The tall red paper tower becomes a lighthouse.',
      'The tall red steel tower remains a radio mast.',
    ],
  );
  const d = game.design!;
  // Every both-day pairing is formed from two identical independent desks.
  // A valid pair must retain every field except the verb.
  const today = [...domain(game.controls(d, d.start).slice(0, 5))];
  const next = today.map((s) =>
    Object.fromEntries(Object.entries(s).map(([k, v]) => ['next' + k, v])),
  );
  let passed = 0;
  for (const first of today)
    for (const second of next) {
      if (game.evaluate(d, { ...first, ...second }).ok) passed++;
    }
  assert.equal(passed, 4);
});
