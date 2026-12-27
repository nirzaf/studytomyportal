import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MOMENTUM, STEP_SECONDS, TRACK, clampSetup, describeOutcome, planRun, resultOf, stateAt, velocitiesAfter,
  type MomentumSetup,
} from '@/lib/demos/momentumPhysics';

const setup = (part: Partial<MomentumSetup> = {}): MomentumSetup => ({ ...DEFAULT_MOMENTUM, ...part });

/** Every corner and midpoint of the sliders, including extreme mass ratios. */
const everySetup = () => {
  const all: MomentumSetup[] = [];
  for (const massA of [0.5, 2, 10]) for (const massB of [0.5, 3.5, 10])
    for (const velocityA of [-10, -0.5, 0, 0.5, 5, 10]) for (const velocityB of [-10, -3, 0, 0.5, 10])
      for (const restitution of [0, 0.35, 1]) all.push({ massA, massB, velocityA, velocityB, restitution });
  return all;
};

describe('collisions', () => {
  it('swaps the velocities of equal masses in an elastic collision', () => {
    expect(velocitiesAfter(setup())).toEqual({ velocityA: -3, velocityB: 5 });
  });

  it('matches hand-worked elastic values for a light cart hitting a heavy one', () => {
    // v₁ = (2 − 4) ÷ 6 × 3 = −1 and v₂ = 2 × 2 ÷ 6 × 3 = 2
    const after = velocitiesAfter(setup({ massA: 2, massB: 4, velocityA: 3, velocityB: 0 }));
    expect(after.velocityA).toBeCloseTo(-1, 12);
    expect(after.velocityB).toBeCloseTo(2, 12);
  });

  it('gives one shared velocity in a perfectly inelastic collision', () => {
    // (2 × 5 + 3 × −3) ÷ 5 = 0.2
    const after = velocitiesAfter(setup({ massA: 2, massB: 3, restitution: 0 }));
    expect(after.velocityA).toBe(after.velocityB);
    expect(after.velocityA).toBeCloseTo(0.2, 12);
  });

  it('separates at e times the approach speed when partly inelastic', () => {
    const after = velocitiesAfter(setup({ massB: 3, restitution: 0.5 }));
    expect(after.velocityB - after.velocityA).toBeCloseTo(0.5 * 8, 12);
  });

  it('conserves momentum and never creates kinetic energy at any slider setting', () => {
    let collisions = 0;
    for (const each of everySetup()) {
      const run = planRun(each);
      const { before, after, kineticLost, kind } = resultOf(run);
      expect(after.momentum).toBeCloseTo(before.momentum, 9);
      expect(after.kinetic).toBeLessThanOrEqual(before.kinetic + 1e-9);
      if (kind === 'elastic') expect(kineticLost).toBeCloseTo(0, 9);
      if (run.collisionTime !== null) collisions += 1;
    }
    expect(collisions).toBeGreaterThan(200);
  });
});

describe('a run on the track', () => {
  it('meets at the time and place worked out by hand', () => {
    const run = planRun(DEFAULT_MOMENTUM);
    // 5 m between bumpers, closing at 8 m/s
    expect(run.collisionTime).toBeCloseTo(0.625, 12);
    const state = stateAt(run, 0.625);
    expect(state.positionA).toBeCloseTo(0.125, 12);
    expect(state.positionB - state.positionA).toBeCloseTo(TRACK.cartLength, 12);
  });

  it('never lets the carts overlap or leave the track, however the frames fall', () => {
    for (const each of everySetup()) {
      const run = planRun(each);
      for (let time = 0; time <= run.endTime + 0.1; time += Math.max(run.endTime / 23, 0.01)) {
        const { positionA, positionB } = stateAt(run, time);
        expect(positionB - positionA).toBeGreaterThanOrEqual(TRACK.cartLength - 1e-9);
        expect(positionA).toBeGreaterThanOrEqual(-TRACK.half + TRACK.cartLength / 2 - 1e-9);
        expect(positionB).toBeLessThanOrEqual(TRACK.half - TRACK.cartLength / 2 + 1e-9);
      }
    }
  });

  it('reaches the same state at any frame rate', () => {
    const run = planRun(setup({ massB: 7, restitution: 0.4 }));
    const play = (frame: number) => {
      let time = 0;
      while (time < 0.9) time = Math.min(0.9, time + frame);
      return stateAt(run, time);
    };
    expect(play(1 / 144)).toEqual(play(1 / 12));
  });

  it('does not collide when the carts separate, match speed or stand still', () => {
    for (const part of [{ velocityA: -2, velocityB: 4 }, { velocityA: 3, velocityB: 3 }, { velocityA: 0, velocityB: 0 }]) {
      const run = planRun(setup(part));
      expect(run.collisionTime).toBeNull();
      expect(resultOf(run).kind).toBe('no-collision');
      expect(resultOf(run).after.momentum).toBe(resultOf(run).before.momentum);
    }
    expect(planRun(setup({ velocityA: 0, velocityB: 0 }))).toMatchObject({ endTime: 0, ending: 'at-rest' });
  });

  it('handles a stationary target and a collision that leaves both carts still', () => {
    expect(planRun(setup({ velocityA: 4, velocityB: 0 })).collisionTime).toBeCloseTo(1.25, 12);
    const stopped = planRun(setup({ velocityA: 4, velocityB: -4, restitution: 0 }));
    expect(stopped.ending).toBe('at-rest');
    expect(stateAt(stopped, 99)).toMatchObject({ velocityA: 0, velocityB: 0, finished: true, isolated: true });
  });

  it('calls the system isolated only until an end stop pushes on a cart', () => {
    const run = planRun(DEFAULT_MOMENTUM);
    expect(stateAt(run, 0).isolated).toBe(true);
    expect(stateAt(run, run.endTime - 1e-6).isolated).toBe(true);
    expect(stateAt(run, run.endTime).isolated).toBe(false);
  });

  it('replays to the same result and ignores time outside the run', () => {
    const run = planRun(DEFAULT_MOMENTUM);
    expect(stateAt(run, -4)).toEqual(stateAt(run, 0));
    expect(stateAt(run, 500)).toEqual(stateAt(run, run.endTime));
    expect(planRun(DEFAULT_MOMENTUM)).toEqual(run);
  });

  it('cannot step over a collision', () => {
    const run = planRun(setup({ velocityA: 10, velocityB: -10 }));
    const steps = Math.ceil(run.collisionTime! / STEP_SECONDS);
    expect(stateAt(run, (steps - 1) * STEP_SECONDS).collided).toBe(false);
    expect(stateAt(run, steps * STEP_SECONDS).collided).toBe(true);
  });
});

describe('inputs and predictions', () => {
  it('keeps values inside the published ranges and replaces broken ones', () => {
    expect(clampSetup({ massA: 99, massB: -1, velocityA: -50, velocityB: Number.NaN, restitution: 4 })).toEqual({
      massA: 10, massB: 0.5, velocityA: -10, velocityB: DEFAULT_MOMENTUM.velocityB, restitution: 1,
    });
  });

  it('works out the outcome a learner is asked to predict', () => {
    const still = { velocityA: 3, velocityB: 0 };
    expect(describeOutcome(setup({ ...still, massB: 4 }))).toBe('a-bounces-back');
    expect(describeOutcome(setup(still))).toBe('a-stops');
    expect(describeOutcome(setup({ ...still, massA: 4 }))).toBe('both-move-on');
    expect(describeOutcome(setup({ ...still, restitution: 0 }))).toBe('stick-together');
    expect(describeOutcome(setup({ velocityA: -1, velocityB: 0 }))).toBe('no-collision');
  });
});
