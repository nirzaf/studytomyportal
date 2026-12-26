import { STRIDE, type Vec3 } from './renderer'

// The swarm. Every piece is pulled towards its place by a spring, so a lesson can
// send pieces somewhere new at any moment and they fly there from where they are.

const GRAVITY = 20
export const GROUPS = 12

const enum Mode {
  Placed,
  Falling,
  Splash,
  Waiting,
}

export interface Ray {
  from: Vec3
  direction: Vec3
}

interface Wave {
  x: number
  z: number
  age: number
  strength: number
  reach: number
}

/** Moves its pieces as one solid thing, turning about the z axis. */
export interface Group {
  x: number
  y: number
  z: number
  angle: number
}

/** Where rain falls, what it lands on and where it comes from. */
export interface Weather {
  raining: boolean
  left: number
  right: number
  top: number
  /** Rain that starts at a point and shoots up, instead of falling from the sky. */
  source: Vec3 | null
  /** Round things drops bounce off. */
  shelters: { x: number; y: number; z: number; radius: number }[]
}

const WAVE_SPEED = 13

export class Pieces {
  private position: Float32Array
  private velocity: Float32Array
  /** Place within the group, and the resulting place in the world. */
  private local: Float32Array
  private target: Float32Array
  private size: Float32Array
  private targetSize: Float32Array
  private color: Float32Array
  private targetColor: Float32Array
  private facing: Float32Array
  private tumble: Float32Array
  private group: Uint8Array
  private carry: Float32Array
  private delay: Float32Array
  private seed: Float32Array
  private mode: Uint8Array
  private waves: Wave[] = []
  private turns = new Float32Array(GROUPS * 4)
  private loose = false
  readonly groups: Group[] = Array.from({ length: GROUPS }, () => ({ x: 0, y: 0, z: 0, angle: 0 }))
  /** Ready for the graphics card. */
  readonly data: Float32Array
  weather: Weather = { raining: true, left: -10, right: 10, top: 10, source: null, shelters: [] }

  constructor(readonly count: number, private random: () => number = Math.random) {
    this.position = new Float32Array(count * 3)
    this.velocity = new Float32Array(count * 3)
    this.local = new Float32Array(count * 3)
    this.target = new Float32Array(count * 3)
    this.size = new Float32Array(count * 3)
    this.targetSize = new Float32Array(count * 3)
    this.color = new Float32Array(count * 3)
    this.targetColor = new Float32Array(count * 3)
    this.facing = new Float32Array(count * 4)
    this.tumble = new Float32Array(count * 3)
    this.group = new Uint8Array(count)
    this.carry = new Float32Array(count).fill(1)
    this.delay = new Float32Array(count)
    this.seed = new Float32Array(count)
    this.mode = new Uint8Array(count)
    this.data = new Float32Array(count * STRIDE)
    for (let i = 0; i < count; i += 1) {
      this.seed[i] = random()
      this.facing[i * 4 + 3] = 1
      const a = random() * Math.PI * 2
      const y = random() * 2 - 1
      const r = Math.sqrt(1 - y * y)
      this.tumble.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3)
    }
  }

  /** Give one piece its place in the current lesson. */
  place(i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: Vec3, group = 0, carry = 1, facing?: readonly number[]) {
    const k = i * 3
    this.local[k] = x
    this.local[k + 1] = y
    this.local[k + 2] = z
    this.targetSize[k] = sx
    this.targetSize[k + 1] = sy
    this.targetSize[k + 2] = sz
    this.targetColor[k] = color[0]
    this.targetColor[k + 1] = color[1]
    this.targetColor[k + 2] = color[2]
    this.facing[i * 4] = facing ? facing[0] : 0
    this.facing[i * 4 + 1] = facing ? facing[1] : 0
    this.facing[i * 4 + 2] = facing ? facing[2] : 0
    this.facing[i * 4 + 3] = facing ? facing[3] : 1
    this.group[i] = group
    this.carry[i] = carry
    this.mode[i] = Mode.Placed
    const { x: gx, y: gy, z: gz, angle } = this.groups[group]
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    this.target[k] = gx + x * c - y * s
    this.target[k + 1] = gy + x * s + y * c
    this.target[k + 2] = gz + z
  }

  /** Let one piece go, to fall as rain from wherever it is. */
  rain(i: number, color: Vec3) {
    const k = i * 3
    this.targetColor[k] = color[0]
    this.targetColor[k + 1] = color[1]
    this.targetColor[k + 2] = color[2]
    if (this.mode[i] !== Mode.Placed) return
    this.mode[i] = Mode.Falling
    this.group[i] = 0
    this.velocity[k + 1] = Math.min(this.velocity[k + 1], 0)
    this.targetSize[k] = 0.03
    this.targetSize[k + 1] = 0.36 + this.seed[i] * 0.3
    this.targetSize[k + 2] = 0.03
  }

  /** Put everything where it belongs at once. */
  settle() {
    this.position.set(this.target)
    this.size.set(this.targetSize)
    this.color.set(this.targetColor)
    this.velocity.fill(0)
    this.delay.fill(0)
  }

  /** Hold pieces back for up to `longest` seconds, so they arrive as a stream. */
  stagger(longest: number) {
    for (let i = 0; i < this.count; i += 1) this.delay[i] = this.seed[i] * longest
  }

  /** Throw every piece up and away from a point, with a swirl. */
  burst([x, y, z]: Vec3, strength: number) {
    const { position, velocity, seed } = this
    for (let i = 0; i < this.count; i += 1) {
      const k = i * 3
      const dx = position[k] - x
      const dy = position[k + 1] - y
      const dz = position[k + 2] - z
      const distance = Math.hypot(dx, dy, dz) + 0.4
      const push = (strength * (0.45 + seed[i])) / Math.sqrt(distance)
      velocity[k] += (dx / distance) * push - (dz / distance) * push * 0.7
      velocity[k + 1] += (dy / distance) * push * 0.6 + push * 0.75
      velocity[k + 2] += (dz / distance) * push + (dx / distance) * push * 0.7
    }
  }

  /** A ring that spreads along the floor and lifts what it passes. */
  wave(x: number, z: number, strength: number, reach = 9) {
    if (this.waves.length > 7) this.waves.shift()
    this.waves.push({ x, z, age: 0, strength, reach })
  }

  /** Nudge chosen pieces. */
  kick(i: number, x: number, y: number, z: number) {
    const k = i * 3
    this.velocity[k] += x
    this.velocity[k + 1] += y
    this.velocity[k + 2] += z
  }

  /** The next group move leaves its pieces behind, to fly over by themselves. */
  loosen() {
    this.loose = true
  }

  step(dt: number, pointer: Ray | null, pointerPower: number) {
    const { position, velocity, local, target, seed, mode, delay, group, carry, groups, turns, weather } = this
    for (let g = 0; g < GROUPS; g += 1) {
      const { angle } = groups[g]
      turns[g * 4] = Math.cos(angle)
      turns[g * 4 + 1] = Math.sin(angle)
    }
    for (const wave of this.waves) wave.age += dt
    this.waves = this.waves.filter((wave) => wave.age * WAVE_SPEED < wave.reach + 1)
    const pushing = pointer !== null && pointerPower > 0.02
    const drag = Math.exp(-1.1 * dt)
    const solid = this.loose ? 0 : 1
    this.loose = false

    for (let i = 0; i < this.count; i += 1) {
      const k = i * 3
      if (mode[i] !== Mode.Placed) {
        this.stepDrop(i, k, dt, pointer, weather)
        continue
      }
      const g = group[i]
      const home = groups[g]
      const c = turns[g * 4]
      const s = turns[g * 4 + 1]
      const tx = home.x + local[k] * c - local[k + 1] * s
      const ty = home.y + local[k] * s + local[k + 1] * c
      const tz = home.z + local[k + 2]
      // Solid things take their pieces with them; loose ones trail behind.
      position[k] += (tx - target[k]) * carry[i] * solid
      position[k + 1] += (ty - target[k + 1]) * carry[i] * solid
      position[k + 2] += (tz - target[k + 2]) * carry[i] * solid
      target[k] = tx
      target[k + 1] = ty
      target[k + 2] = tz

      if (delay[i] > 0) {
        delay[i] -= dt
        velocity[k] *= drag
        velocity[k + 1] = velocity[k + 1] * drag - GRAVITY * 0.12 * dt
        velocity[k + 2] *= drag
      } else {
        const stiffness = 62 + 70 * seed[i]
        const damping = 1.3 * Math.sqrt(stiffness)
        const hold = 1 / (1 + damping * dt)
        velocity[k] = (velocity[k] + (tx - position[k]) * stiffness * dt) * hold
        velocity[k + 1] = (velocity[k + 1] + (ty - position[k + 1]) * stiffness * dt) * hold
        velocity[k + 2] = (velocity[k + 2] + (tz - position[k + 2]) * stiffness * dt) * hold
      }

      for (const wave of this.waves) {
        const dx = position[k] - wave.x
        const dz = position[k + 2] - wave.z
        const distance = Math.sqrt(dx * dx + dz * dz)
        const edge = wave.age * WAVE_SPEED
        if (distance <= edge && distance > edge - WAVE_SPEED * dt) {
          const push = wave.strength * Math.max(0, 1 - distance / wave.reach)
          velocity[k] += (dx / (distance + 0.3)) * push * 0.35
          velocity[k + 1] += push * (0.7 + 0.6 * seed[i])
          velocity[k + 2] += (dz / (distance + 0.3)) * push * 0.35
        }
      }

      if (pushing) {
        const { from, direction: d } = pointer!
        const wx = position[k] - from[0]
        const wy = position[k + 1] - from[1]
        const wz = position[k + 2] - from[2]
        const along = wx * d[0] + wy * d[1] + wz * d[2]
        const cx = wx - along * d[0]
        const cy = wy - along * d[1]
        const cz = wz - along * d[2]
        const near = cx * cx + cy * cy + cz * cz
        if (near < 1.44) {
          const distance = Math.sqrt(near) + 0.05
          const push = (pointerPower * (1 - distance / 1.25) * 60 * dt) / distance
          if (push > 0) {
            velocity[k] += cx * push
            velocity[k + 1] += cy * push
            velocity[k + 2] += cz * push
          }
        }
      }

      position[k] += velocity[k] * dt
      position[k + 1] += velocity[k + 1] * dt
      position[k + 2] += velocity[k + 2] * dt
      if (position[k + 1] < 0.02 && velocity[k + 1] < 0) {
        position[k + 1] = 0.02
        velocity[k + 1] *= -0.3
      }
    }
    this.write(dt)
  }

  private stepDrop(i: number, k: number, dt: number, pointer: Ray | null, weather: Weather) {
    const { position, velocity, targetSize, mode, random } = this
    if (mode[i] === Mode.Waiting) {
      if (!weather.raining) return
      this.launch(i, k, weather)
      return
    }
    velocity[k + 1] -= GRAVITY * (mode[i] === Mode.Splash || weather.source ? 1 : 2) * dt
    if (mode[i] === Mode.Falling && velocity[k + 1] < -15) velocity[k + 1] = -15
    position[k] += velocity[k] * dt
    position[k + 1] += velocity[k + 1] * dt
    position[k + 2] += velocity[k + 2] * dt

    if (mode[i] === Mode.Falling && velocity[k + 1] < 0) {
      for (const shelter of weather.shelters) {
        const dx = position[k] - shelter.x
        const dy = position[k + 1] - shelter.y
        const dz = position[k + 2] - shelter.z
        const distance = Math.hypot(dx, dy, dz)
        if (distance < shelter.radius) this.splash(k, i, dx / distance, dy / distance, dz / distance, 4.5)
      }
      if (pointer && mode[i] === Mode.Falling) {
        // The pointer works like an umbrella held in front of the scene.
        const { from, direction: d } = pointer
        const wx = position[k] - from[0]
        const wy = position[k + 1] - from[1]
        const wz = position[k + 2] - from[2]
        const along = wx * d[0] + wy * d[1] + wz * d[2]
        const cx = wx - along * d[0]
        const cy = wy - along * d[1]
        const cz = wz - along * d[2]
        const distance = Math.hypot(cx, cy, cz)
        if (distance < 1.5 && cy > 0) this.splash(k, i, cx / distance, cy / distance, cz / distance, 5.5)
      }
    }
    if (position[k + 1] < 0.03) {
      if (mode[i] === Mode.Falling) {
        const angle = random() * Math.PI * 2
        this.splash(k, i, Math.cos(angle) * 0.5, 1, Math.sin(angle) * 0.5, 2.6)
        position[k + 1] = 0.03
      } else {
        mode[i] = Mode.Waiting
        targetSize[k] = targetSize[k + 1] = targetSize[k + 2] = 0
      }
    }
  }

  private splash(k: number, i: number, x: number, y: number, z: number, speed: number) {
    const lively = speed * (0.55 + 0.6 * this.seed[i])
    this.mode[i] = Mode.Splash
    this.velocity[k] = x * lively
    this.velocity[k + 1] = y * lively
    this.velocity[k + 2] = z * lively
    this.targetSize[k] = this.targetSize[k + 1] = this.targetSize[k + 2] = 0.055
  }

  private launch(i: number, k: number, { left, right, top, source }: Weather) {
    const { position, velocity, size, targetSize, random } = this
    this.mode[i] = Mode.Falling
    if (source) {
      if (random() > 0.14) {
        this.mode[i] = Mode.Waiting
        return
      }
      const angle = random() * Math.PI * 2
      const spread = random() * 3.4
      position.set([source[0], source[1], source[2]], k)
      velocity.set([Math.cos(angle) * spread, 10 + random() * 6, Math.sin(angle) * spread * 0.6], k)
    } else {
      position.set([left + random() * (right - left), top + random() * 7, -5 + random() * 9.5], k)
      velocity.set([-0.5, -11 - random() * 4, 0], k)
    }
    size.fill(0.01, k, k + 3)
    targetSize[k] = 0.03
    targetSize[k + 1] = source ? 0.2 : 0.36 + this.seed[i] * 0.3
    targetSize[k + 2] = 0.03
  }

  /** Ease size and colour, turn loose pieces, and lay the numbers out for drawing. */
  private write(dt: number) {
    const { data, position, size, targetSize, color, targetColor, facing, tumble, target, group, turns, mode, groups } = this
    const ease = 1 - Math.exp(-11 * dt)
    for (let g = 0; g < GROUPS; g += 1) {
      turns[g * 4 + 2] = Math.sin(groups[g].angle / 2)
      turns[g * 4 + 3] = Math.cos(groups[g].angle / 2)
    }
    for (let i = 0; i < this.count; i += 1) {
      const k = i * 3
      const o = i * STRIDE
      for (let axis = 0; axis < 3; axis += 1) {
        size[k + axis] += (targetSize[k + axis] - size[k + axis]) * ease
        color[k + axis] += (targetColor[k + axis] - color[k + axis]) * ease
        data[o + axis] = position[k + axis]
        data[o + 3 + axis] = size[k + axis]
        data[o + 10 + axis] = color[k + axis]
      }
      if (mode[i] !== Mode.Placed) {
        data[o + 6] = data[o + 7] = data[o + 8] = 0
        data[o + 9] = 1
        continue
      }
      // Group turn (about z), then the piece's own facing.
      const f = i * 4
      const g = group[i] * 4
      const gz = turns[g + 2]
      const gw = turns[g + 3]
      let x = gw * facing[f] - gz * facing[f + 1]
      let y = gw * facing[f + 1] + gz * facing[f]
      let z = gw * facing[f + 2] + gz * facing[f + 3]
      let w = gw * facing[f + 3] - gz * facing[f + 2]
      // The further from home, the more it tumbles. It lands square.
      const away = Math.abs(target[k] - position[k]) + Math.abs(target[k + 1] - position[k + 1]) + Math.abs(target[k + 2] - position[k + 2])
      if (away > 0.02) {
        const half = Math.min(away, 5) * 0.75
        const s = Math.sin(half)
        const ax = tumble[k] * s
        const ay = tumble[k + 1] * s
        const az = tumble[k + 2] * s
        const aw = Math.cos(half)
        const qx = x
        const qy = y
        const qz = z
        const qw = w
        x = qw * ax + qx * aw + qy * az - qz * ay
        y = qw * ay - qx * az + qy * aw + qz * ax
        z = qw * az + qx * ay - qy * ax + qz * aw
        w = qw * aw - qx * ax - qy * ay - qz * az
      }
      data[o + 6] = x
      data[o + 7] = y
      data[o + 8] = z
      data[o + 9] = w
    }
  }

  /** Where a piece is now. */
  at(i: number): Vec3 {
    return [this.position[i * 3], this.position[i * 3 + 1], this.position[i * 3 + 2]]
  }
}

/** Hands out pieces in an order that mixes the swarm, so nothing moves in slabs. */
export class Cast {
  private next = 0
  constructor(readonly pieces: Pieces, private stride: number) {}

  /** The piece at a place in this lesson's order. */
  piece(order: number) {
    return (order * this.stride) % this.pieces.count
  }
  get used() {
    return this.next
  }
  get left() {
    return this.pieces.count - this.next
  }
  put(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: Vec3, group = 0, carry = 1, facing?: readonly number[]) {
    if (this.next >= this.pieces.count) return
    this.pieces.place(this.piece(this.next), x, y, z, sx, sy, sz, color, group, carry, facing)
    this.next += 1
  }
  /** A solid block built from a grid of pieces. */
  block(x: number, y: number, z: number, width: number, height: number, depth: number, [nx, ny, nz]: Vec3, color: Vec3, group = 0, carry = 1) {
    const [sx, sy, sz] = [width / nx, height / ny, depth / nz]
    for (let a = 0; a < nx; a += 1) for (let b = 0; b < ny; b += 1) for (let c = 0; c < nz; c += 1) {
      this.put(x - width / 2 + (a + 0.5) * sx, y + (b + 0.5) * sy, z - depth / 2 + (c + 0.5) * sz, sx * 0.96, sy * 0.96, sz * 0.96, color, group, carry)
    }
  }
  /** Whatever is left becomes small tiles on the floor that show the waves. */
  carpet(color: Vec3, radius = 10) {
    const total = this.left
    for (let n = 0; n < total; n += 1) {
      const r = radius * Math.sqrt((n + 0.5) / total)
      const a = n * 2.39996
      const size = 0.13 * (1 - 0.55 * (r / radius))
      this.put(Math.cos(a) * r, 0.02, Math.sin(a) * r, size, 0.04, size, color)
    }
  }
  drizzle(color: Vec3) {
    while (this.next < this.pieces.count) {
      this.pieces.rain(this.piece(this.next), color)
      this.next += 1
    }
  }
}
