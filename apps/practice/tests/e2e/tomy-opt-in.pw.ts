import { expect, test } from '@playwright/test';

test('a new learner can ask silently, request one reading and opt in separately', async ({
  page,
}) => {
  const recordings: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/audio/tomy/')) recordings.push(r.url());
  });
  await page.goto('/');
  const dock = page.locator('.tg-dock');
  const button = (name: string) =>
    dock.getByRole('button', { name, exact: true });
  await dock.locator('.tg-avatar').press('Enter');
  await expect(button('Unmute Tomy')).toBeVisible();
  await expect(dock.locator('.tg-text')).not.toBeEmpty();
  await expect(dock).toHaveAttribute('data-speaking', 'false');
  expect(recordings).toHaveLength(0);
  await button('Read to me').press('Enter');
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await button('Stop').press('Enter');
  await expect(button('Unmute Tomy')).toBeVisible();
  await button('Unmute Tomy').press('Enter');
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await page.reload();
  await dock.locator('.tg-avatar').press('Enter');
  await expect(button('Mute Tomy')).toBeVisible();
  await expect(dock).toHaveAttribute('data-speaking', 'true');
  await page.keyboard.press('Escape');
  await expect(dock).toHaveAttribute('data-speaking', 'false');
});
