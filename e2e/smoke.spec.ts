// The smoke tests: no console errors, text without JavaScript, no canvas without WebGL or with reduced motion, project pages.
import { test, expect, type Page } from '@playwright/test';
import { content } from '../content/profile';

async function expectAllText(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: content.name })).toBeVisible();
  for (const title of Object.values(content.sections)) {
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
  }
  for (const link of content.links) {
    await expect(page.getByRole('link', { name: link.label }).first()).toBeVisible();
  }
}

test('loads with no console errors or page errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveCount(1, { timeout: 20_000 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForLoadState('networkidle');
  expect(problems).toEqual([]);
});

test('if the 3D model fails to load, every section still shows', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await page.route('**/models/*.glb', (route) => route.abort());
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expectAllText(page);
  // The only page error allowed is the blocked model fetch itself.
  expect(problems.filter((m) => !m.includes('.glb'))).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the text, sections and links are all present', async ({ page }) => {
    await page.goto('/');
    await expectAllText(page);
  });
});

test('without WebGL no canvas is mounted and every section shows', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type === 'webgl2' || type === 'webgl') return null;
      return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expectAllText(page);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no canvas is mounted and every section shows', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('canvas')).toHaveCount(0);
    await expectAllText(page);
  });
});

test('a project page loads with its heading and a working link back to the home page', async ({ page }) => {
  const stylesheets: number[] = [];
  page.on('response', (r) => {
    if (r.url().endsWith('.css')) stylesheets.push(r.status());
  });
  await page.goto('/projects/antumbra/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Styles and fonts load on a direct hit: every stylesheet returned 200 and the serif face is loaded.
  expect(stylesheets.length).toBeGreaterThan(0);
  expect(stylesheets.every((status) => status === 200)).toBe(true);
  const fontLoaded = await page.evaluate(async () => {
    const faces = await document.fonts.load('16px "Newsreader Variable"');
    return faces.length > 0 && faces.every((face) => face.status === 'loaded');
  });
  expect(fontLoaded).toBe(true);
  await page.getByRole('link', { name: content.sections.projects }).first().click();
  await expect(page).toHaveURL('/#projects');
  await expect(page.getByRole('heading', { level: 1, name: content.name })).toBeVisible();
});

test('stop navigation and changing motion preferences', async ({ page }) => {
  await page.goto('/#contact');
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on', { timeout: 20000 });
  const links = page.getByRole('navigation', { name: content.ui.stopsLabel }).getByRole('link');
  await expect(links).toHaveCount(6);
  await expect(links.last()).toHaveAttribute('aria-current', 'location');
  const explore = page.locator('.inspect-stop');
  const position = await page.evaluate(() => scrollY);
  await explore.click();
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(page.locator('main')).not.toHaveAttribute('inert', '');
  expect(await page.evaluate(() => scrollY)).toBe(position);
  await links.first().click();
  await expect(page.locator('#hero')).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('.stop-still')).toHaveCount(6);
  await expect(page.locator('.stop-still img').first()).toBeVisible();
});

test('Hero keeps a readable portrait when the GPU context is lost', async ({ page }) => {
  await page.goto('/');
  const pulse = page.locator('.pulse-network');
  await expect(pulse).toBeVisible({ timeout: 20000 });
  await pulse.focus();
  await page.keyboard.press('Enter');
  await page.locator('canvas').dispatchEvent('webglcontextlost');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('#hero .stop-still img')).toBeVisible();
  await expect(pulse).toBeHidden();
  await expectAllText(page);
});

test('About topics work without the 3D scene', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto('/#about');
    for (const { title, paragraphs } of content.about) {
      await page.getByText(title, { exact: true }).filter({ visible: true }).first().click();
      await expect(page.getByText(paragraphs[0]!, { exact: true })).toBeVisible();
    }
  } finally {
    await page.close();
  }
});

test('the network opens a route to the six Experience disciplines', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/');
  const trigger = page.locator('.pulse-network');
  await trigger.click();
  const routes = page.locator('#network-routes a');
  await expect(routes).toHaveCount(5);
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.press('Enter');
  await routes.first().click();
  await expect(page).toHaveURL(/#about$/);
  await page.locator('.cluster-targets button').nth(1).click();
  const choices = page.locator('.disciplines summary');
  await expect(choices).toHaveCount(6);
  await choices.filter({ hasText: 'AI Engineering' }).click();
  await expect(page.locator('.disciplines details[open] strong')).toBeVisible();
});
