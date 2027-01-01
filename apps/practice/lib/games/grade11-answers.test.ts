import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from './index';
import { allLevels } from './engine';
import type { Setup } from './types';

// Independently worked answers, in the displayed control order. Each key
// records every valid tuple, so changing one accepted choice for another
// cannot pass just by preserving the total. No solution or judge is used
// to derive these expectations.
const key = {
  // Solve the volume equations and apply the shelf, collar and tip constraints.
  'hollow-sea': {
    l1: ['4 9'],
    l2: ['2 3'],
    l3: ['3 12'],
    l4: ['3 4'],
    l5: ['3 1'],
    l6: ['2 12', '4 3'],
    l7: ['2 8'],
    l8: ['3 8', '6 1'],
    r1: ['5 15'],
    r2: ['5 1'],
    r3: ['2 2'],
    bonus: ['2 8', '4 1'],
  },
  // Substitute the two roots. Either factor order gives the same polynomial.
  'afterimage-harbour': {
    l1: ['-2 4 down'],
    l2: ['-3 1'],
    l3: ['3 1 up'],
    l4: ['-1 3'],
    l5: ['-1 -3 up', '-3 -1 up'],
    l6: ['-3 2 down'],
    l7: ['-2 4'],
    l8: ['-2 2 down', '-2 2 up', '2 -2 down', '2 -2 up'],
    r1: ['-2 -1 up'],
    r2: ['0 4'],
    r3: ['2 4 up', '4 2 up'],
    bonus: ['1 4 down', '1 4 up', '4 1 down', '4 1 up'],
  },
  // Read labelled rows, then compute both South entries or both row products.
  'foldaway-sky': {
    l1: ['2 2 5'],
    l2: ['add 1 3 4'],
    l3: ['2 1 0'],
    l4: ['remove 1 5 3'],
    l5: ['7 11'],
    l6: ['1 3 5'],
    l7: ['remove 2 0 5'],
    l8: ['opal 6 10', 'quartz 10 6'],
    r1: ['3 1 4'],
    r2: ['add 2 6 3'],
    r3: ['8 11'],
    bonus: ['quartz 9 10', 'slate 10 8'],
  },
  // Match the speaker’s intention to the action and result.
  'borrowed-minute': {
    l1: ['cover cover'],
    l2: ['Tasha queue'],
    l3: ['close close'],
    l4: ['Jan recover'],
    l5: ['cover cover cover'],
    l6: ['queue queue'],
    l7: ['Faz close'],
    l8: ['queue queue queue', 'recover recover recover'],
    r1: ['recover recover'],
    r2: ['Tasha cover'],
    r3: ['close close close'],
    bonus: ['cover cover cover', 'queue queue queue'],
  },
  // Compare the two time intervals and select the logical relation on each lane.
  'tandem-drift': {
    l1: ['3 while'],
    l2: ['B because'],
    l3: ['6 after'],
    l4: ['C but'],
    l5: ['3 while A and'],
    l6: ['1 until'],
    l7: ['B or'],
    l8: ['3 while A because', '6 after C because'],
    r1: ['1 until'],
    r2: ['A because'],
    r3: ['6 after C and'],
    bonus: ['3 while B because', '6 after C because'],
  },
  // Intersect verified records only, then count the surviving destinations.
  'parcel-zero': {
    l1: ['open open closed closed'],
    l2: ['C cannot 1'],
    l3: ['closed closed open closed'],
    l4: ['B might 2'],
    l5: ['open closed closed closed A must'],
    l6: ['open open closed open'],
    l7: ['D must 1'],
    l8: ['closed open closed open B might', 'closed open closed open D might'],
    r1: ['open closed open closed'],
    r2: ['B cannot 2'],
    r3: ['closed closed closed open D must'],
    bonus: [
      'open closed closed open A might',
      'open closed closed open D might',
    ],
  },
  // Use one full spacing, 12 ticks per second and frequency = speed / spacing.
  'neon-ravine': {
    l1: ['3 6'],
    l2: ['6 2'],
    l3: ['4 8'],
    l4: ['4 3'],
    l5: ['2 3 4'],
    l6: ['5 5'],
    l7: ['3 4'],
    l8: ['2 4 3', '4 2 6'],
    r1: ['2 6'],
    r2: ['12 1'],
    r3: ['3 2 3'],
    bonus: ['3 3 6', '5 2 9'],
  },
  // Account for relative displacement and polarity, then sum the three movements.
  'hush-line': {
    l1: ['right hold up'],
    l2: ['2 2 4'],
    l3: ['right right flat'],
    l4: ['3 2 -6'],
    l5: ['north right hold right 8'],
    l6: ['south left right up'],
    l7: ['2 3 -6'],
    l8: ['north right right left 9', 'south left left right 11'],
    r1: ['hold left down'],
    r2: ['1 3 3', '3 1 3'],
    r3: ['south right left hold 10'],
    bonus: ['north left hold left 12', 'south right hold right 8'],
  },
  // Check both feeding links, independent routes and two transfers at 10% each.
  'last-green-roof': {
    l1: ['grass coil jet up'],
    l2: ['4 12'],
    l3: ['vine spot jet up'],
    l4: ['5 20'],
    l5: ['vine spot 2'],
    l6: ['bean coil jet up'],
    l7: ['4 14'],
    l8: ['grass pip 4', 'vine pip 3'],
    r1: ['grass pip amber up'],
    r2: ['4 22'],
    r3: ['bean spot 3'],
    bonus: ['bean coil 6', 'grass coil 4'],
  },
} satisfies Record<string, Record<string, string[]>>;

for (const id of Object.keys(key) as (keyof typeof key)[]) {
  const game = games[id];
  test(`${id}: exactly the independently worked answers pass each brief`, () => {
    const expected: Record<string, string[]> = key[id];
    for (const level of allLevels(game)) {
      const controls = game.controls(level, level.start);
      let setups: Setup[] = [level.start];
      for (const c of controls) {
        const values =
          c.kind === 'choice'
            ? c.options.map((o) => o.value)
            : Array.from(
                { length: (c.max - c.min) / c.step + 1 },
                (_, i) => c.min + i * c.step,
              );
        setups = setups.flatMap((before) =>
          values.map((v) => ({ ...before, [c.key]: v })),
        );
      }
      const accepted: string[] = [];
      for (const setup of setups) {
        const result = game.evaluate(level, setup);
        if (result.ok)
          accepted.push(controls.map((c) => setup[c.key]).join(' '));
        else assert.ok(game.misconceptions[result.misconception], level.id);
        assert.doesNotMatch(
          game.describe(level, setup),
          /undefined|NaN|Infinity/,
          level.id,
        );
      }
      assert.deepEqual(
        accepted.sort(),
        expected[level.id.slice(id.length + 1)],
        level.id,
      );
    }
  });
}

test('Parcel Zero distinguishes a closed route from excessive certainty', () => {
  const parcel = games['parcel-zero'];
  const level = parcel.levels[7];
  for (const [patch, expected] of [
    [{ b: 'closed' }, 'parcel-l8-wheel'],
    [{ a: 'open' }, 'parcel-open'],
    [{ d: 'closed' }, 'parcel-closed'],
    [{ modal: 'must' }, 'parcel-modal'],
    [{ modal: 'cannot' }, 'parcel-modal'],
  ] as const) {
    const verdict = parcel.evaluate(level, { ...level.solution, ...patch });
    assert.ok(!verdict.ok);
    assert.equal(verdict.misconception, expected);
  }
});
