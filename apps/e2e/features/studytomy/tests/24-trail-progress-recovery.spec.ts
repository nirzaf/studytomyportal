import { test, expect } from '../../../core/fixtures'
import { BASE_URL } from '../../../core/instance'
import { STUDENT_STATE } from '../../../core/sharedAuth'

test.use({ storageState: STUDENT_STATE })

test('learner can recover a failed progress load and browse the course catalogue', async ({ page }) => {
  test.setTimeout(60_000)
  let failProgressRequest = true

  await page.route('**/trail/org/*/trail', async (route) => {
    if (failProgressRequest) {
      await route.fulfill({ status: 503, json: { detail: 'Synthetic temporary failure' } })
      return
    }

    await route.fulfill({ json: { runs: [] } })
  })

  await page.goto(new URL('/trail', BASE_URL).href, { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: "We couldn't load your progress" })).toBeVisible()
  await expect(page.locator('p[role="alert"]')).toContainText('Check your connection and try again.')

  failProgressRequest = false
  await page.getByRole('button', { name: 'Retry', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No courses in progress' })).toBeVisible()

  const catalogueLink = page.getByRole('link', { name: 'View all courses', exact: true })
  await expect(catalogueLink).toBeVisible()
  await catalogueLink.click()
  await expect(page).toHaveURL(/\/courses(?:\?.*)?$/)
})
