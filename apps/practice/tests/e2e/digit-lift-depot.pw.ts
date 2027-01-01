import { test, expect } from '@playwright/test';
import { join } from 'node:path';
import { digitLiftDepot as game } from '@studytomy/game-engine/digit-lift-depot';
import { arrange } from '../arrange-game';
for (const width of [320, 390, 768, 1024, 1440]) {
  test(
    'Cambridge guest can route and trace a digit at ' + width + 'px',
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 920 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/games/digit-lift-depot');
      const v = page.getByRole('region', { name: 'Lesson viewer' });
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      await v.getByRole('button', { name: 'Play', exact: true }).click();
      await v.getByRole('button', { name: 'Start the game' }).press('Enter');
      const cap = v.locator('figcaption').first(),
        send = v.getByRole('button', { name: game.testLabel, exact: true }),
        l = game.levels[0];
      await expect(cap).not.toContainText('Actual result');
      await send.press('Enter');
      await expect(
        v.getByText(game.misconceptions.direction, { exact: true }),
      ).toBeVisible();
      await expect(cap).toContainText('Actual result: 5.3.');
      await arrange(v, game, l, { ...l.solution, tag: 'ones' });
      await send.press('Enter');
      await expect(
        v.getByText(game.misconceptions.marker, { exact: true }),
      ).toBeVisible();
      await arrange(v, game, l, l.solution);
      await send.press('Enter');
      await expect(cap).toContainText(
        'Actual result: 530. Marked digit is in the tens.',
      );
      await expect(
        v.getByRole('button', { name: 'Next level', exact: true }),
      ).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      const scene = v.locator('svg.ls-game-scene');
      await scene.scrollIntoViewIfNeeded();
      await expect(scene).toBeInViewport({ ratio: 0.95 });
      const dir = process.env.GAME_REVIEW_DIR;
      const png = await scene.screenshot({
        animations: 'disabled',
        path: dir
          ? join(dir, 'digit-lift-depot', 'board-' + width + '.png')
          : undefined,
      });
      await info.attach('place-value-board-' + width, {
        body: png,
        contentType: 'image/png',
      });
    },
  );
}
