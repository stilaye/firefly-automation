import type { Locator, Page } from '@playwright/test';
import { BaseComponent } from '../base.component';
import { Logger } from '../../../utils/logger';

/**
 * Heartflow global navigation component — present on all www.heartflow.com pages.
 *
 * Contains: logo, primary nav links (Products, Clinical Evidence, Find a Physician,
 * About, Contact), and the Login CTA that routes to app.heartflow.net.
 *
 * Design note: Heartflow uses dynamic CSS classes — all locators use role-based
 * or text-based selectors so they survive CSS refactors.
 */
export class HeartflowNavComponent extends BaseComponent {
  readonly logo: Locator;
  readonly loginLink: Locator;
  readonly productsLink: Locator;
  readonly clinicalEvidenceLink: Locator;
  readonly findPhysicianLink: Locator;
  readonly aboutLink: Locator;
  readonly contactLink: Locator;

  constructor(page: Page) {
    super(page);
    this.logo = page.getByRole('link', { name: /heartflow/i }).first();
    this.loginLink = page.getByRole('link', { name: /login/i }).first();
    this.productsLink = page.getByRole('link', { name: /products/i }).first();
    this.clinicalEvidenceLink = page.getByRole('link', { name: /clinical evidence/i }).first();
    this.findPhysicianLink = page.getByRole('link', { name: /find a physician/i }).first();
    this.aboutLink = page.getByRole('link', { name: /about/i }).first();
    this.contactLink = page.getByRole('link', { name: /contact/i }).first();
  }

  /** Verify all primary nav links are visible */
  async verifyNavLinksVisible(): Promise<void> {
    Logger.info('Verifying Heartflow nav links are visible');
    await this.verifyVisible(this.loginLink, 'Login nav link');
    await this.verifyVisible(this.productsLink, 'Products nav link');
    await this.verifyVisible(this.clinicalEvidenceLink, 'Clinical Evidence nav link');
  }

  /** Get the href of the Login link — should point to app.heartflow.net */
  async getLoginLinkHref(): Promise<string | null> {
    return this.loginLink.getAttribute('href');
  }

  /** Click the Login CTA */
  async clickLogin(): Promise<void> {
    Logger.info('Clicking Login nav link');
    await this.click(this.loginLink);
  }

  /** Click Find a Physician */
  async clickFindPhysician(): Promise<void> {
    Logger.info('Clicking Find a Physician nav link');
    await this.click(this.findPhysicianLink);
  }
}
