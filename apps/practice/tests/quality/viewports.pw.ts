import { expect, test } from '@playwright/test';
import { join } from 'node:path';
import { GAME_IDS } from '../../lib/games/ids';
import { loadGame } from '../../components/learning/games/load';
import { isolateGameSound } from './game-audio';

// This suite complements the no-WebGL recovery run. Run in a browser that
// supports WebGL2 so a missing first frame is visible in the report.
for (const id of GAME_IDS) {
  test(
    id + ' · responsive picture and optional 3D controls',
    async ({ page }, info) => {
      const { game, model } = await loadGame(id);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const folder = join(
        process.env.GAME_REVIEW_DIR ?? info.outputPath('shots'),
        id,
      );
      await page.goto('/games/' + id);
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      await isolateGameSound(page);
      const v = page.getByRole('region', { name: 'Lesson viewer' });
      const press = (name: string) =>
        v.getByRole('button', { name, exact: true }).click();
      await press('Play');
      await press('Start the game');
      const flat = v.locator('.ls-game-scene');
      await expect(flat).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await expect(v.locator('canvas')).toHaveCount(0);
      const viewport = async (width: number) => {
        await page.setViewportSize({ width, height: 940 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      };
      for (const w of [320, 390, 768, 1024, 1440]) {
        await viewport(w);
        if (w <= 390) await expect(page.locator('.tg-bubble')).toBeHidden();
        if (w === 320 && id === 'noon-gate') {
          // Put the right-hand scale at Tomy's normal resting position.
          await flat.evaluate((scene) => {
            window.scrollBy({
              top: scene.getBoundingClientRect().bottom - innerHeight + 14,
              behavior: 'instant',
            });
          });
          await expect(flat).toBeInViewport({ ratio: 1 });
          await expect
            .poll(() =>
              flat.evaluate((scene) => {
                const avatar = document
                  .querySelector('.tg-avatar')!
                  .getBoundingClientRect();
                const box = scene.getBoundingClientRect();
                // Above, below or in the page margin: never over the picture.
                return (
                  avatar.bottom <= box.top ||
                  avatar.top >= box.bottom ||
                  avatar.left >= box.right ||
                  avatar.right <= box.left
                );
              }),
            )
            .toBe(true);
        }
        await flat.screenshot({
          path: join(folder, 'picture-' + w + '.png'),
          animations: 'disabled',
        });
      }
      if (model) {
        expect(
          await page.evaluate(
            () => !!document.createElement('canvas').getContext('webgl2'),
          ),
        ).toBe(true);
        await press('3D model');
        const stage = v.getByRole('img', { name: /turn the 3D model/ });
        await expect(stage).toBeVisible();
        await expect(v.getByText('Loading the 3D view…')).toHaveCount(0);
        await expect(flat).toBeHidden();
        for (const w of [1440, 390]) {
          await viewport(w);
          await stage.press(w === 1440 ? 'ArrowRight' : 'ArrowUp');
          const canvas = stage.locator('canvas');
          await expect(canvas).toBeVisible();
          await expect
            .poll(() => canvas.evaluate((c) => (c as HTMLCanvasElement).width))
            .toBeGreaterThan(100);
          const shot = await canvas.screenshot({
            path: join(folder, 'model-' + w + '.png'),
          });
          // A sized canvas can still be blank. Sample the centre of the actual
          // composited frame, including browsers that clear the GL buffer.
          const colours = await page.evaluate(async (png) => {
            const frame = new Image();
            frame.src = 'data:image/png;base64,' + png;
            await frame.decode();
            const probe = document.createElement('canvas').getContext('2d')!;
            probe.drawImage(frame, -8, -8, 80, 48);
            const pixels = probe.getImageData(0, 0, 64, 32).data;
            return new Set(new Uint32Array(pixels.buffer)).size;
          }, shot.toString('base64'));
          expect(colours, id + ' visible 3D frame at ' + w).toBeGreaterThan(16);
        }
        await press('Flat picture');
        await expect(flat).toBeVisible();
        await expect(stage).toHaveCount(0);
      }
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(page.locator('html')).not.toHaveAttribute(
        'data-tone',
        'played',
      );
      await press(game.testLabel);
      await expect(page.locator('html')).toHaveAttribute('data-tone', 'played');
      expect(errors).toEqual([]);
    },
  );
}
