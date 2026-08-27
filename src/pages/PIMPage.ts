import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PIMPage extends BasePage {
  protected readonly path = '/web/index.php/claim/viewAssignClaim';
  protected readonly readyLocator: Locator;
  private readonly claimMenuLink: Locator;
  private readonly assignClaimButton: Locator;
  private readonly employeeNameInput: Locator;
  private readonly eventDropdown: Locator;
  private readonly currencyDropdown: Locator;
  private readonly createButton: Locator;

  constructor(page: Page) {
    super(page);
    this.readyLocator = page.getByRole('button', { name: ' Assign Claim' });
    this.claimMenuLink = page.getByRole('link', { name: 'Claim' });
    this.assignClaimButton = page.getByRole('button', { name: ' Assign Claim' });
    this.employeeNameInput = page.getByRole('textbox', { name: 'Type for hints...' });
    this.eventDropdown = page.locator('div').filter({ hasText: /^-- Select --$/ }).nth(2);
    this.currencyDropdown = page.locator('div:nth-child(2) > .oxd-input-group > div:nth-child(2) > .oxd-select-wrapper > .oxd-select-text');
    this.createButton = page.getByRole('button', { name: 'Create' });
  }

  async navigateToClaim(): Promise<void> {
    await this.claimMenuLink.click();
    await expect(this.assignClaimButton).toBeVisible();
  }

  async clickAssignClaim(): Promise<void> {
    await this.assignClaimButton.click();
    await expect(this.employeeNameInput).toBeVisible();
  }

  async selectEmployee(name: string): Promise<void> {
    await this.employeeNameInput.fill(name);
    await this.page.getByRole('option', { name: 'Rahul Das' }).first().click();
  }

  async selectEvent(): Promise<void> {
    await this.eventDropdown.click();
    await this.page.getByRole('option', { name: 'Accommodation' }).click();
  }

  async selectCurrency(): Promise<void> {
    await this.currencyDropdown.click();
    await this.page.getByRole('option', { name: 'Algerian Dinar' }).click();
  }

  async clickCreate(): Promise<void> {
    await this.createButton.click();
  }

  async expectClaimCreated(): Promise<void> {
    await expect(this.assignClaimButton).toBeVisible();
  }
}
