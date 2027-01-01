import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from '@/lib/games';
import { allLevels } from '@/lib/games/engine';
import type { GameId } from '@/lib/games/ids';
import type { Level, Setup } from '@/lib/games/types';
import type { Model3D, Solid } from '@studytomy/game-player/three-d/model.ts';
import { loadGame } from '@studytomy/game-player/load';
import type { ModelProps } from '@studytomy/game-player/scene-kit';
import { shapeCorners } from '@studytomy/game-player/scenes/angle-architects.tsx';
import { plan } from '@studytomy/game-player/scenes/festival-grounds.tsx';

/** Each level at its start, at its answer and with every control at its ends. */
function setups(id: GameId, level: Level): Setup[] {
  const game = games[id];
  const ends = game
    .controls(level, level.start)
    .map((control) => [
      control.key,
      control.kind === 'choice'
        ? control.options.map((option) => option.value)
        : [control.min, control.max],
    ]) as [string, (string | number)[]][];
  const all = (at: 0 | -1): Setup => ({
    ...level.start,
    ...Object.fromEntries(ends.map(([key, values]) => [key, values.at(at)!])),
  });
  return [
    level.start,
    level.solution,
    all(0),
    all(-1),
    ...ends.flatMap(([key, values]) =>
      values.map((value) => ({ ...level.solution, [key]: value })),
    ),
  ].map((setup) => game.settle?.(level, setup) ?? setup);
}

const words = (model: Model3D) =>
  model.solids.flatMap((solid) => solid.print?.text ?? []);

async function modelOf(id: GameId) {
  const { model } = await loadGame(id);
  assert.ok(model, `${id} has a 3D view`);
  return (
    level: Level,
    setup: Setup,
    outcome: ModelProps['outcome'] = 'none',
  ) => model({ level, setup, outcome });
}

const levelsOf = (id: GameId, mode?: string) =>
  allLevels(games[id]).filter((level) => !mode || level.mode === mode);

for (const id of Object.keys(games) as GameId[])
  test(`${id}: the 3D view stays sound and light at every control end`, async () => {
    const { model } = await loadGame(id);
    if (!model) return;
    for (const level of allLevels(games[id]))
      for (const setup of setups(id, level))
        for (const outcome of ['none', 'solved'] as const) {
          const scene = model({ level, setup, outcome });
          const where = `${level.id} ${outcome} ${JSON.stringify(setup)}`;
          assert.ok(scene.solids.length > 0, `${where} is empty`);
          assert.ok(
            scene.solids.length <= 260,
            `${where} uses ${scene.solids.length} solids`,
          );
          assert.ok((scene.lamps?.length ?? 0) <= 4, `${where} has many lamps`);
          for (const solid of scene.solids) {
            assert.ok(
              [...solid.at, ...solid.size].every(Number.isFinite),
              `${where} has a solid without a place: ${JSON.stringify(solid)}`,
            );
            assert.ok(
              solid.size.every((side) => side >= 0),
              `${where} has a negative size: ${JSON.stringify(solid)}`,
            );
            assert.doesNotMatch(
              solid.print?.text ?? '',
              /undefined|NaN|\bnull\b|\[object/,
              where,
            );
          }
        }
  });

test('Angle Architects draws each named shape with its true properties', () => {
  const sides = (shape: string) =>
    shapeCorners(shape).map(([x, y], i, all) => {
      const [nx, ny] = all[(i + 1) % all.length];
      return Math.hypot(nx - x, ny - y);
    });
  const equal = (values: number[]) =>
    values.every((value) => Math.abs(value - values[0]) < 1e-9);
  const square = (shape: string) =>
    shapeCorners(shape).every(([x, y], i, all) => {
      const [ax, ay] = all.at(i - 1)!;
      const [bx, by] = all[(i + 1) % all.length];
      return Math.abs((ax - x) * (bx - x) + (ay - y) * (by - y)) < 1e-9;
    });
  assert.ok(equal(sides('square')) && square('square'));
  assert.ok(!equal(sides('rectangle')) && square('rectangle'));
  const [a, b, c, d] = sides('parallelogram');
  assert.ok(Math.abs(a - c) < 1e-9 && Math.abs(b - d) < 1e-9);
  assert.ok(Math.abs(a - b) > 0.1, 'not a rhombus, which has two fold lines');
  assert.ok(!square('parallelogram'));
  assert.ok(equal(sides('equilateral-triangle')));
  const [left, base, right] = sides('isosceles-triangle');
  assert.ok(Math.abs(left - right) < 1e-9 && Math.abs(left - base) > 0.1);
  assert.equal(sides('regular-pentagon').length, 5);
  assert.ok(equal(sides('regular-pentagon')));
  assert.equal(sides('regular-hexagon').length, 6);
  assert.ok(equal(sides('regular-hexagon')));
});

test('Angle Architects marks every vertex of each solid', async () => {
  const model = await modelOf('angle-architects');
  const level = allLevels(games['angle-architects']).find(({ mode }) =>
    mode.includes('3d'),
  );
  assert.ok(level);
  for (const [shape, vertices] of [
    ['cube', 8],
    ['cuboid', 8],
    ['triangular-prism', 6],
    ['square-pyramid', 5],
  ] as const) {
    const { solids } = model(level, { ...level.solution, shape });
    const dots = solids.filter(
      ({ shape: kind, size, color }) =>
        kind === 'sphere' && size[0] === 0.13 && color === '#172b3a',
    );
    assert.equal(dots.length, vertices, shape);
  }
});

test('an L-shaped stall keeps the fence length of its full rectangle', () => {
  for (let across = 3; across <= 12; across++)
    for (let deep = 3; deep <= 12; deep++) {
      const { corners, floors } = plan(true, across, deep);
      const sides = corners.map(([x, y], i) => {
        const [nx, ny] = corners[(i + 1) % corners.length];
        assert.ok(x === nx || y === ny, 'every corner is square');
        return Math.abs(nx - x) + Math.abs(ny - y);
      });
      assert.ok(sides.every((side) => Number.isInteger(side) && side > 0));
      assert.equal(
        sides.reduce((sum, side) => sum + side, 0),
        2 * (across + deep),
      );
      const floor = floors.reduce((sum, [, , w, h]) => sum + w * h, 0);
      const area = corners.reduce((sum, [x, y], i) => {
        const [nx, ny] = corners[(i + 1) % corners.length];
        return sum + (x * ny - nx * y) / 2;
      }, 0);
      assert.equal(floor, Math.abs(area));
    }
});

test('Honeycomb Works shows every group and every item in 3D', async () => {
  const model = await modelOf('honeycomb-works');
  const count = (solids: readonly Solid[], shape: Solid['shape']) =>
    solids.filter((s) => s.shape === shape && s.color === '#f2b01e').length;
  for (const mode of ['frames', 'jars', 'recipe']) {
    const level = levelsOf('honeycomb-works', mode)[0];
    assert.ok(level, mode);
    const shape = mode === 'frames' ? 'cylinder' : 'sphere';
    const items = (a: number, b: number) =>
      count(model(level, { ...level.start, a, b }).solids, shape);
    // The bee has some parts in the same colour, so compare with no groups.
    const none = items(0, 0);
    for (const [a, b] of [
      [1, 1],
      [3, 4],
      [7, 8],
      [12, 12],
    ])
      assert.equal(items(a, b) - none, a * b, `${mode} ${a} × ${b}`);
  }
});

test('the library board in 3D prints the same data as the flat picture', async () => {
  const model = await modelOf('library-data-desk');
  for (const level of levelsOf('library-data-desk', 'interpret')) {
    const { goal } = level;
    const printed = words(model(level, level.start)).join('\n');
    for (const label of [goal.labelA, goal.labelB, goal.labelC])
      if (label) assert.ok(printed.includes(String(label)), level.id);
    if (goal.kind === 'bar') {
      for (const books of [goal.booksA, goal.booksB, goal.booksC])
        if (books) assert.ok(printed.includes(String(books)), level.id);
    } else
      assert.ok(printed.includes(`= ${String(goal.scale)} books`), level.id);
  }
});

test('the English games print the learner’s chosen words in 3D', async () => {
  for (const id of [
    'clue-lanterns',
    'story-bridge',
    'word-garden',
    'sentence-forge',
  ] as const) {
    const model = await modelOf(id);
    for (const level of allLevels(games[id]))
      for (const setup of [level.start, level.solution]) {
        const printed = words(model(level, setup));
        for (const control of games[id].controls(level, setup)) {
          if (control.kind !== 'choice') continue;
          const chosen = control.options.find(
            ({ value }) => value === setup[control.key],
          );
          assert.ok(chosen, `${level.id} ${control.key}`);
          assert.ok(
            printed.includes(chosen.label),
            `${level.id} should print “${chosen.label}”`,
          );
        }
      }
  }
});
