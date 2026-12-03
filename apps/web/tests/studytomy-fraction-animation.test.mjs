import { expect, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import english from '../locales/en.json'

test('an animation download uses the draft revision and never downloads a conflict response', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  const globals = {
    window: dom, document: dom.document, FormData: dom.FormData, IS_REACT_ACT_ENVIRONMENT: true,
    HTMLElement: dom.HTMLElement, Element: dom.Element, Node: dom.Node, NodeFilter: dom.NodeFilter,
    MutationObserver: dom.MutationObserver, CustomEvent: dom.CustomEvent,
    getComputedStyle: dom.getComputedStyle.bind(dom),
    requestAnimationFrame: dom.requestAnimationFrame.bind(dom),
    cancelAnimationFrame: dom.cancelAnimationFrame.bind(dom),
  }
  const previous = Object.fromEntries(Object.keys(globals).map((key) => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const { default: EquivalentFractionsProject } = await import('../components/Studytomy/EquivalentFractionsProject')
  const root = createRoot(dom.document.body.appendChild(dom.document.createElement('div')))
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })
  const fetch = spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({}, { status: 409 }))
    .mockResolvedValueOnce(new Response('fixture zip', { headers: { 'Content-Type': 'application/zip' } }))
    .mockResolvedValueOnce(Response.json({}, { status: 429 }))
    .mockResolvedValueOnce(new Response('rendered zip', { headers: { 'Content-Type': 'application/zip' } }))
    .mockResolvedValueOnce(Response.json({}, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ activity_uuid: 'activity_hosted', title: 'Equivalent fractions' }, { status: 201 }))
  const download = spyOn(dom.HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  const click = (label) => [...dom.document.querySelectorAll('button')].find(item => item.textContent === label).click()
  try {
    await act(async () => root.render(React.createElement(I18nextProvider, { i18n },
      React.createElement(EquivalentFractionsProject, {
        orgUuid: 'org_fixture', courseUuid: 'course_fixture', activityUuid: 'activity_fixture',
        token: 'fixture-token', version: 5, renderAvailable: true, narrationAvailable: true,
      }),
    )))
    await act(async () => click('Fraction animation'))
    await act(async () => click('Download project'))
    const [url, init] = fetch.mock.calls[0]
    expect(url).toEndWith('/org_fixture/courses/course_fixture/lessons/activity_fixture/media-templates/equivalent-fractions')
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer fixture-token')
    expect(JSON.parse(init.body)).toEqual({ numerator: 1, denominator: 2, scale: 2, expected_current_version: 5 })
    expect(dom.document.querySelector('[role=alert]').textContent).toContain('Reload the editor')
    expect(download).not.toHaveBeenCalled()
    await act(async () => click('Download project'))
    expect(download).toHaveBeenCalledTimes(1)
    expect(dom.document.querySelector('[role=status]').textContent).toBe('Project download started.')
    await act(async () => click('Render video'))
    expect(fetch.mock.calls[2][0]).toEndWith('/media-templates/equivalent-fractions?render=true')
    expect(dom.document.querySelector('[role=alert]').textContent).toContain('already rendering')
    expect(download).toHaveBeenCalledTimes(1)
    await act(async () => dom.document.querySelector('input[name=narrate]').click())
    await act(async () => click('Render video'))
    expect(fetch.mock.calls[3][0]).toEndWith('/media-templates/equivalent-fractions?render=true&narrate=true')
    expect(download).toHaveBeenCalledTimes(2)
    await act(async () => click('Add as video draft'))
    const [attachUrl, attachInit] = fetch.mock.calls[4]
    expect(attachUrl).toEndWith('/media-templates/equivalent-fractions/attach')
    expect(JSON.parse(attachInit.body)).toEqual({
      numerator: 1, denominator: 2, scale: 2, expected_current_version: 5,
      title: 'Equivalent fractions', narrate: true,
    })
    const key = new Headers(attachInit.headers).get('Idempotency-Key')
    expect(key).toBeTruthy()
    expect(dom.document.querySelector('[role=alert]')).toBeTruthy()
    await act(async () => click('Add as video draft'))
    expect(new Headers(fetch.mock.calls[5][1].headers).get('Idempotency-Key')).toBe(key)
    expect(dom.document.querySelector('[role=status]').textContent).toContain('unpublished video in this chapter')
    expect(download).toHaveBeenCalledTimes(2)
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    download.mockRestore()
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})
