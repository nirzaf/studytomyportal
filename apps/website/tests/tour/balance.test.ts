import { describe, expect, it } from 'vitest';
import { EQUATIONS } from '@/content/tour/equations';
import { TILT_LIMIT, advice, equationText, relation, restingTilt, share, shareInto, solved, swingStep, take, weightOf, type Scale } from '@/lib/tour/balance';

const scale: Scale = { left: { boxes: 2, ones: 1 }, right: { boxes: 0, ones: 7 }, box: 3 };

describe('balance', () => {
  it('writes the equation it shows, including when it is not level', () => {
    expect(equationText(scale)).toBe('2x + 1 = 7');
    expect(equationText(take(scale, 'left', 'ones'))).toBe('2x < 7');
    expect(equationText(take(scale, 'right', 'ones'))).toBe('2x + 1 > 6');
    expect(equationText({ left: { boxes: 0, ones: 0 }, right: { boxes: 1, ones: 0 }, box: 3 })).toBe('0 < x');
  });

  it('solves 2x + 1 = 7 by doing the same to both sides', () => {
    let now = take(take(scale, 'left', 'ones'), 'right', 'ones');
    expect(equationText(now)).toBe('2x = 6');
    expect(solved(now)).toBe(false);
    expect(shareInto(now)).toBe(2);
    now = share(now);
    expect(equationText(now)).toBe('x = 3');
    expect(solved(now)).toBe(true);
    expect(advice(now)).toBe('One box balances 3.');
  });

  it('refuses to share when that would not help', () => {
    expect(shareInto(scale)).toBeNull();
    expect(share(scale)).toBe(scale);
    expect(shareInto(take(scale, 'left', 'ones'))).toBeNull();
  });

  it('never takes away something that is not there', () => {
    expect(take(scale, 'right', 'boxes')).toBe(scale);
  });

  it('is level at the start of every equation, and each one can be solved', () => {
    for (const start of EQUATIONS) {
      expect(relation(start)).toBe('=');
      let now = start;
      for (let i = 0; i < 40 && !solved(now); i += 1) {
        const shared = share(now);
        if (shared !== now) now = shared;
        else if (now.left.boxes && now.right.boxes) now = take(take(now, 'left', 'boxes'), 'right', 'boxes');
        else now = take(take(now, 'left', 'ones'), 'right', 'ones');
        expect(relation(now)).toBe('=');
      }
      expect(solved(now)).toBe(true);
      expect(weightOf(now.right, now.box) + weightOf(now.left, now.box)).toBe(2 * start.box);
    }
  });

  it('tips towards the heavier side, and further for a bigger difference', () => {
    expect(restingTilt(scale)).toBe(0);
    const one = restingTilt(take(scale, 'left', 'ones'));
    const two = restingTilt(take(take(scale, 'left', 'ones'), 'left', 'boxes'));
    expect(one).toBeGreaterThan(0);
    expect(two).toBeGreaterThan(one);
    expect(two).toBeLessThanOrEqual(TILT_LIMIT);
    expect(restingTilt(take(scale, 'right', 'ones'))).toBeCloseTo(-one, 10);
  });

  it('swings past its resting place, then settles there', () => {
    let swing = { angle: 0, speed: 0 };
    let furthest = 0;
    for (let t = 0; t < 8; t += 1 / 120) {
      swing = swingStep(swing, 6, 14, 1 / 120);
      furthest = Math.max(furthest, swing.angle);
    }
    expect(furthest).toBeGreaterThan(7);
    expect(furthest).toBeLessThanOrEqual(TILT_LIMIT);
    expect(swing.angle).toBeCloseTo(6, 1);
    expect(Math.abs(swing.speed)).toBeLessThan(0.1);
  });
});
