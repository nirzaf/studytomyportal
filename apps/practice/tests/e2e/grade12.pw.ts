import { expect, test, type Page } from '@playwright/test';
import { games } from '../../lib/games';
import { clipUrl } from '../../lib/guide/voice';

const city = games['sideways-city'];
const region = (page: Page) =>
  page.getByRole('region', { name: 'Lesson viewer' });
async function ready(page: Page, id: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/games/' + id);
  await expect(page.locator('[data-learning-ready]')).toBeVisible();
  return region(page);
}

test('Grade 12 keyboard journey keeps review and designs playable without storage or WebGL', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', {
      value: undefined,
    });
    const draw = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof draw>
    ) {
      if (args[0] === 'webgl2') return null;
      return draw.apply(this, args);
    } as typeof draw;
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage denied', 'QuotaExceededError');
    };
  });
  const viewer = await ready(page, city.id);
  const button = (name: string) =>
    viewer.getByRole('button', { name, exact: true });
  await button('Play').press('Enter');
  await button('Start the game').press('Space');
  await expect(button('3D model')).toHaveCount(0);
  const route = [...city.levels.slice(0, 7), city.reviews[0], city.levels[7]];
  for (const [i, l] of route.entries()) {
    await expect(
      viewer.getByRole('heading', { name: l.name, exact: true }),
    ).toBeFocused();
    if (i === 0) {
      await button('Sound').press('Space');
      await expect(button('Sound')).toHaveAttribute('aria-pressed', 'false');
    }
    if (i === 2 || i === 5) await button('Hint').press('Enter');
    for (const control of city.controls(l, l.start)) {
      const key = control.key;
      if (control.kind === 'range') {
        const slider = viewer.getByRole('slider', {
          name: control.label,
          exact: true,
        });
        const by = +l.solution[key] - +l.start[key];
        for (let step = 0; step < Math.abs(by); step++)
          await slider.press(by > 0 ? 'ArrowRight' : 'ArrowLeft');
        await expect(slider).toHaveValue(String(l.solution[key]));
      } else {
        const group = viewer.getByRole('group', {
          name: control.label,
          exact: true,
        });
        const current = control.options.findIndex(
          (o) => o.value === l.start[key],
        );
        const target = control.options.findIndex(
          (o) => o.value === l.solution[key],
        );
        for (let step = 0; step < Math.abs(target - current); step++)
          await group
            .getByRole('button', { pressed: true })
            .press(target > current ? 'ArrowRight' : 'ArrowLeft');
        await expect(
          group.getByRole('button', {
            name: control.options[target].label,
            exact: true,
          }),
        ).toHaveAttribute('aria-pressed', 'true');
      }
    }
    await button(city.testLabel).press('Enter');
    await expect(viewer.getByText('It works!', { exact: true })).toBeVisible();
    await page.keyboard.press('Tab');
    await button(
      i === route.length - 1 ? 'Finish the mission' : 'Next level',
    ).press('Space');
  }
  await expect(viewer.getByText('You earned 250 XP')).toBeVisible();
  await expect(viewer.getByText(/couldn’t save your badges/)).toBeVisible();
  await expect(button('Try the bonus mission')).toHaveCount(0);
  await button(city.compareEndings!.buttonLabel).press('Enter');
  await button('Back to recap').press('Enter');
  await button('Design your own').press('Enter');
  await button('Preview').press('Enter');
  await expect(viewer.getByText(/two paths have collapsed/)).toBeVisible();
  await button('Back to recap').press('Enter');
  await expect(viewer.getByText('You earned 250 XP')).toBeVisible();
  await expect(button('Try the bonus mission')).toHaveCount(0);
  await viewer
    .getByRole('link', { name: 'Finish', exact: true })
    .press('Enter');
  await expect(page).toHaveURL(/\/games$/);
  expect(errors).toEqual([]);
});

test.describe('Grade 12 touch interaction', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('the whole stage show can be directed by taps alone', async ({
    page,
  }) => {
    const game = games['room-in-words'];
    const viewer = await ready(page, game.id);
    const tap = (name: string) =>
      viewer.getByRole('button', { name, exact: true }).tap();
    await tap('Play');
    await tap('Start the game');
    await tap('Sound');
    for (const level of game.levels) {
      for (const c of game.controls(level, level.start)) {
        if (c.kind !== 'choice') throw Error('Unexpected slider');
        const choice = c.options.find(
          (o) => o.value === level.solution[c.key],
        )!;
        await viewer
          .getByRole('group', { name: c.label, exact: true })
          .getByRole('button', { name: choice.label, exact: true })
          .tap();
      }
      await tap(game.testLabel);
      await tap(level.stage === 7 ? 'Finish the mission' : 'Next level');
    }
    await expect(viewer.getByText('You earned 240 XP')).toBeVisible();
  });
});

test('a blocked recording leaves the written instructions and controls usable', async ({
  page,
}) => {
  const spoken = city.levels[0].task;
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined });
  });
  await page.route('**' + clipUrl(spoken), (route) => route.abort());
  const viewer = await ready(page, city.id);
  const button = (name: string) =>
    viewer.getByRole('button', { name, exact: true });
  await button('Play').click();
  await button('Replay scene').click();
  await button('Start the game').click();
  await button('Hear narrator').click();
  await expect(viewer.getByText(/Audio unavailable/)).toBeVisible();
  await expect(viewer.getByText(spoken, { exact: true })).toBeVisible();
  await button(city.testLabel).click();
  await expect(viewer.getByText('Good test. Let’s look closer.')).toBeVisible();
  await button('East component x: more').click();
  await button('East component x: less').click();
  await button(city.testLabel).click();
  await expect(viewer.getByText('Same setup', { exact: true })).toBeVisible();
  await expect(
    viewer.getByText('Another way to picture it', { exact: true }),
  ).toHaveCount(0);
});

test('the WebGL tabletop follows the phone width and preserves an edited route', async ({
  page,
}) => {
  const viewer = await ready(page, city.id);
  const button = (name: string) =>
    viewer.getByRole('button', { name, exact: true });
  await button('Play').click();
  await button('Start the game').click();
  await button('East component x: more').click();
  const scene = viewer.locator('svg.ls-game-scene');
  if (await button('3D model').isVisible()) {
    await button('3D model').click();
    await expect(
      viewer
        .locator('.ls-game-3d[data-ready="true"]')
        .or(viewer.getByText(/Showing the flat picture instead/)),
      // The cinematic tabletop set is heavier; allow slow software GPUs
      // longer to load the 3D chunk and draw the first frame.
    ).toBeVisible({ timeout: 20_000 });
    await page.setViewportSize({ width: 320, height: 800 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(320);
    await button('Flat picture').click();
  }
  await expect(scene).toBeVisible();
  await expect(
    viewer.getByRole('slider', { name: 'East component x', exact: true }),
  ).toHaveValue('2');
});
