import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { GAME_IDS } from '../games/ids';
import { PRACTICE_ORIGIN, publicGameUrls } from './discovery';
import { fileLearningRepository } from './files';

test('the public addresses list the Games index and one page for every game', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  const urls = publicGameUrls(catalogue);
  assert.equal(urls[0], PRACTICE_ORIGIN + '/games');
  assert.equal(urls.length, GAME_IDS.length + 1);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.includes(PRACTICE_ORIGIN + '/games/toy-parade'));
  assert.ok(urls.every((url) => !url.includes('/learn')));
});
