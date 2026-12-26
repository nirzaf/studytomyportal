import { BRAIN_LOBES } from '../brainShape'
import {
  FRACTION_TARGET,
  joinedSpeed,
  SUBJECTS,
  trolleyFrame,
  TROLLEY_WIDTH,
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
  /** How far the floor can be seen to each side. */
  view: { left: number; right: number; top: number }
  spell: (word: string) => WordCells
  shake: (amount: number) => void
}

export type Anchors = Record<string, Vec3 | null>

export interface Scene<L extends Lesson = Lesson> {
  frame: Frame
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

export function arrangeBrain({ pieces, palette, fine }: Stage) {
  const cast = new Cast(pieces, 1237)
  const colors = { english: palette.navy, maths: palette.orange, science: palette.gold }
  const lobes = SUBJECTS.flatMap((subject) =>
    BRAIN_LOBES[subject].map(([cx, cy, r]) => ({
      subject,
      x: (cx - 340) * BRAIN_SCALE,
      y: (330 - cy) * BRAIN_SCALE + 3.5,
      r: r * BRAIN_SCALE,
    }))
  )
  const flat = 0.82
  const skin: { at: Vec3; out: Vec3; color: Vec3 }[] = []
  const density = fine ? 62 : 32
  for (const lobe of lobes) {
    const total = Math.round(4 * Math.PI * lobe.r * lobe.r * density)
    for (let n = 0; n < total; n += 1) {
      const up = 1 - (2 * (n + 0.5)) / total
      const ring = Math.sqrt(1 - up * up)
      const out: Vec3 = [Math.cos(n * 2.39996) * ring, up, Math.sin(n * 2.39996) * ring]
      const at: Vec3 = [lobe.x + out[0] * lobe.r, lobe.y + out[1] * lobe.r, out[2] * lobe.r * flat]
      // Keep only the outside, and leave a groove where two lobes meet.
      const inside = lobes.some((other) => {
        if (other === lobe) return false
        const reach = other.r + (other.subject === lobe.subject ? -0.02 : 0.1)
        return Math.hypot(at[0] - other.x, at[1] - other.y, at[2] / flat) < reach
      })
      if (!inside) skin.push({ at, out, color: colors[lobe.subject] })
    }
  }
  const size = fine ? 0.125 : 0.18
  const room = Math.floor(pieces.count * 0.86)
  const step = Math.max(1, skin.length / room)
  for (let n = 0; n < skin.length; n += step) {
    const { at, out, color } = skin[Math.floor(n)]
    cast.put(at[0], at[1], at[2], size, size, size, color, 0, 1, facing(out))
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
    cast.carpet(mix(palette.orange, palette.navy, 0.12))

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

/* English: the scene acts out what the chosen word makes the sentence say */

const BALL = 1
const WORD = 2
const BALL_SIZE = 0.72
const RUN = 5.2
const CROSSING = 1.45

export class EnglishScene implements Scene<EnglishLesson> {
  frame: Frame = { width: 12.2, height: 8.8, centre: [0, 1.6, 0], pitch: 0.19 }
  private clock = 0
  /** Distance travelled in crossings; whole numbers are bounces at either end. */
  private travelled = 0
  private angle = 0
  /** A visitor's own kick, on top of the match. */
  private hop = { height: 0, speed: 0 }

  arrange(stage: Stage, lesson: EnglishLesson, before: EnglishLesson | null) {
    const { pieces, palette, fine } = stage
    const cast = new Cast(pieces, 1499)
    if (!before) {
      this.travelled = 0
      this.angle = 0
      this.hop = { height: 0, speed: 0 }
    }
    if (before?.word !== lesson.word) this.clock = 0
    this.pose(pieces)
    pieces.groups[WORD].angle = 0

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
      cast.put(out[0] * BALL_SIZE, out[1] * BALL_SIZE, out[2] * BALL_SIZE, tile, tile, tile, patch ? palette.orange : palette.paper, BALL, 1, facing(out))
    }

    // Pitch markings.
    const chalk = mix(palette.navy, palette.paper, 0.3)
    const marks = fine ? 150 : 90
    for (let n = 0; n < marks; n += 1) {
      const a = (n / marks) * Math.PI * 2
      cast.put(Math.cos(a) * 4.6, 0.02, Math.sin(a) * 4.6 * 0.72, 0.14, 0.03, 0.14, chalk)
    }

    if (lesson.word) {
      const { cells, size } = stage.spell(lesson.word)
      const color = lesson.correct ? palette.gold : palette.paper
      const deep = fine ? 2 : 1
      for (const [x, y] of cells) for (let c = 0; c < deep; c += 1) {
        cast.put(x, y + 0.42, (c - (deep - 1) / 2) * size * 1.15, size * 0.96, size * 0.96, size * 1.1, color, WORD)
      }
    } else {
      const [half, low, high] = [3, 0.5, 2]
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
    cast.drizzle(mix(palette.navy, palette.paper, 0.46))
  }

  private pose(pieces: Pieces) {
    const u = this.travelled % 1
    const back = Math.floor(this.travelled) % 2 === 1
    const x = (back ? 1 - 2 * u : 2 * u - 1) * RUN
    const ball = pieces.groups[BALL]
    ball.x = x
    ball.y = BALL_SIZE + 4.1 * 4 * u * (1 - u) + this.hop.height
    ball.z = 0.5
    ball.angle = this.angle
  }

  tick(stage: Stage, { word, correct }: EnglishLesson, dt: number) {
    const { pieces } = stage
    this.clock += dt
    const { weather } = pieces
    weather.left = stage.view.left
    weather.right = stage.view.right
    weather.top = stage.view.top
    // "Because": the rain is the reason, so when it stops the match stops too.
    const dry = word === 'because' && this.clock % 6.5 > 3.6
    weather.raining = !dry
    const before = this.travelled
    if (word) {
      const next = before + dt / CROSSING
      // In the dry the ball finishes its flight, then rests.
      const rests = dry && Math.floor(next) > Math.floor(before)
      this.travelled = dry && before % 1 === 0 ? before : rests ? Math.floor(next) : next
    } else {
      this.travelled = 0
    }
    const { hop } = this
    if (hop.speed !== 0) {
      hop.speed -= 20 * dt
      hop.height += hop.speed * dt
      if (hop.height <= 0) {
        hop.height = 0
        // Each bounce is smaller, until the ball is still.
        hop.speed = hop.speed < -2.5 ? hop.speed * -0.6 : 0
        pieces.wave(pieces.groups[BALL].x, 0.5, 3, 5)
      }
      this.angle -= dt * hop.speed * 0.5
    }
    if (this.travelled !== before) this.angle += dt * (Math.floor(this.travelled) % 2 === 1 ? 5 : -5)
    this.pose(pieces)
    const ball = pieces.groups[BALL]
    if (Math.floor(this.travelled) !== Math.floor(before)) {
      pieces.wave(ball.x, ball.z, 5, 7)
      stage.shake(0.05)
    }
    // "So": the match makes the rain, so it pours out of the ball.
    weather.source = word === 'so' ? [ball.x, ball.y, ball.z] : null
    weather.shelters = [{ x: ball.x, y: ball.y, z: ball.z, radius: BALL_SIZE + 0.12 }]
    // A wrong word never stands quite straight.
    pieces.groups[WORD].angle = word && !correct ? Math.sin(this.clock * 2.4) * 0.035 : 0
  }

  anchors(): Anchors {
    return { above: [0, 3.35, 0], below: [0, 0, 4.3] }
  }

  private nearBall(ray: Ray, { pieces }: Stage) {
    const { x, y, z } = pieces.groups[BALL]
    const [px, py] = onWall(ray, z)
    return Math.hypot(px - x, py - y) < BALL_SIZE + 0.35
  }

  cursor(ray: Ray, _lesson: EnglishLesson, stage: Stage) {
    return this.nearBall(ray, stage) ? 'pointer' : ''
  }

  press(ray: Ray, _lesson: EnglishLesson, _hands: Hands, stage: Stage) {
    if (!this.nearBall(ray, stage)) return false
    this.hop.speed = 11
    return true
  }
}

/* Science: slabs of mass, and momentum you can see */

const TRACK = 14
const SLAB = { width: (TRACK * TROLLEY_WIDTH) / 100, height: 0.44, depth: 1.5 }
const DECK = 0.5
const UNIT = 0.44
const MOST_MASS = 4
const MOST_UNITS = 20
const A = 1
const B = 2
const PULL = 0.3
/** World position of a trolley's middle, from its left edge on the track. */
const trackX = (percent: number) => ((percent + TROLLEY_WIDTH / 2) / 100 - 0.5) * TRACK

export class ScienceScene implements Scene<ScienceLesson> {
  frame: Frame = { width: 12.6, height: 7.6, centre: [-2.9, 1.9, 0], pitch: 0.3 }
  private pull = 0
  private pulling = false
  private grabbedAt = 0
  private pulledTo = 0
  private joined = false
  private lastSeconds = 0

  /** Momentum as a rectangle: mass up, speed across. Its area can't change. */
  private momentum(cast: Cast, count: number, group: number, base: number, mass: number, speed: number, { orange }: Palette) {
    if (count <= 0) return
    const [width, height, deep] = [speed * UNIT, mass * UNIT, 3]
    const face = Math.ceil(count / deep)
    const across = Math.max(1, Math.round(Math.sqrt((face * width) / height)))
    const rows = Math.ceil(face / across)
    const [sx, sy] = [width / across, height / rows]
    for (let n = 0; n < count; n += 1) {
      const cell = Math.floor(n / deep)
      const x = ((cell % across) + 0.5) * sx - width / 2
      const y = base + (Math.floor(cell / across) + 0.5) * sy
      cast.put(x, y, ((n % deep) - 1) * 0.17, sx * 0.94, sy * 0.94, 0.16, orange, group, 0.86)
    }
  }

  private isJoined({ setup, seconds }: ScienceLesson) {
    return seconds > 0 && trolleyFrame(setup, seconds).joined
  }

  arrange(stage: Stage, lesson: ScienceLesson, before: ScienceLesson | null) {
    const { pieces, palette, fine } = stage
    const cast = new Cast(pieces, 1723)
    const { setup } = lesson
    if (!before) this.pull = 0
    this.joined = this.isJoined(lesson)
    this.pose(pieces, lesson)
    const grid: Vec3 = fine ? [13, 3, 7] : [8, 2, 4]
    const slab = (mass: number, index: number, group: number, color: Vec3, spare: number) => {
      const used = index < mass
      cast.block(
        used ? 0 : spare,
        used ? DECK + index * (SLAB.height + 0.05) : 0.02 + (index - mass) * (SLAB.height + 0.05),
        used ? 0 : -4,
        SLAB.width - 0.12, SLAB.height, SLAB.depth, grid, used ? color : mix(color, palette.gold, 0.6), used ? group : 0
      )
    }
    for (let index = 0; index < MOST_MASS; index += 1) slab(setup.massA, index, A, palette.navy, -4.4)
    for (let index = 0; index < MOST_MASS; index += 1) slab(setup.massB, index, B, palette.paper, -1.3)
    for (const [group, wheels] of [[A, 3], [B, 5]]) {
      cast.block(0, 0.36, 0, SLAB.width - 0.02, 0.12, SLAB.depth * 0.9, [fine ? 13 : 8, 1, fine ? 6 : 4], mix(palette.navy, palette.paper, 0.25), group)
      for (const axle of [0, 1]) for (const side of [-1, 1]) for (let n = 0; n < 8; n += 1) {
        const a = (n / 8) * Math.PI * 2
        cast.put(Math.cos(a) * 0.17, Math.sin(a) * 0.17, side * (SLAB.depth / 2 - 0.05), 0.15, 0.13, 0.16, n % 4 === 0 ? palette.orange : palette.navy, wheels + axle)
      }
    }

    // One clump of momentum for each kg m/s. The spare ones wait along the track.
    const clump = fine ? 27 : 12
    const units = setup.massA * setup.speed
    const total = units * clump
    const shared = joinedSpeed(setup)
    const [topA, topB] = [setup.massA, setup.massB].map((mass) => DECK + mass * (SLAB.height + 0.05) + 0.4)
    if (this.joined) {
      const inA = Math.round((total * setup.massA) / (setup.massA + setup.massB))
      this.momentum(cast, inA, A, topA, setup.massA, shared, palette)
      this.momentum(cast, total - inA, B, topB, setup.massB, shared, palette)
    } else {
      this.momentum(cast, total, A, topA, setup.massA, setup.speed, palette)
    }
    const spare = MOST_UNITS * clump - total
    for (let n = 0; n < spare; n += 1) {
      cast.put(((n + 0.5) / spare - 0.5) * (TRACK + 0.6), 0.03, 1.35, 0.1, 0.05, 0.1, mix(palette.orange, palette.gold, 0.35))
    }
    const ties = fine ? 170 : 90
    for (let n = 0; n < ties; n += 1) {
      const side = n % 2 ? 0.72 : -0.72
      cast.put(((Math.floor(n / 2) + 0.5) / (ties / 2) - 0.5) * (TRACK + 0.6), 0.04, side, ((TRACK + 0.6) / (ties / 2)) * 0.94, 0.08, 0.13, palette.navy)
    }
    cast.carpet(mix(palette.gold, palette.orange, 0.28))
  }

  private pose(pieces: Pieces, { setup, seconds }: ScienceLesson) {
    const { a, b } = trolleyFrame(setup, seconds)
    const [ax, bx] = [trackX(a) - this.pull, trackX(b)]
    const { groups } = pieces
    groups[A].x = ax
    groups[B].x = bx
    for (const [first, x] of [[3, ax], [5, bx]]) {
      for (const axle of [0, 1]) {
        const wheel = groups[first + axle]
        wheel.x = x + (axle ? 0.68 : -0.68)
        wheel.y = 0.24
        wheel.angle = -x / 0.24
      }
    }
  }

  tick(stage: Stage, lesson: ScienceLesson, dt: number) {
    const { pieces } = stage
    const goal = this.pulling ? this.pulledTo : 0
    if (lesson.seconds < this.lastSeconds) pieces.loosen()
    this.lastSeconds = lesson.seconds
    // Pulling back follows the hand; letting go is a snap.
    this.pull += (goal - this.pull) * (1 - Math.exp(-(this.pulling ? 14 : 30) * dt))
    this.pose(pieces, lesson)
    const joined = this.isJoined(lesson)
    // The camera closes in on the crash and rides along with the joined trolleys.
    const moving = lesson.seconds > 0
    const [a, b] = [pieces.groups[A].x, pieces.groups[B].x]
    this.frame.centre[0] = moving ? (Math.max(a, -4.5) + b) / 2 : -2.9
    this.frame.width = moving ? Math.max(9.4, b - a + 5) : 12.6
    this.frame.height = moving ? 6.6 : 7.6
    if (joined !== this.joined) {
      this.arrange(stage, lesson, lesson)
      if (joined) this.crash(stage, lesson)
    }
  }

  private crash(stage: Stage, { setup }: ScienceLesson) {
    const { pieces } = stage
    const x = pieces.groups[B].x - SLAB.width / 2
    const force = 2 + setup.massA * setup.speed * 0.45
    pieces.wave(x, 0, 3 + force * 0.9, 10)
    stage.shake(0.04 + force * 0.018)
    // Everything near the contact jumps; the springs pull it back together.
    for (let i = 0; i < pieces.count; i += 1) {
      const [px, py, pz] = pieces.at(i)
      const distance = Math.hypot(px - x, py - 1.2, pz)
      if (py < 0.3 || distance > 3.4) continue
      const push = (force * (3.4 - distance)) / 2.2
      pieces.kick(i, ((px - x) / (distance + 0.3)) * push + push * 0.4, ((py - 1) / (distance + 0.3)) * push + push * 0.5, (pz / (distance + 0.3)) * push + Math.sin(i * 7) * push * 0.6)
    }
  }

  anchors({ setup, seconds }: ScienceLesson): Anchors {
    const { a, b } = trolleyFrame(setup, seconds)
    const [ax, bx] = [trackX(a) - this.pull, trackX(b)]
    const joined = this.isJoined({ subject: 'science', setup, seconds })
    const front = SLAB.depth / 2
    const middle = (mass: number) => DECK + (mass * (SLAB.height + 0.05)) / 2
    const above = (mass: number) => DECK + mass * (SLAB.height + 0.05) + 0.4 + mass * UNIT + 0.42
    return {
      massA: [ax, middle(setup.massA), front],
      massB: [bx, middle(setup.massB), front],
      speed: [joined ? (ax + bx) / 2 : ax, 0, 2.15],
      momentumA: [ax, above(setup.massA), 0],
      momentumB: joined ? [bx, above(setup.massB), 0] : null,
    }
  }

  private grab(ray: Ray, { setup, seconds }: ScienceLesson) {
    const [x, y] = onWall(ray, SLAB.depth / 2)
    const middle = trackX(trolleyFrame(setup, seconds).a) - this.pull
    const tall = DECK + setup.massA * (SLAB.height + UNIT + 0.05) + 0.6
    return Math.abs(x - middle) < SLAB.width / 2 + 0.5 && y > -0.6 && y < tall ? x : null
  }

  cursor(ray: Ray, lesson: ScienceLesson) {
    return this.pulling ? 'grabbing' : this.grab(ray, lesson) === null ? '' : 'grab'
  }

  press(ray: Ray, lesson: ScienceLesson, hands: Hands) {
    const x = this.grab(ray, lesson)
    if (x === null) return false
    // Taking hold of the trolley brings it back to the start.
    hands.onSpeed?.(lesson.setup.speed)
    this.pulling = true
    this.grabbedAt = x
    this.pulledTo = 0.12
    return true
  }

  drag(ray: Ray, lesson: ScienceLesson, hands: Hands) {
    const back = this.grabbedAt - onWall(ray, SLAB.depth / 2)[0]
    if (back < 0.25) return
    const speed = clamp(Math.ceil(back / 0.55), 1, 5)
    this.pulledTo = Math.min(back * 0.6, 5 * PULL)
    if (speed !== lesson.setup.speed) hands.onSpeed?.(speed)
  }

  release(hands: Hands) {
    if (!this.pulling) return
    this.pulling = false
    hands.onPush?.()
  }
}
