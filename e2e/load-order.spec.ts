import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test('Stage chunk loads after first contentful paint and is not in the HTML', async ({ page }) => {
  await page.goto('/');
  // Both entries arrive asynchronously (paint timing and the lazy import), so poll rather than read once.
  const timings = () =>
    page.evaluate(() => {
      const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null;
      const stage =
        performance.getEntriesByType('resource').find((e) => /Stage-.*\.js/.test(e.name))
          ?.startTime ?? null;
      return { fcp, stage };
    });
  await expect.poll(async () => (await timings()).fcp, { timeout: 15_000 }).not.toBeNull();
  await expect.poll(async () => (await timings()).stage, { timeout: 15_000 }).not.toBeNull();
  const { fcp, stage } = await timings();
  expect(stage as number).toBeGreaterThanOrEqual(fcp as number);
  expect(readFileSync('dist/index.html', 'utf8')).not.toMatch(/Stage-/);
});
