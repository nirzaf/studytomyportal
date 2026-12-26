import { BRAIN_LOBES } from '../brainShape'
import {
  BUFFER,
  FRACTION_TARGET,
  joinedSpeed,
  SPRING_END,
  springSqueeze,
  SUBJECTS,
  trolleyFrame,
  trolleyTimes,
  TROLLEY_WIDTH,
  type TrolleyFrame,
  type JoiningWord,
  type TrolleySetup,
} from '../miniLessons'
import { Cast, type Pieces, type Ray } from './pieces'
import type { Vec3 } from './renderer'

export interface Palette {
  navy: Vec3
  orange: Vec3
  gold: Vec3
  paper: Vec3
}

/** What the camera must fit in, and how steeply it looks down. */
export interface Frame {
  width: number
  height: number
  centre: Vec3
  pitch: number
}

export interface MathsLesson { subject: 'maths'; shaded: number; parts: number; solved: boolean }
export interface EnglishLesson { subject: 'english'; word: JoiningWord | null; correct: boolean }
export interface ScienceLesson { subject: 'science'; setup: TrolleySetup; seconds: number }
export type Lesson = MathsLesson | EnglishLesson | ScienceLesson

export interface Hands {
  /** Maths: the visitor shaded up to this many parts on the bar itself. */
  onShade?: (shaded: number) => void
  /** Science: the trolley was pulled back this far, then let go. */
  onSpeed?: (speed: number) => void
  onPush?: () => void
}

/** Letters as a grid of filled cells. x is centred, y goes up from the baseline. */
export interface WordCells {
  cells: [x: number, y: number][]
  size: number
}

export interface Stage {
  pieces: Pieces
  palette: Palette
  /** Fewer, larger pieces on small screens. */
  fine: boolean
  spell: (word: string) => WordCells
  shake: (amount: number) => void
}

export type Anchors = Record<string, Vec3 | null>

export interface Scene<L extends Lesson = Lesson> {
  frame: Frame
  /** Its objects hold together, so ripples and the pointer move only the floor. */
  solid?: boolean
  /** Send every piece to its place. `before` is null when the lesson has just opened. */
  arrange: (stage: Stage, lesson: L, before: L | null) => void
  tick: (stage: Stage, lesson: L, dt: number) => void
  anchors: (lesson: L) => Anchors
  cursor?: (ray: Ray, lesson: L, stage: Stage) => string
  press?: (ray: Ray, lesson: L, hands: Hands, stage: Stage) => boolean
  drag?: (ray: Ray, lesson: L, hands: Hands) => void
  release?: (hands: Hands) => void
}

export const mix = (a: Vec3, b: Vec3, amount: number): Vec3 => [
  a[0] + (b[0] - a[0]) * amount,
  a[1] + (b[1] - a[1]) * amount,
  a[2] + (b[2] - a[2]) * amount,
]
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const smooth = (t: number) => t * t * (3 - 2 * t)

/** Where a ray meets the upright plane at depth z. */
export function onWall({ from, direction }: Ray, z: number): Vec3 {
  const t = (z - from[2]) / direction[2]
  return [from[0] + direction[0] * t, from[1] + direction[1] * t, z]
}
export function onFloor({ from, direction }: Ray, y = 0): Vec3 {
  const t = (y - from[1]) / direction[1]
  return [from[0] + direction[0] * t, y, from[2] + direction[2] * t]
}

/** Turns +z to face along a direction. */
function facing([x, y, z]: Vec3): [number, number, number, number] {
  const w = 1 + z
  if (w < 0.001) return [1, 0, 0, 0]
  const length = Math.hypot(-y, x, w)
  return [-y / length, x / length, 0, w / length]
}

/* Opening: the Studytomy brain */

const BRAIN_SCALE = 1 / 92
export const BRAIN_FRAME: Frame = { width: 8.5, height: 7.4, centre: [0, 3.5, 0], pitch: 0.16 }

interface Bubble { x: number; y: number; r: number; color: Vec3 }

/** The outside of a cluster of balls, with a groove where two colours meet. */
function shell(bubbles: Bubble[], density: number, flat: number) {
  const skin: { at: Vec3; out: Vec3; color: Vec3 }[] = []
  for (const bubble of bubbles) {
    const total = Math.round(4 * Math.PI * bubble.r * bubble.r * density)
    for (let n = 0; n < total; n += 1) {
      const up = 1 - (2 * (n + 0.5)) / total
      const ring = Math.sqrt(1 - up * up)
      const out: Vec3 = [Math.cos(n * 2.39996) * ring, up, Math.sin(n * 2.39996) * ring]
      const at: Vec3 = [bubble.x + out[0] * bubble.r, bubble.y + out[1] * bubble.r, out[2] * bubble.r * flat]
      const inside = bubbles.some((other) => {
        if (other === bubble) return false
        const reach = other.r + (other.color === bubble.color ? -0.02 : 0.1)
        return Math.hypot(at[0] - other.x, at[1] - other.y, at[2] / flat) < reach
      })
      if (!inside) skin.push({ at, out, color: bubble.color })
    }
  }
  return skin
}

export function arrangeBrain({ pieces, palette, fine }: Stage) {
  const cast = new Cast(pieces, 1237)
  const colors = { english: palette.navy, maths: palette.orange, science: palette.gold }
  const lobes = SUBJECTS.flatMap((subject) =>
    BRAIN_LOBES[subject].map(([cx, cy, r]) => ({
      x: (cx - 340) * BRAIN_SCALE,
      y: (330 - cy) * BRAIN_SCALE + 3.5,
      r: r * BRAIN_SCALE,
      color: colors[subject],
    }))
  )
  const skin = shell(lobes, fine ? 62 : 32, 0.82)
  const size = fine ? 0.125 : 0.18
  const room = Math.floor(pieces.count * 0.86)
  const step = Math.max(1, skin.length / room)
  for (let n = 0; n < skin.length; n += step) {
    const { at, out, color } = skin[Math.floor(n)]
    cast.put(at[0], at[1], at[2], size, size, size, color, 0, facing(out))
  }
  cast.carpet(mix(palette.gold, palette.paper, 0.45))
}

/* Maths: two bars, and the learner's lands on the target when they are equal */

const BAR = { width: 11, height: 1.25, depth: 1.75, gap: 0.14, back: -2.3, front: 2.2 }
const YOURS = 1

export class MathsScene implements Scene<MathsLesson> {
  frame: Frame = { width: 13.2, height: 8.6, centre: [-0.55, 0.5, 0.2], pitch: 0.66 }
  private lift = 0
  private hover = -1
  private dirty = false

  private grid(fine: boolean): Vec3 {
    return fine ? [55, 5, 7] : [39, 3, 5]
  }

  private bar(cast: Cast, { paper, navy }: Palette, columns: Vec3, shaded: number, parts: number, group: number, z: number) {
    const [nx, ny, nz] = columns
    const width = BAR.width / parts
    const partOf = (column: number) => Math.floor(((column + 0.5) * parts) / nx)
    const starts: number[] = []
    for (let column = 0; column < nx; column += 1) starts[partOf(column)] ??= column
    for (let column = 0; column < nx; column += 1) {
      const part = partOf(column)
      const start = starts[part]
      const wide = (width - BAR.gap) / ((starts[part + 1] ?? nx) - start)
      const x = -BAR.width / 2 + part * width + BAR.gap / 2 + (column - start + 0.5) * wide
      const raised = group === YOURS && part === this.hover ? 0.32 : 0
      const color = part < shaded ? navy : paper
      for (let b = 0; b < ny; b += 1) for (let c = 0; c < nz; c += 1) {
        const [high, deep] = [BAR.height / ny, BAR.depth / nz]
        cast.put(x, (b + 0.5) * high + raised, z - BAR.depth / 2 + (c + 0.5) * deep, wide * 0.96, high * 0.96, deep * 0.96, color, group)
      }
    }
  }

  arrange(stage: Stage, lesson: MathsLesson, before: MathsLesson | null) {
    const { pieces, palette, fine } = stage
    const cast = new Cast(pieces, 1009)
    const grid = this.grid(fine)
    // Labels take up more room beside the bars on a small screen.
    this.frame.width = fine ? 13.2 : 14.6
    this.frame.centre[0] = fine ? -0.55 : -1.15
    if (!before) {
      this.lift = 0
      this.hover = -1
      this.pose(pieces)
    }
    this.bar(cast, palette, grid, FRACTION_TARGET.shaded, FRACTION_TARGET.parts, 0, BAR.back)
    const first = cast.used
    this.bar(cast, palette, grid, lesson.shaded, lesson.parts, YOURS, 0)
    const last = cast.used

    // A line from the edge of 2/3 to the front, for the learner to aim at.
    const edge = -BAR.width / 2 + (BAR.width * FRACTION_TARGET.shaded) / FRACTION_TARGET.parts
    const dots = fine ? 34 : 22
    for (let n = 0; n < dots; n += 1) {
      const z = BAR.back + BAR.depth / 2 + 0.12 + (n / (dots - 1)) * (BAR.front + 1.9 - BAR.back - BAR.depth / 2)
      cast.put(edge, 0.05, z, 0.1, 0.1, 0.1, palette.navy)
    }
    cast.dotPaper(mix(palette.orange, palette.paper, 0.62))

    if (before && (before.parts !== lesson.parts || before.shaded !== lesson.shaded)) {
      // Pieces that change hop, as though they were flipped over.
      const recut = before.parts !== lesson.parts
      const from = Math.min(before.shaded, lesson.shaded) / lesson.parts
      const to = Math.max(before.shaded, lesson.shaded) / lesson.parts
      const perColumn = grid[1] * grid[2]
      for (let order = first; order < last; order += 1) {
        const u = (Math.floor((order - first) / perColumn) + 0.5) / grid[0]
        if (recut) pieces.kick(cast.piece(order), Math.sin(order) * 1.6, 2.5 + 2.5 * Math.abs(Math.sin(u * lesson.parts * Math.PI)), Math.cos(order) * 1.6)
        else if (u >= from && u <= to) pieces.kick(cast.piece(order), Math.sin(order * 3) * 1.2, 6, Math.cos(order * 5) * 1.2)
      }
    }
  }

  private pose(pieces: Pieces) {
    const t = smooth(this.lift)
    const yours = pieces.groups[YOURS]
    yours.x = 0
    yours.y = t * (BAR.height + 0.06) + Math.sin(Math.PI * this.lift) * 1.7
    yours.z = BAR.front + (BAR.back - BAR.front) * t
    yours.angle = Math.sin(Math.PI * this.lift) * 0.05
  }

  tick(stage: Stage, lesson: MathsLesson, dt: number) {
    const landed = this.lift
    this.lift = clamp(this.lift + (lesson.solved ? dt / 0.95 : -dt / 0.6), 0, 1)
    this.pose(stage.pieces)
    // Come in close to see that the edges line up.
    const { frame } = this
    frame.centre[1] = lesson.solved ? 1.2 : 0.5
    frame.centre[2] = lesson.solved ? BAR.back + 0.6 : 0.2
    frame.height = lesson.solved ? 6.6 : 8.6
    frame.pitch = lesson.solved ? 0.4 : 0.66
    if (landed < 1 && this.lift === 1) {
      // Runs along both bars from the left, so every part answers in turn.
      stage.pieces.wave(-BAR.width / 2 - 0.5, BAR.back, 9, 17)
      stage.shake(0.12)
    }
    if (this.dirty) {
      this.dirty = false
      this.arrange(stage, lesson, lesson)
    }
  }

  anchors(): Anchors {
    const t = smooth(this.lift)
    const x = -BAR.width / 2 - 0.85
    return {
      target: [x, BAR.height / 2, BAR.back + BAR.depth / 2],
      yours: [
        x,
        BAR.height / 2 + t * (BAR.height + 0.06) + Math.sin(Math.PI * this.lift) * 1.7,
        BAR.front + (BAR.back - BAR.front) * t + BAR.depth / 2,
      ],
    }
  }

  /** The place along the learner's bar under the pointer, from 0 to 1. */
  private along(ray: Ray, loose: boolean): number | null {
    const y = this.lift > 0.5 ? BAR.height + 0.06 : 0
    const z = this.lift > 0.5 ? BAR.back : BAR.front
    const slack = loose ? 9 : 0.25
    const front = onWall(ray, z + BAR.depth / 2)
    const top = onFloor(ray, y + BAR.height)
    const hitsFront = front[1] > y - slack && front[1] < y + BAR.height
    const hitsTop = Math.abs(top[2] - z) < BAR.depth / 2 + slack
    if (!hitsFront && !hitsTop) return null
    const x = (hitsFront ? front : top)[0]
    if (!loose && Math.abs(x) > BAR.width / 2 + 0.2) return null
    return clamp((x + BAR.width / 2) / BAR.width, 0, 1)
  }

  cursor(ray: Ray, { parts }: MathsLesson) {
    const u = this.along(ray, false)
    const hover = u === null ? -1 : Math.min(parts - 1, Math.floor(u * parts))
    if (hover !== this.hover) {
      this.hover = hover
      this.dirty = true
    }
    return u === null ? '' : 'ew-resize'
  }

  press(ray: Ray, lesson: MathsLesson, hands: Hands) {
    const u = this.along(ray, false)
    if (u === null) return false
    const part = Math.min(lesson.parts - 1, Math.floor(u * lesson.parts))
    // Pressing the last shaded part clears it, so 0 can be reached too.
    hands.onShade?.(part + 1 === lesson.shaded ? part : part + 1)
    return true
  }

  drag(ray: Ray, lesson: MathsLesson, hands: Hands) {
    const u = this.along(ray, true)
    if (u !== null) hands.onShade?.(Math.round(u * lesson.parts))
  }
}

/* English: a run of dominoes joins the rain to the match. The word decides which
   end sets off the other, or whether the run gets there at all. */

const BALL = 1
const WORD = 2
const FIRST_DOMINO = 3
const DOMINOES = 13
const DOMINO = { thick: 0.16, tall: 1, deep: 0.62, gap: 0.59 }
const ROW_Z = 1.7
const BALL_SIZE = 0.6
const BALL_X = -4.95
const CLOUD_X = 4.9
const CLOUD_Y = 2.3
const BOUNCE = { seconds: 0.85, height: 0.95 }
/** The word lands before the run starts. */
const RUN_STARTS = 0.75
/** How strongly gravity turns a leaning domino. */
const TOPPLE = 95
/** The lean at which the last domino touches what stands beyond it. */
const TOUCHES = 0.9
/** Gone from the row for "although", so the run stops short of the ball. */
const MISSING = [1, 2]

export class EnglishScene implements Scene<EnglishLesson> {
  frame: Frame = { width: 12.6, height: 8, centre: [0, 2.75, 0], pitch: 0.2 }
  solid = true
  private clock = 0
  private way: -1 | 1 = -1
  /** Radians each domino has fallen, and how fast it is falling. */
  private lean = new Float32Array(DOMINOES)
  private spin = new Float32Array(DOMINOES)
  /** Seconds since the run reached the far end. */
  private arrived = -1
  /** A visitor tipped this one by hand. */
  private tipped = -1
  private raining = true
  private hop = { height: 0, speed: 0 }

  private stand() {
    this.clock = 0
    this.arrived = -1
    this.tipped = -1
  }

  arrange(stage: Stage, lesson: EnglishLesson, before: EnglishLesson | null) {
    const { pieces, palette, fine } = stage
    const cast = new Cast(pieces, 1499)
    if (!before) {
      this.lean.fill(0)
      this.spin.fill(0)
      this.hop = { height: 0, speed: 0 }
    }
    if (before?.word !== lesson.word) this.stand()
    this.raining = this.isRaining(lesson)
    this.pose(pieces, lesson)

    // The ball: patches sit where a football has them.
    const skin = fine ? 380 : 190
    const golden = (1 + Math.sqrt(5)) / 2
    const reach = Math.hypot(1, golden)
    const patches: Vec3[] = []
    for (const a of [-1, 1]) for (const b of [-golden, golden]) {
      patches.push([0, a / reach, b / reach], [a / reach, b / reach, 0], [b / reach, 0, a / reach])
    }
    const tile = Math.sqrt((4 * Math.PI) / skin) * BALL_SIZE * 0.98
    for (let n = 0; n < skin; n += 1) {
      const up = 1 - (2 * (n + 0.5)) / skin
      const ring = Math.sqrt(1 - up * up)
      const out: Vec3 = [Math.cos(n * 2.39996) * ring, up, Math.sin(n * 2.39996) * ring]
      const patch = patches.some((p) => p[0] * out[0] + p[1] * out[1] + p[2] * out[2] > 0.915)
      cast.put(out[0] * BALL_SIZE, out[1] * BALL_SIZE, out[2] * BALL_SIZE, tile, tile, tile, patch ? palette.orange : palette.paper, BALL, facing(out))
    }

    const chalk = mix(palette.navy, palette.paper, 0.34)
    const grid: Vec3 = fine ? [2, 7, 4] : [1, 5, 3]
    for (let n = 0; n < DOMINOES; n += 1) {
      // A missing one sinks into an outline of where it stood.
      const flat = lesson.word === 'although' && MISSING.includes(n) ? 0.05 : 1
      const [across, up, deep] = grid
      const [sx, sy, sz] = [DOMINO.thick / across, DOMINO.tall / up, DOMINO.deep / deep]
      for (let a = 0; a < across; a += 1) for (let b = 0; b < up; b += 1) for (let c = 0; c < deep; c += 1) {
        const stripe = b === (up - 1) / 2
        cast.put((a + 0.5) * sx - DOMINO.thick / 2, (b + 0.5) * sy * flat, (c + 0.5) * sz - DOMINO.deep / 2, sx * 0.97, sy * 0.97 * flat, sz * 0.97, flat < 1 ? chalk : stripe ? palette.orange : palette.paper, FIRST_DOMINO + n)
      }
    }

    // White when it is dry, and grey when it rains.
    const grey = mix(palette.navy, palette.paper, this.raining ? 0.62 : 0.94)
    const puffs = [[0, 0.12, 0.56], [-0.6, -0.08, 0.4], [0.62, -0.06, 0.42], [0.26, -0.14, 0.4]]
      .map(([x, y, radius]) => ({ x: CLOUD_X + x, y: CLOUD_Y + y, r: radius, color: grey }))
    const puff = fine ? 0.13 : 0.19
    for (const { at, out } of shell(puffs, fine ? 62 : 28, 0.8)) {
      cast.put(at[0], at[1], at[2] + ROW_Z, puff, puff, puff, grey, 0, facing(out))
    }

    // Where the match is played, and where the rain lands.
    const marks = fine ? 44 : 30
    for (const x of [BALL_X, CLOUD_X]) for (let n = 0; n < marks; n += 1) {
      const a = (n / marks) * Math.PI * 2
      cast.put(x + Math.cos(a) * 1.02, 0.02, ROW_Z + Math.sin(a) * 1.02, 0.1, 0.03, 0.1, chalk)
    }

    if (lesson.word) {
      const { cells, size } = stage.spell(lesson.word)
      const color = lesson.correct ? palette.gold : palette.paper
      const deep = fine ? 2 : 1
      for (const [x, y] of cells) for (let c = 0; c < deep; c += 1) {
        cast.put(x, y + 2.95, (c - (deep - 1) / 2) * size * 1.15, size * 0.96, size * 0.96, size * 1.1, color, WORD)
      }
    } else {
      const [half, low, high] = [3, 3, 4.5]
      const dashes = fine ? 56 : 40
      for (let n = 0; n < dashes; n += 1) {
        const along = (n / dashes) * (4 * half + 2 * (high - low))
        const [w, h] = [half * 2, high - low]
        const [x, y] =
          along < w ? [along - half, low]
          : along < w + h ? [half, low + along - w]
          : along < 2 * w + h ? [half - (along - w - h), high]
          : [-half, high - (along - 2 * w - h)]
        cast.put(x, y, 0, 0.13, 0.13, 0.13, palette.gold, WORD)
      }
    }
    cast.drizzle(mix(palette.navy, palette.paper, 0.7), fine ? 64 : 40)
    cast.carpet(mix(palette.navy, palette.paper, 0.2))
  }

  /** The rain is there from the start, unless the match has to bring it on. */
  private isRaining({ word }: EnglishLesson) {
    return word === 'so' ? this.arrived >= 0 : true
  }

  /** Seconds the match has been going, or -1 while the ball lies still. */
  private playing({ word }: EnglishLesson) {
    if (word === 'because') return this.arrived
    return word ? this.clock : -1
  }

  /** The domino that `n` falls against. */
  private ahead(n: number, word: JoiningWord | null) {
    const next = n + this.way
    return next < 0 || next >= DOMINOES || (word === 'although' && MISSING.includes(next)) ? -1 : next
  }

  private topple(word: JoiningWord | null, dt: number) {
    const { lean, spin, way } = this
    const steps = Math.ceil(dt / 0.004)
    const h = dt / steps
    for (let step = 0; step < steps; step += 1) {
      for (let n = 0; n < DOMINOES; n += 1) {
        if (lean[n] === 0 && spin[n] === 0) continue
        spin[n] += TOPPLE * Math.sin(lean[n]) * h
        lean[n] += spin[n] * h
      }
      // From the front of the run back, so each one rests on the one ahead.
      for (let order = 0; order < DOMINOES; order += 1) {
        const n = way < 0 ? order : DOMINOES - 1 - order
        const next = this.ahead(n, word)
        const limit = next < 0
          ? Math.PI / 2
          : lean[next] + Math.asin(clamp((DOMINO.gap * Math.cos(lean[next]) - DOMINO.thick) / DOMINO.tall, -1, 1))
        if (lean[n] <= limit) continue
        lean[n] = limit
        if (next < 0) spin[n] = 0
        // A knock shares the speed between the two.
        else if (spin[n] > spin[next]) spin[n] = spin[next] = (spin[n] + spin[next]) / 2
      }
    }
  }

  private pose(pieces: Pieces, lesson: EnglishLesson) {
    const { groups } = pieces
    const time = this.playing(lesson)
    const u = time < 0 ? 0 : (time / BOUNCE.seconds) % 1
    Object.assign(groups[BALL], { x: BALL_X, y: BALL_SIZE + BOUNCE.height * 4 * u * (1 - u) + this.hop.height, z: ROW_Z })
    for (let n = 0; n < DOMINOES; n += 1) {
      // Each one turns about the bottom edge it falls over.
      const edge = (this.way * DOMINO.thick) / 2
      const domino = groups[FIRST_DOMINO + n]
      domino.angle = -this.way * this.lean[n]
      domino.x = (n - (DOMINOES - 1) / 2) * DOMINO.gap + edge * (1 - Math.cos(domino.angle))
      domino.y = -edge * Math.sin(domino.angle)
      domino.z = ROW_Z
    }
  }

  tick(stage: Stage, lesson: EnglishLesson, dt: number) {
    const { pieces } = stage
    const { word } = lesson
    const { lean, spin, hop } = this
    const running = this.clock >= RUN_STARTS
    this.clock += dt
    if (this.arrived >= 0) this.arrived += dt

    if (this.tipped < 0 && !running) {
      // Everyone back on their feet.
      for (let n = 0; n < DOMINOES; n += 1) {
        lean[n] *= Math.exp(-13 * dt)
        spin[n] = 0
      }
      if (this.clock >= RUN_STARTS) {
        // Exactly upright, or gravity would find the last trace of a lean.
        lean.fill(0)
        if (word) {
          this.way = word === 'so' ? 1 : -1
          spin[this.way < 0 ? DOMINOES - 1 : 0] = 2.2
        }
      }
    } else {
      this.topple(word, dt)
      const last = this.way < 0 ? 0 : DOMINOES - 1
      if (this.arrived < 0 && lean[last] > TOUCHES) {
        this.arrived = 0
        // With no word chosen, the ball just takes the knock.
        if (!word && this.way < 0) hop.speed = 5
      }
      if (this.tipped >= 0) {
        this.tipped += dt
        if (this.tipped > 3) this.stand()
      }
    }

    if (hop.speed !== 0) {
      hop.speed -= 20 * dt
      hop.height += hop.speed * dt
      if (hop.height <= 0) {
        hop.height = 0
        // Each bounce is smaller, until the ball is still.
        hop.speed = hop.speed < -2.5 ? hop.speed * -0.6 : 0
      }
      pieces.groups[BALL].angle -= dt * hop.speed * 0.5
    }
    this.pose(pieces, lesson)
    const raining = this.isRaining(lesson)
    Object.assign(pieces.weather, { raining, left: CLOUD_X - 0.85, right: CLOUD_X + 0.85, back: ROW_Z - 0.3, front: ROW_Z + 0.3, top: CLOUD_Y - 0.35 })
    if (raining !== this.raining) this.arrange(stage, lesson, lesson)
  }

  anchors(): Anchors {
    return { above: [0, 5.75, 0], below: [0, 2.05, 0] }
  }

  private nearBall(ray: Ray, { pieces }: Stage) {
    const { x, y, z } = pieces.groups[BALL]
    const [px, py] = onWall(ray, z)
    return Math.hypot(px - x, py - y) < BALL_SIZE + 0.3
  }

  /** The domino under the pointer, or -1. */
  private nearDomino(ray: Ray) {
    const [x, y] = onWall(ray, ROW_Z + DOMINO.deep / 2)
    const n = Math.round(x / DOMINO.gap + (DOMINOES - 1) / 2)
    return n >= 0 && n < DOMINOES && y > -0.2 && y < DOMINO.tall + 0.2 ? n : -1
  }

  cursor(ray: Ray, _lesson: EnglishLesson, stage: Stage) {
    return this.nearBall(ray, stage) || this.nearDomino(ray) >= 0 ? 'pointer' : ''
  }

  press(ray: Ray, { word }: EnglishLesson, _hands: Hands, stage: Stage) {
    if (this.nearBall(ray, stage)) {
      this.hop.speed = 8
      return true
    }
    const n = this.nearDomino(ray)
    if (n < 0) return false
    // With a word in place, its own run plays again.
    if (word) this.stand()
    else if (this.tipped < 0 && this.lean.every((lean) => lean < 0.05)) {
      this.lean.fill(0)
      this.arrived = -1
      this.tipped = 0
      this.way = n > (DOMINOES - 1) / 2 ? -1 : 1
      this.spin[n] = 2.2
    }
    return true
  }
}

/* Science: a lab track. A spring launches one trolley into another, and the
   floor in front keeps the record: a dot every tenth of a second, and momentum
   as a rectangle of mass by speed. */

const TRACK = 16
const SLAB = { width: (TRACK * TROLLEY_WIDTH) / 100, height: 0.44, depth: 1.5 }
const DECK = 0.5
const UNIT = 0.62
const MOST_MASS = 4
const MOST_UNITS = 20
const A = 1
const B = 2
const FIRST_WHEEL = 3
const SPRING = 7
const PLUNGER = 8
const WHEEL = 0.24
const TICK = 0.1
const TAPE_Z = 1.2
const MAT_Z = 3.3
/** Rocking of the load on its wheels: how far a change of speed tips it, and how it settles. */
const ROCK = { push: 0.3, stiffness: 300, damping: 7 }

const acrossTrack = (percent: number) => (percent / 100 - 0.5) * TRACK
/** World position of a trolley's middle, from its left edge on the track. */
const trackX = (percent: number) => acrossTrack(percent + TROLLEY_WIDTH / 2)
/** The middles of the stretches before and after the crash. */
const BEFORE_X = acrossTrack(36)
const AFTER_X = acrossTrack(81)

export class ScienceScene implements Scene<ScienceLesson> {
  frame: Frame = { width: 17, height: 8.6, centre: [0, 0.4, 1.6], pitch: 0.52 }
  solid = true
  private pulling = false
  private grabbedAt = 0
  private hand = 0
  /** How far each trolley is shown from where the run has it, while it is moved by hand. */
  private away = [0, 0]
  private tilt = [0, 0]
  private tiltSpeed = [0, 0]
  /** Where each trolley is seen. */
  private shown = [0, 0]
  private last: { seconds: number; frame: TrolleyFrame } | null = null
  private dots = 0
  private joined = false

  /** A flat rectangle: speed across, mass deep. Its area is the momentum. */
  private mat(cast: Cast, x: number, mass: number, speed: number, per: number, color: Vec3) {
    const across = Math.max(1, Math.round(speed * per))
    const rows = mass * per
    const [sx, sz] = [(speed * UNIT) / across, UNIT / per]
    for (let a = 0; a < across; a += 1) for (let b = 0; b < rows; b += 1) {
      cast.put(x + ((a + 0.5) / across - 0.5) * speed * UNIT, 0.09, MAT_Z + (b + 0.5) * sz, sx * 0.93, 0.18, sz * 0.93, color)
    }
  }

  /** Uses up the pieces set aside for something, out of sight. */
  private hide(cast: Cast, until: number, x: number) {
    while (cast.used < until) cast.put(x, 0.05, MAT_Z + 0.4, 0, 0, 0, [0, 0, 0])
  }

  /** Where the two after-crash rectangles sit, side by side. */
  private afterMats(setup: TrolleySetup) {
    const half = (joinedSpeed(setup) * UNIT) / 2
    const apart = Math.max(half + 0.14, 0.82)
    return [AFTER_X - apart, AFTER_X + apart]
  }

  arrange(stage: Stage, lesson: ScienceLesson, before: ScienceLesson | null) {
    const { pieces, palette, fine } = stage
    const cast = new Cast(pieces, 1723)
    const { setup, seconds } = lesson
    if (before) this.hold(lesson)
    else {
      this.pulling = false
      this.away = [0, 0]
      this.tilt = [0, 0]
      this.tiltSpeed = [0, 0]
      this.last = null
    }
    this.pose(pieces, lesson)

    const grid: Vec3 = fine ? [13, 3, 7] : [8, 2, 4]
    const slab = (mass: number, index: number, group: number, color: Vec3, spare: number) => {
      const used = index < mass
      cast.block(
        used ? 0 : spare,
        used ? DECK + index * (SLAB.height + 0.05) : 0.02 + (index - mass) * (SLAB.height + 0.05),
        used ? 0 : -3.4,
        SLAB.width - 0.12, SLAB.height, SLAB.depth, grid, used ? color : mix(color, palette.gold, 0.6), used ? group : 0
      )
    }
    for (let index = 0; index < MOST_MASS; index += 1) slab(setup.massA, index, A, palette.navy, -1.5)
    for (let index = 0; index < MOST_MASS; index += 1) slab(setup.massB, index, B, palette.paper, 1.5)
    const steel = mix(palette.navy, palette.paper, 0.3)
    for (const [index, group] of [A, B].entries()) {
      cast.block(0, 0.36, 0, SLAB.width - 0.02, 0.12, SLAB.depth * 0.9, [fine ? 13 : 8, 1, fine ? 6 : 4], steel, group)
      for (const axle of [0, 1]) for (const side of [-1, 1]) for (let n = 0; n < 8; n += 1) {
        const a = (n / 8) * Math.PI * 2
        cast.put(Math.cos(a) * 0.17, Math.sin(a) * 0.17, side * (SLAB.depth / 2 - 0.05), 0.15, 0.13, 0.16, n % 4 === 0 ? palette.orange : palette.navy, FIRST_WHEEL + index * 2 + axle)
      }
    }

    // The launching spring, its post, and the stop at the far end.
    const [start, end] = [acrossTrack(0), acrossTrack(100)]
    for (const x of [start - 0.12, end + 0.12]) cast.block(x, 0, 0, 0.24, 1.05, 1.3, [1, fine ? 4 : 3, fine ? 5 : 3], palette.navy)
    const coil = fine ? 126 : 70
    const length = acrossTrack(SPRING_END) - start
    for (let n = 0; n < coil; n += 1) {
      const a = (n / coil) * Math.PI * 2 * 7
      cast.put(((n + 0.5) / coil) * length, 0.64 + Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0.1, 0.1, 0.1, steel, SPRING)
    }
    // The buffer that gives way in the crash.
    cast.block(-(BUFFER / 200) * TRACK, 0.52, 0, (BUFFER / 100) * TRACK, 0.3, 0.7, [2, 2, fine ? 4 : 2], palette.orange, PLUNGER)

    const ties = fine ? 170 : 90
    for (let n = 0; n < ties; n += 1) {
      const side = n % 2 ? 0.72 : -0.72
      cast.put(((Math.floor(n / 2) + 0.5) / (ties / 2) - 0.5) * TRACK, 0.04, side, (TRACK / (ties / 2)) * 0.94, 0.08, 0.13, palette.navy)
    }

    // Ticker tape: even gaps mean a steady speed, and wider gaps mean a faster one.
    const { braking } = trolleyTimes(setup)
    this.dots = this.dotsBy(lesson)
    const tape = cast.used
    for (let n = 0; n < this.dots; n += 1) {
      cast.put(trackX(trolleyFrame(setup, Math.min(n * TICK, braking)).a), 0.05, TAPE_Z, 0.13, 0.06, 0.13, palette.navy)
    }
    this.hide(cast, tape + 72, trackX(trolleyFrame(setup, seconds).a))

    // Momentum before stays on show, to compare with momentum after.
    const per = fine ? 4 : 3
    const room = MOST_UNITS * per * per
    const first = cast.used
    this.mat(cast, BEFORE_X, setup.massA, setup.speed, per, palette.orange)
    this.hide(cast, first + room, BEFORE_X)
    this.joined = trolleyFrame(setup, seconds).joined
    if (this.joined) {
      const [left, right] = this.afterMats(setup)
      this.mat(cast, left, setup.massA, joinedSpeed(setup), per, palette.orange)
      this.mat(cast, right, setup.massB, joinedSpeed(setup), per, palette.orange)
    }
    this.hide(cast, first + room * 2 + 24, AFTER_X)
    cast.carpet(mix(palette.gold, palette.navy, 0.2))
  }

  private dotsBy({ setup, seconds }: ScienceLesson) {
    return seconds > 0 ? Math.floor(Math.min(seconds, trolleyTimes(setup).braking) / TICK) + 1 : 0
  }

  /** Keep both trolleys where they are seen now, so they roll to a new place instead of jumping. */
  private hold({ setup, seconds }: ScienceLesson) {
    const { a, b } = trolleyFrame(setup, seconds)
    this.away = [this.shown[0] - trackX(a), this.shown[1] - trackX(b)]
  }

  private pose(pieces: Pieces, { setup, seconds }: ScienceLesson) {
    const { a, b } = trolleyFrame(setup, seconds)
    const { groups } = pieces
    const places = [trackX(a) + this.away[0], trackX(b) + this.away[1]]
    this.shown = places
    places.forEach((x, index) => {
      const cart = groups[index ? B : A]
      cart.x = x
      cart.angle = this.tilt[index]
      for (const axle of [0, 1]) {
        const wheel = groups[FIRST_WHEEL + index * 2 + axle]
        wheel.x = x + (axle ? 0.68 : -0.68)
        wheel.y = WHEEL
        wheel.angle = -x / WHEEL
      }
    })
    // The spring follows the trolley in and out, then trembles once it is let go.
    const start = acrossTrack(0)
    const full = acrossTrack(SPRING_END) - start
    const free = Math.max(0, seconds - trolleyTimes(setup).launched)
    const reach = Math.min(places[0] - SLAB.width / 2 - start, full * (1 + 0.07 * Math.sin(free * 45) * Math.exp(-free * 7)))
    groups[SPRING].x = start
    groups[SPRING].stretch = Math.max(0.1, reach / full)
    const buffer = (BUFFER / 100) * TRACK
    groups[PLUNGER].x = places[1] - SLAB.width / 2
    groups[PLUNGER].stretch = clamp((places[1] - places[0] - SLAB.width) / buffer, 0.02, 1)
  }

  tick(stage: Stage, lesson: ScienceLesson, dt: number) {
    const { pieces } = stage
    const { setup, seconds } = lesson
    const frame = trolleyFrame(setup, seconds)
    if (this.last && seconds < this.last.seconds) {
      this.hold(lesson)
      this.last = null
    }
    if (this.pulling) {
      const [shown] = this.shown
      this.away[0] = shown + (this.hand - shown) * (1 - Math.exp(-18 * dt)) - trackX(frame.a)
    } else this.away[0] *= Math.exp(-9 * dt)
    this.away[1] *= Math.exp(-9 * dt)

    // A load leans back when it is pushed and forward when it is stopped.
    const changes = this.last ? [frame.speedA - this.last.frame.speedA, frame.speedB - this.last.frame.speedB] : [0, 0]
    changes.forEach((change, index) => {
      const pull = -ROCK.stiffness * this.tilt[index] - ROCK.damping * this.tiltSpeed[index]
      this.tiltSpeed[index] += change * ROCK.push + pull * dt
      this.tilt[index] += this.tiltSpeed[index] * dt
    })
    this.last = { seconds, frame }
    this.pose(pieces, lesson)
    if (frame.joined !== this.joined) {
      if (frame.joined) stage.shake(0.01 + setup.massA * setup.speed * 0.003)
      this.arrange(stage, lesson, lesson)
    } else if (this.dots !== this.dotsBy(lesson)) this.arrange(stage, lesson, lesson)
  }

  anchors({ setup }: ScienceLesson): Anchors {
    const [ax, bx] = this.shown
    const front = SLAB.depth / 2
    const middle = (mass: number) => DECK + (mass * (SLAB.height + 0.05)) / 2
    const below = (mass: number) => MAT_Z + mass * UNIT + 0.5
    const [left, right] = this.afterMats(setup)
    return {
      massA: [ax, middle(setup.massA), front],
      massB: [bx, middle(setup.massB), front],
      speedBefore: [BEFORE_X, 0, 2.1],
      speedAfter: [AFTER_X, 0, 2.1],
      momentumBefore: [BEFORE_X, 0, below(setup.massA)],
      momentumA: this.joined ? [left, 0, below(setup.massA)] : null,
      momentumB: this.joined ? [right, 0, below(setup.massB)] : null,
    }
  }

  private grab(ray: Ray, { setup }: ScienceLesson) {
    const [x, y] = onWall(ray, SLAB.depth / 2)
    const tall = DECK + setup.massA * (SLAB.height + 0.05) + 0.3
    return Math.abs(x - this.shown[0]) < SLAB.width / 2 + 0.4 && y > -0.4 && y < tall ? x : null
  }

  cursor(ray: Ray, lesson: ScienceLesson) {
    return this.pulling ? 'grabbing' : this.grab(ray, lesson) === null ? '' : 'grab'
  }

  press(ray: Ray, lesson: ScienceLesson, hands: Hands) {
    const x = this.grab(ray, lesson)
    if (x === null) return false
    // Taking hold of the trolley brings it back to the spring.
    hands.onSpeed?.(lesson.setup.speed)
    this.pulling = true
    this.hand = trackX(SPRING_END - springSqueeze(lesson.setup))
    this.grabbedAt = x - this.hand
    return true
  }

  drag(ray: Ray, { setup }: ScienceLesson, hands: Hands) {
    const free = trackX(SPRING_END)
    // World distance the spring gives for each m/s.
    const each = (springSqueeze({ ...setup, speed: 1 }) / 100) * TRACK
    this.hand = clamp(onWall(ray, SLAB.depth / 2)[0] - this.grabbedAt, free - 5 * each, free - each)
    const speed = Math.round((free - this.hand) / each)
    if (speed !== setup.speed) hands.onSpeed?.(speed)
  }

  release(hands: Hands) {
    if (!this.pulling) return
    this.pulling = false
    hands.onPush?.()
  }
}
