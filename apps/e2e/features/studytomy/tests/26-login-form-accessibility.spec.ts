import { expect, test } from '../../../core/fixtures'
import { blockNonLoopbackRequests } from '../../../core/browser-egress-guard'
import { BASE_URL } from '../../../core/instance'

test('login identifier and configured alternate-method divider meet browser accessibility checks', async ({ page }) => {
  const blockedHosts: string[] = []
  await blockNonLoopbackRequests(page.context(), blockedHosts)
  await page.goto(new URL('/login', BASE_URL).href, { waitUntil: 'domcontentloaded' })

  const identifier = page.locator('input[type="email"]').first()
  await expect(identifier).toHaveAttribute('autocomplete', 'username')

  const divider = page.getByText(/^or$/i).last()
  const alternativeMethods = page.getByRole('button', { name: /google|sso|sign-in link/i })
  if (await alternativeMethods.count() > 0) {
    await expect(divider).toBeVisible()
    const contrastRatio = await divider.evaluate((element) => {
      const channels = (color: string) => {
        const values = color.match(/[\d.]+/g)?.slice(0, 3).map(Number)
        if (!values || values.length !== 3) throw new Error('Expected an opaque RGB color.')
        return values.map((channel) => {
          const normalized = channel / 255
          return normalized <= 0.04045
            ? normalized / 12.92
            : ((normalized + 0.055) / 1.055) ** 2.4
        })
      }
      const luminance = (color: string) => {
        const [red, green, blue] = channels(color)
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue
      }
      const style = getComputedStyle(element)
      const foreground = luminance(style.color)
      const background = luminance(style.backgroundColor)
      return (Math.max(foreground, background) + 0.05) /
        (Math.min(foreground, background) + 0.05)
    })
    expect(contrastRatio).toBeGreaterThanOrEqual(4.5)
  } else {
    await expect(divider).toHaveCount(0)
  }
})
