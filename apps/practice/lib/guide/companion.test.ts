import { poseAt as basePose, responsePose } from '../../packages/tomy/pose';
import { expect, test } from 'bun:test';
import { clearance } from '../../packages/tomy/clearance';
import { expression, practiceLink } from '../../packages/tomy/core';
import { sentences, localVoice } from '../../packages/tomy/speech';

test('keep the avatar away from controls and a full-height activity', () => {
  const home = { left: 12, top: 460, width: 70, height: 70 };
  expect(clearance(home, [], 320, 560)).toEqual({ x: 0, y: 0 });
  expect(clearance(home, [{ ...home, top: 475 }], 320, 560)).toEqual({
    x: 0,
    y: -63,
  });
  expect(clearance(home, [{ ...home, top: 0, height: 560 }], 320, 560)).toEqual(
    { x: 226, y: 0 },
  );
  expect(
    clearance(home, [{ left: 33, top: 0, width: 254, height: 560 }], 320, 560),
  ).toEqual({ x: 0, y: 0, crowded: true });
});
test('a reader prefers British device voices and refuses remote speech', () => {
  const voices = [
    { localService: false, lang: 'en-GB' },
    { localService: true, lang: 'en-US' },
    { localService: true, lang: 'en-GB' },
  ] as SpeechSynthesisVoice[];
  expect(localVoice(voices.slice(0, 1))).toBeUndefined();
  expect(localVoice(voices)).toBe(voices[2]);
  expect(localVoice(voices.slice(0, 2))).toBe(voices[1]);
  const lines = sentences(
    'Start with 0.5 kg. What changes? ' + 'One more step '.repeat(65),
  );
  expect(lines.slice(0, 2)).toEqual(['Start with 0.5 kg.', 'What changes?']);
  expect(lines.every((line) => line.length < 190)).toBeTrue();
});
test('expressions respond to loading, results and inactivity without exposing an unverified destination', () => {
  expect(expression({ loading: true, talking: true })).toBe('thinking');
  expect(expression({ idleMs: 24000 })).toBe('waiting');
  expect(expression({ idleMs: 64000 })).toBe('resting');
  expect(expression({ mistake: true })).toBe('encouraging');
  expect(() => practiceLink('prototype' as 'fractions')).toThrow();
});

test('gestures acknowledge the moment, then settle without changing the still poses', () => {
  for (const mood of ['wave', 'celebrate'] as const) {
    expect(responsePose(mood, 96, 0.2, {})).toEqual(basePose(mood, 0.2));
    expect(responsePose(mood, 96, 2, {})).toEqual(basePose('listen', 96));
    expect(responsePose(mood, 96, 2, { still: true })).toEqual(
      basePose(mood, 96, { still: true }),
    );
  }
  expect(responsePose('encourage', 5, 0.25, {}).bob).toBeLessThan(
    basePose('encourage', 5).bob,
  );
  expect(responsePose('point', 9, 0, { dir: -1 }).armL).toBeLessThan(
    responsePose('point', 9, 0.5, { dir: -1 }).armL,
  );
  expect(responsePose('talk', 5, 0.3, {})).toEqual(basePose('talk', 5));
});
