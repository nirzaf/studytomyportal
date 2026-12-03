import { randomUUID } from 'node:crypto'
import { test, expect } from '../../../core/fixtures'
import { API_URL, BASE_URL } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ storageState: STUDENT_STATE, viewport: { width: 390, height: 844 } })
test.skip(
  ![BASE_URL, API_URL].every(url => ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname)),
  'Requires a local synthetic account.',
)

for (const outcome of ['accepted', 'paused', 'delayed', 'changed', 'stale quote'] as const) {
  test(`handles checkout outcome: ${outcome}`, async ({ page }) => {
    let offerUuid = randomUUID()
    let offerVersionUuid = randomUUID()
    let learnerUuid = randomUUID()
    let learnerLabel = 'Synthetic Learner'
    const customerRef = randomUUID()
    const idempotencyKeys: string[] = []
    let acceptanceAttempts = 0
    let quoteRequests = 0
    const api = '**/studytomy/orgs/*/'

    await page.route(`${api}purchases?*`, route => route.fulfill({
      json: { orders: [], next_cursor: null },
    }))
    await page.route(`${api}checkout/offers`, route => route.fulfill({
      json: [{ offer_uuid: offerUuid, offer_version_uuid: offerVersionUuid, title: 'Synthetic Year 8 Mathematics' }],
    }))
    await page.route(`${api}checkout/learners`, route => route.fulfill({
      json: [{ learner_uuid: learnerUuid, label: learnerLabel }],
    }))
    await page.route(`${api}checkout/quote`, async route => {
      quoteRequests += 1
      expect(route.request().method()).toBe('POST')
      expect(route.request().postDataJSON()).toEqual({
        offer_uuid: offerUuid,
        offer_version_uuid: offerVersionUuid,
        learner_uuids: [learnerUuid],
      })
      return route.fulfill({ json: {
        offer_version_uuid: offerVersionUuid,
        offer_sha256: 'a'.repeat(64),
        price_per_learner: {
          currency: 'AUD', total_minor: 150,
          lines: [{ kind: 'charge', label: 'Fourteen day course access', amount_minor: 150 }],
        },
        learner_count: 1,
        total_minor: 150,
        learner_uuids: [learnerUuid],
        learners_with_overlap: [learnerUuid],
        customer_terms: outcome === 'stale quote' && quoteRequests > 1
          ? 'Updated synthetic terms require a new review.'
          : 'Synthetic terms bound to this displayed offer version.',
        confirmation_sha256: (outcome === 'stale quote' && quoteRequests > 1 ? 'c' : 'b').repeat(64),
      } })
    })
    await page.route(`${api}checkout/orders`, async route => {
      expect(route.request().method()).toBe('POST')
      idempotencyKeys.push(route.request().headers()['idempotency-key'] || '')
      expect(route.request().postDataJSON()).toEqual({
        offer_uuid: offerUuid,
        offer_version_uuid: offerVersionUuid,
        learner_uuids: [learnerUuid],
        confirmation_sha256: 'b'.repeat(64),
        acknowledged_overlap: true,
      })
      return route.fulfill({ json: { customer_ref: customerRef } })
    })
    await page.route(`${api}checkout/orders/${customerRef}/accept`, async route => {
      expect(route.request().method()).toBe('POST')
      expect(route.request().postDataJSON()).toEqual({
        offer_uuid: offerUuid,
        offer_version_uuid: offerVersionUuid,
        learner_uuids: [learnerUuid],
        confirmation_sha256: 'b'.repeat(64),
        acknowledged_overlap: true,
      })
      acceptanceAttempts += 1
      if (outcome === 'paused') return route.fulfill({
        status: 409, json: { detail: { code: 'OFFER_SALES_PAUSED', message: 'Sale readiness changed.' } },
      })
      if (outcome === 'stale quote') return route.fulfill({
        status: 409, json: { detail: { code: 'ORDER_QUOTE_CHANGED', message: 'The quote changed.' } },
      })
      if (outcome === 'delayed' && acceptanceAttempts === 1) return route.fulfill({ status: 503, json: {} })
      return route.fulfill({ json: { customer_ref: customerRef } })
    })
    await page.route(`${api}checkout/orders/${customerRef}/receipt`, route => route.fulfill({ json: {
      customer_ref: customerRef,
      accepted_at: '2026-11-18T08:00:00Z',
      currency: 'AUD',
      order_total_minor: 150,
      confirmed_minor: 0,
      collection_status: 'awaiting_collection',
      finance_review_required: false,
      allocations: [{
        position: 1,
        courses: ['Synthetic Year 8 Mathematics'],
        access: { clock: 'after_first_access', duration_days: 14, starts_at: null, ends_at: null },
        price: {
          currency: 'AUD', total_minor: 150,
          lines: [{ kind: 'charge', label: 'Fourteen day course access', amount_minor: 150 }],
        },
        customer_terms: 'Synthetic terms bound to this displayed offer version.',
      }],
    } }))

    await page.goto(new URL('/account/purchases', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
    const checkout = page.getByRole('region', { name: 'Course checkout' })
    await expect(checkout.getByLabel('Course offer')).toHaveValue(offerUuid)
    await checkout.getByRole('checkbox', { name: 'Synthetic Learner' }).check()
    await checkout.getByRole('button', { name: 'Review current price and terms' }).click()
    await expect(checkout.getByText('Synthetic terms bound to this displayed offer version.')).toBeVisible()
    await expect(checkout.getByText('Payment is handled outside this portal. Paid orders remain pending until collection is confirmed.')).toBeVisible()
    const accept = checkout.getByRole('button', { name: 'Accept order' })
    await expect(accept).toBeDisabled()
    if (outcome === 'changed') {
      offerUuid = randomUUID()
      offerVersionUuid = randomUUID()
      learnerUuid = randomUUID()
      learnerLabel = 'Replacement Learner'
      await checkout.getByRole('button', { name: 'Refresh checkout options' }).click()
      await expect(checkout.getByRole('checkbox', { name: learnerLabel })).toBeVisible()
      await expect(checkout.getByLabel('Course offer')).toHaveValue(offerUuid)
      await expect(accept).toHaveCount(0)
      const review = checkout.getByRole('button', { name: 'Review current price and terms' })
      await expect(review).toBeDisabled()
      await checkout.getByRole('checkbox', { name: learnerLabel }).check()
      await review.click()
      await expect(accept).toBeVisible()
      expect(idempotencyKeys).toHaveLength(0)
      return
    }
    await checkout.getByRole('checkbox', { name: /already have overlapping course access/ }).check()
    await expect(accept).toBeEnabled()
    await accept.click()
    if (outcome === 'paused') {
      await expect(checkout.getByRole('alert')).toContainText('This offer is currently paused.')
      await expect(checkout.getByRole('button', { name: 'Continue or retry this order' })).toHaveCount(0)
      await page.reload({ waitUntil: 'domcontentloaded' })
      await expect(checkout.getByLabel('Course offer')).toBeVisible()
      await expect(checkout.getByRole('button', { name: 'Continue or retry this order' })).toHaveCount(0)
      expect(acceptanceAttempts).toBe(1)
      return
    }
    if (outcome === 'stale quote') {
      await expect(checkout.getByRole('alert')).toContainText('The quote changed. Review the current price and terms again.')
      await expect(accept).toHaveCount(0)
      await page.reload({ waitUntil: 'domcontentloaded' })
      await expect(checkout.getByRole('button', { name: 'Continue or retry this order' })).toHaveCount(0)
      await checkout.getByRole('checkbox', { name: learnerLabel }).check()
      await checkout.getByRole('button', { name: 'Review current price and terms' }).click()
      await expect(accept).toBeDisabled()
      await expect(checkout.getByRole('checkbox', { name: /already have overlapping course access/ })).not.toBeChecked()
      await expect(checkout.getByText('Updated synthetic terms require a new review.')).toBeVisible()
      expect(quoteRequests).toBe(2)
      expect(acceptanceAttempts).toBe(1)
      return
    }
    if (outcome === 'delayed') {
      await expect(checkout.getByRole('alert')).toContainText('The order response may be delayed.')
      await checkout.getByRole('button', { name: 'Continue or retry this order' }).click()
    }
    await expect(checkout.getByRole('status')).toContainText('No online payment was taken.')
    expect(idempotencyKeys).toHaveLength(1)
    expect(idempotencyKeys[0]).toMatch(/^[0-9a-f-]{36}$/i)

    await checkout.getByRole('link', { name: 'Open order receipt' }).click()
    const receipt = page.getByRole('region', { name: 'Studytomy receipt' })
    await expect(receipt.getByRole('heading', { name: 'Synthetic Year 8 Mathematics' })).toBeVisible()
    await expect(receipt.getByText('Awaiting payment')).toBeVisible()
    await expect(receipt.getByText('Synthetic terms bound to this displayed offer version.')).toBeVisible()
  })
}

test('refreshes pending payment on a receipt without allocation status', async ({ page }) => {
  const customerRef = randomUUID()
  const api = '**/studytomy/orgs/*/'
  let collectionStatus = 'awaiting_collection'
  await page.route(`${api}checkout/orders/${customerRef}/receipt`, route => route.fulfill({ json: {
    customer_ref: customerRef,
    accepted_at: '2026-11-18T08:00:00Z',
    currency: 'AUD',
    order_total_minor: 150,
    confirmed_minor: collectionStatus === 'confirmed' ? 150 : 0,
    collection_status: collectionStatus,
    finance_review_required: false,
    allocations: [],
  } }))

  await page.goto(new URL(`/account/purchases?order=${customerRef}`, BASE_URL).href, { waitUntil: 'domcontentloaded' })
  const receipt = page.getByRole('region', { name: 'Studytomy receipt' })
  const refresh = receipt.getByRole('button', { name: 'Refresh receipt' })
  await expect(receipt.getByText('Awaiting payment', { exact: true })).toBeVisible()
  await expect(refresh).toBeVisible()

  collectionStatus = 'pending_collection'
  await refresh.click()
  await expect(receipt.getByText('Payment verification pending', { exact: true })).toBeVisible()

  collectionStatus = 'confirmed'
  await refresh.click()
  await expect(receipt.getByText('Payment confirmed', { exact: true })).toBeVisible()
  await expect(refresh).toHaveCount(0)
})
