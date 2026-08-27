import { Page, Locator, expect, test } from '@playwright/test';

/**
 * Shared behaviour for every page object: navigation, waiting, and the small
 * set of helpers a spec should never have to re-implement.
 *
 * Every page object extends this and supplies two things: the path it lives at
 * and a locator that only exists once the page has finished rendering. That
 * second one is what makes `goto()` mean "the page is ready", rather than "a
 * navigation was requested".
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Path relative to baseURL, e.g. `/dashboard`. Override per page. */
  protected abstract readonly path: string;

  /** A locator that is only present once the page has finished rendering. */
  protected abstract readonly readyLocator: Locator;

  /**
   * How long a route gets to paint.
   *
   * Wider than the default action timeout because a first paint behind a cold
   * cache, or under a loaded parallel run, is routinely slower than any single
   * interaction on the page that follows it.
   */
  protected static readonly READY_TIMEOUT = 60_000;

  async goto(): Promise<this> {
    this.requireBaseUrl();
    await this.page.goto(this.path, {
      waitUntil: 'domcontentloaded',
      timeout: BasePage.READY_TIMEOUT,
    });
    await this.waitUntilReady();
    return this;
  }

  /**
   * Fail with the real reason, rather than with `Cannot navigate to invalid URL`.
   *
   * Every path in this suite is relative, so a run with no `baseURL` cannot
   * resolve any of them. Playwright reports that as:
   *
   *     Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
   *       - navigating to "/web/index.php/auth/login"
   *
   * which names the path and says nothing about the setting that is missing, so
   * it reads as a broken page object. It nearly always is not. It is Playwright
   * started from the wrong directory: `git clone <url>` leaves you in the parent
   * of the project, `playwright.config.ts` is only looked for in the working
   * directory, and without the config there is no baseURL. What hides this is
   * that a positional argument is a filename *filter* and not a path - so
   * `npx playwright test tests/foo.spec.ts` happily matches a spec one directory
   * down while ignoring the config entirely, and appears to have worked.
   *
   * `test.info()` throws outside a running test, which is a legitimate way to
   * use a page object (a global setup, a script), so that case falls through to
   * the navigation rather than being turned into an error of its own.
   */
  private requireBaseUrl(): void {
    if (/^[a-z][a-z0-9+.-]*:/i.test(this.path)) return;

    let baseURL: string | undefined;
    try {
      baseURL = test.info().project.use.baseURL;
    } catch {
      return;
    }
    if (baseURL) return;

    throw new Error(
      [
        `No baseURL is set, so the relative path "${this.path}" cannot be resolved.`,
        '',
        "Playwright almost certainly did not load this project's playwright.config.ts.",
        'Run it from the project directory - the one containing playwright.config.ts -',
        'rather than from the directory above it:',
        '',
        '    cd <project>',
        '    npx playwright test',
        '',
        'A positional argument is a filename filter, not a path, so running from the',
        'wrong directory still matches specs and silently uses no config at all.',
      ].join('\n'),
    );
  }

  async waitUntilReady(): Promise<this> {
    await this.readyLocator.waitFor({
      state: 'visible',
      timeout: BasePage.READY_TIMEOUT,
    });
    return this;
  }

  /**
   * Note that this does NOT wait - it reports what is true right now.
   *
   * Use it for a branch ("is the cookie banner up?"), never as a substitute for
   * an assertion. `expectLoaded()` is the one that waits.
   */
  async isReady(): Promise<boolean> {
    return this.readyLocator.isVisible();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.readyLocator).toBeVisible();
  }

  // -------------------------------------------------------------- plumbing

  get currentPath(): string {
    return new URL(this.page.url()).pathname;
  }

  url(): string {
    return this.page.url();
  }

  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await this.waitUntilReady();
  }
}
