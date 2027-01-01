/*
 * A rough split between devices that can afford the 3D view's extras and
 * those that should get a lighter version. Both tiers show the same scene
 * with the same colours; the light tier draws fewer pixels, uses smaller
 * shadow maps and keeps idle motion short.
 */

export type Tier = 'high' | 'low';

export interface TierHints {
  readonly cores?: number;
  readonly memory?: number;
  readonly saveData?: boolean;
  readonly width?: number;
}

export function tierFor({ cores, memory, saveData, width }: TierHints): Tier {
  if (saveData) return 'low';
  if (memory !== undefined && memory <= 2) return 'low';
  if (cores !== undefined && cores <= 4 && (memory ?? 4) <= 4) return 'low';
  // Small screens are usually phones, which run hotter on long animations.
  if (width !== undefined && width < 600 && (cores ?? 8) <= 6) return 'low';
  return 'high';
}

export function deviceTier(): Tier {
  if (typeof navigator === 'undefined') return 'high';
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return tierFor({
    cores: nav.hardwareConcurrency,
    memory: nav.deviceMemory,
    saveData: nav.connection?.saveData,
    width: typeof window === 'undefined' ? undefined : window.innerWidth,
  });
}

export interface TierSettings {
  /** Most device pixels per CSS pixel. */
  readonly dpr: number;
  readonly shadowMap: number;
  readonly idleSeconds: number;
}

export const TIERS: Readonly<Record<Tier, TierSettings>> = {
  high: { dpr: 2, shadowMap: 2048, idleSeconds: 10 },
  low: { dpr: 1.5, shadowMap: 1024, idleSeconds: 5 },
};

export function prefersStill(): boolean {
  return (
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}
