import { test, expect } from '@fixtures/browser.fixture';
import { HeartflowHomePage } from '@ui/pages/heartflow/heartflow-home.page';
import { HeartflowProductPage, type HeartflowProductSlug } from '@ui/pages/heartflow/heartflow-product.page';
import { HeartflowTestData } from '@data/heartflow/heartflow-test-data';
import { HeartflowTags } from '@data/heartflow/heartflow-tags';

/**
 * Heartflow Navigation — Regression Tests
 *
 * Validates all three product pages, HTTPS enforcement, external
 * redirect behaviour, and clinical evidence page availability.
 *
 * Run: npx playwright test --project=heartflow tests/heartflow/navigation.regression.spec.ts
 */

const PRODUCT_SLUGS: HeartflowProductSlug[] = ['ffrct', 'plaque', 'roadmap'];

test.describe('Heartflow Product Pages — Navigation', () => {
  for (const slug of PRODUCT_SLUGS) {
    test(
      `${slug.toUpperCase()} product page loads and displays product keyword`,
      { tag: [HeartflowTags.heartflow, HeartflowTags.navigation] },
      async ({ page }) => {
        const productPage = new HeartflowProductPage(page, slug);
        await productPage.open();
        await productPage.expectProductKeywordVisible();
      },
    );

    test(
      `${slug.toUpperCase()} product page has a contact / learn-more CTA`,
      { tag: [HeartflowTags.heartflow, HeartflowTags.navigation] },
      async ({ page }) => {
        const productPage = new HeartflowProductPage(page, slug);
        await productPage.open();
        await productPage.expectContactCtaPresent();
      },
    );
  }
});

test.describe('Heartflow Navigation — Redirect & HTTPS', () => {
  test(
    'HTTP root redirects to HTTPS',
    { tag: [HeartflowTags.heartflow, HeartflowTags.navigation, HeartflowTags.redirect] },
    async ({ page }) => {
      // Most servers redirect http:// → https:// — validates the enforced transport
      const response = await page.request.get('http://www.heartflow.com', { maxRedirects: 5 });
      expect(response.status()).toBeLessThan(400);
      // Final resolved URL must be HTTPS
      const finalUrl = response.url();
      expect(finalUrl).toMatch(/^https:\/\//);
    },
  );

  test(
    'FFRCT page navigation from homepage completes without error',
    { tag: [HeartflowTags.heartflow, HeartflowTags.navigation] },
    async ({ page }) => {
      const home = new HeartflowHomePage(page);
      await home.open();
      await home.navigateToFFRCT();
      await expect(page).toHaveURL(HeartflowTestData.urlPatterns.ffrct);
    },
  );
});

test.describe('Heartflow Navigation — Clinical Evidence & Careers', () => {
  test(
    'Clinical Evidence page is reachable',
    { tag: [HeartflowTags.heartflow, HeartflowTags.navigation] },
    async ({ page }) => {
      const response = await page.request.get(
        HeartflowTestData.urls.base + HeartflowTestData.urls.clinicalEvidence,
        { maxRedirects: 5 },
      );
      expect(response.status()).toBeLessThan(400);
    },
  );

  test(
    'Careers page is reachable',
    { tag: [HeartflowTags.heartflow, HeartflowTags.navigation] },
    async ({ page }) => {
      const response = await page.request.get(
        HeartflowTestData.urls.base + HeartflowTestData.urls.careers,
        { maxRedirects: 5 },
      );
      expect(response.status()).toBeLessThan(400);
    },
  );
});
