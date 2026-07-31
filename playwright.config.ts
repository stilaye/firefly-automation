import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html'],
    ['allure-playwright'],
    ['./utils/slack.reporter.ts', { webhookUrl: process.env.SLACK_WEBHOOK_URL }],
    ['./utils/analytics.reporter.ts', { outputDir: './test-results' }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // baseURL: 'http://127.0.0.1:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    /* Abbott Merlin.net — separate base URL, no auth dependency */
    {
      name: 'abbott',
      testMatch: /abbott\/.*/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.merlin.net',
      },
    },

    /* Heartflow — public marketing site + clinical portal unauthenticated surface */
    {
      name: 'heartflow',
      testMatch: /heartflow\/.*/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.heartflow.com',
      },
    },
  ],
});
