import { expect, test } from '@playwright/test';
import { circuitTown as game } from '@studytomy/game-engine/circuit-town';
import { arrange } from '../arrange-game';

for (const width of [390, 1440]) {
  test(
    'Circuit Town reports the actual displayed meter at ' + width + 'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 940 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/games/circuit-town');
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      const v = page.getByRole('region', { name: 'Lesson viewer' });
      await v.getByRole('button', { name: 'Play', exact: true }).click();
      await v.getByRole('button', { name: 'Start the game' }).press('Enter');
      const caption = v.locator('figcaption').first(),
        stage = v.locator('svg.ls-game-scene');
      const check = v.getByRole('button', {
        name: game.testLabel,
        exact: true,
      });
      await expect(caption).toContainText('Target glow: 1');
      await expect(caption).not.toContainText('Glow meter:');
      await check.press('Enter');
      await expect(caption).toContainText('Glow meter: 0. The lamps stay off.');
      await expect(stage).toContainText('Glow meter: 0');
      await arrange(v, game, game.levels[0], game.levels[0].solution);
      await check.press('Enter');
      await expect(caption).toContainText('Glow meter: 1. The lamps light up.');
      await expect(stage).toContainText('Glow meter: 1');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    },
  );
}
