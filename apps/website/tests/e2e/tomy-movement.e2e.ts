import { expect, test } from './portal';

test.use({ hasTouch: true });

test('Tomy holds a clear position through scroll bursts and opening a clue', async ({ page, portal }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  const avatar = dock.locator(':scope > button');
  await expect(avatar).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await avatar.evaluate(el => {
    const box = el.getBoundingClientRect();
    const input = document.createElement('input');
    input.id = 'tomy-obstacle';
    Object.assign(input.style, { position: 'fixed', top: box.y + 'px', left: box.x + 'px',
      width: box.width + 'px', height: box.height + 'px' });
    document.body.append(input);
  });
  await expect.poll(() => avatar.evaluate(el => {
    const a = el.getBoundingClientRect(), b = document.querySelector('#tomy-obstacle')!.getBoundingClientRect();
    return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom;
  })).toBe(true);
  const clear = await avatar.boundingBox();
  await avatar.click();
  await expect(dock.getByRole('region')).toBeVisible();
  expect(await avatar.boundingBox()).toEqual(clear);
  await page.keyboard.press('Escape');
  await expect(dock.getByRole('region')).toHaveCount(0);
  expect(await avatar.boundingBox()).toEqual(clear);
  const samples = await avatar.evaluate(async el => {
    const positions = new Set<string>();
    for (let k = 0; k < 32; k++) {
      window.scrollTo({ top: 80 * k, behavior: 'instant' });
      await new Promise(requestAnimationFrame);
      const { left, top } = el.getBoundingClientRect();
      positions.add(left + ',' + top);
      if (!el.isConnected) throw new Error('Tomy was replaced');
    }
    return positions.size;
  });
  expect(samples).toBe(1);
  await page.screenshot({ path: testInfo.outputPath('tomy-website-scroll-clearance.png') });
});

test('Tomy keeps a manual pin across cancelled touch drags, scrolling and rotation', async ({ page, portal, browserName }) => {
  test.skip(browserName !== 'chromium', 'Real touch sequences via Chromium DevTools');
  await page.setViewportSize({ width: 390, height: 844 });
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  const avatar = dock.locator(':scope > button');
  await expect(avatar).toBeVisible();
  const drag = async (x: number, y: number, cancel: boolean) => {
    const at = (await avatar.boundingBox())!;
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x + 32, y: at.y + 32 }] });
    for (const delta of [10, 5, 0]) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + delta, y }] });
    }
    await expect(dock).toHaveAttribute('data-dragging', 'true');
    await session.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] });
    await expect(dock).toHaveAttribute('data-dragging', 'false');
  };
  await drag(206, 250, false);
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  const at = await avatar.boundingBox();
  await drag(100, 600, true);
  expect(await avatar.boundingBox()).toEqual(at);
  await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }));
  await page.setViewportSize({ width: 844, height: 390 });
  await expect.poll(async () => (await avatar.boundingBox())!.x).toBeGreaterThan(at!.x);
  await avatar.tap();
  await expect(dock.getByRole('region')).toBeInViewport({ ratio: 0.99 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => avatar.boundingBox()).toEqual(at);
  await expect(dock.getByRole('region')).toBeInViewport({ ratio: 0.99 });
  await avatar.press('Home');
  await expect(dock).toHaveAttribute('data-pinned', 'false');
});

test('changing voice controls does not restart interrupted speech or replay a tap', async ({ portal, page }) => {
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  await dock.getByRole('button', { name: 'Ask Tomy' }).click();
  await dock.getByRole('button', { name: 'Unmute Tomy' }).click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await dock.getByRole('button', { name: 'Stop', exact: true }).click();
  await dock.getByText('Voice settings').click();
  await dock.getByLabel('Narration speed').selectOption('1.25');
  await dock.getByLabel(/Follow words/).check();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await dock.getByRole('button', { name: /Clue ·/ }).click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await page.keyboard.press('Escape');
  await expect(dock).toHaveAttribute('data-speaking', 'false');
});

test('Tomy stays quiet while resting and wakes on scroll without speaking', async ({ portal, page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  await expect(dock).toBeVisible();
  await page.clock.fastForward(22000);
  await expect(dock).toHaveAttribute('data-expression', 'waiting');
  await page.clock.fastForward(41000);
  await expect(dock).toHaveAttribute('data-expression', 'resting');
  await page.evaluate(() => document.dispatchEvent(new Event('scroll')));
  await expect(dock).toHaveAttribute('data-expression', 'idle');
  await expect(dock.getByRole('region')).toHaveCount(0);
  await expect(dock.locator('canvas')).toHaveCount(0);
  expect(portal.requests.filter(url => url.pathname.endsWith('.mp3'))).toEqual([]);
});

test('a manual grab takes over from a walkthrough drag and restores pointer capture', async ({ portal, page }) => {
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  const avatar = dock.locator(':scope > button');
  await avatar.press('ArrowUp');
  await page.locator('#activities').getByRole('button', { name: 'Show me' }).first().click();
  const comma = page.locator('[data-guide="comma"]');
  await expect(page.locator('[data-guide-hand="comma"]')).toBeVisible();
  const start = (await avatar.boundingBox())!;
  const go = page.getByRole('button', { name: 'Do this step for me', exact: true });
  await go.click();
  await expect.poll(() => comma.evaluate(el => Object.hasOwn(el, 'setPointerCapture'))).toBe(true);
  await page.mouse.move(start.x + 32, start.y + 32);
  await page.mouse.down();
  await page.mouse.move(220, 210, { steps: 4 });
  await expect(dock).toHaveAttribute('data-dragging', 'true');
  await page.mouse.up();
  await expect(dock).toHaveAttribute('data-dragging', 'false');
  expect(await comma.evaluate(el => Object.hasOwn(el, 'setPointerCapture'))).toBe(false);
  expect((await avatar.boundingBox())!.x).toBeCloseTo(188);
  await expect(dock.getByRole('region')).toHaveCount(0);
});
