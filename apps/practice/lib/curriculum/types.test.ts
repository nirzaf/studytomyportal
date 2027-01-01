import assert from 'node:assert/strict';
import { test } from 'bun:test';

import {
  curriculumManifest,
  isLessonId,
  isRegisteredObjectiveId,
  requiredObjectiveIds,
  validateCurriculumManifest,
} from './manifest';

test('registers all requested lesson, unit, strand, and objective identities', () => {
  assert.equal(curriculumManifest.strands.length, 8);
  assert.equal(curriculumManifest.units.length, 16);
  assert.equal(curriculumManifest.lessons.length, 48);
  assert.equal(requiredObjectiveIds.length, 147);
  assert.equal(new Set(requiredObjectiveIds).size, 147);
  assert.equal(curriculumManifest.officialCoverage, 'unverified');
  assert.equal(curriculumManifest.coverageProof, null);
});

test('accepts only registered lesson and objective IDs', () => {
  assert.equal(isLessonId('L35'), true);
  assert.equal(isLessonId('L49'), false);
  assert.equal(isLessonId(null), false);
  assert.equal(isRegisteredObjectiveId('L35-F'), true);
  assert.equal(isRegisteredObjectiveId('L01-F'), false);
  assert.equal(isRegisteredObjectiveId('L49-A'), false);
  assert.equal(isRegisteredObjectiveId(null), false);
});

test('does not remove a requested objective when its mapping is an extension', () => {
  const extensionTaggedManifest = {
    ...curriculumManifest,
    lessons: curriculumManifest.lessons.map((lesson) => ({
      ...lesson,
      references: lesson.references.map((reference) => ({
        ...reference,
        status: 'requested-extension' as const,
      })),
    })),
  };

  assert.equal(
    extensionTaggedManifest.lessons.flatMap((lesson) => lesson.objectiveIds)
      .length,
    147,
  );
  assert.equal(
    validateCurriculumManifest(extensionTaggedManifest).some(
      (issue) => issue.code === 'objective-inventory',
    ),
    false,
  );
});

test('rejects verified coverage without a complete authorised inventory mapping', () => {
  const incompleteProof = {
    ...curriculumManifest,
    officialCoverage: 'verified' as const,
    coverageProof: {
      sourceId: 'AUTHORISED_YEAR5' as const,
      edition: 'Authorised Year 5 inventory',
      inventoryCodes: ['Y5.NUMBER.001'],
      mappings: [],
      reviewedOn: '2026-12-06',
    },
  };

  const issueCodes = validateCurriculumManifest(incompleteProof).map(
    (issue) => issue.code,
  );
  assert.ok(issueCodes.includes('unmapped-inventory-code'));
  assert.equal(
    curriculumManifest.sources.some(
      (source) => source.id === 'AUTHORISED_YEAR5',
    ),
    false,
  );
});
