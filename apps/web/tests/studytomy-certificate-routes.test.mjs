import { expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import StaffCertificateReview from '../components/Studytomy/StaffCertificateReview'

test('certificate evidence, issuance and review keep the same encoded learner and release scope', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  const previous = {
    window: globalThis.window, document: globalThis.document, FormData: globalThis.FormData,
    IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT,
  }
  Object.assign(globalThis, { window: dom, document: dom.document, FormData: dom.FormData, IS_REACT_ACT_ENVIRONMENT: true })
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.createElement('div')
  dom.document.body.appendChild(container)
  const root = createRoot(container)
  const calls = []
  let enabled = false
  const client = async (path, method, body, key, signal) => {
    calls.push({ path, method, body, signal })
    if (method === 'GET') return {
      issuance_enabled: enabled, eligible: true, evidence_sha256: 'fixture-digest',
      assessment_result_uuids: {}, missing_assessment_uuids: [],
    }
    return path.endsWith('/review') ? { status: 'corrected', version: 2 } : { award_uuid: 'award/1' }
  }
  const base = 'courses/course%2F1/releases/release%231/learners/learner%3F1'
  try {
    await act(async () => root.render(React.createElement(StaffCertificateReview, { client, courseUuid: 'course/1' })))
    const [scope, review] = container.querySelectorAll('form')
    scope.querySelector('[name=release]').value = ' release#1 '
    scope.querySelector('[name=learner]').value = 'learner?1'
    await act(async () => scope.requestSubmit())
    expect(container.textContent).toContain('Issuance requires approval')
    expect(container.textContent).not.toContain('Issue certificate')
    enabled = true
    await act(async () => scope.requestSubmit())
    await act(async () => container.querySelector('button[type=button]').click())
    review.querySelector('[name=award]').value = 'award/1'
    review.querySelector('[name=result]').value = 'result/2'
    await act(async () => review.requestSubmit())
    expect(calls.map(({ path, method, body }) => [path, method, body])).toEqual([
      [base + '/award-eligibility', 'GET', undefined],
      [base + '/award-eligibility', 'GET', undefined],
      [base + '/awards', 'POST', { evidence_sha256: 'fixture-digest' }],
      [base + '/awards/award%2F1/review', 'POST', { corrected_result_uuid: 'result/2' }],
    ])
    expect(calls.every(({ signal }) => signal?.aborted === false)).toBe(true)
    expect(container.textContent).toContain('Certificate corrected')
  } finally {
    await act(async () => root.unmount())
    Object.assign(globalThis, previous)
    await dom.happyDOM.close()
  }
})
