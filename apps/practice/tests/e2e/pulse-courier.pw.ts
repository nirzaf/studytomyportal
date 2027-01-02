import { expect, test } from '@playwright/test';
import { join } from 'node:path';
import { pulseCourier as game } from '@studytomy/game-engine/pulse-courier';
import { arrange } from '../arrange-game';

for (const width of [320, 390, 768, 1024, 1440]) {
  test(
    'Year 6 guest routes blood, reads the breath lab and compares pulse recordings at ' +
      width +
      'px',
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 940 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/games/pulse-courier');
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
      const next = v.getByRole('button', { name: 'Next level', exact: true });
      await check.press('Enter');
      await expect(
        v.getByText(game.misconceptions.destination, { exact: true }),
      ).toBeVisible();
      await arrange(v, game, game.levels[0], {
        ...game.levels[0].solution,
        cargo: 'deliver',
      });
      await v.getByText('Last test', { exact: true }).click();
      await expect(
        v.getByText(
          /The dashed proposed route is not the required blood-vessel route\./,
        ),
      ).toBeVisible();
      await check.press('Enter');
      await expect(
        v.getByText(game.misconceptions.cargo, { exact: true }),
      ).toBeVisible();
      await arrange(v, game, game.levels[0], game.levels[0].solution);
      await check.press('Enter');
      await expect(caption).toContainText(
        'The destination matches the circulation loop.',
      );
      const dir = process.env.GAME_REVIEW_DIR;
      const capture = async (name: string) => {
        await stage.scrollIntoViewIfNeeded();
        await expect(stage).toBeInViewport({ ratio: 0.95 });
        const png = await stage.screenshot({
          animations: 'disabled',
          path: dir
            ? join(dir, 'pulse-courier', name + '-' + width + '.png')
            : undefined,
        });
        await info.attach(name + '-' + width, {
          body: png,
          contentType: 'image/png',
        });
      };
      await capture('circulation');
      await next.press('Enter');
      // Breath scope: the start setting claims air is pure oxygen.
      const air = game.levels[1];
      await check.press('Enter');
      await expect(
        v.getByText(game.misconceptions.pure, { exact: true }),
      ).toBeVisible();
      await arrange(v, game, air, air.solution);
      await check.press('Enter');
      await expect(caption).toContainText(
        'Model sample: about 78 nitrogen, 21 oxygen and 1 other.',
      );
      await capture('air-scope');
      await next.press('Enter');
      // Body map: the start setting puts breathing in the abdomen.
      const map = game.levels[2];
      await check.press('Enter');
      await expect(
        v.getByText(game.misconceptions.place, { exact: true }),
      ).toBeVisible();
      await arrange(v, game, map, map.solution);
      await check.press('Enter');
      await expect(caption).toContainText(
        'Air flows in and out of the lungs in the chest.',
      );
      await capture('body-map');
      await next.press('Enter');
      const muscles = game.levels[3];
      await arrange(v, game, muscles, muscles.solution);
      await check.press('Enter');
      await next.press('Enter');
      const l = game.levels[4];
      await expect(caption).toContainText(
        'Resting count: 18 beats. Active count: 27 beats.',
      );
      await expect(caption).not.toContainText('Active rate:');
      await arrange(v, game, l, { ...l.solution, window: '30', rate: '72' });
      await check.press('Enter');
      await expect(
        v.getByText(game.misconceptions.rate, { exact: true }),
      ).toBeVisible();
      await expect(caption).toContainText('Active rate: 108 beats per minute.');
      await arrange(v, game, l, { ...l.solution, window: '30' });
      await check.press('Enter');
      await expect(caption).toContainText(
        'Resting count: 36 beats. Active count: 54 beats.',
      );
      await expect(caption).toContainText('Active rate: 108 beats per minute.');
      await expect(next).toBeVisible();
      await capture('recordings');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    },
  );
}
