import path from 'node:path';
import { config as loadDotenv } from 'dotenv';

/**
 * Loads variables from the project-level `.env` file (if present).
 * Variables that already exist in `process.env` (e.g. injected by CI secrets)
 * are NOT overridden, so the same code works locally and in the pipeline.
 */
loadDotenv({ path: path.resolve(__dirname, '../../.env'), quiet: true });

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') {
    throw new Error(
      `Missing required environment variable "${name}". ` +
        'Copy ".env.example" to ".env" and fill in the values, or export the variable in your shell/CI.',
    );
  }
  return value;
}

export const env = {
  baseUrl: requireEnv('BASE_URL'),
  username: requireEnv('SAUCE_USERNAME'),
  password: requireEnv('SAUCE_PASSWORD'),
  isCI: Boolean(process.env.CI),
} as const;
