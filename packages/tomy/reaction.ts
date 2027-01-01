import type { Pose } from './pose';

export const tricks = [
  'spring',
  'twirl',
  'jelly',
  'tumble',
  'disco',
  'wink',
] as const;
export type Trick = (typeof tricks)[number];
export const TRICK_MS = 900;
export interface Reaction {
  trick: Trick;
  start: number;
}

/** Choose uniformly from the other tricks, even if the last one has ended. */
export function pickTrick(last?: Trick, random = Math.random()): Trick {
  const pool = tricks.filter((name) => name !== last);
  return pool[Math.floor(random * pool.length)];
}

/** Layer a tap over the current mood without disturbing the mouth's audio clock. */
export function trickPose(
  base: Pose,
  { start, trick }: Reaction,
  now: number,
): Pose {
  const t = (now - start) / TRICK_MS;
  if (t <= 0 || t >= 1) return base;
  const up = Math.sin(Math.PI * t);
  const beat = Math.sin(6 * Math.PI * t);
  const pose = { ...base, glow: up * 0.55, blink: 1 };
  switch (trick) {
    case 'spring':
      return {
        ...pose,
        armL: base.armL + 1.8 * up,
        armR: base.armR + 1.8 * up,
        lookY: up,
      };
    case 'twirl':
      return {
        ...pose,
        armL: 1.44,
        armR: 1.44,
        yaw: base.yaw + 2 * Math.PI * t * t * (3 - 2 * t),
      };
    case 'jelly':
      return {
        ...pose,
        armL: 1 + beat * 0.7,
        armR: 1 - beat * 0.7,
        lookX: beat,
        blink: 1 - 0.8 * up,
      };
    case 'tumble':
      return {
        ...pose,
        armL: 1.6 * up,
        armR: 2.1 * up,
        lookY: up,
        yaw: 0.62 * beat * up,
      };
    case 'disco':
      return {
        ...pose,
        armL: 1.25 + beat,
        armR: 1.25 - beat,
        lookX: -beat,
        yaw: beat * 0.39,
      };
    case 'wink':
      return {
        ...pose,
        armR: 1.76 + 0.44 * beat,
        wink: Math.min(1, up * 1.7),
        lookX: -up * 0.5,
      };
  }
}
