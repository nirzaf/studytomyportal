import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { buildQuiz, detectIntent, findPassages, followUps, indexLesson, planStudyCard, solutionSteps, starterPrompts } from '../components/Playground/Lesson/studyIntents'
import StudySpace from '../components/Playground/Lesson/StudySpace'

const COURSE = join(import.meta.dir, '../../../courses/Studytomy-Grade-8-Mathematics-Part-I/courses/course_b18ee4bf-4b72-5493-9083-8d9545bbe358/chapters')
const MATHS = 'Grade 8 Mathematics – Part I (English Medium)'

function lessons() {
  return readdirSync(COURSE).flatMap(chapter => readdirSync(join(COURSE, chapter, 'activities'))
    .map(dir => JSON.parse(readFileSync(join(COURSE, chapter, 'activities', dir, 'activity.json'), 'utf8'))))
    .filter(activity => activity.activity_type === 'TYPE_DYNAMIC')
}
const lesson = prefix => lessons().find(activity => activity.name.startsWith(prefix))

test('requests are read as the kind of help they ask for', () => {
  expect(detectIntent('Quiz me on this')).toBe('quiz')
  expect(detectIntent('how do I find the opposite angle?')).toBe('steps')
  expect(detectIntent('Walk me through an example step by step')).toBe('steps')
  expect(detectIntent('give me some questions')).toBe('practice')
  expect(detectIntent('what are the key words')).toBe('words')
  expect(detectIntent('show me with a diagram')).toBe('visual')
  expect(detectIntent('summarise this lesson')).toBe('overview')
  expect(detectIntent('what is a vertically opposite angle')).toBe('explain')
})

test('answers come from the lesson and point back to their section', () => {
  const index = indexLesson(lesson('3.4').content, lesson('3.4').name, MATHS)
  const card = planStudyCard(index, 'Why are vertically opposite angles equal?')
  expect(card.kind).toBe('explain')
  expect(card.passages[0].section).toBe('Understand the concept')
  expect(card.passages.map(p => p.text).join(' ')).toMatch(/opposite angles/i)
  expect(findPassages(index, 'banana smoothie')).toEqual([])
})

test('every Grade 8 lesson can answer each starter prompt with a real card', () => {
  for (const activity of lessons()) {
    const index = indexLesson(activity.content, activity.name, MATHS)
    expect(index.passages.length, activity.name).toBeGreaterThan(0)
    for (const prompt of starterPrompts(index)) {
      const card = planStudyCard(index, prompt.query)
      expect([activity.name, prompt.label, card.kind]).not.toContainEqual('outside')
    }
    expect(index.visual, activity.name).not.toBeNull()
    expect(planStudyCard(index, starterPrompts(index)[1].query).kind, activity.name).toBe('visual')
  }
})

test('step-by-step cards reveal the lesson solution in parts and rotate examples', () => {
  expect(solutionSteps('Opposite angle = 68°; each neighbour = 180° − 68° = 112°.')).toEqual(['Opposite angle = 68°', 'each neighbour = 180° − 68° = 112°'])
  const index = indexLesson(lesson('3.4').content, lesson('3.4').name, MATHS)
  const first = planStudyCard(index, 'Walk me through an example step by step', 0)
  const second = planStudyCard(index, 'Walk me through another example step by step', 1)
  expect(first.kind).toBe('steps')
  expect(second.example).not.toEqual(first.example)
  expect(followUps(first, index).map(f => f.label)).toContain('Another example')
})

test('quizzes mix marked numeric questions with key words', () => {
  const index = indexLesson(lesson('9.1').content, lesson('9.1').name, MATHS)
  const quiz = buildQuiz(index)
  expect(quiz.length).toBeGreaterThan(1)
  expect(quiz[0].type).toBe('number')
  expect(quiz.every(q => q.type === 'word' || q.item.value)).toBe(true)
})

test('questions the lesson cannot answer are not guessed', () => {
  const index = indexLesson(lesson('3.4').content, lesson('3.4').name, MATHS)
  expect(planStudyCard(index, 'Who won the cricket world cup?').kind).toBe('outside')
  expect(planStudyCard(index, 'How do I bake a chocolate cake?').kind).toBe('outside')
  expect(planStudyCard(index, 'Show me a diagram of photosynthesis').kind).toBe('outside')
  expect(planStudyCard(index, 'Quiz me on volcanoes').kind).toBe('outside')
  expect(planStudyCard(index, 'How do I find vertically opposite angles?').kind).toBe('steps')
  expect(planStudyCard(index, 'Show me opposite angles').kind).toBe('visual')
  // In a Mathematics course a named topic opens its explorer.
  expect(planStudyCard(index, 'show me fractions')).toEqual({ kind: 'visual', playground: 'fractions', mode: 'equivalent' })
  // Outside Mathematics, maths words don't open explorers.
  const science = indexLesson({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Temperature and surface area are factors that change the rate of a reaction.' }] }] }, 'Rates of reaction', 'IGCSE Chemistry')
  expect(planStudyCard(science, 'show me factors').kind).toBe('explain')
  expect(planStudyCard(science, 'show me fractions').kind).toBe('outside')
})

test('the study space renders a first card and suggestions for any lesson', () => {
  for (const activity of [lesson('1.1'), lesson('12.3'), { activity_uuid: 'v', name: 'A video lesson', content: {} }]) {
    const html = renderToStaticMarkup(React.createElement(StudySpace, { activity, courseName: MATHS }))
    expect(html).toContain('This lesson at a glance')
    expect(html).toContain('Ask anything about this lesson')
    expect(html).not.toMatch(/NaN|>undefined|undefined</)
  }
})
