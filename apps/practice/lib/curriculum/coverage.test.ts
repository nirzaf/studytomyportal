import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { curriculumManifest, validateCurriculumManifest } from './manifest';
import { unitLoaders } from './registry';
import { validateLessonDefinition, validatePrerequisiteDag } from './validate';
import { ensureAllGenerators, hasGenerator } from '../practice/registry';

test('complete Grade 5 Edexcel curriculum covers 8 strands, 16 units, 48 lessons, 147 objectives, 432 scenes, 21 assessments, and 13 aliases', async () => {
  await ensureAllGenerators();

  assert.equal(curriculumManifest.officialCoverage, 'unverified');
  assert.equal(curriculumManifest.coverageProof, null);
  assert.equal(curriculumManifest.locale, 'en-GB');
  assert.equal(curriculumManifest.strands.length, 8);
  assert.equal(curriculumManifest.units.length, 16);
  assert.equal(curriculumManifest.lessons.length, 48);
  assert.equal(curriculumManifest.assessments.length, 21);
  assert.equal(Object.keys(curriculumManifest.legacyAliases).length, 13);

  assert.deepEqual(validateCurriculumManifest(curriculumManifest), []);

  const loadedLessons = [];
  for (const unit of curriculumManifest.units) {
    const mod = await unitLoaders[unit.id]();
    loadedLessons.push(...mod.lessons);
  }
  assert.equal(loadedLessons.length, 48);

  let totalScenes = 0;
  const seenObjectives = new Set<string>();
  for (const lesson of loadedLessons) {
    totalScenes += lesson.scenes.length;
    for (const obj of lesson.objectives) {
      seenObjectives.add(obj.id);
      assert.equal(
        hasGenerator(obj.generatorId),
        true,
        `Missing generator ${obj.generatorId}`,
      );
    }
    assert.deepEqual(
      validateLessonDefinition(lesson, { checkGenerators: true }),
      [],
    );
  }

  assert.equal(totalScenes, 432);
  assert.equal(seenObjectives.size, 147);
  assert.deepEqual(
    validatePrerequisiteDag(curriculumManifest, loadedLessons),
    [],
  );

  const unitSlotObjectives = new Set(
    curriculumManifest.assessments
      .filter((a) => a.kind === 'unit')
      .flatMap((a) => a.slots.map((s) => s.objectiveId)),
  );
  assert.equal(unitSlotObjectives.size, 147);
  for (const objId of seenObjectives) {
    assert.equal(
      unitSlotObjectives.has(objId as never),
      true,
      `Orphan objective ${objId}`,
    );
  }
});
