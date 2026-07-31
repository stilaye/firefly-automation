import { test, expect } from '@fixtures/browser.fixture';
import { HeartflowHomePage } from '@ui/pages/heartflow/heartflow-home.page';
import { HeartflowTestData } from '@data/heartflow/heartflow-test-data';
import { HeartflowTags } from '@data/heartflow/heartflow-tags';

/**
 * Heartflow Homepage — Smoke Tests
 *
 * Validates page structure, global nav, product CTAs, Login routing,
 * and a performance budget on first load.
 *
 * Run: npx playwright test --project=heartflow tests/heartflow/homepage.smoke.spec.ts
 */
test.describe('Heartflow Homepage — Smoke', () => {
  let homePage: HeartflowHomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HeartflowHomePage(page);
    await homePage.open();
  });

  test(
    'page title contains "HeartFlow"',
    { tag: [HeartflowTags.heartflow, HeartflowTags.smoke] },
    async ({ page }) => {
      await expect(page).toHaveTitle(HeartflowTestData.ui.siteTitle);
    },
  );

  test(
    'H1 heading is visible above the fold',
    { tag: [HeartflowTags.heartflow, HeartflowTags.smoke] },
    async () => {
      await expect(homePage.heroHeading).toBeVisible();
    },
  );

  test(
    'FFRCT product link is visible on homepage',
    { tag: [HeartflowTags.heartflow, HeartflowTags.smoke] },
    async () => {
      await homePage.expectProductLinksVisible();
    },
  );

  test(
    'Login link points to app.heartflow.net (clinical portal)',
    { tag: [HeartflowTags.heartflow, HeartflowTags.smoke, HeartflowTags.auth] },
    async () => {
      const href = await homePage.nav.getLoginLinkHref();
      expect(href).toContain(HeartflowTestData.ui.portalDomain);
    },
  );

  test(
    'global nav links are visible',
    { tag: [HeartflowTags.heartflow, HeartflowTags.smoke] },
    async () => {
      await homePage.nav.verifyNavLinksVisible();
    },
  );

  test(
    'footer compliance links are visible',
    { tag: [HeartflowTags.heartflow, HeartflowTags.smoke] },
    async () => {
      await homePage.footer.verifyComplianceLinksVisible();
    },
  );

  test(
    'homepage loads within performance budget',
    { tag: [HeartflowTags.heartflow, HeartflowTags.smoke, HeartflowTags.performance] },
    async ({ page }) => {
      const start = Date.now();
      await page.goto(HeartflowTestData.urls.base, { waitUntil: 'domcontentloaded' });
      expect(Date.now() - start).toBeLessThan(HeartflowTestData.perf.homepageLoadMs);
    },
  );

  test(
    'homepage is served over HTTPS',
    { tag: [HeartflowTags.heartflow, HeartflowTags.smoke, HeartflowTags.redirect] },
    async ({ page }) => {
      await expect(page).toHaveURL(HeartflowTestData.urlPatterns.https);
    },
  );
});
