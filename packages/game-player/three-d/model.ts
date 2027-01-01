/**
 * A small, renderer-free description of a 3D scene.
 *
 * Games describe what to show as a list of simple solids. The 3D stage turns
 * the list into Three.js meshes, so no model files
 * have to be downloaded and every picture stays in step with the game state.
 */

export type Shape =
  | 'box'
  | 'sphere'
  | 'cylinder'
  | 'cone'
  /** A ring lying flat: size is outer width, tube thickness and outer depth. */
  | 'torus'
  /** A pill standing up: size is width, full height and depth. */
  | 'capsule'
  /** A flat panel cut to an exact outline, facing the front. */
  | 'plate';

/**
 * Gentle movement while the learner looks: bob up and down, spin about the
 * vertical axis, sway side to side, pulse in size and glow, or flicker like a
 * flame. It plays for a few seconds after each change, then settles exactly
 * back on the solid's own place, and never plays with reduced motion.
 */
export type Motion = 'bob' | 'spin' | 'sway' | 'pulse' | 'flicker';

export interface Solid {
  readonly shape: Shape;
  /**
   * A name that stays the same between pictures, so the 3D view can glide
   * this solid to its new place. Solids without one are matched by shape and
   * order.
   */
  readonly id?: string;
  readonly motion?: Motion;
  /**
   * Set false when a straight glide between two places would mislead, such
   * as a body that really moves along an orbit; the solid then pops into its
   * new place instead. Long moves and large turns always pop.
   */
  readonly glide?: boolean;
  /** Centre of the solid, in metres. Y is up. */
  readonly at: readonly [number, number, number];
  /** Width, height and depth, in metres. */
  readonly size: readonly [number, number, number];
  /** Hex colour, such as #d9a441. */
  readonly color: string;
  /** Painted planetary surface, wrapped around a globe in the optional 3D view. */
  readonly surface?: 'sun' | 'earth' | 'moon' | 'jupiter';
  /** Diagrams and markers can opt out of casting a second, misleading shadow. */
  readonly castShadow?: boolean;
  /**
   * Rotation in degrees: about the vertical Y axis, then the X axis, then
   * the Z axis, applied to the solid in the reverse order (Z first).
   */
  readonly turn?: readonly [number, number] | readonly [number, number, number];
  /** Makes a solid glow, such as a light source. Kept low: the lights add to it. */
  readonly glow?: number;
  readonly metal?: boolean;
  /** 0 to 1, where 1 is fully transparent. */
  readonly clear?: number;
  /** Surface roughness from 0 (polished) to 1 (chalky). Defaults to 0.62, or 0.3 for metal. */
  readonly rough?: number;
  /** Cylinders only: top width as a share of the bottom, for tapered posts, pots and lamps. */
  readonly taper?: number;
  /**
   * Cylinders and cones only: the number of flat sides, from 3 to 8, for
   * prisms, pyramids and diamond shapes. They are drawn with crisp facets.
   */
  readonly sides?: number;
  /**
   * Plates only: the corners in order, as shares of the width and height from
   * the centre, so [-0.5, -0.5] is the bottom left. The size's depth is the
   * thickness.
   */
  readonly outline?: readonly (readonly [number, number])[];
  /** Boxes only: words, or a grid of lines, printed on one face. */
  readonly print?: Print;
}

/** Words or ruled lines on a sign, card or block, so the 3D view can be read. */
export interface Print {
  /** The words. A line break starts a new line; long lines wrap to fit. */
  readonly text?: string;
  /** Equal columns and rows, ruled edge to edge. */
  readonly grid?: readonly [number, number];
  /** Ink colour. Defaults to the site’s dark ink. */
  readonly ink?: string;
  /** The tallest the letters may be, in metres. They shrink to fit the face. */
  readonly letters?: number;
  /** Which face carries the print. Defaults to the front. */
  readonly face?: 'front' | 'top';
}

/** A coloured light inside the scene, such as a lamp or a glowing strip. */
export interface Lamp {
  readonly at: readonly [number, number, number];
  readonly color: string;
  /** Brightness, about 1 for a desk lamp and 4 for a stage light. */
  readonly power: number;
  /** How far the light reaches, in metres. */
  readonly reach?: number;
}

/**
 * How a scene is lit. Day is the original warm sun and sky. Studio adds soft
 * reflections for a finished, product-like look. Stage and night dim the sky
 * so lamps and glowing solids carry the picture.
 */
export type Lighting = 'day' | 'studio' | 'stage' | 'night';

export interface Model3D {
  readonly solids: readonly Solid[];
  /** Where the camera looks, and how far away it starts. */
  readonly focus?: readonly [number, number, number];
  readonly distance?: number;
  readonly sky?: string;
  /** A second sky colour at the horizon, drawn as a soft gradient behind the scene. */
  readonly horizon?: string;
  /** A distant star field for astronomical views. */
  readonly stars?: boolean;
  readonly lighting?: Lighting;
  readonly lamps?: readonly Lamp[];
  /** Half the width, in metres, that the sun's shadows cover. Defaults to 3. */
  readonly shadowSpan?: number;
  /** Where the sun shines from, relative to the focus. */
  readonly sun?: readonly [number, number, number];
  /**
   * Soft haze toward the horizon colour for far parts of the scene. On by
   * default when the model has a horizon and no stars.
   */
  readonly haze?: boolean;
  /**
   * An invisible floor under the lowest solid that catches the sun's shadow
   * and a soft contact shade, so a model never floats. On unless the model
   * has stars or turns it off.
   */
  readonly ground?: boolean;
}

type Quaternion = [number, number, number, number];
const multiply = (a: Quaternion, b: Quaternion): Quaternion => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const about = (axis: 0 | 1 | 2, degrees: number): Quaternion => {
  const half = (degrees * Math.PI) / 360;
  const q: Quaternion = [0, 0, 0, Math.cos(half)];
  q[axis] = Math.sin(half);
  return q;
};

/** A quaternion (x, y, z, w) for qY · qX · qZ. */
export function rotation(turn: Solid['turn']): Quaternion | undefined {
  if (!turn) return undefined;
  const [y, x, z = 0] = turn;
  return multiply(multiply(about(1, y), about(0, x)), about(2, z));
}
