import { test, expect } from '../../src/fixtures/test-fixtures';
import { LoginPage } from '../../src/pages/LoginPage';
import { PIMPage } from '../../src/pages/PIMPage';

test.describe('PIM', () => {
  test('TC-PIM-01: assign claim to employee @pim', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const pimPage = new PIMPage(page);

    await page.goto('/');
    await loginPage.signIn(process.env.LOGIN_USER!, process.env.LOGIN_PASSWORD!);

    await pimPage.navigateToClaim();
    await pimPage.clickAssignClaim();
    await pimPage.selectEmployee('Rahul  Das');
    await pimPage.selectEvent();
    await pimPage.selectCurrency();
    await pimPage.clickCreate();

    await expect(page).toHaveURL(/\/claim\/assignClaim\/id\/\d+/);
  });
});
