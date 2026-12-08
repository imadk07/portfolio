import { test, expect } from '@playwright/test';
import { content } from '../src/content';

test('page works without WebGL and logs no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1, name: content.name })).toBeVisible();
  await expect(page.getByText(content.role, { exact: true })).toBeVisible();
  for (const title of Object.values(content.sections)) {
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
  }
  for (const p of content.projects) await expect(page.getByRole('heading', { level: 3, name: p.title })).toBeVisible();
  expect(errors).toEqual([]);
});
