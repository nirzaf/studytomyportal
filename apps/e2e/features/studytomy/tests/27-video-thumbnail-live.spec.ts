import { randomUUID } from 'node:crypto'
import { test, expect, suppressOnboarding } from '../../../core/fixtures'
import { API_URL, BASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD } from '../../../core/instance'
import { blockNonLoopbackRequests } from '../../../core/browser-egress-guard'
import { ADMIN_STATE, STUDENT_STATE, sharedStudent } from '../../../core/sharedAuth'
import { getOrg, login, req } from '../../../core/client'

const loopback = (value: string) =>
  value.startsWith('http://') && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(value).hostname)

test.use({ storageState: ADMIN_STATE, viewport: { width: 1280, height: 900 } })

test.skip(
  !ADMIN_PASSWORD || !loopback(API_URL) || !loopback(BASE_URL),
  'Requires the authenticated fork-built loopback stack and disposable database.',
)

test('an author manages a private video poster and a learner loses access on revocation', async ({ page, browser }) => {
  test.setTimeout(120_000)
  const token = await login(ADMIN_EMAIL, ADMIN_PASSWORD)
  const org = await getOrg()
  const suffix = randomUUID().replace(/-/g, '')
  let courseUuid = ''
  let activityUuid = ''
  let posterUploaded = false
  let groupId = 0
  const learner = await browser.newContext({
    baseURL: BASE_URL, storageState: STUDENT_STATE, serviceWorkers: 'block',
  })
  await blockNonLoopbackRequests(learner, [])
  await suppressOnboarding(learner)

  try {
    const courseForm = new FormData()
    courseForm.set('name', `Poster acceptance ${suffix.slice(0, 8)}`)
    courseForm.set('description', 'Synthetic local browser acceptance fixture')
    courseForm.set('about', 'Disposable test content')
    courseForm.set('public', 'false')
    courseForm.set('learnings', '[]')
    courseForm.set('tags', '')
    const courseResponse = await fetch(`${API_URL}/courses/?org_id=${org.id}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: courseForm,
    })
    expect(courseResponse.status).toBe(200)
    const course = await courseResponse.json()
    courseUuid = course.course_uuid

    const chapter = await req<{ id: number }>('POST', '/chapters/', token, {
      name: 'Video chapter',
      description: '',
      org_id: org.id,
      course_id: course.id,
    })
    // Record synthetic pixels locally without a microphone, camera or external fixture.
    const recording = await page.evaluate(async () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!
      const stream = canvas.captureStream(10)
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' })
      const clip = new Promise<Blob>(resolve => { recorder.ondataavailable = e => resolve(e.data) })
      recorder.start()
      for (let frame = 0; frame < 10; frame++) {
        ctx.fillRect(frame * 20, 0, 20, 100)
        await new Promise(resolve => setTimeout(resolve, 100))
      }
      recorder.stop()
      stream.getTracks().forEach(track => track.stop())
      return Array.from(new Uint8Array(await (await clip).arrayBuffer()))
    })
    const video = new FormData()
    video.set('name', 'Hosted poster lesson')
    video.set('chapter_id', String(chapter.id))
    video.set('video_file', new Blob([Uint8Array.from(recording)], { type: 'video/webm' }), 'lesson.webm')
    const created = await fetch(`${API_URL}/activities/video`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: video,
    })
    expect(created.status).toBe(200)
    activityUuid = (await created.json()).activity_uuid
    await req('PUT', `/activities/${activityUuid}`, token, { published: true })
    // Ungrouped private courses admit all organization members. Restrict this one before publication.
    const group = await req<{ id: number }>('POST', '/usergroups/', token, {
      org_id: org.id, name: `Poster group ${suffix}`, description: 'Private lesson access',
    })
    groupId = group.id
    await req('POST', `/usergroups/${groupId}/add_resources?resource_uuids=${courseUuid}`, token)
    await req('PUT', `/courses/${courseUuid}`, token, { public: false, published: true })

    await page.goto(`/dash/courses/course/${courseUuid.replace(/^course_/, '')}/content`, {
      waitUntil: 'domcontentloaded',
    })
    await expect(page.getByText('Hosted poster lesson', { exact: true })).toBeVisible()
    await page.getByTitle('Edit video').click()
    const editDialog = page.getByRole('dialog', { name: 'Edit Video Activity' })
    await expect(editDialog.getByText('Video poster', { exact: true })).toBeVisible()

    const jpeg = await page.screenshot({ type: 'jpeg', clip: { x: 0, y: 0, width: 32, height: 24 } })
    await editDialog.getByLabel('Choose poster image').setInputFiles({
      name: 'synthetic-poster.jpg',
      mimeType: 'image/jpeg',
      buffer: jpeg,
    })
    const uploadResponse = page.waitForResponse(response =>
      response.request().method() === 'POST' &&
      new URL(response.url()).pathname.endsWith(`/activities/video/${activityUuid}/thumbnail`),
    )
    await editDialog.getByRole('button', { name: 'Save poster', exact: true }).click()
    const uploaded = await uploadResponse
    expect(uploaded.status()).toBe(200)
    const uploadBody = await uploaded.json()
    expect(uploadBody.filename).toMatch(/^thumbnail-[0-9a-f]{32}\.jpg$/)
    posterUploaded = true
    await expect(editDialog.getByRole('status')).toContainText(uploadBody.filename)

    await page.keyboard.press('Escape')
    await expect(editDialog).toBeHidden()
    const courseShort = courseUuid.replace(/^course_/, '')
    const activityShort = activityUuid.replace(/^activity_/, '')
    const posterResponse = page.waitForResponse(response =>
      response.request().method() === 'GET' && response.url().includes(uploadBody.filename),
    )
    await page.goto(`/course/${courseShort}/activity/${activityShort}`, {
      waitUntil: 'domcontentloaded',
    })
    const poster = await posterResponse
    expect(poster.status()).toBe(200)
    expect(poster.headers()['content-type']).toContain('image/jpeg')
    expect(poster.headers()['cache-control']).toBe('private, no-store')
    const posterSelector = `img[src*="${uploadBody.filename}"]`
    await expect(page.locator(posterSelector)).toBeVisible()
    const url = poster.url()
    expect(loopback(url)).toBe(true)
    expect([401, 403, 404]).toContain((await fetch(url, { redirect: 'manual' })).status)
    const denied = async () => {
      expect([401, 403, 404]).toContain((await learner.request.get(url, { maxRedirects: 0 })).status())
    }
    await denied()
    await req('POST', `/usergroups/${groupId}/add_users?user_ids=${sharedStudent().id}`, token)
    const student = await learner.newPage()
    await student.goto(`/course/${courseShort}/activity/${activityShort}`, { waitUntil: 'domcontentloaded' })
    await expect(student.locator(posterSelector)).toBeVisible()
    await expect.poll(() => student.locator(posterSelector).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(32)
    await student.locator('video').evaluate(async (media: HTMLVideoElement) => {
      media.muted = true
      await media.play()
    })
    await expect.poll(() => student.locator('video').evaluate((media: HTMLVideoElement) => media.currentTime)).toBeGreaterThan(0)
    await req('DELETE', `/usergroups/${groupId}/remove_users?user_ids=${sharedStudent().id}`, token)
    await denied()

    await page.goto(`/dash/courses/course/${courseShort}/content`, { waitUntil: 'domcontentloaded' })
    await page.getByTitle('Edit video').click()
    const removeDialog = page.getByRole('dialog', { name: 'Edit Video Activity' })
    const removeResponse = page.waitForResponse(response =>
      response.request().method() === 'DELETE' &&
      new URL(response.url()).pathname.endsWith(`/activities/video/${activityUuid}/thumbnail`),
    )
    await removeDialog.getByRole('button', { name: 'Remove poster', exact: true }).click()
    expect((await removeResponse).status()).toBe(200)
    posterUploaded = false
    await expect(removeDialog.getByRole('status')).toHaveCount(0)
  } finally {
    await learner.close()
    if (groupId) await req('DELETE', `/usergroups/${groupId}`, token).catch(() => undefined)
    if (activityUuid && posterUploaded) {
      await req('DELETE', `/activities/video/${activityUuid}/thumbnail`, token).catch(() => undefined)
    }
    if (courseUuid) {
      await req('DELETE', `/courses/${courseUuid}`, token).catch(() => undefined)
    }
  }
})
