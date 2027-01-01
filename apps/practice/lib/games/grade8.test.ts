import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from './index';
import { allLevels } from './engine';
import type { GameDefinition, Level, Setup } from './types';

/*
 * Checks taken from the quality requirements of the Grade 8 game scripts:
 * how many settings each game can reach, how many pass, that every start
 * fails, that each authored solution passes, and that no single scene
 * accepts more than 13% of its settings.
 */

function everySetup(game: GameDefinition, level: Level): Setup[] {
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

const audit = {
  'lantern-arcade': { settings: 14_544, accepted: 13 },
  'windseed-park': { settings: 6_040, accepted: 12 },
  'courtyard-press': { settings: 1_816, accepted: 14 },
  'robot-games': { settings: 1_080, accepted: 12 },
  'floating-gallery': { settings: 4_120, accepted: 17 },
  'moon-dial': { settings: 992, accepted: 14 },
} as const;

test('Lantern Arcade reads two-digit bead counts and the transition to hundreds aloud', () => {
  const game = games['lantern-arcade'];
  const level = game.levels[5];
  for (const [beads, words] of [
    [59, 'fifty-nine'],
    [60, 'sixty'],
    [64, 'sixty-four'],
    [66, 'sixty-six'],
    [99, 'ninety-nine'],
    [100, 'one hundred'],
    [144, 'one hundred and forty-four'],
  ] as const) {
    const caption = game.describe(level, { ...level.solution, beads });
    assert.ok(caption.includes(`The reel holds ${words} beads.`), caption);
  }
  assert.ok(
    game
      .describe(game.bonus, game.bonus.solution)
      .includes('a box of sixty-five beads'),
  );
});

for (const [id, expected] of Object.entries(audit)) {
  const game = games[id as keyof typeof audit];
  test(`${id}: reaches the scripted number of settings and accepts the scripted few`, () => {
    let settings = 0;
    let accepted = 0;
    for (const level of allLevels(game)) {
      const setups = everySetup(game, level);
      const passing = setups.filter(
        (setup) => game.evaluate(level, setup).ok,
      ).length;
      assert.ok(
        passing / setups.length <= 0.13,
        `${level.id} accepts ${passing} of ${setups.length} settings`,
      );
      settings += setups.length;
      accepted += passing;
    }
    assert.deepEqual({ settings, accepted }, expected);
  });
  test(`${id}: uses the scripted level ids and stages`, () => {
    assert.deepEqual(
      allLevels(game).map((level) => level.id),
      [
        ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `${id}-l${n}`),
        `${id}-r1`,
        `${id}-r2`,
        `${id}-r3`,
        `${id}-bonus`,
      ],
    );
    assert.deepEqual(
      game.levels.map((level) => level.stage),
      [2, 3, 4, 4, 5, 5, 6, 7],
    );
    assert.deepEqual(
      game.reviews.map((level) => level.stage),
      [4, 4, 4],
    );
    assert.equal(game.bonus.stage, 8);
  });
  test(`${id}: every start fails and every authored solution passes`, () => {
    for (const level of allLevels(game)) {
      assert.equal(
        game.evaluate(level, level.start).ok,
        false,
        `${level.id} start should fail`,
      );
      assert.equal(
        game.evaluate(level, { ...level.start, ...level.solution }).ok,
        true,
        `${level.id} solution should pass`,
      );
    }
  });
  test(`${id}: reviews cover the three skills in order`, () => {
    assert.deepEqual(
      game.reviews.map((level) => level.skill),
      game.skills.map((skill) => skill.id),
    );
  });
}
