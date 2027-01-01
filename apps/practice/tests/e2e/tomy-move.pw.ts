import { expect, test, type Page } from '@playwright/test';
import { tricks } from '@studytomy/tomy/reaction';
import { compositedMessageOpacity } from '../../../../packages/tomy/message-contrast.test-support';

async function drag(
  page: Page,
  x: number,
  y: number,
  during?: () => Promise<void>,
) {
  const avatar = page.locator('.tg-avatar');
  await expect(avatar).toBeVisible();
  // Tomy first glides clear of the page. Wait until he rests, or the press misses him.
  await avatar.click({ trial: true });
  const rect = await avatar.boundingBox();
  if (!rect) throw new Error('No avatar');
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.down();
  try {
    await page.mouse.move(x, y, { steps: 6 });
    await during?.();
  } finally {
    await page.mouse.up();
  }
}

test('dragging does not tap, and the bubble stays reachable after moving and rotating', async ({
  page,
}) => {
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  const avatar = dock.locator('.tg-avatar');
  const bubble = dock.locator('.tg-bubble');
  await drag(page, 1, 1);
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await expect(bubble).toBeHidden();
  await expect(avatar).not.toHaveAttribute('data-trick', /.+/);
  await page.addInitScript(() => {
    // Inspect the first visible restored pin, not a later completed travel
    // after a Playwright click's actionability wait.
    const observe = () => {
      const dock = document.querySelector<HTMLElement>(
        '.tg-dock[data-pinned="true"]',
      );
      const avatar = dock?.querySelector('.tg-avatar');
      const box = avatar?.getBoundingClientRect();
      if (dock && box && box.width > 0 && box.height > 0) {
        const restored = {
          x: box.x,
          y: box.y,
          moving: dock
            .getAnimations({ subtree: true })
            .some((a) => a.id === 'tg-travel'),
        };
        dock.dataset.restoredPinProof = JSON.stringify(restored);
      } else requestAnimationFrame(observe);
    };
    requestAnimationFrame(observe);
  });
  await page.reload();
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await expect(dock).toHaveAttribute('data-restored-pin-proof', /.+/);
  const firstPin = JSON.parse(
    (await dock.getAttribute('data-restored-pin-proof'))!,
  );
  expect(firstPin.moving).toBe(false);
  expect(firstPin.x).toBeCloseTo(12, 0);
  expect(firstPin.y).toBeCloseTo(12, 0);
  await expect(avatar).toBeInViewport({ ratio: 1 });
  await avatar.click();
  await expect(bubble).toBeInViewport({ ratio: 1 });
  const origin = await avatar.boundingBox();
  expect(origin?.x).toBeCloseTo(12, 0);
  expect(origin?.y).toBeCloseTo(12, 0);
  await page.setViewportSize({ width: 375, height: 667 });
  await drag(page, 190, 335, async () => {
    await expect(dock).toHaveAttribute('data-dragging', 'true');
    expect(await bubble.evaluate(compositedMessageOpacity)).toBe(1);
    await expect(bubble).toBeInViewport({ ratio: 1 });
  });
  await expect(bubble).toBeVisible();
  await expect(bubble).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 720, height: 360 });
  await expect(bubble).toBeInViewport({ ratio: 1 });
  await expect(avatar).toBeInViewport({ ratio: 1 });
  await avatar.press('ArrowRight');
  await expect
    .poll(async () => (await avatar.boundingBox())?.x)
    .toBeGreaterThan(320);
  await avatar.press('Home');
  await expect(dock).toHaveAttribute('data-pinned', 'false');
  await expect(bubble).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(bubble).toBeHidden();
});

test('successive taps change tricks, mute silences effects and reduced motion keeps help available', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('studytomy:guide', JSON.stringify({ muted: false }));
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      document.body.dataset.cues = String(
        Number(document.body.dataset.cues || 0) + 1,
      );
      start.call(this, when);
    };
  });
  await page.goto('/');
  const avatar = page.locator('.tg-avatar');
  const cues = () => page.locator('body').getAttribute('data-cues');
  let previous: string | null = null;
  for (let i = 0; i < 3; i++) {
    const before = Number(await cues());
    await avatar.click();
    const trick = await avatar.getAttribute('data-trick');
    expect(tricks).toContain(trick);
    expect(trick).not.toEqual(previous);
    previous = trick;
    await expect.poll(async () => Number(await cues())).toBeGreaterThan(before);
  }
  await page.getByRole('button', { name: 'Mute Tomy', exact: true }).click();
  const muted = await cues();
  await avatar.click();
  await expect(avatar).not.toHaveAttribute('data-trick', previous!);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await avatar.click();
  await expect(page.locator('.tg-bubble')).toBeVisible();
  await expect(avatar).not.toHaveAttribute('data-trick', /.+/);
  expect(await cues()).toBe(muted);
  expect(errors).toEqual([]);
});

test('scrolling defers obstacle reads and help keeps the cleared spot', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1120, height: 720 });
  // This page leaves both edges free, so only the test’s obstacle moves Tomy.
  await page.goto('/progress');
  const avatar = page.locator('.tg-avatar'),
    dock = page.locator('.tg-dock');
  await expect(avatar).toBeVisible();
  await page.evaluate(() => {
    const obstacle = document.createElement('div');
    obstacle.dataset.tomyAvoid = '';
    obstacle.style.cssText =
      'position:absolute;right:10px;top:630px;width:130px;height:2900px;pointer-events:none';
    const bounds = obstacle.getBoundingClientRect.bind(obstacle);
    obstacle.getBoundingClientRect = () => {
      obstacle.dataset.reads = String(Number(obstacle.dataset.reads ?? 0) + 1);
      return bounds();
    };
    document.body.appendChild(obstacle);
  });
  await expect
    .poll(async () => (await dock.boundingBox())?.y)
    .toBeCloseTo(510, 0);
  await dock.evaluate(async (node) => {
    await Promise.all(node.getAnimations().map((a) => a.finished));
  });
  const samples = await page.evaluate(async () => {
    const obstacle = document.querySelector<HTMLElement>(
      '[data-tomy-avoid][data-reads]',
    )!;
    const dock = document.querySelector('.tg-dock')!;
    const reads = Number(obstacle.dataset.reads);
    const spots = new Set<number>();
    for (let i = 0; i <= 30; i++) {
      scrollTo({
        top: Math.round(550 * (1 - Math.cos((i * Math.PI) / 15))),
        behavior: 'instant',
      });
      await new Promise(requestAnimationFrame);
      spots.add(Math.round(dock.getBoundingClientRect().top));
    }
    return { spots: spots.size, reads: Number(obstacle.dataset.reads) - reads };
  });
  expect(samples.spots).toBe(1);
  expect(samples.reads).toBeLessThanOrEqual(1);
  const before = await dock.boundingBox();
  await avatar.click();
  await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
  expect(await dock.boundingBox()).toEqual(before);
  await page.keyboard.press('Escape');
  await expect(dock.locator('.tg-bubble')).toBeHidden();
  expect(await dock.boundingBox()).toEqual(before);
  await expect(avatar).toHaveCSS('translate', 'none');
});

test('the pinned companion stays mounted across navigation during speech', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('studytomy:guide', JSON.stringify({ muted: false }));
  });
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  await drag(page, 250, 290);
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  const before = await dock.boundingBox();
  const avatar = await page.locator('.tg-avatar').elementHandle();
  await page.locator('.tg-avatar').click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await page.locator('#play-nav a[href="/games"]').click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await expect(dock.locator('.tg-bubble')).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  expect(
    await avatar!.evaluate(
      (node) => node === document.querySelector('.tg-avatar'),
    ),
  ).toBe(true);
  expect(await dock.boundingBox()).toEqual(before);
});

test.describe('touch input', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('a second native pointer cannot open Practice help during a held touch', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/progress');
    await settle(page);
    const dock = page.locator('.tg-dock');
    const avatar = dock.locator('.tg-avatar');
    const box = (await avatar.boundingBox())!;
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await avatar.evaluate((el) => {
      const clicks: { device: string; pointer: number; trusted: boolean }[] =
        [];
      document.addEventListener(
        'click',
        (event) => {
          if (
            !(event instanceof PointerEvent) ||
            !el.contains(event.target as Node)
          )
            return;
          clicks.push({
            device: event.pointerType,
            pointer: event.pointerId,
            trusted: event.isTrusted,
          });
          el.setAttribute('data-native-clicks', JSON.stringify(clicks));
        },
        { capture: true },
      );
    });
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [point],
    });
    await page.mouse.click(point.x, point.y);
    const premature = JSON.parse(
      (await avatar.getAttribute('data-native-clicks'))!,
    );
    expect(premature).toHaveLength(1);
    expect(premature[0]).toMatchObject({ device: 'mouse', trusted: true });
    await expect(dock.locator('.tg-bubble')).toBeHidden();
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    const clicks = JSON.parse(
      (await avatar.getAttribute('data-native-clicks'))!,
    );
    expect(clicks).toHaveLength(2);
    expect(clicks[1]).toMatchObject({ device: 'touch', trusted: true });
    expect(clicks[1].pointer).not.toBe(clicks[0].pointer);
    await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
    await expect(dock).toHaveAttribute('data-pinned', 'false');
  });

  test('touch cancellation restores the last pin, including after rotation', async ({
    page,
  }) => {
    const cdp = await page.context().newCDPSession(page);
    const touch = (
      type: 'touchStart' | 'touchMove' | 'touchCancel' | 'touchEnd',
      x?: number,
      y?: number,
    ) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          x === undefined || y === undefined ? [] : [{ x, y, id: 1 }],
      });
    await page.goto('/');
    const dock = page.locator('.tg-dock');
    const avatar = page.locator('.tg-avatar');
    await expect(avatar).toBeVisible();
    // Raw CDP touches don't wait for the initial clearance flight. Hit-test
    // the settled button without tapping it or opening help.
    await avatar.tap({ trial: true });
    const start = await avatar.boundingBox();
    if (!start) throw new Error('Tomy is not visible');
    await touch(
      'touchStart',
      start.x + start.width / 2,
      start.y + start.height / 2,
    );
    await touch('touchMove', 118, 242);
    await expect(dock).toHaveAttribute('data-dragging', 'true');
    await touch('touchEnd');
    await expect(dock).toHaveAttribute('data-dragging', 'false');
    await expect(dock).toHaveAttribute('data-pinned', 'true');
    const saved = await dock.boundingBox();
    const read = () =>
      page.evaluate(() => sessionStorage.getItem('studytomy:guide-position'));
    const pin = await read();
    expect(pin).toBeTruthy();
    await touch('touchStart', 118, 242);
    await touch('touchMove', 275, 512);
    await expect(dock).toHaveAttribute('data-dragging', 'true');
    await touch('touchCancel');
    await expect(dock).toHaveAttribute('data-dragging', 'false');
    expect(await dock.boundingBox()).toEqual(saved);
    await expect(dock.locator('.tg-bubble')).toBeHidden();
    await avatar.tap();
    for (const viewport of [
      { width: 844, height: 390 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await expect(dock).toBeInViewport({ ratio: 1 });
      await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
    }
    expect(await read()).toEqual(pin);
    expect(await dock.boundingBox()).toEqual(saved);
  });
});

test('a slow device keeps the same button when the drawing context is lost', async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  const avatar = dock.locator('.tg-avatar');
  await expect(avatar).toBeVisible({ timeout: 15000 });
  await expect(
    dock.locator('.tg-figure[data-ready="true"], .tg-figure:not(:has(canvas))'),
  ).toBeVisible({ timeout: 10000 });
  const element = await avatar.elementHandle();
  await page.evaluate(() =>
    document
      .querySelector('.tg-canvas')
      ?.dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
  );
  await expect(dock.locator('.tg-svg')).toBeVisible();
  await expect(dock.locator('canvas')).toHaveCount(0);
  await avatar.click();
  await expect(dock.locator('.tg-bubble')).toBeVisible();
  expect(
    await element!.evaluate(
      (node) => node === document.querySelector('.tg-avatar'),
    ),
  ).toBe(true);
});

test('a full-height obstruction keeps Tomy and help on screen through rotation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1120, height: 720 });
  // This page leaves both edges free, so only the test’s obstacle moves Tomy.
  await page.goto('/progress');
  const dock = page.locator('.tg-dock');
  await expect(dock).toBeVisible();
  await page.evaluate(() => {
    const el = document.body.appendChild(document.createElement('div'));
    el.dataset.tomyAvoid = '';
    el.style.cssText =
      'position:fixed;top:0;bottom:0;right:0;width:150px;pointer-events:none';
  });
  await expect
    .poll(async () => (await dock.boundingBox())?.x)
    .toBeCloseTo(12, 0);
  await dock.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  const left = await dock.evaluate(async (el) => {
    let min = Infinity;
    for (let i = 0; i < 12; i++) {
      await new Promise(requestAnimationFrame);
      min = Math.min(min, el.getBoundingClientRect().left);
    }
    return min;
  });
  expect(left).toBeGreaterThanOrEqual(0);
  await dock.locator('.tg-avatar').click();
  await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
  // Tomy glides with a small bounce, so read his place once he has stopped.
  await expect
    .poll(() =>
      dock.evaluate((el) => ({
        left: Math.round(el.getBoundingClientRect().left),
        gliding: el.getAnimations().length > 0,
      })),
    )
    .toEqual({ left: 12, gliding: false });
});

test('dragging an anchored hint takes priority over automatic movement and scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1250 });
  await page.addInitScript(() => {
    sessionStorage.setItem('studytomy:guide-greeted', '1');
    localStorage.setItem('studytomy:guide', JSON.stringify({ muted: true }));
  });
  await page.goto('/daily');
  await expect(page.getByRole('progressbar')).toBeVisible();
  const dock = page.locator('.tg-dock');
  const avatar = dock.locator('.tg-avatar');
  // Keep the flight running, but allow time to send real pointer events
  // before the moving target leaves the coordinates read by Playwright.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.05 });
  await avatar.click();
  await expect(dock).toHaveAttribute('data-flying', 'true');
  const point = await avatar.boundingBox();
  if (!point) throw new Error('Missing avatar during flight');
  await page.mouse.move(point.x + point.width / 2, point.y + point.height / 2);
  await page.mouse.down();
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
  await page.mouse.move(480, 510, { steps: 8 });
  await expect(dock).toHaveAttribute('data-dragging', 'true');
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await page.mouse.up();
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  await expect(dock).toHaveAttribute('data-flying', 'false');
  await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
  const pinned = await dock.boundingBox();
  await page.keyboard.press('Escape');
  await dock.locator('.tg-avatar').press('Enter');
  await expect(dock.locator('.tg-bubble')).toBeVisible();
  expect(await dock.boundingBox()).toEqual(pinned);
});

interface TravelSample {
  x: number;
  y: number;
  lift: number;
  opacity: number;
  travel?: string;
  mood?: string;
}

/** Records Tomy on every frame while `act` sends him somewhere. */
async function journey(page: Page, act: () => Promise<unknown>) {
  await page.evaluate(() => {
    const dock = document.querySelector<HTMLElement>('.tg-dock')!;
    const body = dock.querySelector<HTMLElement>('.tg-body')!;
    const frames: TravelSample[] = [];
    const w = window as unknown as {
      tomyFrames: TravelSample[];
      tomyDone: boolean;
    };
    w.tomyFrames = frames;
    w.tomyDone = false;
    let seen = false,
      quiet = 0;
    const started = performance.now();
    const tick = () => {
      const box = dock.getBoundingClientRect();
      const [, lift = '0'] = getComputedStyle(body).translate.split(' ');
      frames.push({
        x: box.left,
        y: box.top,
        lift: -parseFloat(lift) || 0,
        opacity: +getComputedStyle(dock).opacity,
        travel: dock.dataset.travel,
        mood: dock.querySelector<HTMLElement>('.tg-figure')?.dataset.mood,
      });
      const moving = dock
        .getAnimations({ subtree: true })
        .some((a) => a.id === 'tg-travel');
      seen ||= moving;
      quiet = moving ? 0 : quiet + 1;
      if ((seen && quiet > 3) || performance.now() - started > 6000)
        w.tomyDone = true;
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await act();
  await page.waitForFunction(
    () => (window as unknown as { tomyDone: boolean }).tomyDone,
  );
  return page.evaluate(
    () => (window as unknown as { tomyFrames: TravelSample[] }).tomyFrames,
  );
}

async function settle(page: Page) {
  await page.locator('.tg-avatar').click({ trial: true });
  await page.locator('.tg-dock').evaluate(async (dock) => {
    await Promise.all(
      dock
        .getAnimations({ subtree: true })
        // The accessible SVG has a deliberately infinite idle blink. Only a
        // finite relocation affects the starting position of the next journey.
        .filter((a) => a.id === 'tg-travel')
        .map((a) => a.finished),
    );
  });
}

const blockRight = (page: Page) =>
  page.evaluate(() => {
    const el = document.body.appendChild(document.createElement('div'));
    el.id = 'tomy-wall';
    el.dataset.tomyAvoid = '';
    el.style.cssText =
      'position:fixed;top:0;bottom:0;right:0;width:150px;pointer-events:none';
  });

test('a real tap keeps the Practice mascot paused through the native click', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1120, height: 720 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/progress');
  await settle(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const dock = page.locator('.tg-dock');
  const avatar = dock.locator('.tg-avatar');
  await avatar.evaluate((el) => {
    const record = (event: Event) => {
      const box = el.getBoundingClientRect();
      const flight = el
        .parentElement!.getAnimations()
        .find((animation) => animation.id === 'tg-travel');
      el.setAttribute(
        'data-' + event.type + '-proof',
        JSON.stringify({
          x: box.x,
          y: box.y,
          moving: !!flight,
          paused: flight?.playState === 'paused',
          trusted: event.isTrusted,
          hit: event.target instanceof Node && el.contains(event.target),
        }),
      );
    };
    for (const type of ['pointerdown', 'click']) {
      document.addEventListener(type, record, { once: true, capture: true });
    }
  });
  await blockRight(page);
  // Hit-test a point on both the moving avatar and its landing box.
  const point = await page.evaluate(async () => {
    const limit = performance.now() + 6000;
    do {
      const el = document.querySelector('.tg-avatar')!;
      const dock = el.parentElement!;
      const box = el.getBoundingClientRect();
      const [tx = 0, ty = 0] = getComputedStyle(dock)
        .translate.split(/\s+/)
        .map((value) => parseFloat(value) || 0);
      const left = Math.max(box.left, box.left - tx);
      const right = Math.min(box.right, box.right - tx);
      const top = Math.max(box.top, box.top - ty);
      const bottom = Math.min(box.bottom, box.bottom - ty);
      const x = (left + right) / 2;
      const y = (top + bottom) / 2;
      if (
        dock
          .getAnimations()
          .some((animation) => animation.id === 'tg-travel') &&
        Math.hypot(tx, ty) > 12 &&
        right - left >= 24 &&
        bottom - top >= 24 &&
        el.contains(document.elementFromPoint(x, y))
      )
        return { x, y };
      await new Promise(requestAnimationFrame);
    } while (performance.now() < limit);
    throw Error('No real moving avatar and landing overlap was visible');
  });
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  const press = JSON.parse(
    (await avatar.getAttribute('data-pointerdown-proof'))!,
  );
  expect(press).toMatchObject({ moving: true, trusted: true, hit: true });
  await page.evaluate(async () => {
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
  });
  const held = (await avatar.boundingBox())!;
  expect(Math.hypot(held.x - press.x, held.y - press.y)).toBeLessThanOrEqual(1);
  await page.mouse.up();
  const click = JSON.parse((await avatar.getAttribute('data-click-proof'))!);
  expect(click).toMatchObject({
    moving: true,
    paused: true,
    trusted: true,
    hit: true,
  });
  expect(Math.hypot(click.x - press.x, click.y - press.y)).toBeLessThanOrEqual(
    1,
  );
  await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
  await expect(dock).toHaveAttribute('data-pinned', 'false');
  await page.screenshot({
    path: testInfo.outputPath('tomy-practice-native-tap.png'),
  });
  await page.keyboard.press('Escape');
  await expect(dock.locator('.tg-bubble')).toBeHidden();
  await avatar.press('Enter');
  await expect(dock.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
});

test('Tomy runs and leaps to a new spot, then lands at rest', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1120, height: 720 });
  await page.goto('/progress');
  await settle(page);
  const start = (await page.locator('.tg-dock').boundingBox())!;
  const frames = await journey(page, () => blockRight(page));
  const distance = Math.abs(start.x - 12);
  expect(frames.some((f) => f.travel === 'run')).toBe(true);
  expect(frames.some((f) => f.mood === 'move')).toBe(true);
  // A visible path: many places in between, with no frame skipping ahead.
  const places = new Set(frames.map((f) => Math.round(f.x)));
  expect(places.size).toBeGreaterThan(15);
  for (let i = 1; i < frames.length; i++)
    expect(Math.abs(frames[i].x - frames[i - 1].x)).toBeLessThan(
      distance * 0.2,
    );
  expect(Math.max(...frames.map((f) => f.lift))).toBeGreaterThan(20);
  const last = frames.at(-1)!;
  expect(Math.round(last.x)).toBe(12);
  expect(last.lift).toBe(0);
  expect(last.travel).toBeUndefined();
  await expect(page.locator('.tg-body')).toHaveCSS('scale', 'none');
  // Tomy can still be tapped for help where he landed.
  await page.locator('.tg-avatar').click();
  await expect(page.locator('.tg-bubble')).toBeInViewport({ ratio: 1 });
});

test('a 300ms main-thread stall does not skip the visible running path', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1120, height: 720 });
  await page.goto('/progress');
  await settle(page);
  const frames = await journey(page, async () => {
    await blockRight(page);
    await page.waitForFunction(() => {
      const time = document
        .querySelector('.tg-dock')
        ?.getAnimations()
        .find((a) => a.id === 'tg-travel')?.currentTime;
      return typeof time === 'number' && time > 300;
    });
    await page.evaluate(() => {
      const end = performance.now() + 300;
      // Real work on the main thread: animation must recover as visible steps.
      while (performance.now() < end) {
        /* deliberately block one paint */
      }
    });
  });
  expect(frames.some((f) => f.travel === 'run')).toBe(true);
  for (let i = 1; i < frames.length; i++)
    expect(Math.abs(frames[i].x - frames[i - 1].x)).toBeLessThan(120);
  expect(Math.round(frames.at(-1)!.x)).toBe(12);
  expect(frames.at(-1)!.lift).toBe(0);
});

test('a new spot mid-journey turns Tomy around without a jump', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1120, height: 720 });
  await page.goto('/progress');
  await settle(page);
  const home = (await page.locator('.tg-dock').boundingBox())!;
  const frames = await journey(page, async () => {
    await blockRight(page);
    await page.waitForFunction(() => {
      const dock = document.querySelector('.tg-dock')!;
      return dock.getBoundingClientRect().left < innerWidth - 400;
    });
    await page.evaluate(() => document.getElementById('tomy-wall')?.remove());
  });
  for (let i = 1; i < frames.length; i++)
    expect(Math.abs(frames[i].x - frames[i - 1].x)).toBeLessThan(120);
  const farthest = Math.min(...frames.map((f) => f.x));
  expect(farthest).toBeLessThan(home.x - 300);
  expect(Math.round(frames.at(-1)!.x)).toBe(Math.round(home.x));
});

test('Home brings a pinned Tomy back on foot', async ({ page }) => {
  await page.goto('/');
  await drag(page, 1, 1);
  const dock = page.locator('.tg-dock');
  await expect(dock).toHaveAttribute('data-pinned', 'true');
  const frames = await journey(page, () =>
    page.locator('.tg-avatar').press('Home'),
  );
  await expect(dock).toHaveAttribute('data-pinned', 'false');
  expect(new Set(frames.map((f) => Math.round(f.y))).size).toBeGreaterThan(15);
  expect(frames.some((f) => f.travel === 'run')).toBe(true);
});

test('with reduced motion Tomy fades to the new spot instead of moving', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1120, height: 720 });
  await page.goto('/progress');
  await settle(page);
  const frames = await journey(page, () => blockRight(page));
  expect(frames.some((f) => f.travel === 'fade')).toBe(true);
  expect(Math.min(...frames.map((f) => f.opacity))).toBeLessThan(0.5);
  expect(new Set(frames.map((f) => Math.round(f.x))).size).toBeLessThanOrEqual(
    2,
  );
  expect(Math.max(...frames.map((f) => f.lift))).toBe(0);
  expect(Math.round(frames.at(-1)!.x)).toBe(12);
});
