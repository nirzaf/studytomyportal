/** A light ray meeting a flat boundary between two clear materials. */

import { clamp } from './mathematics';

export type MediumId = 'air' | 'water' | 'glass' | 'custom';

export interface Medium {
  id: MediumId;
  name: string;
  index: number;
}

/** Rounded examples. Refractive index depends on the material and wavelength. */
export const MEDIA: Record<Exclude<MediumId, 'custom'>, Medium> = {
  air: { id: 'air', name: 'Air', index: 1 },
  water: { id: 'water', name: 'Water', index: 1.33 },
  glass: { id: 'glass', name: 'Glass', index: 1.5 },
};

export const OPTICS_LIMITS = {
  angle: { min: 0, max: 89, step: 1 },
  index: { min: 1, max: 2.5, step: 0.01 },
} as const;

export interface OpticsSetup {
  /** Degrees from the normal */
  angle: number;
  fromIndex: number;
  toIndex: number;
}

export const DEFAULT_OPTICS: OpticsSetup = { angle: 45, fromIndex: 1, toIndex: 1.5 };

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const degrees = (angle: number) => (angle * 180) / Math.PI;

export interface OpticsResult {
  incidence: number;
  /** Always equal to the angle of incidence. */
  reflection: number;
  /** Degrees from the normal, or null when all the light is reflected. */
  refraction: number | null;
  /** Largest angle that still lets light through, or null when light always gets through. */
  criticalAngle: number | null;
  totalInternalReflection: boolean;
  bends: 'towards-normal' | 'away-from-normal' | 'straight' | 'none';
  /** Share of the light that is reflected, from Fresnel's equations for unpolarised light. */
  reflectedShare: number;
}

export function traceRay(setup: OpticsSetup): OpticsResult {
  const incidence = clamp(setup.angle, 0, 90);
  const { fromIndex, toIndex } = setup;
  const criticalAngle = fromIndex > toIndex ? degrees(Math.asin(toIndex / fromIndex)) : null;
  const base = { incidence, reflection: incidence, criticalAngle };
  if (fromIndex === toIndex) {
    return { ...base, refraction: incidence, totalInternalReflection: false, bends: 'straight', reflectedShare: 0 };
  }
  // Snell's law: n₁ sin θ₁ = n₂ sin θ₂
  const sine = (fromIndex * Math.sin(radians(incidence))) / toIndex;

  if (sine > 1 + 1e-12) {
    return { ...base, refraction: null, totalInternalReflection: true, bends: 'none', reflectedShare: 1 };
  }
  const refraction = degrees(Math.asin(Math.min(1, sine)));
  const straight = Math.abs(refraction - incidence) < 1e-9;
  return {
    ...base,
    refraction,
    totalInternalReflection: false,
    bends: straight ? 'straight' : refraction < incidence ? 'towards-normal' : 'away-from-normal',
    reflectedShare: reflectance(fromIndex, toIndex, radians(incidence), radians(refraction)),
  };
}

function reflectance(n1: number, n2: number, incoming: number, outgoing: number): number {
  const cosIn = Math.cos(incoming);
  const cosOut = Math.cos(outgoing);
  const perpendicular = ((n1 * cosIn - n2 * cosOut) / (n1 * cosIn + n2 * cosOut)) ** 2;
  const parallel = ((n1 * cosOut - n2 * cosIn) / (n1 * cosOut + n2 * cosIn)) ** 2;
  return clamp((perpendicular + parallel) / 2, 0, 1);
}

export function mediumName(index: number): string {
  const known = Object.values(MEDIA).find((medium) => Math.abs(medium.index - index) < 1e-9);
  return known?.name ?? 'Custom material';
}
