import { expect, test, type Locator, type Page } from '@playwright/test';
import { AuthenticatedPage } from './AuthenticatedPage';
import { parsePrice } from '@utils/price';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage extends AuthenticatedPage {
  protected readonly path = '/inventory.html';

  readonly inventoryItems: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    super(page);
    this.inventoryItems = page.getByTestId('inventory-item');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productPrices = page.getByTestId('inventory-item-price');
    this.sortDropdown = page.getByTestId('product-sort-container');
  }

  async expectLoaded(): Promise<void> {
    await this.expectHeader(this.path, 'Products');
    await expect(this.inventoryItems.first()).toBeVisible();
  }

  /** Product card located by its exact, user-visible name. */
  productCard(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(productName, { exact: true }),
    });
  }

  addToCartButton(productName: string): Locator {
    return this.productCard(productName).getByRole('button', { name: 'Add to cart' });
  }

  removeButton(productName: string): Locator {
    return this.productCard(productName).getByRole('button', { name: 'Remove' });
  }

  async addToCart(productName: string): Promise<void> {
    await this.click(this.addToCartButton(productName), `Add to cart - ${productName}`);
    await this.waitForVisible(this.removeButton(productName), `Remove - ${productName}`);
  }

  async addProductsToCart(productNames: readonly string[]): Promise<void> {
    await test.step(`Add ${productNames.length} product(s) to the cart`, async () => {
      for (const name of productNames) {
        await this.addToCart(name);
      }
    });
  }

  async removeFromCart(productName: string): Promise<void> {
    await this.click(this.removeButton(productName), `Remove - ${productName}`);
    await this.waitForVisible(this.addToCartButton(productName), `Add to cart - ${productName}`);
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.selectOption(this.sortDropdown, option, 'Product sort dropdown');
  }

  async getProductNames(): Promise<string[]> {
    return this.getAllTexts(this.productNames, 'Product names');
  }

  async getProductPrices(): Promise<number[]> {
    const texts = await this.getAllTexts(this.productPrices, 'Product prices');
    return texts.map(parsePrice);
  }

  async getProductPrice(productName: string): Promise<number> {
    const text = await this.getText(
      this.productCard(productName).getByTestId('inventory-item-price'),
      `Price of ${productName}`,
    );
    return parsePrice(text);
  }
}
