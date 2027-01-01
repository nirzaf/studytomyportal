import { createHash } from 'node:crypto';
import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAME_IDS } from './ids';

test('each game ships distinct WebP covers for both catalogue densities', () => {
  const seen = new Set<string>();
  for (const id of GAME_IDS) {
    for (const width of [480, 960]) {
      const name = id + (width === 480 ? '-480' : '') + '.webp';
      const image = readFileSync(
        new URL(
          '../../../../packages/game-player/covers/' + name,
          import.meta.url,
        ),
      );
      assert.equal(image.toString('ascii', 0, 4), 'RIFF', name);
      assert.equal(image.readUInt32LE(4) + 8, image.length, name);
      assert.equal(image.toString('ascii', 8, 12), 'WEBP', name);
      const hash = createHash('sha256').update(image).digest('hex');
      assert.ok(!seen.has(hash), 'Repeated cover for ' + name);
      seen.add(hash);
    }
  }
});
