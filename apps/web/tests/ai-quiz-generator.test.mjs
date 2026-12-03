import { expect, mock, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import { createInstance } from 'i18next'
import React, { act } from 'react'
import { I18nextProvider } from 'react-i18next'
import english from '../locales/en.json'

mock.module('@sentry/nextjs', () => ({
  isInitialized: () => false,
  captureException: () => undefined,
  lastEventId: () => undefined,
  showReportDialog: () => undefined,
}))

const icon = () => null
mock.module('@phosphor-icons/react', () => ({
  ArrowElbowDownLeft: icon, Check: icon, CircleNotch: icon, ClockCounterClockwise: icon,
  MagicWand: icon, Sparkle: icon, Trash: icon,
}))

const org = { id: 5 }
const session = { data: { tokens: { access_token: 'synthetic-token' } } }
mock.module('@components/Contexts/OrgContext', () => ({ useOrg: () => org }))
mock.module('@components/Contexts/LHSessionContext', () => ({ useLHSession: () => session }))

test('editor quiz keeps its preview and recovers when a refinement session is unavailable', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  const globals = {
    window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true,
    HTMLElement: dom.HTMLElement, Element: dom.Element, Node: dom.Node, NodeFilter: dom.NodeFilter,
    MutationObserver: dom.MutationObserver, CustomEvent: dom.CustomEvent,
    getComputedStyle: dom.getComputedStyle.bind(dom),
    requestAnimationFrame: dom.requestAnimationFrame.bind(dom),
    cancelAnimationFrame: dom.cancelAnimationFrame.bind(dom),
  }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const { default: AIQuizGeneratorModal } = await import('../components/Objects/AI/AIQuizGeneratorModal')
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })
  const container = dom.document.createElement('div')
  dom.document.body.appendChild(container)
  const root = createRoot(container)
  const fetch = spyOn(globalThis, 'fetch').mockImplementation(async (_url, request) => {
    expect(JSON.parse(request.body).num_questions).toBe(5)
    return Response.json({
      session_uuid: 'synthetic-session', requested_question_count: 5, generated_question_count: 1,
      quiz: { quizId: 'quiz_fixture', questions: [{
        question_id: 'question_fixture', question: 'Pick the numerator.', type: 'multiple_choice',
        answers: [{ answer_id: 'answer_fixture', answer: 'Top number', correct: true }],
      }] },
    })
  })
  const render = () => root.render(React.createElement(I18nextProvider, { i18n },
    React.createElement(AIQuizGeneratorModal, { isOpen: true, onInsert() {}, onClose() {} }),
  ))
  const setInput = (element, value) => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, value)
    element.dispatchEvent(new dom.Event('input', { bubbles: true }))
  }
  try {
    await act(async () => render())
    const dialog = dom.document.querySelector('[role=dialog]')
    await act(async () => setInput(dialog.querySelector('textarea'), 'Make a fractions quiz'))
    const buttons = [...dialog.querySelectorAll('button')].filter(button => button.textContent.trim() === 'Generate')
    await act(async () => buttons.at(-1).click())
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(dialog.querySelector('[role=status]').textContent).toContain('Generated 1 of 5 requested questions.')
    await act(async () => setInput(dialog.querySelector('input[type=number]'), '7'))
    expect(dialog.querySelector('[role=status]').textContent).toContain('Generated 1 of 5 requested questions.')

    fetch.mockImplementationOnce(async (_url, request) => {
      expect(JSON.parse(request.body).session_uuid).toBe('synthetic-session')
      return Response.json({ detail: 'Session not found' }, { status: 404 })
    })
    const regenerate = [...dialog.querySelectorAll('button')].find(button => button.textContent.trim() === 'Regenerate')
    await act(async () => regenerate.click())
    expect(dialog.querySelector('[role=alert]').textContent).toContain('This saved draft cannot be refined here.')
    expect(dialog.querySelector('[role=status]').textContent).toContain('Generated 1 of 5 requested questions.')
    expect(fetch).toHaveBeenCalledTimes(2)

    fetch.mockImplementationOnce(async (_url, request) => {
      expect(JSON.parse(request.body).session_uuid).toBeUndefined()
      return Response.json({
        session_uuid: 'new-session', requested_question_count: 7, generated_question_count: 1,
        quiz: { quizId: 'replacement', questions: [{
          question_id: 'replacement_question', question: 'Find the denominator.', type: 'multiple_choice',
          answers: [{ answer_id: 'answer_fixture', answer: 'Bottom number', correct: true }],
        }] },
      })
    })
    const restart = [...dialog.querySelectorAll('button')].find(button => button.textContent.trim() === 'Generate new draft')
    await act(async () => restart.click())
    expect(dialog.querySelector('[role=alert]')).toBeNull()
    expect(dialog.querySelector('[role=status]').textContent).toContain('Generated 1 of 7 requested questions.')
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})
