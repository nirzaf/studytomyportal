import { expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { QUESTIONS } from '../components/Playground/visual-practice/questions'
import VisualPractice from '../components/Playground/VisualPractice'

async function withPractice(run, questions = QUESTIONS) {
  const dom = new Window({ url: 'http://localhost/' })
  const globals = { window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const root = createRoot(document.body)
  try {
    await act(async () => root.render(React.createElement(VisualPractice, { questions })))
    const find = selector => document.querySelector(selector)
    const answers = () => [...document.querySelectorAll('[aria-label="Answers"] button')]
    const click = async target => {
      const button = typeof target === 'string'
        ? [...document.querySelectorAll('button')].find(el => el.textContent.trim() === target)
        : target
      expect(button).toBeDefined()
      await act(async () => button.click())
    }
    await run({ find, answers, click })
  } finally {
    await act(async () => root.unmount())
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
}

test('all 18 choices draw the selected answer, support retries and count each question once', () =>
  withPractice(async ({ find, answers, click }) => {
    let tried = 0
    for (const [subject, bank] of Object.entries(QUESTIONS)) {
      await click(subject)
      for (const question of bank) {
        expect(find('[role="status"]').textContent).toContain('Pick an answer')
        expect(answers()).toHaveLength(question.options.length)
        const pictures = new Set()
        tried++
        for (const [index, option] of question.options.entries()) {
          await click(answers()[index])
          const correct = index === question.right
          expect(find('[role="status"]').textContent).toBe((correct ? 'Correct. ' : 'Incorrect. ') + option.says)
          expect(answers().map(el => el.getAttribute('aria-pressed'))).toEqual(
            question.options.map((_, i) => String(i === index)))
          const picture = find('svg[role="img"]')
          expect(picture.getAttribute('aria-label')).toContain(option.text)
          expect(picture.outerHTML).not.toMatch(/NaN|Infinity|undefined/)
          pictures.add(picture.innerHTML)
          expect(document.body.textContent).toContain(`${tried} of 6 tried`)
        }
        expect(pictures.size).toBe(question.options.length)
        await click('Next question')
        expect(document.activeElement.tagName).toBe('H4')
      }
    }
    await click(answers()[0])
    expect(document.body.textContent).toContain('6 of 6 tried')
    await click('Start over')
    expect(document.body.textContent).toContain('0 of 6 tried')
    expect(find('[aria-pressed="true"]').textContent).toBe('Maths')
    expect(find('[role="status"]').textContent).toContain('Pick an answer')
  }))

test('independent rounds survive subject changes and cycle through banks of different lengths', () => {
  const extra = { ...QUESTIONS.Maths[0], ask: 'Another sum' }
  return withPractice(async ({ find, answers, click }) => {
    await click(answers()[1])
    await click('English')
    await click(answers()[2])
    await click('Maths')
    expect(find('[role="status"]').textContent).toContain('Correct.')
    await click('Next question')
    await click(answers()[0])
    await click('Next question')
    expect(find('h4').textContent).toBe('Another sum')
    await click(answers()[1])
    await click('Next question')
    expect(find('[role="status"]').textContent).toContain('Pick an answer')
    expect(document.body.textContent).toContain('4 of 7 tried')
    await click('English')
    expect(find('[role="status"]').textContent).toContain(QUESTIONS.English[0].options[2].says)
  }, { ...QUESTIONS, Maths: [...QUESTIONS.Maths, extra] })
})
