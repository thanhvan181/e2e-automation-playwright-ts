import { test as setup } from '@fixtures/test-fixtures';
import { users } from '@data/index';
import { STORAGE_STATE_PATH } from '@config/constants';

/**
 * Runs once before the browser projects (see `dependencies` in playwright.config.ts).
 * Logs in through the UI and saves cookies + localStorage, so every other test
 * starts already authenticated instead of repeating the login flow.
 *
 * Tagged with both suites so `--grep @smoke` / `--grep @regression` never filter it out.
 */
setup(
  'authenticate as standard user',
  { tag: ['@smoke', '@regression'] },
  async ({ page, loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standardUser.username, users.standardUser.password);
    await inventoryPage.expectLoaded();
    await page.context().storageState({ path: STORAGE_STATE_PATH });
  },
);
