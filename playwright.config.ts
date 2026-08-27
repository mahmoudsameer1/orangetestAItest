import { defineConfig, devices } from '@playwright/test';
import type { ReporterDescription } from '@playwright/test';

/**
 * Loaded for its side effect as much as for BASE_URL.
 *
 * `src/config/environment.ts` reads the project's `.env`, applies the committed
 * defaults underneath it, and writes the result back into `process.env`. It has
 * to run before any spec does, and Playwright loads this file first - so this
 * import is what makes `process.env.LOGIN_USER!` defined in a fresh clone that
 * has no `.env` at all.
 */
import { BASE_URL } from './src/config/environment';

/**
 * A reporter that is used if it is installed and skipped if it is not.
 *
 * Playwright resolves every name in `reporter` while it loads this file, before
 * it looks at a single test. A name it cannot resolve is a hard stop:
 *
 *     Error: Cannot find module 'allure-playwright'
 *     Require stack: - <somewhere>/playwright/lib/common/config.js
 *
 * which reads as a broken config and is not - the config is fine, an optional
 * package simply is not there. There is no report and no exit code worth
 * reading, so every test in the suite fails for a reason none of them caused.
 * Reporting is a convenience; it has no business deciding whether the tests are
 * allowed to run.
 *
 * The check is `require.resolve`, so the reporter turns itself on the moment
 * the package is installed and needs no flag. In a package loaded as ESM there
 * is no `require` at all, and the ReferenceError lands in the same catch.
 */
function optionalReporter(name: string, options: Record<string, unknown>): ReporterDescription[] {
  try {
    require.resolve(name);
    return [[name, options]];
  } catch {
    return [];
  }
}

export { BASE_URL };

export default defineConfig({
  // Refuses to start while the test generator is verifying a spec. Both runs
  // share the spec files and the test account, so overlapping them fails both
  // in ways that look like defects in the tests.
  globalSetup: './verify-guard.mjs',

  testDir: './tests',
  outputDir: './test-results',
  snapshotDir: './tests/__snapshots__',

  fullyParallel: true,
  forbidOnly: !!process.env.CI,

  // One retry absorbs genuine environment latency without hiding a real
  // defect. Raise it in CI only, and never as a substitute for fixing a
  // locator - a test that needs three attempts is telling you something.
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,

  /**
   * Room for two slow navigations and the work between them.
   *
   * Has to stay comfortably above `actionTimeout` below, or the budget a single
   * action is promised is one the test cannot afford to spend: a sign-in and one
   * menu click that both go the full distance would end the test on its own
   * timeout, which reports as "Test timeout exceeded" and names no locator.
   */
  timeout: 90_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],

    /**
     * Allure, if it is installed - `npm i -D allure-playwright` turns it on.
     *
     * Not a default dependency: it is a publishing step, and a suite that only
     * ever reads the list and html reporters should not have to install it, nor
     * fail without it. When it is present `npm test` writes raw results into
     * allure-results and `npm run allure:open` turns them into the browsable
     * report. The raw directory is per-run and disposable - it is the generated
     * report that gets published, so both are in .gitignore.
     */
    ...optionalReporter('allure-playwright', { detail: true, outputFolder: 'allure-results', suiteTitle: false }),
  ],

  use: {
    baseURL: BASE_URL,
    /**
     * The same budget as a navigation, deliberately.
     *
     * A click on a link is an action that contains a navigation - Playwright
     * waits for the page load it schedules before the call resolves - so any
     * value below `navigationTimeout` caps the same work twice, at two
     * different numbers, and the smaller one wins. At 15s this cut off menu
     * links on a target whose page loads take 12-16s, which fails as
     * `locator.click: Timeout 15000ms exceeded` with the call log ending at
     * "waiting for scheduled navigations to finish" - an error that reads as a
     * bad locator and is not one.
     *
     * Left set rather than raised to Playwright's own default of no limit: an
     * action that stops at its own timeout names the locator it was waiting on,
     * and the test timeout above does not.
     */
    actionTimeout: 30_000,
    navigationTimeout: 30_000,

    // Kept only for failures: a trace per passing test costs disk and time and
    // nobody reads it. On a failure it is the whole story.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    viewport: { width: 1440, height: 900 },
  },

  projects: [
    // No project loads a saved session: a spec starts signed out, and a test
    // that needs an account signs itself in as its own first step.
    {
      name: 'public',
      testDir: './tests/public',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'app',
      testDir: './tests/app',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
