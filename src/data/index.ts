import usersJson from './users.json';
import productsJson from './products.json';
import checkoutJson from './checkout.json';
import { resolveEnvPlaceholders } from '@utils/env-placeholders';
import type { CheckoutData, ProductsData, UsersData } from '@app-types/test-data';

/**
 * Single entry point for test data.
 * JSON files are typed here and `{{ENV_VAR}}` placeholders are resolved from the environment.
 */
export const users: UsersData = resolveEnvPlaceholders<UsersData>(usersJson);
export const products: ProductsData = productsJson;
export const checkout: CheckoutData = checkoutJson;

/** Looks up a product from the catalog and fails loudly if the data is inconsistent. */
export function getProduct(name: string) {
  const product = products.catalog.find((item) => item.name === name);
  if (!product) {
    throw new Error(`Product "${name}" is not defined in products.json`);
  }
  return product;
}
