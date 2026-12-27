/**
 * The time inside an experiment, kept outside React so sixty updates a second do not
 * re-render the page. The pictures and readings subscribe to it.
 */
export class RunClock {
  time = 0;
  private listeners = new Set<() => void>();

  /** An arrow function, so it can be handed to useSyncExternalStore as it is. */
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  set(time: number) {
    this.time = time;
    this.listeners.forEach((listener) => listener());
  }

  /**
   * Moves on by a real frame's length at the chosen speed. A very long frame, such as
   * after the browser was busy, counts as a tenth of a second so nothing is skipped.
   */
  advance(frameSeconds: number, playback: number, endTime: number): boolean {
    this.set(Math.min(endTime, this.time + Math.min(Math.max(frameSeconds, 0), 0.1) * playback));
    return this.time >= endTime;
  }
}
