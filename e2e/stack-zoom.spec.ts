// The Stack zoom: a group button flies the camera to its orbit and back, by pointer or keyboard, and without the world
// the Stack list is unchanged.
import { test, expect, type Page } from '@playwright/test';
import { stack } from '../content/stack';

/** The on-screen width of the Python logo's hit area, which tracks the camera's distance from its orbit. */
const pythonWidth = (page: Page) =>
  page.locator('[data-mark=python]').evaluate((button) => button.getBoundingClientRect().width);

test('a Stack group zooms its orbit and pulls back on Escape, on a second press and on scroll', async ({ page }) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#stack');
  const controls = page.locator('.stack-controls');
  const marks = page.locator('[data-mark]:visible');
  await expect(marks).toHaveCount(24, { timeout: 45000 });
  const rest = await pythonWidth(page);
  const heading = page.locator('.stack-heading').first();

  // A pointer click flies in: only the zoomed orbit keeps its tap targets, and they grow as the camera closes in.
  await heading.click();
  await expect(controls).toHaveAttribute('data-zoom', '0');
  await expect(controls).toHaveAttribute('data-zoom-cut', 'false');
  await expect(marks).toHaveCount(stack[0].items.length);
  await expect.poll(() => pythonWidth(page), { timeout: 20000 }).toBeGreaterThan(rest * 1.4);

  // Hovering a logo marks its name in the list.
  // (The logos drift, so point at where one is rather than waiting for it to hold still.)
  const box = await page.locator('[data-mark=pandas]').boundingBox();
  if (!box) throw Error('Missing pandas logo');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator('.stack-items button', { hasText: 'pandas' })).toHaveAttribute('data-hot', 'true');

  // Escape pulls back to the whole constellation and leaves focus on the group button.
  await heading.focus();
  await page.keyboard.press('Escape');
  await expect(controls).toHaveAttribute('data-zoom', '');
  await expect(heading).toBeFocused();
  await expect(marks).toHaveCount(24);
  await expect.poll(() => pythonWidth(page), { timeout: 20000 }).toBeLessThan(rest * 1.1);

  // The keyboard cuts rather than flies, and a second press on the zoomed group pulls back.
  await page.keyboard.press('Enter');
  await expect(controls).toHaveAttribute('data-zoom', '0');
  await expect(controls).toHaveAttribute('data-zoom-cut', 'true');
  await expect.poll(() => pythonWidth(page), { timeout: 20000 }).toBeGreaterThan(rest * 1.4);
  await page.keyboard.press('Enter');
  await expect(controls).toHaveAttribute('data-zoom', '');
  await expect(heading).toBeFocused();
  await expect.poll(() => pythonWidth(page), { timeout: 20000 }).toBeLessThan(rest * 1.1);

  // Scrolling on to Contact pulls back too.
  await page.keyboard.press('Enter');
  await expect(controls).toHaveAttribute('data-zoom', '0');
  await page.evaluate(() =>
    window.scrollTo(0, document.getElementById('contact')!.getBoundingClientRect().top + scrollY),
  );
  await expect(controls).toHaveAttribute('data-zoom', '', { timeout: 20000 });
});

test('without WebGL the Stack list is unchanged and a group button never zooms', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === 'webgl2' || type === 'webgl') return null;
      return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto('/#stack');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('canvas')).toHaveCount(0);
  for (const g of stack) {
    await expect(page.locator('.stack-static h3', { hasText: g.group })).toBeVisible();
    await expect(page.locator('.stack-static p', { hasText: g.items.join(' · ') })).toBeVisible();
  }
  await expect(page.locator('.stack-controls')).toBeHidden();
  await page
    .locator('.stack-heading')
    .nth(1)
    .evaluate((button: HTMLButtonElement) => button.click());
  await expect(page.locator('.stack-controls')).toHaveAttribute('data-group', '1');
  await expect(page.locator('.stack-controls')).toHaveAttribute('data-zoom', '');
});
