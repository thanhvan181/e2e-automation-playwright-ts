import { test, expect } from '@fixtures/test-fixtures';
import { getProduct, products } from '@data/index';

test.describe('Shopping cart', () => {
  const selection = products.cartSelection;

  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addProductsToCart(selection);
    await inventoryPage.expectCartCount(selection.length);
  });

  test(
    'TC-CART-001: should list every product added from the inventory',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.openCart();
      await cartPage.expectLoaded();

      await expect(cartPage.cartItems).toHaveCount(selection.length);
      expect(await cartPage.getItemNames()).toEqual(selection);
    },
  );

  test(
    'TC-CART-002: should show the same prices as the product catalog',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.openCart();
      await cartPage.expectLoaded();

      const expectedPrices = selection.map((name) => getProduct(name).price);
      expect(await cartPage.getItemPrices()).toEqual(expectedPrices);
    },
  );

  test(
    'TC-CART-003: should remove an item from the cart',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      const [removed, ...remaining] = selection;
      await inventoryPage.openCart();
      await cartPage.expectLoaded();

      await cartPage.removeItem(removed);

      expect(await cartPage.getItemNames()).toEqual(remaining);
      await cartPage.expectCartCount(remaining.length);
    },
  );

  test(
    'TC-CART-004: should keep cart contents after a page reload',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.openCart();
      await cartPage.expectLoaded();

      await cartPage.reload();

      expect(await cartPage.getItemNames()).toEqual(selection);
      await cartPage.expectCartCount(selection.length);
    },
  );

  test(
    'TC-CART-005: should return to the inventory with "Continue Shopping"',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.openCart();
      await cartPage.expectLoaded();

      await cartPage.continueShopping();

      await inventoryPage.expectLoaded();
      await inventoryPage.expectCartCount(selection.length);
    },
  );
});
