import assert from 'node:assert/strict';
import { test } from 'bun:test';

import { curriculumManifest } from './manifest';
import { createCurriculumRegistry, type UnitLoaderMap } from './registry';
import type { LessonDefinition, UnitId } from './types';
import { validateLessonDefinition, validatePrerequisiteDag } from './validate';

function createFixtureLoaders(): {
  loaders: UnitLoaderMap;
  loadedUnits: UnitId[];
} {
  const loadedUnits: UnitId[] = [];
  const makeStubLesson = (id: 'L01' | 'L04'): LessonDefinition => ({
    id,
    unitId: id === 'L01' ? 'U01' : 'U02',
    title: `Stub ${id}`,
    shortDescription: `Stub ${id}`,
    prerequisiteLessonIds: [],
    instructionalMs: 360000,
    practiceMinutes: 10,
    objectiveIds: [
      `${id}-A`,
      `${id}-B`,
      `${id}-C`,
    ] as LessonDefinition['objectiveIds'],
    references: curriculumManifest.lessons.find((l) => l.id === id)!.references,
    contentVersion: '1.0.0',
    objectives: [],
    vocabulary: [{ term: 'digit', definition: '0 to 9' }],
    scenes: [] as unknown as LessonDefinition['scenes'],
    cues: [],
    gates: [],
    workedExamples: [],
    practiceGeneratorIds: [],
    manipulatives: [],
    misconceptions: [],
    transcript: [{ kind: 'paragraph', text: 'Transcript' }],
    extensionNotes: [],
  });

  const loaders = {
    U01: async () => {
      loadedUnits.push('U01');
      return { lessons: [makeStubLesson('L01')] };
    },
    U02: async () => {
      loadedUnits.push('U02');
      return { lessons: [makeStubLesson('L04')] };
    },
    U03: async () => ({ lessons: [] }),
    U04: async () => ({ lessons: [] }),
    U05: async () => ({ lessons: [] }),
    U06: async () => ({ lessons: [] }),
    U07: async () => ({ lessons: [] }),
    U08: async () => ({ lessons: [] }),
    U09: async () => ({ lessons: [] }),
    U10: async () => ({ lessons: [] }),
    U11: async () => ({ lessons: [] }),
    U12: async () => ({ lessons: [] }),
    U13: async () => ({ lessons: [] }),
    U14: async () => ({ lessons: [] }),
    U15: async () => ({ lessons: [] }),
    U16: async () => ({ lessons: [] }),
  } satisfies UnitLoaderMap;

  return { loaders, loadedUnits };
}

test('curriculum registry lazy-loads a single unit and isolates summaries', async () => {
  const { loaders, loadedUnits } = createFixtureLoaders();
  const registry = createCurriculumRegistry(curriculumManifest, loaders);

  // Summary lookup must not trigger unit loading
  const summary = registry.getLessonSummary('L01');
  assert.equal(summary?.id, 'L01');
  assert.equal(registry.getLessonSummary('L99'), null);
  assert.deepEqual(loadedUnits, []);

  // Loading L01 loads only U01
  const l01 = await registry.getLesson('L01');
  assert.equal(l01.id, 'L01');
  assert.deepEqual(loadedUnits, ['U01']);

  // Unknown lesson rejects
  await assert.rejects(
    () => registry.getLesson('L99' as unknown as 'L01'),
    RangeError,
  );
});

test('prerequisite DAG rejects cycles and missing generators are flagged', () => {
  const cyclicManifest = {
    ...curriculumManifest,
    lessons: curriculumManifest.lessons.map((l) =>
      l.id === 'L01'
        ? { ...l, prerequisiteLessonIds: ['L02'] as const }
        : l.id === 'L02'
          ? { ...l, prerequisiteLessonIds: ['L01'] as const }
          : l,
    ),
  };
  const dagIssues = validatePrerequisiteDag(cyclicManifest);
  assert.ok(dagIssues.some((i) => i.code === 'prerequisite-cycle'));

  // An unregistered ID keeps the assertion independent of test execution order.
  const l01Summary = curriculumManifest.lessons[0];
  const missingGenerator =
    'L01-A.unregistered-test' as LessonDefinition['practiceGeneratorIds'][number];
  const emptyL01: LessonDefinition = {
    ...l01Summary,
    contentVersion: '1.0.0',
    objectives: [
      {
        id: 'L01-A',
        text: 'Read a numeral',
        references: l01Summary.references,
        prerequisiteIds: [],
        generatorId: missingGenerator,
        masteryRule: {
          kind: 'rolling',
          windowSize: 5,
          requiredCorrect: 4,
          minimumSessions: 2,
          requiresAppliedSuccess: true,
        },
        misconceptionIds: ['m1'],
        releaseRequired: true,
      },
    ],
    vocabulary: [{ term: 'numeral', definition: 'symbol for a number' }],
    scenes: [] as unknown as LessonDefinition['scenes'],
    cues: [],
    gates: [],
    workedExamples: [],
    practiceGeneratorIds: [missingGenerator],
    manipulatives: [],
    misconceptions: [
      {
        id: 'm1',
        objectiveId: 'L01-A',
        wrongReasoning: 'omit zero',
        correction: 'keep zero placeholder',
      },
    ],
    transcript: [{ kind: 'paragraph', text: 't' }],
    extensionNotes: [],
  };
  const issues = validateLessonDefinition(emptyL01, { checkGenerators: true });
  assert.ok(issues.some((i) => i.code === 'missing-generator'));
});
