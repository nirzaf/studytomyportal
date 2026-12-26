import type { Subject } from '../miniLessons'
import { Cast, Pieces, type Ray } from './pieces'
import { cross, normalize, Renderer, type Camera, type Vec3 } from './renderer'
import {
  arrangeBrain,
  BRAIN_FRAME,
  EnglishScene,
  MathsScene,
  ScienceScene,
  type Frame,
  type Hands,
  type Lesson,
  type Palette,
  type Scene,
  type Stage,
  type WordCells,
} from './scenes'

// Runs the lesson world: one canvas behind the whole section, with the scene
// kept inside the slot the page sets aside for it.

const LENS = 1 / Math.tan((26 * Math.PI) / 360)
const SMALL_SCREEN = 768
/** Prime, so every lesson's order visits each piece once. */
const FINE_PIECES = 5003
const COARSE_PIECES = 2503
const BRAIN_SECONDS = 1.7
/** Mean milliseconds per frame that mean the device can't keep up. */
const TOO_SLOW = 42
const SAMPLE_FRAMES = 50

export interface EngineOptions {
  canvas: HTMLCanvasElement
  section: HTMLElement
  slot: HTMLElement
  /** The brain has burst and the lesson takes over. */
  onUnfold: () => void
  /** The world can't go on. Show the flat activities instead. */
  onFail: () => void
}

function readColor(host: HTMLElement, token: string): Vec3 {
  const probe = document.createElement('span')
  probe.style.color = `hsl(var(${token}))`
  host.appendChild(probe)
  const [r, g, b] = (getComputedStyle(probe).color.match(/[\d.]+/g) ?? ['0', '0', '0']).map(Number)
  probe.remove()
  return [r / 255, g / 255, b / 255]
}

/** Draw a word small, then read which cells it fills. */
function spell(word: string, rows: number, family: string): WordCells {
  const scale = 6
  const canvas = document.createElement('canvas')
  const font = `800 ${rows * scale}px ${family}`
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return { cells: [], size: 0.1 }
  context.font = font
  const across = Math.ceil(context.measureText(word).width / scale) + 2
  const down = Math.ceil(rows * 1.3)
  const baseline = Math.round(rows)
  canvas.width = across * scale
  canvas.height = down * scale
  context.font = font
  context.fillText(word, scale, baseline * scale)
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  // The longest word sets the size, so all three words match.
  const size = 2.35 / rows
  const cells: [number, number][] = []
  for (let row = 0; row < down; row += 1) for (let column = 0; column < across; column += 1) {
    let filled = 0
    for (let y = 0; y < scale; y += 1) for (let x = 0; x < scale; x += 1) {
      filled += data[((row * scale + y) * canvas.width + column * scale + x) * 4 + 3]
    }
    if (filled / (scale * scale * 255) > 0.46) cells.push([(column + 0.5 - across / 2) * size, (baseline - row - 0.5) * size])
  }
  return { cells, size }
}

const sameLesson = (a: Lesson, b: Lesson) => {
  if (a.subject === 'maths' && b.subject === 'maths') return a.shaded === b.shaded && a.parts === b.parts && a.solved === b.solved
  if (a.subject === 'english' && b.subject === 'english') return a.word === b.word
  if (a.subject === 'science' && b.subject === 'science') {
    return a.setup.massA === b.setup.massA && a.setup.massB === b.setup.massB && a.setup.speed === b.setup.speed
  }
  return false
}

export class LessonWorld {
  private renderer: Renderer
  private pieces: Pieces
  private stage: Stage
  private scenes: Record<Subject, Scene> = {
    maths: new MathsScene() as Scene,
    english: new EnglishScene() as Scene,
    science: new ScienceScene() as Scene,
  }
  private lesson: Lesson | null = null
  private hands: Hands = {}
  private phase: 'asleep' | 'brain' | 'lesson' = 'asleep'
  private phaseTime = 0
  private frameId = 0
  private last = 0
  private onScreen = false
  private box = { left: 0, top: 0, width: 1, height: 1, canvasWidth: 1, canvasHeight: 1 }
  private ratio = 1
  private view: Frame = { ...BRAIN_FRAME }
  private yaw = -1.1
  private swing = { x: 0, y: 0 }
  private lean = { x: 0, y: 0 }
  private jolt = 0
  private quiet = 0
  private camera: Camera | null = null
  private pointer: { x: number; y: number; power: number } | null = null
  private pressed = false
  private slow = { frames: 0, total: 0, lowered: false }
  private labels: HTMLElement[] = []
  private stop: (() => void)[] = []

  constructor(private options: EngineOptions) {
    const { canvas, section, slot } = options
    const fine = window.innerWidth >= SMALL_SCREEN
    this.pieces = new Pieces(fine ? FINE_PIECES : COARSE_PIECES)
    this.renderer = new Renderer(canvas, this.pieces.count, fine ? 2048 : 1024)
    const family = getComputedStyle(section).fontFamily
    const palette: Palette = {
      navy: readColor(section, '--primary'),
      orange: readColor(section, '--chart-1'),
      gold: readColor(section, '--chart-2'),
      paper: readColor(section, '--background'),
    }
    const words = new Map<string, WordCells>()
    this.stage = {
      pieces: this.pieces,
      palette,
      fine,
      view: { left: -9, right: 9, top: 9 },
      spell: (word) => {
        if (!words.has(word)) words.set(word, spell(word, fine ? 17 : 13, family))
        return words.get(word)!
      },
      shake: (amount) => {
        this.jolt = Math.max(this.jolt, amount)
      },
    }
    // Until the section is reached, everything lies in pieces on the floor.
    new Cast(this.pieces, 1237).carpet(palette.gold, 9)
    this.pieces.settle()

    const resize = new ResizeObserver(() => this.measure())
    resize.observe(section)
    resize.observe(slot)
    const seen = new IntersectionObserver(([entry]) => {
      this.onScreen = entry.isIntersecting
      if (entry.intersectionRatio > 0.3 && this.phase === 'asleep') this.wake()
      this.run()
    }, { threshold: [0, 0.32, 0.6] })
    seen.observe(slot)
    this.stop.push(() => resize.disconnect(), () => seen.disconnect())
    this.listen()
    this.measure()
  }

  private listen() {
    const { canvas, section, slot } = this.options
    const on = <E extends Event>(target: EventTarget, name: string, handler: (event: E) => void) => {
      target.addEventListener(name, handler as EventListener)
      this.stop.push(() => target.removeEventListener(name, handler as EventListener))
    }
    on<PointerEvent>(section, 'pointermove', (event) => {
      const { left, top } = canvas.getBoundingClientRect()
      const x = event.clientX - left
      const y = event.clientY - top
      const moved = this.pointer ? Math.hypot(x - this.pointer.x, y - this.pointer.y) : 0
      this.pointer = { x, y, power: Math.min(1, (this.pointer?.power ?? 0) + moved / 160) }
      const ray = this.ray()
      if (!ray || !this.lesson || this.phase !== 'lesson') return
      const scene = this.scenes[this.lesson.subject]
      if (this.pressed) scene.drag?.(ray, this.lesson, this.hands)
      const inSlot = slot.contains(event.target as Node)
      slot.style.cursor = (inSlot && scene.cursor?.(ray, this.lesson, this.stage)) || ''
    })
    on<PointerEvent>(section, 'pointerleave', () => {
      if (!this.pressed) this.pointer = null
    })
    on<PointerEvent>(slot, 'pointerdown', (event) => {
      if (event.button !== 0) return
      const { left, top } = canvas.getBoundingClientRect()
      this.pointer = { x: event.clientX - left, y: event.clientY - top, power: 0 }
      const ray = this.ray()
      if (this.phase === 'brain') this.unfold()
      if (!ray || !this.lesson) return
      if (this.scenes[this.lesson.subject].press?.(ray, this.lesson, this.hands, this.stage)) {
        this.pressed = true
        slot.setPointerCapture(event.pointerId)
        return
      }
      // Anywhere else, a press drops a stone in the pond.
      const t = -ray.from[1] / ray.direction[1]
      this.pieces.wave(ray.from[0] + ray.direction[0] * t, ray.from[2] + ray.direction[2] * t, 6, 9)
    })
    const letGo = (event: PointerEvent) => {
      if (!this.pressed) return
      this.pressed = false
      if (this.lesson) this.scenes[this.lesson.subject].release?.(this.hands)
      if (event.pointerType !== 'mouse') this.pointer = null
    }
    on(slot, 'pointerup', letGo)
    on(slot, 'pointercancel', letGo)
    on(document, 'visibilitychange', () => this.run())
    on(canvas, 'webglcontextlost', () => this.fail())
  }

  private fail() {
    this.dispose()
    this.options.onFail()
  }

  private measure() {
    const { canvas, section, slot } = this.options
    const outer = section.getBoundingClientRect()
    const inner = slot.getBoundingClientRect()
    if (!inner.width || !outer.width) return
    // Beside the panel the world fills the section. Above it, it stops at the panel.
    const wide = inner.width < outer.width * 0.8
    const height = wide ? outer.height : inner.bottom - outer.top + 24
    canvas.style.height = `${height}px`
    this.box = {
      left: inner.left - outer.left,
      top: inner.top - outer.top,
      width: inner.width,
      height: inner.height,
      canvasWidth: outer.width,
      canvasHeight: height,
    }
    this.ratio = this.slow.lowered ? 1 : Math.min(window.devicePixelRatio || 1, wide ? 1.75 : 2)
    this.renderer.resize(Math.round(outer.width * this.ratio), Math.round(height * this.ratio))
    if (this.onScreen) this.draw(0)
  }

  /** What the page wants shown. Safe to call on every render. */
  show(lesson: Lesson, hands: Hands) {
    const before = this.lesson
    this.lesson = lesson
    this.hands = hands
    this.labels = Array.from(this.options.slot.querySelectorAll<HTMLElement>('[data-anchor]'))
    if (this.phase === 'asleep') return
    if (this.phase === 'brain') {
      // Touching the controls skips the opening.
      if (before && (before.subject !== lesson.subject || !sameLesson(before, lesson))) this.unfold()
      return
    }
    if (!before || before.subject !== lesson.subject) this.open(lesson)
    else if (!sameLesson(before, lesson)) this.scenes[lesson.subject].arrange(this.stage, lesson, before)
  }

  private open(lesson: Lesson) {
    this.pressed = false
    for (const group of this.pieces.groups) Object.assign(group, { x: 0, y: 0, z: 0, angle: 0 })
    const { centre } = this.scenes[lesson.subject].frame
    this.pieces.burst([centre[0], 0.4, centre[2]], 13)
    this.pieces.stagger(0.55)
    this.scenes[lesson.subject].arrange(this.stage, lesson, null)
    this.phaseTime = 0
    this.yaw += lesson.subject === 'science' ? -0.5 : 0.5
    // The slot can move without changing size, which the observer doesn't report.
    this.measure()
  }

  private wake() {
    this.phase = 'brain'
    this.phaseTime = 0
    this.pieces.stagger(0.5)
    arrangeBrain(this.stage)
  }

  private unfold() {
    if (this.phase === 'lesson' || !this.lesson) return
    this.phase = 'lesson'
    this.open(this.lesson)
    this.options.onUnfold()
  }

  private run() {
    const active = this.onScreen && !document.hidden
    if (active && !this.frameId) {
      this.last = 0
      this.frameId = requestAnimationFrame(this.frame)
    } else if (!active && this.frameId) {
      cancelAnimationFrame(this.frameId)
      this.frameId = 0
    }
  }

  private frame = (now: number) => {
    this.frameId = requestAnimationFrame(this.frame)
    const elapsed = this.last ? now - this.last : 16
    this.last = now
    if (elapsed < 250) this.watch(elapsed)
    if (this.frameId) this.draw(Math.min(elapsed / 1000, 0.05))
  }

  /** Lower the sharpness once if frames are slow, then give up gracefully. */
  private watch(elapsed: number) {
    if (this.phase === 'asleep') return
    const { slow } = this
    slow.frames += 1
    slow.total += elapsed
    if (slow.frames < SAMPLE_FRAMES) return
    const tooSlow = slow.total / slow.frames > TOO_SLOW
    slow.frames = 0
    slow.total = 0
    if (!tooSlow) return
    if (slow.lowered) return this.fail()
    slow.lowered = true
    this.measure()
  }

  private draw(dt: number) {
    const { lesson, stage, pieces } = this
    this.phaseTime += dt
    if (this.phase === 'brain' && this.phaseTime > BRAIN_SECONDS) this.unfold()
    if (this.phase === 'lesson' && lesson) this.scenes[lesson.subject].tick(stage, lesson, dt)
    this.aim(dt)
    // Left alone, a ripple crosses the floor now and then to invite a touch.
    this.quiet = this.pointer ? 0 : this.quiet + dt
    if (this.quiet > 4) {
      this.quiet = 0
      pieces.wave(stage.view.right * 0.6, 2, 2.6, 16)
    }
    if (this.pointer) this.pointer.power *= Math.exp(-7 * dt)
    // While a visitor drags something, its pieces stay calm under the pointer.
    const power = this.pressed ? 0 : (this.pointer?.power ?? 0)
    const steps = dt > 0.02 ? 2 : 1
    for (let n = 0; n < steps && dt > 0; n += 1) pieces.step(dt / steps, this.ray(), power)
    const dark = lesson?.subject === 'english' && this.phase === 'lesson'
    this.renderer.draw(pieces.data, pieces.count, this.camera!, dark ? [0, 0.04, 0.07] : stage.palette.navy, dark ? 0.7 : 0.36)
    this.place()
  }

  private aim(dt: number) {
    const goal = this.phase === 'lesson' && this.lesson ? this.scenes[this.lesson.subject].frame : BRAIN_FRAME
    const { view, box } = this
    const ease = dt ? 1 - Math.exp(-3.4 * dt) : 0
    view.width += (goal.width - view.width) * ease
    view.height += (goal.height - view.height) * ease
    view.pitch += (goal.pitch - view.pitch) * ease
    view.centre = view.centre.map((value, axis) => value + (goal.centre[axis] - value) * ease) as Vec3
    // The opening swings round the brain; lessons settle to face the visitor.
    this.yaw += (0 - this.yaw) * (dt ? 1 - Math.exp(-(this.phase === 'lesson' ? 2.6 : 1.3) * dt) : 0)
    const steer = this.pointer && !this.pressed && this.phase === 'lesson'
      ? { x: this.pointer.x / box.canvasWidth - 0.5, y: this.pointer.y / box.canvasHeight - 0.5 }
      : { x: 0, y: 0 }
    const follow = 1 - Math.exp(-3 * dt)
    this.lean.x += (steer.x - this.lean.x) * follow
    this.lean.y += (steer.y - this.lean.y) * follow
    this.jolt *= Math.exp(-9 * dt)
    this.swing.x += dt
    const drift = Math.sin(this.swing.x * 0.45) * 0.035
    const yaw = this.yaw + drift + this.lean.x * 0.26
    const pitch = Math.max(0.05, view.pitch + this.lean.y * 0.14)

    const stretch = box.canvasHeight / box.canvasWidth
    const scaleX = LENS * stretch
    const scaleY = LENS
    const distance = Math.max(
      ((view.width / 2) * scaleX) / (box.width / box.canvasWidth),
      ((view.height / 2) * scaleY) / (box.height / box.canvasHeight)
    ) + 1.2
    const back: Vec3 = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]
    const shake = this.jolt * Math.sin(this.swing.x * 70)
    const [cx, cy, cz] = view.centre
    const eye: Vec3 = [cx + back[0] * distance + shake, cy + back[1] * distance + shake * 0.6, cz + back[2] * distance]
    const forward = normalize([-back[0], -back[1], -back[2]])
    const right = normalize(cross(forward, [0, 1, 0]))
    const offsetX = ((box.left + box.width / 2) / box.canvasWidth) * 2 - 1
    const offsetY = 1 - ((box.top + box.height / 2) / box.canvasHeight) * 2
    this.camera = { eye, right, up: cross(right, forward), forward, scaleX, scaleY, offsetX, offsetY }
    this.stage.view = {
      left: cx + ((-1 - offsetX) / scaleX) * distance * 1.1,
      right: cx + ((1 - offsetX) / scaleX) * distance * 1.1,
      top: cy + ((1 - offsetY) / scaleY) * distance * 1.12,
    }
  }

  /** The line from the eye through the pointer. */
  private ray(): Ray | null {
    const { camera, pointer, box } = this
    if (!camera || !pointer) return null
    const x = ((pointer.x / box.canvasWidth) * 2 - 1 - camera.offsetX) / camera.scaleX
    const y = (1 - (pointer.y / box.canvasHeight) * 2 - camera.offsetY) / camera.scaleY
    const direction = camera.forward.map((value, axis) => value + camera.right[axis] * x + camera.up[axis] * y) as Vec3
    return { from: camera.eye, direction: normalize(direction) }
  }

  /** Pin the page's own text to points in the scene. */
  private place() {
    const { camera, lesson, box } = this
    if (!camera || !lesson) return
    const shown = this.phase === 'lesson' && this.phaseTime > 0.35
    const anchors = shown ? this.scenes[lesson.subject].anchors(lesson) : {}
    for (const label of this.labels) {
      const at = anchors[label.dataset.anchor ?? '']
      if (!at) {
        label.style.opacity = '0'
        continue
      }
      const from = at.map((value, axis) => value - camera.eye[axis])
      const along = (axis: Vec3) => from[0] * axis[0] + from[1] * axis[1] + from[2] * axis[2]
      const depth = along(camera.forward)
      const x = ((along(camera.right) * camera.scaleX) / depth + camera.offsetX + 1) * 0.5 * box.canvasWidth - box.left
      const y = (1 - ((along(camera.up) * camera.scaleY) / depth + camera.offsetY)) * 0.5 * box.canvasHeight - box.top
      label.style.opacity = '1'
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
    }
  }

  dispose() {
    cancelAnimationFrame(this.frameId)
    this.frameId = 0
    this.onScreen = false
    this.stop.forEach((off) => off())
    this.stop = []
    this.options.slot.style.cursor = ''
    this.renderer.dispose()
  }
}
