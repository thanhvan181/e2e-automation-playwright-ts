import { test, expect } from '@fixtures/test-fixtures';
import { products } from '@data/index';
import type { SortOption } from '@pages/index';

const byName = (a: string, b: string) => a.localeCompare(b);

interface SortCase {
  id: string;
  option: SortOption;
  label: string;
  field: 'name' | 'price';
  direction: 'asc' | 'desc';
}

const sortCases: SortCase[] = [
  { id: 'TC-INV-004', option: 'az', label: 'Name (A to Z)', field: 'name', direction: 'asc' },
  { id: 'TC-INV-005', option: 'za', label: 'Name (Z to A)', field: 'name', direction: 'desc' },
  { id: 'TC-INV-006', option: 'lohi', label: 'Price (low to high)', field: 'price', direction: 'asc' },
  { id: 'TC-INV-007', option: 'hilo', label: 'Price (high to low)', field: 'price', direction: 'desc' },
];

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test(
    'TC-INV-001: should display the complete product catalog',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.inventoryItems).toHaveCount(products.catalog.length);

      const actualNames = await inventoryPage.getProductNames();
      const expectedNames = products.catalog.map((product) => product.name);
      expect([...actualNames].sort(byName)).toEqual([...expectedNames].sort(byName));
    },
  );

  test(
    'TC-INV-002: should display the correct price for every product',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      for (const product of products.catalog) {
        await test.step(`Verify price of "${product.name}"`, async () => {
          expect(await inventoryPage.getProductPrice(product.name)).toBe(product.price);
        });
      }
    },
  );

  test(
    'TC-INV-003: should sort products by name A to Z by default',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.sortDropdown).toHaveValue('az');

      const names = await inventoryPage.getProductNames();
      expect(names).toEqual([...names].sort(byName));
    },
  );

  test.describe('Data-driven: sorting', () => {
    for (const { id, option, label, field, direction } of sortCases) {
      test(`${id}: should sort products by ${label}`, { tag: '@regression' }, async ({ inventoryPage }) => {
        await inventoryPage.sortBy(option);

        await expect(inventoryPage.sortDropdown).toHaveValue(option);
        if (field === 'name') {
          const names = await inventoryPage.getProductNames();
          const expected = [...names].sort(byName);
          expect(names).toEqual(direction === 'asc' ? expected : expected.reverse());
        } else {
          const prices = await inventoryPage.getProductPrices();
          const expected = [...prices].sort((a, b) => (direction === 'asc' ? a - b : b - a));
          expect(prices).toEqual(expected);
        }
      });
    }
  });

  test(
    'TC-INV-008: should add and remove a product and update the cart badge',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage }) => {
      const [productName] = products.cartSelection;

      await inventoryPage.addToCart(productName);
      await inventoryPage.expectCartCount(1);
      await expect(inventoryPage.removeButton(productName)).toBeVisible();

      await inventoryPage.removeFromCart(productName);
      await inventoryPage.expectCartCount(0);
      await expect(inventoryPage.addToCartButton(productName)).toBeVisible();
    },
  );

  test(
    'TC-INV-009: should add every product to the cart',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      const allProducts = products.catalog.map((product) => product.name);

      await inventoryPage.addProductsToCart(allProducts);

      await inventoryPage.expectCartCount(allProducts.length);
    },
  );
});
