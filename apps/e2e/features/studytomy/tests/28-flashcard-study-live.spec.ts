import { test, expect } from '../../../core/fixtures'
import { ADMIN_EMAIL, ADMIN_PASSWORD, API_URL, BASE_URL, uniqueSuffix } from '../../../core/instance'
import { getOrg, login, req } from '../../../core/client'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ storageState: STUDENT_STATE, viewport: { width: 390, height: 844 } })
test.skip(!ADMIN_PASSWORD || ![API_URL, BASE_URL].every(value =>
  value.startsWith('http://') && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(value).hostname)),
'Requires the authenticated loopback stack and disposable database.')

test('a learner practices an existing deck by keyboard without changing the lesson', async ({ page }) => {
  const org = await getOrg()
  const token = await login(ADMIN_EMAIL, ADMIN_PASSWORD)
  const form = new FormData()
  form.set('name', `Study cards ${uniqueSuffix()}`)
  form.set('description', 'Synthetic learner practice')
  form.set('public', 'true')
  form.set('about', 'Local fixture')
  form.set('learnings', '[]')
  form.set('tags', '')
  const created = await fetch(`${API_URL}/courses/?org_id=${org.id}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form,
  })
  expect(created.status).toBe(200)
  const course = await created.json()
  try {
    const chapter = await req<{ id: number }>('POST', '/chapters/', token, {
      name: 'Geometry', description: '', org_id: org.id, course_id: course.id,
    })
    const lesson = await req<{ activity_uuid: string }>('POST', '/activities/', token, {
      name: 'Angles', activity_type: 'TYPE_DYNAMIC', activity_sub_type: 'SUBTYPE_DYNAMIC_PAGE',
      chapter_id: chapter.id, published: true, content: {
        type: 'doc', content: [{
          type: 'flipcardGrid', attrs: { columns: 2 }, content: [
            { type: 'flipcard', attrs: { question: '45 degrees', answer: 'Acute angle' } },
            { type: 'flipcard', attrs: { question: '90 degrees', answer: 'Right angle' } },
          ],
        }],
      },
    })
    await req('PUT', `/courses/${course.course_uuid}`, token, { public: true, published: true })
    const read = () => req<{ content: unknown; current_version: number }>('GET', `/activities/${lesson.activity_uuid}`, token)
    const before = await read()
    await page.goto(`/course/${course.course_uuid.slice(7)}/activity/${lesson.activity_uuid.slice(9)}`, { waitUntil: 'domcontentloaded' })
    const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' })
    await button('Study').press('Enter')
    await expect(button('Got it')).toBeDisabled()
    await button(/45 degrees.*reveal/).press('Space')
    await expect(button(/Acute angle.*question/)).toBeVisible()
    await button('Again').press('Enter')
    await button(/90 degrees.*reveal/).press('Enter')
    await button('Got it').press('Enter')
    await button(/45 degrees.*reveal/).press('Enter')
    await button('Got it').press('Enter')
    await button('Study missed cards').press('Enter')
    await expect(button(/45 degrees.*reveal/)).toBeVisible()
    await expect(page.getByRole('progressbar', { name: /marked/ })).toHaveAttribute('aria-valuemax', '1')
    await button('Cards').click()
    await button('Study').click()
    await expect(page.getByRole('progressbar', { name: /marked/ })).toHaveAttribute('aria-valuemax', '2')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(button('Cards')).toHaveAttribute('aria-pressed', 'true')
    const after = await read()
    expect(after.current_version).toBe(before.current_version)
    expect(after.content).toEqual(before.content)
  } finally {
    await req('DELETE', `/courses/${course.course_uuid}`, token)
  }
})
