// Tests for the copy gate.
import { describe, expect, it } from 'vitest';
import { findEmDashes, findHardcodedCopy, findScenesOutside } from './check-copy.ts';

describe('findHardcodedCopy', () => {
  it('flags literal JSX text and literal accessible-name attributes', () => {
    expect(findHardcodedCopy('const a = <p>Hello there</p>;')).toEqual(['Hello there']);
    expect(findHardcodedCopy('const a = <button aria-label="Open menu" />;')).toEqual(['Open menu']);
    expect(findHardcodedCopy("const a = <img alt={'A cat'} />;")).toEqual(['A cat']);
  });

  it('flags multi-line JSX text', () => {
    expect(findHardcodedCopy('const a = (\n  <p>\n    Some words\n  </p>\n);')).toEqual(['Some words']);
  });

  it('flags mixed text and expressions, entities, semicolons, literal children and // in attributes', () => {
    expect(findHardcodedCopy('const a = <p>Hello {name}</p>;')).toEqual(['Hello']);
    expect(findHardcodedCopy('const a = <p>{a} world</p>;')).toEqual(['world']);
    expect(findHardcodedCopy('const a = <p>Tom &amp; Jerry</p>;')).toEqual(['Tom & Jerry']);
    expect(findHardcodedCopy('const a = <p>Hi; bye</p>;')).toEqual(['Hi; bye']);
    expect(findHardcodedCopy("const a = <p>{'Hello'}</p>;")).toEqual(['Hello']);
    expect(findHardcodedCopy('const a = <p>{`Hello`}</p>;')).toEqual(['Hello']);
    expect(findHardcodedCopy('const a = <a href="//x">Hello there</a>;')).toEqual(['Hello there']);
    expect(findHardcodedCopy('const a = <b aria-roledescription="slide" title={`Tip`} placeholder="Name" />;')).toEqual(
      ['slide', 'Tip', 'Name'],
    );
  });

  it('allows content references and structural attributes', () => {
    const ok = `
      const a = (
        <section id="hero" className="text-body" aria-hidden="true" aria-labelledby={id} role="list">
          <p>{content.hook}</p>
          <a href="#about">{content.scrollCue}{' '}<span>{x}</span></a>
          <svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z" /></svg>
          {items.map((t) => (<li key={t}>{t}</li>))}
        </section>
      );
      const [s] = useState<string>(null);
      const f = (a: number) => a > 1 && b < 2;
    `;
    expect(findHardcodedCopy(ok)).toEqual([]);
  });

  it('ignores copy inside comments', () => {
    expect(findHardcodedCopy('// <p>Hello there</p>\n/* <p>Hi there</p> */')).toEqual([]);
    expect(findHardcodedCopy("const a = <p>{x}{' '}</p>;")).toEqual([]);
  });
});

describe('findScenesOutside', () => {
  const files = [
    { path: 'world/World.tsx', source: '<Canvas>{useFrame(() => {})}</Canvas>' },
    { path: 'components/Hero.tsx', source: 'const a = <Canvas />;' },
    { path: 'app/page.test.tsx', source: 'useFrame(() => {});' },
    { path: 'app/page.tsx', source: 'const CanvasSize = 1; <CanvasLike />' },
  ];
  it('reports files outside world with Canvas or useFrame, tests included', () => {
    expect(findScenesOutside(files)).toEqual(['components/Hero.tsx', 'app/page.test.tsx']);
  });
});

describe('findEmDashes', () => {
  it('reports path:line for each line holding an em dash', () => {
    const dash = String.fromCharCode(0x2014);
    const files = [
      { path: 'docs/a.md', source: `fine\nbad ${dash} here\nfine` },
      { path: 'src/b.ts', source: 'clean' },
    ];
    expect(findEmDashes(files)).toEqual(['docs/a.md:2']);
  });
});
