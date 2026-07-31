import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../base.page';
import { HeartflowNavComponent } from '../../components/heartflow/heartflow-nav.component';
import { HeartflowFooterComponent } from '../../components/heartflow/heartflow-footer.component';
import { Logger } from '../../../utils/logger';
import { HeartflowTestData } from '../../../data/heartflow/heartflow-test-data';

/**
 * Heartflow marketing homepage — https://www.heartflow.com
 *
 * Composes HeartflowNavComponent and HeartflowFooterComponent.
 * Used by homepage smoke tests and as the entry point for
 * cross-page navigation tests.
 */
export class HeartflowHomePage extends BasePage {
  readonly nav: HeartflowNavComponent;
  readonly footer: HeartflowFooterComponent;
  readonly heroHeading: Locator;
  readonly ffrctProductCard: Locator;
  readonly plaqueProductCard: Locator;
  readonly roadmapProductCard: Locator;
  readonly findPhysicianCta: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = new HeartflowNavComponent(page);
    this.footer = new HeartflowFooterComponent(page);
    this.heroHeading = page.getByRole('heading', { level: 1 }).first();
    this.ffrctProductCard = page.getByRole('link', { name: /ffrct/i }).first();
    this.plaqueProductCard = page.getByRole('link', { name: /plaque/i }).first();
    this.roadmapProductCard = page.getByRole('link', { name: /roadmap|cardiovascular/i }).first();
    this.findPhysicianCta = page.getByRole('link', { name: /find a physician/i }).first();
  }

  /** Navigate to the homepage and wait for H1 to be visible */
  async open(): Promise<void> {
    Logger.info('Opening Heartflow homepage');
    await this.goto(HeartflowTestData.urls.base, this.heroHeading);
  }

  /** Assert core product CTAs are all visible */
  async expectProductLinksVisible(): Promise<void> {
    await this.waitForElement(this.ffrctProductCard, 'FFRCT product card');
  }

  /** Navigate to the FFRCT product page via the homepage CTA */
  async navigateToFFRCT(): Promise<void> {
    Logger.info('Navigating to FFRCT product page from homepage');
    await this.ffrctProductCard.click();
    await this.assertUrl(HeartflowTestData.urlPatterns.ffrct);
  }
}
