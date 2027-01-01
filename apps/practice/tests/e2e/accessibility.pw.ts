import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ROUTES_TO_AUDIT = [
  '/',
  '/unit/U01',
  '/lesson/L01',
  '/practice/L01',
  '/lesson/L35',
  '/assessment/U01',
  '/progress',
];

test.describe('Accessibility audit across Grade 5 routes', () => {
  for (const route of ROUTES_TO_AUDIT) {
    test(`axe-core reports zero critical or serious violations on ${route}`, async ({
      page,
    }) => {
      await page.goto(route);
      await page.waitForLoadState('load');
      await expect(page.locator('main h1').first()).toBeVisible({
        timeout: 20_000,
      });
      const results = await new AxeBuilder({ page }).analyze();
      const severe = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(
        severe,
        `Severe axe violations on ${route}: ${JSON.stringify(severe)}`,
      ).toEqual([]);
    });
  }

  for (const route of ['/', '/games'])
    test(`every part of ${route} belongs to a named landmark, Tomy included`, async ({
      page,
    }) => {
      await page.goto(route);
      await expect(
        page.getByRole('complementary', { name: 'Tomy, your helper' }),
      ).toBeVisible({ timeout: 20_000 });
      const results = await new AxeBuilder({ page })
        .withRules([
          'region',
          'landmark-unique',
          'landmark-complementary-is-top-level',
        ])
        .analyze();
      expect(results.violations).toEqual([]);
    });
});
