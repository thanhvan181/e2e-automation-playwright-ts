import { test, expect } from '@fixtures/test-fixtures';
import { users } from '@data/index';
import { LOGGED_OUT_STATE } from '@config/constants';

// Authentication tests must start from a clean, logged-out browser.
test.use({ storageState: LOGGED_OUT_STATE });

test.describe('Authentication', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    `${users.standardUser.id}: should log in successfully with valid credentials`,
    { tag: ['@smoke', '@regression'] },
    async ({ loginPage, inventoryPage }) => {
      await loginPage.login(users.standardUser.username, users.standardUser.password);

      await inventoryPage.expectLoaded();
      await expect(inventoryPage.inventoryItems).not.toHaveCount(0);
    },
  );

  test.describe('Data-driven: accepted user types', () => {
    for (const user of users.acceptedUsers) {
      test(
        `${user.id}: should log in successfully as ${user.description}`,
        { tag: '@regression' },
        async ({ loginPage, inventoryPage }) => {
          await loginPage.login(user.username, user.password);

          await inventoryPage.expectLoaded();
        },
      );
    }
  });

  test(
    `${users.lockedOutUser.id}: should block a locked out user`,
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage }) => {
      const { username, password, expectedError } = users.lockedOutUser;

      await loginPage.login(username, password);

      await expect(loginPage.errorMessage).toHaveText(expectedError);
      await expect(page).not.toHaveURL(/inventory\.html/);
    },
  );

  test.describe('Data-driven: invalid credentials', () => {
    for (const scenario of users.invalidCredentials) {
      test(
        `${scenario.id}: should show an error for ${scenario.description}`,
        { tag: '@regression' },
        async ({ page, loginPage }) => {
          await loginPage.login(scenario.username, scenario.password);

          await expect(loginPage.errorMessage).toHaveText(scenario.expectedError);
          await expect(page).not.toHaveURL(/inventory\.html/);
        },
      );
    }
  });

  test(
    'TC-LOGIN-013: should dismiss the error message when clicking the close button',
    { tag: '@regression' },
    async ({ loginPage }) => {
      const [scenario] = users.invalidCredentials;
      await loginPage.login(scenario.username, scenario.password);
      await expect(loginPage.errorMessage).toBeVisible();

      await loginPage.dismissError();

      await expect(loginPage.errorMessage).toBeHidden();
    },
  );

  test(
    'TC-LOGIN-014: should log out and return to the login page',
    { tag: ['@smoke', '@regression'] },
    async ({ loginPage, inventoryPage }) => {
      await loginPage.login(users.standardUser.username, users.standardUser.password);
      await inventoryPage.expectLoaded();

      await inventoryPage.logout();

      await loginPage.expectLoaded();
    },
  );

  test(
    'TC-LOGIN-015: should deny direct access to a protected page without a session',
    { tag: '@regression' },
    async ({ page, loginPage }) => {
      await page.goto('/inventory.html');

      await loginPage.expectLoaded();
      await expect(loginPage.errorMessage).toContainText(
        "You can only access '/inventory.html' when you are logged in",
      );
    },
  );
});
