// The privacy gate: fails if a phone number, or an email other than the contact address, appears in the source or the build.
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

export const CONTACT_EMAIL = '0x3mad.ai@gmail.com';

export type Finding = { rule: 'phone' | 'email'; match: string; where: string };

// UK shapes only (+44 or leading 0), so version numbers, colours and minified digit runs do not match.
const PHONE_PATTERNS = [
  /(?<![\w.])(?:\+44[ -]?\(?0?\)?|0)7\d{3}[ -]?\d{3}[ -]?\d{3}(?!\w|\.\d)/g, // mobile: 07xxx xxxxxx or 07xxx xxx xxx
  /(?<![\w.])(?:\+44[ -]?\(?0?\)?|0)[123]\d{1,3}[ -]?\d{3,4}[ -]?\d{3,4}(?!\w|\.\d)/g, // landline: 020 7946 0958
  /(?<![\w.])\+(?!44)\d{1,3}[ -]?\(?\d{2,4}\)?[ -]?\d{3,4}[ -]?\d{3,4}(?!\w|\.\d)/g, // international: +1 555 123 4567
];
const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;

// The digit alphabet appears in framework code (base conversion tables); it is not a phone number.
const DIGIT_ALPHABET = '0123456789';

export function scanText(text: string, where: string): Finding[] {
  const findings: Finding[] = [];
  const seen = new Set<string>();
  for (const pattern of PHONE_PATTERNS) {
    for (const [match] of text.matchAll(pattern)) {
      if (match === DIGIT_ALPHABET || seen.has(match)) continue;
      seen.add(match);
      findings.push({ rule: 'phone', match, where });
    }
  }
  for (const [match] of text.matchAll(EMAIL_PATTERN)) {
    if (match.toLowerCase() === CONTACT_EMAIL || seen.has(match)) continue;
    seen.add(match);
    findings.push({ rule: 'email', match, where });
  }
  return findings;
}

const TEXT_EXTENSIONS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.svg',
  '.txt',
  '.xml',
  '.webmanifest',
  '.ts',
  '.tsx',
  '.md',
  '.mdx',
  '.map',
]);

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

if (import.meta.main) {
  const findings: Finding[] = [];
  for (const root of ['app', 'components', 'world', 'lib', 'content', 'styles', 'public', 'out']) {
    let paths: string[];
    try {
      paths = [...walk(root)];
    } catch {
      continue; // a folder may not exist yet
    }
    for (const path of paths) {
      if (!TEXT_EXTENSIONS.has(extname(path))) continue;
      if (/\.test\.tsx?$/.test(path)) continue; // test files hold the fixtures
      findings.push(...scanText(readFileSync(path, 'utf8'), path));
    }
  }
  for (const f of findings) console.error(`${f.rule}: ${f.match}  (${f.where})`);
  if (findings.length > 0) process.exit(1);
  console.log('Privacy check passed.');
}
