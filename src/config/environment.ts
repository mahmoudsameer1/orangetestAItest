import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Everything the suite needs to know about the environment it runs against.
 *
 * This file is COMMITTED, and that is the point. A suite whose target URL and
 * sign-in live only in a `.env` is a suite that does not survive being cloned:
 * git correctly refuses to carry the `.env`, so the next person gets a checkout
 * where `process.env.LOGIN_USER` is undefined, `fill(undefined)` throws, and
 * nothing anywhere says the word "credentials". They are here instead, so a
 * clone runs with `npm ci && npx playwright test` and no further setup.
 *
 * What that costs: whatever is written below is in the repository and in every
 * fork of it. These are the credentials of a TEST environment - a shared demo
 * account, a seeded QA login - and they are only ever as safe as the repository
 * is private. Anything that would matter if it leaked does not belong here; put
 * it in `.env` or in a real CI secret, where the override below picks it up.
 *
 * Precedence, highest first:
 *
 *   1. a real environment variable   (CI secrets, `LOGIN_USER=... npm test`)
 *   2. the project's own `.env`      (not committed - your local overrides)
 *   3. the defaults in this file     (committed - what a fresh clone gets)
 */

/**
 * Read a setting, and publish it back to `process.env`.
 *
 * The write-back is the part that matters. Specs and page objects across this
 * suite read `process.env.LOGIN_USER!` directly, and Playwright loads this
 * module through `playwright.config.ts` before it looks at a single test - so
 * seeding the variable here makes every one of those reads work in a clone
 * without any of them having to import anything.
 *
 * An empty string counts as absent. A `.env` line left as `LOGIN_USER=` is
 * somebody who has not filled it in yet, not somebody who means "blank", and
 * treating it as a value hands the sign-in form an empty username.
 */
function setting(key: string, fallback: string): string {
  const supplied = process.env[key];
  const value = supplied === undefined || supplied === '' ? fallback : supplied;
  process.env[key] = value;
  return value;
}

/** The application under test. Every relative `page.goto()` resolves against it. */
export const BASE_URL = setting('BASE_URL', "https://opensource-demo.orangehrmlive.com/");

/**
 * The account the suite signs in as.
 *
 * Read by the sign-in step, and available to every spec as
 * `process.env.LOGIN_USER` - `setting()` above publishes both names back
 * into the environment, so nothing else has to import this file.
 */
export const LOGIN_USER = setting('LOGIN_USER', "Admin");
export const LOGIN_PASSWORD = setting('LOGIN_PASSWORD', "admin123");
