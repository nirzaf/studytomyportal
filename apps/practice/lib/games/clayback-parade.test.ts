import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { model } from '@studytomy/game-player/scenes/clayback-parade.tsx';
import {
  allLevels,
  currentLevel,
  newSession,
  reduce,
  sessionXp,
  type Action,
  type Session,
} from './engine';
import { emptySave, finishGame } from './save';
import {
  birdOf,
  claybackParade as game,
  readings,
} from '@studytomy/game-engine/clayback-parade';
import type { Level, Setup } from './types';

/*
 * Checks from the quality requirements of The Clayback Parade script:
 * 1,776 settings across twelve scored scenes, 22 accepted, the named
 * rejections, every finale bird and the 3D budget.
 */

function everySetup(level: Level): Setup[] {
  let setups: Setup[] = [level.start];
  for (const control of game.controls(level, level.start)) {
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

const level = (short: string) =>
  allLevels(game).find(
    (item) => item.id === `clayback-parade-${short}`,
  ) as Level;
const judged = (short: string, setup: Setup) => {
  const item = level(short);
  return game.evaluate(item, { ...item.start, ...setup });
};
const passing = (short: string) =>
  everySetup(level(short))
    .filter((setup) => game.evaluate(level(short), setup).ok)
    .map((setup) => Object.values(setup).join(','));

test('reaches 1,776 settings and accepts 22, with at most 1/36 in any scene', () => {
  let settings = 0;
  let accepted = 0;
  const perScene: Record<string, [number, number]> = {};
  for (const item of allLevels(game)) {
    const setups = everySetup(item);
    const right = setups.filter(
      (setup) => game.evaluate(item, setup).ok,
    ).length;
    settings += setups.length;
    accepted += right;
    perScene[item.id.slice('clayback-parade-'.length)] = [setups.length, right];
    assert.ok(right / setups.length <= 1 / 36, `${item.id}: ${right}`);
  }
  assert.deepEqual({ settings, accepted }, { settings: 1_776, accepted: 22 });
  assert.deepEqual(perScene, {
    l1: [192, 1],
    l2: [36, 1],
    l3: [192, 1],
    l4: [36, 1],
    l5: [216, 2],
    l6: [192, 1],
    l7: [36, 1],
    l8: [216, 5],
    r1: [192, 1],
    r2: [36, 1],
    r3: [216, 3],
    bonus: [216, 4],
  });
});

test('uses the scripted level ids, stages, skills and rubbing / stride / mural modes', () => {
  assert.deepEqual(
    allLevels(game).map((item) => item.id),
    [
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `clayback-parade-l${n}`),
      'clayback-parade-r1',
      'clayback-parade-r2',
      'clayback-parade-r3',
      'clayback-parade-bonus',
    ],
  );
  assert.deepEqual(
    game.levels.map((item) => item.stage),
    [2, 3, 4, 4, 5, 5, 6, 7],
  );
  assert.deepEqual(
    game.reviews.map((item) => item.stage),
    [4, 4, 4],
  );
  assert.equal(game.bonus.stage, 8);
  assert.deepEqual(
    game.levels.slice(2).map((item) => item.skill),
    ['read', 'stride', 'compose', 'read', 'stride', 'compose'],
  );
  assert.deepEqual(
    game.reviews.map((item) => item.skill),
    ['read', 'stride', 'compose'],
  );
  assert.deepEqual(
    allLevels(game).map((item) => item.mode),
    [
      'rubbing',
      'stride',
      'rubbing',
      'stride',
      'mural',
      'rubbing',
      'stride',
      'mural',
      'rubbing',
      'stride',
      'mural',
      'mural',
    ],
  );
});

test('accepts exactly the scripted constructions', () => {
  assert.deepEqual(passing('l1'), ['4,40']);
  assert.deepEqual(passing('l2'), ['3,6']);
  assert.deepEqual(passing('l3'), ['6,40']);
  assert.deepEqual(passing('l4'), ['180,300']);
  assert.deepEqual(passing('l5').sort(), ['2,4,6', '2,5,5']);
  assert.deepEqual(passing('l6'), ['5,60']);
  assert.deepEqual(passing('l7'), ['2,4']);
  assert.deepEqual(passing('l8').sort(), [
    '3,5,4',
    '3,6,3',
    '4,4,4',
    '4,5,3',
    '4,6,2',
  ]);
  assert.deepEqual(passing('r1'), ['4,70']);
  assert.deepEqual(passing('r2'), ['3,2']);
  assert.deepEqual(passing('r3').sort(), ['4,2,6', '4,3,5', '5,2,5']);
  assert.deepEqual(passing('bonus').sort(), [
    '5,1,6',
    '5,2,5',
    '6,1,5',
    '6,2,4',
  ]);
});

test('rejects every start with its scripted feedback', () => {
  const expected: Record<string, string> = {
    l1: 'clay-l1-two',
    l2: 'clay-l2-faint',
    l3: 'clay-l3-eight',
    l4: 'clay-l4-weak',
    l5: 'clay-l5-tip',
    l6: 'clay-l6-fifty',
    l7: 'clay-l7-equal',
    l8: 'clay-l8-five',
    r1: 'clay-r1-small',
    r2: 'clay-r2-fewer',
    r3: 'clay-r3-centre',
    bonus: 'bank-1',
  };
  for (const [short, misconception] of Object.entries(expected))
    assert.deepEqual(judged(short, {}), { ok: false, misconception }, short);
});

test('checks the rack first: any mural with eleven or thirteen plates fails', () => {
  for (const short of ['l5', 'l8', 'r3', 'bonus']) {
    const item = level(short);
    for (const setup of everySetup(item)) {
      const used = Number(setup.a1) + Number(setup.a2) + Number(setup.a3);
      if (used === 11)
        assert.deepEqual(game.evaluate(item, setup), {
          ok: false,
          misconception: 'rack-left',
        });
      if (used === 13)
        assert.deepEqual(game.evaluate(item, setup), {
          ok: false,
          misconception: 'rack-over',
        });
    }
  }
});

test('named edge cases from the script', () => {
  // L8 (4, 4, 4) sits exactly on 30, 45 and 60 Pa, and both limits count.
  assert.deepEqual(
    readings(level('l8'), { a1: 4, a2: 4, a3: 4 }).map((r) => r.pressure),
    [30, 45, 60],
  );
  assert.deepEqual(judged('l8', { a1: 4, a2: 4, a3: 4 }), { ok: true });
  // Five scales on the right wing gives 48 Pa.
  assert.deepEqual(judged('l8', { a1: 3, a2: 4, a3: 5 }), {
    ok: false,
    misconception: 'clay-l8-five',
  });
  // Rubbings: area is checked before pressure; the raised scales never count.
  assert.deepEqual(judged('l3', { area: 7, pressure: 40 }), {
    ok: false,
    misconception: 'count-contact',
  });
  assert.deepEqual(judged('l1', { area: 4, pressure: 50 }), {
    ok: false,
    misconception: 'share-force',
  });
  // A second bank print with equal fans has twice the pressure.
  assert.deepEqual(judged('l7', { a1: 3, a2: 3 }), {
    ok: false,
    misconception: 'clay-l7-equal',
  });
  // Stride prints are checked in walking order.
  assert.deepEqual(judged('l4', { f1: 120, f2: 300 }), {
    ok: false,
    misconception: 'faint-1',
  });
  assert.deepEqual(judged('l2', { a1: 3, a2: 5 }), {
    ok: false,
    misconception: 'spread-2',
  });
  // Bonus: one bank or both outer banks taking a print.
  assert.deepEqual(judged('bonus', { a1: 3, a2: 6, a3: 3 }), {
    ok: false,
    misconception: 'clay-bonus-outer',
  });
  assert.deepEqual(judged('bonus', { a1: 5, a2: 3, a3: 4 }), {
    ok: false,
    misconception: 'faint-2',
  });
  // Review 3: a crowded centre stream is too faint.
  assert.deepEqual(judged('r3', { a1: 5, a2: 3, a3: 4 }), {
    ok: false,
    misconception: 'spread-3',
  });
});

test('every L8 route makes its own bird, success line and ending name', () => {
  const l8 = level('l8');
  const routes: [Setup, string, string][] = [
    [{ a1: 3, a2: 5, a3: 4 }, 'kingfisher', 'Diving kingfisher'],
    [{ a1: 3, a2: 6, a3: 3 }, 'kite', 'Gliding kite'],
    [{ a1: 4, a2: 4, a3: 4 }, 'kite', 'Gliding kite'],
    [{ a1: 4, a2: 5, a3: 3 }, 'heron', 'Turning heron'],
    [{ a1: 4, a2: 6, a3: 2 }, 'heron', 'Turning heron'],
  ];
  for (const [setup, bird, name] of routes) {
    assert.deepEqual(game.evaluate(l8, setup), { ok: true });
    assert.equal(birdOf(setup), bird);
    assert.equal(game.ending?.name(l8, setup), name);
    const line = game.successFor?.(l8, setup) ?? '';
    assert.match(line, new RegExp(bird === 'kite' ? 'kite' : bird));
    assert.match(line, /size of your footprints/);
  }
  assert.deepEqual(game.ending?.alternate({ a1: 4, a2: 6, a3: 2 }), {
    a1: 4,
    a2: 6,
    a3: 2,
  });
  assert.match(game.ending?.question ?? '', /different bird/);
});

test('successFor gives each tail its line and keeps the default elsewhere', () => {
  const l5 = level('l5');
  assert.match(game.successFor?.(l5, { a1: 2, a2: 4, a3: 6 }) ?? '', /fans/);
  assert.match(game.successFor?.(l5, { a1: 2, a2: 5, a3: 5 }) ?? '', /spiral/);
  for (const item of allLevels(game).filter(
    (entry) => !/-(l5|l8)$/.test(entry.id),
  ))
    assert.equal(game.successFor?.(item, item.solution), item.success);
});

test('descriptions speak units in words and name raised scales', () => {
  const text = game.describe(level('l3'), level('l3').start);
  assert.match(text, /Two of them are raised/);
  assert.match(text, /square metres/);
  assert.match(text, /pascals/);
  assert.doesNotMatch(text, /\bPa\b|\bN\b|m²/);
  const mural = game.describe(level('bonus'), level('bonus').start);
  assert.match(mural, /must stay blank, at or below 36 pascals/);
});

// Each solid is one draw call; keep every scene light enough for an older phone.
test('every 3D scene stays within its budget and uses valid solids', () => {
  for (const item of allLevels(game))
    for (const [setup, outcome] of [
      [item.start, 'none'],
      [item.start, 'try-again'],
      [item.solution, 'solved'],
    ] as const) {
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
  // Every reachable setting, tested or not, and every L8 bird.
  for (const item of allLevels(game))
    for (const setup of everySetup(item))
      for (const outcome of ['none', 'try-again'] as const)
        assert.ok(
          model({ level: item, setup, outcome }).solids.length <= 260,
          `${item.id} ${JSON.stringify(setup)}`,
        );
  for (const setup of passing('l8').map((text) => {
    const [a1, a2, a3] = text.split(',').map(Number);
    return { a1, a2, a3 };
  })) {
    const scene = model({ level: level('l8'), setup, outcome: 'solved' });
    assert.ok(scene.solids.length <= 260);
  }
});

test('a replayed bonus leaves the saved finish count unchanged and adds its own XP', () => {
  const play = (session: Session, ...actions: Action[]) =>
    actions.reduce((state, action) => reduce(game, state, action), session);
  const solve = (session: Session) => {
    const item = currentLevel(game, session) as Level;
    return play(
      session,
      ...Object.entries(item.solution).map(([key, value]): Action => ({
        type: 'set',
        key,
        value,
      })),
      { type: 'test' },
      { type: 'next' },
    );
  };
  let session = reduce(game, newSession, { type: 'start' });
  while (session.phase === 'play') session = solve(session);
  const first = finishGame(game, emptySave, session);
  assert.equal(first.finishes, 1);
  assert.equal(first.bestXp, 240);
  session = solve(reduce(game, session, { type: 'bonus' }));
  const after = finishGame(game, first, session, { countFinish: false });
  assert.equal(after.finishes, 1);
  assert.equal(after.bestXp, sessionXp(session));
  assert.equal(after.bestXp, 270);
});
