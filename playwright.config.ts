import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const port = '4173';
const baseURL = `http://127.0.0.1:${port}`;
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
  webServer: {
    command: 'node server.mjs',
    env: { PORT: port },
    url: baseURL,
  },
});
