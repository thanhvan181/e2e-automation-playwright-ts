import path from 'node:path';

const PROJECT_ROOT = path.resolve(__dirname, '../..');

/** Authenticated browser state produced once by the `setup` project and reused by every test. */
export const STORAGE_STATE_PATH = path.join(PROJECT_ROOT, '.auth', 'standard-user.json');

/** Empty storage state – used by specs that must start from a logged-out browser. */
export const LOGGED_OUT_STATE = { cookies: [], origins: [] };

/** Generous defaults: the AUT is a public demo site whose response time varies. */
export const TIMEOUTS = {
  test: 60_000,
  expect: 10_000,
  action: 15_000,
  navigation: 30_000,
} as const;
