import { expect, test, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Base class for every page that is only reachable after login.
 * Encapsulates the shared header (page title, cart icon, burger menu).
 */
export abstract class AuthenticatedPage extends BasePage {
  readonly pageTitle: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly openMenuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
  }

  /** Verifies the URL and the header title shown on the page. */
  protected async expectHeader(urlPath: string, title: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${urlPath.replace(/[.]/g, '\\.')}$`));
    await expect(this.pageTitle).toHaveText(title);
  }

  async openCart(): Promise<void> {
    await this.click(this.cartLink, 'Shopping cart icon');
  }

  /** Number shown on the cart badge; 0 when the badge is not rendered (empty cart). */
  async getCartCount(): Promise<number> {
    if (!(await this.isVisible(this.cartBadge))) {
      return 0;
    }
    return Number(await this.getText(this.cartBadge, 'Cart badge'));
  }

  /** Web-first assertion on the cart badge that auto-retries until the expected value appears. */
  async expectCartCount(expected: number): Promise<void> {
    await test.step(
      `Verify cart badge shows ${expected}`,
      async () => {
        if (expected === 0) {
          await expect(this.cartBadge).toBeHidden();
        } else {
          await expect(this.cartBadge).toHaveText(String(expected));
        }
      },
      { box: true },
    );
  }

  async logout(): Promise<void> {
    await test.step('Log out via the burger menu', async () => {
      await this.click(this.openMenuButton, 'Open Menu');
      await this.waitForVisible(this.logoutLink, 'Logout link');
      await this.click(this.logoutLink, 'Logout');
    });
  }
}
