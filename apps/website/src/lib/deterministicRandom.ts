/**
 * Returns a stable pseudo-random value in the range [0, 1) for a numeric seed.
 * Use this for decorative render-time variation so React receives identical
 * output when a component renders more than once or hydrates on the client.
 */
export function deterministicRandom(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}
