import { expect, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import GroundedLessonDraftForm from '../components/Studytomy/GroundedLessonDraftForm'

test('a grounded lesson preview cannot replace a newer lesson version', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  const previous = { window: globalThis.window, document: globalThis.document,
    IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT }
  Object.assign(globalThis, { window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true })
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.createElement('div')
  dom.document.body.appendChild(container)
  const root = createRoot(container)
  const fetch = spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
    url.endsWith('-preview') ? Response.json({
      title: 'Fractions',
      blocks: [{ text: 'A half is one of two equal parts.', citation: {
        source_uuid: 'source-fixture', sha256: 'a'.repeat(64), label: 'Fractions.pdf',
        page: 3, quote: 'Two equal parts.',
      } }],
    }) : Response.json({ detail: 'Temporarily unavailable.' }, { status: 503 }))
  const render = (version) => root.render(React.createElement(GroundedLessonDraftForm, {
    route: 'synthetic-draft', token: 'synthetic-token', selected: ['source-fixture'], version,
  }))
  const button = (label) => [...container.querySelectorAll('button')].find((item) => item.textContent === label)
  const change = (element, value) => {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set
    setter.call(element, value)
    element.dispatchEvent(new dom.Event('input', { bubbles: true }))
  }
  try {
    await act(async () => render(4))
    await act(async () => change(container.querySelector('input'), 'Fractions'))
    await act(async () => button('Generate lesson draft').click())
    await act(async () => change(container.querySelector('textarea'), 'An educator’s edit.'))
    expect(button('Save unpublished lesson').disabled).toBe(false)
    await act(async () => render(5))
    expect(container.querySelector('textarea').value).toBe('An educator’s edit.')
    expect(button('Save unpublished lesson').disabled).toBe(true)
    await act(async () => container.querySelectorAll('form')[1].dispatchEvent(
      new dom.Event('submit', { bubbles: true, cancelable: true }),
    ))
    expect(fetch).toHaveBeenCalledTimes(1)
    await act(async () => button('Generate lesson draft').click())
    expect(button('Save unpublished lesson').disabled).toBe(false)
    await act(async () => button('Save unpublished lesson').click())
    expect(JSON.parse(fetch.mock.calls[2][1].body).expected_current_version).toBe(5)
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})
