import { test, expect } from '@playwright/test';
import { content } from '../src/content';

test('scroll cue lands the About heading below the link bar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: content.scrollCue }).click();
  await expect
    .poll(async () => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await page.waitForFunction(() => {
    const y = window.scrollY;
    return new Promise<boolean>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(window.scrollY === y))),
    );
  });
  const { headingTop, barBottom } = await page.evaluate(
    ([about]) => {
      const h2 = [...document.querySelectorAll('#about h2')].find((h) => h.textContent === about);
      const bar = document.querySelector('header');
      if (!h2 || !bar) throw new Error('missing About heading or link bar');
      return {
        headingTop: h2.getBoundingClientRect().top,
        barBottom: bar.getBoundingClientRect().bottom,
      };
    },
    [content.sections.about],
  );
  expect(headingTop).toBeGreaterThan(barBottom);
});
