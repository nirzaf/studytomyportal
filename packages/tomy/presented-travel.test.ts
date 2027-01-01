import { expect, test } from 'bun:test';
import { nextPresentedTime } from './presented-travel';

test('travel keeps native speed for regular frames and never runs backwards', () => {
  expect(nextPresentedTime(100, 16.7, 500)).toBeCloseTo(116.7);
  expect(nextPresentedTime(100, 33, 500)).toBe(133);
  expect(nextPresentedTime(100, -1, 500)).toBe(100);
});

test('a missed paint cannot consume a journey and the real end is exact', () => {
  expect(nextPresentedTime(100, 333, 500)).toBe(148);
  expect(nextPresentedTime(489, 30, 500)).toBe(500);
});
