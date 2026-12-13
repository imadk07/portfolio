# Portfolio

A one-page portfolio for Imad, an applied ML and AI engineer. The text sections (about, projects, stack, contact) are plain HTML that works without JavaScript, with a 3D stage behind them on browsers that can run it. It is built with Next.js as a static export, and each project also gets a page of its own.

## What you need

- Node, at the version in `.nvmrc` (22.23.5). `nvm use` picks it up.
- Blender is only needed to rebuild the 3D models, and Python 3 only for the font subset script. Day to day you can ignore them.

## Run it

```bash
npm ci            # install the exact versions in package-lock.json
npm run dev       # development server with hot reload, on http://localhost:3000
npm run check:all # every check the CI runs: types, formatting, lint, tests, build and the gates
```

To look at the real static site instead of the dev server, run `npm run build` (writes `out/`) and then `npm run serve` (serves `out/` on http://127.0.0.1:4173). `npm run test:e2e` runs the browser tests against it.

The tests are the content and Zod checks on the project files, one smoke test and one accessibility check in the browser, Lighthouse in CI, and the gates (bundle size, copy, privacy, models).

## Where things live

```
app/                     pages (Next.js)
  page.tsx               the home page: the text sections plus the 3D stage
  projects/[slug]/       one page per project, generated at build time
  layout.tsx             page title, global styles, font preload
components/              normal page UI: hero, about, project cards, stack, contact, link bar
world/                   everything 3D (the canvas, lighting, effects, the hero core)
  camera/scrollState.ts  scroll position shared with the 3D
  pointerState.ts        pointer position shared with the 3D
content/                 everything you edit to change what the site says
  profile.ts             name, role, About text, links, interface labels
  stack.ts               your tools, in groups
  projects/*.mdx         one file per project
lib/                     plain helpers: project loading (content/), WebGL checks (ml/ is being removed, D29)
styles/                  theme.css (colours, type, spacing) and fonts.css
public/                  fonts and 3D models, served as they are
scripts/
  checks/                the bundle, copy, privacy and model checks
  blender/               Python: builds the 3D models, one script per model
  ml/                    Python: the old network trainer (being removed, D29)
  fonts/                 Python: subsets the serif font
  serve.ts               the small static server behind `npm run serve`
e2e/                     browser tests (Playwright)
docs/                    the guides and design documents below
```

The structure grows as the 3D world is built; `docs/PLAN.md` section 4 shows where it is heading.

## Documents

- [docs/HOW-TO.md](docs/HOW-TO.md): step-by-step guides for the common changes (add a project, change your About text, change colours, and so on).
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): a one-page tour of how the parts connect.
- [docs/PLAN.md](docs/PLAN.md): the stack, the folder structure, the code rules and the order of work.
- [docs/DESIGN.md](docs/DESIGN.md): the approved visual and technical design.
- [REQUIREMENTS.md](REQUIREMENTS.md): what the site must do.
- [docs/archive/](docs/archive/): old AI build plans and setup notes, kept for history.
