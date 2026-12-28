import { describe, expect, it } from 'vitest';
import { START, finish, nextStop, statusOf, trainStep, type Train } from '@/lib/tour/route';
import { markSheet, readNumber } from '@/lib/tour/worksheet';

describe('learning path', () => {
  it('opens courses in order, and the certificate after one elective', () => {
    expect(['forces', 'floating', 'light', 'electricity', 'certificate'].map((stop) => statusOf(stop as 'forces', START))).toEqual(['open', 'locked', 'locked', 'locked', 'locked']);
    expect(finish(START, 'floating')).toBe(START);
    const one = finish(START, 'forces');
    expect(nextStop(one)).toBe('floating');
    const two = finish(one, 'floating');
    expect(statusOf('light', two)).toBe('open');
    expect(statusOf('electricity', two)).toBe('open');
    expect(statusOf('certificate', two)).toBe('locked');
    expect(nextStop(two), 'waits where the line splits').toBe('floating');
    const chosen = { ...two, branch: 'electricity' as const };
    expect(nextStop(chosen)).toBe('electricity');
    const three = finish(chosen, 'electricity');
    expect(statusOf('certificate', three)).toBe('finished');
    expect(nextStop(three)).toBe('certificate');
  });
});

describe('train', () => {
  const run = (dt: number) => {
    let train: Train = { at: 0, speed: 0 };
    let time = 0;
    let fastest = 0;
    let last = 0;
    while (train.at < 600 && time < 30) {
      const next = trainStep(train, 600, dt);
      expect(next.at).toBeGreaterThanOrEqual(train.at);
      last = train.speed;
      train = next;
      fastest = Math.max(fastest, train.speed);
      time += dt;
    }
    return { train, time, fastest, last };
  };

  it('picks up speed, brakes and stops exactly at the platform', () => {
    const { train, time, fastest, last } = run(1 / 60);
    expect(train).toEqual({ at: 600, speed: 0 });
    expect(fastest).toBeGreaterThan(150);
    expect(last).toBeLessThan(20);
    expect(time).toBeGreaterThan(3);
    expect(time).toBeLessThan(9);
  });

  it('takes about as long at half the frame rate', () => {
    expect(Math.abs(run(1 / 30).time - run(1 / 120).time)).toBeLessThan(0.6);
  });
});

describe('worksheet', () => {
  it('reads numbers the way people type them', () => {
    for (const text of ['0.9', ' 0.90 ', '0,9', '.9', '0.9 g/cm³', '0.9g/cm3', '0.9 g/cm^3']) expect(readNumber(text), text).toBeCloseTo(0.9, 10);
    for (const text of ['', 'nine', '0.9.1', '9/10', '1e3', '<b>0.9</b>', '0.9 kg']) expect(readNumber(text), text).toBeNull();
  });

  it('marks the choice and the number, and leaves the drawing for self-assessment', () => {
    expect(markSheet(2, '0.9')).toEqual({ choice: true, number: true, points: 4, outOf: 6 });
    expect(markSheet(0, '0,9')).toMatchObject({ choice: false, number: true, points: 2 });
    expect(markSheet(2, '0.904')).toMatchObject({ number: false });
    expect(markSheet(2, '1.1')).toMatchObject({ choice: true, number: false, points: 2 });
    expect(markSheet(null, '')).toMatchObject({ points: 0 });
  });
});
