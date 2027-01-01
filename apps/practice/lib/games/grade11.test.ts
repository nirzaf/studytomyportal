import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from './index';
import { allLevels } from './engine';
import { startPractice } from './ending';
import type { GameDefinition, Level, Setup } from './types';

/*
 * Checks taken from section 8 of the Grade 11 game scripts: how many
 * settings each game can reach across its twelve scored scenarios, how
 * many pass, and that every start fails while every solution passes.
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
  'hollow-sea': { settings: 428, accepted: 15 },
  'afterimage-harbour': { settings: 1_636, accepted: 20 },
  'foldaway-sky': { settings: 4_688, accepted: 14 },
  'borrowed-minute': { settings: 384, accepted: 14 },
  'tandem-drift': { settings: 672, accepted: 14 },
  'parcel-zero': { settings: 928, accepted: 14 },
  'neon-ravine': { settings: 2_304, accepted: 14 },
  'hush-line': { settings: 2_331, accepted: 15 },
  'last-green-roof': { settings: 1_152, accepted: 14 },
} as const;

const skills = {
  'hollow-sea': ['basin', 'siphon', 'bank'],
  'afterimage-harbour': ['vertex', 'synchronise', 'factor'],
  'foldaway-sky': ['locate', 'refit', 'extend'],
  'borrowed-minute': ['frame', 'voice', 'twist'],
  'tandem-drift': ['timing', 'link', 'sequence'],
  'parcel-zero': ['narrow', 'qualify', 'defend'],
  'neon-ravine': ['span', 'cycle', 'synchronise'],
  'hush-line': ['gap', 'gain', 'signal'],
  'last-green-roof': ['link', 'transfer', 'restore'],
} as const;

for (const [id, expected] of Object.entries(audit)) {
  const game = games[id as keyof typeof audit];
  test(`${id}: reaches the scripted settings and accepts the scripted few`, () => {
    let settings = 0;
    let accepted = 0;
    const seen = new Set<string>();
    for (const level of allLevels(game)) {
      const setups = everySetup(game, level);
      settings += setups.length;
      for (const setup of setups) {
        const verdict = game.evaluate(level, setup);
        if (verdict.ok) accepted += 1;
        else seen.add(verdict.misconception);
      }
      assert.equal(
        game.evaluate(level, level.start).ok,
        false,
        `${level.id} start must fail`,
      );
      assert.equal(
        game.evaluate(level, level.solution).ok,
        true,
        `${level.id} solution must pass`,
      );
      assert.ok(
        game.describe(level, level.start).length > 20,
        `${level.id} needs a meaningful description`,
      );
    }
    assert.deepEqual({ settings, accepted }, expected);
    for (const key of Object.keys(game.misconceptions))
      assert.ok(seen.has(key), `${id} misconception ${key} is unreachable`);
  });
  test(`${id}: uses the scripted ids, stages and skill order`, () => {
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
    const order = skills[id as keyof typeof skills];
    assert.deepEqual(
      game.skills.map((skill) => skill.id),
      [...order],
    );
    assert.deepEqual(
      game.levels.slice(2).map((level) => level.skill),
      [...order, ...order],
    );
    assert.deepEqual(
      game.reviews.map((level) => level.skill),
      [...order],
    );
  });
  test(`${id}: finale has two endings with their own success lines`, () => {
    const finale = game.levels[7];
    const accepted = everySetup(game, finale).filter(
      (setup) => game.evaluate(finale, setup).ok,
    );
    assert.ok(accepted.length >= 2, `${id} finale needs two endings`);
    assert.ok(game.successLine, `${id} needs branch success lines`);
    const lines = new Set(
      accepted.map((setup) => game.successLine?.(finale, setup)),
    );
    assert.ok(lines.size >= 2, `${id} endings need distinct lines`);
  });
  test(`${id}: ending comparison starts from the other ending`, () => {
    const finale = game.levels[7];
    assert.ok(game.ending, `${id} needs an ending comparison`);
    const practice = startPractice(game, finale.solution);
    assert.ok(practice.first, `${id} first ending needs a name`);
    assert.notEqual(
      game.ending.name(finale, practice.setup),
      practice.first,
      `${id} practice copy must aim at the other ending`,
    );
    const reachable = everySetup(game, finale).filter(
      (setup) =>
        game.evaluate(finale, setup).ok &&
        game.ending?.name(finale, setup) !== practice.first,
    );
    assert.ok(reachable.length >= 1, `${id} other ending must be reachable`);
  });
}
