import { test, type Locator, type Page } from '@playwright/test';

export interface FillOptions {
  /** Masks the value in reports/logs (e.g. passwords). */
  sensitive?: boolean;
}

/**
 * Parent class of every Page Object.
 *
 * - Holds the Playwright `Page` instance.
 * - Wraps common UI interactions in `test.step()` so each action appears as a
 *   readable, nested step in the HTML report and in the trace viewer.
 * - `box: true` makes failures point at the calling line in the spec / page
 *   object instead of inside this helper, which keeps error reports clean.
 */
export abstract class BasePage {
  /** Relative URL of the page, resolved against `baseURL` from the config. */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  /** Asserts that the page is fully loaded (implemented by each concrete page). */
  abstract expectLoaded(): Promise<void>;

  protected get pageName(): string {
    return this.constructor.name;
  }

  async goto(): Promise<void> {
    await test.step(
      `Open ${this.pageName} (${this.path})`,
      async () => {
        // UI readiness is verified by expectLoaded(), so slow third-party assets cannot block navigation.
        await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
        await this.expectLoaded();
      },
      { box: true },
    );
  }

  async reload(): Promise<void> {
    await test.step(
      `Reload ${this.pageName}`,
      async () => {
        await this.page.reload({ waitUntil: 'domcontentloaded' });
        await this.expectLoaded();
      },
      { box: true },
    );
  }

  protected async click(locator: Locator, description: string): Promise<void> {
    await test.step(`Click "${description}"`, () => locator.click(), { box: true });
  }

  protected async fill(
    locator: Locator,
    value: string,
    description: string,
    options: FillOptions = {},
  ): Promise<void> {
    const displayValue = options.sensitive ? '********' : value;
    await test.step(`Fill "${description}" with "${displayValue}"`, () => locator.fill(value), {
      box: true,
    });
  }

  protected async selectOption(locator: Locator, value: string, description: string): Promise<void> {
    await test.step(
      `Select "${value}" in "${description}"`,
      async () => {
        await locator.selectOption(value);
      },
      { box: true },
    );
  }

  protected async waitForVisible(locator: Locator, description: string, timeout?: number): Promise<void> {
    await test.step(
      `Wait for "${description}" to be visible`,
      () => locator.waitFor({ state: 'visible', timeout }),
      { box: true },
    );
  }

  protected async waitForHidden(locator: Locator, description: string, timeout?: number): Promise<void> {
    await test.step(
      `Wait for "${description}" to be hidden`,
      () => locator.waitFor({ state: 'hidden', timeout }),
      { box: true },
    );
  }

  protected async getText(locator: Locator, description: string): Promise<string> {
    return test.step(
      `Get text of "${description}"`,
      async () => {
        await locator.waitFor({ state: 'visible' });
        return (await locator.innerText()).trim();
      },
      { box: true },
    );
  }

  /** Returns the trimmed inner text of every element matched by the locator. */
  protected async getAllTexts(locator: Locator, description: string): Promise<string[]> {
    return test.step(
      `Get all texts of "${description}"`,
      async () => (await locator.allInnerTexts()).map((text) => text.trim()),
      { box: true },
    );
  }

  protected async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }
}
