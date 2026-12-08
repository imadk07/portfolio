import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test('Stage chunk loads after first contentful paint and is not in the HTML', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveCount(1);
  const { fcp, stage } = await page.evaluate(() => {
    const paint = performance.getEntriesByName('first-contentful-paint')[0];
    const res = performance
      .getEntriesByType('resource')
      .find((e) => /Stage-.*\.js/.test(e.name));
    return { fcp: paint?.startTime ?? null, stage: res?.startTime ?? null };
  });
  expect(fcp).not.toBeNull();
  expect(stage).not.toBeNull();
  expect(stage).toBeGreaterThanOrEqual(fcp as number);
  expect(readFileSync('dist/index.html', 'utf8')).not.toMatch(/Stage-/);
});
