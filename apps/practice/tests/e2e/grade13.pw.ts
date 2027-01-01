import { expect, test } from '@playwright/test';

test.use({ trace: 'on' });
for (const width of [390, 1280]) {
  test(
    'Meridian Relay visual evidence at ' + width + 'px',
    async ({ page }, testInfo) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/games/meridian-relay');
      const viewer = page.getByRole('region', { name: 'Lesson viewer' });
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      await viewer.getByRole('button', { name: 'Play', exact: true }).click();
      await viewer
        .getByRole('button', { name: 'Start the game' })
        .press('Enter');
      const figure = viewer.locator('figure').first();
      // On a phone the figure's parts join the page's own column.
      const lab = viewer.locator('.ls-game-lab');
      await expect(figure.locator('.meridian-scene')).toBeVisible();
      const gradient = viewer.getByRole('slider', {
        name: 'Gradient m',
        exact: true,
      });
      await gradient.press('ArrowRight');
      await gradient.press('ArrowRight');
      await expect(gradient).toHaveValue('2');
      const intercept = viewer.getByRole('slider', {
        name: 'Intercept b',
        exact: true,
      });
      await intercept.press('ArrowRight');
      await expect(intercept).toHaveValue('1');
      await expect(figure.locator('figcaption')).toContainText('y = 2x + 1');
      await viewer
        .getByRole('button', { name: 'Test the route', exact: true })
        .press('Enter');
      await expect(
        viewer.getByText(
          'The two markers share y = 2x + 1. The first relay is calibrated.',
          { exact: true },
        ),
      ).toBeVisible();
      await testInfo.attach('meridian-flat-' + width, {
        body: await lab.screenshot(),
        contentType: 'image/png',
      });
      if (
        await viewer
          .getByRole('button', { name: '3D model', exact: true })
          .count()
      ) {
        await viewer
          .getByRole('button', { name: '3D model', exact: true })
          .click();
        await expect(figure.locator('figcaption')).toContainText('y = 2x + 1');
        // Software-rendered CI can finish creating the WebGL context after
        // the default assertion budget. Still require a ready model or the
        // explicit flat fallback, rather than treating a spinner as success.
        await expect(
          figure
            .locator('.ls-game-3d[data-ready="true"]')
            .or(figure.getByText(/Showing the flat picture instead/)),
        ).toBeVisible({ timeout: 20_000 });
        await testInfo.attach('meridian-3d-' + width, {
          body: await lab.screenshot(),
          contentType: 'image/png',
        });
        await viewer
          .getByRole('button', { name: 'Flat picture', exact: true })
          .click();
        await expect(figure.locator('.ls-game-scene')).toBeVisible();
        await expect(figure.locator('figcaption')).toContainText('y = 2x + 1');
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    },
  );
}
