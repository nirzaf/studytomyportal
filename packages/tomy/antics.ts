/**
 * What Tomy gets up to between jobs: little routines layered over the
 * current pose, and a schedule that mixes them with trips to useful parts of
 * the page. Framework-free, so the renderers and the tests share it.
 */
import type { Pose } from './pose';

export const antics = [
  'look-around',
  'stretch',
  'dance',
  'tap-foot',
  'scratch',
  'peek',
  'wave',
  'spin',
  'hop',
  'yawn',
] as const;
export type Antic = (typeof antics)[number];

/** How long each routine lasts, in milliseconds. */
export const ANTIC_MS: Record<Antic, number> = {
  'look-around': 2_800,
  stretch: 2_400,
  dance: 3_200,
  'tap-foot': 2_400,
  scratch: 2_200,
  peek: 2_600,
  wave: 1_800,
  spin: 1_400,
  hop: 1_600,
  yawn: 2_200,
};

export interface AnticClock {
  readonly antic: Antic;
  /** performance.now() when it started. */
  readonly start: number;
  /** Which way to lean or peek. */
  readonly dir: -1 | 1;
}

const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));
/** Eases in over the first and out over the last 18% of a routine. */
const envelope = (t: number) => {
  const e = clamp(Math.min(t, 1 - t) / 0.18, 0, 1);
  return e * e * (3 - 2 * e);
};
const blend = (from: number, to: number, k: number) => from + (to - from) * k;

/** Layer a routine over the current pose. Outside its time it changes nothing. */
export function anticPose(base: Pose, clock: AnticClock, now: number): Pose {
  const length = ANTIC_MS[clock.antic];
  const t = (now - clock.start) / length;
  if (t <= 0 || t >= 1) return base;
  const k = envelope(t);
  const { dir } = clock;
  const mixed = (target: Partial<Pose>): Pose => {
    const out = { ...base } as Record<keyof Pose, number>;
    for (const key of Object.keys(target) as (keyof Pose)[])
      out[key] = blend(base[key], target[key] as number, k);
    return out as Pose;
  };
  switch (clock.antic) {
    case 'look-around': {
      // Left, right, then a little look up, as if checking who's there.
      const scan = Math.sin(2 * Math.PI * t * 1.5);
      return mixed({
        lookX: 0.95 * scan,
        yaw: 0.42 * scan,
        lookY: 0.15 + 0.25 * Math.max(0, Math.sin(Math.PI * t * 3)),
      });
    }
    case 'stretch': {
      const up = Math.sin(Math.PI * t);
      return mixed({
        armL: 2.75,
        armR: 2.75,
        squash: 0.95 + 0.1 * up,
        bob: 0.05 * up,
        lookY: 0.55,
        blink: t > 0.3 && t < 0.7 ? 0.15 : 1,
        mouth: 0.55 * up,
      });
    }
    case 'dance': {
      const beat = Math.sin(8 * Math.PI * t);
      return mixed({
        armL: 1.35 + beat,
        armR: 1.35 - beat,
        yaw: 0.4 * Math.sin(4 * Math.PI * t),
        bob: 0.09 * Math.abs(beat),
        squash: 1 + 0.04 * beat,
        footL: 0.4 * beat,
        footR: -0.4 * beat,
        glow: 0.35,
        mouth: 0.6,
        lookX: 0.3 * Math.sin(4 * Math.PI * t),
      });
    }
    case 'tap-foot': {
      const tap = Math.max(0, Math.sin(10 * Math.PI * t));
      return mixed({
        footR: 0.45 * tap,
        armL: 0.95,
        armR: 0.95,
        bob: 0.012 * tap,
        lookX: -0.4 * dir,
        lookY: -0.1,
        lean: 0.04 * dir,
      });
    }
    case 'scratch':
      return mixed({
        armR: 2.35 + 0.16 * Math.sin(22 * Math.PI * t),
        lookY: 0.5,
        lookX: 0.3,
        lean: 0.07,
        yaw: 0.12,
        mouth: 0.15,
      });
    case 'peek': {
      const out = Math.sin(Math.PI * t);
      return mixed({
        lean: 0.28 * dir * out,
        yaw: 0.55 * dir,
        lookX: 0.95 * dir,
        lookY: 0.1,
        bob: -0.02 * out,
      });
    }
    case 'wave':
      return mixed({
        armR: 1.95 + 0.38 * Math.sin(10 * Math.PI * t),
        mouth: 0.6,
        lookX: 0,
        lookY: 0.1,
        glow: 0.2,
      });
    case 'spin': {
      const turn = t * t * (3 - 2 * t);
      return {
        ...mixed({ armL: 1.44, armR: 1.44, glow: 0.3 }),
        yaw: base.yaw + 2 * Math.PI * turn,
      };
    }
    case 'hop': {
      const hop = Math.abs(Math.sin(3 * Math.PI * t));
      return mixed({
        bob: 0.14 * hop,
        squash: 1 + 0.06 * (hop - 0.6),
        armL: 1.2 + 0.8 * hop,
        armR: 1.2 + 0.8 * hop,
        footL: 0.3 * hop,
        footR: 0.3 * hop,
        mouth: 0.7,
      });
    }
    case 'yawn': {
      const open = Math.sin(Math.PI * t);
      return mixed({
        mouth: 0.95 * open,
        blink: 1 - 0.85 * open,
        armL: 1 + 0.9 * open,
        armR: 0.42,
        lookY: 0.35 * open,
        squash: 1 + 0.04 * open,
      });
    }
  }
}

/** Eyes and a little turn of the head towards a point, such as the cursor.
 * `x` and `y` run from -1 to 1 around Tomy; 0, 0 changes nothing. */
export function gazePose(
  base: Pose,
  gaze: { x: number; y: number } | null,
): Pose {
  if (!gaze) return base;
  const x = clamp(gaze.x, -1, 1),
    y = clamp(gaze.y, -1, 1);
  return {
    ...base,
    lookX: blend(base.lookX, x, 0.85),
    lookY: blend(base.lookY, y, 0.85),
    yaw: base.yaw + 0.3 * x,
  };
}

/** One step of the routine. */
export type Beat =
  | { readonly kind: 'antic'; readonly antic: Antic; readonly wait: number }
  | { readonly kind: 'visit'; readonly wait: number }
  | { readonly kind: 'nap'; readonly wait: number; readonly length: number };

export interface Routine {
  /** The most recent antics, newest last. */
  readonly recent: readonly Antic[];
  readonly beats: number;
  /** Beats since the last trip somewhere. */
  readonly sinceVisit: number;
  readonly sinceNap: number;
}

export const startRoutine = (): Routine => ({
  recent: [],
  beats: 0,
  sinceVisit: 0,
  sinceNap: 0,
});

export interface RoutineOptions {
  /** Trips to page sections are possible now. */
  readonly visits: boolean;
  /** Spaces everything out after the learner has said "not now". */
  readonly calm?: boolean;
}

/** Antics a learner shouldn't see twice in a row, or too close together. */
const NO_REPEAT = 4;

/**
 * Picks what comes next and how long to wait first. Never repeats one of the
 * last few antics, visits every second or third beat while visits are on and
 * naps now and then, so the routine feels random without getting noisy.
 */
export function nextBeat(
  routine: Routine,
  { visits, calm = false }: RoutineOptions,
  random: () => number = Math.random,
): { beat: Beat; routine: Routine } {
  const stretch = calm ? 2.2 : 1;
  const wait = (min: number, spread: number) =>
    Math.round((min + random() * spread) * stretch);
  const beats = routine.beats + 1;
  // The first trip comes early, so the help shows within a few seconds.
  const visitDue =
    visits &&
    (routine.beats === 1 ||
      routine.sinceVisit >= 3 ||
      (routine.sinceVisit >= 2 && random() < 0.5));
  if (visitDue)
    return {
      beat: { kind: 'visit', wait: wait(3_500, 3_000) },
      routine: {
        ...routine,
        beats,
        sinceVisit: 0,
        sinceNap: routine.sinceNap + 1,
      },
    };
  if (routine.sinceNap >= 7 && random() < 0.35)
    return {
      beat: {
        kind: 'nap',
        wait: wait(4_000, 2_500),
        length: wait(9_000, 6_000),
      },
      routine: {
        ...routine,
        beats,
        sinceVisit: routine.sinceVisit + 1,
        sinceNap: 0,
      },
    };
  const pool = antics.filter((name) => !routine.recent.includes(name));
  const antic = pool[Math.floor(random() * pool.length)] ?? antics[0];
  return {
    beat: {
      kind: 'antic',
      antic,
      // The very first antic comes quickly, so Tomy never looks frozen.
      wait: routine.beats === 0 ? wait(1_200, 800) : wait(3_000, 3_500),
    },
    routine: {
      recent: [...routine.recent, antic].slice(-NO_REPEAT),
      beats,
      sinceVisit: routine.sinceVisit + 1,
      sinceNap: routine.sinceNap + 1,
    },
  };
}

/** Visits each stop once, in a shuffled order, before any repeats. Never
 * starts a new round with the stop it ended on. */
export function nextStop<T extends string>(
  available: readonly T[],
  seen: readonly T[],
  random: () => number = Math.random,
): T | undefined {
  if (!available.length) return undefined;
  const fresh = available.filter((id) => !seen.includes(id));
  const last = seen[seen.length - 1];
  const pool = fresh.length
    ? fresh
    : available.length > 1
      ? available.filter((id) => id !== last)
      : available;
  return pool[Math.floor(random() * pool.length)];
}

/** Asleep on his feet: eyes shut, head down, slow deep breaths. */
export function napPose(base: Pose, seconds: number): Pose {
  const breath = Math.sin(seconds * 1.4);
  return {
    ...base,
    blink: 0.04,
    wink: 0,
    lookX: 0,
    lookY: -0.45,
    yaw: base.yaw * 0.3,
    lean: 0.05,
    bob: -0.02 + 0.02 * breath,
    squash: 1 + 0.025 * breath,
    armL: 0.3,
    armR: 0.3,
    mouth: 0.12 + 0.08 * Math.max(0, breath),
    glow: 0,
  };
}
