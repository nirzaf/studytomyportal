/**
 * Two carts on a straight, frictionless track.
 *
 * Between events the carts move at constant velocity, so every position is worked
 * out directly from the clock. The answer never depends on the frame rate, and the
 * 3D scene, the flat diagram, the graphs and the readings all use these results.
 */

import { clamp } from './mathematics';

export interface MomentumSetup {
  /** kg */
  massA: number;
  massB: number;
  /** m/s, positive to the right */
  velocityA: number;
  velocityB: number;
  /** 1 is perfectly elastic, 0 is perfectly inelastic */
  restitution: number;
}

export const MOMENTUM_LIMITS = {
  mass: { min: 0.5, max: 10, step: 0.5 },
  velocity: { min: -10, max: 10, step: 0.5 },
  restitution: { min: 0, max: 1, step: 0.05 },
  playback: { min: 0.25, max: 2, step: 0.25 },
} as const;

export const DEFAULT_MOMENTUM: MomentumSetup = { massA: 2, massB: 2, velocityA: 5, velocityB: -3, restitution: 1 };

/** Metres. Position is measured to the middle of each cart, with 0 at the centre of the track. */
export const TRACK = { half: 5, cartLength: 1, startA: -3, startB: 3 } as const;
const REACH = TRACK.half - TRACK.cartLength / 2;

/** One press of "Step" moves the clock on by this much. */
export const STEP_SECONDS = 0.05;

export function clampSetup(input: Partial<MomentumSetup>): MomentumSetup {
  const pick = (value: number | undefined, fallback: number, { min, max }: { min: number; max: number }) =>
    clamp(typeof value === 'number' && Number.isFinite(value) ? value : fallback, min, max);
  return {
    massA: pick(input.massA, DEFAULT_MOMENTUM.massA, MOMENTUM_LIMITS.mass),
    massB: pick(input.massB, DEFAULT_MOMENTUM.massB, MOMENTUM_LIMITS.mass),
    velocityA: pick(input.velocityA, DEFAULT_MOMENTUM.velocityA, MOMENTUM_LIMITS.velocity),
    velocityB: pick(input.velocityB, DEFAULT_MOMENTUM.velocityB, MOMENTUM_LIMITS.velocity),
    restitution: pick(input.restitution, DEFAULT_MOMENTUM.restitution, MOMENTUM_LIMITS.restitution),
  };
}

export const momentum = (mass: number, velocity: number) => mass * velocity;
export const kineticEnergy = (mass: number, velocity: number) => 0.5 * mass * velocity * velocity;

/** Velocities just after a head-on collision, from the two conservation conditions. */
export function velocitiesAfter({ massA, massB, velocityA, velocityB, restitution }: MomentumSetup) {
  const total = massA + massB;
  const common = (massA * velocityA + massB * velocityB) / total;
  // Written out separately so both carts share exactly one velocity when they stick.
  if (restitution === 0) return { velocityA: common, velocityB: common };
  const approach = velocityA - velocityB;
  return {
    velocityA: common - (massB / total) * restitution * approach,
    velocityB: common + (massA / total) * restitution * approach,
  };
}

export type CollisionKind = 'elastic' | 'partly-inelastic' | 'perfectly-inelastic';
export const collisionKind = (restitution: number): CollisionKind =>
  restitution === 1 ? 'elastic' : restitution === 0 ? 'perfectly-inelastic' : 'partly-inelastic';

export type RunEnding = 'cart-a-at-stop' | 'cart-b-at-stop' | 'both-at-stops' | 'at-rest';

export interface MomentumRun {
  setup: MomentumSetup;
  /** Seconds, or null when the carts never meet. */
  collisionTime: number | null;
  /** Seconds until a cart touches an end stop, or until nothing is left moving. */
  endTime: number;
  ending: RunEnding;
  after: { velocityA: number; velocityB: number };
}

/** Seconds for a cart at `position` to touch the end stop it is heading for. */
const timeToStop = (position: number, velocity: number) =>
  velocity === 0 ? Infinity : Math.max(0, (Math.sign(velocity) * REACH - position) / velocity);

/** Works out every event in a run before it is played. */
export function planRun(input: Partial<MomentumSetup>): MomentumRun {
  const setup = clampSetup(input);
  const { velocityA, velocityB } = setup;
  const gap = TRACK.startB - TRACK.startA - TRACK.cartLength;
  const closing = velocityA - velocityB;
  const meet = closing > 0 ? gap / closing : Infinity;
  const stopA = timeToStop(TRACK.startA, velocityA);
  const stopB = timeToStop(TRACK.startB, velocityB);
  const collides = meet < Math.min(stopA, stopB);

  if (!collides) {
    return { setup, collisionTime: null, after: { velocityA, velocityB }, ...finish(0, stopA, stopB) };
  }
  const after = velocitiesAfter(setup);
  const positionA = TRACK.startA + velocityA * meet;
  const positionB = positionA + TRACK.cartLength;
  return {
    setup,
    collisionTime: meet,
    after,
    ...finish(meet, timeToStop(positionA, after.velocityA), timeToStop(positionB, after.velocityB)),
  };
}

/** How long a run with no movement left stays on screen after the collision. */
const REST_SECONDS = 1;

function finish(from: number, stopA: number, stopB: number): { endTime: number; ending: RunEnding } {
  const first = Math.min(stopA, stopB);
  if (first === Infinity) return { endTime: from === 0 ? 0 : from + REST_SECONDS, ending: 'at-rest' };
  const ending = Math.abs(stopA - stopB) < 1e-9 ? 'both-at-stops' : stopA < stopB ? 'cart-a-at-stop' : 'cart-b-at-stop';
  return { endTime: from + first, ending };
}

export interface MomentumState {
  time: number;
  positionA: number;
  positionB: number;
  velocityA: number;
  velocityB: number;
  momentumA: number;
  momentumB: number;
  totalMomentum: number;
  kineticA: number;
  kineticB: number;
  totalKinetic: number;
  collided: boolean;
  /**
   * True while only the carts push on each other. Touching an end stop brings in an
   * outside force, so total momentum is no longer expected to stay the same.
   */
  isolated: boolean;
  finished: boolean;
}

/** The whole experiment at one instant. Time is held between the start and the end of the run. */
export function stateAt(run: MomentumRun, seconds: number): MomentumState {
  const { setup, collisionTime, endTime, after, ending } = run;
  const time = clamp(seconds, 0, endTime);
  const collided = collisionTime !== null && time >= collisionTime;
  const velocityA = collided ? after.velocityA : setup.velocityA;
  const velocityB = collided ? after.velocityB : setup.velocityB;
  let positionA = TRACK.startA + setup.velocityA * time;
  let positionB = TRACK.startB + setup.velocityB * time;
  if (collided) {
    const contactA = TRACK.startA + setup.velocityA * collisionTime;
    positionA = contactA + velocityA * (time - collisionTime);
    positionB = contactA + TRACK.cartLength + velocityB * (time - collisionTime);
  }
  const finished = time >= endTime;
  const momentumA = momentum(setup.massA, velocityA);
  const momentumB = momentum(setup.massB, velocityB);
  const kineticA = kineticEnergy(setup.massA, velocityA);
  const kineticB = kineticEnergy(setup.massB, velocityB);
  return {
    time, positionA, positionB, velocityA, velocityB, momentumA, momentumB,
    totalMomentum: momentumA + momentumB,
    kineticA, kineticB, totalKinetic: kineticA + kineticB,
    collided,
    isolated: !(finished && ending !== 'at-rest'),
    finished,
  };
}

export interface MomentumResult {
  setup: MomentumSetup;
  kind: CollisionKind | 'no-collision';
  before: { velocityA: number; velocityB: number; momentum: number; kinetic: number };
  after: { velocityA: number; velocityB: number; momentum: number; kinetic: number };
  /** Joules turned into heat, sound and bending during the collision. */
  kineticLost: number;
}

export function resultOf(run: MomentumRun): MomentumResult {
  const { setup, after } = run;
  const total = (velocityA: number, velocityB: number) => ({
    velocityA,
    velocityB,
    momentum: momentum(setup.massA, velocityA) + momentum(setup.massB, velocityB),
    kinetic: kineticEnergy(setup.massA, velocityA) + kineticEnergy(setup.massB, velocityB),
  });
  const before = total(setup.velocityA, setup.velocityB);
  const end = total(after.velocityA, after.velocityB);
  return {
    setup,
    kind: run.collisionTime === null ? 'no-collision' : collisionKind(setup.restitution),
    before,
    after: end,
    kineticLost: Math.max(0, before.kinetic - end.kinetic),
  };
}

export type CollisionOutcome = 'a-bounces-back' | 'a-stops' | 'both-move-on' | 'stick-together' | 'no-collision';

/** Describes what happens to a cart moving right. Used to mark a learner's prediction. */
export function describeOutcome(setup: MomentumSetup): CollisionOutcome {
  const run = planRun(setup);
  if (run.collisionTime === null) return 'no-collision';
  if (setup.restitution === 0) return 'stick-together';
  const { velocityA } = run.after;
  if (Math.abs(velocityA) < 1e-9) return 'a-stops';
  return Math.sign(velocityA) === Math.sign(setup.velocityA) ? 'both-move-on' : 'a-bounces-back';
}
