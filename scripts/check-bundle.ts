import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

export type Manifest = Record<
  string,
  { file: string; imports?: string[]; dynamicImports?: string[]; isEntry?: boolean }
>;

export const LIMIT_BYTES = 500 * 1024;

/** Entry chunk files plus everything they import statically, recursively. Dynamic imports are lazy, so excluded. */
export function initialChunkFiles(manifest: Manifest): string[] {
  const seen = new Set<string>();
  const files: string[] = [];
  const visit = (key: string): void => {
    const chunk = manifest[key];
    if (!chunk || seen.has(key)) return;
    seen.add(key);
    files.push(chunk.file);
    for (const dep of chunk.imports ?? []) visit(dep);
  };
  for (const [key, chunk] of Object.entries(manifest)) if (chunk.isEntry) visit(key);
  return files;
}

if (import.meta.main) {
  const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8')) as Manifest;
  const files = initialChunkFiles(manifest).filter((f) => f.endsWith('.js'));
  let total = 0;
  for (const file of files) {
    const size = gzipSync(readFileSync(`dist/${file}`)).length;
    total += size;
    console.log(`${(size / 1024).toFixed(1)} KB gzip  ${file}`);
  }
  console.log(`Initial JS total: ${(total / 1024).toFixed(1)} KB gzip (limit ${LIMIT_BYTES / 1024} KB)`);
  if (total > LIMIT_BYTES) {
    console.error('Initial JS is over the limit.');
    process.exit(1);
  }
}
