import { test, expect } from '@playwright/test';
import { content } from '../src/content';

test('reduced motion mounts no canvas and keeps all text', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1, name: content.name })).toBeVisible();
  for (const title of Object.values(content.sections)) {
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
  }
  for (const p of content.projects) await expect(page.getByRole('heading', { level: 3, name: p.title })).toBeVisible();
});
