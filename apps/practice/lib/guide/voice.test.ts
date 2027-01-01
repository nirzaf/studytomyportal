import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'bun:test';
import {
  ensureAllGenerators,
  getRegisteredGenerators,
  registerGenerator,
} from '../practice/registry';
import { games } from '../games';
import {
  FULL_HINT_GAMES,
  UNRECORDED_GAMES,
  recordedLevels,
  tomyLines,
} from '../../scripts/tomy-lines';
import { CLIPS } from './clips.generated';
import { greetLine } from './copy';
import { clipName, clipUrl, spokenForm } from '@studytomy/tomy/voice';

test('a stand-in question generator never changes the recorded lines', async () => {
  await ensureAllGenerators();
  const real = getRegisteredGenerators()[0];
  const before = await tomyLines();
  registerGenerator({
    ...real,
    generate: (context) => ({
      ...real.generate(context),
      hints: ['Stand-in one.', 'Stand-in two.'],
    }),
  });
  try {
    assert.deepEqual(await tomyLines(), before);
  } finally {
    registerGenerator(real);
  }
});

test('each recorded message maps to one MP3 and the browser index is current', async () => {
  const names = (await tomyLines()).map(clipName).sort();
  assert.equal(new Set(names).size, names.length);
  assert.deepEqual(CLIPS.split(' '), names);
  const files = new Set(
    readdirSync(new URL('../../public/audio/tomy/', import.meta.url)),
  );
  for (const name of names) assert.ok(files.has(`${name}.mp3`), name);
  assert.equal(clipUrl(greetLine('young')), '/audio/tomy/3542fc0e.mp3');
});

test('every game (including Grade 9) records core, review and bonus hints', async () => {
  const lines = new Set(await tomyLines());
  for (const game of Object.values(games)) {
    const levels = recordedLevels(game);
    if (UNRECORDED_GAMES.has(game.id)) {
      // Not recorded yet: Tomy reads these hints with the device voice.
      assert.deepEqual(levels, [], game.id);
      continue;
    }
    assert.deepEqual(levels, [...game.levels, ...game.reviews, game.bonus]);
    for (const level of levels)
      for (const hint of level.hints) assert.ok(lines.has(hint), hint);
  }
  assert.equal(FULL_HINT_GAMES.size, 7);
  for (const id of FULL_HINT_GAMES) assert.ok(id in games, id);
  assert.equal(UNRECORDED_GAMES.size, 48);
  assert.ok(UNRECORDED_GAMES.has('aurora-switchworks'));
  assert.ok(UNRECORDED_GAMES.has('slipstream-station'));
  assert.ok(UNRECORDED_GAMES.has('microbe-commons'));
  assert.ok(UNRECORDED_GAMES.has('digit-lift-depot'));
  assert.ok(UNRECORDED_GAMES.has('meridian-relay'));
  assert.ok(UNRECORDED_GAMES.has('twin-sample-studio'));
  assert.ok(
    !CLIPS.split(' ').includes(
      clipName(games['meridian-relay'].levels[0].hints[0]),
    ),
  );
  for (const id of UNRECORDED_GAMES) assert.ok(id in games, id);
});

test('recordings and local speech pronounce Tomy and maths prompts aloud', () => {
  assert.equal(
    spokenForm(greetLine('young')),
    "Hi! I'm Tommy. Tap me for help.",
  );
  assert.equal(
    spokenForm('Preserve C₇H₁₆.'),
    'Preserve seven carbon atoms and sixteen hydrogen atoms.',
  );
  assert.equal(spokenForm('3 × 4 = 12'), '3 times 4 equals 12');
  assert.equal(spokenForm('1 cm or 2 cm?'), '1 centimetre or 2 centimetres?');
  assert.equal(spokenForm('3/4 of 8'), '3 quarters of 8');
  assert.equal(spokenForm('7/25'), '7 twenty-fifths');
  assert.equal(spokenForm('from m to cm'), 'from metres to centimetres');
});
