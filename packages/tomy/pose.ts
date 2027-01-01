/**
 * Tomy's body language, as numbers the renderers draw.
 *
 * Angles are radians. Arms hang at 0, point sideways near 1.5 and reach up
 * near 2.6. `dir` is -1 when Tomy faces left and 1 when it faces right.
 */

export type GuideMood =
  | 'idle'
  | 'talk'
  | 'point'
  | 'move'
  | 'celebrate'
  | 'wave'
  | 'rest'
  | 'listen'
  | 'think'
  | 'encourage'
  | 'curious'
  | 'wait';

export interface Pose {
  readonly yaw: number;
  readonly lean: number;
  readonly bob: number;
  readonly squash: number;
  readonly armL: number;
  readonly armR: number;
  readonly blink: number;
  readonly wink: number;
  readonly mouth: number;
  readonly lookX: number;
  readonly lookY: number;
  readonly glow: number;
  /** Each foot's step: positive lifts it forward, negative swings it back. */
  readonly footL: number;
  readonly footR: number;
}

export const restingPose: Pose = {
  yaw: 0,
  lean: 0,
  bob: 0,
  squash: 1,
  armL: 0.42,
  armR: 0.42,
  blink: 1,
  wink: 0,
  mouth: 0,
  lookX: 0,
  lookY: 0,
  glow: 0,
  footL: 0,
  footR: 0,
};

export interface PoseOptions {
  /** Which way Tomy faces or points. */
  readonly dir?: -1 | 1;
  /** For reduced motion: one calm pose per mood, with no wobble. */
  readonly still?: boolean;
}

/** Open and shut, like syllables. */
function speaking(t: number) {
  const syllable = Math.max(0, Math.sin(t * 13));
  const phrase = Math.sin(t * 2.3) > -0.6 ? 1 : 0.1;
  return 0.15 + 0.75 * syllable * phrase;
}

/** Eyes shut briefly about every four seconds. */
function blinking(t: number) {
  const phase = t % 4.1;
  return phase < 0.14 ? Math.abs(phase - 0.07) / 0.07 : 1;
}

export function poseAt(
  mood: GuideMood,
  t: number,
  { dir = 1, still = false }: PoseOptions = {},
): Pose {
  if (still) return stillPose(mood, dir);
  const sway = Math.sin(t * 0.6);
  const breathe = Math.sin(t * 2.2);
  const base: Pose = {
    ...restingPose,
    yaw: 0.14 * sway,
    bob: 0.035 * breathe,
    armL: 0.42 + 0.06 * breathe,
    armR: 0.42 - 0.06 * breathe,
    blink: blinking(t),
    lookX: 0.35 * Math.sin(t * 0.37),
    lookY: 0.12 * Math.sin(t * 0.53),
  };
  switch (mood) {
    case 'listen':
      return {
        ...base,
        lean: -0.08 * dir,
        lookX: 0.45 * dir,
        lookY: 0.2,
        bob: 0,
      };
    case 'think':
      return {
        ...base,
        armR: 1.22,
        lookY: 0.55,
        lookX: 0.26 * sway,
        lean: 0.1 * sway,
      };
    case 'encourage':
      return {
        ...base,
        armR: 1.38 + 0.08 * breathe,
        lean: 0.08 * dir,
        glow: 0.28,
      };
    case 'curious':
      return { ...base, lean: 0.19 * dir, yaw: 0.23 * dir, lookX: 0.4 * dir };
    case 'wait':
      return { ...base, bob: 0, lookX: 0, yaw: 0 };
    case 'idle':
      return base;
    case 'rest':
      return {
        ...base,
        yaw: 0.1 * sway,
        bob: 0.015 * breathe,
        blink: Math.min(base.blink, 0.45),
        lookY: -0.3,
      };
    case 'talk':
      return {
        ...base,
        bob: 0.03 * Math.abs(Math.sin(t * 4.6)),
        armR: 0.9 + 0.35 * Math.sin(t * 3.1),
        mouth: speaking(t),
        lookX: 0,
        lookY: 0.05,
      };
    case 'point':
      return {
        ...base,
        yaw: 0.38 * dir,
        armL: dir < 0 ? 1.55 + 0.08 * Math.sin(t * 6) : 0.5,
        armR: dir > 0 ? 1.55 + 0.08 * Math.sin(t * 6) : 0.5,
        mouth: speaking(t),
        lookX: 0.8 * dir,
        lookY: -0.05,
      };
    case 'move':
      return {
        ...base,
        yaw: 0.45 * dir,
        lean: -0.22 * dir,
        bob: 0.06 + 0.05 * Math.abs(Math.sin(t * 9)),
        squash: 1 + 0.05 * Math.sin(t * 18),
        armL: 0.95,
        armR: 0.95,
        lookX: 0.9 * dir,
        // Held in the air, the feet kick.
        footL: 0.35 * Math.sin(t * 9),
        footR: -0.35 * Math.sin(t * 9),
      };
    case 'celebrate': {
      const hop = Math.abs(Math.sin(t * 6));
      return {
        ...base,
        yaw: 0.35 * Math.sin(t * 3),
        bob: 0.12 * hop,
        squash: 1 + 0.055 * (hop - 0.75),
        armL: 2.05 + 0.25 * Math.sin(t * 12),
        armR: 2.05 + 0.25 * Math.sin(t * 12 + 1.5),
        mouth: 0.8,
        blink: 1,
        lookX: 0,
        lookY: 0.2,
        glow: 0.6 + 0.4 * hop,
      };
    }
    case 'wave':
      return {
        ...base,
        armR: 1.95 + 0.35 * Math.sin(t * 10),
        mouth: speaking(t),
        lookX: 0,
        lookY: 0.1,
      };
  }
}

function stillPose(mood: GuideMood, dir: -1 | 1): Pose {
  switch (mood) {
    case 'wait':
    case 'listen':
    case 'curious':
    case 'think':
    case 'encourage':
      return poseAt(mood, 0, { dir });
    case 'idle':
      return restingPose;
    case 'rest':
      return { ...restingPose, blink: 0.45, lookY: -0.3 };
    case 'talk':
      return { ...restingPose, armR: 0.95, mouth: 0.45, lookY: 0.05 };
    case 'point':
    case 'move':
      return {
        ...restingPose,
        yaw: 0.38 * dir,
        armL: dir < 0 ? 1.55 : 0.5,
        armR: dir > 0 ? 1.55 : 0.5,
        mouth: 0.35,
        lookX: 0.8 * dir,
      };
    case 'celebrate':
      return { ...restingPose, armL: 2.05, armR: 2.05, mouth: 0.8, glow: 0.7 };
    case 'wave':
      return { ...restingPose, armR: 1.95, mouth: 0.45 };
  }
}

/** Moves smoothly from one pose toward another over `dt` seconds. */
export function easePose(from: Pose, to: Pose, dt: number, rate = 9): Pose {
  const k = 1 - Math.exp(-Math.max(0, dt) * rate);
  const out = {} as Record<keyof Pose, number>;
  for (const key of Object.keys(to) as (keyof Pose)[]) {
    // Blinks and speech are already quick, so they are not smoothed.
    out[key] =
      key === 'blink' || key === 'mouth'
        ? to[key]
        : from[key] + (to[key] - from[key]) * k;
  }
  return out as Pose;
}

/** Time short gestures from the event, not from when the page was opened.
 * The renderer still owns easing and synchronises the mouth to the voice. */
export function responsePose(
  mood: GuideMood,
  now: number,
  elapsed: number,
  options: PoseOptions,
): Pose {
  if (options.still) return poseAt(mood, now, options);
  const age = Math.max(0, elapsed);
  if (mood === 'wave' || mood === 'celebrate') {
    // Two hops or a brief wave, then give the learner space to think.
    return age < (mood === 'wave' ? 1.25 : Math.PI / 3)
      ? poseAt(mood, age, options)
      : poseAt('listen', now, options);
  }
  const target = poseAt(mood, now, options);
  if (age >= 1) return target;
  if (mood === 'encourage') {
    const nod = Math.sin(Math.PI * 2 * age) ** 2 * (1 - age);
    return {
      ...target,
      bob: target.bob - 0.085 * nod,
      lookY: target.lookY - 0.45 * nod,
    };
  }
  if (mood === 'point') {
    // Look at the clue just before lifting a hand towards it.
    const reach = Math.min(1, Math.max(0, (age - 0.12) / 0.32));
    const hand = options.dir === -1 ? 'armL' : 'armR';
    return { ...target, [hand]: 0.5 + (target[hand] - 0.5) * reach };
  }
  return target;
}
