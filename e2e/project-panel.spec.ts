// Projects open in the world: a card's case study link or its ring opens the case study panel over the scene with the
// project page's URL; Escape, the close button and Back close it, focus back on the card link and the page where it
// was. Without the world the link goes to the project page as before.
import { test, expect, type Page } from '@playwright/test';
import { content } from '../content/profile';

const pageY = (page: Page) => page.evaluate(() => window.scrollY);

/** Opens the home page at Projects with the world on and the ring hit areas placed (the camera has arrived). */
async function atProjects(page: Page): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#projects');
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on', { timeout: 30000 });
  await expect(page.locator('[data-ring]:visible').first()).toBeVisible({ timeout: 45000 });
}

test('a project opens over the world and closes on Escape, the close button and Back', async ({ page }) => {
  test.setTimeout(150000);
  await atProjects(page);
  const link = page.locator('a[data-project=antumbra]');
  const title = (await page.locator('#antumbra h3').textContent())!;
  const panel = page.getByRole('dialog', { name: title });
  const top = await pageY(page);

  // A click on the case study link opens the panel instead of the page, under the page's own URL.
  await link.click();
  await expect(panel).toBeVisible();
  await expect(page).toHaveURL('/projects/antumbra/');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(link).toBeFocused();
  await expect(page).toHaveURL('/#projects');
  expect(await pageY(page)).toBe(top);

  // Back closes it and keeps the visitor at Projects; Forward opens it again; the close button closes it.
  await link.click();
  await expect(panel).toBeVisible();
  await page.goBack();
  await expect(panel).toBeHidden();
  await expect(page).toHaveURL('/#projects');
  expect(await pageY(page)).toBe(top);
  await page.goForward();
  await expect(panel).toBeVisible();
  await panel.getByRole('button', { name: content.ui.close }).click();
  await expect(panel).toBeHidden();
  await expect(link).toBeFocused();
  await expect(page).toHaveURL('/#projects');

  // A project's ring opens its panel too, and focus returns to that project's card link.
  const ring = page.locator('[data-ring]:visible').first();
  const slug = (await ring.getAttribute('data-ring'))!;
  await ring.click();
  await expect(page.locator(`dialog[data-panel="${slug}"]`)).toBeVisible();
  await expect(page).toHaveURL(`/projects/${slug}/`);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator(`a[data-project="${slug}"]`)).toBeFocused();

  // The render loop runs again after the panel: the Stack constellation places its logo buttons.
  await page.evaluate(() =>
    window.scrollTo(0, document.getElementById('stack')!.getBoundingClientRect().top + scrollY),
  );
  await expect(page.locator('[data-mark]:visible')).toHaveCount(24, { timeout: 45000 });
});

test('Escape closes the panel and leaves an open About topic open', async ({ page }) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#about');
  await page.locator('.cluster-targets button').nth(1).click();
  await expect(page.locator('#about details[open]')).toHaveCount(1);
  await page.getByRole('navigation', { name: content.ui.stopsLabel }).getByRole('link').nth(2).click();
  await expect(page.locator('[data-ring]:visible').first()).toBeVisible({ timeout: 45000 });
  await page.locator('a[data-project=antumbra]').click();
  await expect(page.locator('dialog[data-panel=antumbra]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('#about details[open]')).toHaveCount(1);
});

test('without WebGL the case study link goes to the project page', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === 'webgl2' || type === 'webgl') return null;
      return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto('/#projects');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.locator('a[data-project=antumbra]').click();
  await expect(page).toHaveURL('/projects/antumbra/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
