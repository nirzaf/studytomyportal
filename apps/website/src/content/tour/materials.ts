import type { Material } from '@/lib/tour/buoyancy';

export type MaterialId = 'cork' | 'teak' | 'ice' | 'egg' | 'granite';

/**
 * Typical densities at room temperature, and at 0 °C for ice. Real samples vary a little.
 * `label` is how far down the picture the name stands, clear of the waterline and the arrows.
 */
export const MATERIALS: readonly (Material & { id: MaterialId; label: number })[] = [
  { id: 'cork', name: 'Cork', density: 0.24, width: 5, height: 5.4, shape: 'box', label: 0.6 },
  { id: 'teak', name: 'Teak', density: 0.65, width: 8, height: 5, shape: 'box', label: 0.7 },
  { id: 'ice', name: 'Ice', density: 0.92, width: 6.4, height: 6, shape: 'box', label: 0.6 },
  { id: 'egg', name: 'Egg', density: 1.08, width: 6, height: 4.6, shape: 'round', label: 0.6 },
  { id: 'granite', name: 'Granite', density: 2.7, width: 6.4, height: 4.8, shape: 'round', label: 0.57 },
];

/** The size of the name on a picture this tall, in pixels. */
export const labelSize = (height: number) => Math.max(11.5, height * 0.21);
