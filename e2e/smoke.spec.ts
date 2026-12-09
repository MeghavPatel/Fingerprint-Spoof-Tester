import { expect, test } from '@playwright/test';

test('homepage loads and theme toggle works', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Fingerprint-Spoof-Tester' })).toBeVisible();

  const toggle = page.getByRole('button', { name: /switch to dark theme/i });
  await toggle.click();
  await expect(page.locator('html')).toHaveClass(/dark/);
});
