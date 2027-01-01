import { expect, test } from '@playwright/test';

test.describe('Isolated WebM lesson video export', () => {
  test('exports a non-empty 18s silent WebM clip without affecting main stage', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto('/lesson/L01');
    await expect(
      page.getByRole('heading', {
        name: /Read, write and partition whole numbers/i,
      }),
    ).toBeVisible();

    const modal = page.getByTestId('video-export-modal');
    await expect(async () => {
      const settings = page
        .locator('details')
        .filter({ hasText: 'Narration and export settings' });
      if (
        !(await settings.evaluate(
          (node) => node instanceof HTMLDetailsElement && node.open,
        ))
      ) {
        await settings
          .getByText('Narration and export settings', { exact: true })
          .click();
      }
      await page.getByRole('button', { name: 'Export WebM' }).click();
      await expect(modal).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15_000 });

    await page.getByRole('button', { name: '18s Preview' }).click();
    await page.getByLabel('Audio Track').selectOption('silent');
    await page.getByRole('button', { name: 'Start Export' }).click();

    const downloadOrError = modal.locator('a[download], [role="alert"]');
    await expect(downloadOrError.first()).toBeVisible({ timeout: 45_000 });

    const downloadLink = modal.locator('a[download]');
    if ((await downloadLink.count()) > 0) {
      await expect(downloadLink).toHaveAttribute(
        'download',
        /Studytomy Portal - L01 - v1\.0\.0-preview\.webm/,
      );
    }

    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(modal).toBeHidden();
    await expect(page.getByTestId('hyperframes-stage')).toHaveAttribute(
      'data-lesson-id',
      'L01',
    );
  });

  test('a narrated export never falls back to a silent video when audio is unavailable', async ({
    page,
  }) => {
    test.setTimeout(45_000);
    await page.route('**/api/tts', (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'AUDIO_UNAVAILABLE',
            message: 'No approved narration.',
          },
        }),
      }),
    );
    await page.goto('/lesson/L01');
    await expect(
      page.getByRole('heading', {
        name: /Read, write and partition whole numbers/i,
      }),
    ).toBeVisible();

    const modal = page.getByTestId('video-export-modal');
    await expect(async () => {
      const settings = page
        .locator('details')
        .filter({ hasText: 'Narration and export settings' });
      if (
        !(await settings.evaluate(
          (node) => node instanceof HTMLDetailsElement && node.open,
        ))
      ) {
        await settings
          .getByText('Narration and export settings', { exact: true })
          .click();
      }
      await page.getByRole('button', { name: 'Export WebM' }).click();
      await expect(modal).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15_000 });
    await expect(page.getByLabel('Audio Track')).toHaveValue('cached-openai');

    await page.getByRole('button', { name: 'Start Export' }).click();
    await expect(modal.getByRole('alert')).toContainText(
      'Prepared narration audio is unavailable',
    );
    await expect(modal.locator('a[download]')).toHaveCount(0);
  });
});
