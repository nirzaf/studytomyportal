import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { everySetup } from '../../tests/game-settings';
import { games } from './index';
import {
  allLevels,
  currentLevel,
  earnedBadges,
  levelById,
  newSession,
  reduce,
  sessionXp,
  skillStatus,
  type Action,
  type Session,
} from './engine';
import { decodeSave, emptySave, finishGame } from './save';
import type { GameDefinition } from './types';

const all = Object.values(games);

function play(game: GameDefinition, session: Session, ...actions: Action[]) {
  return actions.reduce(
    (state, action) => reduce(game, state, action),
    session,
  );
}
function solve(game: GameDefinition, session: Session): Session {
  const level = currentLevel(game, session);
  assert.ok(level);
  const set = Object.entries(level.solution).map(([key, value]): Action => ({
    type: 'set',
    key,
    value,
  }));
  return play(game, session, ...set, { type: 'test' });
}

for (const game of all) {
  test(`${game.id}: every reachable setup is judged, and guessing is unlikely to work`, () => {
    const used = new Set<string>();
    for (const level of allLevels(game)) {
      const controls = game.controls(level, level.start);
      assert.deepEqual(
        controls.map(({ key }) => key).sort(),
        Object.keys(level.start).sort(),
        `${level.id} controls`,
      );
      // The browser can only press options that exist, value for value.
      for (const control of controls)
        for (const setup of [level.start, level.solution]) {
          const value = setup[control.key];
          if (control.kind === 'choice')
            assert.ok(
              control.options.some((option) => option.value === value),
              `${level.id} ${control.key}: ${String(value)}`,
            );
          else
            assert.ok(
              typeof value === 'number' &&
                value >= control.min &&
                value <= control.max &&
                (value - control.min) % control.step === 0,
              `${level.id} ${control.key}: ${String(value)}`,
            );
        }
      assert.deepEqual(game.evaluate(level, level.solution), { ok: true });
      assert.equal(game.evaluate(level, level.start).ok, false, level.id);
      const setups = everySetup(game, level);
      let right = 0;
      for (const setup of setups) {
        const verdict = game.evaluate(level, setup);
        assert.ok(game.describe(level, setup).length > 10);
        if (verdict.ok) right += 1;
        else {
          used.add(verdict.misconception);
          assert.ok(
            Object.hasOwn(game.misconceptions, verdict.misconception),
            `${level.id}: ${verdict.misconception}`,
          );
        }
      }
      assert.ok(right / setups.length <= 0.13, `${level.id} ${right}`);
    }
    assert.deepEqual([...used].sort(), Object.keys(game.misconceptions).sort());
  });

  test(`${game.id}: covers every stage and gives each skill enough evidence`, () => {
    const levels = allLevels(game);
    assert.equal(new Set(levels.map(({ id }) => id)).size, levels.length);
    const stages = game.levels.map(({ stage }) => stage);
    assert.deepEqual(stages, [...stages].sort());
    assert.deepEqual([...new Set(stages)], [2, 3, 4, 5, 6, 7]);
    for (const { id } of game.skills) {
      assert.ok(
        game.levels.filter((l) => l.skill === id && l.stage >= 4).length >= 2,
      );
      assert.equal(game.reviews.filter((l) => l.skill === id).length, 1);
    }
  });

  test(`${game.id}: an independent run secures every skill and unlocks the bonus`, () => {
    let session = reduce(game, newSession, { type: 'start' });
    while (session.phase === 'play') {
      session = solve(game, session);
      assert.equal(session.outcome, 'solved');
      session = reduce(game, session, { type: 'next' });
    }
    assert.equal(session.phase, 'recap');
    assert.equal(sessionXp(session), game.levels.length * 30);
    assert.ok(earnedBadges(game, session).includes(game.badges.secure));
    session = reduce(game, session, { type: 'bonus' });
    assert.equal(currentLevel(game, session)?.id, game.bonus.id);
    session = reduce(game, solve(game, session), { type: 'next' });
    assert.equal(session.phase, 'recap');
    assert.equal(reduce(game, session, { type: 'bonus' }), session);
  });
}

const game = games['plank-bridge'];

test('every level name can be found on its own, apart from the title and other levels', () => {
  for (const game of all) {
    const names = [...game.levels, game.bonus].map((level) => level.name);
    for (const name of names) {
      const clashes = [game.title, 'Mission complete!', ...names].filter(
        (text) => text.includes(name),
      );
      assert.equal(
        clashes.length,
        1,
        `${game.id}: “${name}” matches ${clashes.join(', ')}`,
      );
    }
  }
});

test('repeating the same test is not counted again, and mistakes never cost points', () => {
  let session = play(game, newSession, { type: 'start' }, { type: 'test' });
  assert.equal(session.outcome, 'try-again');
  assert.equal(session.unsuccessful, 1);
  session = reduce(game, session, { type: 'test' });
  assert.equal(session.outcome, 'unchanged');
  assert.equal(session.unsuccessful, 1);
  assert.equal(sessionXp(session), 0);
  session = solve(game, session);
  assert.equal(sessionXp(session), 25);
  assert.equal(
    reduce(game, session, { type: 'set', key: 'cut', value: 2 }),
    session,
  );
});

test('a hint or mistake on a challenge adds one review before the final stage', () => {
  let session = reduce(game, newSession, { type: 'start' });
  while (currentLevel(game, session)?.stage !== 4)
    session = reduce(game, solve(game, session), { type: 'next' });
  session = solve(game, reduce(game, session, { type: 'hint' }));
  const review = session.queue.indexOf('pb-compare-review');
  assert.ok(review > 0);
  assert.equal(levelById(game, session.queue[review + 1]).stage, 7);
  assert.equal(skillStatus(game, session, 'compare'), 'growing');
  while (session.phase === 'play') {
    session = reduce(game, session, { type: 'next' });
    if (session.phase === 'play') session = solve(game, session);
  }
  assert.equal(
    session.queue.filter((id) => id === 'pb-compare-review').length,
    1,
  );
  assert.equal(skillStatus(game, session, 'compare'), 'secure');
});

test('unfinished skills are revised next time, and saved data is checked', () => {
  let session = reduce(game, newSession, { type: 'start' });
  while (session.phase === 'play') {
    if (currentLevel(game, session)?.skill === 'order')
      session = reduce(game, session, { type: 'hint' });
    session = reduce(game, solve(game, session), { type: 'next' });
  }
  const save = finishGame(game, emptySave, session);
  assert.deepEqual(save.revise, ['order']);
  assert.deepEqual(save.badges, [game.badges.finish]);
  assert.ok(
    reduce(game, newSession, {
      type: 'start',
      revise: save.revise,
    }).queue.includes('pb-order-review'),
  );
  assert.deepEqual(decodeSave(JSON.parse(JSON.stringify(save)), game), save);
  assert.deepEqual(decodeSave({ ...save, bestXp: -4, badges: ['x'] }, game), {
    ...save,
    bestXp: 0,
    badges: [],
  });
  assert.deepEqual(decodeSave('nonsense', game), emptySave);
});

test('Grade 6 domain audit matches exact specification counts (109,513 setups, 51 accepted)', () => {
  const expected: Record<string, number> = {
    'mosaic-ferry': 86_085,
    'moonlit-puppet-post': 2_004,
    'firefly-freight': 256,
    'rainline-radio': 21_168,
  };
  let grandTotal = 0;
  let totalAccepted = 0;

  for (const [id, wantCount] of Object.entries(expected)) {
    const g = games[id as keyof typeof games];
    let gameTotal = 0;
    for (const level of allLevels(g)) {
      const setups = everySetup(g, level);
      gameTotal += setups.length;
      const accepted = setups.filter((s) => g.evaluate(level, s).ok).length;
      totalAccepted += accepted;
      const wantAccepted =
        id === 'mosaic-ferry' && level.mode === 'rows' ? 2 : 1;
      assert.equal(accepted, wantAccepted, `${level.id} accepted count`);
    }
    assert.equal(gameTotal, wantCount, `${id} domain total`);
    grandTotal += gameTotal;
  }

  assert.equal(grandTotal, 109_513);
  assert.equal(totalAccepted, 51);
});

test('Grade 6 script edge cases and bonus finish count protection', () => {
  // Ferry L6: sideways fails with right numbers; turning gives 25 XP correction
  const ferry = games['mosaic-ferry'];
  const l6 = levelById(ferry, 'mosaic-ferry-l6');
  assert.deepEqual(
    ferry.evaluate(l6, {
      impressions: 10,
      area: 30,
      unit: 'cm2',
      dir: 'across',
    }),
    { ok: false, misconception: 'stamp-turn' },
  );
  // Ferry L8: portrait 3×4 fails only mounting requirement
  const l8 = levelById(ferry, 'mosaic-ferry-l8');
  assert.deepEqual(
    ferry.evaluate(l8, { width: 3, height: 4, cut: 14, saving: 2 }),
    { ok: false, misconception: 'reframe-portrait' },
  );
  // Radio L3 B–C 9 fails; L7 9 rpm fails; Bonus A–B 0 succeeds; L8 swapped fails
  const radio = games['rainline-radio'];
  assert.equal(
    radio.evaluate(levelById(radio, 'rainline-radio-l3'), {
      cut: 'BC',
      band: 9,
    }).ok,
    false,
  );
  assert.deepEqual(
    radio.evaluate(levelById(radio, 'rainline-radio-l7'), {
      dir: 'east',
      mins: 3,
      rate: 9,
    }),
    { ok: false, misconception: 'join-unweighted' },
  );
  assert.deepEqual(
    radio.evaluate(levelById(radio, 'rainline-radio-bonus'), {
      cut: 'AB',
      band: 0,
    }),
    { ok: true },
  );
  assert.deepEqual(
    radio.evaluate(levelById(radio, 'rainline-radio-l8'), {
      card: 'c1',
      today: 25,
      typical: 22,
      gap: 3,
    }),
    { ok: false, misconception: 'compare-swapped' },
  );
  // finishGame with countFinish: false preserves finishes while updating bestXp
  let session = reduce(ferry, newSession, { type: 'start' });
  while (session.phase === 'play') {
    session = reduce(ferry, solve(ferry, session), { type: 'next' });
  }
  const coreSave = finishGame(ferry, emptySave, session);
  assert.equal(coreSave.finishes, 1);
  assert.equal(coreSave.bestXp, 240);
  const afterBonus = reduce(
    ferry,
    solve(ferry, reduce(ferry, session, { type: 'bonus' })),
    { type: 'next' },
  );
  const bonusSave = finishGame(ferry, coreSave, afterBonus, {
    countFinish: false,
  });
  assert.equal(bonusSave.finishes, 1);
  assert.equal(bonusSave.bestXp, 270);
});

test('Grade 10 domain audit matches exact specification counts (11,884 setups, 115 accepted)', () => {
  const expected: Record<string, { setups: number; accepted: number }> = {
    'sugarwing-studio': { setups: 1_102, accepted: 15 },
    'city-in-a-drop': { setups: 758, accepted: 14 },
    'rain-graffiti-club': { setups: 2_232, accepted: 14 },
    'verb-foundry': { setups: 672, accepted: 13 },
    'tomorrow-has-two-doors': { setups: 448, accepted: 13 },
    'ten-shirt-derby': { setups: 3_332, accepted: 14 },
    'brass-menagerie': { setups: 2_736, accepted: 17 },
    'echo-shells': { setups: 604, accepted: 15 },
  };
  let grandTotal = 0;
  let totalAccepted = 0;

  for (const [id, want] of Object.entries(expected)) {
    const g = games[id as keyof typeof games];
    let gameTotal = 0;
    let gameAccepted = 0;
    for (const level of allLevels(g)) {
      const setups = everySetup(g, level);
      gameTotal += setups.length;
      const accepted = setups.filter((s) => g.evaluate(level, s).ok).length;
      gameAccepted += accepted;
      assert.ok(
        accepted / setups.length <= 0.13,
        `${level.id} accepted share ${accepted}/${setups.length}`,
      );
      if (g.successLine) {
        assert.equal(
          g.successLine(level, level.solution),
          level.success,
          `${level.id} successLine matches solution`,
        );
      }
    }
    assert.equal(gameTotal, want.setups, `${id} domain total`);
    assert.equal(gameAccepted, want.accepted, `${id} accepted total`);
    grandTotal += gameTotal;
    totalAccepted += gameAccepted;
  }

  assert.equal(grandTotal, 11_884);
  assert.equal(totalAccepted, 115);
});

test('Grade 10 Section 8 edge cases and compareEndings contracts', () => {
  // Sugarwing L3 rejects 14,135; L6 accepts both; L8 preserves curved stock
  const sw = games['sugarwing-studio'];
  assert.equal(
    sw.evaluate(levelById(sw, 'sugarwing-studio-l3'), {
      radius: '14',
      sweep: '135',
    }).ok,
    false,
  );
  assert.equal(
    sw.evaluate(levelById(sw, 'sugarwing-studio-l6'), {
      radius: '21',
      sweep: '180',
    }).ok,
    true,
  );
  assert.equal(
    sw.evaluate(levelById(sw, 'sugarwing-studio-l6'), {
      radius: '28',
      sweep: '135',
    }).ok,
    true,
  );
  assert.equal(
    sw.evaluate(levelById(sw, 'sugarwing-studio-l8'), {
      stop: 'flush',
      curved: 8,
      straight: 0,
    }).ok,
    true,
  );
  assert.equal(
    sw.evaluate(levelById(sw, 'sugarwing-studio-l8'), {
      stop: 'offset',
      curved: 8,
      straight: 4,
    }).ok,
    true,
  );

  // City in a Drop L6 rejects wheel 5 at zero; L8 rejects Gutter with 16,-2
  const cd = games['city-in-a-drop'];
  assert.equal(
    cd.evaluate(levelById(cd, 'city-in-a-drop-l6'), { wheel: '5', pin: 0 }).ok,
    false,
  );
  assert.equal(
    cd.evaluate(levelById(cd, 'city-in-a-drop-l8'), {
      route: 'gutter',
      lens: '4',
      pin: -2,
    }).ok,
    false,
  );

  // Rain Graffiti Club L8 rejects wet diagonal
  const rg = games['rain-graffiti-club'];
  assert.equal(
    rg.evaluate(levelById(rg, 'rain-graffiti-club-l8'), {
      stop: -1,
      side: 'high',
      clip: 'in',
      diagSide: 'above',
      diagClip: 'in',
    }).ok,
    false,
  );

  // Verb Foundry L8 rejects crossed pairs; L6 accepts bare lock
  const vf = games['verb-foundry'];
  assert.deepEqual(
    vf.evaluate(levelById(vf, 'verb-foundry-l8'), {
      op: 'pack',
      prefix: 'un',
      trade: 'paint',
      suffix: 'er',
    }),
    { ok: false, misconception: 'l8-crossed' },
  );
  assert.equal(
    vf.evaluate(levelById(vf, 'verb-foundry-l6'), {
      op: 'lock',
      prefix: 'bare',
    }).ok,
    true,
  );

  // Tomorrow Has Two Doors L6/L7 have no comma before if
  const td = games['tomorrow-has-two-doors'];
  assert.ok(
    !td
      .describe(levelById(td, 'tomorrow-has-two-doors-l6'), {
        plaque: 'lever',
        form: 'present',
        aux: 'will',
        dest: 'lobby',
      })
      .includes(', if'),
  );
  assert.ok(
    !td
      .describe(levelById(td, 'tomorrow-has-two-doors-l7'), {
        plaque: 'alphabet',
        form: 'past',
        aux: 'would',
        dest: 'inscription',
      })
      .includes(', if'),
  );

  // Ten-Shirt Derby L5 rejects O-18
  const ts = games['ten-shirt-derby'];
  assert.deepEqual(
    ts.evaluate(levelById(ts, 'ten-shirt-derby-l5'), {
      sub: 'O-18',
      dir: 'left',
      count: 2,
      flag: 2,
    }),
    { ok: false, misconception: 'l5-extra-n' },
  );

  // Brass Menagerie L8 (4,6,5) fails upper bar only
  const bm = games['brass-menagerie'];
  assert.deepEqual(
    bm.evaluate(levelById(bm, 'brass-menagerie-l8'), { ll: 4, lr: 6, ur: 5 }),
    { ok: false, misconception: 'upper-right' },
  );

  // Echo Shells L3 rejects matching tally in wrong positions
  const es = games['echo-shells'];
  assert.deepEqual(
    es.evaluate(levelById(es, 'echo-shells-l3'), {
      tl: 'Ss',
      tr: 'ss',
      bl: 'Ss',
      br: 'ss',
    }),
    { ok: false, misconception: 'l3-tally' },
  );
  assert.ok(es.compareEndings);
  assert.equal(
    es.compareEndings.isDifferent(
      { left: 'ss', right: 'SS', forecast: 4 },
      { left: 'ss', right: 'Ss', forecast: 2 },
    ),
    true,
  );
  assert.equal(
    es.compareEndings.isDifferent(
      { left: 'ss', right: 'SS', forecast: 4 },
      { left: 'ss', right: 'SS', forecast: 4 },
    ),
    false,
  );
});
