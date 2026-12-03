import { randomUUID } from 'node:crypto'
import { test, expect } from '../../../core/fixtures'
import { API_URL, BASE_URL } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ storageState: STUDENT_STATE, viewport: { width: 390, height: 844 } })
test.skip(
  ![BASE_URL, API_URL].every(url => ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname)),
  'Requires a local synthetic account.',
)

test('pilot cash report shows the authorized offer and hides it from the purchaser', async ({ browser }) => {
  const staffState = process.env.E2E_PILOT_CASH_STAFF_STATE
  const purchaserState = process.env.E2E_PILOT_CASH_PURCHASER_STATE
  test.skip(!staffState || !purchaserState, 'Requires synthetic staff and purchaser sessions with settled pilot cash.')
  const staff = await browser.newContext({ storageState: staffState, viewport: { width: 390, height: 844 } })
  const purchaser = await browser.newContext({ storageState: purchaserState, viewport: { width: 390, height: 844 } })
  const isApiPath = (url: string, suffix: string) =>
    new URL(url).origin === new URL(API_URL).origin && new URL(url).pathname.endsWith(suffix)
  try {
    const page = await staff.newPage()
    const optionsResponse = page.waitForResponse(response => isApiPath(response.url(), '/pilot/cash-report-offers'))
    await page.goto(new URL('/studytomy/finance', BASE_URL).href, { waitUntil: 'domcontentloaded' })
    const dashboard = page.getByRole('region', { name: 'Pilot cash report' })
    await expect(dashboard).toBeVisible({ timeout: 60_000 })
    const options = await optionsResponse
    expect(options.status()).toBe(200)
    const [offer] = await options.json()
    expect(offer.offer_version_uuid).toBeTruthy()
    await dashboard.getByLabel('Offer version').selectOption(offer.offer_version_uuid)
    const now = new Date()
    const yesterday = new Date(now.getTime() - 86_400_000)
    await dashboard.getByLabel('Start (UTC)', { exact: true }).fill(yesterday.toISOString().slice(0, 19))
    await dashboard.getByLabel('End (UTC, excluded)', { exact: true }).fill(now.toISOString().slice(0, 19))
    const reportResponse = page.waitForResponse(response => isApiPath(response.url(), '/confirmed-cash'))
    const load = dashboard.getByRole('button', { name: 'Load cash report' })
    await expect(load).toBeEnabled()
    await load.click()
    const report = await reportResponse
    expect(report.status()).toBe(200)
    expect(report.headers()['cache-control']).toBe('private, no-store')
    expect(await report.json()).toMatchObject({
      offer_version_uuid: offer.offer_version_uuid,
      confirmed_cash: [{ currency: 'AUD', collected_minor: 125, collection_count: 1 }],
      settled_refunds_by_reason: [{ currency: 'AUD', reason_code: 'synthetic_refund', settlement_count: 2, refunded_minor: 125 }],
    })
    await expect(dashboard.getByText('Confirmed collections (1)', { exact: true })).toBeVisible()
    await expect(dashboard.getByText('Net cash', { exact: true })).toBeVisible()
    await dashboard.getByText('Settled refunds by reason', { exact: true }).click()
    await expect(dashboard.getByText('synthetic refund (2)', { exact: true })).toBeVisible()
    await page.setViewportSize({ width: 1440, height: 900 })
    await expect(dashboard.getByText('Net cash', { exact: true })).toBeVisible()

    const otherPage = await purchaser.newPage()
    const otherOptions = otherPage.waitForResponse(response => isApiPath(response.url(), '/pilot/cash-report-offers'))
    await otherPage.goto(new URL('/studytomy/finance', BASE_URL).href, { waitUntil: 'domcontentloaded' })
    const filtered = await otherOptions
    expect(filtered.status()).toBe(200)
    expect(await filtered.json()).toEqual([])
    await expect(otherPage.getByRole('region', { name: 'Pilot cash report' })).toHaveCount(0)
    expect((await purchaser.request.get(report.url())).status()).toBe(403)
  } finally {
    await staff.close()
    await purchaser.close()
  }
})

test('finance review keeps a rejected draft and refreshes after a recorded outcome', async ({ page }) => {
  test.setTimeout(180_000)
  const review = {
    customer_ref: randomUUID(), attempt_reference: randomUUID(),
    reason: 'additional_collection', opened_at: '2026-11-17T08:00:00Z',
  }
  let submissions = 0
  const api = '**/studytomy/orgs/*/collections'
  await page.route(`${api}/reviews?*`, route => route.fulfill({
    json: { cases: submissions >= 2 ? [] : [review], next_cursor: null },
  }))
  await page.route(`${api}/${review.customer_ref}/manual-attempts/${review.attempt_reference}/resolution`, route => {
    expect(route.request().method()).toBe('PUT')
    expect(route.request().postDataJSON()).toEqual({
      outcome: 'returned_externally', evidence_reference: 'synthetic-evidence', record_sha256: 'a'.repeat(64),
    })
    submissions += 1
    return submissions === 1
      ? route.fulfill({ status: 409, json: { detail: { code: 'COLLECTION_REMEDY_NOT_APPROVED' } } })
      : route.fulfill({ json: { attempt_reference: review.attempt_reference, status: 'resolved' } })
  })

  await page.goto(new URL('/studytomy/finance', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
  const queue = page.getByRole('region', { name: 'Collection reviews' })
  const reviewButton = queue.getByRole('button', { name: 'Review', exact: true })
  await expect(reviewButton).toBeVisible({ timeout: 60_000 })
  await expect(queue.getByText('Additional collection')).toBeVisible()
  await reviewButton.focus()
  await expect(reviewButton).toBeFocused()
  await page.keyboard.press('Enter')
  const outcome = queue.getByRole('combobox', { name: 'Outcome', exact: true })
  await expect(outcome).toBeVisible()
  await outcome.selectOption('returned_externally')
  const reference = queue.getByLabel('Evidence reference', { exact: true })
  await reference.fill('synthetic-evidence')
  await queue.getByLabel('Evidence SHA-256').fill('a'.repeat(64))
  const submit = queue.getByRole('button', { name: 'Record outcome' })
  await expect(submit).toBeEnabled()
  await submit.click()
  await expect(queue.getByRole('alert')).toContainText('prevented this outcome from being recorded')
  await expect(reference).toHaveValue('synthetic-evidence')
  await expect(submit).toBeEnabled()
  await submit.click()
  await expect(queue.getByRole('status')).toHaveText('External outcome recorded.')
  await expect(queue.getByText('No assigned collection reviews to show.')).toBeVisible()
  expect(submissions).toBe(2)
})

test('an unassigned member receives no cases from the real queue', async ({ page }) => {
  const response = page.waitForResponse(response =>
    response.url().startsWith(API_URL) && new URL(response.url()).pathname.endsWith('/collections/reviews'),
  )
  await page.goto(new URL('/studytomy/finance', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  const queue = page.getByRole('region', { name: 'Collection reviews' })
  await expect(queue.getByText('No assigned collection reviews to show.')).toBeVisible({ timeout: 60_000 })
  const result = await response
  expect(result.status()).toBe(200)
  expect(result.headers()['cache-control']).toBe('private, no-store')
  expect(await result.json()).toEqual({ cases: [], next_cursor: null })
  await expect(queue.getByRole('button', { name: 'Review', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Pending allocations', exact: true }).click()
  await expect(page.getByText('No assigned orders awaiting course access.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Review allocation' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Assigned collections', exact: true }).click()
  await expect(page.getByText('No assigned orders awaiting manual payment.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Resume attempt' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Manual payment', exact: true }).click()
  const manual = page.getByRole('region', { name: 'Manual payment' })
  await manual.getByLabel('Order reference').fill(randomUUID())
  await manual.getByLabel('Attempt reference', { exact: true }).fill(randomUUID())
  const deniedLookup = page.waitForResponse(response =>
    response.url().startsWith(API_URL) && new URL(response.url()).pathname.includes('/manual-attempts/'),
  )
  await manual.getByRole('button', { name: 'Load attempt' }).click()
  expect([403, 404]).toContain((await deniedLookup).status())
  await expect(manual.getByRole('alert')).toContainText('unavailable with your current access')
  await expect(manual.getByRole('button', { name: 'Record attempt', exact: true })).toHaveCount(0)
})

test('finance issues course access for the exact selected confirmed order', async ({ page }) => {
  const order = { customer_ref: randomUUID(), attempt_reference: randomUUID(), confirmed_at: '2026-11-17T08:00:00Z' }
  const api = '**/studytomy/orgs/*/collections'
  let issued = 0
  await page.route(`${api}/reviews?*`, route => route.fulfill({ json: { cases: [], next_cursor: null } }))
  await page.route(`${api}/pending-allocations?*`, route => route.fulfill({
    json: { cases: issued < 2 ? [order] : [], next_cursor: null },
  }))
  await page.route(`${api}/${order.customer_ref}/manual-attempts/${order.attempt_reference}/allocation`, route => {
    expect(route.request().method()).toBe('PUT')
    issued += 1
    return issued === 1 ? route.fulfill({ status: 409, json: { detail: { code: 'ORDER_RELEASE_CHANGED' } } })
      : route.fulfill({ json: { attempt_reference: order.attempt_reference, grant_count: 1 } })
  })

  await page.goto(new URL('/studytomy/finance', BASE_URL).href)
  await page.getByRole('button', { name: 'Pending allocations', exact: true }).click()
  const queue = page.getByRole('region', { name: 'Confirmed orders awaiting access' })
  await queue.getByRole('button', { name: 'Review allocation' }).click()
  const form = queue.getByRole('region', { name: 'Allocate course access' })
  await expect(form.getByText(order.attempt_reference, { exact: false })).toBeVisible()
  const submit = form.getByRole('button', { name: 'Issue course access' })
  await submit.click()
  await expect(form.getByRole('alert')).toContainText('prevented allocation')
  await expect(form.getByText(order.customer_ref, { exact: false })).toBeVisible()
  await submit.click()
  await expect(queue.getByRole('status')).toHaveText('Course access allocated.')
  await expect(queue.getByText('No assigned orders awaiting course access.')).toBeVisible()
  expect(issued).toBe(2)
})

test('finance reserves the retained request and shows money return as pending', async ({ page }) => {
  test.setTimeout(180_000)
  const order = randomUUID()
  const request = {
    refund_reference: randomUUID(), attempt_reference: randomUUID(),
    amount_minor: 60, currency: 'AUD', reason_code: 'synthetic_refund', status: 'requested',
  }
  const base = `**/studytomy/orgs/*/collections/${order}`
  await page.route(`${base}/refund-requests/${request.refund_reference}`, route => route.fulfill({ json: request }))
  let reservations = 0
  await page.route(`${base}/manual-attempts/${request.attempt_reference}/refund-reservations/${request.refund_reference}`, route => {
    expect(route.request().method()).toBe('PUT')
    expect(route.request().postDataJSON()).toEqual({ amount_minor: 60, currency: 'AUD', reason_code: 'synthetic_refund' })
    reservations += 1
    return route.fulfill({ json: {
      refund_reference: request.refund_reference, amount_minor: 60, currency: 'AUD', status: 'reserved',
    } })
  })
  await page.goto(new URL('/studytomy/finance', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
  const review = page.getByRole('region', { name: 'Refund requests' })
  const orderField = review.getByLabel('Order reference', { exact: true })
  await expect(orderField).toBeVisible({ timeout: 60_000 })
  await orderField.fill(order)
  await review.getByLabel('Refund request reference', { exact: true }).fill(request.refund_reference)
  await review.getByRole('button', { name: 'Find request' }).click()
  await expect(review.getByText('synthetic refund', { exact: true })).toBeVisible()
  const reserve = review.getByRole('button', { name: 'Approve refund' })
  await expect(reserve).toBeEnabled()
  await reserve.click()
  await expect(review.getByRole('status')).toHaveText('Funds reserved. Money return is pending.')
  await expect(reserve).toHaveCount(0)
  expect(reservations).toBe(1)
})

test('manual payment resumes retained bank evidence before explicit confirmation', async ({ page }) => {
  test.setTimeout(180_000)
  const order = randomUUID()
  const attempt = randomUUID()
  const api = '**/studytomy/orgs/*/collections'
  const path = `${api}/${order}/manual-attempts/${attempt}`
  const evidence = {
    amount_minor: 125,
    currency: 'AUD',
    settled_at: '2026-11-16T08:00:00.000Z',
    record_sha256: 'a'.repeat(64),
  }
  let status = 'not_started'
  let evidenceWrites = 0
  let confirmations = 0
  let allocations = 0
  await page.route(path, route => {
    if (route.request().method() === 'PUT') {
      expect(status).toBe('not_started')
      status = 'pending'
      return route.fulfill({ json: { attempt_reference: attempt, status } })
    }
    expect(route.request().method()).toBe('GET')
    return route.fulfill({ json: {
      attempt_reference: attempt, status, order_amount_minor: 125, order_currency: 'AUD',
      evidence: status === 'evidence_attested' ? evidence : null,
    } })
  })
  await page.route(`${path}/bank-evidence`, route => {
    expect(route.request().method()).toBe('PUT')
    expect(status).toBe('pending')
    expect(route.request().postDataJSON()).toEqual({
      ...evidence, external_reference: 'synthetic-bank-reference', evidence_reference: 'synthetic-record',
    })
    evidenceWrites += 1
    status = 'evidence_attested'
    return route.abort('connectionreset')
  })
  await page.route(`${path}/confirmation`, route => {
    expect(route.request().method()).toBe('PUT')
    expect(status).toBe('evidence_attested')
    confirmations += 1
    status = 'confirmed'
    return route.fulfill({ json: { attempt_reference: attempt, status } })
  })
  await page.route(`${path}/allocation`, route => {
    allocations += 1
    return route.fulfill({ status: 500 })
  })
  await page.route(`${api}/pending-allocations?*`, route => route.fulfill({
    json: { cases: [{ customer_ref: order, attempt_reference: attempt, confirmed_at: evidence.settled_at }], next_cursor: null },
  }))

  await page.goto(new URL('/studytomy/finance', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
  await page.getByRole('button', { name: 'Manual payment', exact: true }).click()
  const form = page.getByRole('region', { name: 'Manual payment' })
  await form.getByLabel('Order reference').fill(order)
  await form.getByLabel('Attempt reference', { exact: true }).fill(attempt)
  await form.getByRole('button', { name: 'Load attempt' }).click()
  await form.getByRole('button', { name: 'Record attempt', exact: true }).click()
  await form.getByLabel('Bank transaction reference').fill('synthetic-bank-reference')
  await form.getByLabel('Evidence reference', { exact: true }).fill('synthetic-record')
  await form.getByLabel('Evidence SHA-256').fill(evidence.record_sha256)
  await form.getByLabel('Settled amount in minor units').fill('125')
  await form.getByLabel('Currency code').fill('AUD')
  await form.getByLabel('Settlement date and time (UTC)').fill('2026-11-16T08:00:00')
  const record = form.getByRole('button', { name: 'Record bank evidence' })
  await record.click()
  await expect(form.getByRole('alert')).toContainText('Load the same attempt before continuing')
  await expect(form.getByLabel('Evidence reference', { exact: true })).toHaveValue('synthetic-record')
  await expect(record).toBeDisabled()
  expect(confirmations).toBe(0)

  await form.getByRole('button', { name: 'Load attempt' }).click()
  await expect(form.getByText('Settled amount AUD 125 minor units')).toBeVisible()
  await expect(form.getByText(evidence.record_sha256, { exact: false })).toBeVisible()
  expect(evidenceWrites).toBe(1)
  expect(confirmations).toBe(0)
  await form.getByRole('button', { name: 'Confirm payment', exact: true }).click()
  await expect(form.getByRole('status')).toHaveText('Payment confirmed.')
  await form.getByRole('button', { name: 'Open pending allocations' }).click()
  await expect(page.getByRole('region', { name: 'Confirmed orders awaiting access' }).getByText(order, { exact: false })).toBeVisible()
  expect(confirmations).toBe(1)
  expect(allocations).toBe(0)
})

test('assigned collection rows open the exact order and attempt in manual payment', async ({ page }) => {
  const initial = randomUUID()
  const existing = randomUUID()
  const attempt = randomUUID()
  const api = '**/studytomy/orgs/*/collections'
  await page.route(`${api}/pending-collections?*`, route => route.fulfill({ json: {
    cases: [{ customer_ref: initial, attempt_reference: null }, { customer_ref: existing, attempt_reference: attempt }],
    next_cursor: null,
  } }))
  let reads = 0
  await page.route(`${api}/${existing}/manual-attempts/${attempt}`, route => {
    expect(route.request().method()).toBe('GET')
    reads++
    return route.fulfill({ json: {
      attempt_reference: attempt, status: 'pending', order_amount_minor: 125, order_currency: 'AUD', evidence: null,
    } })
  })
  await page.goto(new URL('/studytomy/finance', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  const tab = page.getByRole('button', { name: 'Assigned collections', exact: true })
  await tab.click()
  const queue = page.getByRole('region', { name: 'Orders awaiting payment' })
  await queue.getByRole('button', { name: 'Start payment', exact: true }).click()
  const form = page.getByRole('region', { name: 'Manual payment' })
  await expect(form.getByLabel('Order reference')).toHaveValue(initial)
  await expect(form.getByLabel('Attempt reference', { exact: true })).toHaveValue(/^[0-9a-f-]{36}$/)
  await tab.click()
  await queue.getByRole('button', { name: 'Resume attempt', exact: true }).click()
  await expect(form.getByLabel('Order reference')).toHaveValue(existing)
  await expect(form.getByLabel('Attempt reference', { exact: true })).toHaveValue(attempt)
  await form.getByRole('button', { name: 'Load attempt' }).click()
  await expect(form.getByRole('status')).toContainText('Attempt recorded')
  await expect(form.getByRole('button', { name: 'Record bank evidence' })).toBeVisible()
  expect(reads).toBe(1)
})

test('course administrator assigns an accepted collection with retained evidence', async ({ browser }) => {
  test.setTimeout(60_000)
  const adminState = process.env.E2E_COLLECTION_ROUTING_ADMIN_STATE
  const course = process.env.E2E_COLLECTION_ROUTING_COURSE_UUID
  if (!adminState || !course) {
    test.skip(true, 'Requires a synthetic course administrator and course.')
    return
  }
  const context = await browser.newContext({ storageState: adminState, viewport: { width: 390, height: 844 } })
  await context.addInitScript(() => localStorage.setItem('lh_onboarding', JSON.stringify({ welcomeSeen: true })))
  const page = await context.newPage()
  const reference = randomUUID()
  const owner = `owner_${randomUUID()}`
  const scope = `scope_${randomUUID()}`
  const base = '**/studytomy/orgs/*'
  let scopeWrites = 0
  await page.route(`${base}/service-owners?*`, route => route.fulfill({ json: [
    { owner_uuid: owner, user_uuid: 'user_synthetic_commercial', responsibility: 'commercial', status: 'active' },
  ] }))
  await page.route(`${base}/service-owners/${owner}/scopes?*`, route => route.fulfill({
    json: scopeWrites ? [{ scope_record_uuid: scope, scope_kind: 'collection', capability: 'financial_reconciliation',
      scope_uuid: reference, status: 'active' }] : [],
  }))
  await page.route(`${base}/courses/${course}/collection-assignment-candidates?*`, route => {
    expect(new URL(route.request().url()).searchParams.get('owner_uuid')).toBe(owner)
    return route.fulfill({ json: {
      orders: scopeWrites ? [] : [{ customer_ref: reference, total_minor: 125, currency: 'AUD' }],
      next_cursor: null,
    } })
  })
  await page.route(`${base}/service-owners/${owner}/scopes`, route => {
    expect(route.request().method()).toBe('POST')
    expect(route.request().headers()['idempotency-key']).toBeTruthy()
    expect(route.request().postDataJSON()).toEqual({
      capability: 'financial_reconciliation', scope_kind: 'collection', scope_uuid: reference,
      evidence_reference: 'Synthetic assignment record',
    })
    scopeWrites += 1
    return route.fulfill({ status: 201, json: { scope_record_uuid: scope } })
  })
  try {
    const courseSlug = course.replace(/^course_/, '')
    await page.goto(new URL(`/dash/courses/course/${courseSlug}/general`, BASE_URL).href, { waitUntil: 'domcontentloaded' })
    const governance = page.getByText('Governance and private offer drafts', { exact: true })
    await governance.click({ timeout: 20_000 })
    await page.getByRole('button', { name: 'Load governance records' }).click()
    await page.getByRole('combobox', { name: /^Service owner/ }).selectOption(owner)
    const picker = page.getByRole('region', { name: 'Assign a collection' })
    await picker.getByRole('button', { name: 'Load eligible orders' }).click()
    await picker.getByRole('combobox', { name: /^Accepted order/ }).selectOption(reference)
    await picker.getByLabel('Assignment evidence').fill('Synthetic assignment record')
    await picker.getByRole('button', { name: 'Assign collection', exact: true }).click()
    await expect(picker.getByRole('status')).toHaveText('Collection assigned to the selected service owner.')
    await expect(page.getByText(`financial_reconciliation · collection:${reference} · active`, { exact: true })).toBeVisible()
    await picker.getByRole('button', { name: 'Load eligible orders' }).click()
    await expect(picker.getByText('No eligible orders for this course and owner.')).toBeVisible()
    expect(scopeWrites).toBe(1)
  } finally {
    await context.close()
  }
})
