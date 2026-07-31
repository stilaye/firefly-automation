import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '../base.component';
import { Logger } from '../../../utils/logger';

/**
 * Heartflow global footer component — present on all www.heartflow.com pages.
 *
 * Contains: Privacy Policy, Terms of Use, copyright notice, and social links.
 *
 * Regulatory note: for a SaMD product, the footer carries legal / compliance
 * links that must always be present. These are treated as P1 assertions.
 */
export class HeartflowFooterComponent extends BaseComponent {
  readonly privacyPolicyLink: Locator;
  readonly termsOfUseLink: Locator;
  readonly copyrightText: Locator;
  readonly footer: Locator;

  constructor(page: Page) {
    super(page);
    this.footer = page.locator('footer').first();
    this.privacyPolicyLink = page.getByRole('link', { name: /privacy policy/i }).last();
    this.termsOfUseLink = page.getByRole('link', { name: /terms of use/i }).last();
    this.copyrightText = page.getByText(/heartflow/i, { exact: false }).last();
  }

  /** Verify all compliance-critical footer links are visible */
  async verifyComplianceLinksVisible(): Promise<void> {
    Logger.info('Verifying Heartflow footer compliance links');
    await this.verifyVisible(this.privacyPolicyLink, 'Privacy Policy footer link');
    await this.verifyVisible(this.termsOfUseLink, 'Terms of Use footer link');
  }

  /** Scroll footer into view (for visual regression shots) */
  async scrollIntoView(): Promise<void> {
    Logger.info('Scrolling footer into view');
    await this.footer.scrollIntoViewIfNeeded();
  }

  async clickPrivacyPolicy(): Promise<void> {
    Logger.info('Clicking Privacy Policy footer link');
    await this.click(this.privacyPolicyLink);
  }

  async clickTermsOfUse(): Promise<void> {
    Logger.info('Clicking Terms of Use footer link');
    await this.click(this.termsOfUseLink);
  }
}
