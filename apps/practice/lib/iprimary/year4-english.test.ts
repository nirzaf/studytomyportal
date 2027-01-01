import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from '../games';
import type { GameId } from '../games/ids';
import { everySetup } from '../../tests/game-settings';
import { loadGame } from '@/components/learning/games/load';
import { fileLearningRepository } from './files';

const YEAR_4_ENGLISH: readonly GameId[] = [
  'clue-lanterns',
  'story-bridge',
  'word-garden',
  'sentence-forge',
  'punctuation-post',
  'noticeboard-studio',
  'simile-studio',
  'spelling-harbour',
];

test('Year 4 English has eight game lessons with six checks each', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();

  const subjects = catalogue.subjectsForYear('year-4');
  assert.deepEqual(
    subjects.map((subject) => subject.id),
    ['maths', 'science', 'english'],
  );
  assert.equal(subjects[2]?.units.length, 8);

  const entries = catalogue
    .allLessons()
    .filter(
      (entry) => entry.yearId === 'year-4' && entry.subjectId === 'english',
    );
  assert.equal(entries.length, 8);
  for (const entry of entries) {
    assert.equal(entry.gradeLevel, 4, entry.lesson.id);
    // Built from the public iPrimary English strand structure only (no
    // Year 4 English book in Drive), so the mapping stays honest and no
    // objective codes are claimed.
    assert.equal(entry.lesson.mapping, 'needs_review', entry.lesson.id);
    assert.deepEqual(entry.objectiveCodes, [], entry.lesson.id);
    assert.ok(
      entry.lesson.blocks.some((block) => block.kind === 'game'),
      `${entry.lesson.id} has no game`,
    );
    const questions = entry.lesson.blocks
      .filter((block) => block.kind === 'practice')
      .flatMap((block) => block.questions);
    assert.equal(questions.length, 6, entry.lesson.id);
    assert.deepEqual(
      [...entry.lesson.requiredChecks].sort(),
      questions.map((question) => question.id).sort(),
      entry.lesson.id,
    );
  }
});

test('Year 4 English games meet the full bar: design, two endings, 3D model', async () => {
  for (const id of YEAR_4_ENGLISH) {
    const game = games[id];
    const loaded = await loadGame(id);
    assert.equal(loaded.game, game, id);
    assert.ok(game.design, `${id} has no design challenge`);
    assert.ok(game.compareEndings, `${id} has no compare endings`);
    assert.ok(loaded.model, `${id} has no 3D model`);
    assert.equal(game.levels.length, 8, id);
    assert.equal(game.reviews.length, 3, id);
    assert.equal(game.skills.length, 3, id);
    assert.equal(game.recap.length, 3, id);

    // Design challenge: start fails, solution and another setup pass,
    // guessing stays unlikely, and every design misconception is reachable.
    const design = game.design;
    assert.equal(game.evaluate(design, design.start).ok, false, id);
    assert.equal(game.evaluate(design, design.solution).ok, true, id);
    const designSetups = everySetup(game, design);
    const designAccepted = designSetups.filter(
      (setup) => game.evaluate(design, setup).ok,
    );
    assert.ok(designAccepted.length >= 2, `${id} design needs 2+ solutions`);
    assert.ok(
      designAccepted.length / designSetups.length <= 0.13,
      `${id} design guessing share`,
    );
    const designKeys = new Set(
      designSetups
        .map((setup) => game.evaluate(design, setup))
        .filter((verdict) => !verdict.ok)
        .map((verdict) => (verdict.ok ? '' : verdict.misconception)),
    );
    assert.deepEqual(
      [...designKeys].sort(),
      Object.keys(game.designMisconceptions ?? {}).sort(),
      `${id} design misconceptions`,
    );
    for (const setup of designSetups)
      assert.ok(game.describe(design, setup).length > 10, id);

    // Finale: at least two different valid endings, told apart by
    // isDifferent, with different success lines.
    const finale = game.levels[7];
    assert.ok(finale, id);
    assert.equal(finale.stage, 7, id);
    const accepted = everySetup(game, finale).filter(
      (setup) => game.evaluate(finale, setup).ok,
    );
    assert.ok(accepted.length >= 2, `${id} finale needs two endings`);
    const compare = game.compareEndings;
    const first = accepted[0];
    assert.ok(first, id);
    assert.equal(compare.isDifferent(first, first), false, id);
    const other = accepted.find((setup) => compare.isDifferent(first, setup));
    assert.ok(other, `${id} finale endings must differ`);
    if (game.successLine)
      assert.notEqual(
        game.successLine(finale, first),
        game.successLine(finale, other),
        `${id} ending success lines`,
      );

    // 3D model budgets across every level, start and solution.
    const model = loaded.model;
    for (const level of [...game.levels, ...game.reviews, game.bonus, design])
      for (const setup of [level.start, level.solution])
        for (const outcome of ['none', 'solved'] as const) {
          const { solids, lamps } = model({ level, setup, outcome });
          assert.ok(
            solids.length > 0 && solids.length <= 260,
            `${id} ${level.id} solids`,
          );
          assert.ok((lamps?.length ?? 0) <= 4, `${id} lamps`);
        }
  }
});
