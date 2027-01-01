/** Kept apart from the 3D view, so the player can ask without loading it. */
/** True when this browser can draw the 3D view at all. */
export function canShow3D(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}
