import { expect, test } from '@playwright/test';
import { join } from 'node:path';
import { games } from '../../lib/games';
import { successLine } from '../../lib/games/ending';
import { everySetup } from '../game-settings';
import { arrange } from '../arrange-game';
import { isolateGameSound } from './game-audio';

const widths = [320, 390, 768, 1024, 1440];
for (const game of Object.values(games)) {
  test(`${game.id} · mistakes, support and recovery through every adaptive review`, async ({
    page,
  }, info) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400)
        problems.push(r.status() + ' ' + new URL(r.url()).pathname);
    });
    await page.addInitScript(() => {
      // Exercise the fallback on hardware with no WebGL2 context.
      const canvas = HTMLCanvasElement.prototype;
      canvas.getContext = new Proxy(canvas.getContext, {
        apply(original, target, args) {
          return args[0] === 'webgl2'
            ? null
            : Reflect.apply(original, target, args);
        },
      });
    });
    const view = page.getByRole('region', { name: 'Lesson viewer' });
    const button = (name: string) =>
      view.getByRole('button', { name, exact: true });
    const evidence = process.env.GAME_REVIEW_DIR ?? info.outputPath('shots');
    await page.goto('/games/' + game.id);
    await expect(page.locator('[data-learning-ready]')).toBeVisible();
    await isolateGameSound(page);
    await button('Play').tap();
    await button('Start the game').press('Enter');
    await button('Sound').tap();
    await expect(button('Sound')).toHaveAttribute('aria-pressed', 'false');
    const status = view.locator('.ls-game [role=status].ls-viewer-stack');
    const picture = view.locator('svg.ls-game-scene');
    await expect(picture).toBeVisible();
    await expect(button('3D model')).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    const queue = [...game.levels];
    const seen = new Set<string>();
    for (const [i, level] of queue.entries()) {
      await expect(
        view.getByRole('heading', { name: level.name, exact: true }),
      ).toBeVisible();
      const width = widths[i % widths.length];
      await page.setViewportSize({ width, height: 960 });
      await expect(picture).toBeVisible();
      const wrong = game.evaluate(level, level.start);
      if (wrong.ok)
        throw new Error('Expected an unsolved starter at ' + level.id);
      await button(game.testLabel).tap();
      const message =
        game.feedback?.(level, level.start, wrong.misconception) ??
        game.misconceptions[wrong.misconception];
      await expect(status).toContainText(message);
      await button(game.testLabel).press('Enter');
      await expect(status).toContainText('Same setup');
      await expect(status).not.toContainText('Another way to picture it');
      await button('Hint').press('Space');
      await expect(status).toContainText(level.hints[0]);
      await expect(status).not.toContainText(level.hints[1]);
      const setups = everySetup(game, level);
      const second = setups.find(
        (s) =>
          Object.keys(s).some((k) => s[k] !== level.start[k]) &&
          !game.evaluate(level, s).ok,
      );
      if (!second)
        throw new Error('Expected a different mistake at ' + level.id);
      await arrange(view, game, level, second);
      await button(game.testLabel).tap();
      await expect(status).toContainText(level.support);
      for (const hint of level.hints.slice(1)) {
        await button('Hint').press('Enter');
        await expect(status).toContainText(hint);
      }
      await expect(button('Hint')).toBeDisabled();
      const alternative = setups.find(
        (s) =>
          Object.keys(s).some((k) => s[k] !== level.solution[k]) &&
          game.evaluate(level, s).ok,
      );
      const answer = alternative ?? level.solution;
      await arrange(view, game, level, answer, second);
      await button(game.testLabel).click();
      await expect(status).toContainText(successLine(game, level, answer));
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await view.locator('.ls-game').screenshot({
        path: join(evidence, game.id, level.id + '-' + width + '.png'),
        animations: 'disabled',
      });
      if (level.stage >= 4 && !seen.has(level.skill)) {
        seen.add(level.skill);
        const review = game.reviews.find((r) => r.skill === level.skill)!;
        const finale = queue.findIndex((l, at) => at > i && l.stage === 7);
        queue.splice(finale < 0 ? queue.length : finale, 0, review);
      }
      await button(
        i === queue.length - 1 ? 'Finish the mission' : 'Next level',
      ).press('Enter');
    }
    await expect(
      view.getByRole('heading', { name: 'Mission complete!' }),
    ).toBeVisible();
    expect(queue.length).toBe(game.levels.length + game.reviews.length);
    await expect(
      view.getByText('You earned ' + queue.length * 25 + ' XP', {
        exact: false,
      }),
    ).toBeVisible();
    await expect(button('Try the bonus mission')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveAttribute(
      'data-tone',
      'played',
    );
    expect(problems).toEqual([]);
  });
}
