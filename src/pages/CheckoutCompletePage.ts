import { expect, type Locator, type Page } from '@playwright/test';
import { AuthenticatedPage } from './AuthenticatedPage';

/** Final step: "Checkout: Complete!". */
export class CheckoutCompletePage extends AuthenticatedPage {
  protected readonly path = '/checkout-complete.html';

  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByRole('button', { name: 'Back Home' });
  }

  async expectLoaded(): Promise<void> {
    await this.expectHeader(this.path, 'Checkout: Complete!');
    await expect(this.completeHeader).toBeVisible();
  }

  async backHome(): Promise<void> {
    await this.click(this.backHomeButton, 'Back Home');
  }
}
