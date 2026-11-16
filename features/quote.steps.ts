import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

const { Given, When, Then } = createBdd();

Given('I open the quote form', async ({ page }) => {
  await page.goto('/');
});

When(
  'I request a quote for age {int} with {string} coverage and {int} claims',
  async ({ page }, age: number, coverage: string, claims: number) => {
    await page.getByLabel('Driver age').fill(String(age));
    await page.getByLabel('Coverage').selectOption({ label: coverage });
    await page.getByLabel('Claims in the last 3 years').selectOption(String(claims));
    await page.getByRole('button', { name: 'Get quote' }).click();
  },
);

Then('the monthly premium is {string}', async ({ page }, premium: string) => {
  await expect(page.getByRole('status')).toHaveText(`${premium} per month`);
});

Then('the form shows {string}', async ({ page }, message: string) => {
  await expect(page.getByRole('alert')).toHaveText(message);
});

Then('no quote is displayed', async ({ page }) => {
  await expect(page.getByRole('status')).toBeEmpty();
});
