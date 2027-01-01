import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  freezeMessageEntry,
  messageEntryOpacity,
} from '../../../../packages/tomy/message-contrast.test-support';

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

for (const width of [390, 1280]) {
  test(`Tomy's actual first visible greeting remains contrasted and within the viewport at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 640 ? 844 : 720 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(freezeMessageEntry, '.tg-bubble:not([hidden])');
    await page.goto('/practice/L01');
    const bubble = page.locator('.tg-bubble:not([hidden])');
    // This is the real first-learner message that exposed the transient
    // faded contrast and right-side clipping in the original axe run.
    await expect(bubble).toBeVisible();
    await expect(bubble).toHaveAttribute('data-entry-frame-proof', 'paused');
    await expect(bubble).toHaveAttribute('data-entry-geometry-proof', /.+/, {
      timeout: 12_000,
    });
    const frames = JSON.parse(
      (await bubble.getAttribute('data-entry-geometry-proof'))!,
    ) as Array<{
      visible: boolean;
      fits: boolean;
      opacity: number;
      moving: boolean;
    }>;
    expect(frames.length).toBeGreaterThanOrEqual(6);
    expect(
      frames.every(
        (frame) => frame.visible && frame.fits && frame.opacity === 1,
      ),
    ).toBe(true);
    expect(await bubble.evaluate(messageEntryOpacity)).toEqual([1, 1, 1]);
    const audit = await new AxeBuilder({ page })
      .include('.tg-bubble')
      .withRules(['color-contrast'])
      .analyze();
    expect(audit.violations).toEqual([]);
  });
}
