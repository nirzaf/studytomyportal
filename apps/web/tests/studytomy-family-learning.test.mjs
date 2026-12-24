import { expect, spyOn, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { SessionContext } from '../components/Contexts/LHSessionContext'
import english from '../locales/en.json'
import arabic from '../locales/ar.json'
import { guardianRequestClient } from '../services/studytomy/family'

const route = readFileSync(
  new URL('../app/orgs/[orgslug]/(withmenu)/account/[subpage]/page.tsx', import.meta.url),
  'utf8'
)
const familyPage = readFileSync(
  new URL('../components/Objects/Account/subpages/AccountFamilyLearning.tsx', import.meta.url),
  'utf8'
)

test('family study steps are reachable through the authenticated account route', () => {
  expect(route).toContain("'family'")
  expect(familyPage).toContain('useLHSession')
  expect(familyPage).toContain('client.studyPaths(')
  expect(familyPage).toContain('visibilitychange')
  expect(familyPage).toContain('pagehide')
  expect(familyPage).not.toContain('next_step_lessons')
  expect(familyPage).not.toContain('summary.concepts')
})

test('family study steps have matching English and Arabic recovery copy', () => {
  const keys = [
    'family', 'family_scope_label', 'family_description', 'family_privacy_note',
    'family_sign_in', 'family_loading', 'family_load_error', 'family_empty',
    'family_email_button', 'family_email_error', 'family_load_more_error',
  ]
  for (const key of keys) {
    expect(typeof english.account[key]).toBe('string')
    expect(typeof arabic.account[key]).toBe('string')
    expect(english.account[key].length).toBeGreaterThan(0)
    expect(arabic.account[key].length).toBeGreaterThan(0)
  }
  expect(english.account.family_email_status).toHaveProperty('provider_accepted')
  expect(arabic.account.family_email_status).toHaveProperty('provider_accepted')
})

test('guardian study-path requests always bypass fetch caching and honor cancellation', async () => {
  const controller = new AbortController()
  const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(async () =>
    Response.json({ items: [], next_offset: null })
  )
  try {
    await guardianRequestClient('org_lk', 'synthetic-token')(
      '/my-guardian-study-paths?offset=0&limit=10',
      controller.signal
    )
    const [url, options] = fetchSpy.mock.calls[0]
    expect(String(url)).toContain('/orgs/org_lk/my-guardian-study-paths?')
    expect(options.cache).toBe('no-store')
    expect(options.signal).toBe(controller.signal)
    expect(options.headers.get('Authorization')).toBe('Bearer synthetic-token')
    expect(fetchSpy.mock.calls).toHaveLength(1)
  } finally {
    fetchSpy.mockRestore()
  }
})

test('family page shows only shared actions, queues a generic email, and clears on pagehide', async () => {
  const { default: AccountFamilyLearning } = await import('../components/Objects/Account/subpages/AccountFamilyLearning.tsx')
  const dom = new Window({ url: 'http://localhost/' })
  const globals = {
    window: dom,
    document: dom.document,
    navigator: dom.navigator,
    HTMLElement: dom.HTMLElement,
    Node: dom.Node,
    Event: dom.Event,
    IS_REACT_ACT_ENVIRONMENT: true,
  }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.body.appendChild(dom.document.createElement('div'))
  const root = createRoot(container)
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })
  const item = {
    report_uuid: 'report_12345678-1234-4234-8234-123456789abc',
    report_version: 3,
    learner_first_name: 'Rani',
    course_title: 'Maths: Fractions',
    period_from: '2026-12-01T00:00:00Z',
    period_to: '2026-12-03T00:00:00Z',
    steps: [{ concept_title: 'Equivalent fractions', action: 'Compare two equivalent fractions.' }],
    email_status: 'not_requested',
    can_request_email: true,
  }
  let emailQueued = false
  const calls = []
  const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    const method = options.method || 'GET'
    calls.push({ url: String(url), method, body: options.body, cache: options.cache })
    if (method === 'POST') {
      emailQueued = true
      return Response.json({ report_uuid: item.report_uuid, report_version: 3, status: 'queued' })
    }
    return Response.json({
      items: [emailQueued ? { ...item, email_status: 'queued', can_request_email: false } : item],
      next_offset: null,
    })
  })

  try {
    await act(async () => root.render(
      React.createElement(I18nextProvider, { i18n },
        React.createElement(SessionContext.Provider, {
          value: { status: 'authenticated', data: {
            user: { id: 'guardian-account' }, tokens: { access_token: 'synthetic-token' },
          } },
        }, React.createElement(AccountFamilyLearning, { orgUuid: 'org_fixture' })),
      ),
    ))
    expect(container.textContent).toContain('Compare two equivalent fractions.')
    expect(container.textContent).not.toContain('Last name')
    expect(calls).toHaveLength(1)
    expect(calls[0].method).toBe('GET')
    expect(calls[0].url).toEndWith('/orgs/org_fixture/my-guardian-study-paths?offset=0&limit=10')
    const requestButton = [...container.querySelectorAll('button')]
      .find(button => button.textContent === 'Email me a sign-in link')
    expect(requestButton).toBeTruthy()

    await act(async () => requestButton.click())
    expect(container.textContent).toContain('A sign-in link email was queued.')
    const post = calls.find(call => call.method === 'POST')
    expect(JSON.parse(post.body)).toEqual({ expected_version: 3 })
    expect(post.url).toEndWith(`/orgs/org_fixture/my-guardian-study-paths/${item.report_uuid}/welcome-email`)
    expect(post.cache).toBe('no-store')
    expect(container.textContent).not.toContain('Score')

    await act(async () => window.dispatchEvent(new dom.Event('pagehide')))
    expect(container.textContent).not.toContain('Rani')
    expect(container.textContent).toContain('Loading family study steps…')
  } finally {
    await act(async () => root.unmount())
    fetchSpy.mockRestore()
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})

test('family page rejects a delayed response from the previous signed-in account', async () => {
  const { default: AccountFamilyLearning } = await import('../components/Objects/Account/subpages/AccountFamilyLearning.tsx')
  const dom = new Window({ url: 'http://localhost/' })
  const globals = {
    window: dom,
    document: dom.document,
    navigator: dom.navigator,
    HTMLElement: dom.HTMLElement,
    Node: dom.Node,
    Event: dom.Event,
    IS_REACT_ACT_ENVIRONMENT: true,
  }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.body.appendChild(dom.document.createElement('div'))
  const root = createRoot(container)
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })

  let finishFirstAccountRequest
  let firstAccountSignal
  const firstItem = {
    report_uuid: 'report_old_1234', report_version: 1,
    learner_first_name: 'Rani', course_title: 'Private Maths course',
    period_from: '2026-12-01T00:00:00Z', period_to: '2026-12-03T00:00:00Z',
    steps: [{ concept_title: 'Private concept', action: 'Private study action.' }],
    email_status: 'not_available', can_request_email: false,
  }
  const secondItem = {
    ...firstItem,
    report_uuid: 'report_current_5678',
    learner_first_name: 'Kavi',
    course_title: 'Current Maths course',
    steps: [{ concept_title: 'Current concept', action: 'Current study action.' }],
  }
  const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation((_url, options) => {
    const authorization = options.headers.get('Authorization')
    if (authorization === 'Bearer first-account-token') {
      firstAccountSignal = options.signal
      return new Promise(resolve => { finishFirstAccountRequest = resolve })
    }
    expect(authorization).toBe('Bearer second-account-token')
    return Promise.resolve(Response.json({ items: [secondItem], next_offset: null }))
  })

  let sessionValue = {
    status: 'authenticated',
    data: { user: { id: 'first-guardian' }, tokens: { access_token: 'first-account-token' } },
  }
  const render = () => root.render(
    React.createElement(I18nextProvider, { i18n },
      React.createElement(SessionContext.Provider, { value: sessionValue },
        React.createElement(AccountFamilyLearning, { orgUuid: 'org_fixture' }),
      ),
    ),
  )

  try {
    await act(async () => render())
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(container.textContent).not.toContain('Rani')

    sessionValue = {
      status: 'authenticated',
      data: { user: { id: 'second-guardian' }, tokens: { access_token: 'second-account-token' } },
    }
    await act(async () => {
      render()
      await new Promise(resolve => setTimeout(resolve, 0))
    })
    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(firstAccountSignal.aborted).toBe(true)
    expect(container.textContent).toContain('Kavi')
    expect(container.textContent).not.toContain('Rani')

    await act(async () => {
      finishFirstAccountRequest(Response.json({ items: [firstItem], next_offset: null }))
      await new Promise(resolve => setTimeout(resolve, 0))
    })
    expect(container.textContent).toContain('Kavi')
    expect(container.textContent).not.toContain('Rani')
    expect(container.textContent).not.toContain('Private study action.')
  } finally {
    await act(async () => root.unmount())
    fetchSpy.mockRestore()
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})
