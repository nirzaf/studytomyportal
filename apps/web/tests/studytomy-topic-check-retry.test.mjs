import { expect, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import ManagedPdfTopicCheck from '../components/Studytomy/ManagedPdfTopicCheck'

test('learner can retry loading a topic check without submitting an answer', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  globalThis.window = dom
  globalThis.document = dom.document
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.createElement('div')
  dom.document.body.appendChild(container)
  const root = createRoot(container)

  const methods = []
  let status = 503
  const fetch = spyOn(globalThis, 'fetch').mockImplementation(async (_url, options) => {
    methods.push(options.method)
    if (status === 409) return Response.json({ detail: { code: 'ASSESSMENT_IN_PROGRESS' } }, { status })
    if (status !== 200) return Response.json({ detail: 'Fixture request failed' }, { status })
    return Response.json({
      binding_id: 'a'.repeat(64), revision: 1, phase: 'initial', pdf_page: 1, assisted: false,
      question: { prompt: 'What fraction is selected?', visual: { parts: 4, selected: 2 } },
    })
  })

  try {
    await act(async () => root.render(React.createElement(ManagedPdfTopicCheck, {
      orgUuid: 'org_fixture', token: 'synthetic-token', courseUuid: 'course_fixture',
      releaseUuid: 'release_fixture', activityUuid: 'activity_fixture',
    })))
    expect(methods).toEqual(['GET'])
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Could not load the topic check.')
    expect(container.querySelector('input')).toBeNull()

    status = 200
    const retry = [...container.querySelectorAll('button')].find(item => item.textContent === 'Try again')
    await act(async () => retry.click())
    expect(methods).toEqual(['GET', 'GET'])
    expect(container.querySelector('[role="alert"]')).toBeNull()
    expect(container.textContent).toContain('What fraction is selected?')

    status = 409
    await act(async () => dom.document.dispatchEvent(new dom.Event('visibilitychange')))
    expect(methods).toEqual(['GET', 'GET', 'GET'])
    expect(container.textContent).toBe('')

    status = 404
    await act(async () => dom.document.dispatchEvent(new dom.Event('visibilitychange')))
    expect(methods).toEqual(['GET', 'GET', 'GET', 'GET'])
    expect(container.textContent).toBe('')
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    await dom.happyDOM.close()
  }
})
