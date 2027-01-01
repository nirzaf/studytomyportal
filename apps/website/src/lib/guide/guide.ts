/** The rules behind the visual guides. Nothing here touches the page, so it can be tested alone. */

export type Gesture = 'tap' | 'slide' | 'drag' | 'type' | 'watch';

export interface GuideStep {
  /** The control or picture to point at, by the name in its `data-guide` attribute. */
  at: string;
  gesture: Gesture;
  /** For screen readers only. Everyone else sees the gesture itself. */
  say: string;
  /** The part of a group that the hand taps. Any choice in the group still counts. */
  hand?: string;
  /** slide: the value to reach. */
  to?: number;
  /** slide: that value as it is written on the page, such as "12 V". */
  shows?: string;
  /** drag: where it starts and ends, as shares of the picture's width and height. */
  path?: readonly [fromX: number, fromY: number, toX: number, toY: number];
  /** drag: another named thing to drag onto, instead of a path. */
  onto?: string;
  /** drag: a named slider that has the same effect, so using it counts too. */
  by?: string;
  /** type: what "do it for me" writes. */
  types?: string;
  /** Finished once this name is on the page, instead of straight after the gesture. */
  until?: string;
  /** Left out when it isn't on the page, such as a 3D-only control. */
  optional?: boolean;
}

export interface Box { x: number; y: number; width: number; height: number }
export interface Point { x: number; y: number }
export interface Range { min: number; max: number }

/** Close enough to count: 4% of the slider, which is less than one notch on every short slider. */
const nearly = ({ min, max }: Range) => (max - min) * 0.04;

/** A slider has done its job once it reaches the mark, or passes it from where it began. */
export function reached(from: number, to: number, value: number, range: Range): boolean {
  return to >= from ? value >= to - nearly(range) : value <= to + nearly(range);
}

export const alreadyThere = (value: number, to: number, range: Range) => Math.abs(value - to) <= nearly(range);

/** The middle of a slider's handle for a value. The handle never hangs over the ends of the track. */
export function handleAt(track: Box, value: number, { min, max }: Range, handle = 24): Point {
  const share = max === min ? 0 : Math.min(1, Math.max(0, (value - min) / (max - min)));
  return { x: track.x + handle / 2 + share * (track.width - handle), y: track.y + track.height / 2 };
}

export function overlap(a: Box, b: Box): Box {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  return { x, y, width: Math.max(0, Math.min(a.x + a.width, b.x + b.width) - x), height: Math.max(0, Math.min(a.y + a.height, b.y + b.height) - y) };
}

/** True when nearly all of a control can be seen, or most of something as big as a picture. */
export function comfortablySeen(thing: Box, seen: Box, window: Box): boolean {
  const enough = (size: number, room: number) => (size < room / 3 ? size * 0.92 : Math.min(size, room) * 0.7);
  return seen.width >= enough(thing.width, window.width) && seen.height >= enough(thing.height, window.height);
}

const clamp = (low: number, value: number, high: number) => Math.max(low, Math.min(high, value));

/** Something the remote should not cover, and how much it matters. */
export interface Avoid { box: Box; weight: number; interactive?: boolean }
export interface Place extends Point { spot: number }

/**
 * Where the small remote goes: the spot around the thing it is about that hides the least.
 * It stays inside `room`, the part of the demo that is on screen, and it keeps the spot it
 * already has unless another one is clearly better, so it doesn't jump about.
 */
export function placeRemote(thing: Box, remote: { width: number; height: number }, room: Box, avoid: readonly Avoid[] = [], spot?: number): Place {
  const gap = 12;
  const { width, height } = remote;
  const [left, center, right] = [thing.x, thing.x + (thing.width - width) / 2, thing.x + thing.width - width];
  const [top, middle, bottom] = [thing.y, thing.y + (thing.height - height) / 2, thing.y + thing.height - height];
  const [above, below] = [thing.y - gap - height, thing.y + thing.height + gap];
  const [before, after] = [thing.x - gap - width, thing.x + thing.width + gap];
  const spots: Point[] = [
    [center, above], [left, above], [right, above], [center, below], [left, below], [right, below],
    [before, middle], [before, top], [before, bottom], [after, middle], [after, top], [after, bottom],
    // Further away, past a line of text or the hand.
    [center, above - height], [center, below + height],
  ].map(([x, y]) => ({
    x: clamp(room.x + 8, x, Math.max(room.x + 8, room.x + room.width - width - 8)),
    y: clamp(room.y + 8, y, Math.max(room.y + 8, room.y + room.height - height - 8)),
  }));
  const costs = spots.map((at) => avoid.reduce((cost, { box, weight, interactive }) => {
    const covered = overlap({ ...at, width, height }, box);
    const area = covered.width * covered.height;
    return { total: cost.total + area * weight, blocked: cost.blocked + (interactive ? area * weight : 0) };
  }, { total: 0, blocked: 0 }));
  // Never retain a prettier/stickier spot by covering a real control when
  // another candidate leaves that control available. Text and scenery only
  // arbitrate candidates with equally clear interactive controls.
  const leastBlocked = Math.min(...costs.map(cost => cost.blocked));
  const available = costs.map((cost, index) => ({ cost, index })).filter(({ cost }) => cost.blocked === leastBlocked);
  const best = available.reduce((first, next) => next.cost.total < first.cost.total ? next : first).index;
  const chosen = spot !== undefined && spot in spots && costs[spot].blocked === leastBlocked &&
    costs[spot].total <= costs[best].total + width * height * 0.2 ? spot : best;
  return { ...spots[chosen], spot: chosen };
}

/**
 * Where to pick up again when the thing pointed at has gone, for example after Reset.
 * The nearest earlier step comes first, because later ones usually depend on it.
 */
export function stepToResume(steps: readonly GuideStep[], from: number, present: (step: GuideStep) => boolean): number | null {
  const usable = (index: number) => steps[index].gesture !== 'watch' && present(steps[index]);
  for (let index = Math.min(from, steps.length) - 1; index >= 0; index -= 1) if (usable(index)) return index;
  for (let index = from + 1; index < steps.length; index += 1) if (usable(index)) return index;
  return null;
}

/** Heights on the screen, as shares of the window, that decide which guide is showing. */
const ARRIVES = 0.7;
const LEAVES = 0.2;

/**
 * Only one guide shows at a time. The current one keeps its turn until its demo has nearly left
 * the screen, or all but left it if someone is following the guide.
 */
export function whoseTurn(places: ReadonlyMap<string, { top: number; bottom: number }>, now: string | null, height: number, followed = false): string | null {
  const current = now === null ? undefined : places.get(now);
  const [lowest, highest] = followed ? [height, height * 0.05] : [height * ARRIVES, height * LEAVES];
  if (current && current.top < lowest && current.bottom > highest) return now;
  for (const [id, { top, bottom }] of places) if (top < height * ARRIVES && bottom > height * ARRIVES) return id;
  return null;
}
