// Capture the exported site at every anchor with the text and navigation hidden.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { STOPS } from '../world/stations.ts';
await mkdir('public/stills', { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
let bytes = 0;
try {
  for (const phone of [true, false]) {
    const page = await browser.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      deviceScaleFactor: phone ? 1.5 : 1,
    });
    await page.goto(process.env.STILL_URL ?? 'http://127.0.0.1:4174/', { waitUntil: 'networkidle' });
    await page.waitForSelector('html[data-world]');
    await page.addStyleTag({
      content: 'main,header,nav,.inspect-stop,#markers,nextjs-portal {visibility:hidden!important}',
    });
    for (const { id, anchor } of STOPS) {
      await page.evaluate(
        (target) => window.scrollTo(0, document.getElementById(target)!.getBoundingClientRect().top + window.scrollY),
        anchor,
      );
      await page.waitForTimeout(2300);
      const path = 'public/stills/' + id + '-' + (phone ? 'phone' : 'desktop') + '.jpg';
      bytes += (await page.screenshot({ path, type: 'jpeg', quality: 80 })).length;
      console.log(path, bytes);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
if (bytes > 1200000) throw Error('Still budget exceeded');
