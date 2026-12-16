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

/** Waits until the section `id` sits at the viewport top, where a stop link or a kept place leaves it. */
async function expectAtTop(page: Page, id: string): Promise<void> {
  await expect
    .poll(() => page.locator('#' + id).evaluate((section) => Math.abs(section.getBoundingClientRect().top)), {
      timeout: 20_000,
    })
    .toBeLessThan(2);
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

test("a failed stop model loses only that stop's 3D", async ({ page }) => {
  await page.route('**/models/tools.glb', (route) => route.abort());
  await page.goto('/#stack');
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on', { timeout: 30000 });
  await page.waitForLoadState('networkidle');
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on');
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

test('stop navigation and changing motion preferences keep the visitor at the stop', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/#contact');
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on', { timeout: 20000 });
  const links = page.getByRole('navigation', { name: content.ui.stopsLabel }).getByRole('link');
  await expect(links).toHaveCount(5);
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
  await links.nth(3).click();
  await expectAtTop(page, 'stack');
  // Turning on reduced motion mid-page collapses the travel spacers; the visitor stays at the stop they were at.
  // SwiftShader can take several seconds to deliver the media event during
  // shader compilation. Give teardown the same budget as stage activation.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('canvas')).toHaveCount(0, { timeout: 20000 });
  await expect(page.locator('html')).not.toHaveAttribute('data-world');
  await expect(page.locator('.stop-still')).toHaveCount(5);
  await expect(page.locator('#stack .stop-still img')).toBeVisible();
  await expectAtTop(page, 'stack');
  // And turning motion back on brings the world back at the same stop.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on', { timeout: 20000 });
  await expectAtTop(page, 'stack');
});

test('crossing the phone breakpoint keeps the visitor at the stop', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#projects');
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on', { timeout: 30000 });
  await expectAtTop(page, 'projects');
  // A tablet turning across 768 px: the spacers and section paddings change height, scrollY alone would not.
  await page.setViewportSize({ width: 390, height: 844 });
  await expectAtTop(page, 'projects');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expectAtTop(page, 'projects');
});

test('the hero cue lands on About with the travel settled, and Back returns to the Hero', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on', { timeout: 30000 });
  await page.getByRole('link', { name: content.scrollCue }).click();
  await expect(page).toHaveURL(/#about$/);
  await expectAtTop(page, 'about');
  // The cluster tap targets only show once the camera has fully arrived at the About stop.
  await expect(page.locator('.cluster-targets button').first()).toBeVisible({ timeout: 30000 });
  await page.goBack();
  await expectAtTop(page, 'hero');
});

test('Hero keeps a readable portrait when the GPU context is lost', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-world', 'on', { timeout: 20000 });
  await page.locator('canvas').dispatchEvent('webglcontextlost');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('#hero .stop-still img')).toBeVisible();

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

test('the project landscape and About topics share a five-stop journey', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/#about');
  await page.locator('.cluster-targets button').nth(1).click();
  await expect(page.locator('.disciplines summary')).toHaveCount(6);
  await page.locator('.disciplines summary').nth(3).click();
  await expect(page.locator('.disciplines details[open] strong')).toBeVisible();
  await expect(page.locator('#projects article')).toHaveCount(3);
  await expect(page.locator('#projects a')).toHaveCount(3);
});

test('the former landscape link reaches the shared projects section', async ({ page }) => {
  await page.goto('/#loss-landscape');
  await expect(page).toHaveURL(/#projects$/, { timeout: 45000 });
  await expect(page.locator('#projects')).toBeInViewport();
});

test('Stack links the 3D logos to keyboard and touch controls', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/#stack');
  const logos = page.locator('[data-mark]:visible');
  await expect(logos).toHaveCount(24, { timeout: 45000 });
  await expect(page.locator('.orbit-label').first()).toBeInViewport();
  await page.locator('.stack-items button').first().press('Enter');
  await expect(page.locator('.stack-items button').first()).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.stack-items button').first().press('Escape');
  await expect(page.locator('.stack-items [aria-pressed=true]')).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() =>
    window.scrollTo(0, document.querySelector('#stack')!.getBoundingClientRect().top + scrollY),
  );
  await expect(logos).toHaveCount(6);
  await page.locator('.stack-pager button').last().click();
  await expect(logos).toHaveCount(1);
  const torch = page.locator('[data-mark=pytorch]');
  const box = await torch.boundingBox();
  if (!box) throw Error('Missing PyTorch logo');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator('.stack-items button[aria-pressed=true]')).toHaveText('PyTorch');
});

for (const width of [1280, 390]) {
  test('Contact branches track the camera and release on reverse scroll at ' + width, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
    await page.goto('/#stack');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-world', 'on', { timeout: 30000 });
    // A section's scroll margin can stop native scrollIntoView inside the
    // spacer, where GSAP snaps to the next boundary. Land on the actual stop.
    const travel = async (id: string) => {
      await page.evaluate((target) => {
        const top = document.getElementById(target)!.getBoundingClientRect().top + scrollY;
        window.scrollTo({ top, behavior: 'smooth' });
      }, id);
      await expect
        .poll(() => page.locator('#' + id).evaluate((section) => Math.abs(section.getBoundingClientRect().top)))
        .toBeLessThan(2);
    };
    await expect(page.locator('[data-mark]:visible')).toHaveCount(width === 390 ? 6 : 24, { timeout: 30000 });
    await travel('contact');
    await expect(html).toHaveAttribute('data-output', '', { timeout: 30000 });
    for (const link of content.links) {
      const anchor = page.locator('[data-channel="' + link.label + '"]');
      await expect(anchor).toHaveAttribute('href', link.href);
      await expect
        .poll(() =>
          anchor.evaluate((a) => {
            const style = getComputedStyle(a, '::after');
            const x = parseFloat(style.left),
              y = parseFloat(style.top);
            return parseFloat(style.width) >= 44 && document.elementFromPoint(x, y) === a;
          }),
        )
        .toBe(true);
    }
    await travel('stack');
    await expect(html).not.toHaveAttribute('data-output', '');
    await expect(page.locator('[data-mark]:visible')).toHaveCount(width === 390 ? 6 : 24);
  });
}
