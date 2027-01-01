import { expect, test } from 'bun:test';
import { loadGame } from '@/components/learning/games/load';
import { everySetup } from '@/tests/game-settings';
import { allLevels } from './engine';
import { GAME_IDS } from './ids';
import { agree, fullStop, start } from './words';

/** Sentences that a screen reader would stumble over. */
const FAULTS: readonly (readonly [string, RegExp])[] = [
  ['a gap in the data', /undefined|NaN|\[object/],
  ['a long decimal', /\d\.\d{4,}/],
  ['a letter in small print, unlike the picture', /\((?!g\))[a-z]\)/],
  ['a sentence without a capital', /[a-z)]\. (?!labels|tape|paper)[a-z]/],
  [
    'a missing full stop',
    /(?:[a-z)]|[^.!?…][”’]) (?:Mabel the|Pippa checks|Polly checks)/,
  ],
  ['“the same size than”', /same size than/],
  ['“with wrapped”', /with wrapped/],
  ['“bluebells is”', /\b(?:bluebells|ladybirds|earthworms|frogs|bats) is\b/i],
  ['“a the”', /\b(?:a|an|the) (?:a|an|the|it|no|neither) /],
  ['a new sentence after a comma', /, (?:The|That|This|It) /],
  ['two marks together', /,[;.,]|\.,|;\./],
  ['a first word without a capital', /^[a-z]/],
  [
    '“woodlouse are”',
    /\b(?:woodlouse|dormouse|frog|crab|robin|hedgehog) are\b/i,
  ],
  ['“one identical tray”', /\bone identical\b/],
  ['“goes it has”', /goes it has/],
  ['“a boat … are”', /\b(?:a|an) [\w -]+ are loaded/],
  [
    'a verb that does not agree',
    /\b(?:one remain|leaves goes|spines (?:loses|stores|helps)|space under the leaf \w+s)\b/i,
  ],
  [
    'words left out',
    /lamp on off|equal the wheel|goes centre|ml of wooden|tray is a /,
  ],
  ['a time written 14·00', /\d\d·\d\d/],
  ['a name in small letters', /\b(?:mina|tom|mabel|pippa|polly) /],
];

test('every spoken description reads as whole sentences', async () => {
  const found = new Set<string>();
  for (const id of GAME_IDS) {
    const { game } = await loadGame(id);
    for (const level of [
      ...allLevels(game),
      ...(game.design ? [game.design] : []),
    ]) {
      const setups = everySetup(game, level);
      const step = Math.max(1, Math.floor(setups.length / 400));
      for (let i = 0; i < setups.length; i += step) {
        const text = agree(game.describe(level, setups[i]));
        for (const [name, pattern] of FAULTS)
          // A punctuation level reads out the learner's own wrong marks.
          if (
            pattern.test(text) &&
            !(id === 'punctuation-post' && name.includes('comma'))
          )
            found.add(`${level.id}: ${name}`);
      }
    }
  }
  expect([...found]).toEqual([]);
}, 60_000);

test('a sentence keeps its own mark and gets one if it has none', () => {
  expect(fullStop('Tea in the hall')).toBe('Tea in the hall.');
  expect(fullStop('Ready?')).toBe('Ready?');
  expect(fullStop('She said, “Go!”')).toBe('She said, “Go!”');
  expect(start('three owls')).toBe('Three owls');
});

test('half past ten puts the short hand between ten and eleven', async () => {
  const { game } = await loadGame('festival-grounds');
  const level = allLevels(game).find((l) => 'minute' in l.solution)!;
  const read = (hour: number, minute: number) =>
    game.describe(level, { ...level.solution, hour, minute });
  expect(read(10, 30)).toContain('between 10 and 11');
  expect(read(12, 30)).toContain('between 12 and 1');
  expect(read(10, 0)).toContain('points at 10');
});

test('a slope of a third is read as a fraction', async () => {
  const { game } = await loadGame('meridian-relay');
  const bonus = allLevels(game).find((l) => l.id === 'meridian-relay-bonus')!;
  expect(game.describe(bonus, bonus.solution)).toContain('y = −x/3 + 2');
});

test('a clear puppet has no shadow to measure', async () => {
  const { game } = await loadGame('lightkeepers');
  const level = allLevels(game).find((l) => l.id === 'lk-shadows-review')!;
  const read = (material: string) =>
    game.describe(level, { ...level.solution, material });
  expect(read('clear')).toContain('almost no shadow');
  expect(read('clear')).not.toContain('cm tall');
  expect(read('opaque')).toContain('64 cm tall');
  expect(read('opaque')).toContain('40 cm ball');
});

test('a letter doubled in the wrong place is not told to double', async () => {
  const { game } = await loadGame('spelling-harbour');
  const level = allLevels(game).find((l) => l.id === 'spelling-harbour-l7')!;
  for (const a of ['grabed', 'grabbedd']) {
    const verdict = game.evaluate(level, { ...level.solution, a });
    const reply = verdict.ok ? '' : game.misconceptions[verdict.misconception];
    expect(reply).toContain('Check the doubled letter');
    expect(reply).not.toContain('needs a double');
  }
});

test('a quilt never has more coloured patches than patches', async () => {
  const { game } = await loadGame('quilt-quarters');
  const level = allLevels(game).find((l) => l.mode === 'shape')!;
  const text = game.describe(level, { ...level.solution, parts: 5, shaded: 6 });
  expect(text).toContain('5 equal patches. 5 of them are coloured');
});

test('a polar night is not called an arc', async () => {
  const { game } = await loadGame('season-wheel');
  const level = allLevels(game).find((l) => l.mode === 'daylight')!;
  const read = (sunPath: string) =>
    game.describe(level, { ...level.solution, sunPath });
  expect(read('never-rises')).toStartWith('The Sun never rises at all, ');
  expect(read('low')).toStartWith('The Sun follows a low arc, ');
});

test('a shadow that misses is on neither the Earth nor the Moon', async () => {
  const { game } = await loadGame('moon-dial');
  const level = allLevels(game).find((l) => 'receiver' in l.solution)!;
  expect(
    game.describe(level, { ...level.solution, receiver: 'neither' }),
  ).toContain('on neither the Earth nor the Moon');
});

test('a tray cannot be frozen and very hot at once', async () => {
  const { game } = await loadGame('sprout-station');
  for (const level of allLevels(game).filter((l) => l.mode === 'germinate')) {
    const water = game
      .controls(level, level.solution)
      .find((c) => c.key === 'water')!;
    expect(JSON.stringify(water)).not.toMatch(/frozen|\bice\b/i);
    const verdict = game.evaluate(level, { ...level.solution, water: 'drops' });
    expect(verdict.ok ? '' : verdict.misconception).toBe('too-dry-seed');
  }
});

test('a tape is read aloud only when a tape is drawn', async () => {
  const { game } = await loadGame('garden-of-discovery');
  const level = allLevels(game).find((l) => l.id === 'gd-tree')!;
  const read = (tool: string) =>
    game.describe(level, { ...level.solution, tool });
  expect(read('tape')).toContain('The tape reads 28 cm');
  expect(read('scales')).not.toContain('tape');
});

test('comparing two lamps does not speak of money paid', async () => {
  const { game } = await loadGame('market-change');
  const find = (id: string) => allLevels(game).find((l) => l.id === id)!;
  const lamps = find('mc-price-difference');
  expect(game.describe(lamps, lamps.solution)).toContain('the other costs 72');
  expect(game.describe(lamps, lamps.solution)).not.toMatch(/paid|change/i);
  const reply = game.feedback!(lamps, lamps.solution, 'change-added');
  expect(reply).toContain('cost of both lamps');
  expect(reply).not.toMatch(/paid/);
  const change = find('mc-change-from-20');
  expect(game.describe(change, change.solution)).toContain('20 QAR was paid');
  expect(game.feedback!(change, change.solution, 'change-added')).toContain(
    'price plus paid',
  );
});
