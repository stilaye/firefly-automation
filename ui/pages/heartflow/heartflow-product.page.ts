import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../base.page';
import { HeartflowNavComponent } from '../../components/heartflow/heartflow-nav.component';
import { HeartflowFooterComponent } from '../../components/heartflow/heartflow-footer.component';
import { Logger } from '../../../utils/logger';
import { HeartflowTestData } from '../../../data/heartflow/heartflow-test-data';

/** Supported product page slugs */
export type HeartflowProductSlug = keyof typeof HeartflowTestData.products;

/**
 * Heartflow product page — parameterised by product slug.
 *
 * Covers:
 *   - FFRCT Analysis    → /heartflow-ffrct-analysis/
 *   - Plaque Analysis   → /heartflow-plaque-analysis/
 *   - Roadmap           → /heartflow-cardiovascular-disease-management/
 *
 * Usage:
 *   const product = new HeartflowProductPage(page, 'ffrct');
 *   await product.open();
 */
export class HeartflowProductPage extends BasePage {
  readonly nav: HeartflowNavComponent;
  readonly footer: HeartflowFooterComponent;
  readonly pageHeading: Locator;
  readonly contactCta: Locator;

  private readonly product: (typeof HeartflowTestData.products)[HeartflowProductSlug];

  constructor(page: Page, slug: HeartflowProductSlug) {
    super(page);
    this.product = HeartflowTestData.products[slug];
    this.nav = new HeartflowNavComponent(page);
    this.footer = new HeartflowFooterComponent(page);
    this.pageHeading = page.getByRole('heading', { level: 1 }).first();
    this.contactCta = page
      .getByRole('link', { name: /contact|learn more|get in touch/i })
      .first();
  }

  /** Navigate to this product page */
  async open(): Promise<void> {
    Logger.info(`Opening Heartflow product page: ${this.product.slug}`);
    await this.goto(this.product.path, this.pageHeading);
  }

  /** Assert that the page contains the product keyword in the heading or body */
  async expectProductKeywordVisible(): Promise<void> {
    await this.waitForElement(
      this.page.getByText(this.product.keyword).first(),
      `${this.product.slug} product keyword`,
    );
  }

  /** Assert a contact / learn-more CTA is present */
  async expectContactCtaPresent(): Promise<void> {
    await this.waitForElement(this.contactCta, 'Contact CTA on product page');
  }
}
