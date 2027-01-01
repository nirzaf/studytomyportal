import {
  BoxGeometry,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Solid } from './model';

/*
 * Turns a solid into Three.js geometry. Shapes that keep their proportions
 * under scaling share one unit geometry; the rest are built per size and kept,
 * so a scene that redraws builds nothing new.
 */

export interface SolidShape {
  readonly geometry: BufferGeometry;
  readonly scale: readonly [number, number, number];
  /** Faceted shapes are drawn with flat shading so each side reads clearly. */
  readonly flat: boolean;
}

const cache = new Map<string, BufferGeometry>();
function kept(key: string, make: () => BufferGeometry): BufferGeometry {
  let geometry = cache.get(key);
  if (!geometry) {
    geometry = make();
    cache.set(key, geometry);
  }
  return geometry;
}

const positive = (size: Solid['size']) =>
  size.map((s) => Math.max(s, 0.001)) as [number, number, number];
const ONE = [1, 1, 1] as const;
const SQUARE = [
  [-0.5, -0.5],
  [0.5, -0.5],
  [0.5, 0.5],
  [-0.5, 0.5],
] as const;

/** Whole numbers from 3 to 8 give facets; anything else is round. */
export function facets(sides: number | undefined): number | undefined {
  if (sides === undefined) return undefined;
  const n = Math.round(sides);
  return n >= 3 && n <= 8 ? n : undefined;
}

export function solidShape(solid: Solid): SolidShape {
  const size = positive(solid.size);
  const key = size.map((s) => s.toFixed(3)).join(',');
  const sides = facets(solid.sides);
  switch (solid.shape) {
    case 'box': {
      const [w, h, d] = size;
      const radius = Math.min(0.04, Math.min(w, h, d) * 0.18);
      return {
        geometry: kept(`box:${key}`, () =>
          radius < 0.004
            ? new BoxGeometry(w, h, d)
            : new RoundedBoxGeometry(w, h, d, 3, radius),
        ),
        scale: ONE,
        flat: false,
      };
    }
    case 'plate': {
      const [w, h, d] = size;
      const outline = solid.outline ?? SQUARE;
      return {
        geometry: kept(`plate:${key}:${outline.join(';')}`, () => {
          const shape = new Shape();
          outline.forEach(([x, y], i) =>
            i ? shape.lineTo(x * w, y * h) : shape.moveTo(x * w, y * h),
          );
          return new ExtrudeGeometry(shape, {
            depth: d,
            bevelEnabled: false,
          }).translate(0, 0, -d / 2);
        }),
        scale: ONE,
        flat: true,
      };
    }
    case 'sphere':
      return {
        geometry: kept('sphere', () => new SphereGeometry(0.5, 32, 20)),
        scale: size,
        flat: false,
      };
    case 'cylinder': {
      const taper = Math.min(4, Math.max(0, solid.taper ?? 1));
      const segments = sides ?? 32;
      return {
        geometry: kept(
          `cylinder:${taper.toFixed(3)}:${segments}`,
          () => new CylinderGeometry(0.5 * taper, 0.5, 1, segments),
        ),
        scale: size,
        flat: sides !== undefined,
      };
    }
    case 'cone': {
      const segments = sides ?? 32;
      return {
        geometry: kept(
          `cone:${segments}`,
          () => new ConeGeometry(0.5, 1, segments),
        ),
        scale: size,
        flat: sides !== undefined,
      };
    }
    case 'torus': {
      const [w, t, d] = size;
      const tube = Math.min(t, Math.min(w, d) / 2) / 2;
      const ratio = tube / (Math.min(w, d) / 2);
      // A unit ring lying flat, stretched to the width and depth asked for.
      return {
        geometry: kept(`torus:${ratio.toFixed(3)}`, () =>
          new TorusGeometry(0.5 - ratio * 0.5, ratio * 0.5, 14, 40).rotateX(
            Math.PI / 2,
          ),
        ),
        scale: [w, (tube * 2) / (ratio || 1), d],
        flat: false,
      };
    }
    case 'capsule': {
      const [w, h, d] = size;
      const radius = Math.min(w, d) / 2;
      return {
        geometry: kept(
          `capsule:${radius.toFixed(3)}:${h.toFixed(3)}`,
          () => new CapsuleGeometry(radius, Math.max(0, h - radius * 2), 6, 20),
        ),
        scale: [w / (radius * 2), 1, d / (radius * 2)],
        flat: false,
      };
    }
  }
}

export interface SolidFinish {
  readonly roughness: number;
  readonly metalness: number;
  readonly opacity: number;
  readonly glow: number;
}

export function solidFinish(solid: Solid): SolidFinish {
  const glow = Math.min(1, Math.max(0, solid.glow ?? 0));
  const opacity = 1 - Math.min(0.9, Math.max(0, solid.clear ?? 0));
  const roughness = Math.min(
    1,
    Math.max(0.04, solid.rough ?? (solid.metal ? 0.3 : 0.62)),
  );
  return { roughness, metalness: solid.metal ? 0.75 : 0, opacity, glow };
}
