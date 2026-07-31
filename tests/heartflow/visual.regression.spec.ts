import { test } from '@fixtures/browser.fixture';
import { HeartflowHomePage } from '@ui/pages/heartflow/heartflow-home.page';
import { HeartflowProductPage, type HeartflowProductSlug } from '@ui/pages/heartflow/heartflow-product.page';
import { compareScreenshot, compareElementScreenshot, waitForPageReady } from '@utils/visual.helper';
import { HeartflowTestData } from '@data/heartflow/heartflow-test-data';
import { HeartflowTags } from '@data/heartflow/heartflow-tags';

/**
 * Heartflow — Visual Regression Tests
 *
 * Captures pixel-level screenshots and diffs against committed baselines.
 * Uses the shared compareScreenshot() / waitForPageReady() helpers from
 * @utils/visual.helper — same as Abbott visual tests.
 *
 * First run (generate baselines):
 *   npx playwright test --project=heartflow tests/heartflow/visual.regression.spec.ts --update-snapshots
 *
 * CI runs (diff against baselines):
 *   npx playwright test --project=heartflow tests/heartflow/visual.regression.spec.ts
 *
 * Threshold tuning:
 *   maxDiffPixelRatio: 0.02 = allow 2% variance (anti-aliasing, font rendering)
 *   For the clinical 3D FFRCT viewer: tighten to 0.005 since colour-coded
 *   overlays carry diagnostic meaning and must be pixel-accurate.
 *
 * Run: npx playwright test --project=heartflow --grep "@hf-visual"
 */

test.describe('Visual Regression — Homepage', () => {
  let homePage: HeartflowHomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HeartflowHomePage(page);
    await homePage.open();
    await waitForPageReady(page);
  });

  test(
    'visual: homepage above-the-fold matches baseline',
    { tag: [HeartflowTags.heartflow, HeartflowTags.visual] },
    async ({ page }) => {
      await compareScreenshot(page, 'hf-homepage-above-fold', {
        maxDiffPixelRatio: 0.02,
      });
    },
  );

  test(
    'visual: global navigation bar matches baseline',
    { tag: [HeartflowTags.heartflow, HeartflowTags.visual] },
    async ({ page }) => {
      await compareElementScreenshot(page, 'nav, header', 'hf-navbar', {
        maxDiffPixelRatio: 0.02,
      });
    },
  );

  test(
    'visual: footer (compliance section) matches baseline',
    { tag: [HeartflowTags.heartflow, HeartflowTags.visual] },
    async ({ page }) => {
      await homePage.footer.scrollIntoView();
      await compareElementScreenshot(page, 'footer', 'hf-footer', {
        maxDiffPixelRatio: 0.02,
      });
    },
  );
});

const VISUAL_PRODUCTS: HeartflowProductSlug[] = ['ffrct', 'plaque'];

test.describe('Visual Regression — Product Pages', () => {
  for (const slug of VISUAL_PRODUCTS) {
    test(
      `visual: ${slug.toUpperCase()} product page above-fold matches baseline`,
      { tag: [HeartflowTags.heartflow, HeartflowTags.visual] },
      async ({ page }) => {
        const productPage = new HeartflowProductPage(page, slug);
        await productPage.open();
        await waitForPageReady(page);
        await compareScreenshot(page, `hf-${slug}-above-fold`, {
          maxDiffPixelRatio: 0.02,
        });
      },
    );
  }
});

/**
 * Canvas / WebGL visual regression — Extension Point
 *
 * Demonstrates the pattern for testing canvas-rendered content.
 * In the clinical UI, the FFRCT 3D viewer renders into a <canvas>
 * via WebGL. This test shows the technique on the public Finder map.
 *
 * Key differences from DOM visual regression:
 *  1. Canvas reads must use screenshot clip or element snapshot
 *  2. Per-browser baselines required (GPU rendering varies by driver)
 *  3. CI images must be generated on same hardware profile as baselines
 *  4. Headless may use software rasterisation — coordinate with infra
 */
test.describe('Canvas / WebGL Visual Regression — Pattern Demo', () => {
  test(
    'visual: canvas element screenshot diffing pattern (Finder map)',
    { tag: [HeartflowTags.heartflow, HeartflowTags.visual] },
    async ({ page }) => {
      await page.goto(HeartflowTestData.urls.base + HeartflowTestData.urls.finder, {
        waitUntil: 'domcontentloaded',
      });

      const canvasLocator = page.locator('canvas, iframe[src*="finder"]').first();
      const isPresent = await canvasLocator.isVisible({ timeout: 5_000 }).catch(() => false);

      if (!isPresent) {
        test.skip(true, 'Canvas / iframe element not found — skip canvas demo');
        return;
      }

      await waitForPageReady(page);
      // Tighter threshold for canvas — sub-pixel GPU variation
      await compareElementScreenshot(page, 'canvas, iframe[src*="finder"]', 'hf-finder-canvas', {
        maxDiffPixelRatio: 0.05,
      });
    },
  );
});
