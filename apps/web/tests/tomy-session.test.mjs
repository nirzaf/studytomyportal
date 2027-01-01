import { expect, mock, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'

test('switching account or logging out aborts a lesson reading and removes its text before reuse', async () => {
  const dom = new Window({ url: 'http://localhost/course/example' })
  const pending = []
  const globals = {
    window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true,
    HTMLElement: dom.HTMLElement, Element: dom.Element, Node: dom.Node,
    ResizeObserver: dom.ResizeObserver, CustomEvent: dom.CustomEvent,
    AudioContext: class { state = 'running'; async close() {} },
    fetch: (_url, { signal }) => {
      pending.push(signal)
      return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
    },
  }
  dom.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const root = createRoot(dom.document.body.appendChild(dom.document.createElement('div')))
  let session = { status: 'authenticated', data: { user: { id: 1 } } }
  mock.module('@components/Contexts/LHSessionContext', () => ({ useLHSession: () => session }))
  try {
    const { default: Tomy } = await import('../components/Studytomy/Tomy/Tomy')
    const render = () => act(async () => root.render(React.createElement(Tomy, {
      area: 'lesson', topic: 'Lesson', clue: 'lesson', restricted: true, actions: [],
    })))
    const open = () => dom.document.querySelector('[aria-label="Ask Tomy"]')
    await render()
    for (const next of [{ status: 'authenticated', data: { user: { id: 2 } } }, { status: 'unauthenticated' }]) {
      await act(async () => open().click())
      const button = Array.from(dom.document.querySelectorAll('button')).find(b => b.textContent.includes('Read to me'))
      await act(async () => button.click())
      const signal = pending.at(-1)
      expect(signal.aborted).toBe(false)
      session = next
      await render()
      expect(signal.aborted).toBe(true)
      expect(dom.document.querySelector('[role="region"]')).toBeNull()
    }
    expect(pending).toHaveLength(2)
  } finally {
    await act(async () => root.unmount())
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
    mock.restore()
  }
})
