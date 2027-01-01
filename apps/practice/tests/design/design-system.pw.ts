import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const preview = '/tests/fixtures/design-system/';

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`component layout, hit targets and axe at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(preview);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.ls-subject')).toHaveCount(6);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const bodySize = await page
      .locator('.learning-surface')
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize));
    expect(bodySize).toBeGreaterThanOrEqual(18);
    for (const button of await page.getByRole('button').all()) {
      const box = await button.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(48);
      expect(box?.width).toBeGreaterThanOrEqual(48);
    }
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    if (width === 1440 && process.env.DESIGN_SCREENSHOT) {
      await page.screenshot({
        path: process.env.DESIGN_SCREENSHOT,
        fullPage: true,
      });
    }
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test('keyboard focus, native controls, status and reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(preview);
  const step = page.getByRole('button', { name: 'Mark a step complete' });
  const reset = page.getByRole('button', { name: 'Reset example' });
  await page.keyboard.press('Tab');
  await expect(step).toBeFocused();
  await expect(step).toHaveCSS('outline-width', '3px');
  await expect(step).toHaveCSS('transition-duration', '0s');
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('progressbar', { name: 'Unit progress' }),
  ).toHaveAttribute('value', '2');
  await page.keyboard.press('Tab');
  await expect(reset).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByText('1 of 3 complete')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Try again' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('status').filter({ hasText: 'Example reloaded' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeFocused();
});

test('touch can complete a step on a tablet', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 768, height: 1024 },
    hasTouch: true,
  });
  try {
    await page.goto(preview);
    await page.getByRole('button', { name: 'Mark a step complete' }).tap();
    await expect(page.getByText('2 of 3 complete')).toBeVisible();
  } finally {
    await page.close();
  }
});
