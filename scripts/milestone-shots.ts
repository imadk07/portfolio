/**
 * Hero and full-page screenshots plus a rough fps reading of the built site,
 * with the 360 px run emulating a phone (touch, coarse pointer, DPR 2) so the
 * stage takes its phone path. The verify-portfolio skill's milestone.ts covers
 * per-section shots at desktop pointer settings; this covers the phone path.
 *
 * Start the server first: `npm run build && npx vite preview --port 4175 --strictPort`, then
 * `node scripts/milestone-shots.ts <out-dir> [name] [base-url]`.
 * `name` prefixes the viewport shots (default `hero`); full-page shots are only
 * taken with the default name.
 *
 * Chromium runs WebGL through SwiftShader (software), so the fps here is a
 * floor for CI-like machines, not a reading for real hardware.
 */
import { mkdirSync } from 'node:fs';
import { chromium, type BrowserContextOptions } from '@playwright/test';

const outDir = process.argv[2] ?? 'docs/milestones/look';
const shotName = process.argv[3] ?? 'hero';
const BASE = process.argv[4] ?? 'http://localhost:4175';
const fpsWindowMs = 5000;

const viewports: { name: string; context: BrowserContextOptions }[] = [
  { name: '1280', context: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } },
  {
    name: '360',
    context: { viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  },
];

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const results: Record<string, unknown>[] = [];

for (const { name, context: options } of viewports) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors: string[] = [];
  const foreign: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('request', (r) => {
    const url = r.url();
    if (!url.startsWith(BASE) && !url.startsWith('data:') && !url.startsWith('blob:')) foreign.push(url);
  });

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-quality] canvas', { timeout: 60_000 });
  // Shoot once the model has loaded and a few frames have drawn, before the slow
  // software renderer makes PerformanceMonitor step the level down.
  await page.waitForFunction(
    () => performance.getEntriesByType('resource').some((e) => e.name.endsWith('/models/hero_core.glb')),
    undefined,
    { timeout: 60_000 },
  );
  await page.waitForTimeout(2500);
  const shotLevel = await page.getAttribute('[data-quality]', 'data-quality');
  await page.screenshot({ path: `${outDir}/${shotName}-${name}.png` });
  await page.waitForTimeout(3500);

  const fps = await page.evaluate(async (windowMs) => {
    let frames = 0;
    const start = performance.now();
    await new Promise<void>((resolve) => {
      const tick = (): void => {
        frames += 1;
        if (performance.now() - start < windowMs) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
    return Math.round((frames / (performance.now() - start)) * 1000 * 10) / 10;
  }, fpsWindowMs);
  const level = await page.getAttribute('[data-quality]', 'data-quality');
  const modelRequested = await page.evaluate(() =>
    performance.getEntriesByType('resource').some((e) => e.name.endsWith('/models/hero_core.glb')),
  );

  if (shotName === 'hero') {
    await page.screenshot({ path: `${outDir}/page-${name}.png`, fullPage: true, scale: 'css' });
  }
  results.push({ width: name, shotLevel, fps, level, modelRequested, foreign, errors });
  await context.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
