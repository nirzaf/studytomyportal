import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect } from '../../../core/fixtures'
import { blockNonLoopbackRequests } from '../../../core/browser-egress-guard'
import { API_URL, BASE_URL } from '../../../core/instance'
import type { BrowserContext } from '@playwright/test'

type Fixture = {
  orgSlug: string
  orgUuid: string
  unrelatedOrgUuid: string
  learnerUuid: string
  learnerUserUuid: string
  adminUserUuid: string
  authorUserUuid: string
  reviewerUserUuid: string
  unrelatedTeacherUserUuid: string
  otherLearnerUserUuid: string
  otherOrgTeacherUserUuid: string
  courseUuid: string
  releaseUuid: string
  reviewUuid: string
  revisionSha256: string
  d16PolicyUuid: string
  curriculumRevisionUuid: string
  curriculumDigest: string
  conceptUuid: string
  rightsReference: string
  pdfSha256: string
  activityUuid: string
  consentEventUuid: string
  courseName: string
  pdfName: string
  pdfPage: number
  wrongAnswer: string
  recheckAnswer: string
  states: {
    learner: string
    admin: string
    author: string
    reviewer: string
    unrelatedTeacher: string
    otherLearner: string
    otherOrgTeacher: string
  }
}

const fixturePath = process.env.E2E_STUDYTOMY_TOPIC_CHECK_FIXTURE
const loopback = [BASE_URL, API_URL].every(value => {
  const url = new URL(value)
  return url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    && !url.username && !url.password && !url.search && !url.hash
})
const repository = realpathSync(fileURLToPath(new URL('../../../../../', import.meta.url)))
function privateFixtureFile(file: string): string {
  if (!path.isAbsolute(file)) throw new Error('Topic-check fixture paths must be absolute.')
  const meta = lstatSync(file)
  const real = realpathSync(file)
  if (!meta.isFile() || (meta.mode & 0o077) !== 0
    || (statSync(path.dirname(real)).mode & 0o077) !== 0
    || real.startsWith(repository + path.sep)) {
    throw new Error('Keep topic-check fixtures and browser states in an owner-only directory outside Git.')
  }
  return real
}
const fixture = fixturePath && loopback
  ? JSON.parse(readFileSync(privateFixtureFile(fixturePath), 'utf8')) as Fixture
  : undefined
if (fixture) {
  if (!fixture.learnerUserUuid || !fixture.adminUserUuid || !fixture.authorUserUuid || !fixture.reviewerUserUuid
    || !fixture.unrelatedTeacherUserUuid || !fixture.otherLearnerUserUuid || !fixture.otherOrgTeacherUserUuid) {
    throw new Error('The topic-check fixture must identify each signed-in learner, creator, reviewer and unrelated staff member.')
  }
  if (fixture.authorUserUuid === fixture.reviewerUserUuid) {
    throw new Error('The course creator and independent reviewer must be different users.')
  }
  if (!fixture.consentEventUuid || !fixture.d16PolicyUuid || !fixture.curriculumRevisionUuid
    || !fixture.conceptUuid || !fixture.rightsReference.startsWith('SYNTHETIC/')
    || !/^[0-9a-f]{64}$/.test(fixture.curriculumDigest)
    || !/^[0-9a-f]{64}$/.test(fixture.pdfSha256)
    || fixture.orgUuid === fixture.unrelatedOrgUuid
    || !/^course_review_[0-9a-f-]{36}$/.test(fixture.reviewUuid)
    || !/^[0-9a-f]{64}$/.test(fixture.revisionSha256)) {
    throw new Error('The topic-check fixture must identify its exact review digest, learner consent and a different organization.')
  }
  for (const role of ['learner', 'admin', 'author', 'reviewer', 'unrelatedTeacher', 'otherLearner', 'otherOrgTeacher'] as const) {
    fixture.states[role] = privateFixtureFile(fixture.states[role])
  }
}

test.skip(!fixture, 'Requires a loopback test stack and a fresh synthetic reviewed PDF topic-check fixture.')
test.use({ storageState: fixture?.states.learner, serviceWorkers: 'block' })

test('links PDF creator, review, release, learner retry, staff history, revocation and tenant denial', async ({ page, browser }) => {
  const data = fixture!
  const blockedHosts: string[] = []
  await blockNonLoopbackRequests(page.context(), blockedHosts)
  const root = new URL(API_URL)
  const path = root.pathname.replace(/\/$/, '') + '/studytomy/adaptive/orgs/' + encodeURIComponent(data.orgUuid)
  const topicPath = path + '/me/topic-check'
  const scope = new URLSearchParams({
    course_uuid: data.courseUuid, course_release_uuid: data.releaseUuid, activity_uuid: data.activityUuid,
  })
  const historyPath = path + '/staff/learners/' + encodeURIComponent(data.learnerUuid) + '/topic-check'
  const apiHref = (suffix: string) => new URL(root.pathname.replace(/\/$/, '') + suffix, root.origin).href
  const isTopic = (url: string) => {
    const parsed = new URL(url)
    return parsed.origin === root.origin && parsed.pathname === topicPath
  }

  async function bearerFor(context: BrowserContext, expectedUserUuid: string) {
    const refresh = await context.request.get(new URL('/api/auth/refresh', BASE_URL).href, { maxRedirects: 0 })
    expect(refresh.status()).toBe(200)
    const accessToken = (await refresh.json()).access_token
    expect(typeof accessToken).toBe('string')
    const headers = { Authorization: `Bearer ${accessToken}` }
    const session = await context.request.get(apiHref('/users/session'), { headers, maxRedirects: 0 })
    expect(session.status()).toBe(200)
    const identity = await session.json()
    expect(identity.user.user_uuid).toBe(expectedUserUuid)
    return { headers, identity }
  }

  // Link the persisted creator, independent reviewer, approved review and exact immutable release
  // through the real API before the learner opens this already provisioned synthetic lesson.
  const authorContext = await browser.newContext({ baseURL: BASE_URL, storageState: data.states.author, serviceWorkers: 'block' })
  const reviewerContext = await browser.newContext({ baseURL: BASE_URL, storageState: data.states.reviewer, serviceWorkers: 'block' })
  try {
    await blockNonLoopbackRequests(authorContext, blockedHosts)
    await blockNonLoopbackRequests(reviewerContext, blockedHosts)
    const author = await bearerFor(authorContext, data.authorUserUuid)
    const reviewer = await bearerFor(reviewerContext, data.reviewerUserUuid)
    expect(data.authorUserUuid).not.toBe(data.reviewerUserUuid)
    expect(author.identity.roles.some((role: { org?: { org_uuid?: string } }) => role.org?.org_uuid === data.orgUuid)).toBe(true)
    expect(reviewer.identity.roles.some((role: { org?: { org_uuid?: string } }) => role.org?.org_uuid === data.orgUuid)).toBe(true)

    const contributorsResponse = await authorContext.request.get(
      apiHref(`/courses/${encodeURIComponent(data.courseUuid)}/contributors`),
      { headers: author.headers, maxRedirects: 0 },
    )
    expect(contributorsResponse.status()).toBe(200)
    const contributors = await contributorsResponse.json()
    expect(contributors).toEqual(expect.arrayContaining([
      expect.objectContaining({
        authorship: 'creator',
        authorship_status: 'active',
        user: expect.objectContaining({ user_uuid: data.authorUserUuid }),
      }),
    ]))

    const candidateResponse = await reviewerContext.request.get(
      apiHref(`/studytomy/orgs/${encodeURIComponent(data.orgUuid)}/courses/${encodeURIComponent(data.courseUuid)}/content-review-candidate`),
      { headers: reviewer.headers, maxRedirects: 0 },
    )
    expect(candidateResponse.status()).toBe(200)
    const candidate = await candidateResponse.json()
    expect(candidate.current_review).toMatchObject({
      decision: 'approved',
      uuid: data.reviewUuid,
      revision_sha256: data.revisionSha256,
    })
    expect(candidate.revision_sha256).toBe(data.revisionSha256)

    const reviewPath = `/studytomy/orgs/${encodeURIComponent(data.orgUuid)}/courses/${encodeURIComponent(data.courseUuid)}`
      + `/content-review-decisions/${encodeURIComponent(candidate.current_review.uuid)}`
    const preflight = await reviewerContext.request.post(apiHref(`${reviewPath}/release-preflight`), {
      headers: reviewer.headers, maxRedirects: 0,
    })
    expect(preflight.status()).toBe(200)
    expect(await preflight.json()).toEqual({
      review_uuid: candidate.current_review.uuid,
      revision_sha256: candidate.revision_sha256,
    })
    const release = await reviewerContext.request.post(apiHref(`${reviewPath}/release`), {
      headers: reviewer.headers, maxRedirects: 0,
    })
    expect(release.status()).toBe(201)
    expect(await release.json()).toEqual({
      uuid: data.releaseUuid,
      review_uuid: candidate.current_review.uuid,
      revision_sha256: candidate.revision_sha256,
    })
  } finally {
    await Promise.all([authorContext.close(), reviewerContext.close()])
  }

  async function openPdf() {
    await page.getByRole('button', { name: data.courseName, exact: true }).click()
    const lesson = page.getByRole('button', { name: new RegExp(`^(Open )?${data.pdfName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} PDF$`) })
    await expect(lesson).toBeEnabled()
    await lesson.click()
    await expect(page.getByTitle(data.pdfName)).toBeVisible()
  }

  await page.goto('/account/learning')
  await openPdf()
  const check = page.getByRole('button', { name: 'Check answer', exact: true })
  const answer = page.getByRole('textbox', { name: 'Your answer', exact: true })
  await expect(answer).toBeVisible()
  let submitted = 0
  page.on('request', request => {
    if (isTopic(request.url()) && request.method() === 'POST') submitted += 1
  })
  await answer.fill(data.wrongAnswer)
  // Wait for the browser's asynchronous draft write before navigating away.
  const draftKey = JSON.stringify([data.orgUuid, data.learnerUserUuid, data.courseUuid, data.activityUuid])
  await expect.poll(() => page.evaluate(({ key, expected }) => new Promise<boolean>(resolve => {
    const open = indexedDB.open('studytomy-topic-drafts')
    open.onerror = () => resolve(false)
    open.onsuccess = () => {
      const db = open.result
      if (!db.objectStoreNames.contains('drafts')) {
        db.close()
        resolve(false)
        return
      }
      const record = db.transaction('drafts').objectStore('drafts').get(key)
      record.onsuccess = () => {
        db.close()
        resolve(record.result?.answer === expected)
      }
      record.onerror = () => { db.close(); resolve(false) }
    }
  }), { key: draftKey, expected: data.wrongAnswer })).toBe(true)
  await page.reload()
  await openPdf()
  await expect(answer).toHaveValue(data.wrongAnswer)
  expect(submitted).toBe(0)

  const initialPost = page.waitForResponse(response => isTopic(response.url()) && response.request().method() === 'POST')
  await check.click()
  const wrong = await initialPost
  expect(wrong.status()).toBe(200)
  const recheck = await wrong.json()
  expect(recheck).toMatchObject({ phase: 'recheck', outcome: 'incorrect', pdf_page: data.pdfPage })
  await expect(page.getByText(recheck.reteaching, { exact: true })).toBeVisible()

  const replay = await page.request.post(wrong.url(), {
    headers: { authorization: (await wrong.request().allHeaders()).authorization },
    data: wrong.request().postDataJSON(),
  })
  expect(replay.status()).toBe(200)
  expect(await replay.json()).toEqual(recheck)

  await page.reload()
  await openPdf()
  await expect(page.getByRole('heading', { name: 'Try a different fractions question' })).toBeVisible()
  await expect(page.getByText(recheck.reteaching, { exact: true })).toBeVisible()
  await answer.fill(data.recheckAnswer)
  await check.click()
  await expect(page.getByText(/Correct\. Topic check complete/)).toBeVisible()

  for (const role of ['admin', 'author'] as const) {
    const context = await browser.newContext({ baseURL: BASE_URL, storageState: data.states[role], serviceWorkers: 'block' })
    try {
      await blockNonLoopbackRequests(context, blockedHosts)
      const staff = await context.newPage()
      await staff.goto(`/orgs/${encodeURIComponent(data.orgSlug)}/dash/courses/course/${encodeURIComponent(data.courseUuid.replace(/^course_/, ''))}/adaptive`)
      const heading = staff.getByRole('heading', { name: 'Reviewed PDF topic check timeline' })
      const welcome = staff.getByRole('dialog').filter({
        has: staff.getByRole('button', { name: /^get started$/i }),
      })
      await expect(welcome.or(heading).first()).toBeVisible()
      if (await welcome.isVisible()) {
        await staff.keyboard.press('Escape')
        await expect(welcome).toBeHidden()
      }
      await expect(heading).toBeVisible()
      const timeline = heading.locator('..')
      await timeline.getByLabel('Learner reference').fill(data.learnerUuid)
      await timeline.getByLabel('Release reference').fill(data.releaseUuid)
      await timeline.getByLabel('Lesson reference').fill(data.activityUuid)
      await timeline.getByRole('button', { name: 'View timeline' }).click()
      await expect(timeline.getByRole('listitem')).toHaveCount(2)
      await expect(timeline.getByRole('listitem').nth(0)).toContainText('Initial check: incorrect')
      await expect(timeline.getByRole('listitem').nth(0)).toContainText(recheck.reteaching)
      await expect(timeline.getByRole('listitem').nth(1)).toContainText('Recheck: correct (assisted)')
    } finally {
      await context.close()
    }
  }

  for (const role of ['unrelatedTeacher', 'otherLearner', 'otherOrgTeacher'] as const) {
    const context = await browser.newContext({ baseURL: BASE_URL, storageState: data.states[role], serviceWorkers: 'block' })
    try {
      const expectedUserUuid = {
        unrelatedTeacher: data.unrelatedTeacherUserUuid,
        otherLearner: data.otherLearnerUserUuid,
        otherOrgTeacher: data.otherOrgTeacherUserUuid,
      }[role]
      const { headers, identity } = await bearerFor(context, expectedUserUuid)
      if (role === 'otherOrgTeacher') {
        const membershipUuids = identity.roles.map((membership: { org?: { org_uuid?: string } }) => membership.org?.org_uuid)
        expect(membershipUuids).toContain(data.unrelatedOrgUuid)
        expect(membershipUuids).not.toContain(data.orgUuid)
      }
      const response = await context.request.get(apiHref(`${historyPath}?${scope}`), { headers, maxRedirects: 0 })
      expect([403, 404]).toContain(response.status())
    } finally {
      await context.close()
    }
  }

  // Revoke the exact synthetic source right through the governed D-16 policy
  // workflow. The learner's consent remains accepted during this separate check.
  const adminContext = await browser.newContext({ baseURL: BASE_URL, storageState: data.states.admin, serviceWorkers: 'block' })
  const rightsReviewerContext = await browser.newContext({ baseURL: BASE_URL, storageState: data.states.reviewer, serviceWorkers: 'block' })
  try {
    await blockNonLoopbackRequests(adminContext, blockedHosts)
    await blockNonLoopbackRequests(rightsReviewerContext, blockedHosts)
    const admin = await bearerFor(adminContext, data.adminUserUuid)
    const rightsReviewer = await bearerFor(rightsReviewerContext, data.reviewerUserUuid)
    const workspacePath = `/studytomy/orgs/${encodeURIComponent(data.orgUuid)}/policy-workspace?limit=100`
    const beforeResponse = await rightsReviewerContext.request.get(apiHref(workspacePath), {
      headers: rightsReviewer.headers, maxRedirects: 0,
    })
    expect(beforeResponse.status()).toBe(200)
    const before = await beforeResponse.json()
    const currentD16 = before.policies.find((item: { policy_uuid: string }) => item.policy_uuid === data.d16PolicyUuid)
    expect(currentD16).toMatchObject({ policy_key: 'D-16', status: 'approved', policy_uuid: data.d16PolicyUuid })
    const rightsDecision = currentD16.body.decision_items.content_rights
    expect(rightsDecision.state).toBe('specified')
    const sourceRights = rightsDecision.value?.adaptive_curriculum_rights
    expect(Array.isArray(sourceRights)).toBe(true)
    expect(sourceRights).toContain(data.rightsReference)
    const practiceReviews = currentD16.body.decision_items.review_approvals.value?.lesson_visual_practice_reviews
    expect(Array.isArray(practiceReviews)).toBe(true)
    const exactReview = practiceReviews.find((item: Record<string, unknown>) =>
      item.curriculum_revision_uuid === data.curriculumRevisionUuid
      && item.course_uuid === data.courseUuid && item.activity_uuid === data.activityUuid
      && item.reviewer_user_uuid === data.reviewerUserUuid)
    expect(exactReview).toMatchObject({
      curriculum_revision_uuid: data.curriculumRevisionUuid,
      curriculum_digest: data.curriculumDigest,
      concept_uuid: data.conceptUuid,
      course_uuid: data.courseUuid,
      activity_uuid: data.activityUuid,
      rights_reference: data.rightsReference,
      reviewer_user_uuid: data.reviewerUserUuid,
      topic_check: {
        release_snapshot_sha256: data.revisionSha256,
        pdf_sha256: data.pdfSha256,
        pdf_page: data.pdfPage,
      },
    })

    const learner = await bearerFor(page.context(), data.learnerUserUuid)
    const consentPath = `/studytomy/orgs/${encodeURIComponent(data.orgUuid)}/learners/me/consent-events`
    const consentBefore = await page.request.get(apiHref(consentPath), { headers: learner.headers, maxRedirects: 0 })
    expect(consentBefore.status()).toBe(200)
    expect(await consentBefore.json()).toEqual(expect.arrayContaining([
      expect.objectContaining({
        event_uuid: data.consentEventUuid,
        purpose: 'ai_assistance',
        choice: 'accept',
        scope_codes: expect.arrayContaining(['lesson_visual_practice']),
      }),
    ]))

    const revisedBody = structuredClone(currentD16.body)
    const revisedRights = revisedBody.decision_items.content_rights
    const retainedRights = (sourceRights as string[]).filter((reference) => reference !== data.rightsReference)
    if (retainedRights.length > 0) {
      revisedRights.value.adaptive_curriculum_rights = retainedRights
    } else {
      delete revisedRights.value.adaptive_curriculum_rights
      if (Object.keys(revisedRights.value).length === 0) {
        revisedRights.state = 'not_applicable'
        delete revisedRights.value
        revisedRights.rationale = 'Synthetic fixture no longer grants the exact curriculum source right.'
        revisedRights.evidence_reference = 'SYNTHETIC/STUDY-13/source-right-withdrawal'
      }
    }
    const proposal = await adminContext.request.post(apiHref(`/studytomy/orgs/${encodeURIComponent(data.orgUuid)}/policies`), {
      headers: { ...admin.headers, 'Idempotency-Key': `study13-source-right-proposal-${data.d16PolicyUuid}` },
      data: {
        policy_key: 'D-16',
        body: revisedBody,
        evidence_reference: 'SYNTHETIC/STUDY-13/exact-source-right-withdrawal',
        effective_from: new Date().toISOString(),
        effective_to: currentD16.effective_to,
        supersedes_policy_uuid: data.d16PolicyUuid,
      },
      maxRedirects: 0,
    })
    expect(proposal.status()).toBe(201)
    const draft = await proposal.json()
    expect(draft).toMatchObject({ policy_key: 'D-16', status: 'draft', supersedes_policy_uuid: data.d16PolicyUuid })
    const approval = await rightsReviewerContext.request.post(
      apiHref(`/studytomy/orgs/${encodeURIComponent(data.orgUuid)}/policies/${encodeURIComponent(draft.policy_uuid)}/approvals`),
      {
        headers: { ...rightsReviewer.headers, 'Idempotency-Key': `study13-source-right-approval-${draft.policy_uuid}` },
        data: {
          responsibility: 'education',
          evidence_reference: 'SYNTHETIC/STUDY-13/exact-source-right-withdrawal-review',
          rationale: 'Distinct synthetic reviewer confirms this isolated fixture no longer grants the exact source right.',
        },
        maxRedirects: 0,
      },
    )
    expect(approval.status()).toBe(200)
    expect(await approval.json()).toMatchObject({
      policy_uuid: draft.policy_uuid,
      policy_key: 'D-16',
      status: 'approved',
      supersedes_policy_uuid: data.d16PolicyUuid,
      approvals: [expect.objectContaining({
        responsibility: 'education', approver_user_uuid: data.reviewerUserUuid,
      })],
    })
    const afterResponse = await rightsReviewerContext.request.get(apiHref(workspacePath), {
      headers: rightsReviewer.headers, maxRedirects: 0,
    })
    expect(afterResponse.status()).toBe(200)
    const after = await afterResponse.json()
    expect(after.policies).toEqual(expect.arrayContaining([
      expect.objectContaining({ policy_uuid: data.d16PolicyUuid, status: 'superseded' }),
      expect.objectContaining({ policy_uuid: draft.policy_uuid, status: 'approved' }),
    ]))
    const revisedRightsValue = after.policies.find((item: { policy_uuid: string }) => item.policy_uuid === draft.policy_uuid)
      .body.decision_items.content_rights.value?.adaptive_curriculum_rights
    expect(revisedRightsValue ?? []).not.toContain(data.rightsReference)

    const revokedRead = await page.request.get(apiHref(`${topicPath}?${scope}`), {
      headers: learner.headers, maxRedirects: 0,
    })
    expect(revokedRead.status()).toBe(409)
    expect((await revokedRead.json()).detail.code).toBe('POLICY_NOT_APPROVED')
    const consentAfter = await page.request.get(apiHref(consentPath), { headers: learner.headers, maxRedirects: 0 })
    expect(consentAfter.status()).toBe(200)
    const eventsAfter = await consentAfter.json()
    expect(eventsAfter).toEqual(expect.arrayContaining([
      expect.objectContaining({ event_uuid: data.consentEventUuid, purpose: 'ai_assistance', choice: 'accept' }),
    ]))
    expect(eventsAfter).not.toEqual(expect.arrayContaining([
      expect.objectContaining({ withdraws_event_uuid: data.consentEventUuid }),
    ]))
  } finally {
    await Promise.all([adminContext.close(), rightsReviewerContext.close()])
  }
  expect(blockedHosts).toEqual([])
})
