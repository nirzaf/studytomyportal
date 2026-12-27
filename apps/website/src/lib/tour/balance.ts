/** An equation as a balance: boxes that all hold the same hidden number, and weights of 1. */

export interface Side { boxes: number; ones: number }
export interface Scale {
  left: Side;
  right: Side;
  /** The number inside every box. The balance knows it, so the picture can never lie. */
  box: number;
}
export type SideName = 'left' | 'right';
export type Item = keyof Side;

export const weightOf = (side: Side, box: number) => side.boxes * box + side.ones;

export function relation(scale: Scale): '=' | '<' | '>' {
  const difference = weightOf(scale.left, scale.box) - weightOf(scale.right, scale.box);
  return difference === 0 ? '=' : difference < 0 ? '<' : '>';
}

/** "2x + 3", "x" or "0". */
export function sideText({ boxes, ones }: Side): string {
  const parts = [];
  if (boxes) parts.push(boxes === 1 ? 'x' : `${boxes}x`);
  if (ones || !boxes) parts.push(String(ones));
  return parts.join(' + ');
}

export const equationText = (scale: Scale) => `${sideText(scale.left)} ${relation(scale)} ${sideText(scale.right)}`;

export function take(scale: Scale, side: SideName, item: Item): Scale {
  if (scale[side][item] === 0) return scale;
  return { ...scale, [side]: { ...scale[side], [item]: scale[side][item] - 1 } };
}

/** How many equal groups both sides can be shared into, or null when sharing would not help yet. */
export function shareInto(scale: Scale): number | null {
  const [boxesOnly, onesOnly] = scale.left.boxes ? [scale.left, scale.right] : [scale.right, scale.left];
  const groups = boxesOnly.boxes;
  if (relation(scale) !== '=' || groups < 2 || boxesOnly.ones || onesOnly.boxes || onesOnly.ones % groups) return null;
  return groups;
}

export function share(scale: Scale): Scale {
  const groups = shareInto(scale);
  if (!groups) return scale;
  const part = ({ boxes, ones }: Side): Side => ({ boxes: boxes / groups, ones: ones / groups });
  return { ...scale, left: part(scale.left), right: part(scale.right) };
}

/** True when one box sits alone against weights, and they balance. */
export function solved(scale: Scale): boolean {
  const alone = (side: Side) => side.boxes === 1 && side.ones === 0;
  return relation(scale) === '=' && ((alone(scale.left) && !scale.right.boxes) || (alone(scale.right) && !scale.left.boxes));
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The next useful thing to notice. It never gives away the number in the box. */
export function advice(scale: Scale): string {
  const { left, right } = scale;
  if (solved(scale)) return `One box balances ${left.boxes ? right.ones : left.ones}.`;
  const difference = weightOf(left, scale.box) - weightOf(right, scale.box);
  if (difference !== 0) {
    const [light, heavy] = difference < 0 ? ['left', 'right'] : ['right', 'left'];
    return `The ${light} side is lighter now. Do the same to the ${heavy} side.`;
  }
  const groups = shareInto(scale);
  if (groups) return `${count(groups, 'box balances', 'boxes balance')} ${left.ones + right.ones}. Share both sides into ${groups} equal groups.`;
  if (left.boxes && right.boxes) return 'There are boxes on both sides. Take one box off each.';
  return 'Tap a weight to lift it off. Keep both sides level until one box is alone.';
}

export const TILT_LIMIT = 13;

/**
 * Where the beam comes to rest, in degrees. Positive tips to the right.
 *
 * A real beam's centre of mass hangs a little below its pivot, so it settles where that
 * pull balances the difference in load. That gives an arctangent, up to the end stops.
 */
export function restingTilt(scale: Scale): number {
  const difference = weightOf(scale.right, scale.box) - weightOf(scale.left, scale.box);
  const angle = (Math.atan(difference * 0.14) * 180) / Math.PI;
  return Math.max(-TILT_LIMIT, Math.min(TILT_LIMIT, angle));
}

export interface Swing { angle: number; speed: number }

/** One step of a lightly damped beam. More load means more inertia, so a full balance swings more slowly. */
export function swingStep(swing: Swing, target: number, load: number, dt: number): Swing {
  const pull = 60 / (1 + load * 0.06);
  const drag = 2 * 0.2 * Math.sqrt(pull);
  const speed = swing.speed + (pull * (target - swing.angle) - drag * swing.speed) * dt;
  let angle = swing.angle + speed * dt;
  if (Math.abs(angle) <= TILT_LIMIT) return { angle, speed };
  // The beam knocks against its stop and loses most of its speed.
  angle = Math.sign(angle) * TILT_LIMIT;
  return { angle, speed: -speed * 0.25 };
}
