import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { allLevels } from './engine';
import {
  type GameDefinition,
  type Level,
  type Setup,
  validSetup,
} from './types';
import { invisibleSeats, brooch } from '@studytomy/game-engine/invisible-seats';
import {
  enthalpyHotel,
  itinerary,
} from '@studytomy/game-engine/enthalpy-hotel';
import {
  carbonTailor,
  seams,
  skeleton,
  banner,
} from '@studytomy/game-engine/carbon-tailor';
import { model as mount } from '@studytomy/game-player/scenes/invisible-seats.tsx';
import { model as lift } from '@studytomy/game-player/scenes/enthalpy-hotel.tsx';
import { model as textile } from '@studytomy/game-player/scenes/carbon-tailor.tsx';

function settings(game: GameDefinition, level: Level) {
  let states: Setup[] = [{}];
  for (const field of game.controls(level, level.start)) {
    const values =
      field.kind === 'choice'
        ? field.options.map((o) => o.value)
        : Array.from(
            { length: 1 + (field.max - field.min) / field.step },
            (_, i) => field.min + i * field.step,
          );
    states = states.flatMap((s) =>
      values.map((value) => ({ ...s, [field.key]: value })),
    );
  }
  return states;
}
function audit(
  game: GameDefinition,
  model: typeof mount,
  domain: number,
  counts: number[],
  alternate: Setup,
  secondDesign: Setup,
) {
  test(
    game.id +
      ' matches its full finite domain, first-failure cues, alternate ending and design pairs',
    () => {
      let total = 0;
      const cues = new Set<string>();
      for (const [i, l] of allLevels(game).entries()) {
        assert.deepEqual(
          game.controls(l, l.start).map((c) => c.key),
          Object.keys(l.start),
        );
        assert.equal(game.evaluate(l, l.start).ok, false);
        assert.ok(game.evaluate(l, l.solution).ok);
        const choices = settings(game, l);
        total += choices.length;
        let accepted = 0;
        for (const s of choices) {
          const result = game.evaluate(l, s);
          if (result.ok) accepted++;
          else cues.add(result.misconception);
          assert.doesNotMatch(game.describe(l, s), /NaN|undefined|Infinity/);
        }
        assert.equal(accepted, counts[i], l.name);
        assert.ok(accepted / choices.length <= 0.13);
      }
      assert.equal(total, domain);
      assert.deepEqual(
        [...cues].sort(),
        Object.keys(game.misconceptions).sort(),
      );
      const last = game.levels[7];
      assert.ok(game.evaluate(last, alternate).ok);
      assert.ok(game.compareEndings?.isDifferent(last.solution, alternate));
      assert.notEqual(
        game.successLine?.(last, last.solution),
        game.successLine?.(last, alternate),
      );
      const design = game.design!;
      assert.equal(game.evaluate(design, design.start).ok, false);
      assert.ok(game.evaluate(design, design.solution).ok);
      assert.ok(game.evaluate(design, secondDesign).ok);
      for (const l of [...allLevels(game), design]) {
        for (const setup of [l.start, l.solution]) {
          assert.ok(validSetup(game.controls(l, setup), setup));
          const picture = model({
            level: l,
            setup,
            outcome: setup === l.start ? 'none' : 'solved',
          });
          assert.ok(picture.solids.length > 10 && picture.solids.length < 260);
          assert.ok((picture.lamps?.length ?? 0) <= 4);
          for (const part of picture.solids) {
            assert.ok(part.at.every(Number.isFinite));
            assert.ok(part.size.every((d) => Number.isFinite(d) && d > 0));
          }
        }
      }
    },
  );
}
audit(
  invisibleSeats,
  mount,
  2304,
  [1, 3, 1, 3, 1, 1, 3, 2, 1, 6, 1, 2],
  { seats: 6, pads: 2, mould: 'square planar' },
  { seats: 5, pads: 3, mould: 'linear', seats2: 2, pads2: 0, mould2: 'linear' },
);
audit(
  enthalpyHotel,
  lift,
  5950,
  [1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 2],
  { route: 'Cellar', pin: -4, print: 7 },
  { a: -1, b: 0, c: 1, d: -2 },
);
audit(
  carbonTailor,
  textile,
  716,
  [1, 1, 1, 1, 2, 2, 2, 4, 1, 1, 2, 4],
  { socket: 4, start: 'Right', locant: 3 },
  {
    socket: 3,
    start: 'Left',
    locant: 3,
    socket2: 4,
    start2: 'Right',
    locant2: 3,
  },
);

test('equivalent octahedral rotations pass and the visible outline cannot replace the full cage', () => {
  const l = invisibleSeats.levels[6];
  const accepted = settings(invisibleSeats, l).filter(
    (s) => invisibleSeats.evaluate(l, s).ok,
  );
  assert.deepEqual(accepted.map((s) => brooch(l, s).pads.join('')).sort(), [
    'AC',
    'BF',
    'UD',
  ]);
  assert.deepEqual(invisibleSeats.evaluate(l, l.start), {
    ok: false,
    misconception: 'opposite',
  });
  const pin = invisibleSeats.reviews[2];
  assert.equal(
    invisibleSeats.evaluate(pin, { seats: 2, pads: 0, mould: 'linear' }).ok,
    false,
  );
  const frame = brooch(pin, { seats: 2, pads: 3, mould: 'linear' });
  assert.equal(frame.spare, 1);
  assert.equal(frame.visible, 0);
});
test('ticket quantities, intermediate cancellation, endpoint changes and printed signs remain independent', () => {
  const seventh = enthalpyHotel.levels[6];
  assert.deepEqual(
    enthalpyHotel.evaluate(seventh, { ...seventh.start, pin: -2 }),
    { ok: false, misconception: 'tongue' },
  );
  const last = enthalpyHotel.levels[7];
  for (const s of [last.solution, { route: 'Cellar', pin: -4, print: 7 }]) {
    assert.equal(itinerary(last, s).final, 3);
    assert.ok(enthalpyHotel.evaluate(last, s).ok);
    const copy = enthalpyHotel.compareEndings!.initialSetup!(s, last);
    assert.notEqual(copy.route, s.route);
    assert.equal(copy.pin, s.pin);
    assert.equal(copy.print, s.print);
  }
  const bonus = enthalpyHotel.bonus;
  for (const s of [bonus.solution, { route: 'Cellar', pin: -7, print: -4 }]) {
    assert.ok(enthalpyHotel.evaluate(bonus, s).ok);
    assert.equal(itinerary(bonus, s).second!.delta, -Number(s.print));
    assert.equal(
      enthalpyHotel.evaluate(bonus, { ...s, print: -Number(s.print) }).ok,
      false,
    );
  }
});
test('longest paths and carbon adjacency distinguish a reversal from a new isomer', () => {
  assert.deepEqual(seams(carbonTailor.levels[5]), [4, 4, 3]);
  const last = carbonTailor.levels[7];
  const names = settings(carbonTailor, last)
    .filter((s) => carbonTailor.evaluate(last, s).ok)
    .map((s) => {
      const graph = skeleton(last, s);
      assert.equal(graph.edges.length, 6);
      assert.equal(graph.formula, 'C₇H₁₆');
      return banner(last, s).name;
    });
  assert.deepEqual(names, [
    '2-methylhexane',
    '3-methylhexane',
    '3-methylhexane',
    '2-methylhexane',
  ]);
  assert.ok(
    !carbonTailor.compareEndings!.isDifferent(last.solution, {
      socket: 5,
      start: 'Right',
      locant: 2,
    }),
  );
  assert.equal(
    banner(carbonTailor.bonus, { socket: 8, start: 'Right', locant: 1 }).name,
    'nonane',
  );
});

test('the two commissions, wings and banners admit exactly the permitted design pairs', () => {
  // Stream one workspace pair at a time, including all 25⁴ hotel combinations.
  for (const [game, expected, answers] of [
    [invisibleSeats, 220 ** 2, 2],
    [enthalpyHotel, 25 ** 4, 24 * 23],
    [carbonTailor, 84 ** 2, 4],
  ] as const) {
    const level = game.design!;
    const fields = game.controls(level, level.start);
    let total = 0;
    let accepted = 0;
    const cues = new Set<string>();
    function visit(i: number, s: Setup) {
      const field = fields[i];
      if (!field) {
        total++;
        const verdict = game.evaluate(level, s);
        if (verdict.ok) accepted++;
        else cues.add(verdict.misconception);
        return;
      }
      if (field.kind === 'choice') {
        for (const option of field.options)
          visit(i + 1, { ...s, [field.key]: option.value });
      } else {
        for (let n = field.min; n <= field.max; n += field.step)
          visit(i + 1, { ...s, [field.key]: n });
      }
    }
    visit(0, {});
    assert.equal(total, expected, game.id);
    assert.equal(accepted, answers, game.id);
    for (const key of Object.keys(game.designMisconceptions ?? {}))
      assert.ok(cues.has(key), game.id + ' missing ' + key);
    for (const key of cues)
      assert.ok(game.misconceptions[key] || game.designMisconceptions?.[key]);
  }
});
