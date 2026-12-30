import { expect, mock, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'

test('the learner guide follows the active menu and stays out of assessments and embeds', async () => {
  const dom = new Window({ url: 'http://localhost/courses' })
  const globals = {
    window: dom, document: dom.document, IS_REACT_ACT_ENVIRONMENT: true,
    HTMLElement: dom.HTMLElement, Element: dom.Element, Node: dom.Node, ResizeObserver: dom.ResizeObserver,
  }
  dom.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const root = createRoot(dom.document.body.appendChild(dom.document.createElement('div')))
  let status = 'unauthenticated'
  let userId = 1
  let multi = false
  let whiteLabel = false
  const push = mock()
  mock.module('next/navigation', () => ({
    useRouter: () => ({ push }), usePathname: () => dom.location.pathname,
  }))
  mock.module('@components/Contexts/OrgContext', () => ({ useOrg: () => ({ slug: 'school' }) }))
  mock.module('@components/Contexts/LHSessionContext', () => ({ useLHSession: () => ({ status, data: {user:{id:userId}} }) }))
  mock.module('@components/Hooks/usePlan', () => ({ usePlan: () => 'oss' }))
  mock.module('@components/Hooks/useLearnHouseBranding', () => ({ isWhiteLabelPlan: () => whiteLabel }))
  mock.module('@services/config/config', () => ({
    getUriWithOrg: (_, path) => path, isMultiOrgModeEnabled: () => multi,
  }))
  mock.module('@components/Objects/Menus/OrgMenuLinks', () => ({
    useOrgMenuItems: () => [
      { key: 'courses', label: 'Courses', href: '/courses' },
      { key: 'paths', label: 'Learning paths', href: '/paths' },
      { key: 'library', label: 'Other school', external: true, href: 'https://example.invalid/' },
      { key: 'store', label: 'Store', href: '/store' },
    ],
  }))
  try {
    const { default: PortalTomy } = await import('../components/Studytomy/Tomy/PortalTomy')
    const render = () => act(async () => root.render(React.createElement(PortalTomy, { orgslug: 'school' })))
    const guide = () => dom.document.querySelector('aside')
    await render()
    expect(guide()).toBeNull()
    status = 'authenticated'
    await render()
    await act(async () => guide().querySelector('button').click())
    expect(guide().textContent).toContain('My progress')
    expect(guide().textContent).not.toMatch(/Courses|Other school|Store|Library/)
    await act(async () => Array.from(guide().querySelectorAll('button')).find(b => b.textContent === 'Learning paths').click())
    expect(push).toHaveBeenCalledWith('/paths')
    await act(async () => guide().querySelector('button').click())
    expect(guide().textContent).toContain('My progress')
    const avatar = guide().querySelector('button')
    // The layout keeps the same learner. Moving between eligible pages
    // should close help without throwing away the avatar or its pin.
    avatar.getBoundingClientRect = () => ({ left: 14, top: 440, width: 80, height: 80 })
    await act(async () => dom.dispatchEvent(new dom.Event('resize')))
    await act(async () => avatar.dispatchEvent(new dom.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })))
    expect(guide().dataset.pinned).toBe('true')
    dom.history.replaceState(null, '', '/paths')
    await render()
    expect(guide().querySelector('button')).toBe(avatar)
    expect(guide().dataset.pinned).toBe('true')
    expect(guide().querySelector('[role="region"]')).toBeNull()
    await act(async () => avatar.click())
    expect(guide().textContent).toContain('Courses')
    expect(guide().textContent).not.toContain('Learning paths')
    userId = 2
    await render()
    expect(guide().querySelector('[role="region"]')).toBeNull()
    expect(guide().dataset.pinned).toBe('false')
    status = 'unauthenticated'
    await render()
    expect(guide()).toBeNull()
    status = 'authenticated'
    multi = true
    await render()
    expect(guide()).toBeNull()
    multi = false
    whiteLabel = true
    await render()
    expect(guide()).toBeNull()
    whiteLabel = false
    for (const path of ['/courses?chrome=none', '/course/example/activity/assignment', '/admin']) {
      dom.history.replaceState(null, '', path)
      await render()
      expect(guide()).toBeNull()
    }
  } finally {
    await act(async () => root.unmount())
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
    mock.restore()
  }
})
