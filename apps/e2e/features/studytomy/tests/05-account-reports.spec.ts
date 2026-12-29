import { randomUUID } from 'node:crypto'
import { test, expect } from '../../../core/fixtures'
import { ADMIN_EMAIL, ADMIN_PASSWORD, API_URL, BASE_URL, makeStudent } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'
import { createStudent, getOrg, login } from '../../../core/client'
import { getSessionSwitchStudent } from '../session-user'

test.use({ storageState: STUDENT_STATE, viewport: { width: 390, height: 844 } })
test.skip(
  ![BASE_URL, API_URL].every(url => ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname)),
  'Requires a local synthetic account.',
)

test('account reports revalidate a previously visible report link', async ({ page }) => {
  test.setTimeout(180_000)
  const metadata = {
    uuid: `report_${randomUUID()}`, version: 3,
    course_title: 'Synthetic measurement report', curriculum_title: 'Maths',
    period_from: '2026-10-01T00:00:00Z', period_to: '2026-11-01T00:00:00Z',
  }
  let withdrawn = false
  let reads = 0
  let submissions = 0
  const api = '**/studytomy/adaptive/orgs/*/'
  await page.route(`${api}me/reports?*`, route => route.fulfill({
    json: {
      items: withdrawn ? [] : [{ ...metadata, ...(metadata.version === 4 ? { replaces_published_version: 3 } : {}) }],
      next_cursor: null,
    },
  }))
  await page.route(`${api}reports/${metadata.uuid}`, route => {
    reads += 1
    return withdrawn ? route.fulfill({ status: 404, json: { detail: 'Learning record not found.' } })
      : route.fulfill({ json: {
        ...metadata, learner_name: 'Synthetic learner', commentary: null, can_request_review: true,
        ...(metadata.version === 4 ? { replaces_published_version: 3 } : {}),
        ...(submissions >= 2 ? { requested_review_reasons: ['evidence_error'] } : {}),
        evidence_cutoff: metadata.period_to,
        summary: {
          native_completions: 1,
          reviewed_release_completions: 2,
          concepts: [{
            concept_uuid: `concept_${randomUUID()}`, title: 'Comparing units',
            independent_correct: 0, independent_incorrect: 0, supported_practice: 2,
            unknown: 1, pending: 0, missing_independent_evidence: true,
          }],
        },
      } })
  })

  await page.route(`${api}reports/${metadata.uuid}/review-requests`, route => {
    submissions += 1
    expect(route.request().postDataJSON()).toEqual({
      expected_version: metadata.version, reason: 'evidence_error',
    })
    if (submissions === 1) {
      metadata.version += 1
      return route.fulfill({ status: 409, json: { detail: { code: 'STALE_VERSION' } } })
    }
    return route.fulfill({ json: {
      uuid: `review_request_${randomUUID()}`, status: 'received', report_version: metadata.version,
    } })
  })

  await page.clock.install()
  await page.goto(new URL('/account/reports', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
  const reports = page.getByRole('region', { name: 'Progress reports' })
  const link = reports.getByRole('link', { name: metadata.course_title })
  await expect(link).toBeVisible({ timeout: 60_000 })
  const href = await link.getAttribute('href')
  expect(href).toContain(metadata.uuid)
  await link.focus()
  await page.keyboard.press('Enter')
  await expect(reports.getByRole('heading', { name: metadata.course_title })).toBeVisible()
  await expect(reports.getByText('No independent evidence in this period.')).toBeVisible()
  await expect(reports.getByText('Supported practice: 2')).toBeVisible()
  await expect(reports.getByText('Completed activities updated in this period: 1')).toBeVisible()
  await expect(reports.getByText('Reviewed course releases completed in this period: 2', { exact: true })).toBeVisible()
  const reason = reports.getByLabel('Reason for review')
  const submit = reports.getByRole('button', { name: 'Send review request' })
  await expect(reason).toBeVisible()
  await reason.selectOption('evidence_error')
  await expect(reason).toHaveValue('evidence_error')
  await submit.click()
  await expect(reports.getByText('This report changed.', { exact: false })).toBeVisible()
  await reports.getByRole('button', { name: 'Reload report' }).click()
  await expect(reason).toBeVisible()
  await expect(reports.getByText('This report replaces version 3.')).toBeVisible()
  await expect(reason).toHaveValue('')
  await reason.selectOption('evidence_error')
  await expect(reason).toHaveValue('evidence_error')
  await submit.click()
  await expect(reports.getByRole('status')).toHaveText('Your review request was received.')
  expect(submissions).toBe(2)
  await page.reload()
  await expect(reports.getByText('Your review request was received.')).toBeVisible()
  await expect(reason.locator('option[value="evidence_error"]')).toBeDisabled()
  await reports.getByRole('link', { name: 'Back to reports' }).click()
  await expect(reports.getByText('Version 4 replaces version 3.', { exact: true })).toBeVisible()
  expect(await link.getAttribute('href')).toBe(href)
  await link.click()
  await expect(reports.getByText('Your review request was received.')).toBeVisible()
  const validReads = reads
  await page.clock.fastForward(30_000)
  await expect.poll(() => reads).toBeGreaterThan(validReads)
  await expect(reports.getByRole('status')).toHaveText('Your review request was received.')
  const priorReads = reads
  withdrawn = true
  await page.clock.fastForward(30_000)
  await expect(reports.getByText('This report is unavailable.')).toBeVisible({ timeout: 45_000 })
  expect(reads).toBeGreaterThan(priorReads)
  await expect(reports.getByText('Synthetic learner')).toHaveCount(0)
  await expect(reports.getByText('Reviewed course releases completed in this period: 2', { exact: true })).toHaveCount(0)
  await reports.getByRole('link', { name: 'Back to reports' }).click()
  await expect(reports.getByText('There are no progress reports available.')).toBeVisible()
  await expect(link).toHaveCount(0)
})

test('discard a pending private report across a shared browser account switch', async ({ page, context }) => {
  test.setTimeout(180_000)
  // Logout revokes every session for an account. Keep shared suite sessions
  // out of this scenario so subsequent learner tests remain authenticated.
  await context.clearCookies()
  const accountA = makeStudent('report-switch')
  const org = await getOrg()
  const adminToken = await login(ADMIN_EMAIL, ADMIN_PASSWORD)
  await createStudent(adminToken, org.id, {
    ...accountA, first_name: accountA.firstName, last_name: accountA.lastName,
  })
  const accountB = await getSessionSwitchStudent()
  const reportId = `report_${randomUUID()}`
  const privateTitle = 'Account A private measurement report'
  const api = '**/studytomy/adaptive/orgs/*/'
  const profile = (tab: typeof page) => tab.getByRole('button', { name: 'Profile', exact: true })
  async function verifyAccount(tab: typeof page, username: string, keepOpen = false) {
    // The header shows only an avatar. The account name is inside the menu.
    await expect(profile(tab)).toBeVisible({ timeout: 60_000 })
    await profile(tab).click()
    const menu = tab.getByRole('menu')
    await expect(menu.getByText(username, { exact: true })).toBeVisible()
    if (!keepOpen) {
      await tab.keyboard.press('Escape')
      await expect(menu).toBeHidden()
    }
  }
  let detailReads = 0
  let releaseDetail = () => {}
  const holdDetail = new Promise<void>(resolve => { releaseDetail = resolve })
  let detailFinished: Promise<void> | undefined
  await page.route(`${api}reports/${reportId}`, route => {
    detailReads += 1
    if (detailReads > 1) return route.fulfill({ status: 404, json: {} })
    detailFinished = holdDetail.then(async () => {
      // Logout can abort this request before the response is delivered.
      await route.fulfill({ json: {
        uuid: reportId, version: 1, course_title: privateTitle,
        curriculum_title: 'Maths', learner_name: 'Account A learner',
        period_from: '2026-10-01T00:00:00Z', period_to: '2026-11-01T00:00:00Z',
        evidence_cutoff: '2026-11-01T00:00:00Z', commentary: null,
        can_request_review: false, summary: { native_completions: 0, concepts: [] },
      } }).catch(() => {})
    })
    return detailFinished
  })
  const reportUrl = new URL(`/account/reports?report=${reportId}`, BASE_URL).href
  const controls = await context.newPage()
  await page.setViewportSize({ width: 1440, height: 900 })
  await controls.setViewportSize({ width: 1440, height: 900 })
  async function signIn(account: { email: string; password: string }) {
    await controls.goto(new URL('/login', BASE_URL).href, { waitUntil: 'domcontentloaded' })
    const email = controls.getByRole('textbox', { name: 'Email' })
    const password = controls.getByRole('textbox', { name: 'Password' })
    await expect(email).toBeVisible()
    await email.fill(account.email)
    await expect(email).toHaveValue(account.email)
    await password.fill(account.password)
    await expect(password).toHaveValue(/.+/)
    await controls.getByRole('button', { name: 'Sign in', exact: true }).click()
  }
  try {
    await signIn(accountA)
    await verifyAccount(controls, accountA.username)
    await page.goto(reportUrl, { waitUntil: 'domcontentloaded' })
    await expect.poll(() => detailReads, { timeout: 60_000 }).toBe(1)

    await verifyAccount(controls, accountA.username, true)
    const signOut = controls.getByRole('menuitem', { name: /sign out/i })
    await expect(signOut).toBeVisible()
    await signOut.click()
    await expect(controls.getByRole('link', { name: 'Sign in', exact: true }).first()).toBeVisible()
    await expect(profile(page)).toHaveCount(0)

    await signIn(accountB)
    await verifyAccount(controls, accountB.username)
    await verifyAccount(page, accountB.username)
    releaseDetail()
    await detailFinished
    await verifyAccount(page, accountB.username)
    await expect(page.getByText(privateTitle)).toHaveCount(0)

    await page.goto(reportUrl, { waitUntil: 'domcontentloaded' })
    await expect(page.getByText('This report is unavailable.')).toBeVisible({ timeout: 45_000 })
    expect(detailReads).toBeGreaterThan(1)
    await expect(page.getByText(privateTitle)).toHaveCount(0)
    const storedReport = await page.evaluate(id =>
      [localStorage, sessionStorage].some(store => Object.values(store).some(value => value.includes(id))),
    reportId)
    expect(storedReport).toBe(false)
  } finally {
    releaseDetail()
    await detailFinished
    await controls.close()
  }
})

test('learner reviews and withdraws a time-limited progress-report sharing choice', async ({ page }) => {
  const base = '**/studytomy/orgs/*/my-sharing-grants'
  const recipient = `user_${randomUUID()}`
  const grantUuid = `sharing_${randomUUID()}`
  let saved: { recipient_user_uuid: string; scope_codes: string[]; valid_to: string } | undefined
  let withdrawals = 0
  let withdrawalKey: string | undefined
  await page.route('**/studytomy/privacy/me', route => route.fulfill({ json: { learner_profile_protected: true } }))
  await page.route(`${base}/options`, route => route.fulfill({
    json: { scope_codes: ['adaptive_report_summary'] },
  }))
  await page.route(base, route => {
    if (route.request().method() === 'GET') return route.fulfill({ json: [] })
    expect(route.request().method()).toBe('POST')
    expect(route.request().headers()['idempotency-key']).toBeTruthy()
    const body = route.request().postDataJSON()
    expect(body.recipient_user_uuid).toBe(recipient)
    expect(body.scope_codes).toEqual(['adaptive_report_summary'])
    expect(Date.parse(body.valid_to)).toBeGreaterThan(Date.now())
    saved = body
    return route.fulfill({ status: 201, json: { ...body, grant_uuid: grantUuid, status: 'active', authority_version: 1 } })
  })
  await page.route(`${base}/${grantUuid}`, route => {
    expect(route.request().method()).toBe('DELETE')
    expect(route.request().postDataJSON()).toEqual({ expected_version: 1 })
    const key = route.request().headers()['idempotency-key']
    expect(key).toBeTruthy()
    if (withdrawals++ === 0) {
      withdrawalKey = key
      return route.abort('connectionreset')
    }
    expect(key).toBe(withdrawalKey)
    return route.fulfill({ json: { ...saved, grant_uuid: grantUuid, status: 'withdrawn', authority_version: 2 } })
  })
  await page.goto(new URL('/account/privacy', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  const sharing = page.getByRole('region', { name: 'Progress-report sharing' })
  await sharing.getByRole('button', { name: 'Manage sharing choices' }).click()
  await expect(sharing.getByRole('checkbox')).toHaveCount(0)
  await sharing.getByLabel('Recipient sharing reference').fill(recipient)
  const end = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 16)
  await sharing.getByLabel('Sharing ends (local time)').fill(end)
  await sharing.getByRole('button', { name: 'Review sharing', exact: true }).click()
  expect(saved).toBeUndefined()
  await expect(sharing.getByText(`Recipient ${recipient}`, { exact: true })).toBeVisible()
  await sharing.getByRole('button', { name: 'Confirm sharing', exact: true }).click()
  await expect(sharing.getByRole('status')).toHaveText('Sharing choice saved.')
  await sharing.getByRole('button', { name: 'Withdraw sharing' }).click()
  expect(withdrawals).toBe(0)
  const confirm = sharing.getByRole('button', { name: 'Confirm withdrawal' })
  await confirm.click()
  await expect(sharing.getByRole('alert')).toContainText('Unable to verify withdrawal')
  await confirm.click()
  await expect(sharing.getByRole('status')).toHaveText('Sharing withdrawn.')
  await expect(sharing.getByRole('button', { name: 'Withdraw sharing' })).toHaveCount(0)
})
