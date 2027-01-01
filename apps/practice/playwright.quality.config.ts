import { defineConfig, devices } from '@playwright/test';

// Run against exactly the last built site. Keep evidence apart from the CI suite.
const baseURL = 'http://127.0.0.1:4280';
export default defineConfig({
  testDir: './tests/quality',
  testMatch: '*.pw.ts',
  outputDir: 'test-results/game-review',
  fullyParallel: true,
  workers: 3,
  retries: 0,
  timeout: 120_000,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    hasTouch: true,
    contextOptions: { reducedMotion: 'reduce' },
    baseURL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH },
    trace: 'retain-on-failure',
  },
  webServer: {
    command:
      'bunx --no-install vite preview --host 127.0.0.1 --port 4280 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
});
