import { expect, test } from '@playwright/test';

test('homepage, Run All Tests, theme toggle, navigation, and export work', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Fingerprint-Spoof-Tester' })).toBeVisible();

  // Theme toggle
  const toggle = page.getByRole('button', { name: /switch to dark theme/i });
  await toggle.click();
  await expect(page.locator('html')).toHaveClass(/dark/);

  // Run All Tests
  await page.getByRole('button', { name: /run all local diagnostic tests/i }).click();

  // Navigate to CPU & Hardware
  await page.getByRole('button', { name: 'CPU & Hardware' }).click();
  await expect(page.getByText('Physical CPU Model')).toBeVisible();

  // Navigate to Privacy Analysis
  await page.getByRole('button', { name: 'Privacy Analysis' }).click();
  await expect(page.getByText('Global Privacy Control (GPC)')).toBeVisible();

  // Navigate to Export
  await page.getByRole('button', { name: 'Export' }).click();
  await expect(page.getByRole('button', { name: /download json/i })).toBeVisible();
});
