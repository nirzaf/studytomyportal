import { expect, test } from 'bun:test';
import {
  fitWords,
  wrapWords,
} from '@studytomy/game-player/three-d/print-texture.ts';

const each = (line: string, size = 10) => line.length * size;

test('words wrap to the width and keep the breaks they were given', () => {
  expect(wrapWords('one two three', 80, each)).toEqual(['one two', 'three']);
  expect(wrapWords('one\ntwo', 800, each)).toEqual(['one', 'two']);
});

test('letters shrink until every line fits the sign', () => {
  const { size, lines } = fitWords('a long word here', 100, 60, 40, each);
  expect(lines.length * size * 1.18).toBeLessThanOrEqual(60);
  for (const line of lines) expect(each(line, size)).toBeLessThanOrEqual(100);
  expect(lines.join(' ')).toBe('a long word here');
});

test('a short label uses the largest letters allowed', () => {
  expect(fitWords('N', 100, 100, 40, each)).toEqual({ size: 40, lines: ['N'] });
});
