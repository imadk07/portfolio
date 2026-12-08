/**
 * Milestone screenshots and a rough fps reading of the built site.
 * Start the server first: `npm run build && npm run preview`, then
 * `node scripts/milestone-shots.ts <out-dir>` (default docs/milestones/look).
 *
 * Chromium runs WebGL through SwiftShader (software), so the fps here is a
 * floor for CI-like machines, not a reading for real hardware.
 */
import { mkdirSync } from 'node:fs';
import { chromium, type BrowserContextOptions } from '@playwright/test';

const BASE = 'http://localhost:4173';
const outDir = process.argv[2] ?? 'docs/milestones/look';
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
  // Give the model, the environment cube and the transmission pass time to settle.
  await page.waitForTimeout(6000);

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

  await page.screenshot({ path: `${outDir}/hero-${name}.png` });
  await page.screenshot({ path: `${outDir}/page-${name}.png`, fullPage: true, scale: 'css' });
  results.push({ width: name, fps, level, modelRequested, foreign, errors });
  await context.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
