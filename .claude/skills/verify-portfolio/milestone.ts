// Milestone capture: viewport screenshots of each section at 1280 and 360 px, plus the
// mean frame rate of the mounted WebGL stage. Run against a running `npm run serve`:
//   node .claude/skills/verify-portfolio/milestone.ts <outDir> [baseURL]
// Playwright PNGs carry no personal metadata, so nothing is added or stripped.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const outDir = process.argv[2];
const baseURL = process.argv[3] ?? 'http://127.0.0.1:4173';
if (!outDir) {
  console.error('usage: node milestone.ts <outDir> [baseURL]');
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const sections = ['hero', 'about', 'projects', 'stack', 'contact'];
const widths = [1280, 360];

// Same flags as the playwright.config.ts chromium project.
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});

for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: 800 } });
  const page = await context.newPage();
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.locator('canvas').waitFor();
  await page.waitForTimeout(1000);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  console.log(`${width}px horizontal overflow: ${overflow}px`);
  for (const id of sections) {
    await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${outDir}/${id}-${width}.png` });
    console.log(`saved ${id}-${width}.png`);
  }
  await context.close();
}

// Frame rate of the empty stage: rAF callbacks over 5 s after load at 1280x800.
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
await page.goto(baseURL, { waitUntil: 'networkidle' });
await page.locator('canvas').waitFor();
await page.waitForTimeout(1000);
const result = await page.evaluate(
  () =>
    new Promise<{ frames: number; seconds: number }>((resolve) => {
      let frames = 0;
      const start = performance.now();
      const tick = (now: number) => {
        frames += 1;
        if (now - start >= 5000) resolve({ frames, seconds: (now - start) / 1000 });
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
);
const renderer = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl');
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  return gl && ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'unavailable';
});
console.log(
  `fps ${(result.frames / result.seconds).toFixed(1)} (${result.frames} frames in ${result.seconds.toFixed(2)} s)`,
);
console.log(`renderer ${renderer}`);
console.log(`browser ${browser.version()}`);
await browser.close();
