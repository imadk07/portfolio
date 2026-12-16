// The copy gate: fails on hard-coded copy in components and on em dashes in code, styles, content and docs.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
// vite is a dev dependency only because parseAst (a JS/TS parser) is imported from it here.
import { parseAst } from 'vite';

// Attributes whose value is read aloud or shown to people.
const COPY_ATTRIBUTES = new Set(['aria-label', 'alt', 'title', 'placeholder', 'aria-roledescription']);

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decodeEntities(text: string): string {
  return text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (whole, dec?: string, hex?: string, name?: string) => {
    if (dec) return String.fromCodePoint(Number(dec));
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    return ENTITIES[(name ?? '').toLowerCase()] ?? whole;
  });
}

type Node = { type: string; [key: string]: unknown };
const isNode = (v: unknown): v is Node => typeof v === 'object' && v !== null && typeof (v as Node).type === 'string';

/** The string a node holds when it is a plain string literal or an expression-free template literal. */
function staticString(node: unknown): string | undefined {
  if (!isNode(node)) return undefined;
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node.type === 'TemplateLiteral' && (node.expressions as unknown[]).length === 0) {
    const quasi = (node.quasis as { value: { cooked?: string | null } }[])[0];
    return quasi?.value.cooked ?? undefined;
  }
  return undefined;
}

const hasCopy = (text: string): boolean => (text.match(/[A-Za-z]/g)?.length ?? 0) >= 2;

/** Literal user-facing strings in a TSX source, found by parsing it: JSX text, literal JSX children, and accessible-name attributes. */
export function findHardcodedCopy(tsxSource: string): string[] {
  const found: string[] = [];
  const add = (text: string): void => {
    const trimmed = text.trim();
    if (hasCopy(trimmed)) found.push(trimmed);
  };
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!isNode(value)) return;
    if (value.type === 'JSXText') add(decodeEntities(String(value.value)));
    if (value.type === 'JSXElement' || value.type === 'JSXFragment') {
      for (const child of value.children as Node[]) {
        const text = child.type === 'JSXExpressionContainer' ? staticString(child.expression) : undefined;
        if (text !== undefined) add(text);
      }
    }
    if (value.type === 'JSXAttribute') {
      const name = value.name as Node;
      if (name.type === 'JSXIdentifier' && COPY_ATTRIBUTES.has(String(name.name))) {
        const attr = value.value as Node | null;
        const text = attr?.type === 'JSXExpressionContainer' ? staticString(attr.expression) : staticString(attr);
        if (text !== undefined) add(decodeEntities(text));
      }
    }
    for (const child of Object.values(value)) visit(child);
  };
  visit(parseAst(tsxSource, { lang: 'tsx' }));
  return found;
}

/** Paths outside world/ that contain scene code (`<Canvas` or `useFrame(`). */
export function findScenesOutside(files: readonly { path: string; source: string }[]): string[] {
  return files
    .filter(({ path, source }) => !path.startsWith('world/') && /<Canvas\b|\buseFrame\(/.test(source))
    .map(({ path }) => path);
}

const EM_DASH = String.fromCharCode(0x2014);

/** `path:line` for every line that holds an em dash. */
export function findEmDashes(files: readonly { path: string; source: string }[]): string[] {
  return files.flatMap(({ path, source }) =>
    source.split('\n').flatMap((line, i) => (line.includes(EM_DASH) ? [`${path}:${i + 1}`] : [])),
  );
}

const SKIPPED_DIRS = new Set(['node_modules', '.superpowers', '.next', 'out']);
const CODE_ROOTS = ['app', 'components', 'world', 'lib', 'content', 'styles'];

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) yield* walk(path);
    } else yield path;
  }
}

/** Files that must stay free of em dashes: code, styles, project MDX, content JSON, docs markdown and root markdown. */
function emDashTargets(): string[] {
  const root = readdirSync('.').filter((p) => p.endsWith('.md'));
  const docs = existsSync('docs') ? [...walk('docs')].filter((p) => p.endsWith('.md')) : [];
  const code = CODE_ROOTS.filter((dir) => existsSync(dir)).flatMap((dir) => [...walk(dir)]);
  return [
    ...code.filter((p) => /\.(tsx?|css|mdx)$/.test(p) || (p.startsWith('content') && p.endsWith('.json'))),
    ...docs,
    ...root,
  ];
}

if (import.meta.main) {
  const problems: string[] = [];
  const all = CODE_ROOTS.filter((dir) => existsSync(dir))
    .flatMap((dir) => [...walk(dir)])
    .filter((p) => /\.tsx?$/.test(p));
  const files = all.map((path) => ({ path, source: readFileSync(path, 'utf8') }));

  for (const { path, source } of files) {
    if (!/^(components|app)\//.test(path) || !path.endsWith('.tsx') || path.endsWith('.test.tsx')) continue;
    for (const text of findHardcodedCopy(source)) problems.push(`hardcoded copy in ${path}: "${text}"`);
  }
  for (const path of findScenesOutside(files)) problems.push(`scene code outside world/: ${path}`);

  const dashFiles = emDashTargets().map((path) => ({ path, source: readFileSync(path, 'utf8') }));
  for (const where of findEmDashes(dashFiles)) problems.push(`em dash at ${where}`);

  for (const p of problems) console.error(p);
  if (problems.length > 0) process.exit(1);
  console.log('Copy check passed.');
}
