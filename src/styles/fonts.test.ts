import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const fontPath = 'src/assets/fonts/newsreader-opsz-400-subset.woff2';
const css = readFileSync('src/styles/fonts.css', 'utf8');

describe('Newsreader subset', () => {
  it('is committed and small enough not to hurt LCP', () => {
    expect(statSync(fontPath).size).toBeLessThan(40_000);
  });

  it('is declared at weight 400 from the subset file', () => {
    const face = css.split('@font-face').find((block) => block.includes('"Newsreader Variable"'));
    expect(face).toBeDefined();
    expect(face).toMatch(/font-weight:\s*400;/);
    expect(face).toContain('../assets/fonts/newsreader-opsz-400-subset.woff2');
  });
});
