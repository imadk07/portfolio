// Tests for the bundle gate.
import { describe, expect, it } from 'vitest';
import { LIMIT_BYTES, scriptSources } from './check-bundle.ts';

describe('scriptSources', () => {
  it('lists every local script, async or not, once each', () => {
    const html =
      '<script src="/_next/static/a.js" async=""></script><script defer src="/_next/static/b.js?v=1"></script>' +
      '<script src="/_next/static/a.js" async=""></script><script>inline()</script>';
    expect(scriptSources(html)).toEqual(['_next/static/a.js', '_next/static/b.js']);
  });

  it('ignores scripts from other hosts', () => {
    expect(
      scriptSources('<script src="https://cdn.example.com/x.js"></script><script src="//x.test/y.js"></script>'),
    ).toEqual([]);
  });

  it('limits initial JS to 500 KB', () => {
    expect(LIMIT_BYTES).toBe(512000);
  });
});
