import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

// CI tests the production bundle (vite preview, run after `bun run build`),
// which loads a few chunks instead of hundreds of on-demand dev modules.
// Set PLAYWRIGHT_SERVER=dev to test the dev server instead.
const ci = Boolean(process.env.CI);
const server = process.env.PLAYWRIGHT_SERVER ?? (ci ? 'preview' : 'dev');
const command =
  server === 'preview'
    ? 'bunx --no-install vite preview --host 127.0.0.1 --port 4173 --strictPort'
    : 'bun run dev --host 127.0.0.1 --port 4173';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.pw.ts',
  fullyParallel: true,
  workers: 2,
  // One retry in CI absorbs timing flakes; Playwright still marks them
  // "flaky" in the log and on the run summary so they can be fixed.
  retries: ci ? 1 : 0,
  timeout: 60_000,
  reporter: ci ? [['list'], ['github']] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    channel: process.env.PLAYWRIGHT_CHANNEL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH },
    baseURL: 'http://127.0.0.1:4173',
    // A successful retry is not evidence of what failed the first time.
    // Keep both the original failure and retry evidence for diagnosis.
    trace: ci ? 'retain-on-failure-and-retries' : 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command,
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !ci,
    timeout: 120_000,
  },
});
