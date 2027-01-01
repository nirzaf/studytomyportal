import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { games } from '../../lib/games';
import { GUIDE_TIMING } from '../../lib/guide/coach';
import type { GameDefinition, Level, Setup } from '../../lib/games/types';

// Each game has its own page at /games/<id>.
const circuits = 'circuit-town';
const bridge = 'plank-bridge';
const parade = 'toy-parade';

/** Long enough for Tomy to decide a learner is stuck. */
const stuck = GUIDE_TIMING.nudgeAfterMs + 2_000;

const tomy = (page: Page) =>
  page.getByRole('button', { name: 'Tomy, your helper: ask for help' });
const bubble = (page: Page) => page.locator('.tg-bubble');

async function play(page: Page, gameId: string) {
  await page.goto(`/games/${gameId}`);
  await expect(page.locator('[data-learning-ready]')).toBeVisible();
  const viewer = page.getByRole('region', { name: 'Lesson viewer' });
  await viewer.getByRole('button', { name: 'Play', exact: true }).click();
  await viewer.getByRole('button', { name: 'Start the game' }).click();
  await page.clock.runFor(1_500);
  // The hello never opens over a game's picture and controls.
  await expect(tomy(page)).toBeVisible();
  await expect(bubble(page)).toBeHidden();
  return viewer;
}

/** Says hello on the first activity of a visit, then gets out of the way. */
async function skipHello(page: Page) {
  await expect(bubble(page)).toContainText('Tomy');
  await page.getByRole('button', { name: /Tomy’s message$/ }).click();
  await expect(bubble(page)).toBeHidden();
}

/** A setup, different from the start, that does not solve the level. */
function wrongSetup(game: GameDefinition, level: Level): Setup {
  for (const control of game.controls(level, level.start)) {
    const values =
      control.kind === 'choice'
        ? control.options.map((option) => option.value)
        : [control.min, control.max];
    for (const value of values) {
      const setup = { ...level.start, [control.key]: value };
      if (value !== level.start[control.key] && !game.evaluate(level, setup).ok)
        return setup;
    }
  }
  throw new Error(`No wrong setup found for ${level.id}`);
}

async function arrange(
  viewer: Locator,
  game: GameDefinition,
  level: Level,
  setup: Setup,
) {
  for (const control of game.controls(level, level.start)) {
    const value = setup[control.key];
    if (value === level.start[control.key]) continue;
    if (control.kind === 'range')
      await viewer
        .getByRole('slider', { name: control.label })
        .fill(String(value));
    else
      await viewer
        .getByRole('group', { name: control.label, exact: true })
        .getByRole('button', {
          name: control.options.find((item) => item.value === value)?.label,
          exact: true,
        })
        .click();
  }
}

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  // These tests fast-forward Tomy's timers by minutes. With motion on, the
  // production build draws a WebGL frame for every faked animation frame,
  // which took up to a minute per test in CI. Reduced motion keeps Tomy's
  // hints and timing the same and draws each pose once.
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('a stuck learner gets a nudge, then the game’s own clues one at a time', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const game = games['circuit-town'];
  const level = game.levels[0];
  const viewer = await play(page, circuits);

  await page.clock.runFor(stuck);
  await expect(bubble(page)).toContainText('Read the task again');
  await expect(bubble(page)).toContainText(`“${game.testLabel}”`);
  await expect(
    page.getByRole('status').filter({ hasText: 'Tomy says:' }),
  ).toContainText('Read the task again');

  await bubble(page).getByRole('button', { name: 'Show a clue' }).click();
  await expect(bubble(page)).toContainText('Clue 1 of 3');
  await expect(bubble(page)).toContainText(level.hints[0]);
  // A clue from Tomy counts the same as the game's own Hint button.
  await expect(viewer.getByText(level.hints[0])).toBeVisible();

  await bubble(page).getByRole('button', { name: 'Another clue' }).click();
  await expect(bubble(page)).toContainText(level.hints[1]);
  await expect(viewer.getByText(level.hints[1])).toBeVisible();
  await bubble(page).getByRole('button', { name: 'Another clue' }).click();
  await expect(bubble(page)).toContainText(level.hints[2]);
  await bubble(page)
    .getByRole('button', { name: /Tomy’s message$/ })
    .click();
  await page
    .getByRole('button', { name: 'Tomy, your helper: ask for help' })
    .click();
  await expect(bubble(page)).toContainText('Clue 3 of 3');
  await expect(bubble(page)).toContainText(level.hints[2]);
  await expect(
    bubble(page).getByRole('button', { name: 'Another clue' }),
  ).toHaveCount(0);

  const scan = await new AxeBuilder({ page })
    .include('.tg-dock')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(scan.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(bubble(page)).toBeHidden();
  expect(errors).toEqual([]);
});

test('two unsuccessful tests in a row offer a clue straight away', async ({
  page,
}) => {
  const game = games['plank-bridge'];
  const level = game.levels[0];
  const viewer = await play(page, bridge);
  const test = viewer.getByRole('button', { name: game.testLabel });
  await test.click();
  await page.clock.runFor(1_500);
  await expect(bubble(page)).toBeHidden();
  await arrange(viewer, game, level, wrongSetup(game, level));
  await test.click();
  await page.clock.runFor(GUIDE_TIMING.busyGraceMs + 1_500);
  await expect(bubble(page)).toContainText('Want a small clue?');
});

test('Tomy waits while a slider is being dragged', async ({ page }) => {
  const viewer = await play(page, bridge);
  const slider = viewer.getByRole('slider').first();
  const box = await slider.boundingBox();
  if (!box) throw new Error('The slider is not visible');
  await page.mouse.move(box.x + 4, box.y + box.height / 2);
  await page.mouse.down();
  await page.clock.runFor(3 * stuck);
  await expect(bubble(page)).toBeHidden();
  await page.mouse.up();
  await page.clock.runFor(GUIDE_TIMING.nudgeAfterMs + 2_000);
  await expect(bubble(page)).toBeVisible();
});

test('quiet mode and hiding Tomy are remembered', async ({ page }) => {
  await play(page, circuits);
  await tomy(page).click();
  await expect(bubble(page)).toBeVisible();
  await bubble(page)
    .getByRole('button', { name: 'Only help when I tap' })
    .click();
  await page.reload();
  const viewer = page.getByRole('region', { name: 'Lesson viewer' });
  await viewer.getByRole('button', { name: 'Play', exact: true }).click();
  await viewer.getByRole('button', { name: 'Start the game' }).click();
  await page.clock.runFor(3 * stuck);
  await expect(tomy(page)).toBeVisible();
  await expect(bubble(page)).toBeHidden();

  await tomy(page).click();
  await expect(bubble(page)).toContainText('Show a clue');
  await bubble(page).getByRole('button', { name: 'Hide Tomy' }).click();
  await expect(tomy(page)).toHaveCount(0);
  await page.reload();
  await page.clock.runFor(1_500);
  await expect(page.getByRole('button', { name: 'Show Tomy' })).toBeVisible();
  await expect(tomy(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Show Tomy' }).click();
  await expect(tomy(page)).toBeVisible();
});

test('Year 1 hears the simplest wording', async ({ page }) => {
  await play(page, parade);
  await page.clock.runFor(stuck);
  await expect(bubble(page)).toContainText('Look at the picture.');
  await expect(
    bubble(page).getByRole('button', { name: 'Yes, a clue' }),
  ).toBeVisible();
});

test('Practice Lab questions get a nudge and their next hint, never the solution', async ({
  page,
}) => {
  await page.goto('/practice/L01?mode=independent');
  const lab = page.getByTestId('practice-lab');
  await expect(lab).toHaveAttribute('data-hydrated', 'true');
  await page.clock.runFor(1_500);
  await skipHello(page);
  await page.clock.runFor(stuck);
  await expect(bubble(page)).toContainText('Read the question slowly');
  await bubble(page).getByRole('button', { name: 'Show a clue' }).click();
  await expect(bubble(page)).toContainText('Clue 1 of');
  const clue = (await bubble(page).locator('.tg-text').innerText()).trim();
  await expect(lab.getByText(clue, { exact: true })).toBeVisible();
  await expect(lab.getByText('Worked Solution')).toHaveCount(0);
});

test('the daily challenge offers its hint to a stuck learner', async ({
  page,
}) => {
  await page.goto('/daily');
  await expect(page.getByText('DAILY CHALLENGE')).toBeVisible();
  await page.clock.runFor(1_500);
  await skipHello(page);
  await page.clock.runFor(stuck);
  await bubble(page).getByRole('button', { name: 'Show a clue' }).click();
  const clue = (await bubble(page).locator('.tg-text').innerText()).trim();
  await expect(
    page.locator('.play-panel').getByText(clue, { exact: true }),
  ).toBeVisible();
});

test('without WebGL Tomy is drawn flat, and reduced motion keeps it still', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...rest: unknown[]
    ) {
      if (kind === 'webgl' || kind === 'webgl2') return null;
      return (original as (...args: unknown[]) => unknown).call(
        this,
        kind,
        ...rest,
      );
    } as typeof original;
  });
  await play(page, circuits);
  await expect(tomy(page).locator('.tg-svg')).toBeVisible();
  await expect(tomy(page).locator('canvas')).toHaveCount(0);
  await page.clock.runFor(stuck);
  await expect(bubble(page)).toBeVisible();
  await expect(page.locator('.tg-dock')).toHaveAttribute(
    'data-flying',
    'false',
  );
});

test('anonymous coaching offers a separate manipulative and a real fractions practice', async ({
  page,
}) => {
  await page.goto('/');
  await tomy(page).click();
  await bubble(page).getByText('Show me how cuts work').click();
  await bubble(page).getByLabel('Pieces per third').press('ArrowRight');
  await expect(bubble(page)).toContainText('4/6');
  await bubble(page).getByText('Practise equivalent fractions').click();
  await expect(page.getByTestId('practice-lab')).toBeVisible();
  await expect(page).toHaveURL(/\/practice\/L17$/);
});

test('anonymous assessment never inherits Practice hints or speech', async ({
  page,
}) => {
  await page.goto('/');
  await tomy(page).click();
  await expect(bubble(page)).toBeVisible();
  await page.goto('/assessment/U01');
  await expect(
    page.getByRole('button', { name: /Submit Assessment/i }).first(),
  ).toBeVisible();
  await expect(page.locator('.tg-dock')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /hint/i })).toHaveCount(0);
});

test('a guided second hint stays in sync when Tomy reopens', async ({
  page,
}) => {
  await page.goto('/practice/L17?mode=guided');
  const lab = page.getByTestId('practice-lab');
  await expect(lab).toHaveAttribute('data-hydrated', 'true');
  await page.clock.runFor(1_500);
  await skipHello(page);
  await tomy(page).click();
  await bubble(page).getByRole('button', { name: 'Another clue' }).click();
  await expect(bubble(page)).toContainText('Clue 2 of 2');
  const second = (await bubble(page).locator('.tg-text').innerText()).trim();
  await expect(lab.getByText(second, { exact: true })).toBeVisible();
  await bubble(page)
    .getByRole('button', { name: /Tomy’s message$/ })
    .click();
  await tomy(page).click();
  await expect(bubble(page)).toContainText('Clue 2 of 2');
  await expect(bubble(page)).toContainText(second);
  await expect(
    bubble(page).getByRole('button', { name: 'Another clue' }),
  ).toHaveCount(0);
  await expect(lab.getByText('Worked Solution')).toHaveCount(0);
});
