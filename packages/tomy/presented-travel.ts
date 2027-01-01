/** Advance normal journeys in visible steps rather than jumping to catch up after a stall. */
export function nextPresentedTime(
  at: number,
  elapsed: number,
  duration: number,
) {
  return Math.min(duration, at + Math.max(0, Math.min(48, elapsed)));
}
