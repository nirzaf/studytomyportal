import { describe, expect, test } from 'bun:test'
import { trolleyFrame } from '../components/Landings/Studytomy/miniLessons'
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
    view: { left: -9, right: 9, top: 9 },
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

/** Every piece as { x, y, z, width, color }. */
function read({ pieces }) {
  return Array.from({ length: pieces.count }, (_, i) => {
    const at = i * STRIDE
    const [x, y, z, width] = pieces.data.slice(at, at + 4)
    return { x, y, z, width, color: Array.from(pieces.data.slice(at + 10, at + 13)) }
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

    test('a right answer lands on 2/3 with the shaded edges level', () => {
      for (const [shaded, parts] of [[4, 6], [6, 9], [8, 12]]) {
        const stage = makeStage(size)
        const scene = new MathsScene()
        const lesson = { subject: 'maths', shaded, parts, solved: true }
        scene.arrange(stage, lesson, null)
        stage.pieces.settle()
        run(stage, scene, lesson, 6)
        const navy = read(stage).filter((piece) => isColor(piece, palette.navy) && piece.width > 0.11)
        const edgeOf = (row) => Math.max(...row.map((piece) => piece.x + piece.width / 2))
        const lower = navy.filter((piece) => piece.y > 0.1 && piece.y < 1.25)
        const upper = navy.filter((piece) => piece.y > 1.3)
        expect(lower.length).toBeGreaterThan(100)
        // The same amount is shaded in both, however it is cut up.
        expect(upper.length).toBe(lower.length)
        expect(Math.abs(edgeOf(upper) - edgeOf(lower))).toBeLessThan(0.03)
      }
    })

    test('no momentum appears or vanishes in the crash', () => {
      for (const setup of [{ massA: 2, massB: 1, speed: 3 }, { massA: 4, massB: 4, speed: 5 }, { massA: 1, massB: 3, speed: 1 }]) {
        const stage = makeStage(size)
        const scene = new ScienceScene()
        const before = { subject: 'science', setup, seconds: 0 }
        scene.arrange(stage, before, null)
        stage.pieces.settle()
        run(stage, scene, before, 1)
        const momentum = () => read(stage).filter((piece) => isColor(piece, palette.orange) && piece.y > 0.8)
        const count = momentum().length
        expect(count).toBe(setup.massA * setup.speed * (size.fine ? 27 : 12))

        const after = { ...before, seconds: 60 }
        run(stage, scene, after, 6)
        expect(trolleyFrame(setup, 60).joined).toBe(true)
        expect(momentum()).toHaveLength(count)
        // Shared out by mass, to the nearest piece.
        const middle = (stage.pieces.groups[1].x + stage.pieces.groups[2].x) / 2
        const first = momentum().filter((piece) => piece.x < middle).length
        expect(Math.abs(first - (count * setup.massA) / (setup.massA + setup.massB))).toBeLessThanOrEqual(1)
      }
    })

    test('the match only stops for rain when the sentence says rain is the reason', () => {
      const travel = (word, seconds) => {
        const stage = makeStage(size)
        const scene = new EnglishScene()
        const lesson = { subject: 'english', word, correct: word === 'although' }
        scene.arrange(stage, lesson, null)
        run(stage, scene, lesson, seconds)
        const from = stage.pieces.groups[1].x
        run(stage, scene, lesson, 0.4)
        return { moved: Math.abs(stage.pieces.groups[1].x - from), weather: stage.pieces.weather }
      }
      // Five and a half seconds in, "because" has had its dry spell.
      expect(travel('because', 5.5)).toMatchObject({ moved: 0, weather: { raining: false } })
      const although = travel('although', 5.5)
      expect(although.moved).toBeGreaterThan(0.5)
      expect(although.weather).toMatchObject({ raining: true, source: null })
      expect(travel('so', 5.5).weather.source).not.toBeNull()
    })

    test('pieces stay finite through quick changes of mind', () => {
      const stage = makeStage(size)
      const maths = new MathsScene()
      let last = null
      for (let n = 0; n < 40; n += 1) {
        const lesson = { subject: 'maths', shaded: n % 5, parts: 2 + (n % 11), solved: n % 7 === 0 }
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
