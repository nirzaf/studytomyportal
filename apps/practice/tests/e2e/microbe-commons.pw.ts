import { expect, test } from '@playwright/test';
import { join } from 'node:path';
import { microbeCommons as game } from '@studytomy/game-engine/microbe-commons';
import { arrange } from '../arrange-game';

for (const width of [320, 390, 768, 1024, 1440]) {
  test(
    'Year 6 guest checks microbe evidence and controls at ' + width + 'px',
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 940 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/games/microbe-commons');
      await expect(page.locator('[data-learning-ready]')).toBeVisible();
      const v = page.getByRole('region', { name: 'Lesson viewer' });
      await v.getByRole('button', { name: 'Play', exact: true }).click();
      await v.getByRole('button', { name: 'Start the game' }).press('Enter');
      const cap = v.locator('figcaption').first(),
        stage = v.locator('svg.ls-game-scene');
      const check = v.getByRole('button', {
          name: game.testLabel,
          exact: true,
        }),
        next = v.getByRole('button', { name: 'Next level', exact: true });
      const capture = async (name: string) => {
        await stage.scrollIntoViewIfNeeded();
        await expect(stage).toBeInViewport({ ratio: 0.95 });
        const dir = process.env.GAME_REVIEW_DIR;
        const png = await stage.screenshot({
          animations: 'disabled',
          path: dir
            ? join(dir, 'microbe-commons', name + '-' + width + '.png')
            : undefined,
        });
        await info.attach(name + '-' + width, {
          body: png,
          contentType: 'image/png',
        });
      };
      await expect(cap).not.toContainText('Observed:');
      await check.press('Enter');
      await expect(
        v.getByText(game.misconceptions.group, { exact: true }),
      ).toBeVisible();
      await expect(cap).toContainText('Observed: Check the label.');
      await expect(stage.locator('[data-observation]')).toHaveAttribute(
        'data-observation',
        'Check the label',
      );
      // Pointer interaction in the graphic and equivalent accessible control select the same value.
      await stage.locator('[data-choice="group-fungi"]').click();
      await expect(
        v
          .getByRole('group', { name: 'Microbe group', exact: true })
          .getByRole('button', { name: 'Microscopic fungi', exact: true }),
      ).toHaveAttribute('aria-pressed', 'true');
      await expect(cap).not.toContainText('Observed:');
      await v.getByText('Last test', { exact: true }).click();
      await expect(v.getByText(/Observed: Check the label\./)).toBeVisible();
      await v.getByText('Last test', { exact: true }).click();
      await v
        .getByRole('group', { name: 'Role in this example', exact: true })
        .getByRole('button', { name: 'Useful in this case', exact: true })
        .press('Enter');
      await v
        .getByRole('group', { name: 'Case evidence', exact: true })
        .getByRole('button', { name: 'Helping food production', exact: true })
        .press('Enter');
      await check.press('Enter');
      await expect(cap).toContainText(
        'Observed: Exhibit confirmed. Yeasts are microscopic fungi.',
      );
      await capture('exhibit');
      await next.press('Enter');
      for (const l of game.levels.slice(1, 3)) {
        await arrange(v, game, l, l.solution);
        await check.press('Enter');
        await next.press('Enter');
      }
      const hygiene = game.levels[3];
      await arrange(v, game, hygiene, hygiene.solution);
      await expect(cap).not.toContainText('Observed:');
      await check.press('Enter');
      await expect(cap).toContainText('Observed: Risk reduced.');
      await expect(cap).toContainText('not guarantee that food is safe');
      await capture('hygiene');
      if (width === 390 || width === 1440) {
        await next.press('Enter');
        for (const l of game.levels.slice(4, 6)) {
          await arrange(v, game, l, l.solution);
          await check.press('Enter');
          await next.press('Enter');
        }
        const route = game.levels[6];
        await arrange(v, game, route, route.solution);
        await expect(stage.locator('[data-path]')).toHaveAttribute(
          'data-path',
          'proposed',
        );
        await check.press('Enter');
        await expect(cap).toContainText('Observed: Route complete.');
        await expect(stage.locator('[data-path]')).toHaveAttribute(
          'data-path',
          'confirmed',
        );
        await capture('nutrients');
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    },
  );
}
