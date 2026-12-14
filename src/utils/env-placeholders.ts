import '@config/env'; // Guarantees `.env` is loaded before placeholders are resolved.

const PLACEHOLDER = /\{\{\s*([A-Z0-9_]+)\s*\}\}/g;

/**
 * Recursively replaces `{{ENV_VAR}}` placeholders in JSON test data with values
 * from `process.env`. This keeps secrets out of the repository while the test
 * data files stay readable and version-controlled.
 *
 * @example { "password": "{{SAUCE_PASSWORD}}" } -> { "password": "secret_sauce" }
 */
export function resolveEnvPlaceholders<T>(data: T): T {
  if (typeof data === 'string') {
    return data.replace(PLACEHOLDER, (_match, name: string) => {
      const value = process.env[name];
      if (value === undefined) {
        throw new Error(`Test data references undefined environment variable "${name}".`);
      }
      return value;
    }) as T;
  }

  if (Array.isArray(data)) {
    return data.map((item) => resolveEnvPlaceholders(item)) as T;
  }

  if (data !== null && typeof data === 'object') {
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, resolveEnvPlaceholders(value)]),
    ) as T;
  }

  return data;
}
