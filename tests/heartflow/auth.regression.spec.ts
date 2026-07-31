import { test, expect } from '@fixtures/browser.fixture';
import { HeartflowLoginPage } from '@ui/pages/heartflow/heartflow-login.page';
import { HeartflowHomePage } from '@ui/pages/heartflow/heartflow-home.page';
import { HeartflowTestData } from '@data/heartflow/heartflow-test-data';
import { HeartflowTags } from '@data/heartflow/heartflow-tags';

/**
 * Heartflow Clinical Portal — Auth Surface Regression Tests
 *
 * Targets ONLY the unauthenticated login surface of app.heartflow.net.
 * No credentials are used. No clinical data is accessed.
 *
 * Why these tests matter for a regulated SaMD product:
 *  - Portal downtime = all clinicians lose access → P0 incident
 *  - Broken Login CTA on the marketing site = broken patient referral path
 *  - Unauthenticated redirect failure = potential access-control regression
 *
 * Run: npx playwright test --project=heartflow tests/heartflow/auth.regression.spec.ts
 */
test.describe('Clinical Portal — Unauthenticated Surface', () => {
  let loginPage: HeartflowLoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new HeartflowLoginPage(page);
  });

  test(
    'app.heartflow.net is reachable and returns non-5xx',
    { tag: [HeartflowTags.heartflow, HeartflowTags.auth, HeartflowTags.smoke] },
    async () => {
      await loginPage.expectPortalReachable();
    },
  );

  test(
    'portal login page loads within 10 seconds',
    { tag: [HeartflowTags.heartflow, HeartflowTags.auth, HeartflowTags.performance] },
    async () => {
      const start = Date.now();
      await loginPage.open();
      expect(Date.now() - start).toBeLessThan(HeartflowTestData.perf.portalLoadMs);
    },
  );

  test(
    'authentication form is present on the portal landing page',
    { tag: [HeartflowTags.heartflow, HeartflowTags.auth] },
    async () => {
      await loginPage.open();
      await loginPage.expectLoginFormPresent();
    },
  );

  test(
    'unauthenticated access to /dashboard redirects to login',
    { tag: [HeartflowTags.heartflow, HeartflowTags.auth, HeartflowTags.redirect] },
    async () => {
      await loginPage.expectUnauthRedirectToLogin();
    },
  );

  test(
    'empty form submission does not crash the page',
    { tag: [HeartflowTags.heartflow, HeartflowTags.auth, HeartflowTags.security] },
    async () => {
      await loginPage.open();
      await loginPage.expectEmptySubmitShowsValidation();
    },
  );
});

/**
 * Login CTA round-trip — validates the marketing site → portal journey.
 *
 * This is the cardiologist's primary entry point: heartflow.com → Login → portal.
 * Any break in this path is a P1 — it prevents clinicians from accessing cases.
 */
test.describe('Login CTA Round-trip', () => {
  test(
    'Login link on marketing site points to app.heartflow.net',
    { tag: [HeartflowTags.heartflow, HeartflowTags.auth, HeartflowTags.smoke] },
    async ({ page }) => {
      const home = new HeartflowHomePage(page);
      await home.open();
      const href = await home.nav.getLoginLinkHref();
      expect(href).toContain(HeartflowTestData.ui.portalDomain);
    },
  );

  test(
    'Login link destination is not broken (non-404)',
    { tag: [HeartflowTags.heartflow, HeartflowTags.auth] },
    async ({ page }) => {
      const response = await page.request.get(HeartflowTestData.urls.portal, {
        maxRedirects: 5,
      });
      expect(response.status()).not.toBe(404);
      expect(response.status()).toBeLessThan(500);
    },
  );
});
