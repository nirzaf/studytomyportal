import { expect, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import React, { act } from 'react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import AssessmentAppeal from '../components/Studytomy/AssessmentAppeal'
import AssessmentModeration from '../components/Studytomy/AssessmentModeration'
import english from '../locales/en.json'

test('learner requests review of the displayed result and can load a corrected grade', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  globalThis.window = dom
  globalThis.document = dom.document
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.createElement('div')
  dom.document.body.appendChild(container)
  const root = createRoot(container)
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })

  const requests = []
  let receipt = null
  let canRequest = true
  let policyBlocked = false
  let resultChanged = false
  let gradeRefreshAvailable = true
  let gradeRefreshes = 0
  const fetch = spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    requests.push({ url, ...options })
    if (policyBlocked) return Response.json({
      detail: { code: 'POLICY_NOT_APPROVED', message: 'An active approved D-04 decision is required.' },
    }, { status: 409 })
    if (options.method === 'POST') {
      if (resultChanged) return Response.json({
        detail: { code: 'APPEAL_RESULT_CHANGED', message: 'An appeal must reference the current finalized result.' },
      }, { status: 409 })
      receipt = { appealed_result_uuid: 'original', result_uuid: 'original', status: 'received', reason: 'marking' }
      return Response.json(receipt)
    }
    return Response.json({ receipt, can_request_review: canRequest })
  })
  const render = (resultUuid) => root.render(React.createElement(I18nextProvider, { i18n },
    React.createElement(AssessmentAppeal, {
      key: resultUuid, resultUuid, orgUuid: 'org_fixture', courseUuid: 'course_fixture',
      assignmentUuid: 'assignment_fixture', submissionUuid: 'submission_fixture',
      accessToken: 'synthetic-token', onRefreshGrade: async () => {
        gradeRefreshes++
        return gradeRefreshAvailable
      },
    }),
  ))
  const button = (label) => [...container.querySelectorAll('button')].find((item) => item.textContent === label)
  try {
    await act(async () => render('original'))
    expect(requests.map(({ method }) => method)).toEqual(['GET'])
    expect(button('Request a review')).toBeDefined()
    const reason = container.querySelector('select[name=reason]')
    expect(reason).not.toBeNull()
    await act(async () => {
      reason.value = 'marking'
      reason.dispatchEvent(new dom.Event('change', { bubbles: true }))
    })
    await act(async () => button('Request a review').click())
    expect(JSON.parse(requests[1].body)).toEqual({ result_uuid: 'original', reason: 'marking' })
    expect(container.querySelector('[role=status]').textContent).toContain('Your request was received.')
    expect(container.textContent).toContain('Marking or awarded points')
    expect(button('Request a review')).toBeUndefined()

    receipt = { appealed_result_uuid: 'original', result_uuid: 'corrected', status: 'result_corrected' }
    await act(async () => button('Refresh review status').click())
    expect(container.querySelector('[role=status]').textContent).toContain('The review corrected your result.')
    await act(async () => button('Load updated grade').click())
    expect(gradeRefreshes).toBe(1)

    await act(async () => render('corrected'))
    expect(button('Load updated grade')).toBeUndefined()
    expect(button('Request a review')).toBeDefined()
    policyBlocked = true
    await act(async () => button('Request a review').click())
    expect(button('Request a review')).toBeUndefined()
    expect(container.querySelector('[role=alert]').textContent).toContain('Contact course support')
    await act(async () => button('Refresh review status').click())
    expect(container.querySelector('[role=alert]').textContent).toContain('Contact course support')
    policyBlocked = false
    canRequest = false
    await act(async () => button('Refresh review status').click())
    expect(button('Request a review')).toBeUndefined()
    expect(container.querySelector('[role=status]').textContent).toContain('The review corrected your result.')
    expect(requests.filter(({ method }) => method === 'POST')).toHaveLength(2)

    canRequest = true
    resultChanged = true
    await act(async () => button('Refresh review status').click())
    await act(async () => button('Request a review').click())
    expect(container.querySelector('[role=alert]').textContent).toContain('Load the updated grade')
    expect(Boolean(button('Request a review'))).toBe(false)
    gradeRefreshAvailable = false
    await act(async () => button('Load updated grade').click())
    expect(gradeRefreshes).toBe(2)
    expect(container.querySelector('[role=alert]').textContent).toContain('The updated grade could not be loaded.')
    expect(button('Load updated grade').disabled).toBe(false)
    expect(Boolean(button('Request a review'))).toBe(false)
    gradeRefreshAvailable = true
    await act(async () => button('Load updated grade').click())
    expect(gradeRefreshes).toBe(3)
    expect(Boolean(button('Request a review'))).toBe(false)

    resultChanged = false
    await act(async () => render('latest'))
    await act(async () => button('Request a review').click())
    expect(JSON.parse(requests.at(-1).body).result_uuid).toBe('latest')
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    await dom.happyDOM.close()
  }
})

test('an independent moderator sees the correction receipt after recording the revised result', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  globalThis.window = dom
  globalThis.document = dom.document
  globalThis.FormData = dom.FormData
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.createElement('div')
  dom.document.body.appendChild(container)
  const root = createRoot(container)
  const requests = []
  let decisions = 0
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })
  const appeal = {
    appeal_uuid: 'appeal_fixture', status: 'received', decision_uuid: null,
    appealed_result_uuid: 'original_result', result_uuid: 'original_result',
    reason: 'marking',
  }
  const fetch = spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    requests.push({ url, ...options })
    if (options.method === 'POST') {
      return Response.json({ ...appeal, status: 'result_corrected', result_uuid: 'corrected_result' })
    }
    if (requests.length > 1) return Response.json({ detail: 'Assessment review evidence not found.' }, { status: 404 })
    return Response.json({
      round_uuid: 'round_fixture', result_uuid: 'original_result',
      score_points: 7, maximum_points: 8, version: 1, appeal,
    })
  })
  try {
    await act(async () => root.render(React.createElement(I18nextProvider, { i18n }, React.createElement(AssessmentModeration, {
      orgUuid: 'org_fixture', courseUuid: 'course_fixture', assignmentUuid: 'assignment_fixture',
      submissionUuid: 'submission_fixture', token: 'synthetic-token', attempt: 1, openAttempt: false,
      onDecision: () => { decisions++ },
    }))))
    const load = [...container.querySelectorAll('button')].find(node => node.textContent === 'Load review evidence')
    await act(async () => load.click())
    expect(container.textContent).toContain('Review reason · Marking or awarded points')
    const score = container.querySelector('input[name=score]')
    score.value = '6'
    await act(async () => score.form.requestSubmit())
    expect(requests.map(({ method }) => method)).toEqual(['GET', 'POST'])
    expect(JSON.parse(requests[1].body)).toEqual({ score_points: 6 })
    expect(decisions).toBe(1)
    expect(container.querySelector('[role=status]').textContent).toBe('Score correction recorded.')
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    await dom.happyDOM.close()
  }
})

test('a moderator can correct a rejected retry deadline without reloading the reviewed result', async () => {
  const dom = new Window({ url: 'http://localhost/' })
  globalThis.window = dom
  globalThis.document = dom.document
  globalThis.FormData = dom.FormData
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const { createRoot } = await import('react-dom/client')
  const container = dom.document.createElement('div')
  dom.document.body.appendChild(container)
  const root = createRoot(container)
  const i18n = createInstance()
  await i18n.init({ lng: 'en', resources: { en: { translation: english } } })
  let decisions = 0
  let rejection = 422
  let policyBlocked = false
  const writes = []
  const fetch = spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    if (options.method === 'GET') return Response.json({
      round_uuid: 'round_fixture', result_uuid: 'result_fixture', score_points: 7, maximum_points: 8,
      version: 1, appeal: null,
    })
    writes.push({ url, ...JSON.parse(options.body) })
    if (policyBlocked) return Response.json({
      detail: { code: 'POLICY_NOT_APPROVED', message: 'An active approved D-04 decision is required.' },
    }, { status: 409 })
    if (rejection) return Response.json({ detail: 'The retry deadline must be in the future.' }, { status: rejection })
    return Response.json({ adjustment_uuid: 'retry_receipt_fixture', expires_at: writes.at(-1).expires_at })
  })
  const button = (label) => [...container.querySelectorAll('button')].find(item => item.textContent === label)
  try {
    await act(async () => root.render(React.createElement(I18nextProvider, { i18n }, React.createElement(AssessmentModeration, {
      orgUuid: 'org_fixture', courseUuid: 'course_fixture', assignmentUuid: 'assignment_fixture',
      submissionUuid: 'submission_fixture', token: 'synthetic-token', attempt: 2, openAttempt: false,
      onDecision: () => { decisions++ },
    }))))
    await act(async () => button('Load review evidence').click())
    const deadline = container.querySelector('input[name=expires_at]')
    deadline.value = '2099-02-01T12:00'
    await act(async () => deadline.form.requestSubmit())
    expect(container.querySelector('[role=alert]').textContent).toBe('The retry deadline must be in the future.')
    expect(container.querySelector('input[name=expires_at]')?.value).toBe('2099-02-01T12:00')
    expect(decisions).toBe(0)

    deadline.value = '2099-02-02T12:00'
    rejection = 503
    await act(async () => deadline.form.requestSubmit())
    expect(container.querySelector('[role=alert]').textContent).toBe('Could not confirm the deadline decision. Retry with the same details.')
    expect(container.querySelector('input[name=expires_at]')?.value).toBe('2099-02-02T12:00')
    expect(decisions).toBe(0)

    rejection = 0
    await act(async () => deadline.form.requestSubmit())
    expect(writes).toHaveLength(3)
    expect(writes[1].url).toEndWith('/retry-grants?expected_attempt_number=2')
    expect(writes[1].result_uuid).toBe('result_fixture')
    expect(writes[1].expires_at).toBe(new Date('2099-02-02T12:00').toISOString())
    expect(writes[2]).toEqual(writes[1])
    expect(decisions).toBe(1)
    expect(container.querySelector('[role=status]').textContent).toContain('retry_receipt_fixture')

    policyBlocked = true
    await act(async () => deadline.form.requestSubmit())
    expect(container.querySelector('[role=alert]').textContent).toBe(
      'An active approved D-04 decision is required. Contact the responsible policy owner.',
    )
    expect(container.querySelector('input[name=expires_at]')).toBeNull()
    expect(decisions).toBe(1)

    policyBlocked = false
    rejection = 409
    await act(async () => button('Load review evidence').click())
    const currentDeadline = container.querySelector('input[name=expires_at]')
    currentDeadline.value = '2099-02-03T12:00'
    await act(async () => currentDeadline.form.requestSubmit())
    expect(container.querySelector('[role=alert]').textContent).toContain('Refresh the submission')
    expect(container.querySelector('input[name=expires_at]')).toBeNull()
    expect(decisions).toBe(1)
  } finally {
    await act(async () => root.unmount())
    fetch.mockRestore()
    await dom.happyDOM.close()
  }
})
