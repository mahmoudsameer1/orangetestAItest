import { test, expect } from '../../src/fixtures/test-fixtures';

/**
 * The house style, in one file.
 *
 * The test generator reads an existing spec from each area to learn how specs
 * in this project are written, so this file is worth keeping accurate:
 *
 *  - Each test is named "<ID>: <what it checks>" and tagged with its feature.
 *  - Locators live in page objects; specs hold the assertions.
 *  - Assertions are web-first (`await expect(locator)...`), never a sleep.
 */
test.describe('Home page', () => {
  test('TC-HOME-01: the landing page renders @smoke', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/.+/);
  });
});
