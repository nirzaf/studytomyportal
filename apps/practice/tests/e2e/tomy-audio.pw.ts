import { expect, test } from '@playwright/test';
import { idleHelpLine } from '../../lib/guide/copy';
import { clipUrl } from '@studytomy/tomy/voice';

// Exercise a returning learner's saved opt-in without overwriting a later mute.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('studytomy:guide') === null)
      localStorage.setItem('studytomy:guide', JSON.stringify({ muted: false }));
  });
});

test('Tomy plays a recording on tap, remembers mute and lets a learner replay', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/audio/tomy/')) requests.push(path);
  });
  const dock = page.locator('.tg-dock');
  const button = (name: string) =>
    dock.getByRole('button', { name, exact: true });
  const ask = button('Tomy, your helper: ask for help');
  await page.goto('/');
  await expect(ask).toBeVisible();
  expect(requests).toEqual([]);
  await ask.click();
  await expect.poll(() => requests).toEqual([clipUrl(idleHelpLine)]);
  await expect(button('Stop')).toBeVisible();
  await button('Mute Tomy').click();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await page.reload();
  await ask.click();
  await expect(button('Unmute Tomy')).toBeVisible();
  await expect(button('Read to me')).toBeVisible();
  expect(requests).toHaveLength(1);
  await button('Read to me').click();
  await button('Stop').click();
  await expect(button('Read to me')).toBeVisible();
  await button('Unmute Tomy').click();
  await expect(button('Stop')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await expect(dock.locator('.tg-bubble')).toBeHidden();
});

test('when a recording is unavailable the hint remains readable and can be retried', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined });
  });
  const url = '**/audio/tomy/*.mp3';
  await page.route(url, (route) => route.fulfill({ status: 503 }), {
    times: 1,
  });
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  const failed = page.waitForResponse((response) => response.status() === 503);
  await dock.locator('.tg-avatar').click();
  await failed;
  await expect(dock).toContainText(idleHelpLine);
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  const retry = page.waitForResponse(
    (response) =>
      response.url().endsWith(clipUrl(idleHelpLine)) && response.ok(),
  );
  await dock.getByRole('button', { name: 'Read to me' }).click();
  await retry;
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await expect(dock).toHaveAttribute('data-speaking', 'false', {
    timeout: 10_000,
  });
});

test('Tomy can pause, resume, follow words and change speed without a model download', async ({
  page,
}) => {
  const assets: string[] = [];
  page.on('request', (r) => {
    if (/\.onnx|tomy-worker|tomy-style|tomy-wasm/.test(r.url()))
      assets.push(r.url());
  });
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  await dock.locator('.tg-avatar').click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await dock.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await dock.getByRole('button', { name: 'Resume', exact: true }).click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await dock.getByText('Voice settings').click();
  await dock.getByLabel('Narration speed').selectOption('0.75');
  await dock.getByLabel(/Follow words/).check();
  await dock.getByRole('button', { name: 'Read to me' }).click();
  await expect(dock.locator('mark')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  expect(assets).toEqual([]);
});

test('a slow clip stays silent when lesson narration interrupts it, and replay yields to video', async ({
  page,
}) => {
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    '**/audio/tomy/*.mp3',
    async (route) => {
      await delayed;
      await route.continue();
    },
    { times: 1 },
  );
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  const requested = page.waitForRequest('**/audio/tomy/*.mp3');
  await dock.locator('.tg-avatar').click();
  await requested;
  await expect(
    dock.getByRole('button', { name: 'Stop', exact: true }),
  ).toBeVisible();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await page.evaluate(() =>
    window.dispatchEvent(new Event('studytomy:reading')),
  );
  const replay = dock.getByRole('button', { name: 'Read to me' });
  await expect(replay).toBeVisible();
  release();
  await replay.click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await page.evaluate(() => {
    const video = document.body.appendChild(document.createElement('video'));
    video.dispatchEvent(new Event('play'));
    video.remove();
  });
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  await expect(replay).toBeVisible();
  await expect(dock).toContainText(idleHelpLine);
});

test('a rejected pause from an old reading cannot cancel a replay', async ({
  page,
}) => {
  await page.addInitScript(() => {
    AudioContext.prototype.suspend = () =>
      new Promise<void>((_, reject) => {
        window.addEventListener(
          'reject-pause',
          () => reject(new Error('Late pause')),
          { once: true },
        );
      });
  });
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  await dock.locator('.tg-avatar').click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await dock.getByRole('button', { name: 'Pause', exact: true }).click();
  await dock.getByRole('button', { name: 'Stop', exact: true }).click();
  await dock.getByRole('button', { name: 'Read to me' }).click();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await page.evaluate(async () => {
    window.dispatchEvent(new Event('reject-pause'));
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  });
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await page.keyboard.press('Escape');
  await expect(dock).toHaveAttribute('data-speaking', 'false');
});
