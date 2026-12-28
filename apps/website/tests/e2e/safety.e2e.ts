import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './portal';

/** The 3D engine is recognised by its own class name, whatever the file is called. */
function watchFor3d(page: Page) {
  const found: Promise<string | null>[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('.js')) found.push(response.text().then((code) => (code.includes('WebGLRenderer') ? response.url() : null), () => null));
  });
  return async () => (await Promise.all(found)).filter(Boolean);
}

test('nothing is asked of the Portal, and no 3D code arrives before it is wanted', async ({ portal, page }) => {
  const engineFiles = watchFor3d(page);
  await portal.open();
  await page.waitForLoadState('networkidle');
  await page.mouse.wheel(0, 1200);
  await portal.go('AI Assistant');
  await portal.ask(/plant cell/);
  await portal.go('Playground', 'Area and perimeter', 'Graph explorer');
  expect(await engineFiles()).toEqual([]);

  await portal.go('Plant cell', 'Virtual Labs', 'Electric circuit', 'Light and refraction', 'Momentum');
  if (await portal.canDraw()) {
    await expect.poll(async () => (await engineFiles()).length).toBeGreaterThan(0);
  } else {
    await expect(portal.stage).toContainText('This browser can’t draw in 3D');
    expect(await engineFiles()).toEqual([]);
  }

  const hosts = new Set(portal.requests.map(({ hostname }) => hostname));
  expect([...hosts].filter((host) => host.endsWith('studytomy.com'))).toEqual([]);
  expect(portal.requests.filter(({ hostname, pathname }) => hostname === 'localhost' && /\/api\//.test(pathname))).toEqual([]);
  const storage = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
  expect(storage).not.toMatch(/plant cell|voltage|entries/i);
});

test('3D recovers from a lost graphics context, and offers another try', async ({ portal, page }) => {
  await portal.open();
  test.skip(!(await portal.canDraw()), 'This headless browser has no WebGL 2');
  await portal.button('Step').click();
  const canvas = portal.stage.locator('canvas');
  await expect(canvas).toBeVisible({ timeout: 15_000 });
  await expect(portal.stage).not.toContainText('Setting up the 3D view', { timeout: 15_000 });
  await canvas.evaluate((element: HTMLCanvasElement) => element.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
  await expect(portal.stage).toContainText('The 3D view stopped working, so here is the diagram.');
  await expect(canvas).toHaveCount(0);
  await expect(portal.button('Resume')).toBeEnabled();
  await portal.button('Try 3D again').click();
  await expect(canvas).toBeVisible({ timeout: 15_000 });
});

test('everything works when the 3D files cannot be fetched', async ({ portal, page }) => {
  await portal.open();
  test.skip(!(await portal.canDraw()), 'This headless browser has no WebGL 2');
  await page.route('**/_next/static/chunks/**', (route) => route.abort());
  await portal.button('Stick together').click();
  await portal.button('Start').click();
  await expect(portal.stage).toContainText('The 3D view stopped working');
  await expect(portal.stage).toContainText('The carts stuck and moved together at 2 m/s.', { timeout: 15_000 });
});

test('a browser without WebGL 2 gets the working diagram', async ({ portal, page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : (original as (...args: unknown[]) => unknown).call(this, kind, ...rest);
    } as typeof original;
  });
  await portal.open();
  await expect(portal.stage).toContainText('This browser can’t draw in 3D, so here is the diagram.');
  await portal.go('Electric circuit');
  await portal.set('Battery voltage', 12);
  await expect(portal.stage.locator('canvas')).toHaveCount(0);
});

test('reduced motion starts with the diagram and fetches no 3D code', async ({ portal, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const engineFiles = watchFor3d(page);
  await portal.open();
  await expect(portal.stage).toContainText(await portal.canDraw()
    ? 'Showing the diagram because your device asks for less motion.'
    : 'This browser can’t draw in 3D');
  await portal.button('Step').click();
  await page.waitForTimeout(1000);
  expect(await engineFiles()).toEqual([]);
});

for (const consent of [null, false, true]) {
  test(`events are ${consent ? 'limited to approved fields with' : 'not recorded with'} consent ${consent}`, async ({ portal, page }) => {
    await portal.open(consent);
    await portal.go('AI Assistant');
    await portal.ask(/plant cell/);
    await portal.go('Playground');
    await portal.set('Cut each part into', 3);
    const events = await page.evaluate(() => ((window as { dataLayer?: unknown[] }).dataLayer ?? []).filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null && 'component' in item).filter((item) => item.event !== 'site_page_view'));
    if (!consent) return expect(events).toEqual([]);
    expect(events.map(({ event }) => event)).toEqual(['demo_opened', 'assistant_preview_started', 'demo_opened', 'playground_started']);
    for (const event of events) expect(Object.keys(event).sort()).toEqual(['component', 'event']);
  });
}

test('the keyboard alone is enough', async ({ portal, page }) => {
  await portal.open();
  await page.getByRole('button', { name: 'Try It Now — No Sign-Up Required' }).focus();
  await page.keyboard.press('Enter');
  await expect(portal.stage).toBeFocused();
  await portal.menu('Playground').focus();
  await page.keyboard.press('Enter');
  await portal.menu('Area and perimeter').focus();
  await page.keyboard.press('Space');
  const width = portal.stage.getByRole('slider', { name: 'Width', exact: true });
  await width.focus();
  await page.keyboard.press('ArrowRight');
  await expect(width).not.toHaveValue('5');
  const corner = portal.stage.getByRole('button', { name: /Use the arrow keys to resize/ }).first();
  const before = await corner.getAttribute('aria-label');
  await corner.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(corner).not.toHaveAttribute('aria-label', before!);
  const outline = await corner.evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(outline).toBe('solid');
});

test('full screen keeps focus inside, and gives the page back', async ({ portal, page }) => {
  await portal.open();
  await portal.button('Full screen').click();
  await expect(portal.button('Exit full screen')).toBeVisible();
  const box = (await portal.stage.boundingBox())!;
  const size = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  expect(Math.round(box.width)).toBe(size.width);
  expect(Math.round(box.height)).toBe(size.height);
  expect(await page.locator('footer').evaluate((footer) => footer.closest('[inert]') !== null)).toBe(true);
  await portal.button('Exit full screen').click();
  await expect(portal.button('Full screen')).toBeVisible();
  expect(await page.locator('[inert]').count()).toBe(0);
});

for (const [name, visit] of [['momentum lab', []], ['assistant', ['AI Assistant']], ['fractions', ['Playground']], ['geometry', ['Playground', 'Area and perimeter']], ['graph', ['Playground', 'Graph explorer']], ['plant cell', ['Playground', 'Plant cell']], ['mass and velocity', ['Playground', 'Mass and velocity']], ['circuit', ['Electric circuit']], ['refraction', ['Light and refraction']]] as const) {
  test(`accessibility rules pass: ${name}`, async ({ portal, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await portal.open();
    await portal.go(...visit);
    if (name === 'assistant') await portal.ask(/plant cell/);
    await page.waitForTimeout(500);
    const { violations } = await new AxeBuilder({ page }).include('#try-studytomy').analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)).toEqual([]);
  });
}
