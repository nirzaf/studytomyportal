import { test, expect } from '../../../core/fixtures'
import { BASE_URL } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ storageState: STUDENT_STATE })

test('course discovery distinguishes request failure from an empty catalogue and can retry', async ({ page }) => {
  test.setTimeout(60_000)
  let failCourseRequest = true

  await page.route(/\/courses\/org_slug\/[^/]+\/page\/1\/limit\/100(?:\?.*)?$/, async (route) => {
    if (failCourseRequest) {
      await route.fulfill({ status: 503, json: { detail: 'Synthetic temporary failure' } })
      return
    }

    await route.fulfill({ json: [] })
  })

  await page.goto(new URL('/courses', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: "We couldn't load courses" })).toBeVisible()
  await expect(page.locator('p[role="alert"]')).toContainText('Check your connection and try again.')

  failCourseRequest = false
  await page.getByRole('button', { name: 'Retry', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No courses yet' })).toBeVisible()

  failCourseRequest = true
  await page.goto(new URL('/', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: "We couldn't load courses" })).toBeVisible()

  failCourseRequest = false
  await page.getByRole('button', { name: 'Retry', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No courses yet' })).toBeVisible()
})
