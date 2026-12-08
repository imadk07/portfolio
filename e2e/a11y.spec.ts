import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { content } from '../src/content';

// @axe-core/playwright resolves a hoisted playwright-core 1.65.2 while @playwright/test pins 1.65.1,
// so the two Page types are nominally different. At run time they are the same object.
type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

test('no serious or critical axe violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const { violations } = await new AxeBuilder({ page: page as unknown as AxePage }).analyze();
  const blocking = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
});

test('tab reaches each link bar link in order with a visible focus outline', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const expected = content.links.map((l) => l.href);
  const seen: string[] = [];
  for (let i = 0; i < 6 && seen.length < expected.length; i++) {
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const el = document.activeElement;
      return {
        href: el instanceof HTMLAnchorElement ? el.getAttribute('href') : null,
        inBar: !!el?.closest('header'),
        outline: el ? getComputedStyle(el).outlineStyle : 'none',
      };
    });
    expect(focus.outline).not.toBe('none');
    if (focus.inBar && focus.href && expected.includes(focus.href)) seen.push(focus.href);
  }
  expect(seen).toEqual(expected);
});
