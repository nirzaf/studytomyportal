import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { join } from 'node:path';
import {
  auroraSwitchworks as game,
  observation,
} from '@studytomy/game-engine/aurora-switchworks';
import { arrange } from '../arrange-game';

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`Aurora twin workbenches: responsive symbol and switch evidence at ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 960 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/games/aurora-switchworks');
    await expect(page.locator('[data-learning-ready]')).toBeVisible();
    const viewer = page.getByRole('region', { name: 'Lesson viewer' });
    const button = (name: string) =>
      viewer.getByRole('button', { name, exact: true });
    await button('Play').click();
    await button('Start the game').press('Enter');
    await button('Sound').click();
    await expect(button('Sound')).toHaveAttribute('aria-pressed', 'false');
    const picture = viewer.locator('svg.ls-game-scene');
    const caption = viewer.locator('figcaption').first();
    const capture = async (name: string) => {
      await picture.scrollIntoViewIfNeeded();
      await expect(picture).toBeInViewport({ ratio: 0.95 });
      const path = process.env.GAME_REVIEW_DIR
        ? join(
            process.env.GAME_REVIEW_DIR,
            'aurora-switchworks',
            `${name}-${width}.png`,
          )
        : info.outputPath(`${name}-${width}.png`);
      await picture.screenshot({ path, animations: 'disabled' });
    };
    const first = game.levels[0];
    await button(game.testLabel).press('Enter');
    await expect(
      viewer.getByText(game.misconceptions.tileA, { exact: true }),
    ).toBeVisible();
    await capture('tile-mistake');
    await arrange(viewer, game, first, first.solution);
    await button(game.testLabel).press('Enter');
    await expect(caption).toContainText('First matches. Second matches.');
    await capture('tiles-confirmed');
    await button('Next level').press('Enter');
    const l = game.levels[1];
    await expect(caption).not.toContainText('Observation:');
    await arrange(viewer, game, l, l.solution);
    await expect(
      picture.locator('[data-circuit="Your test"] [data-switch-open="yes"]'),
    ).toHaveCount(1);
    await button(game.testLabel).press('Enter');
    await expect(caption).toContainText(observation(l, l.solution));
    await capture('open-switch');
    const scan = await new AxeBuilder({ page })
      .include('.ls-game')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(scan.violations).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}
