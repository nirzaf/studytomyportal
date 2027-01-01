import { expect, test } from 'bun:test';
import { contrast, deepen } from '@studytomy/game-player/contrast.ts';

test('contrast matches the published ends of the scale', () => {
  expect(contrast('#000', '#ffffff')).toBeCloseTo(21, 5);
  expect(contrast('#ffffff', '#ffffff')).toBe(1);
  // #767676 is the lightest grey that passes 4.5 to 1 on white.
  expect(contrast('#767676', '#ffffff')).toBeGreaterThanOrEqual(4.5);
  expect(contrast('#777777', '#ffffff')).toBeLessThan(4.5);
});

test('deepen darkens only colours that small words cannot be read on', () => {
  for (const colour of ['#ff6b5e', '#2ec4b6', '#ffb020', '#ffffff'])
    expect(contrast(deepen(colour), '#ffffff')).toBeGreaterThanOrEqual(4.5);
  expect(deepen('#172b3a')).toBe('#172b3a');
  // Pale words already stand out on a dark label, and gradients stay as given.
  expect(deepen('#ffb020', '#172b3a')).toBe('#ffb020');
  expect(deepen('url(#sky)')).toBe('url(#sky)');
});
