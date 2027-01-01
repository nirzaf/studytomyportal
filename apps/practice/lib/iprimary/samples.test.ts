import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { test } from 'bun:test';
import { games } from '../games';
import { GAME_IDS } from '../games/ids';
import { fileLearningRepository } from './files';

const samples = [
  ['year-4', 'maths', 'fractions', 'y4-compare-fractions'],
  ['year-4', 'science', 'states-of-matter', 'y4-water-states'],
  ['year-5', 'maths', 'angles', 'y5-measuring-angles'],
  ['year-5', 'science', 'plant-adaptations', 'y5-plant-adaptations'],
  ['year-5', 'science', 'forces', 'y5-friction'],
] as const;

test('each sample is discoverable and has a game, narration and practice formats', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const played = new Set<string>();
  for (const [yearId, subjectId, unitId, lessonId] of samples) {
    const lesson = catalogue.findLesson({
      yearId,
      subjectId,
      unitId,
      lessonId,
    });
    assert.ok(lesson, lessonId);
    assert.equal(lesson.mapping, 'needs_review');
    assert.equal(lesson.curriculumRef, undefined);
    assert.ok(lesson.objectives.length >= 2);
    const vocabulary = lesson.blocks.filter(
      (block) => block.kind === 'vocabulary',
    );
    assert.ok(vocabulary.flatMap((block) => block.terms).length >= 3);
    assert.ok(
      lesson.blocks.some(
        (block) => block.kind === 'worked_example' && block.steps.length >= 2,
      ),
    );
    const practice = lesson.blocks
      .filter((block) => block.kind === 'practice')
      .flatMap((block) => block.questions);
    assert.ok(practice.length >= 5);
    assert.deepEqual(
      new Set(practice.map((q) => q.kind)),
      new Set([
        'multiple_choice',
        'true_false',
        'fill_blank',
        'matching',
        'ordering',
      ]),
    );
    assert.ok(!lesson.blocks.some((block) => block.kind === 'video'));
    const game = lesson.blocks.find((block) => block.kind === 'game');
    assert.ok(game, lessonId);
    assert.equal(game.title, games[game.gameId].title);
    played.add(game.gameId);
    assert.ok(lesson.narration.recordedAudio);
    const info = await stat(`public${lesson.narration.recordedAudio}`);
    assert.ok(info.size > 100 && info.size < 5_000_000, lessonId);
  }
  assert.equal(played.size, samples.length);
});

test('every game belongs to one lesson and replaces its video', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const played: string[] = [];
  for (const { lesson } of catalogue.allLessons())
    for (const block of lesson.blocks) {
      if (block.kind !== 'game') continue;
      played.push(block.gameId);
      assert.equal(block.title, games[block.gameId].title, lesson.id);
      assert.ok(!lesson.blocks.some((item) => item.kind === 'video'));
      assert.ok(lesson.blocks.some((item) => item.kind === 'practice'));
    }
  assert.deepEqual(played.toSorted(), [...GAME_IDS].sort());
});

test('Year 5 Science leads with plant adaptations and preserves friction progress identifiers', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const science = catalogue
    .subjectsForYear('year-5')
    .find((subject) => subject.id === 'science');
  assert.equal(science?.units[0]?.id, 'plant-adaptations');
  assert.ok(science?.units.some((unit) => unit.id === 'forces'));
  const recap = catalogue.findLesson({
    yearId: 'year-5',
    subjectId: 'science',
    unitId: 'forces',
    lessonId: 'y5-friction',
  });
  assert.ok(recap);
  assert.ok(recap.title.includes('prior-learning recap'));
  assert.equal(recap.contentVersion, 1);
  assert.equal(recap.assessmentVersion, 1);
  assert.deepEqual(recap.requiredChecks, [
    'friction-direction',
    'ramp-height',
    'read-distance',
    'test-roles',
    'test-sequence',
  ]);
  const newLesson = science?.units[0].lessons[0];
  assert.equal(
    newLesson?.blocks.filter((block) => block.kind === 'worked_example').length,
    2,
  );
});
