import { test, type Locator, type Page } from '@playwright/test';
import { AuthenticatedPage } from './AuthenticatedPage';
import type { CustomerInfo } from '@app-types/test-data';

/** Checkout step one: "Checkout: Your Information". */
export class CheckoutInformationPage extends AuthenticatedPage {
  protected readonly path = '/checkout-step-one.html';

  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.postalCodeInput = page.getByPlaceholder('Zip/Postal Code');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.errorMessage = page.getByTestId('error');
  }

  async expectLoaded(): Promise<void> {
    await this.expectHeader(this.path, 'Checkout: Your Information');
  }

  async fillCustomerInfo(customer: CustomerInfo): Promise<void> {
    await test.step('Fill in customer information', async () => {
      await this.fill(this.firstNameInput, customer.firstName, 'First Name');
      await this.fill(this.lastNameInput, customer.lastName, 'Last Name');
      await this.fill(this.postalCodeInput, customer.postalCode, 'Zip/Postal Code');
    });
  }

  async continue(): Promise<void> {
    await this.click(this.continueButton, 'Continue');
  }

  async submitCustomerInfo(customer: CustomerInfo): Promise<void> {
    await this.fillCustomerInfo(customer);
    await this.continue();
  }

  async cancel(): Promise<void> {
    await this.click(this.cancelButton, 'Cancel');
  }

  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage, 'Checkout error message');
  }
}
