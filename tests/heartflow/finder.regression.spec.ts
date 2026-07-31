import { test, expect } from '@fixtures/browser.fixture';
import { HeartflowFinderPage } from '@ui/pages/heartflow/heartflow-finder.page';
import { HeartflowTestData } from '@data/heartflow/heartflow-test-data';
import { HeartflowTags } from '@data/heartflow/heartflow-tags';

/**
 * Heartflow Physician Finder — Regression Tests
 *
 * Validates the Finder page structure, iframe availability, and subdomain
 * reachability. Demonstrates iframe-handling patterns directly applicable
 * to the clinical portal's WebGL 3D FFRCT viewer.
 *
 * Tests skip gracefully on cross-origin iframe access restriction rather
 * than failing — structural tests above still validate availability.
 *
 * Run: npx playwright test --project=heartflow tests/heartflow/finder.regression.spec.ts
 */
test.describe('Physician Finder — Structural Smoke', () => {
  let finderPage: HeartflowFinderPage;

  test.beforeEach(async ({ page }) => {
    finderPage = new HeartflowFinderPage(page);
    await finderPage.open();
  });

  test(
    '"Find a Physician" heading is visible',
    { tag: [HeartflowTags.heartflow, HeartflowTags.finder, HeartflowTags.smoke] },
    async () => {
      await finderPage.expectHeadingVisible();
    },
  );

  test(
    'page title contains "HeartFlow"',
    { tag: [HeartflowTags.heartflow, HeartflowTags.finder] },
    async ({ page }) => {
      await expect(page).toHaveTitle(HeartflowTestData.ui.siteTitle);
    },
  );

  test(
    'finder.heartflow.com iframe is attached to the DOM',
    { tag: [HeartflowTags.heartflow, HeartflowTags.finder, HeartflowTags.iframe] },
    async () => {
      await finderPage.expectFinderIframeLoaded();
    },
  );

  test(
    'finder subdomain returns non-5xx response',
    { tag: [HeartflowTags.heartflow, HeartflowTags.finder] },
    async () => {
      await finderPage.expectFinderSubdomainReachable();
    },
  );

  test(
    'support contact info is visible on the page',
    { tag: [HeartflowTags.heartflow, HeartflowTags.finder] },
    async () => {
      await expect(finderPage.supportEmail).toBeVisible();
    },
  );
});

test.describe('Physician Finder — iframe Interaction', () => {
  test(
    'iframe content is accessible or skips gracefully on cross-origin block',
    { tag: [HeartflowTags.heartflow, HeartflowTags.finder, HeartflowTags.iframe] },
    async ({ page }) => {
      const finderPage = new HeartflowFinderPage(page);
      await finderPage.open();
      await finderPage.expectFinderIframeLoaded();

      const accessed = await finderPage.tryInteractWithIframeContent(async (frame) => {
        await frame.locator('body').waitFor({ state: 'attached', timeout: 10_000 });
        const bodyText = await frame.locator('body').textContent({ timeout: 5_000 });
        expect(bodyText).toBeTruthy();
      });

      if (!accessed) {
        test.skip(true, 'Cross-origin iframe content blocked — structural tests still pass');
      }
    },
  );
});
