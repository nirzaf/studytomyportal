import { labelSize, MATERIALS, type MaterialId } from '@/content/tour/materials';
import { GRAVITY, Surface, floatingDepth, forcesOn, keepApart, moveBody, shareUnder, type Body } from '@/lib/tour/buoyancy';

/** Depth of the water, in cm. */
export const DEPTH = 26;
const COLUMNS = 96;
const STEPS = 8;
/** Where each object starts, across the tank. */
const ACROSS: Record<MaterialId, number> = { cork: 0.1, teak: 0.3, ice: 0.52, egg: 0.69, granite: 0.88 };

export interface TankSize {
  /** Width of the whole band and of the part things can move in, in pixels. */
  width: number;
  tank: number;
  /** Pixels for one centimetre. */
  scale: number;
  /** Height of the air above the water, in pixels. */
  air: number;
}
export interface TankSettings { liquid: number; forces: boolean; calm: boolean }
export type Reading = Partial<Record<MaterialId, number>>;

interface Speck { x: number; y: number; vx: number; vy: number; r: number; kind: 'drop' | 'salt' }
type Part = 'back' | 'front' | 'line' | 'weights' | 'lifts' | 'specks';

function arrow(x: number, y: number, length: number, way: 1 | -1): string {
  if (length < 5) return '';
  const end = y + way * length;
  const neck = end - way * Math.min(13, length * 0.55);
  return `M${(x - 3).toFixed(1)} ${y.toFixed(1)}V${neck.toFixed(1)}h-6.5L${x.toFixed(1)} ${end.toFixed(1)}l9.5 ${(neck - end).toFixed(1)}h-6.5V${y.toFixed(1)}Z`;
}

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(high, value));

/**
 * Moves the water and the things in it by writing to the page directly, so React does not
 * have to draw every frame. It runs only while something is moving.
 */
export class FloatScene {
  private readonly parts: Record<Part, Element | null>;
  private readonly objects: HTMLElement[];
  private bodies: Body[] = [];
  private tilt: number[] = [];
  /** Seconds until each object is let go. */
  private wait: number[] = [];
  private specks: Speck[] = [];
  private surface = new Surface(COLUMNS);
  private size: TankSize | null = null;
  private frame = 0;
  private running = false;
  private grip = { dx: 0, dy: 0, x: 0, y: 0, time: 0, vx: 0, vy: 0, moved: false };

  constructor(
    private readonly stage: HTMLElement,
    private settings: TankSettings,
    private readonly tell: (reading: Reading) => void,
  ) {
    const part = (name: Part) => stage.querySelector(`[data-part="${name}"]`);
    this.parts = { back: part('back'), front: part('front'), line: part('line'), weights: part('weights'), lifts: part('lifts'), specks: part('specks') };
    this.objects = MATERIALS.map(({ id }) => stage.querySelector<HTMLElement>(`[data-object="${id}"]`)!);
  }

  resize(size: TankSize) {
    this.size = size;
    if (!this.bodies.length) this.fill();
    const across = size.tank / size.scale;
    for (const body of this.bodies) body.x = between(body.material.width / 2, body.x, across - body.material.width / 2);
    this.wake();
    this.draw();
  }

  set(settings: TankSettings) {
    this.settings = settings;
    this.wake();
    this.draw();
  }

  /** Called when the tank comes into view, and again when it leaves. */
  run(on: boolean) {
    this.running = on;
    if (on) return this.wake();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** Puts everything above the water, ready to fall in one after another. */
  fill() {
    if (!this.size) return;
    const { tank, scale, air } = this.size;
    this.surface.calm();
    this.specks = [];
    this.tilt = MATERIALS.map(() => 0);
    this.wait = MATERIALS.map((_, i) => 0.15 + i * 0.22);
    this.bodies = MATERIALS.map((material) => ({ material, x: (tank / scale) * ACROSS[material.id], y: -air / scale - material.height, vx: 0, vy: 0, held: false }));
    this.wake();
  }

  /** A few grains sink from the surface and dissolve. */
  pour(percent: number) {
    if (!this.size || this.settings.calm) return;
    for (let n = Math.min(24, percent * 5); n > 0; n -= 1) {
      this.specks.push({ kind: 'salt', x: ((0.04 + Math.random() * 0.92) * this.size.tank) / this.size.scale, y: Math.random() * 2, vx: 0, vy: 9 + Math.random() * 12, r: 0.1 + Math.random() * 0.08 });
    }
    this.wake();
  }

  private toCm(event: { clientX: number; clientY: number }) {
    const box = this.stage.getBoundingClientRect();
    const { scale, air } = this.size!;
    return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top - air) / scale };
  }

  take(index: number, event: PointerEvent) {
    const body = this.bodies[index];
    if (!this.size || !body) return;
    const { x, y } = this.toCm(event);
    body.held = true;
    this.wait[index] = 0;
    this.grip = { dx: body.x - x, dy: body.y - y, x: body.x, y: body.y, time: event.timeStamp, vx: 0, vy: 0, moved: false };
    this.wake();
  }

  carry(index: number, event: PointerEvent) {
    const body = this.bodies[index];
    if (!this.size || !body?.held) return;
    const { tank, scale, air, width: all } = this.size;
    const { width, height } = body.material;
    const at = this.toCm(event);
    const g = this.grip;
    const x = between(width / 2, at.x + g.dx, tank / scale - width / 2);
    const y = between(-air / scale + height / 2, at.y + g.dy, DEPTH - height / 2);
    const time = Math.max(4, event.timeStamp - g.time) / 1000;
    g.vx = (g.vx + (x - body.x) / time) / 2;
    g.vy = (g.vy + (y - body.y) / time) / 2;
    g.time = event.timeStamp;
    if (Math.hypot(x - g.x, y - g.y) > 0.5) g.moved = true;
    if (Math.abs(y) < height) this.surface.push((x * scale) / all, (width * scale) / 2 / all, (y - body.y) * 1.6);
    body.x = x;
    body.y = y;
    this.wake();
    if (this.settings.calm) this.draw();
  }

  /** Lets go, keeping the speed of the hand. Returns true if it was carried somewhere. */
  release(index: number, event: PointerEvent): boolean {
    const body = this.bodies[index];
    if (!body?.held) return false;
    const { vx, vy, time, moved } = this.grip;
    const stopped = event.timeStamp - time > 90;
    body.held = false;
    body.vx = stopped ? 0 : between(-220, vx, 220);
    body.vy = stopped ? 0 : between(-220, vy, 220);
    this.wake();
    return moved;
  }

  /** Lifts something above the water and lets go, for a tap or a key press. */
  lift(index: number): boolean {
    const body = this.bodies[index];
    if (!this.size || !body) return false;
    if (this.grip.moved) return (this.grip.moved = false);
    Object.assign(body, { y: -this.size.air / this.size.scale + body.material.height / 2, vx: 0, vy: 0, held: false });
    this.wake();
    return true;
  }

  private wake() {
    if (this.frame || !this.size || !this.running) return;
    if (this.settings.calm) {
      this.wait.fill(0);
      for (const body of this.bodies) {
        const { material } = body;
        if (body.held) continue;
        body.y = material.density < this.settings.liquid ? floatingDepth(material, this.settings.liquid) - material.height / 2 : DEPTH - material.height / 2;
        body.vx = body.vy = 0;
      }
      this.draw();
      return this.report();
    }
    let before = performance.now();
    let quiet = 0;
    let told = 0;
    const tick = (now: number) => {
      const passed = Math.min(0.04, (now - before) / 1000);
      before = now;
      for (let i = 0; i < STEPS; i += 1) this.step(passed / STEPS);
      this.lean(passed);
      this.draw();
      if (now - told > 160) {
        told = now;
        this.report();
      }
      quiet = this.moving() ? 0 : quiet + passed;
      this.frame = quiet > 0.4 ? 0 : requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private moving() {
    return this.specks.length > 0 || !this.surface.still || this.bodies.some((body, i) => body.held || this.wait[i] > 0 || Math.hypot(body.vx, body.vy) > 0.06 || Math.abs(this.tilt[i]) > 0.15);
  }

  private step(dt: number) {
    const { width, tank, scale } = this.size!;
    const across = width / scale;
    const water = { width: tank / scale, depth: DEPTH, liquid: this.settings.liquid };
    this.bodies.forEach((body, i) => {
      if (this.wait[i] > 0) {
        this.wait[i] -= dt;
        return;
      }
      const { material } = body;
      const place = body.x / across;
      const half = material.width / 2 / across;
      const level = (this.surface.at(place - half) + 2 * this.surface.at(place) + this.surface.at(place + half)) / 4;
      const wasDry = body.y + material.height / 2 <= level;
      moveBody(body, water, dt, level);
      const share = shareUnder(body.y + material.height / 2 - level, material);
      if (wasDry && share > 0 && body.vy > 25) {
        this.surface.push(place, half, body.vy * 0.42);
        this.splash(body, level);
      } else if (share > 0 && share < 1) {
        this.surface.push(place, half, body.vy * dt * 0.9);
      }
    });
    for (let a = 0; a < this.bodies.length; a += 1) {
      for (let b = a + 1; b < this.bodies.length; b += 1) if (!(this.wait[a] > 0 || this.wait[b] > 0)) keepApart(this.bodies[a], this.bodies[b]);
    }
    this.surface.step(dt);
    for (const speck of this.specks) {
      if (speck.kind === 'drop') speck.vy += GRAVITY * dt;
      speck.x += speck.vx * dt;
      speck.y += speck.vy * dt;
    }
    this.specks = this.specks.filter(({ kind, y, vy }) => (kind === 'drop' ? vy < 0 || y < 0 : y < DEPTH * 0.72));
  }

  private splash({ x, vy, material }: Body, level: number) {
    for (let n = Math.min(14, Math.round(vy / 11)); n > 0; n -= 1) {
      const side = Math.random() < 0.5 ? -1 : 1;
      this.specks.push({
        kind: 'drop',
        x: x + side * material.width * (0.4 + Math.random() * 0.2),
        y: level - 0.2,
        vx: side * vy * (0.08 + Math.random() * 0.25),
        vy: -vy * (0.35 + Math.random() * 0.5),
        r: 0.12 + Math.random() * 0.22,
      });
    }
  }

  /** Things at the surface tip with the waves. */
  private lean(passed: number) {
    const across = this.size!.width / this.size!.scale;
    this.bodies.forEach((body, i) => {
      const share = shareUnder(body.y + body.material.height / 2, body.material);
      const target = share > 0 && share < 1 ? between(-16, this.surface.slope(body.x / across) * 26 + body.vx * 0.12, 16) : 0;
      this.tilt[i] += (target - this.tilt[i]) * Math.min(1, passed * 7);
    });
  }

  private report() {
    this.tell(Object.fromEntries(this.bodies.map(({ material, y }) => [material.id, Math.round(shareUnder(y + material.height / 2, material) * 100)])));
  }

  private draw() {
    if (!this.size) return;
    const { width, scale, air } = this.size;
    const { surface, parts } = this;
    let top = '';
    for (let i = 0; i < COLUMNS; i += 1) top += `${i ? 'L' : 'M'}${((i / (COLUMNS - 1)) * width).toFixed(1)} ${(air + surface.height[i] * scale).toFixed(1)}`;
    const water = `${top}V${air + DEPTH * scale + 30}H0Z`;
    parts.back?.setAttribute('d', water);
    parts.front?.setAttribute('d', water);
    parts.line?.setAttribute('d', top);

    let down = '';
    let up = '';
    this.bodies.forEach((body, i) => {
      const { width: w, height: h } = body.material;
      const x = body.x * scale;
      const y = air + body.y * scale;
      this.objects[i].style.transform = `translate(${(x - (w * scale) / 2).toFixed(2)}px, ${(y - (h * scale) / 2).toFixed(2)}px) rotate(${this.tilt[i].toFixed(2)}deg)`;
      if (!this.settings.forces || body.held) return;
      const { weight, upthrust } = forcesOn(body, this.settings.liquid, surface.at(x / width));
      const long = 13 + 15 * Math.sqrt(weight) * (scale / 12);
      const apart = Math.min(13, w * scale * 0.16);
      const name = y + (MATERIALS[i].label - 0.5) * h * scale;
      down += arrow(x - apart, name + 4, long, 1);
      if (upthrust > 0.02) up += arrow(x + apart, name - labelSize(h * scale) * 0.73 - 3, (long * upthrust) / weight, -1);
    });
    parts.weights?.setAttribute('d', down);
    parts.lifts?.setAttribute('d', up);

    parts.specks?.setAttribute('d', this.specks.map(({ x, y, r }) => {
      const px = (r * scale).toFixed(1);
      const twice = (2 * r * scale).toFixed(1);
      return `M${((x - r) * scale).toFixed(1)} ${(air + y * scale).toFixed(1)}a${px} ${px} 0 1 0 ${twice} 0a${px} ${px} 0 1 0 -${twice} 0`;
    }).join(''));
  }
}
