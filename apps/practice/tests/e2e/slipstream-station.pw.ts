import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { join } from 'node:path';
import {
  slipstreamStation as game,
  observation,
} from '@studytomy/game-engine/slipstream-station';
import { arrange } from '../arrange-game';

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 960 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/games/slipstream-station');
  await expect(page.locator('[data-learning-ready]')).toBeVisible();
  const viewer = page.getByRole('region', { name: 'Lesson viewer' });
  const button = (name: string) =>
    viewer.getByRole('button', { name, exact: true });
  await button('Play').click();
  await button('Start the game').press('Enter');
  await button('Sound').click();
  await expect(button('Sound')).toHaveAttribute('aria-pressed', 'false');
  const avatar = page.locator('.tg-avatar');
  await expect(avatar).toBeVisible();
  await page.keyboard.press('Escape');
  return {
    viewer,
    button,
    picture: viewer.locator('svg.ls-game-scene'),
    caption: viewer.locator('figcaption').first(),
  };
}
for (const width of [320, 390, 768, 1024, 1440]) {
  test(`Slipstream force instruments, contact feedback and responsive geometry · ${width}px`, async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const { viewer, button, picture, caption } = await open(page, width);
    const capture = async (name: string) => {
      await picture.scrollIntoViewIfNeeded();
      await expect(picture).toBeInViewport({ ratio: 0.9 });
      await picture.screenshot({
        path: process.env.GAME_REVIEW_DIR
          ? join(
              process.env.GAME_REVIEW_DIR,
              'slipstream-station',
              `${name}-${width}.png`,
            )
          : info.outputPath(`${name}-${width}.png`),
        animations: 'disabled',
      });
    };
    const first = game.levels[0];
    await expect(picture.locator('[data-scale-reading="4"]')).toHaveCount(1);
    await arrange(viewer, game, first, { payload: 3, arrow: 'up', unit: 'N' });
    await expect(picture.locator('[data-scale-reading="6"]')).toHaveCount(1);
    await capture('gravity-proposal');
    await button(game.testLabel).press('Enter');
    await expect(
      viewer.getByText(game.misconceptions.gravity, { exact: true }),
    ).toBeVisible();
    await expect(caption).toContainText(
      'Gravity pulls the payload towards Earth.',
    );
    await arrange(viewer, game, first, first.solution);
    await button(game.testLabel).press('Enter');
    await expect(button('Next level')).toBeVisible();
    await capture('weight-correct');
    await button('Next level').press('Enter');
    const balance = game.levels[1];
    await arrange(viewer, game, balance, {
      left: 2,
      right: 4,
      predict: 'steady',
    });
    await expect(picture.locator('[data-left-force="2"]')).toHaveCount(1);
    await expect(picture.locator('[data-right-force="4"]')).toHaveCount(1);
    const lengths = await picture
      .locator('[data-left-force] line, [data-right-force] line')
      .evaluateAll((lines) =>
        lines.map((line) =>
          Math.abs(
            Number(line.getAttribute('x2')) - Number(line.getAttribute('x1')),
          ),
        ),
      );
    expect(lengths).toEqual([24, 48]);
    await button(game.testLabel).press('Enter');
    await expect(
      viewer.getByText(game.misconceptions.resultant, { exact: true }),
    ).toBeVisible();
    await expect(caption).toContainText('2 N to the right');
    await arrange(viewer, game, balance, balance.solution);
    await button(game.testLabel).press('Enter');
    await expect(caption).toContainText(observation(balance, balance.solution));
    await capture('balanced-trolley');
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
test('Slipstream moves the actual winch sliders by dragging the diagram; touch and keyboard equivalents remain', async ({
  page,
}) => {
  const { viewer, button, picture } = await open(page, 1024);
  const first = game.levels[0];
  await arrange(viewer, game, first, first.solution);
  await button(game.testLabel).click();
  await button('Next level').click();
  await picture.scrollIntoViewIfNeeded();
  const box = await picture.boundingBox();
  if (!box) throw Error('Missing diagram');
  const at = (x: number, y: number) =>
    [box.x + (x / 480) * box.width, box.y + (y / 260) * box.height] as const;
  await page.mouse.move(...at(185, 108));
  await page.mouse.down();
  await page.mouse.move(...at(208, 108), { steps: 8 });
  await page.mouse.up();
  const left = viewer.getByRole('slider', { name: 'Left pull', exact: true });
  await expect(left).toHaveValue('2');
  await left.press('ArrowRight');
  await expect(left).toHaveValue('4');
  await expect(picture.locator('[data-left-force="4"]')).toHaveCount(1);
});
test('Slipstream makes controlled trial states visible and supports actual optional 3D at 390px', async ({
  page,
}, info) => {
  const { viewer, button, picture, caption } = await open(page, 390);
  await button('3D model').click();
  const stage = viewer.getByRole('img', { name: /turn the 3D model/ });
  // The software-rendered CI GPU actually created this canvas 7.39s
  // after selection while the old 5s visibility poll had already timed
  // out. Require genuine renderer creation and the disappearance of its
  // loader within a bounded 15s initialization budget, then rotate it.
  await expect(viewer.locator('.ls-game-3d')).toHaveAttribute(
    'data-ready',
    'true',
    {
      timeout: 15_000,
    },
  );
  await expect(stage.locator('canvas')).toBeVisible();
  await expect(
    viewer.getByText('Loading the 3D view…', { exact: true }),
  ).toHaveCount(0);
  await stage.focus();
  await stage.press('ArrowRight');
  await stage.screenshot({ path: info.outputPath('3d-instrument.png') });
  await button('Flat picture').click();
  await expect(picture).toBeVisible();
  for (const l of game.levels.slice(0, 7)) {
    await expect(
      viewer.getByRole('heading', { name: l.name, exact: true }),
    ).toBeVisible();
    await arrange(viewer, game, l, l.solution);
    await button(game.testLabel).click();
    await button('Next level').click();
  }
  const final = game.levels[7];
  await arrange(viewer, game, final, { ...final.solution, medium: 'air' });
  await button(game.testLabel).click();
  await expect(
    viewer.getByText(game.misconceptions.controlled, { exact: true }),
  ).toBeVisible();
  await arrange(viewer, game, final, { ...final.solution, predict: 'more' });
  await button(game.testLabel).click();
  await expect(
    viewer.getByText(game.misconceptions.prediction, { exact: true }),
  ).toBeVisible();
  await arrange(viewer, game, final, { ...final.solution, shape: 'tapered' });
  await expect(
    picture.locator('[data-bay="Your test"] [data-test-shape="tapered"]'),
  ).toHaveCount(1);
  await button(game.testLabel).click();
  await expect(caption).toContainText('Less model resistance');
  await expect(
    picture.locator(
      '[data-resistance-direction="left"][data-magnitude="not-to-scale"]',
    ),
  ).toHaveCount(2);
  await picture.scrollIntoViewIfNeeded();
  await picture.screenshot({ path: info.outputPath('tapered-solution.png') });
  // 3D remains optional; it uses the same solved rather than predicted state.
  await button('3D model').click();
  await expect(stage.locator('canvas')).toBeVisible();
  await stage.screenshot({ path: info.outputPath('3d-tunnel.png') });
  await button('Flat picture').click();
  await expect(picture).toBeVisible();
});
test('Slipstream flat apparatus works when WebGL2 is unavailable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'WebGL2RenderingContext', {
      value: undefined,
      configurable: true,
    });
    const draw = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof draw>
    ) {
      if (args[0] === 'webgl2') return null;
      return draw.apply(this, args);
    } as typeof draw;
  });
  const { viewer, button, picture } = await open(page, 390);
  await expect(button('3D model')).toHaveCount(0);
  const l = game.levels[0];
  await arrange(viewer, game, l, l.solution);
  await button(game.testLabel).click();
  await expect(picture.locator('[data-trial-result="shown"]')).toHaveCount(1);
});

test.describe('Slipstream comparison rail', () => {
  test.use({ hasTouch: true });
  for (const [width, motion] of [
    [320, 'no-preference'],
    [320, 'reduce'],
    [390, 'no-preference'],
    [390, 'reduce'],
    [768, 'no-preference'],
    [768, 'reduce'],
  ] as const) {
    test(`Slipstream dual-apparatus comparison keeps Tomy in the clear rail during scrolling · ${width}px ${motion}`, async ({
      page,
    }, info) => {
      const { viewer, button } = await open(page, width);
      const avatar = page.locator('.tg-avatar');
      const dock = page.locator('.tg-dock');
      const rail = viewer.locator('[data-tomy-rail="comparison"]');
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const original = await avatar.elementHandle();
      const figure = await avatar.locator('.tg-figure').elementHandle();
      const stableHeading = async (name: string) => {
        await expect(
          viewer.getByRole('heading', { name, exact: true }),
        ).toBeFocused();
        // There must be no outstanding programmatic page pan from the old
        // panel. Otherwise a rapid next touch can hit a different control.
        expect(
          await page.evaluate(async () => {
            const top = window.scrollY;
            let drift = 0;
            for (let i = 0; i < 12; i++) {
              await new Promise<void>((resolve) =>
                requestAnimationFrame(() => resolve()),
              );
              drift = Math.max(drift, Math.abs(window.scrollY - top));
            }
            return drift;
          }),
        ).toBeLessThanOrEqual(1);
      };
      const rest = async () => {
        await expect(dock).toHaveAttribute('data-compact', 'true');
        await expect(dock).not.toHaveAttribute('data-travel', /.+/);
        await expect
          .poll(() =>
            avatar.evaluate(
              (node) =>
                node
                  .getAnimations()
                  .filter((animation) => animation instanceof CSSTransition)
                  .length,
            ),
          )
          .toBe(0);
        await expect(avatar).toBeInViewport({ ratio: 1 });
      };
      // Replay the real core campaign as the precondition. The separate core
      // scroll suite already covers normal-motion play at all five widths;
      // avoid spending this rail-specific test's 60s budget animating setup.
      // Switch to the requested mode *before* entering recap so the original
      // guide motion into/out of the comparison rail remains exercised.
      for (const l of game.levels) {
        await arrange(viewer, game, l, l.solution);
        await button(game.testLabel).tap();
        if (l === game.levels.at(-1)) {
          await page.emulateMedia({ reducedMotion: motion });
          expect(
            await page.evaluate(
              () => matchMedia('(prefers-reduced-motion: reduce)').matches,
            ),
          ).toBe(motion === 'reduce');
        }
        await button(
          l === game.levels.at(-1) ? 'Finish the mission' : 'Next level',
        ).tap();
      }
      await expect(rail).toBeVisible();
      await stableHeading('Mission complete!');
      await rest();
      const comparison = game.compareEndings!;
      const finale = game.levels.at(-1)!;
      await button(comparison.buttonLabel).tap();
      await stableHeading(comparison.buttonLabel);
      await button('Skip prediction').tap();
      await stableHeading(comparison.buttonLabel);
      await arrange(
        viewer,
        game,
        finale,
        { ...finale.solution, shape: 'tapered' },
        comparison.initialSetup?.(finale.solution, finale) ?? finale.start,
        comparison.lockedKeys,
      );
      await button(game.testLabel).click();
      await expect(
        viewer.getByText('Second valid ending found', { exact: true }),
      ).toBeVisible();
      await rest();
      const pictures = rail.locator('svg.ls-game-scene');
      await expect(pictures).toHaveCount(2);
      const frames = await page.evaluate(async () => {
        const a = document.querySelector('.tg-avatar')!;
        const fixed = a.getBoundingClientRect();
        const targets = [
          ...document.querySelectorAll(
            '[data-tomy-rail="comparison"] svg.ls-game-scene, [data-tomy-rail="comparison"] button, [data-tomy-rail="comparison"] input, [data-tomy-rail="comparison"] figcaption',
          ),
        ];
        const diagrams = [
          ...document.querySelectorAll(
            '[data-tomy-rail="comparison"] svg.ls-game-scene',
          ),
        ];
        const points = [
          window.scrollY,
          ...diagrams.map((diagram) =>
            Math.max(
              0,
              diagram.getBoundingClientRect().top + window.scrollY - 250,
            ),
          ),
          document.documentElement.scrollHeight,
          0,
        ];
        const errors: string[] = [];
        let count = 0;
        for (const point of [...points, ...points.slice().reverse()]) {
          scrollTo({ top: point, behavior: 'instant' });
          for (let i = 0; i < 4; i++) {
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() => resolve()),
            );
            const box = a.getBoundingClientRect();
            const style = getComputedStyle(a);
            if (
              Math.hypot(box.x - fixed.x, box.y - fixed.y) > 1 ||
              Math.abs(box.width - fixed.width) > 1
            )
              errors.push('moved during comparison scroll');
            if (
              box.width < 24 ||
              box.left < 0 ||
              box.right > innerWidth ||
              box.top < 0 ||
              box.bottom > innerHeight ||
              Number(style.opacity) < 0.9 ||
              style.visibility !== 'visible'
            )
              errors.push('invisible or outside the viewport');
            for (const target of targets) {
              const b = target.getBoundingClientRect();
              if (
                Math.min(box.right, b.right) - Math.max(box.left, b.left) > 1 &&
                Math.min(box.bottom, b.bottom) - Math.max(box.top, b.top) > 1
              )
                errors.push('covered comparison/control');
            }
            const hit = document.elementFromPoint(
              box.x + box.width / 2,
              box.y + box.height / 2,
            );
            if (!hit || !a.contains(hit)) errors.push('not tappable');
            count++;
          }
        }
        return { count, errors: [...new Set(errors)] };
      });
      expect(frames.count).toBeGreaterThan(30);
      expect(frames.errors).toEqual([]);
      await pictures.last().scrollIntoViewIfNeeded();
      await pictures
        .last()
        .screenshot({ path: info.outputPath('alternate-rail-clear.png') });
      await page.screenshot({
        path: info.outputPath('alternate-viewport.png'),
      });
      expect(
        await original?.evaluate(
          (node) => node === document.querySelector('.tg-avatar'),
        ),
      ).toBe(true);
      expect(
        await figure?.evaluate(
          (node) => node === document.querySelector('.tg-figure'),
        ),
      ).toBe(true);
      // An intentional user position is not overwritten by the activity's rail.
      await avatar.press('ArrowLeft');
      await expect(dock).toHaveAttribute('data-pinned', 'true');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await expect(dock).toHaveAttribute('data-pinned', 'true');
      await avatar.press('Home');
      await expect(dock).toHaveAttribute('data-pinned', 'false');
      await page.keyboard.press('Escape');
      await rest();
      await avatar.tap();
      await expect(dock.locator('.tg-bubble')).toBeVisible();
      await page.keyboard.press('Escape');
      await rest();
      await button('Back to recap').tap();
      await stableHeading('Mission complete!');
      await button('Design your own').tap();
      await expect(rail).toBeVisible();
      await stableHeading(game.design!.name);
      await rest();
      await button('Preview').tap();
      await expect(
        viewer.getByText('Look at the result', { exact: true }),
      ).toBeVisible();
      await button('Back to recap').tap();
      await stableHeading('Mission complete!');
      await button('Try the bonus mission').tap();
      await expect(rail).toHaveCount(0);
      await expect(
        viewer.getByRole('heading', { name: game.bonus.name, exact: true }),
      ).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});
