import { test, expect } from '@fixtures/test-fixtures';
import { checkout, getProduct, products } from '@data/index';
import { calculateOrderSummary } from '@utils/price';

test.describe('Checkout', () => {
  const selection = products.cartSelection;

  // Arrange: put products in the cart and open the first checkout step.
  test.beforeEach(async ({ inventoryPage, cartPage, checkoutInformationPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addProductsToCart(selection);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.proceedToCheckout();
    await checkoutInformationPage.expectLoaded();
  });

  test(
    'TC-CHECKOUT-001: should complete an end-to-end purchase',
    { tag: ['@smoke', '@regression'] },
    async ({ checkoutInformationPage, checkoutOverviewPage, checkoutCompletePage }) => {
      await checkoutInformationPage.submitCustomerInfo(checkout.validCustomer);
      await checkoutOverviewPage.expectLoaded();

      await test.step('Verify ordered items', async () => {
        expect(await checkoutOverviewPage.getItemNames()).toEqual(selection);
      });

      await test.step('Verify subtotal, tax and total', async () => {
        const expected = calculateOrderSummary(
          selection.map((name) => getProduct(name).price),
          checkout.taxRate,
        );
        expect(await checkoutOverviewPage.getOrderSummary()).toEqual(expected);
      });

      await checkoutOverviewPage.finish();

      await checkoutCompletePage.expectLoaded();
      await expect(checkoutCompletePage.completeHeader).toHaveText(checkout.messages.orderCompleteHeader);
      await expect(checkoutCompletePage.completeText).toHaveText(checkout.messages.orderCompleteText);
      await checkoutCompletePage.expectCartCount(0);
    },
  );

  test(
    'TC-CHECKOUT-002: should return to the inventory after finishing an order',
    { tag: '@regression' },
    async ({ checkoutInformationPage, checkoutOverviewPage, checkoutCompletePage, inventoryPage }) => {
      await checkoutInformationPage.submitCustomerInfo(checkout.validCustomer);
      await checkoutOverviewPage.finish();
      await checkoutCompletePage.expectLoaded();

      await checkoutCompletePage.backHome();

      await inventoryPage.expectLoaded();
      await inventoryPage.expectCartCount(0);
    },
  );

  test.describe('Data-driven: customer information validation', () => {
    for (const scenario of checkout.invalidCustomers) {
      test(
        `${scenario.id}: should reject the form with ${scenario.description}`,
        { tag: '@regression' },
        async ({ checkoutInformationPage }) => {
          await checkoutInformationPage.submitCustomerInfo(scenario);

          await expect(checkoutInformationPage.errorMessage).toHaveText(scenario.expectedError);
          await checkoutInformationPage.expectLoaded();
        },
      );
    }
  });

  test(
    'TC-CHECKOUT-007: should go back to the cart when cancelling checkout',
    { tag: '@regression' },
    async ({ checkoutInformationPage, cartPage }) => {
      await checkoutInformationPage.cancel();

      await cartPage.expectLoaded();
      expect(await cartPage.getItemNames()).toEqual(selection);
    },
  );

  test(
    'TC-CHECKOUT-008: should keep the cart when cancelling from the overview page',
    { tag: '@regression' },
    async ({ checkoutInformationPage, checkoutOverviewPage, inventoryPage }) => {
      await checkoutInformationPage.submitCustomerInfo(checkout.validCustomer);
      await checkoutOverviewPage.expectLoaded();

      await checkoutOverviewPage.cancel();

      await inventoryPage.expectLoaded();
      await inventoryPage.expectCartCount(selection.length);
    },
  );
});
