import { describe, expect, it } from 'vitest';
import { hasWebGL2, prefersReducedMotion, shouldMountStage } from './webgl';

function fakeDoc(getContext: (type: string) => unknown): Document {
  return { createElement: () => ({ getContext }) } as unknown as Document;
}

describe('shouldMountStage', () => {
  it('is true only with WebGL2 and no reduced motion', () => {
    expect(shouldMountStage({ webgl2: true, reducedMotion: false })).toBe(true);
    expect(shouldMountStage({ webgl2: true, reducedMotion: true })).toBe(false);
    expect(shouldMountStage({ webgl2: false, reducedMotion: false })).toBe(false);
    expect(shouldMountStage({ webgl2: false, reducedMotion: true })).toBe(false);
  });
});

describe('hasWebGL2', () => {
  it('is true when a webgl2 context is returned', () => {
    expect(hasWebGL2(fakeDoc((t) => (t === 'webgl2' ? {} : null)))).toBe(true);
  });
  it('is false when getContext returns null', () => {
    expect(hasWebGL2(fakeDoc(() => null))).toBe(false);
  });
  it('is false when getContext throws', () => {
    expect(
      hasWebGL2(
        fakeDoc(() => {
          throw new Error('blocked');
        }),
      ),
    ).toBe(false);
  });
});

describe('prefersReducedMotion', () => {
  it('reads the reduce media query', () => {
    const queries: string[] = [];
    const win = {
      matchMedia: (q: string) => {
        queries.push(q);
        return { matches: true };
      },
    } as unknown as Window;
    expect(prefersReducedMotion(win)).toBe(true);
    expect(queries).toEqual(['(prefers-reduced-motion: reduce)']);
  });
  it('is false when the query does not match', () => {
    const win = { matchMedia: () => ({ matches: false }) } as unknown as Window;
    expect(prefersReducedMotion(win)).toBe(false);
  });
});
