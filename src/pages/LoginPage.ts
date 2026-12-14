import { expect, test, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  protected readonly path = '/';

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly closeErrorButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.getByTestId('error');
    this.closeErrorButton = page.getByTestId('error-button');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeEnabled();
  }

  async login(username: string, password: string): Promise<void> {
    await test.step(`Log in as "${username || '<empty>'}"`, async () => {
      await this.fill(this.usernameInput, username, 'Username');
      await this.fill(this.passwordInput, password, 'Password', { sensitive: true });
      await this.click(this.loginButton, 'Login');
    });
  }

  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage, 'Login error message');
  }

  async dismissError(): Promise<void> {
    await this.click(this.closeErrorButton, 'Close error');
    await this.waitForHidden(this.errorMessage, 'Login error message');
  }
}
