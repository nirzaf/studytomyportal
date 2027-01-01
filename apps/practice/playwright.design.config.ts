import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4182';

export default defineConfig({
  testDir: './tests/design',
  testMatch: '*.pw.ts',
  outputDir: './test-results/design-system',
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    launchOptions: { executablePath: process.env.DESIGN_CHROMIUM_PATH },
  },
  webServer: {
    command:
      'bunx --no-install vite --config tests/fixtures/design-system/vite.config.ts --host 127.0.0.1 --port 4182 --strictPort',
    url: `${baseURL}/tests/fixtures/design-system/`,
    reuseExistingServer: false,
  },
});
