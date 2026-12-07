import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
// Local runs use the installed Google Chrome; CI sets PLAYWRIGHT_CHANNEL=chromium (bundled browser).
const channel = process.env.PLAYWRIGHT_CHANNEL ?? 'chrome';

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: process.env.BASE_URL ?? `http://localhost:${PORT}/`,
  },
  projects: [
    { name: 'mobile-390', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'desktop-1440', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1440, height: 900 } } },
  ],
  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
        command: `npm run build && npx astro preview --port ${PORT}`,
        env: { SITE_URL: `http://localhost:${PORT}/` },
        url: `http://localhost:${PORT}/`,
        reuseExistingServer: false,
        timeout: 120_000,
        },
      }),
});
