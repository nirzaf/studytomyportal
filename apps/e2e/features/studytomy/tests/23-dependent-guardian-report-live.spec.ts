import { randomUUID } from 'node:crypto'
import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Browser, BrowserContext, Page, Request, Response } from '@playwright/test'
import { test, expect } from '../../../core/fixtures'
import { blockNonLoopbackRequests } from '../../../core/browser-egress-guard'
import { isLoopbackUrl } from '../../../core/studytomyIdentity'
import { API_URL, BASE_URL } from '../../../core/instance'

const roles = ['learner', 'reporter', 'teacher', 'reviewer', 'guardian', 'pending'] as const
type Role = (typeof roles)[number]
type Fixture = {
  syntheticOnly: true
  orgSlug: string
  orgUuid: string
  learnerUuid: string
  courseUuid: string
  releaseUuid: string
  activityUuid?: string
  courseName: string
  chapterId: number
  pdfName: string
  prerequisiteLesson: string
  practiceLesson: string
  curriculumUuid: string
  diagnosticUuid: string
  conceptUuid: string
  relationshipUuid: string
  pendingRelationshipUuid: string
  authorityVersion: number
  relationshipEvidence: string
  states: Record<Role, string>
}

const api = new URL(API_URL)
const fixturePath = process.env.E2E_STUDYTOMY_GUARDIAN_REPORT_FIXTURE
const loopback = [new URL(BASE_URL), api].every(url =>
  url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  && !url.username && !url.password && !url.search && !url.hash)
const repository = realpathSync(fileURLToPath(new URL('../../../../../', import.meta.url)))

function privateFile(file: string): string {
  if (!path.isAbsolute(file)) throw new Error('Use absolute fixture and browser state paths.')
  const meta = lstatSync(file)
  const real = realpathSync(file)
  if (!meta.isFile() || (meta.mode & 0o077) !== 0 || (statSync(path.dirname(real)).mode & 0o077) !== 0
    || real.startsWith(repository + path.sep)) {
    throw new Error('Keep fixtures and browser states in an owner-only directory outside Git.')
  }
  return real
}

const fixture = fixturePath && loopback
  ? JSON.parse(readFileSync(privateFile(fixturePath), 'utf8')) as Fixture
  : undefined
if (fixture) {
  if (fixture.syntheticOnly !== true) throw new Error('Use a fresh synthetic guardian report fixture.')
  if (!Number.isInteger(fixture.chapterId) || fixture.chapterId < 1) {
    throw new Error('The fixture needs a synthetic chapter for a separate draft lesson.')
  }
  if (!fixture.prerequisiteLesson || !fixture.practiceLesson) {
    throw new Error('The release fixture needs a mapped prerequisite and practice lesson.')
  }
  for (const role of roles) fixture.states[role] = privateFile(fixture.states[role])
}
test.skip(!fixture, 'Requires a loopback stack with a fresh synthetic dependent guardian report fixture.')

async function authorization(context: BrowserContext) {
  const response = await context.request.get('/api/auth/refresh', { maxRedirects: 0 })
  expect(response.status()).toBe(200)
  const { access_token } = await response.json()
  expect(typeof access_token).toBe('string')
  return { Authorization: `Bearer ${access_token}` }
}

async function session(browser: Browser, role: Role, blockedHosts: string[]) {
  const context = await browser.newContext({
    baseURL: BASE_URL, storageState: fixture!.states[role], serviceWorkers: 'block',
  })
  await blockNonLoopbackRequests(context, blockedHosts)
  return context
}

function workspace(data: Fixture) {
  return `/orgs/${data.orgSlug}/dash/courses/course/${data.courseUuid.replace(/^course_/, '')}/adaptive`
}

function matchesLoopbackApiUrl(actualUrl: string, expectedUrl: string, query: 'exact' | 'present' = 'exact') {
  const actual = new URL(actualUrl)
  const expected = new URL(expectedUrl)
  return actual.protocol === 'http:' && expected.protocol === 'http:'
    && isLoopbackUrl(actualUrl) && isLoopbackUrl(expectedUrl)
    && actual.port === expected.port && actual.pathname === expected.pathname
    && (query === 'present' ? actual.search.length > 0 : actual.search === expected.search)
}

function matchesApiResponse(
  response: Response,
  expectedUrl: string,
  method?: string,
  query: 'exact' | 'present' = 'exact',
) {
  return matchesLoopbackApiUrl(response.url(), expectedUrl, query)
    && (!method || response.request().method() === method)
}

function matchesApiRequest(
  request: Request,
  expectedUrl: string,
  method?: string,
  query: 'exact' | 'present' = 'exact',
) {
  return matchesLoopbackApiUrl(request.url(), expectedUrl, query)
    && (!method || request.method() === method)
}

async function dismissWelcome(page: Page) {
  const heading = page.getByRole('heading', { name: 'Adaptive learning', exact: true })
  const welcome = page.getByRole('dialog').filter({
    has: page.getByRole('button', { name: /^get started$/i }),
  })
  await expect(welcome.or(heading).first()).toBeVisible()
  if (await welcome.isVisible()) await page.keyboard.press('Escape')
  await expect(heading).toBeVisible()
}

test('follows a study sequence, reassesses, and limits reports to the verified guardian', async ({ browser }) => {
  // This single browser journey crosses six roles, multiple page loads, and the API.
  // Keep the individual response/assertion timeouts bounded while allowing the
  // complete local PostgreSQL acceptance to finish on slower development hosts.
  test.setTimeout(360_000)
  const data = fixture!
  const blockedHosts: string[] = []
  const contexts: BrowserContext[] = []
  const scope = `${api.origin}${api.pathname.replace(/\/$/, '')}/studytomy`
  const family = `${scope}/orgs/${data.orgUuid}`
  const guardianPathsUrl = `${family}/my-guardian-study-paths?offset=0&limit=20`
  const adaptive = `${scope}/adaptive/orgs/${data.orgUuid}`
  const start = new Date().toISOString()
  const observation = 'Independent responses: 1 correct, 1 incorrect'
  const commentary = 'Synthetic teacher note for the review workspace.'
  const nextStep = 'Draw two equivalent fractions and compare their shaded areas.'
  const prerequisiteStep = 'Review how to divide a whole into equal parts.'

  async function open(role: Role) {
    const context = await session(browser, role, blockedHosts)
    contexts.push(context)
    return context
  }

  try {
    const guardian = await open('guardian')
    const guardianPage = await guardian.newPage()
    await guardianPage.goto('/account/privacy')
    const consent = guardianPage.getByRole('region', { name: 'Guardian Consent for Dependent Learners' })
    await expect(consent.getByLabel('Authorized dependent learner')).toHaveValue(data.learnerUuid)
    const learningTermsNotice = consent.locator('article').filter({
      has: guardianPage.getByRole('heading', { name: 'Learning terms', exact: true }),
    })
    await expect(learningTermsNotice).toHaveCount(1)
    const consentSaved = guardianPage.waitForResponse(response =>
      matchesApiResponse(response, `${family}/dependents/${data.learnerUuid}/consent-events`, 'POST'))
    await learningTermsNotice.getByRole('button', { name: 'Accept notice', exact: true }).click()
    expect((await consentSaved).status()).toBe(201)
    await expect(consent.getByText('Your choice was recorded.')).toBeVisible()

    const learner = await open('learner')
    const learnerPage = await learner.newPage()
    await learnerPage.goto('/account/learning')
    await learnerPage.getByRole('button', { name: data.courseName, exact: true }).click()
    const goals = learnerPage.getByRole('region', { name: 'Learning goals' })
    await expect(goals.getByText('Express a fraction as a decimal.', { exact: true })).toBeVisible()
    await expect(goals.getByText('Distinguish numerator and denominator.', { exact: true })).toBeVisible()
    await expect(learnerPage.getByText('First available lesson', { exact: true })).toBeVisible()
    await learnerPage.getByRole('button', { name: `Open ${data.pdfName} PDF` }).click()
    const diagnostic = learnerPage.getByRole('region', { name: 'Lesson diagnostic' })
    async function startDiagnostic() {
      const startButton = diagnostic.getByRole('button', { name: 'Start Fractions diagnostic' })
      await expect(startButton).toBeEnabled()
      const [response] = await Promise.all([
        learnerPage.waitForResponse(
          response => matchesApiResponse(response, `${adaptive}/me/diagnostic-attempts`, 'POST'),
          { timeout: 45_000 },
        ),
        startButton.click(),
      ])
      expect(response.status()).toBe(201)
      expect(await response.text()).not.toContain('private_answer')
      return await response.json()
    }
    const initialAttempt = await startDiagnostic()
    expect(initialAttempt).toMatchObject({ diagnostic_revision_uuid: data.diagnosticUuid })
    await diagnostic.getByRole('textbox', { name: 'Your answer' }).fill('0.25')
    await diagnostic.getByRole('button', { name: 'Save response' }).click()
    await expect(diagnostic.getByText('1 of 1 scored responses were correct.')).toBeVisible()
    await learnerPage.getByRole('button', { name: 'Concept progress' }).click()
    await expect(learnerPage.getByText('Independent question families: 1')).toBeVisible()
    await expect(learnerPage.getByText('More evidence needed')).toBeVisible()

    await diagnostic.getByRole('button', { name: 'View study sequence' }).click()
    const sequence = learnerPage.getByRole('region', { name: 'Study sequence' })
    const steps = sequence.getByRole('listitem')
    await expect(steps).toHaveCount(2)
    await expect(steps.first()).toContainText('Build a prerequisite skill')
    await expect(steps.last()).toContainText('More evidence needed')
    await steps.first().getByRole('button', { name: `Open ${data.prerequisiteLesson}` }).click()
    await expect(learnerPage.getByRole('heading', { name: data.prerequisiteLesson })).toBeVisible()
    await learnerPage.getByRole('button', { name: 'Back to lessons' }).click()
    await sequence.getByRole('button', { name: `Open ${data.practiceLesson}` }).click()
    await expect(learnerPage.getByRole('heading', { name: data.practiceLesson })).toBeVisible()

    await learnerPage.reload()
    await learnerPage.getByRole('button', { name: data.courseName, exact: true }).click()
    await expect(sequence.getByRole('listitem')).toHaveCount(2)
    await learnerPage.getByRole('button', { name: `${data.pdfName} PDF`, exact: true }).click()
    const nextAttempt = await startDiagnostic()
    expect(nextAttempt.current_item.question.prompt).not.toBe(initialAttempt.current_item.question.prompt)
    await diagnostic.getByRole('textbox', { name: 'Your answer' }).fill('0.1')
    await diagnostic.getByRole('button', { name: 'Save response' }).click()
    await expect(diagnostic.getByText('0 of 1 scored responses were correct.')).toBeVisible()
    await learnerPage.getByRole('button', { name: 'Concept progress' }).click()
    await expect(learnerPage.getByText('Independent question families: 2')).toBeVisible()

    // A completed timestamp period includes the response from this run.
    const teacher = await open('teacher')
    const draftResponse = await teacher.request.post(`${adaptive}/staff/learners/${data.learnerUuid}/reports`, {
      headers: await authorization(teacher), maxRedirects: 0,
      data: {
        operation_uuid: randomUUID(), curriculum_revision_uuid: data.curriculumUuid,
        period_from: start, period_to: new Date().toISOString(),
      },
    })
    expect(draftResponse.status()).toBe(201)
    const report = await draftResponse.json()
    expect(report).toMatchObject({
      status: 'draft',
      summary: { concepts: expect.arrayContaining([
        expect.objectContaining({ concept_uuid: data.conceptUuid, independent_correct: 1, independent_incorrect: 1 }),
      ]) },
    })

    const prerequisite = report.summary.concepts.find(
      (item: { concept_uuid: string }) => item.concept_uuid !== data.conceptUuid,
    )
    expect(prerequisite?.concept_uuid).toBeTruthy()

    const reporter = await open('reporter')
    const reporterPage = await reporter.newPage()
    const configResponse = reporterPage.waitForResponse(response =>
      matchesApiResponse(response, `${adaptive}/courses/${data.courseUuid}/configuration`, 'GET'))
    await reporterPage.goto(workspace(data))
    const config = await configResponse
    expect(config.status()).toBe(200)
    expect(await config.json()).toMatchObject({
      can_author: false, can_review: false, can_review_reports: true, can_view_topic_timeline: false,
      items: [], diagnostics: [], concepts: [], activities: [],
    })
    const toggle = reporterPage.getByText('Progress report review', { exact: true })
    await dismissWelcome(reporterPage)
    await toggle.click()
    const panel = toggle.locator('..')
    await panel.getByLabel('Curriculum revision').selectOption(data.curriculumUuid)
    const learnerOptionsPath = `${adaptive}/staff/courses/${data.courseUuid}/report-learners`
    const optionsQuery = new URLSearchParams({ curriculum_revision_uuid: data.curriculumUuid })
    const deniedPicker = await learner.request.get(`${learnerOptionsPath}?${optionsQuery}`, {
      headers: await authorization(learner), maxRedirects: 0,
    })
    expect([403, 404]).toContain(deniedPicker.status())
    expect(deniedPicker.headers()['cache-control']).toBe('private, no-store')
    const pickerResponse = reporterPage.waitForResponse(response =>
      matchesApiResponse(response, learnerOptionsPath, 'GET', 'present'))
    await panel.getByRole('button', { name: 'Find assigned learners' }).click()
    const picks = await pickerResponse
    expect(picks.status()).toBe(200)
    expect(picks.headers()['cache-control']).toBe('private, no-store')
    expect(await picks.json()).toEqual({
      items: [{ learner_uuid: data.learnerUuid, first_name: expect.any(String) }], next_offset: null,
    })
    await panel.getByRole('region', { name: 'Assigned learners' }).getByRole('button').click()
    await expect(panel.getByLabel('Learner reference')).toHaveValue(data.learnerUuid)
    await panel.getByRole('button', { name: 'Find reports' }).click()
    await panel.getByRole('button', { name: /Version 1.*Draft/i }).click()
    await expect(panel.getByText(observation)).toBeVisible()
    const invalidTarget = await reporter.request.put(`${adaptive}/staff/reports/${report.uuid}`, {
      headers: { ...await authorization(reporter), 'Idempotency-Key': randomUUID() }, maxRedirects: 0,
      data: { expected_version: 1, commentary, next_steps: [{
        concept_uuid: data.conceptUuid, action: nextStep,
        target: { release_uuid: data.releaseUuid, activity_uuid: `activity_${randomUUID()}` },
      }] },
    })
    expect(invalidTarget.status()).toBe(422)
    expect(await invalidTarget.json()).toMatchObject({ detail: { code: 'REPORT_NEXT_STEP_LESSON_INVALID' } })
    await panel.getByLabel('Reviewer commentary').fill(commentary)
    const suggestions = panel.getByRole('region', { name: 'Suggested learning actions' })
    await expect(suggestions.getByText('An independent response was incorrect in this period.')).toBeVisible()
    const action = panel.getByRole('textbox', { name: 'Learning action', exact: true })
    await expect(action).toHaveCount(0)
    await suggestions.getByRole('button', { name: /Add suggested action/ }).click()
    await expect(suggestions).toHaveCount(0)
    await expect(panel.getByRole('combobox', { name: /^Concept\b/ })).toHaveValue(data.conceptUuid)
    await expect(action).toHaveValue(
      'Review the error with a worked example, then solve a similar question independently.',
    )
    await action.fill(nextStep)
    const lessonSelect = panel.getByRole('combobox', { name: 'Linked lesson' })
    const target = await lessonSelect.getByRole('option').filter({ hasText: data.practiceLesson }).getAttribute('value')
    expect(target).toBeTruthy()
    await lessonSelect.selectOption(target!)
    await panel.getByRole('button', { name: 'Add next step', exact: true }).click()
    await panel.getByRole('combobox', { name: /^Concept\b/ }).nth(1).selectOption(prerequisite.concept_uuid)
    await action.nth(1).fill(prerequisiteStep)
    await panel.getByRole('button', { name: 'Move step 2 earlier' }).click()
    await expect(action.first()).toHaveValue(prerequisiteStep)
    await panel.getByRole('button', { name: 'Approve reviewed version' }).click()
    await expect(panel.getByRole('alert')).toHaveText('Save your commentary and next steps before approving this version.')
    await panel.getByRole('button', { name: 'Save report draft' }).click()
    await expect(panel.getByRole('heading', { name: /Version 2/ })).toBeVisible()
    await panel.getByRole('button', { name: 'Approve reviewed version' }).click()
    const recipients = reporterPage.waitForResponse(response =>
      matchesApiResponse(response, `${adaptive}/staff/reports/${report.uuid}/recipients`, 'GET', 'present'))
    await panel.getByRole('button', { name: 'Find authorized recipients' }).click()
    const recipientList = await recipients
    expect(recipientList.status()).toBe(200)
    expect(await recipientList.json()).toMatchObject({ items: [{ grant_uuid: data.relationshipUuid }] })
    const recipient = panel.getByRole('combobox', { name: /^Recipient\b/ })
    await expect(recipient.locator('option')).toHaveCount(2)
    await expect(recipient.locator(`option[value="${data.pendingRelationshipUuid}"]`)).toHaveCount(0)
    await recipient.selectOption(data.relationshipUuid)
    await panel.getByRole('button', { name: 'Preview recipient' }).click()
    const recipientView = panel.getByRole('heading', { name: 'Recipient view' })
    await expect(recipientView).toBeVisible()
    await expect(recipientView.locator('..').getByText(nextStep, { exact: true })).toHaveCount(0)
    const sequenceScope = new URLSearchParams({
      course_uuid: data.courseUuid, course_release_uuid: data.releaseUuid,
    })
    const unpublished = await learner.request.get(`${adaptive}/me/study-sequence?${sequenceScope}`, {
      headers: await authorization(learner), maxRedirects: 0,
    })
    expect(unpublished.status()).toBe(200)
    expect(await unpublished.text()).not.toContain(nextStep)
    const unpublishedGuardianPaths = await guardian.request.get(guardianPathsUrl, {
      headers: await authorization(guardian), maxRedirects: 0,
    })
    expect(unpublishedGuardianPaths.status()).toBe(200)
    expect(unpublishedGuardianPaths.headers()['cache-control']).toBe('private, no-store')
    expect(await unpublishedGuardianPaths.json()).toEqual({ items: [], next_offset: null })
    const published = reporterPage.waitForResponse(response =>
      matchesApiResponse(response, `${adaptive}/staff/reports/${report.uuid}/publish`, 'POST'))
    await panel.getByRole('button', { name: 'Publish to selected recipients (1)' }).click()
    const release = await published
    expect(release.status()).toBe(200)
    const receipt = await release.json()
    expect(receipt).toMatchObject({ status: 'published', recipient_count: 1 })
    await expect(panel.getByText('Awaiting learner acknowledgement', { exact: true })).toHaveCount(2)

    const guardianPathsResponse = await guardian.request.get(guardianPathsUrl, {
      headers: await authorization(guardian), maxRedirects: 0,
    })
    expect(guardianPathsResponse.status()).toBe(200)
    expect(guardianPathsResponse.headers()['cache-control']).toBe('private, no-store')
    const guardianPaths = await guardianPathsResponse.json()
    expect(guardianPaths).toMatchObject({
      items: [{
        report_uuid: report.uuid,
        report_version: receipt.version,
        learner_first_name: expect.any(String),
        course_title: data.courseName,
        steps: [
          { concept_title: expect.any(String), action: prerequisiteStep },
          { concept_title: expect.any(String), action: nextStep },
        ],
        email_status: 'not_available',
        can_request_email: false,
      }],
      next_offset: null,
    })
    const guardianStudyPath = guardianPaths.items[0]
    expect(Object.keys(guardianStudyPath).sort()).toEqual([
      'can_request_email', 'course_title', 'email_status', 'learner_first_name',
      'period_from', 'period_to', 'report_uuid', 'report_version', 'steps',
    ])
    expect(Object.keys(guardianStudyPath.steps[0]).sort()).toEqual(['action', 'concept_title'])
    const serializedGuardianStudyPath = JSON.stringify(guardianStudyPath)
    for (const privateValue of [
      observation, commentary, data.learnerUuid, data.practiceLesson, data.prerequisiteLesson,
    ]) {
      expect(serializedGuardianStudyPath).not.toContain(privateValue)
    }

    await guardianPage.goto('/account/family')
    await expect(guardianPage.getByRole('heading', { name: /Study steps for/ })).toBeVisible()
    await expect(guardianPage.getByText(data.courseName, { exact: true })).toBeVisible()
    await expect(guardianPage.getByText(prerequisiteStep, { exact: true })).toBeVisible()
    await expect(guardianPage.getByText(nextStep, { exact: true })).toBeVisible()
    await expect(guardianPage.getByRole('button', { name: 'Email me a sign-in link' })).toHaveCount(0)

    const actionPath = `${adaptive}/me/study-sequence/actions/${data.conceptUuid}/completion`
    const actionCommand = {
      course_uuid: data.courseUuid, course_release_uuid: data.releaseUuid,
      report_uuid: report.uuid, report_version: receipt.version,
    }
    const learnerHeaders = await authorization(learner)
    const staleAction = await learner.request.post(actionPath, {
      headers: learnerHeaders, data: { ...actionCommand, report_version: receipt.version - 1 }, maxRedirects: 0,
    })
    expect(staleAction.status()).toBe(404)
    const guardianAction = await guardian.request.post(actionPath, {
      headers: await authorization(guardian), data: actionCommand, maxRedirects: 0,
    })
    expect([403, 404]).toContain(guardianAction.status())

    await learnerPage.goto('/account/learning')
    await learnerPage.getByRole('button', { name: data.courseName, exact: true }).click()
    const reviewed = sequence.getByRole('heading', { name: 'Educator next steps' }).locator('..')
    await expect(reviewed.getByRole('listitem').first().getByText(prerequisiteStep, { exact: true })).toBeVisible()
    const appliedStep = reviewed.getByRole('listitem').nth(1)
    await expect(appliedStep.getByText(nextStep, { exact: true })).toBeVisible()
    await reviewed.getByRole('button', { name: `Open ${data.practiceLesson}` }).click()
    await expect(learnerPage.getByRole('heading', { name: data.practiceLesson, exact: true })).toBeVisible()
    await learnerPage.getByRole('button', { name: 'Back to lessons' }).click()
    const actionButton = appliedStep.getByRole('button', { name: 'Mark action done' })
    await expect(actionButton).toBeEnabled()
    const dispatched = learnerPage.waitForRequest(request => matchesApiRequest(request, actionPath, 'POST'))
    const acknowledged = learnerPage.waitForResponse(response => matchesApiResponse(response, actionPath, 'POST'), { timeout: 30_000 })
    await actionButton.click()
    await dispatched
    const parallelSave = learner.request.post(actionPath, { headers: learnerHeaders, data: actionCommand, maxRedirects: 0 })
    const writes = await Promise.all([acknowledged, parallelSave])
    for (const write of writes) {
      expect(write.status()).toBe(200)
      expect(write.headers()['cache-control']).toBe('private, no-store')
      expect(await write.json()).toEqual({
        report_uuid: report.uuid, report_version: receipt.version, concept_uuid: data.conceptUuid, acknowledged: true,
      })
    }
    await expect(reviewed.getByText('Action marked done')).toBeVisible()
    await learnerPage.reload()
    await learnerPage.getByRole('button', { name: data.courseName, exact: true }).click()
    await expect(reviewed.getByText('Action marked done')).toBeVisible()
    await expect(actionButton).toHaveCount(0)

    await reporterPage.goto(workspace(data))
    await dismissWelcome(reporterPage)
    await toggle.click()
    await panel.getByLabel('Report reference').fill(report.uuid)
    await panel.getByRole('button', { name: 'Open report' }).click()
    await expect(panel.getByText('Learner marked done', { exact: true })).toBeVisible()
    const refreshed = reporterPage.waitForResponse(response =>
      matchesApiResponse(response, `${adaptive}/staff/reports/${report.uuid}`, 'GET'))
    await panel.getByRole('button', { name: 'Refresh action progress' }).click()
    const followUp = await refreshed
    expect(followUp.status()).toBe(200)
    expect(await followUp.json()).toMatchObject({
      report: { uuid: report.uuid, version: receipt.version, digest: receipt.digest },
      study_action_acknowledgements: [data.conceptUuid],
    })
    await expect(panel.getByText('Learner marked done', { exact: true })).toBeVisible()

    await guardianPage.clock.install()
    await guardianPage.goto('/account/reports')
    await guardianPage.getByRole('link', { name: data.courseName }).click()
    await expect(guardianPage.getByText(observation)).toBeVisible()
    await expect(guardianPage.getByText(commentary)).toHaveCount(0)
    await expect(guardianPage.getByText(nextStep, { exact: true })).toHaveCount(0)
    await expect(guardianPage.getByText(prerequisiteStep, { exact: true })).toHaveCount(0)
    await expect(guardianPage.getByText('Learner marked done', { exact: true })).toHaveCount(0)
    await expect(guardianPage.getByRole('link', { name: /Open reviewed lesson/ })).toHaveCount(0)
    await learnerPage.goto('/account/reports')
    await learnerPage.getByRole('link', { name: data.courseName }).click()
    await expect(learnerPage.getByRole('region', { name: 'Your next steps' }).getByText(nextStep, { exact: true })).toBeVisible()
    const nextLesson = learnerPage.getByRole('link', { name: `Open reviewed lesson · ${data.practiceLesson}` })
    const opener = await nextLesson.getAttribute('href')
    expect(opener).toBeTruthy()
    const linkedTarget = new URL(opener!, BASE_URL)
    expect(linkedTarget.searchParams.get('course')).toBe(data.courseUuid)
    expect(linkedTarget.searchParams.get('release')).toBe(data.releaseUuid)
    expect(linkedTarget.searchParams.get('lesson')).toBeTruthy()
    expect(linkedTarget.searchParams.get('lesson')).toBe(target!.split('/')[1])
    await nextLesson.click()
    await expect(learnerPage.getByRole('heading', { name: data.practiceLesson, exact: true })).toBeVisible()
    const forwarded = await guardian.newPage()
    await forwarded.goto(linkedTarget.href)
    await expect(forwarded.getByText('Learning is unavailable for this account.')).toBeVisible()
    await forwarded.close()
    const reportUrl = `${adaptive}/reports/${report.uuid}`
    const reviewUrl = `${reportUrl}/review-requests`
    const guardianHeaders = await authorization(guardian)
    await expect(guardianPage.getByText(`Report version ${receipt.version}`, { exact: true })).toBeVisible()
    await guardianPage.getByLabel('Reason for review').selectOption('evidence_error')
    await guardianPage.getByRole('button', { name: 'Send review request' }).click()
    await expect(guardianPage.getByText('Your review request was received.')).toBeVisible()

    await panel.getByLabel('Reason for change').selectOption('evidence_corrected')
    await panel.getByRole('button', { name: 'Create replacement draft' }).click()
    await expect(panel.getByRole('heading', { name: `Version ${receipt.version + 1} · Current evidence` })).toBeVisible()
    const unavailableDraft = await guardian.request.get(reportUrl, { headers: guardianHeaders, maxRedirects: 0 })
    expect(unavailableDraft.status()).toBe(404)
    await guardianPage.clock.fastForward(30_000)
    await expect(guardianPage.getByText('This report is unavailable.')).toBeVisible()
    await expect(guardianPage.getByText(observation)).toHaveCount(0)
    await panel.getByLabel('Reviewer commentary').fill('Synthetic replacement after reviewing the evidence.')
    await panel.getByRole('button', { name: 'Save report draft' }).click()
    await expect(panel.getByRole('heading', { name: `Version ${receipt.version + 2} · Current evidence` })).toBeVisible()
    await panel.getByRole('button', { name: 'Approve reviewed version' }).click()
    await panel.getByRole('button', { name: 'Find authorized recipients' }).click()
    await expect(recipient.getByRole('option', { name: /Included in previous publication/ })).toHaveCount(1)
    await expect(recipient).toHaveValue('')
    await recipient.selectOption(data.relationshipUuid)
    await panel.getByRole('button', { name: 'Preview recipient' }).click()
    await expect(recipientView).toBeVisible()
    const replacementPublished = reporterPage.waitForResponse(response =>
      matchesApiResponse(response, `${adaptive}/staff/reports/${report.uuid}/publish`, 'POST'))
    await panel.getByRole('button', { name: 'Publish to selected recipients (1)' }).click()
    const replacement = await replacementPublished
    expect(replacement.status()).toBe(200)
    const replacementReceipt = await replacement.json()
    expect(replacementReceipt).toMatchObject({ version: receipt.version + 4, recipient_count: 1 })

    const staleReview = await guardian.request.post(reviewUrl, {
      headers: guardianHeaders, maxRedirects: 0, data: { expected_version: receipt.version, reason: 'evidence_error' },
    })
    expect(staleReview.status()).toBe(409)
    expect(await staleReview.json()).toMatchObject({ detail: { code: 'STALE_VERSION' } })
    await guardianPage.clock.fastForward(30_000)
    await expect(guardianPage.getByText(`Report version ${replacementReceipt.version}`, { exact: true })).toBeVisible()
    await expect(guardianPage.getByText(`This report replaces version ${receipt.version}.`)).toBeVisible()
    await expect(guardianPage.getByText('Your review request was received.')).toHaveCount(0)
    await guardianPage.getByLabel('Reason for review').selectOption('evidence_error')
    const newReview = guardianPage.waitForResponse(response => matchesApiResponse(response, reviewUrl, 'POST'))
    await guardianPage.getByRole('button', { name: 'Send review request' }).click()
    const newReviewReceipt = await newReview
    expect(newReviewReceipt.status()).toBe(200)
    expect(await newReviewReceipt.json()).toMatchObject({ report_version: replacementReceipt.version, status: 'received' })

    async function assertReportHidden(context: BrowserContext) {
      const headers = await authorization(context)
      const detail = await context.request.get(reportUrl, { headers, maxRedirects: 0 })
      expect(detail.status()).toBe(404)
      expect(detail.headers()['cache-control']).toBe('private, no-store')
      const list = await context.request.get(`${adaptive}/me/reports`, { headers, maxRedirects: 0 })
      expect(list.status()).toBe(200)
      expect(await list.json()).toMatchObject({ items: [] })
    }
    await assertReportHidden(await open('pending'))

    const reviewer = await open('reviewer')
    const access = await reviewer.request.post(
      `${family}/learners/${data.learnerUuid}/relationships/${data.relationshipUuid}/restrictions`, {
        headers: { ...await authorization(reviewer), 'Idempotency-Key': randomUUID() }, maxRedirects: 0,
        data: {
          action: 'revoke', expected_version: data.authorityVersion,
          evidence_reference: data.relationshipEvidence, reason_code: 'SYNTHETIC_LOCAL_ACCEPTANCE',
        },
      },
    )
    expect(access.status()).toBe(200)
    expect(await access.json()).toMatchObject({ status: 'revoked' })
    const revokedGuardianPaths = await guardian.request.get(guardianPathsUrl, {
      headers: await authorization(guardian), maxRedirects: 0,
    })
    expect(revokedGuardianPaths.status()).toBe(200)
    expect(revokedGuardianPaths.headers()['cache-control']).toBe('private, no-store')
    expect(await revokedGuardianPaths.json()).toEqual({ items: [], next_offset: null })
    await guardianPage.goto('/account/family')
    await expect(guardianPage.getByText('Family study steps appear here', { exact: false })).toBeVisible()
    await expect(guardianPage.getByText(nextStep, { exact: true })).toHaveCount(0)
    await expect(guardianPage.getByText(prerequisiteStep, { exact: true })).toHaveCount(0)
    await expect(guardianPage.getByRole('button', { name: 'Email me a sign-in link' })).toHaveCount(0)
    await guardianPage.clock.fastForward(30_000)
    await expect(guardianPage.getByText('This report is unavailable.')).toBeVisible()
    await expect(guardianPage.getByText(observation)).toHaveCount(0)
    await assertReportHidden(guardian)
    const deniedSequence = await learner.request.get(`${adaptive}/me/study-sequence?${sequenceScope}`, {
      headers: await authorization(learner), maxRedirects: 0,
    })
    expect([403, 404]).toContain(deniedSequence.status())
    expect(deniedSequence.headers()['cache-control']).toBe('private, no-store')
    expect(await deniedSequence.text()).not.toContain(data.practiceLesson)
    expect(await deniedSequence.text()).not.toContain(nextStep)
    const revokedAction = await learner.request.post(actionPath, {
      headers: await authorization(learner), data: actionCommand, maxRedirects: 0,
    })
    expect([403, 404]).toContain(revokedAction.status())
    const afterAuthorityLoss = await reporter.request.get(`${learnerOptionsPath}?${optionsQuery}`, {
      headers: await authorization(reporter), maxRedirects: 0,
    })
    expect(afterAuthorityLoss.status()).toBe(200)
    expect(await afterAuthorityLoss.json()).toEqual({ items: [], next_offset: null })
    const deniedFollowUp = await reporter.request.get(`${adaptive}/staff/reports/${report.uuid}`, {
      headers: await authorization(reporter), maxRedirects: 0,
    })
    expect(deniedFollowUp.status()).toBe(404)
    expect(await deniedFollowUp.text()).not.toContain('study_action_acknowledgements')
    await learnerPage.goto(linkedTarget.href)
    await expect(learnerPage.getByText('Learning is unavailable for this account.')).toBeVisible()
    await expect(goals).toHaveCount(0)
    expect(blockedHosts).toEqual([])
  } finally {
    await Promise.all(contexts.map(context => context.close()))
  }
})

test('repairs a stale curriculum mapping with one current editor after the save', async ({ browser }) => {
  const data = fixture!
  const blockedHosts: string[] = []
  const teacher = await session(browser, 'teacher', blockedHosts)
  const reviewer = await session(browser, 'reviewer', blockedHosts)
  const root = api.href.replace(/\/$/, '')
  const adaptive = `/studytomy/adaptive/orgs/${data.orgUuid}`
  const suffix = randomUUID().slice(0, 8)
  const subject = `Synthetic coverage ${suffix}`
  try {
    const headers = await authorization(teacher)
    async function write<T>(method: 'POST' | 'PUT', path: string, expected: number, body: object): Promise<T> {
      const result = await teacher.request.fetch(`${root}${path}`, {
        method, maxRedirects: 0, data: body, headers: { ...headers, 'Idempotency-Key': randomUUID() },
      })
      expect(result.status()).toBe(expected)
      return await result.json() as T
    }
    const activity = await write<{ activity_uuid: string; current_version: number }>('POST', '/activities/', 200, {
      chapter_id: data.chapterId, name: `Synthetic mapping lesson ${suffix}`,
      activity_type: 'TYPE_DYNAMIC', activity_sub_type: 'SUBTYPE_DYNAMIC_PAGE',
      content: { type: 'doc', content: [] },
    })
    const draft = await write<{ uuid: string; version: number }>('POST', `${adaptive}/curriculum-revisions`, 201, {
      curriculum_key: `synthetic-coverage-${suffix}`, owner_course_uuid: data.courseUuid,
      subject, level: 'Local', language: 'en',
      source_reference: 'SYNTHETIC/coverage-source', rights_reference: 'SYNTHETIC/coverage-rights',
    })
    const graph = await write<{ concepts: { code: string; uuid: string }[]; curriculum: { version: number } }>(
      'PUT', `${adaptive}/curriculum-revisions/${draft.uuid}/concepts`, 200, {
        expected_version: draft.version,
        concepts: [
          { code: 'fractions', title: 'Mapped fractions', objective: 'Recognize a fraction.', sequence: 0 },
          { code: 'decimals', title: 'Unmapped decimals', objective: 'Read a decimal.', sequence: 1 },
        ],
        prerequisites: [],
      },
    )
    const concept = graph.concepts.find(row => row.code === 'fractions')!
    const mappingPath = `${adaptive}/concepts/${concept.uuid}/activities`
    await write('PUT', mappingPath, 200, {
      expected_version: graph.curriculum.version, mappings: [{
        course_uuid: data.courseUuid, activity_uuid: activity.activity_uuid,
        activity_version: activity.current_version, usage: 'teach',
      }],
    })

    const reviewPage = await reviewer.newPage()
    await reviewPage.goto(workspace(data))
    await dismissWelcome(reviewPage)
    const openReview = reviewPage.getByRole('button', { name: new RegExp(`Open review ${subject}`) })
    const publish = reviewPage.getByRole('button', { name: 'Publish definition' })
    const current = reviewPage.getByText('1 of 2 concepts have a current lesson mapping.')
    await openReview.click()
    await expect(current).toBeVisible()
    await expect(reviewPage.getByText('No lesson mapping')).toBeVisible()

    await write('PUT', `/activities/${activity.activity_uuid}`, 200, { name: `Changed draft lesson ${suffix}` })
    await openReview.click()
    await expect(reviewPage.getByText('0 of 2 concepts have a current lesson mapping.')).toBeVisible()
    await expect(reviewPage.getByText('Lesson changed or unavailable')).toBeVisible()
    await expect(publish).toBeDisabled()

    const editorPage = await teacher.newPage()
    await editorPage.goto(workspace(data))
    await dismissWelcome(editorPage)
    const editor = editorPage.getByRole('heading', { name: 'Lesson mappings', exact: true })
    const form = editor.locator('..')
    const conceptSelect = form.getByRole('combobox', { name: /^Concept\b/ })
    await conceptSelect.selectOption(concept.uuid)
    const warning = form.getByText('Activity changed. Save a fresh mapping.', { exact: true })
    await expect(warning).toBeVisible()
    await form.getByRole('combobox', { name: /^Course activity\b/ }).selectOption(activity.activity_uuid)
    await form.getByRole('combobox', { name: /^Use\b/ }).selectOption('teach')
    const updated = editorPage.waitForResponse(response =>
      matchesApiResponse(response, `${root}${mappingPath}`, 'PUT'))
    await form.getByRole('button', { name: 'Save mapping' }).click()
    expect((await updated).status()).toBe(200)
    await expect(editorPage.getByRole('status').filter({ hasText: 'Curriculum draft saved.' })).toBeAttached()
    await expect(editor).toHaveCount(1)
    await conceptSelect.selectOption(concept.uuid)
    await expect(warning).toHaveCount(0)
    await openReview.click()
    await expect(current).toBeVisible()
    await expect(publish).toBeEnabled()
    await expect(editor).toHaveCount(1)
    expect(blockedHosts).toEqual([])
  } finally {
    await Promise.all([teacher.close(), reviewer.close()])
  }
})

test('adult submits and withdraws a guardian request without receiving report authority', async ({ browser }) => {
  test.setTimeout(90_000)
  const data = fixture!
  const blockedHosts: string[] = []
  const adult = await session(browser, 'reporter', blockedHosts)
  const reviewer = await session(browser, 'reviewer', blockedHosts)
  const family = `${api.origin}${api.pathname.replace(/\/$/, '')}/studytomy/orgs/${data.orgUuid}`
  const endpoint = `${family}/learners/${data.learnerUuid}/relationships`
  const evidence = `case_${randomUUID().replaceAll('-', '')}`
  try {
    const page = await adult.newPage()
    await page.goto('/account/privacy')
    const workspace = page.getByRole('region', { name: 'Guardian requests' })
    await workspace.getByRole('button', { name: 'Manage guardian requests' }).click()
    await expect(workspace).toHaveCount(1)
    await workspace.getByLabel('Learner reference', { exact: true }).fill(data.learnerUuid)
    await workspace.getByLabel('Evidence or case reference', { exact: true }).fill(evidence)
    await workspace.getByRole('checkbox', { name: 'Manage consent choices' }).check()
    await workspace.getByRole('checkbox', { name: 'Read shared progress-report summaries' }).check()
    await workspace.getByRole('button', { name: 'Review guardian request' }).click()
    await expect(workspace.getByRole('heading', { name: 'Confirm guardian request' })).toBeVisible()
    const submitted = page.waitForResponse(response => matchesApiResponse(response, endpoint, 'POST'),
      { timeout: 15_000 })
    await workspace.getByRole('button', { name: 'Submit guardian request' }).click()
    const saved = await submitted
    expect(saved.status()).toBe(202)
    expect(saved.headers()['cache-control']).toBe('private, no-store')
    const receipt = await saved.json()
    expect(receipt).toMatchObject({
      status: 'pending', approved_scopes: [], requested_scopes: ['consent_management', 'adaptive_report_summary'],
    })
    await expect(workspace.getByText('Guardian request submitted for review.')).toBeVisible()
    const review = await reviewer.request.get(`${endpoint}/${receipt.relationship_uuid}`, {
      headers: await authorization(reviewer),
    })
    expect(review.status()).toBe(200)
    expect(await review.json()).toMatchObject({ status: 'pending', request_evidence_reference: evidence })
    const adultAuthorization = await authorization(adult)
    const consent = await adult.request.get(`${family}/dependents/${data.learnerUuid}/consent-notices/learning_terms`, {
      headers: adultAuthorization,
    })
    expect(consent.status()).toBe(404)
    const recipientReports = await adult.request.get(
      `${api.origin}${api.pathname.replace(/\/$/, '')}/studytomy/adaptive/orgs/${data.orgUuid}/me/reports`,
      { headers: adultAuthorization },
    )
    expect(recipientReports.status()).toBe(200)
    expect((await recipientReports.json()).items).toEqual([])
    await workspace.getByRole('button', { name: 'Withdraw pending request' }).click()
    const withdrawalEvidence = workspace.getByLabel('Withdrawal evidence or case reference')
    await withdrawalEvidence.fill(evidence)
    const withdrawn = page.waitForResponse(response =>
      matchesApiResponse(response, `${endpoint}/${receipt.relationship_uuid}/withdrawals`, 'POST'), { timeout: 15_000 })
    await workspace.getByRole('button', { name: 'Confirm withdrawal' }).click()
    const closed = await withdrawn
    expect(closed.status()).toBe(200)
    expect(await closed.json()).toMatchObject({ status: 'withdrawn', approved_scopes: [] })
    await expect(workspace.getByText('Pending request withdrawn.')).toBeVisible()
    expect(blockedHosts).toEqual([])
  } finally {
    await adult.close()
    await reviewer.close()
  }
})
