import { expect, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'

test('a grounded lesson preview cannot replace a newer lesson version', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  const globals = {
    window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true,
    HTMLElement: dom.HTMLElement, Element: dom.Element, Node: dom.Node, NodeFilter: dom.NodeFilter,
    MutationObserver: dom.MutationObserver, CustomEvent: dom.CustomEvent,
    getComputedStyle: dom.getComputedStyle.bind(dom),
    requestAnimationFrame: dom.requestAnimationFrame.bind(dom),
    cancelAnimationFrame: dom.cancelAnimationFrame.bind(dom),
  }
  const previous = Object.fromEntries(Object.keys(globals).map((key) => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const { default: GroundedLessonSources } = await import('../components/Studytomy/GroundedLessonSources')
  const container = dom.document.createElement('div')
  dom.document.body.appendChild(container)
  const root = createRoot(container)
  const source = { source_uuid: 'source-fixture', label: 'Fractions.pdf', readable_pages: [3] }
  const fetch = spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
    url.endsWith('/draft-sources') ? Response.json({ sources: [source], next_cursor: null })
      : url.endsWith('/grounded-lesson-sources') ? Response.json({ status: 'none', current_version: 4, citations: [] })
      : url.endsWith('-preview') ? Response.json({
      title: 'Fractions',
      blocks: [{ text: 'A half is one of two equal parts.', citation: {
        source_uuid: 'source-fixture', sha256: 'a'.repeat(64), label: 'Fractions.pdf',
        page: 3, quote: 'Two equal parts.',
      } }],
    }) : Response.json({ detail: 'Temporarily unavailable.' }, { status: 503 }))
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: {} } } })
  const render = (version) => root.render(React.createElement(I18nextProvider, { i18n },
    React.createElement(GroundedLessonSources, {
      orgUuid: 'org_fixture', courseUuid: 'course_fixture', activityUuid: 'activity_fixture',
      token: 'synthetic-token', version,
    }),
  ))
  const button = (label) => [...dom.document.querySelectorAll('button')].find((item) => item.textContent === label)
  const change = (element, value) => {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set
    setter.call(element, value)
    element.dispatchEvent(new dom.Event('input', { bubbles: true }))
  }
  try {
    await act(async () => render(4))
    await act(async () => button('Lesson sources').click())
    const dialog = dom.document.querySelector('[role=dialog]')
    await act(async () => dialog.querySelector('input[type=checkbox]').click())
    await act(async () => change(dialog.querySelector('input[minlength="3"]'), 'Fractions'))
    await act(async () => button('Generate lesson draft').click())
    await act(async () => change(dialog.querySelector('textarea'), 'An educator’s edit.'))
    expect(button('Save unpublished lesson').disabled).toBe(false)
    await act(async () => render(5))
    expect(dialog.querySelector('textarea').value).toBe('An educator’s edit.')
    expect(button('Save unpublished lesson').disabled).toBe(true)
    expect(dialog.querySelector('[role=alert]').textContent).toContain('This lesson changed')
    expect(fetch.mock.calls.filter(([url]) => url.endsWith('/grounded-lesson-sources'))).toHaveLength(2)
    expect(fetch.mock.calls.filter(([url]) => url.endsWith('/draft-sources'))).toHaveLength(1)
    await act(async () => button('Save unpublished lesson').form.dispatchEvent(
      new dom.Event('submit', { bubbles: true, cancelable: true }),
    ))
    expect(fetch.mock.calls.filter(([url]) => url.endsWith('-draft'))).toHaveLength(0)
    await act(async () => button('Generate lesson draft').click())
    expect(button('Save unpublished lesson').disabled).toBe(false)
    await act(async () => button('Save unpublished lesson').click())
    expect(JSON.parse(fetch.mock.calls.find(([url]) => url.endsWith('-draft'))[1].body).expected_current_version).toBe(5)
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})
