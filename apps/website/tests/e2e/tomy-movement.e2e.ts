import type { Page } from '@playwright/test';
import { expect, test } from './portal';

test.use({ hasTouch: true });

test('Tomy holds a clear position through scroll bursts and opening a clue', async ({ page, portal }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  const avatar = dock.locator(':scope > button');
  await expect(avatar).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await avatar.click({ trial: true });
  await dock.evaluate(async el => {
    await Promise.allSettled(el.getAnimations({ subtree: true }).filter(a => a.id === 'tg-travel').map(a => a.finished));
  });
  // The new shared runtime walks to the clear spot. Measure the actual
  // presented frames rather than mistaking that journey for an opening jump.
  const journey = await avatar.evaluate(async el => {
    const box = el.getBoundingClientRect();
    const input = document.createElement('input');
    input.id = 'tomy-obstacle';
    Object.assign(input.style, { position: 'fixed', top: box.y + 'px', left: box.x + 'px',
      width: box.width + 'px', height: box.height + 'px' });
    const frames = [{ x: box.x, y: box.y, visible: true }];
    document.body.append(input);
    const start = performance.now();
    let seen = false, quiet = 0;
    do {
      await new Promise(requestAnimationFrame);
      const at = el.getBoundingClientRect();
      const dock = el.parentElement!;
      const moving = dock.getAnimations({ subtree: true }).some(a => a.id === 'tg-travel');
      seen ||= moving;
      quiet = moving ? 0 : quiet + 1;
      frames.push({ x: at.x, y: at.y, visible: el.isConnected && at.width > 0 &&
        at.height > 0 && Number(getComputedStyle(dock).opacity) > 0.9 });
    } while ((!seen || quiet < 3) && performance.now() - start < 6000);
    return { frames, seen, settled: quiet >= 3 };
  });
  expect(journey.seen && journey.settled).toBe(true);
  const { frames } = journey;
  expect(frames.every(frame => frame.visible)).toBe(true);
  expect(new Set(frames.map(frame => `${Math.round(frame.x)},${Math.round(frame.y)}`)).size).toBeGreaterThan(6);
  const first = frames[0], last = frames.at(-1)!;
  const distance = Math.hypot(last.x - first.x, last.y - first.y);
  expect(distance).toBeGreaterThan(10);
  expect(Math.max(...frames.slice(1).map((frame, i) =>
    Math.hypot(frame.x - frames[i].x, frame.y - frames[i].y)))).toBeLessThan(distance * 0.35);
  await expect.poll(() => avatar.evaluate(el => {
    const a = el.getBoundingClientRect(), b = document.querySelector('#tomy-obstacle')!.getBoundingClientRect();
    return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom;
  })).toBe(true);
  // Retain the strict zero-visible-movement invariant at the real landing.
  // Firefox rounds a transform-to-position conversion by ~0.000061 CSS px;
  // a hundredth of a pixel admits engine arithmetic only, not a visible jump.
  await avatar.click({ trial: true });
  const clear = await avatar.boundingBox();
  expect(clear).not.toBeNull();
  const remainsAtLanding = async () => {
    const box = await avatar.boundingBox();
    expect(box).not.toBeNull();
    for (const coordinate of ['x', 'y', 'width', 'height'] as const) {
      expect(Math.abs(box![coordinate] - clear![coordinate])).toBeLessThanOrEqual(0.01);
    }
  };
  await avatar.click();
  await expect(dock.getByRole('region')).toBeVisible();
  await remainsAtLanding();
  await page.keyboard.press('Escape');
  await expect(dock.getByRole('region')).toHaveCount(0);
  await remainsAtLanding();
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

/** A trusted input point stays on the presented avatar and its landing. */
async function prepareAvoidanceTap(page: Page) {
  const dock = page.locator('aside[data-area="website"]');
  const avatar = dock.locator(':scope > button');
  await avatar.click({ trial: true });
  await dock.evaluate(async el => {
    await Promise.allSettled(el.getAnimations({ subtree: true }).filter(a => a.id === 'tg-travel').map(a => a.finished));
  });
  await avatar.evaluate(el => {
    const box = el.getBoundingClientRect();
    const obstacle = document.createElement('input');
    obstacle.id = 'tomy-moving-touch-obstacle';
    Object.assign(obstacle.style, { position: 'fixed', top: box.y + 'px', left: box.x + 'px',
      width: box.width + 'px', height: box.height + 'px' });
    const record = (event: Event) => {
      const at = el.getBoundingClientRect();
      const flight = el.parentElement!.getAnimations().find(a => a.id === 'tg-travel');
      const moving = !!flight;
      const [tx = 0, ty = 0] = getComputedStyle(el.parentElement!).translate.split(/\s+/).map(value => parseFloat(value) || 0);
      // Capture native input before React handles it. A paused flight at
      // click time proves the handoff even on runners with no intervening paint.
      el.setAttribute('data-' + event.type + '-proof', JSON.stringify({
        x: at.x, y: at.y, moving, remainingMotion: Math.hypot(tx, ty), paused: flight?.playState === 'paused',
        trusted: event.isTrusted, hit: event.target instanceof Node && el.contains(event.target),
        pointer: event instanceof PointerEvent ? event.pointerId : null,
        device: event instanceof PointerEvent ? event.pointerType : null,
      }));
    };
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      document.addEventListener(type, record, { once: true, capture: true });
    }
    document.body.append(obstacle);
  });
  // Choose a real point in the intersection of the visible hitbox and
  // its landing hitbox. It remains on Tomy during the remaining walk,
  // even if the runner takes longer to deliver the trusted touch.
  const point = await page.evaluate(async () => {
    const limit = performance.now() + 6000;
    do {
      const avatar = document.querySelector('aside[data-area="website"] > button')!;
      const dock = avatar.parentElement!;
      const box = avatar.getBoundingClientRect();
      const wall = document.querySelector('#tomy-moving-touch-obstacle')!.getBoundingClientRect();
      const moving = dock.getAnimations({ subtree: true }).some(a => a.id === 'tg-travel');
      const [tx = 0, ty = 0] = getComputedStyle(dock).translate.split(/\s+/).map(value => parseFloat(value) || 0);
      const left = Math.max(box.left, box.left - tx), right = Math.min(box.right, box.right - tx);
      const top = Math.max(box.top, box.top - ty), bottom = Math.min(box.bottom, box.bottom - ty);
      const x = (left + right) / 2, y = (top + bottom) / 2;
      const hit = document.elementFromPoint(x, y);
      const clear = box.right <= wall.left || box.left >= wall.right || box.bottom <= wall.top || box.top >= wall.bottom;
      if (moving && Math.hypot(tx, ty) > 12 && clear && right - left >= 24 && bottom - top >= 24 && hit && avatar.contains(hit))
        return { x, y };
      await new Promise(requestAnimationFrame);
    } while (performance.now() < limit);
    throw Error('No real moving avatar and landing overlap was visible for a trusted touch');
  });
  return { dock, avatar, point };
}

for (const input of ['touch', 'mouse'] as const) {
  test(`a trusted ${input} on Tomy during an avoidance walk freezes the visible tap target and opens help`, async ({ page, portal, browserName }, testInfo) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 844 });
    await portal.open();
    const session = input === 'touch' && browserName === 'chromium' ? await page.context().newCDPSession(page) : null;
    const atomicTouch = input === 'touch' && !session;
    const { dock, avatar, point } = await prepareAvoidanceTap(page);
    // Chromium exposes separate trusted contact start/end through CDP.
    // Other engines expose a real atomic touchscreen tap; verify their
    // native pointerdown/click receipt and open geometry as well.
    if (atomicTouch) await page.touchscreen.tap(point.x, point.y);
    else if (session) await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    else {
      await page.mouse.move(point.x, point.y);
      await page.mouse.down();
    }
    const press = JSON.parse((await avatar.getAttribute('data-pointerdown-proof'))!);
    expect(press).toMatchObject({ moving: true, trusted: true, hit: true });
    expect(press.remainingMotion).toBeGreaterThan(2);
    if (!atomicTouch) {
      await page.evaluate(async () => {
        for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      });
      const held = (await avatar.boundingBox())!;
      expect(Math.hypot(held.x - press.x, held.y - press.y)).toBeLessThanOrEqual(1);
      if (session) await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      else await page.mouse.up();
    }
    await expect(dock.getByRole('region')).toBeVisible();
    const opened = (await avatar.boundingBox())!;
    expect(Math.hypot(opened.x - press.x, opened.y - press.y)).toBeLessThanOrEqual(1);
    const click = JSON.parse((await avatar.getAttribute('data-click-proof'))!);
    expect(click).toMatchObject({ moving: true, paused: true, trusted: true, hit: true });
    expect(Math.hypot(click.x - press.x, click.y - press.y)).toBeLessThanOrEqual(1);
    await expect(dock).toHaveAttribute('data-pinned', 'false');
    await page.screenshot({ path: testInfo.outputPath(`tomy-website-mid-flight-${input}.png`) });
    await page.keyboard.press('Escape');
    await expect(dock.getByRole('region')).toHaveCount(0);
  });
}

test('a second native pointing device cannot activate a held Tomy', async ({ page, portal, browserName }) => {
  test.skip(browserName !== 'chromium', 'Separate trusted touch and mouse hardware streams via Chromium DevTools');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  const avatar = dock.locator(':scope > button');
  await avatar.click({ trial: true });
  await dock.evaluate(async el => {
    await Promise.allSettled(el.getAnimations({ subtree: true }).filter(a => a.id === 'tg-travel').map(a => a.finished));
  });
  const box = (await avatar.boundingBox())!;
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await avatar.evaluate(el => {
    const rows: { type: string; pointer: number; device: string; trusted: boolean; hit: boolean }[] = [];
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      document.addEventListener(type, event => {
        if (!(event instanceof PointerEvent)) return;
        rows.push({ type, pointer: event.pointerId, device: event.pointerType, trusted: event.isTrusted,
          hit: event.target instanceof Node && el.contains(event.target) });
        el.setAttribute('data-mixed-pointer-proof', JSON.stringify(rows));
      }, { capture: true });
    }
  });
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  // Both are real primary pointers of different types. The second press
  // cannot take ownership while the original finger is still holding Tomy.
  await page.mouse.click(point.x, point.y);
  const rows = JSON.parse((await avatar.getAttribute('data-mixed-pointer-proof'))!);
  const touchDown = rows.find((row: { type: string; device: string }) => row.type === 'pointerdown' && row.device === 'touch');
  const mouseClick = rows.find((row: { type: string; device: string }) => row.type === 'click' && row.device === 'mouse');
  expect(touchDown).toMatchObject({ trusted: true, hit: true });
  expect(mouseClick).toMatchObject({ trusted: true, hit: true });
  expect(mouseClick.pointer).not.toBe(touchDown.pointer);
  await expect(dock.getByRole('region')).toHaveCount(0);
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const completed = JSON.parse((await avatar.getAttribute('data-mixed-pointer-proof'))!);
  expect(completed).toContainEqual({ type: 'click', pointer: touchDown.pointer, device: 'touch', trusted: true, hit: true });
  await expect(dock.getByRole('region')).toBeVisible();
  await expect(dock).toHaveAttribute('data-pinned', 'false');
});

test('a cancelled native compatibility click releases the avoidance walk without opening help', async ({ page, portal, browserName }) => {
  test.skip(browserName !== 'chromium', 'Trusted touch input via Chromium DevTools');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await portal.open();
  const { dock, avatar, point } = await prepareAvoidanceTap(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  const press = JSON.parse((await avatar.getAttribute('data-pointerdown-proof'))!);
  expect(press).toMatchObject({ moving: true, trusted: true, hit: true });
  await page.evaluate(() => {
    // A native touch can end without a compatibility click, for example
    // when another handler cancels that browser default action.
    document.addEventListener('touchend', event => {
      const button = document.querySelector('aside[data-area="website"] > button')!;
      const flight = button.parentElement!.getAnimations().find(a => a.id === 'tg-travel');
      button.setAttribute('data-cancelled-touch-proof', JSON.stringify({
        trusted: event.isTrusted, paused: flight?.playState === 'paused',
      }));
      event.preventDefault();
    }, { once: true, capture: true, passive: false });
  });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const up = JSON.parse((await avatar.getAttribute('data-pointerup-proof'))!);
  expect(up).toMatchObject({ moving: true, paused: true, trusted: true, hit: true });
  const cancelled = JSON.parse((await avatar.getAttribute('data-cancelled-touch-proof'))!);
  expect(cancelled).toEqual({ trusted: true, paused: true });
  expect(await avatar.getAttribute('data-click-proof')).toBeNull();
  await expect(dock.getByRole('region')).toHaveCount(0);
  // No click arrived: the paused journey must resume and finish, without a
  // new press, false help opening, or accidental user pin.
  await expect.poll(() => dock.evaluate(el => el.getAnimations().some(a => a.id === 'tg-travel' && a.playState === 'paused'))).toBe(false);
  await expect.poll(() => dock.evaluate(el => el.getAnimations().some(a => a.id === 'tg-travel'))).toBe(false);
  const landed = (await avatar.boundingBox())!;
  expect(Math.hypot(landed.x - press.x, landed.y - press.y)).toBeGreaterThan(2);
  await expect(dock.getByRole('region')).toHaveCount(0);
  await expect(dock).toHaveAttribute('data-pinned', 'false');
  await avatar.tap();
  await expect(dock.getByRole('region')).toBeVisible();
});

test('a release just outside the held avatar is neither a tap nor a drag', async ({ page, portal }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  const avatar = dock.locator(':scope > button');
  await avatar.click({ trial: true });
  await dock.evaluate(async el => {
    await Promise.allSettled(el.getAnimations({ subtree: true }).filter(a => a.id === 'tg-travel').map(a => a.finished));
  });
  // Move less than the 6px drag threshold, but release just outside the
  // actual avatar. Pointer capture must not turn that into a help action.
  const point = await avatar.evaluate(el => {
    const box = el.getBoundingClientRect();
    const x = box.left + 1, outside = box.left - 2, y = box.top + box.height / 2;
    return {
      x, outside, y, start: el.contains(document.elementFromPoint(x, y)),
      end: el.contains(document.elementFromPoint(outside, y)),
    };
  });
  expect(point).toMatchObject({ start: true, end: false });
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.move(point.outside, point.y);
  await page.mouse.up();
  await expect(dock.getByRole('region')).toHaveCount(0);
  await expect(dock).toHaveAttribute('data-pinned', 'false');
  await expect(dock).toHaveAttribute('data-dragging', 'false');
  await avatar.press('Enter');
  await expect(dock.getByRole('region')).toBeVisible();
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
  await page.clock.install();
  await portal.open();
  const dock = page.locator('aside[data-area="website"]');
  const avatar = dock.locator(':scope > button');
  await avatar.press('ArrowUp');
  await dock.evaluate(async el => {
    await Promise.allSettled(el.getAnimations({ subtree: true }).filter(a => a.id === 'tg-travel').map(a => a.finished));
  });
  await page.locator('#activities').getByRole('button', { name: 'Show me' }).first().click();
  const comma = page.locator('[data-guide="comma"]');
  await expect(page.locator('[data-guide-hand="comma"]')).toBeVisible();
  await comma.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(comma).toBeInViewport({ ratio: 0.95 });
  // Native scroll and the remote's CSS transform keep moving in real time
  // even when page.clock is paused or fast-forwarded. Sample the actual
  // rendered hit target, not just nine simulated requestAnimationFrames.
  type Aim = { x: number; y: number; label: string; geometry: string };
  const stableRemote = async (timeout = 8_000): Promise<Aim> => {
    let previous = '', consecutive = 0, latest: Aim | null = null;
    await expect.poll(async () => {
      const aim = await page.evaluate(() => {
        const target = document.querySelector('[data-guide="comma"]');
        const button = document.querySelector<HTMLButtonElement>(
          '.guide-remote button[aria-label="Do this step for me"], .guide-remote button[aria-label="Go to this step"]');
        if (!target || !button) return null;
        const box = button.getBoundingClientRect(), targetBox = target.getBoundingClientRect();
        const x = box.left + box.width / 2, y = box.top + box.height / 2;
        const label = button.getAttribute('aria-label')!;
        const hit = document.elementFromPoint(x, y);
        const visible = box.width > 0 && box.height > 0 &&
          box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight &&
          targetBox.top >= 0 && targetBox.bottom <= innerHeight &&
          hit !== null && button.contains(hit) && !button.disabled && button.getAttribute('aria-disabled') !== 'true';
        if (!visible || button.closest('.guide-remote')?.getAnimations().some(animation =>
          animation.pending || animation.playState === 'running')) return null;
        const geometry = [scrollX, scrollY, box.x, box.y, box.width, box.height,
          targetBox.x, targetBox.y, targetBox.width, targetBox.height]
          .map(number => Math.round(number * 100) / 100).join(',');
        return { x, y, label, geometry };
      });
      const snapshot = aim ? `${aim.label}:${aim.geometry}` : '';
      consecutive = aim ? (previous === snapshot ? consecutive + 1 : 1) : 0;
      previous = snapshot;
      if (consecutive >= 9) latest = aim;
      return consecutive;
    }, { timeout, intervals: [20, 24, 32, 32] }).toBeGreaterThanOrEqual(9);
    if (!latest) throw Error('The actual guide button and target did not become stable and hittable');
    return latest;
  };
  const aimRemote = async (timeout = 8_000) => {
    const aim = await stableRemote(timeout);
    await page.mouse.move(aim.x, aim.y);
    return stableRemote(Math.min(timeout, 1_500));
  };
  type Input = { type: string; trusted: boolean; hit: boolean };
  type ProofWindow = Window & { remoteInputProof?: { rows: Input[]; dispose: () => void } };
  const clickRemote = async (aim: Aim) => {
    await page.evaluate(label => {
      const button = Array.from(document.querySelectorAll<HTMLButtonElement>('.guide-remote button'))
        .find(el => el.getAttribute('aria-label') === label);
      if (!button) throw Error('The intended guide control disappeared');
      const rows: Input[] = [];
      const record = (event: Event) => {
        if (event.isTrusted) rows.push({
          type: event.type, trusted: event.isTrusted,
          hit: event.target instanceof Node && button.contains(event.target) && button.getAttribute('aria-label') === label,
        });
      };
      const types = ['pointerdown', 'pointerup', 'click'];
      for (const type of types) window.addEventListener(type, record, true);
      (window as ProofWindow).remoteInputProof = {
        rows, dispose: () => {
          for (const type of types) window.removeEventListener(type, record, true);
        },
      };
    }, aim.label);
    let receipt: Input[] = [];
    try {
      await page.mouse.click(aim.x, aim.y);
    } finally {
      receipt = await page.evaluate(() => {
        const w = window as ProofWindow;
        const proof = w.remoteInputProof;
        proof?.dispose();
        delete w.remoteInputProof;
        return proof?.rows ?? [];
      });
    }
    expect(receipt, 'The trusted input must reach the intended guide control').toEqual(
      ['pointerdown', 'pointerup', 'click'].map(type => ({ type, trusted: true, hit: true })),
    );
  };

  await comma.evaluate(el => {
    const proof = { started: false, captured: false, cancelled: false, completed: false, realHit: false };
    (window as Window & { guideDragProof?: typeof proof }).guideDragProof = proof;
    el.addEventListener('pointerdown', event => {
      if (event.isTrusted) return;
      proof.started = true;
      proof.captured = Object.hasOwn(el, 'setPointerCapture');
    });
    el.addEventListener('pointercancel', event => {
      if (!event.isTrusted) proof.cancelled = true;
    });
    el.addEventListener('pointerup', event => {
      if (!event.isTrusted) proof.completed = true;
    });
    document.addEventListener('pointerdown', event => {
      if (!event.isTrusted) return;
      proof.realHit = event.target instanceof Element && !!event.target.closest('aside[data-area="website"] > button');
    }, true);
  });
  let aim = await aimRemote();
  if (aim.label === 'Go to this step') {
    await clickRemote(aim);
    aim = await stableRemote();
  }
  expect(aim.label).toBe('Do this step for me');
  // Hold the actual browser timer/rAF at the in-flight synthetic grab,
  // so a slow automation protocol cannot spend the entire 800ms drag
  // window between retrieving its real hit target and sending pointerdown.
  // No gesture is mocked: both clicks/grab use the browser's trusted pointer,
  // and the real guide must have installed its capture and sent pointerdown.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 2000));
  try {
    const realAim = await aimRemote(1_500);
    expect(realAim.label).toBe('Do this step for me');
    await clickRemote(realAim);
    const point = await page.evaluate(() => {
      const proof = (window as Window & { guideDragProof?: { started: boolean; captured: boolean; completed: boolean } }).guideDragProof;
      const avatar = document.querySelector('aside[data-area="website"] > button')!;
      if (!proof?.started || !proof.captured || proof.completed) return null;
      const at = avatar.getBoundingClientRect(), x = at.x + 32, y = at.y + 32;
      const hit = document.elementFromPoint(x, y);
      return hit && avatar.contains(hit) ? { x, y } : null;
    });
    expect(point, 'The real guide must own a live synthetic pointer and Tomy must be hittable').not.toBeNull();
    await page.mouse.move(point!.x, point!.y);
    await page.mouse.down();
    const interrupted = await page.evaluate(() => (window as Window & { guideDragProof?: unknown }).guideDragProof);
    expect(interrupted).toMatchObject({ started: true, captured: true, realHit: true, cancelled: true, completed: false });
  } finally {
    await page.clock.resume();
  }
  await page.mouse.move(220, 210, { steps: 4 });
  await expect(dock).toHaveAttribute('data-dragging', 'true');
  await page.mouse.up();
  await expect(dock).toHaveAttribute('data-dragging', 'false');
  const proof = await page.evaluate(() => (window as Window & { guideDragProof?: unknown }).guideDragProof);
  expect(proof).toMatchObject({ started: true, captured: true, realHit: true, cancelled: true, completed: false });
  expect(await comma.evaluate(el => Object.hasOwn(el, 'setPointerCapture'))).toBe(false);
  expect((await avatar.boundingBox())!.x).toBeCloseTo(188);
  await expect(dock.getByRole('region')).toHaveCount(0);
  await expect(page.locator('.guide-remote[aria-busy="true"]')).toHaveCount(0);
});
