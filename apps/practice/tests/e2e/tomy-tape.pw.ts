import { expect, test, type Page } from '@playwright/test';

const avatar = (page: Page) => page.locator('.tg-avatar');
const figure = (page: Page) => page.locator('.tg-figure');
const tape = (page: Page) => figure(page).locator('.tg-svg-tape');
const toggle = (page: Page, muted: boolean) =>
  page.getByRole('button', {
    name: muted ? 'Unmute Tomy' : 'Mute Tomy',
    exact: true,
  });

// Exercise a returning learner's saved opt-in without overwriting a later mute.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('studytomy:guide') === null)
      localStorage.setItem('studytomy:guide', JSON.stringify({ muted: false }));
  });
});

test('the flat mute tape covers the mouth, stays on after reload and removes without motion', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(figure(page)).toHaveAttribute('data-muted', 'false');
  await expect(tape(page)).toHaveCSS('opacity', '0');
  await avatar(page).click();
  const original = await avatar(page).elementHandle();
  await toggle(page, false).click();
  await expect(figure(page)).toHaveAttribute('data-muted', 'true');
  await expect(tape(page)).toHaveCSS('opacity', '1');
  await page.screenshot({
    path: testInfo.outputPath('tomy-practice-muted-390.png'),
  });
  await expect(
    figure(page).locator('linearGradient[id$=tape] stop').nth(1),
  ).toHaveAttribute('stop-color', '#d4d6d9');
  await expect(page.locator('.tg-dock')).toHaveAttribute(
    'data-speaking',
    'false',
  );
  const cover = await tape(page).evaluate((el) => {
    const strip = (el as SVGGraphicsElement).getBBox();
    const mouth = el
      .parentElement!.querySelector<SVGGraphicsElement>('.tg-svg-mouth')!
      .getBBox();
    return (
      strip.x <= mouth.x &&
      strip.y <= mouth.y &&
      strip.x + strip.width >= mouth.x + mouth.width &&
      strip.y + strip.height >= mouth.y + mouth.height
    );
  });
  expect(cover).toBe(true);
  expect(
    await original!.evaluate(
      (el) => el === document.querySelector('.tg-avatar'),
    ),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(figure(page)).toHaveAttribute('data-muted', 'true');
  await expect(tape(page)).toHaveCSS('opacity', '1');
  await avatar(page).click();
  await toggle(page, true).click();
  await expect(figure(page)).toHaveAttribute('data-muted', 'false');
  await expect(tape(page)).toHaveCSS('transition-duration', '0s');
  await expect(tape(page)).toHaveCSS('opacity', '0');
  await page.screenshot({
    path: testInfo.outputPath('tomy-practice-unmuted-390.png'),
  });
  for (const width of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(avatar(page)).toBeInViewport();
    await expect(tape(page)).toHaveCSS('opacity', '0');
    await page.screenshot({
      path: testInfo.outputPath(`tomy-practice-${width}.png`),
    });
  }
});

test('muted Tomy keeps his cue across turns, rapid toggles, WebGL fallback and scroll', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/progress');
  await expect(avatar(page)).toBeVisible();
  await expect(
    figure(page).locator('canvas').or(figure(page).locator('svg')).first(),
  ).toBeVisible();
  await avatar(page).click();
  const original = await avatar(page).elementHandle();
  const paintedTape = () =>
    figure(page).evaluate((el) => {
      if (el.getAttribute('data-ready') === 'true') {
        const gl = el.querySelector('canvas')!.getContext('webgl')!;
        const program = gl.getParameter(
          gl.CURRENT_PROGRAM,
        ) as WebGLProgram | null;
        const location = program && gl.getUniformLocation(program, 'uTape');
        return program && location
          ? Number(gl.getUniform(program, location))
          : -1;
      }
      const strip = el.querySelector('.tg-svg-tape');
      return strip ? 1 - Number(getComputedStyle(strip).opacity) : -1;
    });
  await toggle(page, false).click();
  await expect.poll(paintedTape).toBe(0);
  await page.screenshot({
    path: testInfo.outputPath('tomy-practice-motion-muted.png'),
  });
  await toggle(page, true).click();
  await expect.poll(paintedTape).toBe(1);
  await page.screenshot({
    path: testInfo.outputPath('tomy-practice-motion-unmuted.png'),
  });
  await toggle(page, false).click();
  await toggle(page, true).click();
  await toggle(page, false).click();
  await expect.poll(paintedTape).toBe(0);
  // Simulate the real context-loss fallback. Its tape must inherit the same
  // preference, even if a device had already chosen the SVG.
  await figure(page).evaluate((el) =>
    el
      .querySelector('canvas')
      ?.dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
  );
  await expect(tape(page)).toHaveCSS('opacity', '1');
  await expect(figure(page).locator('canvas')).toHaveCount(0);
  await toggle(page, true).click();
  await expect(tape(page)).toHaveCSS('transition-duration', '0.36s, 0.2s');
  await expect(tape(page)).toHaveCSS('opacity', '0');
  await toggle(page, false).click();
  await expect(tape(page)).toHaveCSS('opacity', '1');
  await page.keyboard.press('Escape');
  await avatar(page).focus();
  await page.keyboard.press('ArrowLeft');
  await page.evaluate(() => window.scrollBy(0, 500));
  await expect(avatar(page)).toBeInViewport();
  await expect(tape(page)).toHaveCSS('opacity', '1');
  expect(
    await original!.evaluate(
      (el) => el === document.querySelector('.tg-avatar'),
    ),
  ).toBe(true);
});
