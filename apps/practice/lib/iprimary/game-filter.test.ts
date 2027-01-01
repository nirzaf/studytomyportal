import { beforeAll, expect, test } from 'bun:test';
import { fileLearningRepository } from './files';
import {
  filterGames,
  gameFilterHref,
  NO_FILTERS,
  parseGameFilters,
  yearHeading,
} from './game-filter';
import { gamePages, type GamePage } from './game-pages';

let pages: GamePage[] = [];
beforeAll(async () => {
  pages = gamePages(
    await fileLearningRepository('content/iprimary', 'public').load(),
  );
});

const found = (q: string, rest = {}) =>
  filterGames(pages, { ...NO_FILTERS, q, ...rest }).map((page) => page.gameId);

test('no filters keep every game in its usual order', () => {
  expect(filterGames(pages, NO_FILTERS)).toEqual(pages);
});

test('subject, year and syllabus narrow the games together', () => {
  const maths = filterGames(pages, {
    ...NO_FILTERS,
    subject: 'maths',
    year: 3,
  });
  expect(maths.length).toBeGreaterThan(0);
  for (const page of maths) {
    expect(page.subjectId).toBe('maths');
    expect(yearHeading(page)).toBe('Year 3');
  }
  const lanka = filterGames(pages, {
    ...NO_FILTERS,
    boards: ['sri-lanka-national'],
  });
  expect(lanka.length).toBeGreaterThan(0);
  expect(lanka.length).toBeLessThan(pages.length);
  for (const page of lanka) expect(page.boards).toContain('sri-lanka-national');
});

test('a search finds games by topic, and a typed year works as a filter', () => {
  expect(found('fractions')).toContain('potion-measures');
  expect(found('times tables')).toContain('honeycomb-works');
  expect(found('space')).toContain('orbit-station');
  expect(found('year 3 fractions')).toEqual(found('fractions', { year: 3 }));
  expect(found('year 3 fractions')).toContain('potion-measures');
});

test('a word that matches as typed never brings in a lookalike', () => {
  // “light” is one letter from “eight”.
  const light = found('light');
  expect(light.length).toBeGreaterThan(0);
  expect(light).not.toContain('honeycomb-works');
  expect(light.length).toBeLessThan(20);
});

test('everyday words and small spelling slips still find games', () => {
  for (const word of [
    'money',
    'grammar',
    'reading',
    'circles',
    'triangles',
    'electrisity',
    'fractoins',
  ])
    expect(found(word).length, word).toBeGreaterThan(0);
  expect(found('xyzzy')).toEqual([]);
});

test('a filter address reads back as the same filters', () => {
  const href = gameFilterHref({
    q: ' light & sound ',
    subject: 'science',
    year: 4,
    boards: ['sri-lanka-national'],
  });
  const params = Object.fromEntries(
    new URL(href, 'https://x.test').searchParams,
  );
  expect(params.syllabus).toBe('sri-lanka-national');
  expect(parseGameFilters(params)).toEqual({
    q: 'light & sound',
    subject: 'science',
    year: 4,
  });
  expect(gameFilterHref(NO_FILTERS)).toBe('/games');
});

test('an address with unknown filters shows every game', () => {
  for (const search of [
    { subject: 'cooking', year: '99' },
    { subject: ['maths'], year: '2.5', q: {} },
    { year: 'three' },
  ])
    expect(parseGameFilters(search)).toEqual({ q: '', subject: '', year: 0 });
});
