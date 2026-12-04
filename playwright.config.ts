import { defineConfig, devices } from '@playwright/test';

const useBuild = process.env.CINEX_PRODUCTION === '1';
const baseURL = 'http://127.0.0.1:3000';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  use: { baseURL, trace: 'retain-on-failure' },
  webServer: {
    command: useBuild ? 'npm run start -- --hostname 127.0.0.1' : 'npm run dev -- --hostname 127.0.0.1',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
  ],
});
