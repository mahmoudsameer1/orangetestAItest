import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { PIMPage } from '../pages/PIMPage';

/**
 * Every page object is exposed as a lazily constructed fixture, so specs read
 * as `test('...', async ({ homePage }) => ...)` without any manual wiring.
 *
 * The test generator adds to this file automatically: a new page object gets an
 * import, an entry in `Pages`, and a fixture implementation below. Keep the
 * three blocks in that shape and generated page objects register themselves.
 */
type Pages = {
  pIMPage: PIMPage;
  loginPage: LoginPage;
  // pageName: PageClass;
};

export const test = base.extend<Pages>({
  pIMPage: async ({ page }, use) => use(new PIMPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  // pageName: async ({ page }, use) => use(new PageClass(page)),
});

export { expect };
