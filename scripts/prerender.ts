import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const indexPath = 'dist/index.html';
const placeholder = '<div id="root"></div>';

const { render } = (await import(pathToFileURL('dist-ssr/entry-server.js').href)) as {
  render: () => string;
};
const app = render();
if (!app.includes('<h1')) throw new Error('Prerender failed: output has no <h1');

const fonts = readdirSync('dist/assets').filter((f) => /^newsreader-latin-opsz-normal-.*\.woff2$/.test(f));
if (fonts.length !== 1) {
  throw new Error(`Prerender failed: expected one Newsreader Latin woff2 in dist/assets, found ${fonts.length}`);
}
const preload = `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${fonts[0]}" />`;

let html = readFileSync(indexPath, 'utf8');
if (!html.includes(placeholder)) throw new Error(`Prerender failed: ${placeholder} not found in ${indexPath}`);
if (!html.includes('</head>')) throw new Error(`Prerender failed: </head> not found in ${indexPath}`);
html = html.replace(placeholder, () => `<div id="root">${app}</div>`);
html = html.replace('</head>', () => `  ${preload}\n  </head>`);
writeFileSync(indexPath, html);
