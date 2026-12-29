import { expect, test } from 'bun:test'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { choosePlayground, isMathsCourse, playgroundChallenge, PLAYGROUND_MODES } from '../components/Playground/Lesson/lessonPlaygrounds'
import { finalAnswerValue, lessonMaterial } from '../components/Playground/Lesson/lessonContent'
import { checkNumericAnswer, equal, formatRational, parseNumericAnswer, rational } from '../components/Playground/Lesson/rational'

const COURSE_NAME = 'Grade 8 Mathematics – Part I (English Medium)'
const COURSE = join(import.meta.dir, '../../../courses/Studytomy-Grade-8-Mathematics-Part-I/courses/course_b18ee4bf-4b72-5493-9083-8d9545bbe358/chapters')

function courseLessons() {
  if (!existsSync(COURSE)) return []
  return readdirSync(COURSE).flatMap(chapter => {
    const dir = join(COURSE, chapter, 'activities')
    return readdirSync(dir).map(activity => JSON.parse(readFileSync(join(dir, activity, 'activity.json'), 'utf8')))
  }).filter(activity => activity.activity_type === 'TYPE_DYNAMIC' && activity.activity_sub_type === 'SUBTYPE_DYNAMIC_PAGE')
}

// The playground each Grade 8 Mathematics lesson opens with, by lesson number.
const EXPECTED = {
  '1.1': ['number-patterns', 'rule'], '1.2': ['number-patterns', 'general'], '1.3': ['number-patterns', 'odd-even'], '1.4': ['number-patterns', 'shapes'],
  '2.1': ['perimeter', 'basic'], '2.2': ['perimeter', 'composite'],
  '3.1': ['angles', 'types'], '3.2': ['angles', 'line'], '3.3': ['angles', 'point'], '3.4': ['angles', 'opposite'],
  '4.1': ['directed-numbers', 'add'], '4.2': ['directed-numbers', 'subtract'], '4.3': ['directed-numbers', 'multiply'],
  '5.1': ['algebra', 'expression'], '5.2': ['algebra', 'expand'], '5.3': ['algebra', 'expand'], '5.4': ['algebra', 'collect'], '5.5': ['algebra', 'substitute'],
  '6.1': ['solids', 'count'], '6.2': ['solids', 'euler'], '6.3': ['solids', 'euler'],
  '7.1': ['factors', 'hcf'], '7.2': ['factors', 'factorise'], '7.3': ['factors', 'factorise'],
  '8.1': ['square-roots', 'squares'], '8.2': ['square-roots', 'prime-factors'], '8.3': ['square-roots', 'observation'],
  '9.1': ['mass', 'convert'], '9.2': ['mass', 'add'], '9.3': ['mass', 'multiply'],
  '10.1': ['indices', 'products'], '10.2': ['indices', 'negative'],
  '11.1': ['symmetry', 'bilateral'], '11.2': ['symmetry', 'rotational'],
  '12.1': ['polygon-angles', 'triangle-interior'], '12.2': ['polygon-angles', 'quad-interior'], '12.3': ['polygon-angles', 'triangle-exterior'], '12.4': ['polygon-angles', 'quad-exterior'],
  '13.1': ['fractions', 'equivalent'], '13.2': ['fractions', 'multiply'], '13.3': ['fractions', 'multiply'], '13.4': ['fractions', 'multiply'],
  '14.1': ['fractions', 'divide'], '14.2': ['fractions', 'divide'], '14.3': ['fractions', 'divide'], '14.4': ['fractions', 'divide'],
}

test('every Grade 8 Mathematics lesson gets the playground for its topic', () => {
  const lessons = courseLessons()
  expect(lessons.length).toBe(Object.keys(EXPECTED).length)
  for (const lesson of lessons) {
    const number = lesson.name.split(' ')[0]
    expect([lesson.name, choosePlayground(lesson.name, COURSE_NAME)]).toEqual([lesson.name, { kind: EXPECTED[number][0], mode: EXPECTED[number][1] }])
  }
})

test('every lesson yields material from its own page', () => {
  for (const lesson of courseLessons()) {
    const material = lessonMaterial(lesson.content)
    expect(material.objective, lesson.name).toBeTruthy()
    expect(material.examples.length, lesson.name).toBeGreaterThan(0)
    expect(material.practice.length, lesson.name).toBeGreaterThan(0)
    for (const item of material.practice) expect(item.answer, `${lesson.name}: ${item.question}`).toBeTruthy()
  }
})

test('lessons on other subjects fall back to the lesson playground', () => {
  for (const name of ['Joining words: because, so and although', 'Photosynthesis', 'Reading for the main idea']) {
    expect(choosePlayground(name, COURSE_NAME)).toEqual({ kind: 'lesson', mode: 'lesson' })
  }
  // Maths words mean something else outside a Mathematics course.
  expect(choosePlayground('Factors affecting the rate of reaction', 'IGCSE Chemistry')).toEqual({ kind: 'lesson', mode: 'lesson' })
  expect(choosePlayground('Idiomatic expressions', 'Grade 7 English')).toEqual({ kind: 'lesson', mode: 'lesson' })
  expect(choosePlayground('Sentence patterns')).toEqual({ kind: 'lesson', mode: 'lesson' })
  expect(isMathsCourse('Grade 6 Maths')).toBe(true)
  expect(isMathsCourse('Mathematics for IGCSE')).toBe(true)
  expect(isMathsCourse('Science')).toBe(false)
})

test('self-check answers are only auto-marked when they end in one clear number', () => {
  expect(finalAnswerValue('5 × 24 = 120.')).toEqual(rational(120))
  expect(finalAnswerValue('132°.')).toEqual(rational(132))
  expect(finalAnswerValue('12.005 t.')).toEqual(rational(12005, 1000))
  expect(finalAnswerValue('3/4 × 2/3 = 1/2')).toEqual(rational(1, 2))
  expect(finalAnswerValue('No, because 50 ÷ 6 is not an integer.')).toBeUndefined()
  expect(finalAnswerValue('7 t 36 kg')).toBeUndefined()
  expect(finalAnswerValue('x = 25, y = 3 and z')).toBeUndefined()
})

test('answers compare by exact value and nudge towards simplest form', () => {
  expect(parseNumericAnswer('1 1/2')).toEqual(rational(3, 2))
  expect(parseNumericAnswer('−7')).toEqual(rational(-7))
  expect(parseNumericAnswer('0.25')).toEqual(rational(1, 4))
  expect(parseNumericAnswer('2/0')).toBeNull()
  expect(parseNumericAnswer('1e3')).toBeNull()
  expect(checkNumericAnswer('2/4', rational(1, 2), { simplest: true })).toBe('simplify')
  expect(checkNumericAnswer('1/2', rational(1, 2), { simplest: true })).toBe('correct')
  expect(checkNumericAnswer('0.5', rational(1, 2))).toBe('correct')
  expect(checkNumericAnswer('1/3', rational(1, 2))).toBe('retry')
  expect(checkNumericAnswer('half', rational(1, 2))).toBe('invalid')
  expect(formatRational(rational(7, 2), true)).toBe('3 1/2')
})

test('each playground has three levels of checked, hinted challenges in every mode', () => {
  for (const [kind, modes] of Object.entries(PLAYGROUND_MODES)) {
    for (const mode of modes) {
      const seen = new Set()
      for (let completed = 0; completed < 6; completed++) {
        const challenge = playgroundChallenge(kind, mode, completed)
        expect(challenge.level).toBe(Math.min(completed + 1, 3))
        expect(challenge.prompt.length, `${kind}/${mode}`).toBeGreaterThan(6)
        expect(challenge.hint.length, `${kind}/${mode}`).toBeGreaterThan(10)
        expect(Number.isFinite(challenge.answer.n / challenge.answer.d)).toBe(true)
        expect(challenge.prompt).not.toMatch(/undefined|NaN/)
        seen.add(challenge.prompt)
      }
      expect(seen.size, `${kind}/${mode}`).toBeGreaterThanOrEqual(4)
    }
  }
})

test('challenge answers match the lesson rules', () => {
  const answer = (kind, mode, completed) => playgroundChallenge(kind, mode, completed).answer
  expect(answer('angles', 'types', 0)).toEqual(rational(60))
  expect(answer('angles', 'opposite', 0)).toEqual(rational(68))
  expect(answer('polygon-angles', 'triangle-exterior', 0)).toEqual(rational(100))
  expect(answer('fractions', 'multiply', 1)).toEqual(rational(1, 2))
  expect(answer('fractions', 'divide', 1)).toEqual(rational(3, 2))
  expect(answer('mass', 'convert', 1)).toEqual(rational(4275))
  expect(answer('indices', 'negative', 1)).toEqual(rational(-8))
  expect(answer('directed-numbers', 'subtract', 1)).toEqual(rational(3))
  expect(answer('number-patterns', 'general', 1)).toEqual(rational(13))
  expect(answer('solids', 'euler', 2)).toEqual(rational(30))
  expect(answer('square-roots', 'squares', 0)).toEqual(rational(6))
  expect(equal(answer('factors', 'factorise', 2), rational(-3))).toBe(true)
})

test('solid wireframes have the vertices and edges the lesson table gives', async () => {
  const { SOLIDS } = await import('../components/Playground/Lesson/lessonPlaygrounds')
  const { WIREFRAMES } = await import('../components/Playground/Lesson/solidGeometry')
  for (const solid of SOLIDS) {
    const frame = WIREFRAMES[solid.id]
    expect([solid.id, frame.vertices.length]).toEqual([solid.id, solid.vertices])
    expect([solid.id, frame.edges.length]).toEqual([solid.id, solid.edges])
    expect(solid.faces + solid.vertices - solid.edges).toBe(2)
  }
})

test('the symmetry table agrees with regular polygons', async () => {
  const { SYMMETRY_SHAPES } = await import('../components/Playground/Lesson/lessonPlaygrounds')
  for (const [id, n] of [['equilateral', 3], ['square', 4], ['pentagon', 5], ['hexagon', 6], ['octagon', 8]]) {
    expect(SYMMETRY_SHAPES.find(shape => shape.id === id)).toMatchObject({ axes: n, order: n })
  }
})

test('fill-in words come from the lesson text and are checked loosely', async () => {
  const { lessonCloze, matchesWord } = await import('../components/Playground/Lesson/lessonContent')
  const content = { type: 'doc', content: [
    { type: 'heading', content: [{ type: 'text', text: 'Photosynthesis' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Plants make glucose during ' }, { type: 'text', text: 'photosynthesis', marks: [{ type: 'bold' }] }, { type: 'text', text: ' using light energy from the sun.' }] },
    { type: 'heading', content: [{ type: 'text', text: 'Source reference' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Science textbook, Educational Publications Department, printed pages 10 to 12.' }] },
  ] }
  const [item, ...rest] = lessonCloze(content, 'Photosynthesis')
  expect(rest).toEqual([])
  expect(item.answer).toBe('photosynthesis')
  expect(item.before + item.answer + item.after).toBe('Plants make glucose during photosynthesis using light energy from the sun.')
  expect(matchesWord(' Photosynthesis. ', item.answer)).toBe(true)
  expect(matchesWord('respiration', item.answer)).toBe(false)
  expect(lessonCloze(null)).toEqual([])
})

test('only lessons learners work through get a playground', async () => {
  const { hasLessonPlayground } = await import('../components/Playground/Lesson/playgroundEligibility')
  for (const type of ['TYPE_DYNAMIC', 'TYPE_VIDEO', 'TYPE_DOCUMENT']) expect(hasLessonPlayground({ activity_type: type, published: true })).toBe(true)
  for (const type of ['TYPE_ASSIGNMENT', 'TYPE_SCORM', 'TYPE_LIVE_SESSION']) expect(hasLessonPlayground({ activity_type: type, published: true })).toBe(false)
  expect(hasLessonPlayground({ activity_type: 'TYPE_DYNAMIC', published: false })).toBe(false)
  expect(hasLessonPlayground(null)).toBe(false)
})

test('square-root hints describe the final digit of the square, not the entire square', () => {
  for (const completed of [0, 1, 2, 3, 4]) {
    const { answer, hint } = playgroundChallenge('square-roots', 'observation', completed)
    const digit = answer.n % 10
    expect(hint).toContain(`must end in ${(digit * digit) % 10}.`)
  }
})
