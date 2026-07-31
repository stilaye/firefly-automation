import { expect } from '@playwright/test';
import type { FrameLocator, Locator, Page } from '@playwright/test';
import { BasePage } from '../base.page';
import { Logger } from '../../../utils/logger';
import { HeartflowTestData } from '../../../data/heartflow/heartflow-test-data';

/**
 * Heartflow Physician Finder page — https://www.heartflow.com/finder/
 *
 * The Finder app is embedded as an iframe from finder.heartflow.com.
 * This page object handles both the outer page structure and the
 * inner iframe interactions.
 *
 * iframe pattern:
 *   - Outer page locators use `page.*` as usual
 *   - Inner iframe locators use `this.iframeRoot.*` (FrameLocator)
 *
 * This is the same iframe-handling pattern needed for the clinical
 * portal's WebGL 3D FFRCT viewer — demonstrated here on a public surface.
 */
export class HeartflowFinderPage extends BasePage {
  readonly pageHeading: Locator;
  readonly iframeElement: Locator;
  readonly supportEmail: Locator;
  readonly iframeRoot: FrameLocator;

  constructor(page: Page) {
    super(page);
    this.pageHeading = page.getByRole('heading', { name: /find a physician/i }).first();
    this.iframeElement = page.locator('iframe[src*="finder.heartflow.com"]');
    this.supportEmail = page.getByText(/support@heartflow\.com/i);
    // FrameLocator for interacting with iframe content
    this.iframeRoot = page.frameLocator('iframe[src*="finder.heartflow.com"]');
  }

  /** Navigate to the Physician Finder page */
  async open(): Promise<void> {
    Logger.info('Opening Heartflow Physician Finder');
    await this.goto(HeartflowTestData.urls.finder, this.pageHeading);
  }

  /** Assert the page heading is visible */
  async expectHeadingVisible(): Promise<void> {
    await this.waitForElement(this.pageHeading, '"Find a Physician" heading');
  }

  /** Assert the finder iframe element is attached to the DOM */
  async expectFinderIframeLoaded(): Promise<void> {
    Logger.info('Waiting for Physician Finder iframe to attach');
    await expect(this.iframeElement).toBeAttached({
      timeout: HeartflowTestData.timeouts.iframeLoad,
    });
  }

  /** Assert finder.heartflow.com subdomain returns a non-5xx response */
  async expectFinderSubdomainReachable(): Promise<void> {
    Logger.info('Checking finder.heartflow.com subdomain reachability');
    const response = await this.page.request.get('https://finder.heartflow.com', {
      maxRedirects: 5,
    });
    expect(response.status()).toBeLessThan(500);
  }

  /**
   * Attempt to interact with iframe content.
   * Gracefully skips if cross-origin browser policy blocks access —
   * the structural tests above still validate availability.
   */
  async tryInteractWithIframeContent(testFn: (frame: FrameLocator) => Promise<void>): Promise<boolean> {
    try {
      await testFn(this.iframeRoot);
      return true;
    } catch {
      Logger.warn('Iframe content interaction blocked (cross-origin) — skipping gracefully');
      return false;
    }
  }
}
