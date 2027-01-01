import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { curriculumManifest } from './curriculum/manifest';
import {
  isUnitId,
  parseLessonSearch,
  parsePracticeSearch,
  resolveLegacyHomeRedirect,
  resolveLegacySlug,
} from './routes';

test('parseLessonSearch validates scene bounds, view aliases, and autostart', () => {
  assert.deepEqual(parseLessonSearch({}), {
    scene: 1,
    view: 'lesson',
    autostart: false,
  });
  assert.deepEqual(
    parseLessonSearch({ scene: '6', view: 'video', autostart: '1' }),
    {
      scene: 6,
      view: 'lesson',
      autostart: true,
    },
  );
  assert.deepEqual(parseLessonSearch({ scene: '4', view: 'lab' }), {
    scene: 4,
    view: 'practice',
    autostart: false,
  });
  assert.deepEqual(parseLessonSearch({ scene: '99', view: 'practice' }), {
    scene: 1,
    view: 'practice',
    autostart: false,
  });
});

test('parsePracticeSearch validates guided/independent/mastery modes', () => {
  assert.deepEqual(parsePracticeSearch({}), { mode: 'guided' });
  assert.deepEqual(parsePracticeSearch({ mode: 'mastery' }), {
    mode: 'mastery',
  });
  assert.deepEqual(parsePracticeSearch({ mode: 'invalid' }), {
    mode: 'guided',
  });
});

test('all 13 manifest legacy aliases and home legacy redirects resolve accurately', () => {
  const aliases = Object.entries(curriculumManifest.legacyAliases);
  assert.equal(aliases.length, 13);
  for (const [slug, target] of aliases) {
    assert.equal(resolveLegacySlug(slug), target);
  }
  assert.equal(resolveLegacySlug('unknown-topic'), null);
  assert.equal(isUnitId('U01'), true);
  assert.equal(isUnitId('U17'), false);

  assert.deepEqual(
    resolveLegacyHomeRedirect({ lesson: 'angles-and-protractors', scene: '5' }),
    {
      to: '/lesson/$lessonId',
      lessonId: 'L35',
      search: { scene: 5 },
    },
  );
  assert.deepEqual(resolveLegacyHomeRedirect({ view: 'lab' }), {
    to: '/practice/$lessonId',
    lessonId: 'L35',
    search: {},
  });
  assert.equal(resolveLegacyHomeRedirect({}), null);
});
