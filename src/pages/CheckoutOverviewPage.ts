import { test, type Locator, type Page } from '@playwright/test';
import { AuthenticatedPage } from './AuthenticatedPage';
import { parsePrice, type OrderSummary } from '@utils/price';

/** Checkout step two: "Checkout: Overview". */
export class CheckoutOverviewPage extends AuthenticatedPage {
  protected readonly path = '/checkout-step-two.html';

  readonly itemNames: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.itemNames = page.getByTestId('inventory-item-name');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
  }

  async expectLoaded(): Promise<void> {
    await this.expectHeader(this.path, 'Checkout: Overview');
  }

  async getItemNames(): Promise<string[]> {
    return this.getAllTexts(this.itemNames, 'Order item names');
  }

  /** Reads "Item total", "Tax" and "Total" labels and converts them to numbers. */
  async getOrderSummary(): Promise<OrderSummary> {
    return test.step('Read order summary', async () => ({
      subtotal: parsePrice(await this.getText(this.subtotalLabel, 'Item total')),
      tax: parsePrice(await this.getText(this.taxLabel, 'Tax')),
      total: parsePrice(await this.getText(this.totalLabel, 'Total')),
    }));
  }

  async finish(): Promise<void> {
    await this.click(this.finishButton, 'Finish');
  }

  async cancel(): Promise<void> {
    await this.click(this.cancelButton, 'Cancel');
  }
}
