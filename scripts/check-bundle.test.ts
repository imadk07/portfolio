import { describe, expect, it } from 'vitest';
import { initialChunkFiles, LIMIT_BYTES, type Manifest } from './check-bundle.ts';

describe('initialChunkFiles', () => {
  it('returns the entry plus its static imports recursively, without dynamic imports', () => {
    const manifest: Manifest = {
      'index.html': { file: 'assets/entry.js', isEntry: true, imports: ['a.js'], dynamicImports: ['c.js'] },
      'a.js': { file: 'assets/a.js', imports: ['b.js'] },
      'b.js': { file: 'assets/b.js' },
      'c.js': { file: 'assets/c.js', imports: ['b.js'] },
    };
    expect(initialChunkFiles(manifest)).toEqual(['assets/entry.js', 'assets/a.js', 'assets/b.js']);
  });

  it('visits a shared import once', () => {
    const manifest: Manifest = {
      'index.html': { file: 'e.js', isEntry: true, imports: ['a.js', 'b.js'] },
      'a.js': { file: 'a.js', imports: ['b.js'] },
      'b.js': { file: 'b.js' },
    };
    expect(initialChunkFiles(manifest)).toEqual(['e.js', 'a.js', 'b.js']);
  });

  it('limits initial JS to 500 KB', () => {
    expect(LIMIT_BYTES).toBe(512000);
  });
});
