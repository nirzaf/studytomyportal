import { describe, expect, test } from 'bun:test'
import { joinedSpeed, MAX_STEPS, MIN_STEPS, staircaseTotal, trolleyTimes } from '../components/Landings/Studytomy/miniLessons'
import { Cast, Pieces } from '../components/Landings/Studytomy/world/pieces'
import { STRIDE } from '../components/Landings/Studytomy/world/renderer'
import { EnglishScene, MathsScene, ScienceScene } from '../components/Landings/Studytomy/world/scenes'

// The 3D world has to teach the same facts as the text beside it, so these tests
// read the pieces themselves, exactly as they are handed to the graphics card.

const palette = { navy: [0, 0, 1], orange: [1, 0.5, 0], gold: [1, 0.8, 0], paper: [1, 1, 1] }
const SIZES = [
  { name: 'large screens', count: 5003, fine: true },
  { name: 'small screens', count: 2503, fine: false },
]

function makeStage({ count, fine }) {
  let state = 7
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  return {
    pieces: new Pieces(count, random),
    palette,
    fine,
    spell: (word) => ({ cells: Array.from({ length: word.length * 30 }, (_, n) => [n % 30, Math.floor(n / 30)]), size: 0.1 }),
    shake() {},
  }
}

function run(stage, scene, lesson, seconds) {
  for (let t = 0; t < seconds; t += 1 / 60) {
    scene.tick(stage, lesson, 1 / 60)
    stage.pieces.step(1 / 60, null, 0)
  }
}

/** Every piece as { x, y, z, width, depth, color }. */
function read({ pieces }) {
  return Array.from({ length: pieces.count }, (_, i) => {
    const at = i * STRIDE
    const [x, y, z, width, , depth] = pieces.data.slice(at, at + 6)
    return { x, y, z, width, depth, color: Array.from(pieces.data.slice(at + 10, at + 13)) }
  })
}
const isColor = (piece, color) => color.every((value, axis) => Math.abs(piece.color[axis] - value) < 0.02)

for (const size of SIZES) {
  describe(`lesson world on ${size.name}`, () => {
    test('every lesson uses each piece exactly once', () => {
      for (const stride of [1009, 1237, 1499, 1723]) {
        const cast = new Cast(new Pieces(size.count), stride)
        expect(new Set(Array.from({ length: size.count }, (_, n) => cast.piece(n))).size).toBe(size.count)
      }
    })

    test('the turned copy fills the space above the staircase exactly', () => {
      for (let steps = MIN_STEPS; steps <= MAX_STEPS; steps += 1) {
        const stage = makeStage(size)
        const scene = new MathsScene()
        const lesson = { subject: 'maths', steps, joined: false, solved: false }
        const unit = Math.min(0.95, 6 / (steps + 1))
        // Which blocks of the rectangle are filled, from the pieces themselves.
        const blocks = (color) => {
          const filled = new Set()
          for (const piece of read(stage)) {
            if (piece.width < 0.05 || piece.y < 0.06 || Math.abs(piece.z) > unit / 2 || !isColor(piece, color)) continue
            filled.add(`${Math.floor(piece.x / unit + steps / 2)},${Math.floor(piece.y / unit)}`)
          }
          return filled
        }
        scene.arrange(stage, lesson, null)
        stage.pieces.settle()
        run(stage, scene, lesson, 0.5)
        expect(blocks(palette.navy).size).toBe(staircaseTotal(steps))
        expect(blocks(palette.paper).size).toBe(0)

        const joined = { ...lesson, joined: true }
        scene.arrange(stage, joined, lesson)
        let lowest = Infinity
        for (let t = 0; t < 4; t += 0.05) {
          run(stage, scene, joined, 0.05)
          for (const { y, width, color } of read(stage)) if (width > 0.05 && color[2] > 0.9 && color[0] > 0.9) lowest = Math.min(lowest, y)
        }
        // It never sinks into the floor on the way round.
        expect(lowest).toBeGreaterThan(unit * 0.4)
        const [navy, paper] = [blocks(palette.navy), blocks(palette.paper)]
        expect(paper.size).toBe(navy.size)
        expect(new Set([...navy, ...paper]).size).toBe(steps * (steps + 1))
        for (const block of [...navy, ...paper]) {
          const [column, row] = block.split(',').map(Number)
          expect(column >= 0 && column < steps && row >= 0 && row <= steps).toBe(true)
        }

        // Taking it away leaves the staircase as it was.
        scene.arrange(stage, lesson, joined)
        run(stage, scene, lesson, 3)
        expect(blocks(palette.navy).size).toBe(staircaseTotal(steps))
        expect(blocks(palette.paper).size).toBe(0)
      }
    })

    test('pressing the staircase asks for the copy', () => {
      const scene = new MathsScene()
      const lesson = { subject: 'maths', steps: 6, joined: false, solved: false }
      let presses = 0
      const press = (x, y) => scene.press({ from: [x, y, 20], direction: [0, 0, -1] }, lesson, { onTurn: () => (presses += 1) })
      expect(press(2.2, 4)).toBe(true)
      expect(press(-2.2, 4)).toBe(false)
      expect(presses).toBe(1)
    })

    test('the momentum on show covers the same area before and after the crash', () => {
      for (const setup of [{ massA: 2, massB: 1, speed: 3 }, { massA: 4, massB: 1, speed: 5 }, { massA: 1, massB: 3, speed: 1 }]) {
        const stage = makeStage(size)
        const scene = new ScienceScene()
        const lesson = { subject: 'science', setup, seconds: 0 }
        scene.arrange(stage, lesson, null)
        stage.pieces.settle()
        run(stage, scene, lesson, 1)
        // Orange tiles on the floor in front of the track, left and right of its middle.
        const areas = () => {
          const mats = read(stage).filter((piece) => isColor(piece, palette.orange) && piece.z > 2.9 && piece.width > 0.01)
          const area = (tiles) => tiles.reduce((sum, { width, depth }) => sum + width * depth, 0)
          return [area(mats.filter(({ x }) => x < 0)), area(mats.filter(({ x }) => x > 0))]
        }
        const [before, nothingYet] = areas()
        expect(nothingYet).toBe(0)
        // Each kg m/s takes up the same room, whatever the masses and speeds.
        expect(before / (setup.massA * setup.speed)).toBeCloseTo(0.62 * 0.62 * 0.93 * 0.93, 2)

        run(stage, scene, { ...lesson, seconds: 60 }, 5)
        const [still, after] = areas()
        expect(still / before).toBeCloseTo(1, 2)
        expect(after / before).toBeCloseTo(1, 2)
      }
    })

    test('the trolleys that are drawn move at the speeds the lesson gives', () => {
      const setup = { massA: 2, massB: 1, speed: 3 }
      const times = trolleyTimes(setup)
      const stage = makeStage(size)
      const scene = new ScienceScene()
      const lesson = { subject: 'science', setup, seconds: 0 }
      scene.arrange(stage, lesson, null)
      stage.pieces.settle()
      const dt = 1 / 120
      const seen = []
      for (let seconds = 0; seconds < times.done + 0.5; seconds += dt) {
        scene.tick(stage, { ...lesson, seconds }, dt)
        stage.pieces.step(dt, null, 0)
        const [, a, b] = stage.pieces.groups
        seen.push({ seconds, a: a.x, b: b.x, tilt: a.angle })
      }
      // 1 m is a tenth of the 16-unit track.
      const speed = (key, from, to) => {
        const part = seen.filter((moment) => moment.seconds > from && moment.seconds < to)
        return (part.at(-1)[key] - part[0][key]) / (part.at(-1).seconds - part[0].seconds) / 1.6
      }
      expect(speed('a', times.launched + 0.05, times.contact)).toBeCloseTo(3, 2)
      expect(speed('b', 0, times.contact)).toBeCloseTo(0, 5)
      for (const key of ['a', 'b']) expect(speed(key, times.joined + 0.02, times.braking)).toBeCloseTo(joinedSpeed(setup), 2)
      // Nothing jumps: no frame moves a trolley further than its top speed allows.
      for (let n = 1; n < seen.length; n += 1) {
        expect(seen[n].a - seen[n - 1].a).toBeLessThanOrEqual(3 * 1.6 * dt + 1e-6)
        expect(seen[n].a).toBeGreaterThanOrEqual(seen[n - 1].a - 1e-6)
      }
      // The load leans back in the launch, forward in the crash, and is level at the end.
      expect(Math.max(...seen.map(({ tilt }) => tilt))).toBeGreaterThan(0.01)
      expect(Math.min(...seen.map(({ tilt }) => tilt))).toBeLessThan(-0.005)
      expect(Math.abs(seen.at(-1).tilt)).toBeLessThan(0.01)
      expect(Math.max(...seen.map(({ tilt }) => Math.abs(tilt)))).toBeLessThan(0.12)
    })

    test('the dominoes run the way the joining word points', () => {
      const play = (word) => {
        const stage = makeStage(size)
        const scene = new EnglishScene()
        const lesson = { subject: 'english', word, correct: word === 'although' }
        scene.arrange(stage, lesson, null)
        stage.pieces.settle()
        const { groups, weather } = stage.pieces
        const fallen = () => groups.slice(3, 16).map(({ angle }) => (Math.abs(angle) > 0.9 ? Math.sign(angle) : 0))
        const moment = () => {
          const from = groups[1].y
          let moved = 0
          for (let n = 0; n < 20; n += 1) {
            run(stage, scene, lesson, 1 / 60)
            moved = Math.max(moved, Math.abs(groups[1].y - from))
          }
          return { playing: moved > 0.1, raining: weather.raining, fallen: fallen() }
        }
        const early = moment()
        run(stage, scene, lesson, 4)
        return [early, moment()]
      }
      const all = (value) => Array(13).fill(value)
      // Rain is the reason, so it is there first and the match follows. They fall to the left.
      expect(play('because')).toEqual([
        { playing: false, raining: true, fallen: all(0) },
        { playing: true, raining: true, fallen: all(1) },
      ])
      // The match comes first, and the rain is its result. They fall to the right.
      expect(play('so')).toEqual([
        { playing: true, raining: false, fallen: all(0) },
        { playing: true, raining: true, fallen: all(-1) },
      ])
      // Both are there from the start, and the run never reaches the match.
      expect(play('although')).toEqual([
        { playing: true, raining: true, fallen: all(0) },
        { playing: true, raining: true, fallen: [0, 0, 0, ...Array(10).fill(1)] },
      ])
      expect(play(null)[1]).toEqual({ playing: false, raining: true, fallen: all(0) })
    })

    test('a visitor can tip the dominoes, and they stand up again', () => {
      const stage = makeStage(size)
      const scene = new EnglishScene()
      const lesson = { subject: 'english', word: null, correct: false }
      scene.arrange(stage, lesson, null)
      run(stage, scene, lesson, 1)
      // Straight at the domino furthest right.
      const ray = { from: [3.54, 0.5, 20], direction: [0, 0, -1] }
      expect(scene.press(ray, lesson, {}, stage)).toBe(true)
      run(stage, scene, lesson, 2.5)
      const angles = () => stage.pieces.groups.slice(3, 16).map(({ angle }) => angle)
      expect(angles().every((angle) => angle > 0.9)).toBe(true)
      run(stage, scene, lesson, 2)
      expect(angles().every((angle) => Math.abs(angle) < 0.01)).toBe(true)
    })

    test('pieces stay finite through quick changes of mind', () => {
      const stage = makeStage(size)
      const maths = new MathsScene()
      let last = null
      for (let n = 0; n < 40; n += 1) {
        const lesson = { subject: 'maths', steps: 3 + (n % 6), joined: n % 3 > 0, solved: n % 7 === 0 }
        maths.arrange(stage, lesson, last)
        last = lesson
        stage.pieces.burst([0, 0, 0], 13)
        stage.pieces.wave(n % 6, 0, 9)
        run(stage, maths, lesson, 0.05)
      }
      expect(stage.pieces.data.every(Number.isFinite)).toBe(true)
    })
  })
}
