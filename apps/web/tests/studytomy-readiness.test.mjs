import { expect, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import { act, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReadinessPanel from '../components/Studytomy/ReadinessPanel'

test('readiness workspace exposes real governance and private-draft workflows without implying approval', () => {
  const markup = renderToStaticMarkup(createElement(ReadinessPanel, {
    orgUuid: 'synthetic-org',
    courseUuid: 'synthetic-course',
    accessToken: 'synthetic-token',
    adminMode: true,
  }))

  expect(markup).toContain('Course offer readiness')
  expect(markup).toContain('Governance and private offer drafts')
  expect(markup).toContain('Open policy decisions')
  expect(markup).toContain('/studytomy/policy-decisions')
  expect(markup).toContain('Assign service owner')
  expect(markup).toContain('Staff scopes and financial delegation')
  expect(markup).toContain('Staff scopes and financial delegation')
  expect(markup).toContain('Save private offer draft')
  expect(markup).toContain('No policy review date is stored by the current policy contract.')
  expect(markup).toContain('private and non-purchasable')
  expect(markup).not.toContain('Approve and activate')
  expect(markup).not.toContain('synthetic-token')
})

test('policy reviewer sees managed path order and server approval errors', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  const globals = { window: dom, document: dom.document, FormData: dom.FormData, IS_REACT_ACT_ENVIRONMENT: true }
  const previous = Object.fromEntries(Object.keys(globals).map(key => [key, globalThis[key]]))
  Object.assign(globalThis, globals)
  const { SessionContext } = await import('../components/Contexts/LHSessionContext')
  const { default: PolicyDecisionWorkspace } = await import('../components/Studytomy/PolicyDecisionWorkspace')
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.body.appendChild(dom.document.createElement('div'))
  const root = createRoot(container)
  const fetch = spyOn(globalThis, 'fetch').mockImplementation(async url => {
    if (url.endsWith('/approvals')) return Response.json({
      detail: { code: 'MANAGED_PATH_DRAFT_MISMATCH', message: 'Review the saved private path draft.' },
    }, { status: 422 })
    return Response.json({
      can_propose: false, responsibilities: ['education'],
      policies: [{
        policy_key: 'D-09', policy_uuid: 'policy_fixture', version: 1, status: 'draft',
        created_by_user_uuid: 'user_author', evidence_reference: 'Synthetic review',
        required_responsibilities: ['education'], approvals: [],
        effective_from: '2026-12-04T00:00:00Z',
        body: { decision_items: { release_schedule: { state: 'specified', value: {
          managed_learning_paths: [{
            title: 'Synthetic fractions', path_uuid: 'path_fixture',
            sequential: true, electives_required: 1,
            courses: [
              { course_uuid: 'course_foundation', required: true },
              { course_uuid: 'course_extension', required: false },
            ],
          }],
        } } } },
      }],
    })
  })
  try {
    await act(async () => root.render(createElement(SessionContext.Provider, {
      value: { status: 'authenticated', data: {
        user: { user_uuid: 'user_educator' }, tokens: { access_token: 'synthetic' },
      } },
    }, createElement(PolicyDecisionWorkspace, { orgUuid: 'org_fixture' }))))
    const preview = container.querySelector('[aria-label="Managed learning path review"]')
    expect(preview.textContent).toContain('Required elective completions: 1.')
    expect([...preview.querySelectorAll('li')].map(row => row.textContent.trim())).toEqual([
      'Required · course_foundation', 'Elective · course_extension',
    ])
    const form = container.querySelector('form')
    form.elements.namedItem('approval_evidence').value = 'Synthetic review'
    form.elements.namedItem('approval_rationale').value = 'Check saved draft'
    await act(async () => form.dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true })))
    expect(container.querySelector('[role="alert"]').textContent).toBe('Review the saved private path draft.')
    expect(container.textContent).toContain('D-09 · version 1 · draft')
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})
