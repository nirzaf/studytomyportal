import { expect, test } from '@playwright/test';
import { join } from 'node:path';
import { twinSampleStudio as game } from '@studytomy/game-engine/twin-sample-studio';
import { arrange } from '../arrange-game';

for (const width of [320, 390, 768, 1024, 1440]) {
  test(
    'a guest can compare two materials at ' + width + 'px',
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/games/twin-sample-studio');
      const v = page.getByRole('region', { name: 'Lesson viewer' });
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      await v.getByRole('button', { name: 'Play', exact: true }).click();
      await v.getByRole('button', { name: 'Start the game' }).press('Enter');
      const cap = v.locator('figure figcaption').first();
      await expect(cap).not.toContainText('Left result:');
      await v.getByRole('button', { name: 'Sound', exact: true }).click();
      const level = game.levels[0];
      const strike = v.getByRole('button', {
        name: game.testLabel,
        exact: true,
      });
      await strike.press('Enter');
      await expect(
        v.getByText(game.misconceptions.same, { exact: true }),
      ).toBeVisible();
      const alt = { ...level.solution, left: 'film', right: 'glass' };
      await arrange(v, game, level, alt);
      await strike.press('Enter');
      await expect(cap).toContainText(
        'Left result: Star visible. Right result: Star visible.',
      );
      await expect(
        v.getByRole('button', { name: 'Next level', exact: true }),
      ).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      // Capture the picture itself after scrolling it into view. A stitched
      // full-page capture can displace sticky artwork on a narrow phone.
      const bench = v.locator('svg.ls-game-scene');
      await bench.scrollIntoViewIfNeeded();
      await expect(bench).toBeInViewport({ ratio: 0.95 });
      const proofDir = process.env.GAME_REVIEW_DIR;
      const picture = await bench.screenshot({
        animations: 'disabled',
        path: proofDir
          ? join(proofDir, 'twin-sample-studio', 'bench-' + width + '.png')
          : undefined,
      });
      await info.attach('sample-bench-' + width, {
        body: picture,
        contentType: 'image/png',
      });
    },
  );
}
