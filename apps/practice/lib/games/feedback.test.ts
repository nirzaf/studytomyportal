import { expect, test } from 'bun:test';
import { loadGame } from '@studytomy/game-player/load';
import { everySetup, forEachSetup } from '@/tests/game-settings';
import { allLevels } from './engine';
import { GAME_IDS, type GameId } from './ids';
import { sproutCm, sproutStation } from '@studytomy/game-engine/sprout-station';
import type { Setup } from './types';

/** The reply a learner gets after changing part of the right answer. */
async function reply(id: GameId, levelId: string, change: Setup) {
  const { game } = await loadGame(id);
  const level = allLevels(game).find((item) => item.id === levelId);
  if (!level) throw new Error(`No level ${levelId}`);
  const verdict = game.evaluate(level, { ...level.solution, ...change });
  return verdict.ok ? 'right' : game.misconceptions[verdict.misconception];
}

test('Noon Gate only suggests a new disc when a disc can work', async () => {
  const { game } = await loadGame('noon-gate');
  const rings = allLevels(game).filter((level) => level.mode === 'ring');
  expect(rings.length).toBeGreaterThan(3);
  for (const level of rings)
    for (const metal of ['Ash', 'Reed', 'Sun']) {
      const verdicts = Array.from({ length: 15 }, (_, i) =>
        game.evaluate(level, { ...level.solution, metal, n: i + 1 }),
      );
      const canWork = verdicts.some((verdict) => verdict.ok);
      for (const verdict of verdicts)
        if (!verdict.ok && !/Index$/.test(verdict.misconception))
          expect(verdict.misconception === 'metal').toBe(!canWork);
    }
});

test('a reply answers the choice that was made', async () => {
  const { game } = await loadGame('texture-trail');
  const bead = allLevels(game).find(
    (level) =>
      level.mode === 'describe' &&
      String(level.goal.objects).split(',').includes('bead'),
  )!;
  const key = ['a', 'b', 'c'][
    String(bead.goal.objects).split(',').indexOf('bead')
  ];
  expect(await reply('texture-trail', bead.id, { [key]: 'hard' })).toContain(
    'different test',
  );
  expect(await reply('texture-trail', bead.id, { [key]: 'dull' })).toContain(
    'Glass can be shiny',
  );

  const lunch = await loadGame('rainbow-lunchbox');
  const meal = allLevels(lunch.game).find((level) => 'meal' in level.solution)!;
  expect(await reply('rainbow-lunchbox', meal.id, { meal: 'skip' })).toContain(
    'With no meal',
  );

  const circuit = await loadGame('circuit-town');
  const home = allLevels(circuit.game).find((level) => level.mode === 'home')!;
  expect(await reply('circuit-town', home.id, { action: 'cord' })).toContain(
    'never the cable',
  );

  const garden = await loadGame('word-garden');
  const hopeless = allLevels(garden.game).find((level) =>
    garden.game
      .controls(level, level.solution)
      .some((control) => control.label === 'Antonym of hopeless'),
  )!;
  expect(await reply('word-garden', hopeless.id, { antonym: 'sad' })).toContain(
    'not the opposite',
  );
});

test('Coupling Yard names the arrow it talks about', async () => {
  expect(await reply('coupling-yard', 'coupling-yard-l1', { v: 1 })).toContain(
    'momentum arrow is too short',
  );
  expect(await reply('coupling-yard', 'coupling-yard-l1', { v: 5 })).toContain(
    'momentum arrow is too long',
  );
  expect(await reply('coupling-yard', 'coupling-yard-l1', { v: -3 })).toContain(
    'points the wrong way',
  );
});

test('a reply only names things that are in the learner’s own level', async () => {
  expect(
    await reply('salvage-lab', 'sv-guided', { s2: 'water' }),
  ).not.toContain('salt');
  for (const kit of ['funnel', 'sieve', 'dish'])
    expect(
      await reply('mixture-mission', 'mm-liquids-review', { kit }),
    ).not.toContain('sand');
  expect(
    await reply('library-data-desk', 'library-data-desk-l3', { total: 0 }),
  ).not.toContain('pictures');
  expect(
    await reply('quilt-quarters', 'y2fr-half-buttons', { each: 10 }),
  ).toContain('2 piles for a half');
  expect(
    await reply('growing-up-hollow', 'gu-match-review', { c: 'cow' }),
  ).toContain('different kind of animal');
  expect(
    await reply('growing-up-hollow', 'gu-match-review', { c: 'hen' }),
  ).toContain('webbed feet');
});

test('No light and dim light in the cave get different replies', async () => {
  const none = await reply('lighthouse-letter', 'll-cave', { colours: 'none' });
  const dim = await reply('lighthouse-letter', 'll-cave', { colours: 'dim' });
  expect(none).toContain('With no light');
  expect(dim).toContain('In dim light');
});

test('Market Change says that the missing number is wrong, not the total', async () => {
  const { game } = await loadGame('market-change');
  const levels = allLevels(game).filter((level) => 'missing' in level.solution);
  expect(levels.length).toBeGreaterThan(0);
  for (const level of levels) {
    const verdicts = everySetup(game, level).filter(
      (setup) =>
        Number(setup.missing) !== Number(level.goal.total) &&
        Number(setup.missing) !== Number(level.goal.wrongWay),
    );
    for (const setup of verdicts) {
      const verdict = game.evaluate(level, setup);
      expect(verdict.ok ? 'right' : verdict.misconception).toBe(
        Number(setup.missing) < Number(level.goal.total)
          ? 'missing-small'
          : 'missing-big',
      );
    }
  }
});

test('Brass Menagerie says which bar tips when there are two', async () => {
  expect(
    await reply('brass-menagerie', 'brass-menagerie-l5', { ll: 2 }),
  ).toContain('lower bar');
});

test('Sprout Station gives seedlings in shade the height its reply describes', () => {
  const level = sproutStation.levels.find((item) => item.mode === 'grow')!;
  const height = (light: string) =>
    sproutCm(level, { ...level.solution, light });
  expect(height('shady')).toBe(height('dark'));
  expect(height('shady')).toBeGreaterThan(height('bright'));
});

// One test per game, so a slow machine does not run out of time on them all.
for (const id of GAME_IDS)
  test(`${id}: every mistake on the design level has a written reply`, async () => {
    const { game } = await loadGame(id);
    const level = game.design;
    if (!level) return;
    const seen = new Set<string>();
    const distribution =
      id === 'glass-detective' ? new Map<string, number>() : undefined;
    const count = forEachSetup(game, level, (setup) => {
      const verdict = game.evaluate(level, setup);
      if (distribution) {
        const key = verdict.ok ? 'accepted' : verdict.misconception;
        distribution.set(key, (distribution.get(key) ?? 0) + 1);
      }
      if (verdict.ok || seen.has(verdict.misconception)) return;
      seen.add(verdict.misconception);
      const text =
        game.designMisconceptions?.[verdict.misconception] ??
        game.feedback?.(level, setup, verdict.misconception) ??
        game.misconceptions[verdict.misconception];
      expect(text, `${id}: ${verdict.misconception}`).toBeTruthy();
    });
    if (distribution) {
      // Independently compared all verdicts with exact checkpoint e40171e.
      expect(count).toBe(7_938_000);
      expect(Object.fromEntries(distribution)).toEqual({
        swap: 226800,
        length: 6168960,
        virtual: 233280,
        parallel: 46656,
        near: 466560,
        far: 419904,
        viewerHeight: 2584,
        park: 373248,
        accepted: 8,
      });
    }
  });

test('lazy feedback enumeration preserves every setting and its order', async () => {
  for (const id of [
    'circuit-town',
    'raincoat-workshop',
    'digit-lift-depot',
  ] as const) {
    const { game } = await loadGame(id);
    for (const level of allLevels(game)) {
      const visited: Setup[] = [];
      const count = forEachSetup(game, level, (s) => visited.push(s));
      expect(visited).toEqual(everySetup(game, level));
      expect(count).toBe(visited.length);
    }
  }
});
