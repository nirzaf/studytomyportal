/** The mute cue is part of Tomy's face, not a second floating layer. */
export const TAPE_PEEL_MS = 360;

/**
 * Return how far the tape has peeled: 0 is stuck on, 1 is gone.
 * Owned by the renderer's existing animation clock. A quick re-mute cancels
 * the peel, and mounting/reloading an already unmuted Tomy never plays it.
 */
export function tapeMotion(initialMuted = false) {
  let wasMuted = initialMuted;
  let released = -Infinity;
  return (muted: boolean, still: boolean, now: number) => {
    if (muted || still) released = -Infinity;
    else if (wasMuted) released = now;
    wasMuted = muted;
    if (muted) return 0;
    const t = Math.max(0, Math.min(1, (now - released) / TAPE_PEEL_MS));
    // Quick initial lift, then let the free end curl away.
    return 1 - (1 - t) ** 2;
  };
}
