import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

// Attributes whose value is read aloud or shown to people.
const COPY_ATTRIBUTES = /\b(?:aria-label|aria-description|aria-placeholder|alt|title|placeholder)=(?:"([^"]*)"|\{\s*['"`]([^'"`]*)['"`]\s*\})/g;
// Text between a closing `>` and the next tag. `=>` and `->` are not tag ends. Text holding `;` or `=` is
// code between a tag and a generic (`</div>; useState<`), not copy, so it is skipped.
const JSX_TEXT = /(?<![=-])>([^<>{};=]+)<(?=[/A-Za-z>])/g;

/** Literal user-facing strings in a TSX source: JSX text and accessible-name attributes. */
export function findHardcodedCopy(tsxSource: string): string[] {
  const source = stripComments(tsxSource);
  const found: string[] = [];
  for (const m of source.matchAll(JSX_TEXT)) {
    const text = (m[1] ?? '').replace(/&\w+;|&#\d+;/g, '').trim();
    if (/[A-Za-z]/.test(text)) found.push((m[1] ?? '').trim());
  }
  for (const m of source.matchAll(COPY_ATTRIBUTES)) {
    const value = m[1] ?? m[2] ?? '';
    if (value.trim() !== '') found.push(value);
  }
  return found;
}

/** Paths outside src/scenes/ that contain scene code (`<Canvas` or `useFrame(`). */
export function findScenesOutside(files: readonly { path: string; source: string }[]): string[] {
  return files
    .filter(({ path, source }) => !path.startsWith('src/scenes/') && /<Canvas\b|\buseFrame\(/.test(source))
    .map(({ path }) => path);
}

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

if (import.meta.main) {
  const problems: string[] = [];
  const all = [...walk('src')].filter((p) => /\.tsx?$/.test(p));
  const files = all.map((path) => ({ path, source: readFileSync(path, 'utf8') }));

  for (const { path, source } of files) {
    if (!path.startsWith('src/sections/') || !path.endsWith('.tsx') || path.endsWith('.test.tsx')) continue;
    for (const text of findHardcodedCopy(source)) problems.push(`hardcoded copy in ${path}: "${text}"`);
  }
  for (const path of findScenesOutside(files)) problems.push(`scene code outside src/scenes/: ${path}`);

  for (const p of problems) console.error(p);
  if (problems.length > 0) process.exit(1);
  console.log('Copy check passed.');
}
