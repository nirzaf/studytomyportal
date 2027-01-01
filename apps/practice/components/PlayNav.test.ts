import { expect, test } from 'bun:test';
import { NAV_LINKS, currentLink } from './PlayNav';

test('the top navigation has no dead home link, and marks the section a learner is in', () => {
  expect(NAV_LINKS.map((link) => link.href)).not.toContain('/');
  expect(NAV_LINKS.map((link) => link.label)).toEqual([
    'Subjects',
    'Games',
    'Challenges',
    'My progress',
  ]);
  expect(currentLink('/games', '')).toBe('/games');
  expect(currentLink('/games/toy-parade', '')).toBe('/games');
  expect(currentLink('/learn', '')).toBeUndefined();
  expect(currentLink('/progress', '')).toBe('/progress');
  expect(currentLink('/', '#challenges')).toBe('/#challenges');
  expect(currentLink('/', '')).toBeUndefined();
  expect(currentLink('/gamesroom', '')).toBeUndefined();
});
