/**
 * How Tomy gets from one spot to another: a crouch, a few running strides,
 * a leap and a squashy landing, all as plain numbers so both renderers and
 * the tests share one timeline.
 *
 * Offsets are CSS pixels from the destination, so the last frame is always
 * `{ x: 0, y: 0 }` and the dock's own layout box never moves during travel.
 */
import type { Pose } from './pose';

export type TravelKind = 'scoot' | 'hop' | 'run' | 'fade';
export type TravelPhaseKind = 'crouch' | 'run' | 'air' | 'land';

export interface TravelPhase {
  readonly kind: TravelPhaseKind;
  readonly start: number;
  readonly end: number;
}

export interface TravelPlan {
  readonly kind: TravelKind;
  /** Where the journey starts, relative to the destination. */
  readonly from: { readonly x: number; readonly y: number };
  readonly distance: number;
  /** Which way Tomy faces on the way. */
  readonly dir: -1 | 1;
  /** -1 to 1: how much of the trip goes left or right. Tomy leans into it. */
  readonly drift: number;
  readonly duration: number;
  readonly phases: readonly TravelPhase[];
  readonly strides: number;
  /** Share of the distance covered on foot before the leap. */
  readonly runShare: number;
  /** Peak height of the leap, in pixels. */
  readonly lift: number;
  /** Height of each running stride, in pixels. */
  readonly stride: number;
  /** A forward roll in the air, kept for long leaps. */
  readonly flip: boolean;
  /** Little step backwards while crouching, in pixels. */
  readonly windUp: number;
  /** How hard the landing squashes him (0 to 1). */
  readonly impact: number;
}

/** One moment of the journey, for the dock (x, y) and the body (the rest). */
export interface TravelFrame {
  readonly x: number;
  readonly y: number;
  readonly lift: number;
  readonly sx: number;
  readonly sy: number;
  readonly rot: number;
}

export interface TravelOptions {
  /** prefers-reduced-motion: fade out and in, with no movement on screen. */
  readonly reduced?: boolean;
  /** Already moving: skip the crouch and keep going. */
  readonly airborne?: boolean;
  /** Facing to keep when the trip is mostly up or down. */
  readonly dir?: -1 | 1;
}

export const FADE_MS = 360;
/** Shorter moves than this are not worth an animation. */
const MIN_DISTANCE = 2;

const clamp = (n: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, n));
const smooth = (u: number) => {
  const v = clamp(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export function planTravel(
  dx: number,
  dy: number,
  { reduced = false, airborne = false, dir }: TravelOptions = {},
): TravelPlan | null {
  const distance = Math.hypot(dx, dy);
  if (!Number.isFinite(distance) || distance < MIN_DISTANCE) return null;
  // Moving from +dx towards 0 means heading in the -dx direction.
  const heading: -1 | 1 = dx > 0 ? -1 : 1;
  const facing: -1 | 1 = Math.abs(dx) >= 12 ? heading : (dir ?? heading);
  const base = {
    from: { x: dx, y: dy },
    distance,
    dir: facing,
    drift: -dx / distance,
  };
  if (reduced)
    return {
      ...base,
      kind: 'fade',
      duration: FADE_MS,
      phases: [],
      strides: 0,
      runShare: 0,
      lift: 0,
      stride: 0,
      flip: false,
      windUp: 0,
      impact: 0,
    };

  let kind: TravelKind;
  let crouch: number, run: number, air: number, land: number;
  let strides = 0,
    lift: number,
    impact: number,
    flip = false;
  if (distance < 40) {
    // Arrow keys and small nudges: a quick skip, no wind-up.
    kind = 'scoot';
    crouch = 0;
    run = 0;
    air = clamp(150 + distance * 1.6, 150, 220);
    land = 130;
    lift = 5 + distance * 0.15;
    impact = 0.1;
  } else if (distance < 150) {
    kind = 'hop';
    crouch = airborne ? 0 : 110;
    run = 0;
    air = 240 + distance * 0.7;
    land = 230;
    lift = clamp(16 + distance * 0.16, 16, 40);
    impact = 0.2;
  } else {
    kind = 'run';
    crouch = airborne ? 0 : 120;
    strides = clamp(Math.round((distance * 0.55) / 90), 2, 5);
    run = strides * 125;
    const leap = distance * 0.45;
    air = clamp(280 + leap * 0.35, 320, 520);
    land = 260;
    lift = clamp(24 + leap * 0.12, 32, 64);
    impact = 0.26;
    flip = distance >= 420;
  }
  const phases: TravelPhase[] = [];
  let at = 0;
  for (const [name, ms] of [
    ['crouch', crouch],
    ['run', run],
    ['air', air],
    ['land', land],
  ] as const) {
    if (ms <= 0) continue;
    phases.push({ kind: name, start: at, end: at + ms });
    at += ms;
  }
  return {
    ...base,
    kind,
    duration: Math.round(at),
    phases,
    strides,
    runShare: kind === 'run' ? 0.55 : 0,
    lift,
    stride: clamp(distance * 0.02, 6, 12),
    flip,
    windUp: crouch ? Math.min(7, distance * 0.05) : 0,
    impact,
  };
}

/** The phase at `t` milliseconds, and how far through it (0 to 1). */
export function phaseAt(plan: TravelPlan, t: number) {
  const { phases } = plan;
  if (!phases.length) return null;
  const time = clamp(t, 0, plan.duration);
  const phase = phases.find((p) => time < p.end) ?? phases[phases.length - 1];
  return {
    phase,
    u: clamp((time - phase.start) / (phase.end - phase.start), 0, 1),
  };
}

const crouchSquash = 0.18;
const restFrame: TravelFrame = { x: 0, y: 0, lift: 0, sx: 1, sy: 1, rot: 0 };

export function travelFrame(plan: TravelPlan, t: number): TravelFrame {
  if (plan.kind === 'fade') {
    return t < plan.duration * 0.45
      ? { ...restFrame, ...plan.from }
      : restFrame;
  }
  const at = phaseAt(plan, t);
  if (!at || t >= plan.duration) return restFrame;
  const { phase, u } = at;
  const { from, distance, drift, runShare } = plan;
  const crouched = plan.phases[0]?.kind === 'crouch';
  const lean = 11 * drift;
  const flipTurn = plan.flip ? 360 * plan.dir : 0;
  // g is how much of the distance is done (can dip below 0 for the wind-up).
  let g = 0,
    lift = 0,
    sy = 1,
    rot = 0;
  switch (phase.kind) {
    case 'crouch':
      g = -(plan.windUp / distance) * Math.sin(Math.PI * u);
      sy = 1 - crouchSquash * Math.sin((Math.PI / 2) * u);
      rot = -0.3 * lean * u;
      break;
    case 'run': {
      g = runShare * (0.35 * u * u + 0.65 * u);
      const k = u * plan.strides;
      const step = Math.sin(Math.PI * (k % 1));
      lift = plan.stride * step;
      sy = 0.94 + 0.12 * step;
      if (crouched && k < 0.35)
        sy = mix(1 - crouchSquash, sy, smooth(k / 0.35));
      rot = lean * smooth(k / 0.6);
      break;
    }
    case 'air': {
      g = runShare + (1 - runShare) * u;
      lift = plan.lift * 4 * u * (1 - u);
      // Run strides end on a footfall; a standing hop starts from the crouch.
      const start =
        plan.kind === 'run' ? 0.94 : crouched ? 1 - crouchSquash : 1;
      sy =
        u < 0.18
          ? mix(start, 1.13, u / 0.18)
          : u < 0.6
            ? mix(1.13, 1, (u - 0.18) / 0.42)
            : mix(1, 1.05, (u - 0.6) / 0.4);
      const takeOff = plan.kind === 'run' ? lean : 0.6 * lean;
      rot = plan.flip
        ? takeOff * (1 - u) + flipTurn * smooth((u - 0.08) / 0.84)
        : takeOff * Math.cos(Math.PI * u);
      break;
    }
    case 'land': {
      g = 1;
      // A squash on impact that springs back and settles exactly at rest.
      const wobble = Math.exp(-4 * u) * Math.cos(2.6 * Math.PI * u) * (1 - u);
      sy = 1 - plan.impact * wobble;
      const airEnd = plan.flip ? 0 : -(plan.kind === 'run' ? lean : 0.6 * lean);
      rot = flipTurn + airEnd * (1 - u) * (1 - u);
      break;
    }
  }
  return {
    x: from.x * (1 - g),
    y: from.y * (1 - g),
    lift,
    sy,
    sx: 1 + (1 - sy) * 0.85,
    rot,
  };
}

const px = (n: number) => (Math.abs(n) < 0.005 ? '0' : n.toFixed(2)) + 'px';
const num = (n: number) => +n.toFixed(4);

export interface BodyState {
  lift: number;
  sx: number;
  sy: number;
  rot: number;
}

/**
 * Keyframes for the Web Animations API. The dock gets `translate` (the path
 * along the ground), the body gets the hop, squash and lean, and the shadow
 * shrinks while he is in the air. `start` blends from a body caught mid-move.
 */
export function travelKeyframes(plan: TravelPlan, start?: BodyState) {
  if (plan.kind === 'fade') {
    const from = `${px(plan.from.x)} ${px(plan.from.y)}`;
    return {
      dock: [
        { offset: 0, translate: from, opacity: 1 },
        { offset: 0.45, translate: from, opacity: 0 },
        { offset: 0.46, translate: '0px 0px', opacity: 0 },
        { offset: 1, translate: '0px 0px', opacity: 1 },
      ] as Keyframe[],
      body: [] as Keyframe[],
      shadow: [] as Keyframe[],
    };
  }
  const samples = Math.max(2, Math.ceil(plan.duration / 16));
  const blend = 90;
  const dock: Keyframe[] = [];
  const body: Keyframe[] = [];
  const shadow: Keyframe[] = [];
  const top = Math.max(plan.lift, plan.stride, 1);
  for (let i = 0; i <= samples; i++) {
    const offset = i / samples;
    const t = offset * plan.duration;
    const f = travelFrame(plan, i === samples ? plan.duration : t);
    let { lift, sx, sy, rot } = f;
    if (start && t < blend) {
      const k = smooth(t / blend);
      lift = mix(start.lift, lift, k);
      sx = mix(start.sx, sx, k);
      sy = mix(start.sy, sy, k);
      rot = mix(start.rot, rot, k);
    }
    dock.push({ offset, translate: `${px(f.x)} ${px(f.y)}` });
    body.push({
      offset,
      translate: `0px ${px(-lift)}`,
      scale: `${num(sx)} ${num(sy)}`,
      rotate: `${num(rot)}deg`,
    });
    shadow.push({ offset, scale: `${num(1 - 0.5 * (lift / top))}` });
  }
  return { dock, body, shadow };
}

const tuck = (u: number) => Math.sin(Math.PI * clamp(u, 0, 1));

/**
 * Arms, feet and face for the journey, blended in at the start and out
 * during the landing so the renderer hands back to the mood smoothly.
 */
export function travelPose(base: Pose, plan: TravelPlan, t: number): Pose {
  if (plan.kind === 'fade' || t < 0 || t >= plan.duration) return base;
  const at = phaseAt(plan, t);
  if (!at) return base;
  const { phase, u } = at;
  const { dir } = plan;
  const crouched = plan.phases[0]?.kind === 'crouch';
  let target: Pose = {
    ...base,
    yaw: 0.42 * dir,
    lean: 0,
    bob: 0,
    squash: 1,
    lookX: 0.85 * dir,
    lookY: 0,
    blink: 1,
    mouth: 0.3,
    footL: 0,
    footR: 0,
  };
  let weight = 1;
  switch (phase.kind) {
    case 'crouch':
      weight = smooth(u / 0.6);
      target = { ...target, armL: 0.15, armR: 0.15, lookY: 0.15 };
      break;
    case 'run': {
      const k = u * plan.strides;
      // One stride per foot, arms swinging against the legs.
      const step = Math.sin(Math.PI * k);
      const swing = crouched ? smooth(k / 0.4) : 1;
      target = {
        ...target,
        armL: mix(0.15, 0.95 - 0.55 * step, swing),
        armR: mix(0.15, 0.95 + 0.55 * step, swing),
        footL: step,
        footR: -step,
        mouth: 0.45,
      };
      if (plan.phases[0]?.kind !== 'run') break;
      weight = smooth(k / 0.5);
      break;
    }
    case 'air': {
      const reach = smooth(u / 0.3);
      const arm = plan.kind !== 'run' && crouched ? 0.15 : 0.95;
      target = {
        ...target,
        armL: mix(arm, 2.15, reach),
        armR: mix(arm, 2.15, reach),
        footL: 0.8 * tuck(u * 1.1),
        footR: 0.8 * tuck(u * 1.1),
        mouth: 0.8,
        glow: 0.25 * tuck(u),
        lookY: 0.2 * (1 - u),
      };
      if (plan.phases[0]?.kind === 'air') weight = smooth(u / 0.25);
      break;
    }
    case 'land': {
      const flop = Math.exp(-5 * u);
      target = {
        ...target,
        armL: mix(base.armL, 2.15, flop),
        armR: mix(base.armR, 2.15, flop),
        mouth: 0.6 * flop,
        // Eyes squeeze shut on impact.
        blink: u < 0.2 ? 0.35 + 3.25 * u : 1,
        lookY: -0.1 * flop,
      };
      weight = 1 - smooth((u - 0.45) / 0.55);
      break;
    }
  }
  const out = {} as Record<keyof Pose, number>;
  for (const key of Object.keys(base) as (keyof Pose)[])
    out[key] = mix(base[key], target[key], weight);
  return out as Pose;
}
