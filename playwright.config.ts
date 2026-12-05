import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const port = '4173';
const deployedURL = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = deployedURL ?? `http://127.0.0.1:${port}`;
const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'features/**/*.steps.ts',
});

export default defineConfig({
  testDir,
  forbidOnly: !!process.env.CI,
  outputDir: 'test-results',
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL,
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: deployedURL ? undefined : {
    command: 'node server.mjs',
    env: { PORT: port },
    url: baseURL,
  },
});
