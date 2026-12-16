// Visual parity check: captures each home section from two sites, writes side-by-side PNGs, prints the DOM-only pixel diff.
// Usage: node scripts/compare-shots.ts <mainUrl> <nextUrl> [outDir]   (outDir defaults to docs/milestones/nextjs)
import { chromium, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const [mainUrl, nextUrl, outDir = 'docs/milestones/nextjs'] = process.argv.slice(2);
if (!mainUrl || !nextUrl) throw new Error('Usage: node scripts/compare-shots.ts <mainUrl> <nextUrl> [outDir]');

const SECTIONS = ['hero', 'about', 'projects', 'stack', 'contact'];
const WIDTHS = [
  { width: 1280, height: 800 },
  { width: 360, height: 780 },
];
const SETTLE_MS = 2500;
// A pixel counts as different when any colour channel differs by more than this (ignores antialiasing noise).
const CHANNEL_TOLERANCE = 24;
const MAX_BYTES = 590_000;
const STAGE = '[data-quality]';

async function shoot(page: Page, url: string, id: string, hideStage: boolean, hideBuilt: boolean) {
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const css = `${hideStage ? `${STAGE}{display:none!important}` : ''}${hideBuilt ? 'footer p{visibility:hidden!important}' : ''}`;
  if (css) await page.addStyleTag({ content: css });
  await page.waitForTimeout(SETTLE_MS);
  await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  return page.locator(`#${id}`).screenshot({ animations: 'disabled' });
}

// Compares two PNGs in the browser with canvas getImageData; returns the percentage of differing pixels.
async function diffPercent(page: Page, a: Buffer, b: Buffer): Promise<{ pct: number; sizes: string }> {
  return page.evaluate(
    async ({ a, b, tol }) => {
      const load = (s: string) =>
        new Promise<HTMLImageElement>((res) => {
          const i = new Image();
          i.onload = () => res(i);
          i.src = `data:image/png;base64,${s}`;
        });
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      const w = Math.max(ia.width, ib.width);
      const h = Math.max(ia.height, ib.height);
      const px = (img: HTMLImageElement) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, w, h).data;
      };
      const da = px(ia);
      const db = px(ib);
      let bad = 0;
      for (let i = 0; i < da.length; i += 4) {
        const d = Math.max(
          Math.abs(da[i]! - db[i]!),
          Math.abs(da[i + 1]! - db[i + 1]!),
          Math.abs(da[i + 2]! - db[i + 2]!),
          Math.abs(da[i + 3]! - db[i + 3]!),
        );
        if (d > tol) bad++;
      }
      // Pixels outside the smaller image count as different.
      return { pct: (bad / (w * h)) * 100, sizes: `${ia.width}x${ia.height} vs ${ib.width}x${ib.height}` };
    },
    { a: a.toString('base64'), b: b.toString('base64'), tol: CHANNEL_TOLERANCE },
  );
}

// Builds the labelled side-by-side PNG, shrinking both halves until the file is under MAX_BYTES (film grain makes PNGs large).
async function composite(page: Page, left: Buffer, right: Buffer): Promise<Buffer> {
  const src = (b: Buffer) => `data:image/png;base64,${b.toString('base64')}`;
  let shot: Buffer = Buffer.alloc(0);
  for (const scale of [1, 0.75, 0.6, 0.5, 0.4, 0.33]) {
    await page.setContent(`<body style="margin:0;background:#222;color:#fff;font:600 16px sans-serif">
      <div style="display:flex;gap:16px;padding:12px;align-items:flex-start">
        <div><p style="margin:0 0 8px">main</p><img id="l" src="${src(left)}" style="display:block"></div>
        <div><p style="margin:0 0 8px">Next</p><img id="r" src="${src(right)}" style="display:block"></div>
      </div></body>`);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    await page.evaluate(
      (k) => document.querySelectorAll('img').forEach((i) => (i.style.width = `${i.naturalWidth * k}px`)),
      scale,
    );
    shot = await page.screenshot({ fullPage: true });
    if (shot.length <= MAX_BYTES) break;
  }
  return shot;
}

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
console.log('section   width  diff%   sizes (main vs next)');
for (const vp of WIDTHS) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const tool = await ctx.newPage();
  for (const id of SECTIONS) {
    const withStage = [
      await shoot(page, mainUrl, id, false, false),
      await shoot(page, nextUrl, id, false, false),
    ] as const;
    writeFileSync(`${outDir}/${id}-${vp.width}.png`, await composite(tool, withStage[0], withStage[1]));
    const runs = id === 'contact' ? [false, true] : [false];
    for (const masked of runs) {
      const m = await shoot(page, mainUrl, id, true, masked);
      const n = await shoot(page, nextUrl, id, true, masked);
      const { pct, sizes } = await diffPercent(tool, m, n);
      console.log(
        `${id.padEnd(9)} ${String(vp.width).padEnd(6)} ${pct.toFixed(3).padStart(6)}  ${sizes}${masked ? '  (footer text masked)' : ''}`,
      );
    }
  }
  await ctx.close();
}
await browser.close();
