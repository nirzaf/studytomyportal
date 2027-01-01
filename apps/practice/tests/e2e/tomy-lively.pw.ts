import { expect, test, type Page } from '@playwright/test';

// Automated browsers get a still Tomy unless a test opts in. These tests
// opt in and speed up the gaps between his antics and trips.
async function lively(page: Page, speed = 8) {
  await page.addInitScript((value) => {
    sessionStorage.setItem(
      'studytomy:tomy-lively',
      JSON.stringify({ speed: value }),
    );
  }, speed);
}

type Rect = { left: number; top: number; right: number; bottom: number };

/** Visible controls and lines of text that a speech bubble overlaps. */
async function covered(page: Page) {
  return page.evaluate(() => {
    const quip = document.querySelector('.tg-quip');
    const dock = document.querySelector('.tg-dock');
    if (!quip || !dock) return ['no bubble'];
    const box: Rect = quip.getBoundingClientRect();
    const hits: string[] = [];
    const hit = (r: Rect) =>
      r.left < box.right - 2 &&
      r.right > box.left + 2 &&
      r.top < box.bottom - 2 &&
      r.bottom > box.top + 2;
    document
      .querySelectorAll('a[href],button,input,select,textarea,h1,h2,h3,p')
      .forEach((element) => {
        if (dock.contains(element) || element.checkVisibility?.() === false)
          return;
        if (element.matches('a[href]:has(> [data-tomy-avoid="label"])')) return;
        const range = document.createRange();
        range.selectNodeContents(element);
        const boxes = element.matches('h1,h2,h3,p')
          ? [...range.getClientRects()]
          : [element.getBoundingClientRect()];
        if (boxes.some((r) => r.width && r.height && hit(r)))
          hits.push(element.outerHTML.slice(0, 80));
      });
    return hits;
  });
}

test('on a desktop home page Tomy plays, then visits a place with a way to go there', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await lively(page);
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  await expect(dock.locator('.tg-avatar')).toHaveAttribute('data-antic', /.+/, {
    timeout: 15_000,
  });
  const quip = dock.locator('.tg-quip');
  await expect(quip).toBeVisible({ timeout: 25_000 });
  await expect(dock).toHaveAttribute('data-visiting', 'true');
  await expect(quip).toBeInViewport({ ratio: 1 });
  await expect(quip.locator('.tg-primary')).toBeVisible();
  // He points with his speech bubble clear of controls and words.
  expect(await covered(page)).toEqual([]);
  // "Not now" sends him home and keeps him there for a while.
  await quip.getByRole('button', { name: /not now/i }).click();
  await expect(quip).toBeHidden();
  await expect(dock).toHaveAttribute('data-visiting', 'false');
  await page.waitForTimeout(4_000);
  await expect(quip).toBeHidden();
});

test('a visit’s button takes the learner there', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await lively(page);
  await page.goto('/');
  const quip = page.locator('.tg-quip');
  await expect(quip).toBeVisible({ timeout: 25_000 });
  const stop = await quip.getAttribute('data-stop');
  const go = quip.locator('.tg-primary');
  const href = await go.getAttribute('href');
  await go.click();
  if (href) await expect(page).not.toHaveURL(/\/$/);
  else if (stop !== 'surprise')
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.activeElement !== document.body &&
            !document.activeElement?.closest('.tg-dock'),
        ),
      )
      .toBe(true);
  else await expect(page).not.toHaveURL(/\/$/);
});

test('typing in the search box keeps him from setting off', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await lively(page);
  await page.goto('/');
  const search = page.getByRole('combobox', { name: /search topics/i });
  await expect(search).toBeEnabled();
  await search.click();
  await search.pressSequentially('volcano', { delay: 60 });
  for (let i = 0; i < 12; i++) {
    await expect(page.locator('.tg-dock')).toHaveAttribute(
      'data-visiting',
      'false',
    );
    await page.waitForTimeout(250);
  }
});

test('on a phone he plays in his corner without travelling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await lively(page);
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  await expect(dock.locator('.tg-avatar')).toHaveAttribute('data-antic', /.+/, {
    timeout: 15_000,
  });
  for (let i = 0; i < 16; i++) {
    await expect(dock).toHaveAttribute('data-visiting', 'false');
    await page.waitForTimeout(250);
  }
});

test('with reduced motion he stays calm', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await lively(page);
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  await expect(dock).toBeVisible();
  for (let i = 0; i < 16; i++) {
    await expect(dock.locator('.tg-avatar')).not.toHaveAttribute(
      'data-antic',
      /.+/,
    );
    await expect(dock).toHaveAttribute('data-visiting', 'false');
    await page.waitForTimeout(250);
  }
});
