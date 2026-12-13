// Bundle gate: sums the gzipped size of every script out/index.html loads at startup and fails above 500 KB.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

export const LIMIT_BYTES = 500 * 1024;

/** Local `<script src>` paths in an HTML page (query strings dropped, absolute URLs ignored), without duplicates. */
export function scriptSources(html: string): string[] {
  const sources = new Set<string>();
  for (const [, src] of html.matchAll(/<script\b[^>]*?\bsrc="([^"]+)"/g)) {
    if (!src || /^[a-z]+:\/\//i.test(src) || src.startsWith('//')) continue;
    sources.add((src.split('?')[0] ?? src).replace(/^\//, ''));
  }
  return [...sources];
}

if (import.meta.main) {
  const html = readFileSync('out/index.html', 'utf8');
  const files = scriptSources(html);
  if (files.length === 0) {
    console.error('No <script src> found in out/index.html. Run npm run build first.');
    process.exit(1);
  }
  let total = 0;
  for (const file of files) {
    const size = gzipSync(readFileSync(`out/${file}`)).length;
    total += size;
    console.log(`${(size / 1024).toFixed(1)} KB gzip  ${file}`);
  }
  console.log(`Initial JS total: ${(total / 1024).toFixed(1)} KB gzip (limit ${LIMIT_BYTES / 1024} KB)`);
  if (total > LIMIT_BYTES) {
    console.error('Initial JS is over the limit.');
    process.exit(1);
  }
}
