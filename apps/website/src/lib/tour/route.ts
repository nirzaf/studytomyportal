/** A learning path as a railway line: courses open in order, one of two is a choice, and a certificate waits at the end. */

export type CourseId = 'forces' | 'floating' | 'light' | 'electricity';
export type Branch = 'light' | 'electricity';
export type StopId = CourseId | 'certificate';
export type Status = 'finished' | 'open' | 'locked';

/** `branch` stays empty until one of the two last courses is chosen. */
export interface Route { done: readonly CourseId[]; branch: Branch | null }

export const START: Route = { done: [], branch: null };

const BEFORE: Record<StopId, readonly CourseId[]> = {
  forces: [],
  floating: ['forces'],
  light: ['floating'],
  electricity: ['floating'],
  certificate: ['forces', 'floating'],
};

export function statusOf(stop: StopId, { done }: Route): Status {
  if (stop === 'certificate') {
    const elective = done.includes('light') || done.includes('electricity');
    return elective && BEFORE.certificate.every((course) => done.includes(course)) ? 'finished' : 'locked';
  }
  if (done.includes(stop)) return 'finished';
  return BEFORE[stop].every((course) => done.includes(course)) ? 'open' : 'locked';
}

/** Where the train should be: at the course to do next, waiting where the line splits, or at the end. */
export function nextStop(route: Route): StopId {
  if (!route.done.includes('forces')) return 'forces';
  if (!route.done.includes('floating')) return 'floating';
  return statusOf('certificate', route) === 'finished' ? 'certificate' : (route.branch ?? 'floating');
}

export function finish(route: Route, course: CourseId): Route {
  return statusOf(course, route) === 'open' ? { ...route, done: [...route.done, course] } : route;
}

export interface Train { at: number; speed: number }

const TOP_SPEED = 190;
const PULL = 95;
const BRAKE = 80;

/** Pulls away, runs at a steady speed and brakes in time to stop at the platform. */
export function trainStep({ at, speed }: Train, target: number, dt: number): Train {
  const left = target - at;
  if (left <= 0) return { at: target, speed: 0 };
  const canStopFrom = Math.sqrt(2 * BRAKE * left);
  const next = Math.min(TOP_SPEED, speed + PULL * dt, Math.max(canStopFrom, 6));
  const moved = next * dt;
  return moved >= left ? { at: target, speed: 0 } : { at: at + moved, speed: next };
}
