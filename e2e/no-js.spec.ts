import { test, expect } from '@playwright/test';
import { content } from '../src/content';

test.use({ javaScriptEnabled: false });

test('text is readable with JavaScript disabled', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: content.name })).toBeVisible();
  await expect(page.getByText(content.role, { exact: true })).toBeVisible();
  for (const title of Object.values(content.sections)) {
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
  }
});
