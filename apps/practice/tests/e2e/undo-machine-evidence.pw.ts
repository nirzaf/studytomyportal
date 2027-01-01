import { expect, test } from '@playwright/test';
import { undoMachine as game } from '@studytomy/game-engine/undo-machine';
import { arrange } from '../arrange-game';

for (const width of [390, 1440]) {
  test(
    'Undo Machine gives the visible and narrated chemistry outcome at ' +
      width +
      'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/games/undo-machine');
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      const v = page.getByRole('region', { name: 'Lesson viewer' });
      await v.getByRole('button', { name: 'Play', exact: true }).click();
      await v.getByRole('button', { name: 'Start the game' }).press('Enter');
      const caption = v.locator('figcaption').first();
      const stage = v.locator('svg.ls-game-scene');
      const check = v.getByRole('button', {
        name: game.testLabel,
        exact: true,
      });
      const next = v.getByRole('button', { name: 'Next level', exact: true });
      await expect(caption).not.toContainText('Observed:');
      await check.press('Enter');
      await expect(caption).toContainText('Observed: Not reversed.');
      await expect(stage.locator('[data-observation]')).toHaveAttribute(
        'data-observation',
        'Not reversed',
      );
      await arrange(v, game, game.levels[0], game.levels[0].solution);
      await expect(caption).not.toContainText('Observed:');
      // Undo Machine has no design bench, so it exposes only the live figure, not a Last test drawer.
      await expect(stage.locator('[data-observation]')).toHaveCount(0);
      await check.press('Enter');
      await expect(caption).toContainText('Solid ice returned.');
      await next.press('Enter');
      const mixed = game.levels[1];
      await arrange(v, game, mixed, { liquid: 'water', powder: 'salt' });
      await check.press('Enter');
      await expect(caption).toContainText('Observed: It dissolved.');
      await expect(stage.locator('[data-observation]')).toHaveAttribute(
        'data-observation',
        'It dissolved',
      );
      await arrange(v, game, mixed, mixed.solution);
      await expect(caption).not.toContainText('Observed:');
      await check.press('Enter');
      await expect(caption).toContainText(
        'The balloon inflates as gas is produced.',
      );
      await expect(stage.locator('[data-observation]')).toHaveAttribute(
        'data-observation',
        'New gas!',
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    },
  );
}
