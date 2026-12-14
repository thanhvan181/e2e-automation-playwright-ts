# SauceDemo E2E Automation Framework

[![Playwright Tests](https://github.com/thanhvan181/e2e-automation-playwright-ts/saucedemo-playwright-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/thanhvan181/e2e-automation-playwright-ts/saucedemo-playwright-automation/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.60-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)

An end-to-end UI test automation framework for the [SauceDemo](https://www.saucedemo.com) e-commerce application, built with **Playwright** and **TypeScript**.

The framework is designed the way automation is done on real product teams. Tests are readable, page logic lives in reusable classes, test data is kept outside the code, and every push is checked by a CI pipeline that publishes HTML reports and debugging artifacts.

---

## Table of Contents

- [SauceDemo E2E Automation Framework](#saucedemo-e2e-automation-framework)
  - [Table of Contents](#table-of-contents)
  - [Highlights](#highlights)
  - [Tech Stack](#tech-stack)
  - [Project Structure](#project-structure)
  - [Framework Architecture](#framework-architecture)
    - [Layers](#layers)
    - [Authentication strategy](#authentication-strategy)
  - [Testing Techniques](#testing-techniques)
    - [Data-Driven Testing](#data-driven-testing)
    - [Test Tagging](#test-tagging)
    - [Locator Strategy](#locator-strategy)
    - [Other good practices](#other-good-practices)
  - [Test Coverage](#test-coverage)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
    - [Environment variables](#environment-variables)
  - [Running Tests](#running-tests)
  - [Reports \& Debugging](#reports--debugging)
  - [CI/CD Pipeline](#cicd-pipeline)
  - [Coding Conventions](#coding-conventions)

---

## Highlights

| Area | What is implemented |
| --- | --- |
| **Design pattern** | Page Object Model with an inheritance chain: `BasePage` → `AuthenticatedPage` → concrete pages |
| **Dependency injection** | Custom Playwright fixtures (`test.extend`) inject page objects into tests, so no spec calls `new SomePage()` |
| **Readable reporting** | Every UI action is wrapped in `test.step()`, so reports read like a manual test script |
| **Data-driven testing** | Test data in JSON files. Secrets come from `.env` through `{{ENV_VAR}}` placeholders |
| **Test tagging** | `@smoke` and `@regression` tags let you run a selected suite |
| **Resilient locators** | `getByRole`, `getByTestId` and `getByPlaceholder` only. No XPath or brittle CSS chains |
| **Fast authentication** | A `setup` project logs in once and reuses the session (`storageState`) in all tests |
| **Cross-browser** | Chromium and Firefox projects |
| **Failure artifacts** | Screenshot, video and trace are kept for failed tests only (`retain-on-failure`) |
| **CI/CD** | GitHub Actions with a type-check gate, a browser matrix, browser caching, a nightly schedule, manual suite selection, and uploaded HTML reports |

---

## Tech Stack

- **[Playwright Test](https://playwright.dev/)**: test runner, browser automation, assertions, tracing
- **TypeScript** (strict mode): type-safe page objects, fixtures and test data
- **dotenv**: environment-specific configuration
- **GitHub Actions**: continuous integration
- **Reporters**: HTML (interactive), JUnit XML (CI integrations), GitHub annotations, list (console)

---

## Project Structure

```
.
├── .github/
│   └── workflows/
│       └── playwright.yml          # CI pipeline: type check → test matrix → upload reports
├── src/
│   ├── config/
│   │   ├── env.ts                  # Loads and validates environment variables (fail fast)
│   │   └── constants.ts            # Timeouts, storage-state paths
│   ├── data/
│   │   ├── users.json              # Valid, locked and invalid user scenarios
│   │   ├── products.json           # Product catalog and cart selection
│   │   ├── checkout.json           # Customer info, validation scenarios, messages
│   │   └── index.ts                # Typed data access + env placeholder resolution
│   ├── fixtures/
│   │   └── test-fixtures.ts        # test.extend(): injects page objects into tests
│   ├── pages/
│   │   ├── BasePage.ts             # Shared action wrappers with test.step() logging
│   │   ├── AuthenticatedPage.ts    # Shared header: cart badge, burger menu, logout
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   ├── CartPage.ts
│   │   ├── CheckoutInformationPage.ts
│   │   ├── CheckoutOverviewPage.ts
│   │   ├── CheckoutCompletePage.ts
│   │   └── index.ts                # Barrel export
│   ├── types/
│   │   └── test-data.ts            # Interfaces describing the JSON test data
│   └── utils/
│       ├── env-placeholders.ts     # Resolves {{ENV_VAR}} tokens in test data
│       └── price.ts                # Price parsing and expected order calculations
├── tests/
│   ├── setup/
│   │   └── auth.setup.ts           # Logs in once and saves the session for other tests
│   ├── auth/
│   │   └── login.spec.ts
│   ├── inventory/
│   │   └── inventory.spec.ts
│   ├── cart/
│   │   └── cart.spec.ts
│   └── checkout/
│       └── checkout.spec.ts
├── .env.example                    # Template for local environment variables
├── .gitignore
├── .nvmrc                          # Node.js version used locally and in CI
├── package.json
├── playwright.config.ts            # Browsers, reporters, artifacts, projects
├── tsconfig.json                   # Strict TS + path aliases (@pages, @data, ...)
└── README.md
```

---

## Framework Architecture

```mermaid
flowchart LR
    subgraph Tests["tests/ (specs)"]
        S1[login.spec.ts]
        S2[inventory.spec.ts]
        S3[cart.spec.ts]
        S4[checkout.spec.ts]
    end

    subgraph Fixtures["src/fixtures"]
        F[test-fixtures.ts<br/>test.extend]
    end

    subgraph Pages["src/pages (POM)"]
        BP[BasePage<br/>click / fill / getText / wait<br/>wrapped in test.step]
        AP[AuthenticatedPage<br/>header, cart badge, logout]
        LP[LoginPage]
        IP[InventoryPage]
        CP[CartPage]
        CO[Checkout pages]
        BP --> LP
        BP --> AP
        AP --> IP & CP & CO
    end

    subgraph Data["src/data"]
        J[(JSON files)]
        E[.env / CI secrets]
    end

    Tests -->|request fixtures| F
    F -->|inject instances| Pages
    Tests -->|import typed data| Data
    E -->|"{{ENV_VAR}} placeholders"| J
```

### Layers

1. **Specs (`tests/`)** describe *what* is tested and contain the assertions. They hold no selectors and no low-level browser calls.
2. **Fixtures (`src/fixtures/`)** extend Playwright's `test` with ready-made page objects. A test asks for what it needs:

   ```ts
   test('should complete an end-to-end purchase', async ({ inventoryPage, cartPage }) => { ... });
   ```

   Fixtures are lazy, so a page object is created only when a test asks for it.
3. **Page Objects (`src/pages/`)** describe *how* to interact with the UI. Each page defines its locators, its business actions (`login`, `addToCart`, `proceedToCheckout`) and an `expectLoaded()` check.
   - **`BasePage`** has the shared wrappers (`click`, `fill`, `selectOption`, `getText`, `getAllTexts`, `waitForVisible`, `waitForHidden`, `goto`, `reload`). Each one runs inside `test.step()`, and `fill()` masks sensitive values such as passwords in reports.
   - **`AuthenticatedPage`** adds the header that every page behind login shares (cart badge, burger menu, logout), so that code is written once.
4. **Test data (`src/data/`)** is plain JSON with TypeScript interfaces. Secrets are never stored there. They are written as placeholders such as `"{{SAUCE_PASSWORD}}"` and resolved from the environment at runtime.
5. **Configuration (`src/config/`)** loads `.env` and stops the run with a clear message if a required variable is missing.

### Authentication strategy

Logging in through the UI before every test is slow and repeats the same steps. Instead:

1. The `setup` project (`tests/setup/auth.setup.ts`) logs in **once** and saves cookies and localStorage to `.auth/standard-user.json`.
2. The `chromium` and `firefox` projects list `setup` as a dependency and load that state, so each test starts already logged in.
3. Login tests opt out with `test.use({ storageState: LOGGED_OUT_STATE })` because they must start logged out.

---

## Testing Techniques

### Data-Driven Testing

Scenarios are generated from JSON, so a new case means adding a row of data, not new code:

```jsonc
// src/data/users.json
{
  "id": "TC-LOGIN-007",
  "description": "valid username with wrong password",
  "username": "{{SAUCE_USERNAME}}",
  "password": "wrong_password",
  "expectedError": "Epic sadface: Username and password do not match any user in this service"
}
```

```ts
// tests/auth/login.spec.ts
for (const scenario of users.invalidCredentials) {
  test(`${scenario.id}: should show an error for ${scenario.description}`, { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login(scenario.username, scenario.password);
    await expect(loginPage.errorMessage).toHaveText(scenario.expectedError);
  });
}
```

Data-driven suites cover **accepted user types**, **invalid credentials**, **product sorting** and **checkout form validation**.

### Test Tagging

| Tag | Purpose | Typical trigger |
| --- | --- | --- |
| `@smoke` | Critical happy paths that run in a couple of minutes | Every push / PR, after deployment |
| `@regression` | The full functional suite (it includes the smoke tests) | Nightly, before a release |

Tags use Playwright's native `tag` option, so they can be filtered with `--grep` and appear in the HTML report.

### Locator Strategy

Locators follow Playwright's recommended priority. They target what the user sees, or stable test attributes, never DOM structure:

| Priority | Locator | Example |
| --- | --- | --- |
| 1 | `getByRole` | `page.getByRole('button', { name: 'Login' })` |
| 2 | `getByPlaceholder` | `page.getByPlaceholder('Zip/Postal Code')` |
| 3 | `getByTestId` | `page.getByTestId('shopping-cart-badge')` (`testIdAttribute` is set to `data-test`) |
| 4 | Chained/filtered | `inventoryItems.filter({ has: page.getByTestId('inventory-item-name').getByText(name, { exact: true }) })` |

### Other good practices

- **Web-first assertions** (`toHaveText`, `toBeVisible`, `toHaveURL`) retry on their own. The code contains no hard-coded waits (`waitForTimeout`).
- **Money is compared in integer cents**, which avoids floating-point rounding errors when checking subtotal, tax and total.
- **Test IDs** (`TC-LOGIN-001` …) appear in test titles so results can be traced back to test cases.
- **Arrange / Act / Assert** structure, with shared preconditions in `beforeEach`.
- **Fully parallel** execution. Every test runs in an isolated browser context.
- **Strict TypeScript** (`noUnusedLocals`, `noImplicitReturns`, …) checked in CI before any browser starts.

---

## Test Coverage

| Feature | Spec | Scenarios |
| --- | --- | --- |
| Authentication | `tests/auth/login.spec.ts` | Valid login, 4 accepted user types (DDT), locked-out user, 6 invalid credential cases (DDT), dismissing the error, logout, protected route without a session |
| Inventory | `tests/inventory/inventory.spec.ts` | Catalog completeness, prices against the catalog, default sort, 4 sort options (DDT), add/remove and badge, add all products |
| Cart | `tests/cart/cart.spec.ts` | Items and prices in the cart, removing an item, contents kept after reload, "Continue Shopping" |
| Checkout | `tests/checkout/checkout.spec.ts` | End-to-end purchase with subtotal/tax/total checks, back home, 4 form-validation cases (DDT), cancel from step one and from step two |

**37 test cases per browser × 2 browsers**, plus 1 authentication setup step.

---

## Getting Started

### Prerequisites

- **Node.js 20+** (see `.nvmrc`; run `nvm use` if you use nvm)
- **npm 10+**
- **Git**

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/thanhvan181/e2e-automation-playwright-ts/saucedemo-playwright-automation.git
cd saucedemo-playwright-automation

# 2. Install dependencies (exact versions from package-lock.json)
npm ci

# 3. Download the browsers used by the framework
npx playwright install chromium firefox
#    On Linux, also install the system libraries:
#    npx playwright install --with-deps chromium firefox

# 4. Create your local environment file
cp .env.example .env
```

### Environment variables

| Variable | Description | Example |
| --- | --- | --- |
| `BASE_URL` | Application under test | `https://www.saucedemo.com` |
| `SAUCE_USERNAME` | Primary test account | `standard_user` |
| `SAUCE_PASSWORD` | Password for the test accounts | `secret_sauce` |

`.env` is git-ignored. If a required variable is missing, the run stops at once with a message that names it.

---

## Running Tests

| Command | Description |
| --- | --- |
| `npm test` | Run the full suite on all browsers |
| `npm run test:smoke` | Run `@smoke` tests only |
| `npm run test:regression` | Run `@regression` tests |
| `npm run test:chromium` | Run on Chromium only |
| `npm run test:firefox` | Run on Firefox only |
| `npm run test:headed` | Run with visible browser windows |
| `npm run test:ui` | Open Playwright UI mode (watch, time-travel debugging) |
| `npm run test:debug` | Run with the Playwright Inspector |
| `npm run report` | Open the latest HTML report |
| `npm run typecheck` | Type-check the whole project |

You can also call the Playwright CLI directly:

```bash
# A single spec file
npx playwright test tests/checkout/checkout.spec.ts

# A single test by title
npx playwright test -g "TC-CHECKOUT-001"

# Smoke tests on Firefox only
npx playwright test --project=firefox --grep @smoke
```

---

## Reports & Debugging

| Artifact | Location | When it is created |
| --- | --- | --- |
| HTML report | `playwright-report/index.html` | Every run |
| JUnit XML | `reports/junit-results.xml` | Every run |
| Screenshot | `test-results/<test>/` | Failed tests only |
| Video | `test-results/<test>/` | Failed tests only |
| Trace | `test-results/<test>/trace.zip` | Failed tests only |

```bash
npm run report                                         # open the HTML report
npx playwright show-trace test-results/<test>/trace.zip   # step through a failed test
```

Because actions are wrapped in `test.step()`, the report and the trace show readable steps:

```
✓ Open InventoryPage (/inventory.html)
✓ Add 3 product(s) to the cart
    ✓ Click "Add to cart - Sauce Labs Backpack"
    ✓ Wait for "Remove - Sauce Labs Backpack" to be visible
✓ Fill in customer information
    ✓ Fill "First Name" with "John"
✓ Log in as "standard_user"
    ✓ Fill "Password" with "********"
```

---

## CI/CD Pipeline

The workflow in `.github/workflows/playwright.yml` runs on **push** and **pull request** to `main`/`master`, **nightly at 01:00 UTC**, and **on demand** (`workflow_dispatch`, where you pick `all`, `smoke` or `regression`).

```mermaid
flowchart LR
    A[Push / PR / Nightly / Manual] --> B[Type check<br/>tsc --noEmit]
    B --> C1[Tests: Chromium]
    B --> C2[Tests: Firefox]
    C1 --> D1[Upload playwright-report-chromium]
    C2 --> D2[Upload playwright-report-firefox]
    C1 -. on failure .-> E1[Upload traces / videos / screenshots]
    C2 -. on failure .-> E2[Upload traces / videos / screenshots]
```

What the pipeline does:

- **Quality gate**: browser tests start only if the TypeScript type check passes.
- **Browser matrix** with `fail-fast: false`, so a failure in one browser does not stop the other.
- **Caching** of npm packages and Playwright browsers, keyed by Playwright version, for faster runs.
- **Retries** (`retries: 2`) and `forbidOnly` in CI, so flaky tests are reported and a stray `test.only` fails the build.
- **GitHub annotations** show failures inline on the pull request.
- **Artifacts**: the HTML report is uploaded for every run that is not cancelled. Raw traces, videos and screenshots are uploaded when a run fails.
- **Secrets**: credentials are read from repository Secrets (`SAUCE_USERNAME`, `SAUCE_PASSWORD`) and Variables (`BASE_URL`). If they are not set, the public SauceDemo demo values are used, so forks work without setup.

**Viewing a CI report:** open the workflow run → *Artifacts* → download `playwright-report-<browser>` → unzip → run `npx playwright show-report <folder>`.

---

## Coding Conventions

- **Specs contain assertions; page objects contain interactions.** The one exception is `expectLoaded()`, which each page uses to confirm it has loaded.
- **One page object per screen.** Shared UI lives in a base class.
- **No hard waits.** Rely on auto-waiting and web-first assertions.
- **No hard-coded test data in specs.** Use `src/data/*.json`.
- **Test titles** follow `TC-<AREA>-<NNN>: should <expected behaviour>`.
- **Path aliases** (`@pages/*`, `@fixtures/*`, `@data/*`, `@utils/*`, `@config/*`, `@app-types/*`) replace deep relative imports.

> **Note on the Playwright version:** `@playwright/test` is pinned to `1.60.0`, the latest release confirmed to download browsers for macOS 13 (Ventura). On newer operating systems you can upgrade with `npm i -D @playwright/test@latest`.
