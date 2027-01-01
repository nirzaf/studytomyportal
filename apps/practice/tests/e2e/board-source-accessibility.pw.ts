import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const [id, button] of [
  ['pulse-courier', 'Check the evidence'],
  ['microbe-commons', 'Check the exhibit'],
  ['digit-lift-depot', 'Dispatch the digits'],
  ['twin-sample-studio', 'Try both samples'],
]) {
  for (const width of [390, 1440]) {
    test(
      id + ' explains an initial mistake accessibly at ' + width + 'px',
      async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.setViewportSize({ width, height: 940 });
        await page.goto('/games/' + id);
        const viewer = page.getByRole('region', { name: 'Lesson viewer' });
        await expect(page.locator('[data-learning-ready]')).toBeVisible();
        await viewer.getByRole('button', { name: 'Play', exact: true }).click();
        await viewer
          .getByRole('button', { name: 'Start the game' })
          .press('Enter');
        await viewer
          .getByRole('button', { name: button, exact: true })
          .press('Enter');
        await expect(
          viewer.locator('.ls-game [role="status"].ls-viewer-stack'),
        ).not.toBeEmpty();
        const audit = await new AxeBuilder({ page })
          .include('.ls-game')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(audit.violations).toEqual([]);
      },
    );
  }
}
