import { expect, test } from '@playwright/test';
import { join } from 'node:path';
import { games } from '../../lib/games';
import { finaleOf, startPractice, successLine } from '../../lib/games/ending';
import { everySetup } from '../game-settings';
import { arrange } from '../arrange-game';

for (const game of Object.values(games)) {
  test(`${game.id} · alternate outcomes and bonus recovery`, async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const view = page.getByRole('region', { name: 'Lesson viewer' });
    const press = (name: string) =>
      view.getByRole('button', { name, exact: true }).click();
    const capture = (name: string) =>
      view.locator('.ls-game').screenshot({
        path: join(
          process.env.GAME_REVIEW_DIR ?? info.outputPath('shots'),
          game.id,
          name + '.png',
        ),
        animations: 'disabled',
      });
    await page.setViewportSize({ width: 1024, height: 850 });
    await page.goto('/games/' + game.id);
    await expect(page.locator('[data-learning-ready]')).toBeVisible();
    await press('Play');
    await press('Start the game');
    for (const level of game.levels) {
      await arrange(view, game, level, level.solution);
      await press(game.testLabel);
      await press(
        level === finaleOf(game) ? 'Finish the mission' : 'Next level',
      );
    }
    const final = finaleOf(game);
    const first = final.solution;
    const ending = game.ending;
    const compare = game.compareEndings;
    if (ending || compare) {
      await page.setViewportSize({ width: 390, height: 830 });
      const other = everySetup(game, final).find(
        (s) =>
          game.evaluate(final, s).ok &&
          (ending
            ? ending.name(final, s) !== ending.name(final, first)
            : compare?.isDifferent(first, s) &&
              !compare.lockedKeys?.some((key) => s[key] !== first[key])),
      );
      if (!other) throw Error('No reachable alternate ending for ' + game.id);
      if (ending) {
        await press(ending.label);
        await press('Show me');
        await arrange(
          view,
          game,
          final,
          other,
          startPractice(game, first).setup,
        );
        await press(game.testLabel);
        await expect(
          view.getByText(ending.question, { exact: true }),
        ).toBeVisible();
        await capture('ending-390');
        await press('Back to results');
      } else if (compare) {
        await press(compare.buttonLabel);
        if (game.design) await press('Skip prediction');
        await arrange(
          view,
          game,
          final,
          other,
          compare.initialSetup?.(first, final) ?? final.start,
          compare.lockedKeys,
        );
        await press(game.testLabel);
        await expect(
          view.getByText('Second valid ending found', { exact: true }),
        ).toBeVisible();
        await capture('ending-390');
        await press(game.design ? 'Back to recap' : 'Back to summary');
      }
      await expect(view.getByText('You earned 240 XP')).toBeVisible();
    }
    if (game.design) {
      await page.setViewportSize({ width: 768, height: 1024 });
      await press('Design your own');
      await arrange(view, game, game.design, game.design.solution);
      await press('Preview');
      await expect(
        view.getByText('Design accepted', { exact: true }),
      ).toBeVisible();
      await capture('design-768');
      await press('Back to recap');
    }
    await page.setViewportSize({ width: 320, height: 760 });
    await press('Try the bonus mission');
    const bonus = game.bonus;
    await press(game.testLabel);
    const status = view.locator('.ls-game [role=status].ls-viewer-stack');
    await expect(status).toContainText('Good test.');
    await press('Hint');
    await expect(status).toContainText(bonus.hints[0]);
    const other = everySetup(game, bonus).find(
      (s) =>
        game.evaluate(bonus, s).ok &&
        Object.keys(s).some((k) => s[k] !== bonus.solution[k]),
    );
    const answer = other ?? bonus.solution;
    await arrange(view, game, bonus, answer);
    await press(game.testLabel);
    await expect(status).toContainText(successLine(game, bonus, answer));
    await capture(bonus.id + '-320');
    await press('Finish the mission');
    await expect(view.getByText('You earned 265 XP')).toBeVisible();
    await page.reload();
    await expect(view.getByText('Your personal best is 265 XP.')).toBeVisible();
    expect(errors).toEqual([]);
  });
}
