import { randomUUID } from 'node:crypto'
import { getOrg } from '../../../core/client'
import { test, expect } from '../../../core/fixtures'
import { API_URL, BASE_URL } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ storageState: STUDENT_STATE, viewport: { width: 390, height: 844 } })
test.skip(
  ![BASE_URL, API_URL].every(url => ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname)),
  'Requires a loopback instance and synthetic learner session.',
)

test('my learning lists mixed release formats and activates first use before opening a PDF', async ({ page }) => {
  const { org_uuid: orgUuid } = await getOrg()
  const courseUuid = `course_${randomUUID()}`
  const releaseUuid = randomUUID()
  const textUuid = `activity_${randomUUID()}`
  const pdfUuid = `activity_${randomUUID()}`
  const videoUuid = `activity_${randomUUID()}`
  const unsupportedUuid = `activity_${randomUUID()}`
  const base = `**/studytomy/orgs/${orgUuid}/learning`
  const release = { course_uuid: courseUuid, release_uuid: releaseUuid, name: 'Synthetic mixed release' }
  const olderRelease = { ...release, release_uuid: randomUUID() }
  let activated = false
  let completionAttempts = 0
  let actionAttempts = 0
  const availableAction = {
    concept_uuid: `concept_${randomUUID()}`, concept_title: 'Equal parts',
    action: 'Draw two equal parts.', report_uuid: `report_${randomUUID()}`, report_version: 2,
    lesson: null, can_acknowledge: true,
  }
  const unavailableAction = {
    ...availableAction, concept_uuid: `concept_${randomUUID()}`, concept_title: 'Equivalent fractions',
    action: 'Review the linked lesson.', can_acknowledge: false,
  }
  await page.route(`**/adaptive/orgs/${orgUuid}/me/study-sequence?*`, route => route.fulfill({
    json: {
      status: 'awaiting_diagnostic', steps: [],
      reviewed_steps: [
        { ...availableAction, acknowledged: actionAttempts === 2 },
        { ...unavailableAction, acknowledged: false },
      ],
    },
  }))
  await page.route(`**/adaptive/orgs/${orgUuid}/me/study-sequence/actions/${availableAction.concept_uuid}/completion`, route => {
    expect(route.request().postDataJSON()).toEqual({
      course_uuid: courseUuid, course_release_uuid: releaseUuid,
      report_uuid: availableAction.report_uuid, report_version: availableAction.report_version,
    })
    if (++actionAttempts === 1) return route.fulfill({ status: 503, json: { detail: 'Try again.' } })
    return route.fulfill({ json: {
      report_uuid: availableAction.report_uuid, report_version: availableAction.report_version,
      concept_uuid: availableAction.concept_uuid, acknowledged: true,
    } })
  })

  await page.route(`${base}/releases`, route => route.fulfill({ json: { releases: [olderRelease, release], next_cursor: null } }))
  await page.route(`${base}/courses/${courseUuid}/releases/${releaseUuid}/lessons`, route => route.fulfill({
    json: {
      requires_first_use: !activated,
      lessons: [
        { activity_uuid: textUuid, name: 'Reading', position: 1, format: 'text', media_type: null, available: true, unavailable_reason: null },
        { activity_uuid: pdfUuid, name: 'Reviewed PDF', position: 2, format: 'pdf', media_type: 'application/pdf', available: true, unavailable_reason: null,
          completion: { activity_uuid: pdfUuid, activity_completed: completionAttempts === 2, course_completed: completionAttempts === 2 } },
        { activity_uuid: videoUuid, name: 'Reviewed video', position: 3, format: 'video', media_type: 'video/mp4', available: false, unavailable_reason: 'captions_or_text_alternative_not_retained' },
        { activity_uuid: unsupportedUuid, name: 'Unsupported audio', position: 4, format: 'unsupported', media_type: null, available: false, unavailable_reason: 'unsupported_release_format' },
      ],
    },
  }))
  await page.route(`**/activities/${pdfUuid}/media/open`, async route => {
    const request = route.request()
    expect(request.method()).toBe('POST')
    expect(request.headers().range).toBe('bytes=0-0')
    activated = true
    await route.fulfill({
      status: 206,
      headers: { 'content-range': 'bytes 0-0/1', 'content-type': 'application/pdf' },
      body: '%',
    })
  })
  await page.route(`${base}/courses/${courseUuid}/releases/${releaseUuid}/lessons/${pdfUuid}/completion`, async route => {
    expect(route.request().method()).toBe('POST')
    completionAttempts += 1
    if (completionAttempts === 1) {
      await route.fulfill({ status: 404, json: { detail: 'Course release unavailable.' } })
    } else {
      await route.fulfill({ json: { activity_uuid: pdfUuid, activity_completed: true, course_completed: true } })
    }
  })

  await page.goto(new URL('/account/learning', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
  const course = page.getByRole('button', { name: `${release.name} Release ${releaseUuid}`, exact: true })
  await expect(page.getByRole('button', { name: `${release.name} Release ${olderRelease.release_uuid}`, exact: true })).toBeVisible()
  await expect(course).toBeVisible({ timeout: 60_000 })
  await course.click()

  await expect(page.getByText('Opening a lesson starts your access period.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Reading Text/ })).toBeEnabled()
  await expect(page.getByRole('button', { name: /Open Reviewed PDF PDF/ })).toHaveAccessibleDescription('Completion pending')
  await expect(page.getByRole('button', { name: /Reviewed video Video/ })).toBeDisabled()
  await expect(page.getByText(/Video is unavailable until captions or an approved accessible alternative/)).toBeVisible()
  await expect(page.getByRole('button', { name: /Unsupported audio Unsupported/ })).toBeDisabled()

  const mediaPath = `/studytomy/orgs/${orgUuid}/learning/courses/${courseUuid}/releases/${releaseUuid}/activities/${pdfUuid}/media`
  const mediaResponse = page.waitForResponse(response =>
    response.request().method() === 'GET' && new URL(response.url()).pathname.endsWith(mediaPath),
  )
  await page.getByRole('button', { name: /Open Reviewed PDF PDF/ }).click()
  await expect(page.getByTitle('Reviewed PDF')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Refresh document access' })).toBeVisible()
  const frameUrl = await page.getByTitle('Reviewed PDF').getAttribute('src')
  expect(frameUrl).toContain(mediaPath)
  expect(frameUrl).not.toContain('token=')
  // The release list is intercepted, but this frame request reaches the API.
  // The signed-in learner gets 404 because the fixture release is not stored.
  const missingRelease = await mediaResponse
  expect(missingRelease.status()).toBe(404)
  expect(await missingRelease.json()).toMatchObject({ detail: 'Course release unavailable.' })

  const complete = page.getByRole('button', { name: 'Mark lesson complete' })
  await complete.click()
  await expect(page.getByText('Completion could not be saved. Load the lesson media and try again.')).toBeVisible()
  await complete.click()
  await expect(page.getByText('Course completed.', { exact: true })).toBeVisible()
  await expect(complete).toHaveCount(0)

  await page.getByRole('button', { name: 'Back to lessons' }).click()
  await expect(page.getByRole('button', { name: 'Reviewed PDF PDF', exact: true })).toHaveAccessibleDescription('Completed')
  await expect(page.getByText('Course completed.', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /Reading Text/ })).toHaveAccessibleDescription('')
  await expect(page.getByText('Opening a lesson starts your access period.')).toHaveCount(0)
  const sequence = page.getByRole('region', { name: 'Study sequence' })
  await expect(sequence.getByText('The linked lesson is currently unavailable.')).toBeVisible()
  const acknowledge = sequence.getByRole('button', { name: 'Mark action done' })
  await expect(acknowledge).toHaveCount(1)
  await acknowledge.click()
  await expect(sequence.getByRole('alert')).toHaveText('The action could not be saved. Try again.')
  await acknowledge.click()
  await expect(sequence.getByRole('status')).toHaveText('Action marked done')
  await expect(acknowledge).toHaveCount(0)
})

test('my learning rechecks an assessment deadline and recovers from refresh failures', async ({ page }) => {
  const { org_uuid: orgUuid } = await getOrg()
  const release = {
    course_uuid: `course_${randomUUID()}`, release_uuid: randomUUID(), name: 'Synthetic timed release',
  }
  const activityUuid = `activity_${randomUUID()}`
  const base = `**/studytomy/orgs/${orgUuid}/learning`
  const indexUrl = `${base}/courses/${release.course_uuid}/releases/${release.release_uuid}/lessons`
  await page.route(`${base}/releases`, route => route.fulfill({ json: { releases: [release], next_cursor: null } }))

  let state: 'in_progress' | 'closed' | 503 | 404 = 'in_progress'
  let deadline = ''
  await page.route(indexUrl, route => {
    expect(route.request().method()).toBe('GET')
    if (typeof state === 'number') return route.fulfill({ status: state, json: { detail: 'Course unavailable.' } })
    return route.fulfill({ json: {
      requires_first_use: false, lessons: [],
      assessments: [{
        activity_uuid: activityUuid, title: 'Timed assessment', availability: state,
        deadline, deadline_kind: 'attempt',
      }],
    } })
  })

  await page.goto(new URL('/account/learning', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
  const course = page.getByRole('button', { name: release.name, exact: true })
  await expect(course).toBeVisible({ timeout: 60_000 })
  const start = Date.now()
  await page.clock.install({ time: start })
  deadline = new Date(start + 30_000).toISOString()
  await course.click()
  const assessment = page.getByRole('button', { name: 'Open Timed assessment', exact: true })
  const refresh = page.getByRole('button', { name: 'Refresh assessment status', exact: true })
  await expect(assessment).toHaveAccessibleDescription('In progress')

  state = 'closed'
  await page.clock.fastForward(31_000)
  await expect(assessment).toHaveAccessibleDescription('Submission closed')

  state = 503
  await refresh.click()
  await expect(page.getByText('Assessment status could not be refreshed. Showing the last known status.')).toBeVisible()
  await expect(assessment).toHaveAccessibleDescription('Submission closed')
  await expect(refresh).toBeEnabled()

  state = 'in_progress'
  deadline = new Date(start + 90_000).toISOString()
  await refresh.click()
  await expect(assessment).toHaveAccessibleDescription('In progress')
  await expect(page.getByText('Assessment status could not be refreshed. Showing the last known status.')).toHaveCount(0)

  state = 404
  await refresh.click()
  await expect(assessment).toHaveCount(0)
  await expect(refresh).toHaveCount(0)
})

test('a late corrected grade response leaves the learner on the course they returned to', async ({ page }) => {
  const { org_uuid: orgUuid } = await getOrg()
  const release = { course_uuid: `course_${randomUUID()}`, release_uuid: randomUUID(), name: 'Review course' }
  const activityUuid = `activity_${randomUUID()}`
  const assignmentUuid = `assignment_${randomUUID()}`
  const submissionUuid = `assignmentusersubmission_${randomUUID()}`
  const base = `**/studytomy/orgs/${orgUuid}/learning`
  const releaseUrl = `${base}/courses/${release.course_uuid}/releases/${release.release_uuid}`
  const attemptUrl = `${releaseUrl}/assignments/${activityUuid}`
  const original = {
    ...release, activity_uuid: activityUuid, assignment_uuid: assignmentUuid, submission_uuid: submissionUuid,
    name: 'Reviewed work', title: 'Reviewed work', description: '', due_date: null, grading_type: 'NUMERIC',
    submission_status: 'GRADED', grade: 6, max_grade: 10, overall_feedback: null, attempt_number: 1,
    accepted_file_formats: [], manual_review_note: '', tasks: [], result_uuid: randomUUID(),
  }
  const corrected = { ...original, grade: 8, grade_before_review: 6, grade_corrected_by_review: true, result_uuid: randomUUID() }
  let published = original
  let releaseGrade!: () => void
  const heldGrade = new Promise<void>(resolve => { releaseGrade = resolve })
  const isGradeRead = (url: string, method: string) => new URL(url).pathname.endsWith(
    `/releases/${release.release_uuid}/assignments/${activityUuid}`,
  ) && method === 'GET'
  await page.route(`${base}/releases`, route => route.fulfill({ json: { releases: [release], next_cursor: null } }))
  await page.route(`${releaseUrl}/lessons`, route => route.fulfill({ json: {
    requires_first_use: false, lessons: [],
    assessments: [{
      activity_uuid: activityUuid, title: original.title, submission_status: 'graded',
      published_result: { score_points: published.grade, maximum_points: 10, corrected_by_review: published === corrected },
    }],
  } }))
  await page.route(`${attemptUrl}/open`, route => route.fulfill({ json: published }))
  await page.route(attemptUrl, async route => {
    await heldGrade
    await route.fulfill({ json: corrected })
  })
  await page.route(`**/submissions/${submissionUuid}/appeals`, route => route.fulfill({ json: {
    can_request_review: false, receipt: {
      status: 'result_corrected', appealed_result_uuid: original.result_uuid, result_uuid: corrected.result_uuid,
    },
  } }))

  await page.goto(new URL('/account/learning', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
  await page.getByRole('button', { name: release.name, exact: true }).click({ timeout: 60_000 })
  const assessment = page.getByRole('button', { name: 'Open Reviewed work', exact: true })
  await expect(assessment).toHaveAccessibleDescription('Graded · 6 / 10')
  await assessment.click()
  const gradeRequested = page.waitForRequest(request => isGradeRead(request.url(), request.method()))
  await page.getByRole('button', { name: 'Load updated grade', exact: true }).click()
  await gradeRequested
  published = corrected
  await page.getByRole('button', { name: 'Back to course', exact: true }).click()
  await expect(assessment).toHaveAccessibleDescription('Graded · 8 / 10 · Corrected after review')
  const received = page.waitForResponse(response => isGradeRead(response.url(), response.request().method()))
  releaseGrade()
  expect(await (await received).finished()).toBeNull()
  await page.evaluate(() => new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  }))
  await expect(assessment).toHaveAccessibleDescription('Graded · 8 / 10 · Corrected after review')
  await assessment.click()
  await expect(page.getByText('Grade:', { exact: true }).locator('..')).toContainText('8 / 10')
})

test('a learner can recheck scheduled access and open the course from access history', async ({ page }) => {
  const { org_uuid: orgUuid } = await getOrg()
  const release = { course_uuid: `course_${randomUUID()}`, release_uuid: randomUUID(), name: 'Scheduled course' }
  const base = `**/studytomy/orgs/${orgUuid}/learning`
  const releaseUrl = `${base}/courses/${release.course_uuid}/releases/${release.release_uuid}`
  let status = 'scheduled'
  let accessFailure = 0
  await page.route(`${base}/releases`, route => route.fulfill({ json: { releases: [], next_cursor: null } }))
  await page.route(`${base}/access-history`, route => route.fulfill({ json: { releases: [release], next_cursor: null } }))
  await page.route(`${releaseUrl}/access-history`, route => accessFailure
    ? route.fulfill({ status: accessFailure, json: { detail: 'Access unavailable.' } })
    : route.fulfill({ json: {
    ...release, status, start_basis: 'fixed_period', starts_at: '2026-12-04T00:00:00Z',
    ends_at: '2026-12-11T00:00:00Z', duration_days: 7,
  } }))
  await page.route(`${releaseUrl}/lessons`, route => route.fulfill({ json: {
    requires_first_use: false, lessons: [{
      activity_uuid: `activity_${randomUUID()}`, name: 'Reviewed reading', position: 1,
      format: 'text', media_type: null, available: true, unavailable_reason: null,
    }],
  } }))

  await page.goto(new URL('/account/learning', BASE_URL).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
  await page.getByRole('button', { name: 'Access history', exact: true }).click({ timeout: 60_000 })
  await page.getByRole('button', { name: release.name, exact: true }).click()
  await expect(page.getByText('Scheduled', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open course', exact: true })).toHaveCount(0)
  const refreshAccess = page.getByRole('button', { name: 'Refresh access status', exact: true })
  await expect(refreshAccess).toBeVisible()
  accessFailure = 503
  await refreshAccess.click()
  await expect(page.getByText('Access status could not be refreshed. Showing the last known status.')).toBeVisible()
  await expect(page.getByText('Scheduled', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Open course', exact: true })).toHaveCount(0)
  accessFailure = 0
  status = 'active'
  await refreshAccess.click()
  await expect(page.getByText('Active', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Open course', exact: true }).click()
  await expect(page.getByRole('button', { name: /Reviewed reading Text/ })).toBeVisible()
  await page.getByRole('button', { name: 'Back to my learning', exact: true }).click()
  status = 'scheduled'
  await page.getByRole('button', { name: 'Access history', exact: true }).click()
  await page.getByRole('button', { name: release.name, exact: true }).click()
  accessFailure = 404
  await refreshAccess.click()
  await expect(page.getByText('Learning is unavailable for this account.', { exact: true })).toBeVisible()
  await expect(page.getByText('Scheduled', { exact: true })).toHaveCount(0)
  await expect(refreshAccess).toHaveCount(0)
})

test('returns to a timed assessment with the saved answer and current access', async ({ page }) => {
  const { org_uuid: orgUuid } = await getOrg()
  const release = { course_uuid: `course_${randomUUID()}`, release_uuid: randomUUID(), name: 'Timed assessment course' }
  const activityUuid = `activity_${randomUUID()}`
  const base = `**/studytomy/orgs/${orgUuid}/learning`
  const releaseUrl = `${base}/courses/${release.course_uuid}/releases/${release.release_uuid}`
  const assignmentUrl = `${releaseUrl}/assignments/${activityUuid}`
  const timing = {
    duration_minutes: 10, server_now: '2026-12-03T08:00:00Z',
    startable: false, started_at: '2026-12-03T08:00:00Z', expires_at: '2026-12-03T08:10:00Z',
  }
  const acceptedTask = {
    assignment_task_uuid: randomUUID(), title: 'Fractions', description: '', assignment_type: 'NUMBER_ANSWER',
    max_grade_value: 1, student_grade: null, teacher_feedback: null, submitted_answer: { answer: '42' },
  }
  const attempt = {
    ...release, activity_uuid: activityUuid, assignment_uuid: `assignment_${randomUUID()}`,
    submission_uuid: `assignmentusersubmission_${randomUUID()}`, title: 'Timed fractions', description: '',
    due_date: null, grading_type: 'NUMERIC', submission_status: 'PENDING', attempt_number: 1,
    grade: null, overall_feedback: null, past_due: false, can_submit: true,
    tasks: [acceptedTask], accepted_file_formats: [], manual_review_note: '', exam_timing: timing,
  }

  let opened = 0
  let deadline: 'expired' | 'unreachable' | 'extended' | 'revoked' = 'expired'
  await page.route(`${base}/releases`, route => route.fulfill({ json: { releases: [release], next_cursor: null } }))
  await page.route(`${releaseUrl}/lessons`, route => route.fulfill({ json: {
    requires_first_use: false, lessons: [],
    assessments: [{ activity_uuid: activityUuid, title: attempt.title, availability: 'in_progress' }],
  } }))
  await page.route(`${assignmentUrl}/open`, route => {
    opened += 1
    return route.fulfill({ json: attempt })
  })
  await page.route(assignmentUrl, route => {
    expect(route.request().method()).toBe('GET')
    if (deadline === 'revoked') return route.fulfill({ status: 404 })
    if (deadline === 'unreachable') return route.fulfill({ status: 503 })
    const extended = deadline === 'extended'
    return route.fulfill({ json: {
      ...attempt, past_due: !extended, can_submit: extended,
      exam_timing: {
        ...timing, server_now: timing.expires_at,
        expires_at: extended ? '2026-12-03T08:15:00Z' : timing.expires_at,
      },
    } })
  })

  await page.goto(new URL('/account/learning', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: release.name, exact: true }).click()
  await page.getByRole('button', { name: 'Open Timed fractions', exact: true }).click()
  const answer = page.getByRole('textbox', { name: 'Numeric answer' })
  await expect(answer).toHaveValue('42')
  await expect(answer).toBeEnabled()
  await expect(page.getByRole('timer')).toBeVisible()

  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByText('The exam time has ended. You can still view your saved answers.')).toBeVisible()
  await expect(answer).toHaveValue('42')
  await expect(answer).toBeDisabled()
  expect(opened).toBe(1)

  const refresh = page.getByRole('button', { name: 'Refresh deadline' })
  deadline = 'unreachable'
  await refresh.click()
  await expect(page.getByText('The exam deadline could not be refreshed.')).toBeVisible()
  await expect(answer).toHaveValue('42')
  await expect(answer).toBeDisabled()

  deadline = 'extended'
  await refresh.click()
  await expect(page.getByText('The reviewed deadline is available. You can continue the exam.')).toBeVisible()
  await expect(answer).toHaveValue('42')
  await expect(answer).toBeEnabled()
  await expect(page.getByRole('timer')).toBeVisible()

  deadline = 'expired'
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(refresh).toBeVisible()
  deadline = 'revoked'
  await refresh.click()
  await expect(page.getByText('Learning is unavailable for this account.')).toBeVisible()
  await expect(answer).toHaveCount(0)
  expect(opened).toBe(1)
})
