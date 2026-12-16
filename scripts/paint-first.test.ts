import { expect, it } from 'vitest';
import { paintFirst } from './paint-first';
import { scriptSources } from './checks/check-bundle';
it('keeps the static page, application scripts and bundle accounting intact', () => {
  const css = '<link rel="stylesheet" href="/styles.css">';
  const app = '<script src="/_next/static/chunks/app.js" async=""></script>';
  const data = '<script>self.__next_f.push([0])</script>';
  const html =
    '<html><head>' +
    css +
    '<link rel="preload" as="script" href="/_next/static/chunks/app.js"/>' +
    app +
    '</head><body><main>Hero</main>' +
    data +
    '</body></html>';
  const result = paintFirst(html);
  expect(result).toContain(css);
  expect(result).toContain('<main>Hero</main>' + data);
  expect(result).toContain('<template data-hydrate>' + app + '</template>');
  expect(result).not.toContain('as="script"');
  expect(scriptSources(result)).toEqual(scriptSources(html));
  expect(paintFirst(result)).toEqual(result);
});
it('rejects an unexpected static export', () => {
  expect(() => paintFirst('<body></body>')).toThrow('Unexpected Next export markup');
});
