import { expect, test } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseStudyCard } from '../components/Playground/Lesson/aiStudyCards'
import { AiCard } from '../components/Playground/Lesson/StudySpace'
import { followUps, indexLesson } from '../components/Playground/Lesson/studyIntents'

const base = { version: 1, title: 'Opposite angles', explanation: 'They are equal.', steps: [], quiz: [], explorer: null, explorer_mode: null, quotes: [], grounded: false, suggestions: [] }
const lessonContent = { type: 'doc', content: [
  { type: 'heading', content: [{ type: 'text', text: 'Understand the concept' }] },
  { type: 'paragraph', content: [{ type: 'text', text: 'The opposite angles in each pair are equal. Adjacent angles on a straight line add to 180°.' }] },
] }

test('AI cards are checked against the card catalogue before they are drawn', () => {
  expect(parseStudyCard(null)).toBeNull()
  expect(parseStudyCard({ ...base, version: 2, kind: 'explain' })).toBeNull()
  expect(parseStudyCard({ ...base, kind: 'script' })).toBeNull()
  // An explorer the playground doesn't have becomes an explanation.
  expect(parseStudyCard({ ...base, kind: 'visual', explorer: 'rocket-lab' }).kind).toBe('explain')
  // A known explorer with an unknown mode opens on its first mode.
  expect(parseStudyCard({ ...base, kind: 'visual', explorer: 'angles', explorer_mode: 'spin' }).explorer).toEqual({ playground: 'angles', mode: 'types' })
  const quiz = parseStudyCard({ ...base, kind: 'quiz', quiz: [
    { question: 'Opposite angle to 68°?', choices: ['68°', '112°'], correct_choice: 0, explanation: 'Equal.' },
    { question: 'Bad', choices: ['A', 'B'], correct_choice: 5, explanation: '' },
    { question: 'Blank first', choices: [' ', '68°', '112°'], correct_choice: 1, explanation: '' },
    { question: 'Repeated', choices: ['A', 'A'], correct_choice: 0, explanation: '' },
  ] })
  expect(quiz.quiz).toHaveLength(1)
  expect(parseStudyCard({ ...base, kind: 'quiz', quiz: [] }).kind).toBe('explain')
  expect(parseStudyCard({ ...base, kind: 'steps', steps: [] }).kind).toBe('explain')
  expect(parseStudyCard({ ...base, kind: 'explain', explanation: '' })).toBeNull()
})

test('grounded AI cards show their lesson quotes with a link to the section', () => {
  const lesson = indexLesson(lessonContent, '3.4 Vertically opposite angles', 'Grade 8 Mathematics')
  const card = parseStudyCard({ ...base, kind: 'steps', steps: ['Find the given angle.', 'Copy it to the opposite side.'], quotes: ['The opposite angles in each pair are equal.'], grounded: true, suggestions: ['Quiz me on opposite angles'] })
  const html = renderToStaticMarkup(React.createElement(AiCard, { query: 'How?', card, lesson, onAsk: () => {} }))
  expect(html).toContain('From the lesson')
  expect(html).toContain('Understand the concept')
  expect(html).toContain('Show the first step')
  expect(html).not.toContain('could not be matched')
  expect(followUps({ kind: 'ai', query: 'How?', card }, lesson)[0]).toEqual({ label: 'Quiz me on opposite angles', query: 'Quiz me on opposite angles' })
})

test('ungrounded AI cards say so, and quizzes and explorers render natively', () => {
  const lesson = indexLesson(lessonContent, '3.4 Vertically opposite angles', 'Grade 8 Mathematics')
  const loose = renderToStaticMarkup(React.createElement(AiCard, { query: 'Why?', card: parseStudyCard({ ...base, kind: 'explain' }), lesson, onAsk: () => {} }))
  expect(loose).toContain('could not be matched to sentences in the lesson')
  const quiz = renderToStaticMarkup(React.createElement(AiCard, { query: 'Quiz', card: parseStudyCard({ ...base, kind: 'quiz', grounded: true, quiz: [{ question: 'Opposite angle to 68°?', choices: ['68°', '112°'], correct_choice: 0, explanation: 'Equal.' }] }), lesson, onAsk: () => {} }))
  expect(quiz).toContain('Question 1 of 1')
  expect(quiz).toContain('112°')
  const visual = renderToStaticMarkup(React.createElement(AiCard, { query: 'Show', card: parseStudyCard({ ...base, kind: 'visual', grounded: true, explorer: 'angles', explorer_mode: 'opposite' }), lesson, onAsk: () => {} }))
  expect(visual).toContain('Angle maker')
  expect(visual).toContain('<output')
})
