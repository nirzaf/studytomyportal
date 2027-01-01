import { describe, expect, test } from 'bun:test';
import { TAPE_PEEL_MS, tapeMotion } from '@/packages/tomy/tape';

describe("Tomy's mute tape", () => {
  test('a new or restored figure starts in the saved state, without peeling', () => {
    expect(tapeMotion(true)(true, false, 100)).toBe(0);
    expect(tapeMotion(false)(false, false, 100)).toBe(1);
  });

  test('applies immediately and peels over a single short interval', () => {
    const frame = tapeMotion();
    expect(frame(true, false, 0)).toBe(0);
    expect(frame(false, false, 20)).toBe(0);
    const first = frame(false, false, 20 + TAPE_PEEL_MS / 4);
    const second = frame(false, false, 20 + TAPE_PEEL_MS / 2);
    expect(first).toBeGreaterThan(0);
    expect(second).toBeGreaterThan(first);
    expect(second).toBeLessThan(1);
    expect(frame(false, false, 20 + TAPE_PEEL_MS)).toBe(1);
    expect(frame(false, false, 100000)).toBe(1);
  });

  test('a quick re-mute cancels a peel, and a later unmute starts fresh', () => {
    const frame = tapeMotion(true);
    expect(frame(false, false, 20)).toBe(0);
    expect(frame(false, false, 130)).toBeGreaterThan(0);
    expect(frame(true, false, 131)).toBe(0);
    expect(frame(true, false, 10000)).toBe(0);
    expect(frame(false, false, 10001)).toBe(0);
    expect(frame(false, false, 10001 + TAPE_PEEL_MS)).toBe(1);
  });

  test('reduced motion removes it immediately and cancels an in-flight peel', () => {
    const frame = tapeMotion(true);
    expect(frame(false, true, 100)).toBe(1);
    expect(frame(true, true, 101)).toBe(0);
    expect(frame(false, false, 102)).toBe(0);
    expect(frame(false, true, 103)).toBe(1);
    expect(frame(false, false, 104)).toBe(1);
  });
});
