import { expect, test } from '@playwright/test';

test.describe('Resilience & failure-mode behaviour', () => {
  test('recovers cleanly when TTS returns 503 and when localStorage holds corrupt JSON', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('**/api/tts', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'NOT_PREPARED',
            message: 'Simulated 503 missing prepared audio.',
            retryAfterSeconds: null,
          },
        }),
      });
    });

    // Inject corrupt localStorage payload before navigation
    await page.addInitScript(() => {
      window.localStorage.setItem('just-maths:g5:state', '{bad-json!!');
    });

    await page.goto('/progress');
    await expect(
      page.getByRole('heading', { name: /My progress/i }),
    ).toBeVisible();

    await page.goto('/lesson/L01');
    await page
      .getByText('Narration and export settings', { exact: true })
      .click();
    await page.getByLabel('Narration engine').selectOption('openai');
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await expect(page.getByTestId('hyperframes-stage')).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});
