import { Page, Locator, expect } from '@playwright/test';

/**
 * Clicks a control that navigates through JavaScript rather than an anchor,
 * retrying until the URL actually changes.
 *
 * Applications built on a client-side framework routinely render navigation as
 * click-handled `div`s and `span`s. A click that lands before the handler is
 * attached is swallowed silently: the element is visible and enabled, the click
 * reports success, and nothing happens. Retrying the click is the only reliable
 * signal that the handler is there - waiting longer does not help, because
 * there is nothing observable to wait for.
 */
export async function clickUntilNavigated(
  page: Page,
  target: Locator,
  expectedUrl: RegExp,
  options: { timeout?: number; attemptTimeout?: number } = {},
): Promise<void> {
  const { timeout = 60_000, attemptTimeout = 15_000 } = options;

  await expect(async () => {
    if (expectedUrl.test(page.url())) return;
    // A click that already worked takes the target off the page, so a retry
    // that lands mid-navigation must not fail on the missing element - only
    // the outcome matters.
    await target.click({ timeout: attemptTimeout }).catch(() => {});
    await page.waitForURL(expectedUrl, {
      timeout: attemptTimeout,
      waitUntil: 'domcontentloaded',
    });
  }).toPass({ timeout });
}

/**
 * Clicks a JS-driven control and retries until the expected element appears.
 *
 * The URL-based variant cannot be used where several controls lead to the same
 * destination, so only the rendered screen distinguishes them.
 */
export async function clickUntilVisible(
  target: Locator,
  expected: Locator,
  options: { timeout?: number; attemptTimeout?: number } = {},
): Promise<void> {
  const { timeout = 60_000, attemptTimeout = 15_000 } = options;

  await expect(async () => {
    if (await expected.isVisible()) return;
    // As above: once the first click has taken effect the target may be gone,
    // so a failed re-click is not itself a failure.
    await target.click({ timeout: attemptTimeout }).catch(() => {});
    await expected.waitFor({ state: 'visible', timeout: attemptTimeout });
  }).toPass({ timeout });
}
