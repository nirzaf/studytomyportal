import { expect, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import english from '../locales/en.json'

test('triangle area animation downloads, renders and attaches an unpublished video draft', async () => {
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
  const { default: TriangleAreaProject } = await import('../components/Studytomy/TriangleAreaProject')
  const root = createRoot(dom.document.body.appendChild(dom.document.createElement('div')))
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })
  const fetch = spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response('project zip', { headers: { 'Content-Type': 'application/zip' } }))
    .mockResolvedValueOnce(Response.json({}, { status: 429 }))
    .mockResolvedValueOnce(new Response('rendered zip', { headers: { 'Content-Type': 'application/zip' } }))
    .mockResolvedValueOnce(Response.json({}, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ activity_uuid: 'activity_triangle_video', title: 'Area of a triangle' }, { status: 201 }))
  const download = spyOn(dom.HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  const click = (label) => [...dom.document.querySelectorAll('button')].find((item) => item.textContent === label).click()

  try {
    await act(async () => root.render(React.createElement(I18nextProvider, { i18n },
      React.createElement(TriangleAreaProject, {
        orgUuid: 'org_fixture', courseUuid: 'course_fixture', activityUuid: 'activity_fixture',
        token: 'fixture-token', version: 7, renderAvailable: true, narrationAvailable: true,
      }),
    )))
    await act(async () => click('Triangle area animation'))
    await act(async () => click('Download project'))
    const [downloadUrl, downloadInit] = fetch.mock.calls[0]
    expect(downloadUrl).toEndWith('/org_fixture/courses/course_fixture/lessons/activity_fixture/media-templates/triangle-area')
    expect(new Headers(downloadInit.headers).get('Authorization')).toBe('Bearer fixture-token')
    expect(JSON.parse(downloadInit.body)).toEqual({ base: 6, perpendicular_height: 4, expected_current_version: 7 })
    expect(download).toHaveBeenCalledTimes(1)

    await act(async () => click('Render video'))
    expect(fetch.mock.calls[1][0]).toEndWith('/media-templates/triangle-area?render=true')
    expect(dom.document.querySelector('[role=alert]').textContent).toContain('already rendering')
    await act(async () => dom.document.querySelector('input[name=narrate]').click())
    await act(async () => click('Render video'))
    expect(fetch.mock.calls[2][0]).toEndWith('/media-templates/triangle-area?render=true&narrate=true')
    expect(download).toHaveBeenCalledTimes(2)

    await act(async () => click('Add as video draft'))
    const [attachUrl, attachInit] = fetch.mock.calls[3]
    expect(attachUrl).toEndWith('/media-templates/triangle-area/attach')
    expect(JSON.parse(attachInit.body)).toEqual({
      base: 6, perpendicular_height: 4, expected_current_version: 7,
      title: 'Area of a triangle', narrate: true,
    })
    const key = new Headers(attachInit.headers).get('Idempotency-Key')
    expect(key).toBeTruthy()
    expect(dom.document.querySelector('[role=alert]')).toBeTruthy()

    await act(async () => click('Add as video draft'))
    expect(new Headers(fetch.mock.calls[4][1].headers).get('Idempotency-Key')).toBe(key)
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
