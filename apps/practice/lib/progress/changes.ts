export const progressEvent = 'studytomy-progress-write';

export function progressChanged() {
  if (typeof window !== 'undefined')
    window.dispatchEvent(new Event(progressEvent));
}
