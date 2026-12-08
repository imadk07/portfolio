import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(process.cwd(), 'src/styles/theme.css'), 'utf8');

function token(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`Missing token --${name}`);
  return (match[1] ?? '').trim();
}

// WCAG 2.x formula, ported from docs/scripts/contrast.py
function lum(hex: string): number {
  const h = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = c.map((x) =>
    x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const colours = {
  bg: '#17152d',
  'bg-deep': '#100d26',
  surface: '#221f3d',
  indigo: '#353e73',
  text: '#ece6ee',
  'text-secondary': '#cabdc4',
  'text-muted': '#a9a2b8',
  line: '#716d82',
  signal: '#e84773',
  link: '#f95988',
};

describe('theme tokens', () => {
  it.each(Object.entries(colours))('--color-%s is %s', (name, hex) => {
    expect(token(`color-${name}`)).toBe(hex);
  });

  const textPairs = ['text', 'text-secondary', 'text-muted'].flatMap((fg) =>
    ['bg', 'bg-deep', 'surface'].map((bg) => [fg, bg]),
  );
  const linkPairs = [
    ['link', 'bg'],
    ['link', 'surface'],
  ];
  it.each([...textPairs, ...linkPairs])('%s on %s has contrast of at least 4.5', (fg, bg) => {
    expect(ratio(token(`color-${fg}`), token(`color-${bg}`))).toBeGreaterThanOrEqual(4.5);
  });

  it('defines the motion tokens', () => {
    expect(token('dur-fast')).toBe('150ms');
    expect(token('dur-base')).toBe('240ms');
    expect(token('dur-reveal')).toBe('600ms');
    expect(token('ease-out')).toBe('cubic-bezier(0.22, 1, 0.36, 1)');
  });
});
