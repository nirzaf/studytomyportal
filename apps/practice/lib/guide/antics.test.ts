import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { restingPose, type Pose } from '@studytomy/tomy/pose';
import {
  ANTIC_MS,
  anticPose,
  antics,
  gazePose,
  napPose,
  nextBeat,
  nextStop,
  startRoutine,
  type Beat,
} from '@studytomy/tomy/antics';
import { isStop, stopLine, stops } from './stops';

/** A repeatable stand-in for Math.random. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

test('every antic starts and ends on the current pose and stays in range', () => {
  const base = { ...restingPose, yaw: 0.1, lookX: 0.2 };
  for (const antic of antics) {
    const clock = { antic, start: 100, dir: 1 as const };
    assert.deepEqual(anticPose(base, clock, 100), base);
    assert.deepEqual(anticPose(base, clock, 100 + ANTIC_MS[antic]), base);
    let moved = 0;
    for (let t = 20; t < ANTIC_MS[antic]; t += 20) {
      const pose = anticPose(base, clock, 100 + t);
      for (const key of Object.keys(pose) as (keyof Pose)[]) {
        assert.ok(Number.isFinite(pose[key]), `${antic} ${key}`);
        if (key !== 'yaw')
          assert.ok(Math.abs(pose[key]) < 3.2, `${antic} ${key}`);
        moved = Math.max(moved, Math.abs(pose[key] - base[key]));
      }
    }
    assert.ok(moved > 0.2, `${antic} should visibly move`);
  }
});

test('the routine never repeats a recent antic, visits regularly and naps now and then', () => {
  const random = seeded(7);
  let routine = startRoutine();
  const beats: Beat[] = [];
  for (let i = 0; i < 400; i++) {
    const next = nextBeat(routine, { visits: true }, random);
    beats.push(next.beat);
    routine = next.routine;
  }
  const names = beats.flatMap((b) => (b.kind === 'antic' ? [b.antic] : []));
  for (let i = 1; i < names.length; i++)
    assert.ok(!names.slice(Math.max(0, i - 4), i).includes(names[i]));
  assert.equal(new Set(names).size, antics.length);
  // The first trip comes on the second beat, so help shows early.
  assert.equal(beats[1].kind, 'visit');
  let gap = 0;
  for (const beat of beats) {
    gap = beat.kind === 'visit' ? 0 : gap + 1;
    assert.ok(gap <= 3, 'a visit at least every fourth beat');
  }
  assert.ok(beats.some((b) => b.kind === 'nap'));
  for (const beat of beats) assert.ok(beat.wait >= 1_200 && beat.wait <= 7_000);
});

test('no visits when they are off, and a calmer pace after a "not now"', () => {
  const random = seeded(3);
  let routine = startRoutine();
  let busy = 0;
  let calm = 0;
  for (let i = 0; i < 200; i++) {
    const off = nextBeat(routine, { visits: false }, random);
    assert.notEqual(off.beat.kind, 'visit');
    if (i > 0) busy += off.beat.wait;
    routine = off.routine;
  }
  routine = startRoutine();
  for (let i = 0; i < 200; i++) {
    const next = nextBeat(routine, { visits: false, calm: true }, random);
    if (i > 0) calm += next.beat.wait;
    routine = next.routine;
  }
  assert.ok(calm > busy * 1.8);
});

test('stops come in a shuffled round before any repeats', () => {
  const random = seeded(11);
  const all = ['a', 'b', 'c', 'd'] as const;
  const seen: (typeof all)[number][] = [];
  for (let i = 0; i < 4; i++) seen.push(nextStop(all, seen, random)!);
  assert.deepEqual([...seen].sort(), [...all]);
  for (let i = 0; i < 50; i++) {
    const next = nextStop(all, seen, random)!;
    assert.notEqual(next, seen[seen.length - 1]);
    seen.push(next);
  }
  assert.equal(nextStop([], [], random), undefined);
  assert.equal(nextStop(['only'], ['only'], random), 'only');
});

test('gaze and naps change only the face and body language', () => {
  const looking = gazePose(restingPose, { x: 4, y: -4 });
  assert.ok(looking.lookX > 0.8 && looking.lookY < -0.8);
  assert.deepEqual(gazePose(restingPose, null), restingPose);
  const asleep = napPose(restingPose, 3);
  assert.ok(asleep.blink < 0.1 && asleep.lookY < 0);
});

test('every stop has short lines and a button label, and lines vary', () => {
  for (const [id, stop] of Object.entries(stops)) {
    assert.ok(isStop(id));
    assert.ok(stop.action.length <= 20, id);
    for (const line of stop.lines) assert.ok(line.length <= 80, line);
    if (stop.lines.length > 1)
      for (let i = 0; i < 20; i++) {
        const last = stop.lines[i % stop.lines.length];
        assert.notEqual(stopLine(id as keyof typeof stops, last), last);
      }
  }
  assert.ok(!isStop('constructor'));
});
