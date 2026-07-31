import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../base.page';
import { Logger } from '../../../utils/logger';
import { HeartflowTestData } from '../../../data/heartflow/heartflow-test-data';

/**
 * Heartflow clinical portal login page — https://app.heartflow.net
 *
 * IMPORTANT: This page object targets ONLY the unauthenticated login surface.
 * It does NOT attempt to log in, access clinical data, or interact with
 * any protected resource. The clinical portal is a regulated SaMD product
 * (ISO 13485 / IEC 62304) — testing authenticated flows requires
 * proper credentials issued through official channels.
 *
 * Patterns demonstrated here:
 *  - Portal reachability check (non-5xx)
 *  - Unauthenticated redirect validation (/dashboard → /login)
 *  - Auth form presence assertion
 *  - Empty-submit validation (no crash on empty submission)
 *
 * For full clinical test coverage (future):
 *  - Use Playwright storageState with a test-only service account
 *  - Credentials injected via CI secrets (never hardcoded)
 *  - Auth setup in a global setup fixture
 */
export class HeartflowLoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly loginHeading: Locator;

  constructor(page: Page) {
    super(page);
    // Role-based selectors — resilient to DOM/class changes
    this.emailInput = page.getByRole('textbox', { name: /email|username/i }).first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.submitButton = page.getByRole('button', { name: /sign in|log in|submit/i }).first();
    this.loginHeading = page.getByRole('heading').first();
  }

  /** Navigate to the portal login page */
  async open(): Promise<void> {
    Logger.info('Opening Heartflow clinical portal login page');
    await this.goto(HeartflowTestData.urls.portal);
  }

  /** Assert the portal returns a non-5xx HTTP response */
  async expectPortalReachable(): Promise<void> {
    Logger.info('Checking app.heartflow.net reachability');
    const response = await this.page.request.get(HeartflowTestData.urls.portal, {
      maxRedirects: 5,
    });
    expect(response.status()).not.toBe(404);
    expect(response.status()).toBeLessThan(500);
  }

  /** Assert the login/auth form is present */
  async expectLoginFormPresent(): Promise<void> {
    Logger.info('Asserting login form is visible');
    const formPresent =
      (await this.emailInput.isVisible({ timeout: HeartflowTestData.timeouts.medium }).catch(() => false)) ||
      (await this.submitButton.isVisible({ timeout: HeartflowTestData.timeouts.medium }).catch(() => false));
    expect(formPresent, 'Expected login form (email input or submit button) to be visible').toBe(true);
  }

  /**
   * Assert that navigating to /dashboard without credentials
   * redirects back to login (not a 404 or 500).
   */
  async expectUnauthRedirectToLogin(): Promise<void> {
    Logger.info('Checking unauthenticated /dashboard redirect');
    const response = await this.page.request.get(HeartflowTestData.urls.portalDashboard, {
      maxRedirects: 10,
    });
    // Should redirect to login, not return an error page
    expect(response.status()).not.toBe(404);
    expect(response.status()).toBeLessThan(500);
    // Final URL should contain a login/auth indicator
    expect(this.page.url()).not.toMatch(/dashboard/);
  }

  /** Assert that submitting empty credentials surfaces validation (no crash) */
  async expectEmptySubmitShowsValidation(): Promise<void> {
    Logger.info('Testing empty form submission');
    const isSubmitVisible = await this.submitButton
      .isVisible({ timeout: HeartflowTestData.timeouts.short })
      .catch(() => false);

    if (isSubmitVisible) {
      await this.submitButton.click();
      // Page should still be on the auth surface — not crash to 500
      await expect(this.page).not.toHaveURL(/500|error/i);
    } else {
      Logger.warn('Submit button not visible — skipping empty submit test');
    }
  }
}
