import { defineConfig, devices } from '@playwright/test';
import { browserAudioLaunchOptions } from './tests/e2e/browser-audio.mjs';

// A different port lets each browser run in its own process at the same time.
const port = Number(process.env.E2E_PORT ?? 4321);

/** Runs against the exported site, so build first: `bun run build && bun run test:e2e`. */
export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  workers: 5,
  timeout: 30_000,
  reporter: [['list'], ['./tests/e2e/immediate-failure.ts']],
  outputDir: `node_modules/.cache/playwright/${port}`,
  use: { baseURL: `http://localhost:${port}`, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: { command: `serve out -l ${port} -L`, url: `http://localhost:${port}`, reuseExistingServer: false },
  projects: [
    { name: 'chromium', use: { launchOptions: browserAudioLaunchOptions('chromium'), ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'webkit', use: { launchOptions: browserAudioLaunchOptions('webkit'), ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    { name: 'firefox', use: { launchOptions: browserAudioLaunchOptions('firefox'), ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
  ],
});
