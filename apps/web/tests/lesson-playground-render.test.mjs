import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import LessonPlayground from '../components/Playground/Lesson/LessonPlayground'
import { PLAYGROUND_MODES } from '../components/Playground/Lesson/lessonPlaygrounds'
import * as Shapes from '../components/Playground/Lesson/ShapeExplorers'
import * as Numbers from '../components/Playground/Lesson/NumberExplorers'

const COURSE = join(import.meta.dir, '../../../courses/Studytomy-Grade-8-Mathematics-Part-I/courses/course_b18ee4bf-4b72-5493-9083-8d9545bbe358/chapters')
const COURSE_NAME = 'Grade 8 Mathematics – Part I (English Medium)'

const EXPLORERS = {
  fractions: Numbers.FractionsExplorer, 'square-roots': Numbers.SquareRootsExplorer, factors: Numbers.FactorsExplorer,
  indices: Numbers.IndicesExplorer, mass: Numbers.MassExplorer, algebra: Numbers.AlgebraExplorer,
  'directed-numbers': Numbers.DirectedNumbersExplorer, 'number-patterns': Numbers.NumberPatternsExplorer,
  perimeter: Shapes.PerimeterExplorer, symmetry: Shapes.SymmetryExplorer, 'polygon-angles': Shapes.PolygonAnglesExplorer,
  solids: Shapes.SolidsExplorer, angles: Shapes.AnglesExplorer,
}

test('every explorer renders in every mode without NaN or empty output', () => {
  for (const [kind, modes] of Object.entries(PLAYGROUND_MODES)) {
    for (const mode of modes) {
      const html = renderToStaticMarkup(React.createElement(EXPLORERS[kind], { mode }))
      // The solid viewer asks learners to count before it shows the totals.
      expect(html, `${kind}/${mode}`).toMatch(kind === 'solids' && mode === 'count' ? /Count, then check/ : /<output/)
      expect(html, `${kind}/${mode}`).not.toMatch(/NaN|undefined|Infinity/)
    }
  }
})

test('every Grade 8 Mathematics lesson renders its playground', () => {
  let count = 0
  for (const chapter of readdirSync(COURSE)) {
    for (const dir of readdirSync(join(COURSE, chapter, 'activities'))) {
      const activity = JSON.parse(readFileSync(join(COURSE, chapter, 'activities', dir, 'activity.json'), 'utf8'))
      if (activity.activity_type !== 'TYPE_DYNAMIC') continue
      const html = renderToStaticMarkup(React.createElement(LessonPlayground, { activity, courseName: COURSE_NAME }))
      expect(html, activity.name).toContain('role="tablist"')
      expect(html, activity.name).not.toMatch(/NaN|undefined/)
      count++
    }
  }
  expect(count).toBe(46)
})

test('a lesson outside Mathematics, or one with no text, still gets practice', () => {
  const video = renderToStaticMarkup(React.createElement(LessonPlayground, { activity: { activity_uuid: 'activity_x', name: 'Forces and motion', content: {} }, courseName: 'Science' }))
  expect(video).toContain('Explain it back')
  expect(video).not.toContain('role="tablist"')
  const page = renderToStaticMarkup(React.createElement(LessonPlayground, {
    activity: {
      activity_uuid: 'activity_y', name: 'Joining words',
      content: { type: 'doc', content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'The word because joins a result to the reason that explains it.' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Example 1: Join the sentences with because.' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Solution: I stayed in because it rained.' }] },
      ] },
    },
    courseName: 'Grade 7 English',
  }))
  expect(page).toContain('Worked examples')
  expect(page).toContain('Key words')
})

test('triangle drawings stay inside the picture for every allowed pair of angles', async () => {
  const { trianglePoints } = await import('../components/Playground/Lesson/ShapeExplorers')
  for (const exterior of [false, true]) {
    for (let a = 10; a <= 150; a += 5) {
      for (let b = 10; b <= 170 - a; b += 5) {
        const { A, B, C, extend } = trianglePoints(a, b, exterior)
        for (const p of [A, B, C]) {
          expect(p.x >= 0 && p.x <= 320 && p.y >= 0 && p.y <= 200, `A=${a} B=${b}`).toBe(true)
        }
        expect(extend <= 320).toBe(true)
      }
    }
  }
})
