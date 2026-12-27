/** Floating and sinking, in centimetres, grams and seconds. */

export interface Material {
  id: string;
  name: string;
  /** g/cm³ */
  density: number;
  /** Size of the drawn object, in cm. */
  width: number;
  height: number;
  /** A box displaces water evenly as it goes down. An egg or a stone displaces most around its middle. */
  shape: 'box' | 'round';
}

export const GRAVITY = 981;

/** Published density of salt water at 20 °C by the share of its mass that is salt. Between the points it is close to a straight line. */
const SALT_POINTS: readonly [percent: number, density: number][] = [[0, 0.9982], [5, 1.034], [10, 1.0707], [20, 1.1478]];
export const MAX_SALT = 20;

export function saltWaterDensity(percent: number): number {
  const p = Math.max(0, Math.min(MAX_SALT, percent));
  const after = Math.max(1, SALT_POINTS.findIndex(([at]) => at >= p));
  const [p0, d0] = SALT_POINTS[after - 1];
  const [p1, d1] = SALT_POINTS[after];
  return d0 + ((d1 - d0) * (p - p0)) / (p1 - p0);
}

/** Share of the volume that is under water when the bottom of the object is `depth` below the surface. */
export function shareUnder(depth: number, { height, shape }: Pick<Material, 'height' | 'shape'>): number {
  const t = Math.max(0, Math.min(1, depth / height));
  return shape === 'box' ? t : t * t * (3 - 2 * t);
}

/** How deep an object that floats sits, measured from the surface to its lowest point. */
export function floatingDepth(material: Material, liquid: number): number {
  const wanted = material.density / liquid;
  if (wanted >= 1) return material.height;
  let low = 0;
  let high = material.height;
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    if (shareUnder(middle, material) < wanted) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

export interface Outcome { floats: boolean; percentUnder: number }

export function outcome(material: Material, liquid: number): Outcome {
  const ratio = material.density / liquid;
  return ratio < 1 ? { floats: true, percentUnder: Math.round(ratio * 100) } : { floats: false, percentUnder: 100 };
}

export interface Body {
  material: Material;
  /** Centre of the object. y grows downwards and is 0 at the still surface. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  held: boolean;
}

export interface Tank { width: number; depth: number; liquid: number }

const deep = ({ width, height, shape }: Material) => (shape === 'box' ? width : height);
const volumeOf = (material: Material) => material.width * material.height * deep(material) * (material.shape === 'box' ? 1 : Math.PI / 6);

export interface Forces { weight: number; upthrust: number }

/** Newtons, for the arrows beside the object. */
export function forcesOn(body: Body, liquid: number, surface = 0): Forces {
  const { material } = body;
  const volume = volumeOf(material);
  const under = shareUnder(body.y + material.height / 2 - surface, material);
  return { weight: (material.density * volume * GRAVITY) / 1e5, upthrust: (liquid * volume * under * GRAVITY) / 1e5 };
}

/**
 * Moves one object for a short time.
 *
 * Weight pulls down and upthrust pushes up. Drag grows with speed and with how much of the
 * object is under water. Moving through water also means moving some of the water, which
 * adds to the mass that has to be accelerated.
 */
export function moveBody(body: Body, tank: Tank, dt: number, surface = 0): void {
  if (body.held) return;
  const { material } = body;
  const volume = volumeOf(material);
  const mass = material.density * volume;
  const under = shareUnder(body.y + material.height / 2 - surface, material);
  const inertia = mass + 0.5 * tank.liquid * volume * under;
  const force = (mass - tank.liquid * volume * under) * GRAVITY;
  const face = material.width * deep(material);
  // Half of the drag term is applied to the new speed, which keeps light objects such as cork steady.
  const drag = (speed: number) => under * (0.5 * 1.1 * tank.liquid * face * Math.abs(speed) + 5 * tank.liquid * face) / inertia;
  body.vy = (body.vy + (force / inertia) * dt) / (1 + drag(body.vy) * dt);
  body.vx = body.vx / (1 + (drag(body.vx) * 0.6 + 0.2) * dt);
  body.x += body.vx * dt;
  body.y += body.vy * dt;

  const floor = tank.depth - material.height / 2;
  if (body.y > floor) {
    body.y = floor;
    body.vy = body.vy > 25 ? -body.vy * 0.18 : 0;
    body.vx *= 0.9;
  }
  const edge = material.width / 2;
  if (body.x < edge || body.x > tank.width - edge) {
    body.x = Math.max(edge, Math.min(tank.width - edge, body.x));
    body.vx *= -0.3;
  }
}

/** Two objects cannot be in the same place, so they push each other apart. */
export function keepApart(a: Body, b: Body): void {
  const reach = (a.material.width + b.material.width) * 0.46;
  const high = (a.material.height + b.material.height) * 0.46;
  const dx = (b.x - a.x) / reach;
  const dy = (b.y - a.y) / high;
  const distance = Math.hypot(dx, dy);
  if (distance >= 1) return;
  const nx = distance > 0.001 ? dx / distance : 1;
  const ny = distance > 0.001 ? dy / distance : 0;
  const push = 1 - distance;
  const massA = a.held ? Infinity : a.material.density * volumeOf(a.material);
  const massB = b.held ? Infinity : b.material.density * volumeOf(b.material);
  const shareA = a.held ? 0 : b.held ? 1 : massB / (massA + massB);
  const shareB = b.held ? 0 : 1 - shareA;
  a.x -= nx * push * reach * shareA;
  a.y -= ny * push * high * shareA;
  b.x += nx * push * reach * shareB;
  b.y += ny * push * high * shareB;
  const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (closing < 0) {
    a.vx += closing * nx * shareA;
    a.vy += closing * ny * shareA;
    b.vx -= closing * nx * shareB;
    b.vy -= closing * ny * shareB;
  }
}

/** The surface as a row of columns that pull on their neighbours, which is enough for believable ripples. */
export class Surface {
  readonly height: Float32Array;
  private readonly speed: Float32Array;

  constructor(readonly columns: number) {
    this.height = new Float32Array(columns);
    this.speed = new Float32Array(columns);
  }

  /** `across` runs from 0 to 1. */
  at(across: number): number {
    const position = Math.max(0, Math.min(1, across)) * (this.columns - 1);
    const left = Math.floor(position);
    const right = Math.min(this.columns - 1, left + 1);
    return this.height[left] + (this.height[right] - this.height[left]) * (position - left);
  }

  slope(across: number): number {
    const step = 2 / (this.columns - 1);
    return this.at(across + step) - this.at(across - step);
  }

  push(across: number, halfWidth: number, amount: number): void {
    const middle = across * (this.columns - 1);
    const reach = Math.max(1, halfWidth * (this.columns - 1));
    for (let i = Math.max(0, Math.floor(middle - reach * 2)); i <= Math.min(this.columns - 1, Math.ceil(middle + reach * 2)); i += 1) {
      this.speed[i] += amount * Math.exp(-(((i - middle) / reach) ** 2));
    }
  }

  step(dt: number): void {
    const { height, speed, columns } = this;
    for (let i = 0; i < columns; i += 1) {
      const left = height[i > 0 ? i - 1 : i];
      const right = height[i < columns - 1 ? i + 1 : i];
      speed[i] += (900 * (left + right - 2 * height[i]) - 14 * height[i] - 2.3 * speed[i]) * dt;
    }
    let sum = 0;
    for (let i = 0; i < columns; i += 1) {
      height[i] = Math.max(-3, Math.min(3, height[i] + speed[i] * dt));
      sum += height[i];
    }
    // Water that goes down somewhere comes up somewhere else.
    const level = sum / columns;
    for (let i = 0; i < columns; i += 1) height[i] -= level * 0.2;
  }

  get still(): boolean {
    return this.height.every((value, i) => Math.abs(value) < 0.03 && Math.abs(this.speed[i]) < 0.12);
  }

  calm(): void {
    this.height.fill(0);
    this.speed.fill(0);
  }
}
