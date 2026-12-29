import { expect, mock, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'

test('Tomy opens the lesson’s own cards without invoking the AI or losing a draft', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  const globals = {
    window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true,
    HTMLElement: dom.HTMLElement, Element: dom.Element, Node: dom.Node, ResizeObserver: dom.ResizeObserver,
    requestAnimationFrame: dom.requestAnimationFrame.bind(dom),
    cancelAnimationFrame: dom.cancelAnimationFrame.bind(dom),
  }
  dom.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const { default: Tomy } = await import('../components/Studytomy/Tomy/Tomy')
  mock.module('next/dynamic', () => ({ default: () => Tomy }))
  const { default: StudySpace } = await import('../components/Playground/Lesson/StudySpace')
  const { default: Playground } = await import('../components/Playground/Lesson/LessonPlayground')
  const { playgroundChallenge } = await import('../components/Playground/Lesson/lessonPlaygrounds')
  const root = createRoot(dom.document.body.appendChild(dom.document.createElement('div')))
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: {} } } })
  const activity = {
    activity_uuid: 'activity_sample', name: 'Joining words',
    content: { type: 'doc', content: [
      'The word because joins a result to the reason that explains it.',
      'Example 1: Join the sentences with because.',
      'Solution: I stayed in because it rained.',
    ].map(text => ({ type: 'paragraph', content: [{ type: 'text', text }] })) },
  }
  const ai = mock()
  const handoff = mock()
  const render = showTomy => act(async () => root.render(React.createElement(I18nextProvider, { i18n },
    React.createElement(StudySpace, { activity, courseName: 'English', ai, showTomy, askAssistant: handoff }))))
  const doc = dom.document
  const open = () => doc.querySelector('[aria-label="Ask Tomy"]')
  try {
    await render(false)
    expect(open()).toBeNull()
    await render(true)
    const input = doc.querySelector('input[maxlength="300"]')
    await act(async () => {
      Object.getOwnPropertyDescriptor(dom.HTMLInputElement.prototype, 'value').set.call(input, 'My draft')
      input.dispatchEvent(new dom.Event('input', { bubbles: true }))
    })
    await act(async () => open().click())
    await act(async () => Array.from(doc.querySelectorAll('aside button')).find(b => b.textContent === 'Walk me through an example').click())
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 25)) })
    expect(doc.querySelector('#study-card-1').textContent).toContain('Step by step')
    expect(input.value).toBe('My draft')
    expect(ai).not.toHaveBeenCalled()
    expect(open().getAttribute('aria-expanded')).toBe('false')

    await act(async () => open().click())
    const tool = label => act(async () => Array.from(doc.querySelectorAll('aside button')).find(b => b.textContent === label).click())
    await tool('Read the lesson with me')
    expect(doc.querySelector('aside [role=status]').textContent).toContain('because')
    await tool('Back to lesson tools')
    await tool('Simplify one idea')
    expect(handoff).toHaveBeenCalledWith('Explain the main idea in simpler words using one example from this lesson.')
    expect(input.value).toBe('My draft')
    expect(ai).not.toHaveBeenCalled()
    const {default: GuidedHelp} = await import('../components/Studytomy/Tomy/GuidedHelp')
    const guided = (key, practice) => act(async () => root.render(React.createElement(GuidedHelp, {
      key, access: {mode:'guided',reviewed:true,practice,labels:['Get a reviewed hint']}, open: handoff, reading:['Previous paragraph']
    })))
    await guided('first', false)
    await act(async () => open().click())
    await tool('Read the lesson with me')
    expect(doc.querySelector('aside').textContent).toContain('Previous paragraph')
    await guided('second', true)
    expect(open().getAttribute('aria-expanded')).toBe('false')
    await act(async () => open().click())
    expect(doc.querySelector('aside').textContent).not.toMatch(/Read the lesson|Previous paragraph|Quick challenge|Simplify one idea/)
    await tool('Open lesson guidance')
    expect(handoff).toHaveBeenCalledTimes(2)
    expect(ai).not.toHaveBeenCalled()

    // The native practice challenge supplies its own text. Tomy cannot submit it.
    await act(async () => root.render(React.createElement(I18nextProvider, { i18n },
      React.createElement(Playground, { showTomy: true, activity: { ...activity, name: 'Fractions' }, courseName: 'Maths' }))))
    const click = label => act(async () => Array.from(doc.querySelectorAll('button')).find(b => b.textContent === label).click())
    await click('Fraction workshop')
    await act(async () => open().click())
    await click('Try a challenge')
    await act(async () => open().click())
    await click('Clue · This challenge')
    expect(doc.querySelector('aside [role=status]').textContent).toBe(playgroundChallenge('fractions', 'equivalent', 0).hint)
    expect(doc.querySelector('aside').textContent).not.toContain('Read to me')
    await click('Hide clue')
    await click('Back to the question')
    expect(doc.activeElement).toBe(doc.querySelector('form input'))
    expect(doc.querySelector('form [role=status]').textContent).toBe('')
    expect(ai).not.toHaveBeenCalled()
  } finally {
    await act(async () => root.unmount())
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
    mock.restore()
  }
})
