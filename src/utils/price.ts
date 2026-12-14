export interface OrderSummary {
  subtotal: number;
  tax: number;
  total: number;
}

/**
 * Extracts a dollar amount from UI text.
 * @example parsePrice('$29.99') === 29.99
 * @example parsePrice('Item total: $47.97') === 47.97
 */
export function parsePrice(text: string): number {
  const match = text.match(/\$\s*(\d+(?:\.\d+)?)/);
  if (!match) {
    throw new Error(`Unable to parse a price from text: "${text}"`);
  }
  return Number(match[1]);
}

/** Money is calculated in integer cents to avoid floating point rounding errors. */
const toCents = (amount: number): number => Math.round(amount * 100);

/** Expected order summary for the given item prices, mirroring the application's tax rule. */
export function calculateOrderSummary(prices: readonly number[], taxRate: number): OrderSummary {
  const subtotalCents = prices.reduce((sum, price) => sum + toCents(price), 0);
  const taxCents = Math.round(subtotalCents * taxRate);
  return {
    subtotal: subtotalCents / 100,
    tax: taxCents / 100,
    total: (subtotalCents + taxCents) / 100,
  };
}
