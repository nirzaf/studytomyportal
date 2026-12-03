import { expect, test } from 'bun:test'
import { printableExamCopy } from '../services/studytomy/printExamPaper'

test('printable exam copies preserve order and put accepted answers only in the marking scheme', () => {
  const paper = {
    title: 'Fraction skills <review>',
    curriculum_uuid: 'curriculum_fixture',
    due_at: '2026-12-04T09:30:00+05:30',
    duration_minutes: 40,
    total_marks: 8,
    digest: 'a'.repeat(64),
    sections: [{
      title: 'Section A',
      questions: [{
        title: 'Equivalent fractions',
        prompt: 'Which fractions are equal?',
        concept: 'Fractions',
        kind: 'QUIZ',
        marks: 3,
        response_type: 'multiple',
        choices: ['1/2', '2/4', '2/3'],
        key: ['1/2', '2/4'],
      }, {
        title: 'Measurement',
        prompt: 'Give the height in cm. <script>fail()</script>',
        concept: 'Measurement',
        kind: 'NUMBER_ANSWER',
        marks: 5,
        unit: 'cm',
        tolerance: 0.2,
        choices: [],
        key: ['7.5 cm'],
      }],
    }],
  }
  const questions = printableExamCopy(paper, 'questions')
  expect(questions).toContain('Fraction skills &lt;review&gt;')
  expect(questions).toContain('Select all answers that apply.')
  expect(questions).toContain('<li>2/3</li>')
  expect(questions).toContain('Answer (cm)')
  expect(questions).toContain('Course review copy · Question paper')
  expect(questions).toContain('40 minutes')
  expect(questions).toContain(paper.digest)
  expect(questions).not.toContain('7.5 cm')
  expect(questions).not.toContain('Accepted tolerance')
  expect(questions).not.toContain('<script>')
  expect(questions.indexOf('Which fractions are equal?')).toBeLessThan(questions.indexOf('Give the height in cm.'))

  const marking = printableExamCopy(paper, 'marking')
  expect(marking).toContain('All required selections')
  expect(marking).toContain('7.5 cm')
  expect(marking).toContain('Accepted tolerance ±0.2 cm')
  expect(marking).toContain('Course review copy · Marking scheme')
  expect(marking).not.toContain('<li>2/3</li>')
  expect(marking).not.toContain('<script>')
})
