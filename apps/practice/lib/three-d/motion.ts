import type { Solid } from './model';

/*
 * Timing for the 3D view's movement, kept free of Three.js so it can be
 * tested. Every movement ends exactly on the game's own numbers: tweens and
 * idle motion only decide how the picture gets there, never where it stops.
 */

/** How long a solid takes to glide to its new place after a change, in seconds. */
export const TWEEN_SECONDS = 0.5;
/**
 * Moves longer than this (metres), or turns larger than this (radians), pop
 * into place instead of gliding: a straight slide over a long way, or the
 * short way round a big turn, could show a path the real thing never takes.
 */
export const GLIDE_REACH = 0.6;
export const GLIDE_TURN = Math.PI / 2;

/** Whether a change of place and turn should glide rather than pop. */
export function glides(distance: number, turn: number, allowed = true) {
  return allowed && distance <= GLIDE_REACH && turn <= GLIDE_TURN;
}

/** How long the opening build-up of the scene lasts at most, in seconds. */
export const ENTRANCE_SECONDS = 1.1;

export const SETTLE_SECONDS = 0.8;

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Fast start, gentle stop. */
export const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 3;

/** Overshoots a little before settling, for things popping into place. */
export function easeOutBack(t: number) {
  const x = clamp01(t);
  const c = 1.4;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
}

/**
 * A stable name for each solid, so a solid that moves between two pictures is
 * recognised as the same one. An explicit id wins; otherwise solids are named
 * by their shape and their place among solids of that shape.
 */
export function solidKeys(solids: readonly Solid[]): string[] {
  const seen = new Map<string, number>();
  return solids.map((solid) => {
    if (solid.id) return `id:${solid.id}`;
    const n = seen.get(solid.shape) ?? 0;
    seen.set(solid.shape, n + 1);
    return `${solid.shape}#${n}`;
  });
}

/**
 * When a solid first appears in the opening build-up: lower parts first, so
 * the scene rises from its base, with a small step between neighbours.
 */
export function entranceDelay(
  solid: Solid,
  index: number,
  lowest: number,
  highest: number,
): number {
  const span = Math.max(0.001, highest - lowest);
  const height = (solid.at[1] - lowest) / span;
  return Math.min(0.55, height * 0.42 + (index % 12) * 0.012);
}

export interface IdleOffset {
  /** Metres up. */
  readonly lift: number;
  /** Extra turn about the vertical axis, in radians. */
  readonly spin: number;
  /** Lean about the forward axis, in radians. */
  readonly sway: number;
  /** Multiplies the size. */
  readonly grow: number;
  /** Multiplies the glow. */
  readonly shine: number;
}

export const REST: IdleOffset = {
  lift: 0,
  spin: 0,
  sway: 0,
  grow: 1,
  shine: 1,
};

/**
 * Idle motion for one solid, t seconds into its idle time (frozen once that
 * time is up), scaled by strength from 0 to 1 so it can fade in and out. The phase spreads neighbours apart so a row
 * of bobbing things does not move in lockstep.
 */
export function idleOffset(
  motion: Solid['motion'],
  t: number,
  strength: number,
  phase = 0,
  height = 0.3,
): IdleOffset {
  if (!motion || strength <= 0) return REST;
  const s = clamp01(strength);
  const w = t * Math.PI * 2;
  switch (motion) {
    case 'bob':
      return {
        ...REST,
        lift: Math.sin(w * 0.45 + phase) * Math.min(0.05, height * 0.12) * s,
      };
    case 'spin': {
      // Wrapped, so fading it out turns back the short way to rest.
      const turn = (t * 0.6) % (Math.PI * 2);
      return {
        ...REST,
        spin: (turn > Math.PI ? turn - Math.PI * 2 : turn) * s,
      };
    }
    case 'sway':
      return { ...REST, sway: Math.sin(w * 0.35 + phase) * 0.07 * s };
    case 'pulse':
      return {
        ...REST,
        grow: 1 + Math.sin(w * 0.8 + phase) * 0.035 * s,
        shine: 1 + Math.sin(w * 0.8 + phase) * 0.35 * s,
      };
    case 'flicker': {
      const n =
        Math.sin(w * 1.7 + phase) * 0.5 + Math.sin(w * 4.3 + phase * 2) * 0.3;
      return { ...REST, shine: 1 + n * 0.3 * s, grow: 1 + n * 0.02 * s };
    }
  }
}

/**
 * How strongly idle motion plays at a time: easing in from its start, fully
 * until the deadline, then easing to nothing over the settle time.
 */
export function idleStrength(
  now: number,
  start: number,
  until: number,
): number {
  const rise = easeOut((now - start) / SETTLE_SECONDS);
  if (now <= until) return rise;
  return rise * (1 - easeOut((now - until) / SETTLE_SECONDS));
}

/**
 * The 3D view's own clock. It moves with the frames drawn, but never more
 * than a tenth of a second per frame, so a slow first frame (while a
 * phone prepares its shaders) or a pause between changes never skips an
 * animation: it plays from its start once frames are flowing.
 */
export class StageClock {
  time = 0;
  private stamp = Number.NaN;
  /** Call from every frame callback; only the first call in a frame counts. */
  tick(elapsed: number, delta: number): number {
    if (elapsed !== this.stamp) {
      this.stamp = elapsed;
      this.time += Math.min(Math.max(delta, 0), 0.1);
    }
    return this.time;
  }
}
