import { beforeAll, expect, test } from 'bun:test';
import { describe as describeTopics } from '../src/server/topics.server';
import {
  activities,
  didYouMean,
  distance,
  findActivities,
  groups,
  newestGames,
  parseQuery,
  variety,
  type Activity,
} from './discover';
import { GAME_IDS } from './games/ids';
import { fileLearningRepository } from './iprimary/files';

let rows: Activity[] = [];
beforeAll(async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();
  rows = activities(describeTopics(catalogue));
});

const titles = (q: string, filters = {}) =>
  findActivities(rows, { q, ...filters }).map((a) => a.title);

test('a typed year becomes a filter, and small words are ignored', () => {
  expect(parseQuery('How do plants grow in Year 1?')).toEqual({
    q: 'how do plants grow in',
    year: 'Year 1',
    terms: ['plants', 'grow'],
  });
  expect(parseQuery('grade 5 fractions').year).toBe('Year 5');
  const found = findActivities(rows, { q: 'year 1 plants' });
  expect(found.length).toBeGreaterThan(0);
  expect(found.every((a) => a.year === 'Year 1')).toBe(true);
  expect(titles('what are the fractions')).toContain(
    'Equivalent fractions and simplest form',
  );
});

test('the best title match comes first', () => {
  expect(titles('fractions')[0]).toMatch(/fractions/i);
  expect(titles('the lighthouse letter')[0]).toBe('The Lighthouse Letter');
  expect(titles('skykeepers')[0]).toMatch(/^Skykeepers/);
});

test('games are found by their story, skills and level names', () => {
  expect(titles('periscope')).toContain('Lightkeepers: The Reflection Rescue');
  expect(titles('spinner')).toContain('Pip’s Moving Toy Parade');
  expect(titles('sundial')).toContain(
    'Skykeepers: Restore the Solar Observatory',
  );
});

test('everyday words, plurals and spelling slips still find the right things', () => {
  expect(titles('space').length).toBeGreaterThan(0);
  expect(titles('pushes and pulls')).toContain('Pip’s Moving Toy Parade');
  expect(titles('magnet').sort()).toEqual(titles('magnets').sort());
  expect(titles('electrcity').length).toBeGreaterThan(0);
  expect(titles('skeleten').length).toBeGreaterThan(0);
  expect(distance('magnits', 'magnets')).toBe(1);
  expect(distance('form', 'from')).toBe(1);
  expect(distance('cat', 'elephant')).toBeGreaterThan(2);
});

test('short words and numbers are matched exactly, so “cat” never finds “cats” by accident', () => {
  for (const a of findActivities(rows, { q: 'year 4' }))
    expect(a.year).toBe('Year 4');
  expect(titles('zzzz')).toEqual([]);
});

test('a near miss suggests a search that has results', () => {
  expect(titles('elektrisiti')).toEqual([]);
  expect(didYouMean(rows, 'elektrisiti')).toBe('electricity');
  expect(didYouMean(rows, 'lighthuose')).toBe('lighthouse');
  expect(didYouMean(rows, 'fractions')).toBeNull();
  expect(didYouMean(rows, 'qqqqqq')).toBeNull();
});

test('every game can be found, and the newest game is listed first', () => {
  const games = newestGames(rows);
  expect(games).toHaveLength(GAME_IDS.length);
  expect(games[0].game).toBe(GAME_IDS[GAME_IDS.length - 1]);
  for (const game of games) expect(titles(game.title)[0]).toBe(game.title);
});

test('a varied list takes one item from each group in turn', () => {
  const picked = variety(['a1', 'a2', 'b1', 'c1', 'c2'], (s) => s[0], 4);
  expect(picked).toEqual(['a1', 'b1', 'c1', 'a2']);
});

test('discovery filters and groups support Edexcel, Cambridge, and Sri Lankan National Syllabus', () => {
  const sriLankaGames = findActivities(rows, {
    board: 'Sri Lankan National Syllabus',
    type: 'Game',
  });
  const cambridgeGames = findActivities(rows, {
    board: 'Cambridge',
    type: 'Game',
  });
  const combinedGames = findActivities(rows, {
    board: 'cambridge-primary,sri-lanka-national',
    type: 'Game',
  });

  expect(sriLankaGames).toHaveLength(103);
  expect(cambridgeGames).toHaveLength(57);
  expect(combinedGames).toHaveLength(108);
  expect(combinedGames.some((g) => g.title === 'Twin Sample Studio')).toBe(
    false,
  );
  expect(
    findActivities(rows, { board: 'edexcel-iprimary', type: 'Game' }).some(
      (g) => g.title === 'Twin Sample Studio',
    ),
  ).toBe(true);
  expect(titles('sri lankan').length).toBeGreaterThan(0);
  expect(parseQuery('grade 10 logarithms').year).toBe('Year 10');

  const collections = groups(rows);
  expect(
    collections.get('/discover/board-edexcel')?.items.length,
  ).toBeGreaterThan(0);
  expect(
    collections.get('/discover/board-cambridge')?.items.length,
  ).toBeGreaterThan(0);
  expect(
    collections.get('/discover/board-sri-lankan-national-syllabus')?.title,
  ).toBe('Sri Lankan National Syllabus maths and science activities');
  expect(
    collections.get('/discover/subject-english')?.items.length,
  ).toBeGreaterThan(0);
  expect(collections.get('/discover/year-6')?.items.length).toBeGreaterThan(0);
});
