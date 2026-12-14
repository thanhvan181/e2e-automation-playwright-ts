import type { Locator, Page } from '@playwright/test';
import { AuthenticatedPage } from './AuthenticatedPage';
import { parsePrice } from '@utils/price';

export class CartPage extends AuthenticatedPage {
  protected readonly path = '/cart.html';

  readonly cartItems: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
  }

  async expectLoaded(): Promise<void> {
    await this.expectHeader(this.path, 'Your Cart');
  }

  cartItem(productName: string): Locator {
    return this.cartItems.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(productName, { exact: true }),
    });
  }

  async getItemNames(): Promise<string[]> {
    return this.getAllTexts(this.itemNames, 'Cart item names');
  }

  async getItemPrices(): Promise<number[]> {
    const texts = await this.getAllTexts(this.itemPrices, 'Cart item prices');
    return texts.map(parsePrice);
  }

  async removeItem(productName: string): Promise<void> {
    await this.click(
      this.cartItem(productName).getByRole('button', { name: 'Remove' }),
      `Remove - ${productName}`,
    );
    await this.waitForHidden(this.cartItem(productName), `Cart item - ${productName}`);
  }

  async proceedToCheckout(): Promise<void> {
    await this.click(this.checkoutButton, 'Checkout');
  }

  async continueShopping(): Promise<void> {
    await this.click(this.continueShoppingButton, 'Continue Shopping');
  }
}
