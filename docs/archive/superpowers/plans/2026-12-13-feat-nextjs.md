# feat/nextjs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move everything built so far from Vite to Next.js 16 with a static export, with projects as MDX files checked by Zod, in the plain folder structure from `docs/PLAN.md`. Add the README, ARCHITECTURE and HOW-TO docs. The home page must look the same as `main` does today.

**Architecture:**
- **Pages:** the App Router renders the home page and one page per project at build time, and `output: 'export'` writes plain HTML to `out/`. That replaces `index.html`, `entry-server.tsx` and `scripts/prerender.ts`.
- **Server and client split:** text sections stay server components, so their HTML is in the export. Only the 3D stage, and anything with state or events, is a client component.
- **3D loading:** `next/dynamic` with `ssr: false` loads the Stage lazily, as `React.lazy` did.
- **Content:** projects are read from `content/projects/*.mdx` at build time by `lib/content/projects.ts`. That file parses the front matter with `next-mdx-remote`, checks it with a Zod schema, and sorts by `order`.

**Tech Stack:**
- **New:** Next.js 16.5.0, next-mdx-remote 6.0.0, Zod 4.6.7, @tailwindcss/postcss 4.3.5, Prettier 3.10.2.
- **Kept:** React 19.3.1, TypeScript 7.0.2, Tailwind 4.3.5, R3F 9.8.2, drei 10.7.9, three 0.187.0, GSAP 3.15.1 (installed, unused until the blockout), Vitest 5.1.2, Playwright 1.65.1, Lighthouse CI.
- **Removed:** vite, @vitejs/plugin-react, @tailwindcss/vite.

**Spec:** `docs/PLAN.md` (D28; wins on stack, structure, code rules and order of work), `REQUIREMENTS.md`, `docs/DESIGN.md` revision 4 (7.1, 7.2, 7.4).

## Global Constraints

- **Privacy and copy:**
  - First name "Imad" only. No surname in any file, commit, image or image metadata (P1, D8). Contact email `0x3mad.ai@gmail.com`.
  - No em dashes in copy, docs or commit messages.
- **Packages:**
  - Exact versions only, and every release at least 7 days old.
  - Install with `npm install --save-exact --before=2026-12-06 <pkg>@<version>`. Next.js 16.5.1 is too new; use 16.5.0.
  - No packages beyond those named in the Tech Stack.
- **Visual parity:** the home page looks the same as `main` at 1280 and 360. Same HTML text in the same order, same fonts, colours and spacing, and the same 3D stage behind it. Task 5 proves it.
- **Text first:** the exported `out/index.html` contains every section's text with JavaScript off. The Stage still mounts only after first paint, only with WebGL 2 and without reduced motion (N5, N6).
- **Budgets:** initial JS under 500 KB gzipped (N4); LCP 2.5 s or less (N3); Lighthouse thresholds unchanged.
- **Code rules (`docs/PLAN.md` section 5):**
  - One job per file, about 150 lines at most for a component.
  - Every file starts with a one or two line comment on what it is for.
  - Plain names: requirement IDs such as A1 stay in docs, not in code identifiers or file names.
  - Numbers live in data files with a comment.
- **Tests (D19 as amended by D28):**
  - ML maths golden tests.
  - The project file checks.
  - One e2e smoke file and one accessibility check.
  - The bundle, privacy, copy and model gates, and Lighthouse.
  - Existing gate tests move with their scripts. No other new tests.
- **Commits and CI:**
  - Conventional Commits, each ending with the worker's `Co-Authored-By:` trailer.
  - `npm run check:all` passes before each push. CI runs the same steps as today, adapted to Next.

## Rulings made while planning

- **MDX loader:** `next-mdx-remote/rsc` `compileMDX` with `parseFrontmatter: true` at build time. `@next/mdx` was not chosen, because it would need extra remark plugins for front matter.
- **Static server for previews and e2e:** `scripts/serve.ts`, about 40 lines of `node:http` serving `out/`. No new package.
- **Fonts:** both woff2 files move to `public/fonts/`, with their OFL licence texts, referenced as `/fonts/...` from `styles/fonts.css`. `app/layout.tsx` adds the Newsreader preload link the prerender script used to inject. `next/font` was not chosen, because it renames font families and could change rendering. The `@fontsource-variable/*` packages are removed if nothing else imports them; `scripts/fonts/subset.py` reads its source font from `node_modules`, so keep `@fontsource-variable/newsreader` if it still does.
- **TypeScript 7:** `npm run typecheck` (tsc) stays the type gate. If Next's built-in type check cannot load TypeScript 7, set `typescript.ignoreBuildErrors: true` in `next.config.ts`, with a comment saying `npm run typecheck` covers it.
- **`.claude/agents` and `.claude/skills` stay where they are.** Claude Code only loads them from `.claude/`, which is already a hidden folder. The long AI plans (`docs/superpowers/`) and `CLAUDE_CODE_SETUP.md` move to `docs/archive/`, and this plan is saved there too.
- **Trailing slashes:** `trailingSlash: true`, so the export writes `projects/<slug>/index.html`, which S3 and CloudFront serve without rewrites.

## Review Focus

1. A project MDX file with a missing `decision`, a misspelt field or a wrong type: the build stops with the file name and the field. Covered by the project file checks in Task 2.
2. JavaScript off: every section's text, the link bar and the project cards are in `out/index.html`. Covered by the smoke file in Task 3.
3. A hard reload at `/projects/antumbra/` on the static server: the page loads with its styles and fonts, and its links back home work. Covered in Task 3.
4. Hydration: no React hydration warnings in the console on the home page in production. Checked in Task 5.
5. Reduced motion and no WebGL: still no canvas, as today. Existing smoke cases, rerun in Task 3.

## Folder map (from `src/` to the PLAN structure)

| Today | After |
| --- | --- |
| `index.html`, `src/main.tsx`, `src/mount.ts`, `src/entry-server.tsx`, `scripts/prerender.ts` | `app/layout.tsx`, `app/page.tsx`; the rest are deleted |
| `src/App.tsx` | `app/page.tsx` |
| `src/sections/*` | `components/*` |
| `src/scenes/*` | `world/*` (`Stage.tsx` becomes `world/World.tsx`; the other names stay) |
| `src/scroll/scrollState.ts`, `src/scroll/pointerState.ts` | `world/camera/scrollState.ts`, `world/pointerState.ts` |
| `src/fallback/webgl.ts` | `lib/webgl.ts` |
| `src/ml/*` | `lib/ml/*` |
| `src/content.ts` | `content/profile.ts`, `content/stack.ts`, `content/projects/*.mdx` |
| `src/styles/*` | `styles/*` |
| `src/assets/fonts/*` | `public/fonts/*` |
| `scripts/check-*.ts`, `scripts/privacy-check.ts` and their tests | `scripts/checks/` |
| `scripts/mlp/` | `scripts/ml/` |
| `assets/blender/` | `scripts/blender/` |

---

### Task 1: Next.js shell and the move to the new folders

**Files:**
- Create: `next.config.ts`, `postcss.config.mjs`, `app/layout.tsx`, `app/page.tsx`, `vitest.config.ts`, `next-env.d.ts` (generated by Next, committed)
- Move: everything in the folder map except the content split and the scripts moves, which are Tasks 2 and 3
- Delete: `index.html`, `src/main.tsx`, `src/mount.ts`, `src/entry-server.tsx`, `scripts/prerender.ts`, `vite.config.ts`
- Modify: `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.node.json`, `.gitignore` (add `.next/`, `out/`)

**Interfaces:**
- Produces: `npm run dev` (`next dev`), `npm run build` (`next build`, writing `out/`). Import alias `@/*` maps to the repo root. `content/profile.ts` still exports the same `content` object `src/content.ts` did, unchanged for now.
- [ ] **Step 1: Swap the packages.** Install `next@16.5.0 @tailwindcss/postcss@4.3.5` with the `--before` flag above. Uninstall `vite @vitejs/plugin-react @tailwindcss/vite`. Check that `git diff package.json` shows only those changes.
- [ ] **Step 2: Move the files** with `git mv` so history follows. Fix the imports, and change `import.meta.env.DEV` to `process.env.NODE_ENV !== 'production'`.
- [ ] **Step 3: Write `app/layout.tsx`.** It sets `<html lang="en">`, the title and description from `index.html` through `metadata`, the stylesheet imports, and the Newsreader preload link.
- [ ] **Step 4: Write `app/page.tsx`.** It renders the sections in the same order `App.tsx` did. Mark `'use client'` only on the files that need it: StageGate, the world files, and any section with state or event handlers. StageGate loads the Stage with `next/dynamic(..., { ssr: false })`.
- [ ] **Step 5: Write `next.config.ts`** with `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }` and `reactStrictMode: true`. Add the TypeScript ruling above only if the build needs it.
- [ ] **Step 6: Write `vitest.config.ts`** with the same node environment and the new test globs (`lib/**/*.test.ts`, `world/**/*.test.ts`, `scripts/**/*.test.ts`).
- [ ] **Step 7: Verify.** Run `npm run typecheck && npm run lint && npm run test && npm run build`; expected: all pass, and `out/index.html` contains the hero `<h1>` and every section heading. In `npm run dev`, the page renders with the glass ring and no console errors.
- [ ] **Step 8: Commit** `build: move to Next.js 16 with a static export`.

### Task 2: Projects as MDX, profile and stack, project pages

**Files:**
- Create: `content/projects/antumbra.mdx`, `content/projects/<slug>.mdx` (two more, with slugs from the project titles), `content/stack.ts`, `lib/content/projectSchema.ts`, `lib/content/projects.ts`, `lib/content/projects.test.ts`, `app/projects/[slug]/page.tsx`
- Modify: `content/profile.ts` (projects and stack leave it), `components/Projects.tsx`, `components/ProjectCard.tsx`, `components/Stack.tsx`, `package.json`

**Interfaces:**
- Produces:
  ```ts
  // lib/content/projectSchema.ts
  export const projectSchema: z.ZodType<ProjectMeta>;  // title, summary, order, tags, problem, approach, decision, decisionWhy required; result, github, scene, featured optional
  export function parseProjectMeta(file: string, data: unknown): ProjectMeta; // throws Error(`${file}: ${field}: ${message}`)
  // lib/content/projects.ts
  export interface Project extends ProjectMeta { slug: string; body: string }
  export async function getProjects(): Promise<Project[]>; // sorted by order, cached per build
  export async function getProject(slug: string): Promise<{ project: Project; content: React.ReactElement }>;
  ```
- [ ] **Step 1:** Install `next-mdx-remote@6.0.0 zod@4.6.7` with the `--before` flag.
- [ ] **Step 2: Write the three MDX files.** Move each project's copy from `content.ts` into front matter, keeping the exact strings. `order` follows today's card order, with Antumbra at 1 (D20). Antumbra gets `scene: trace-graph` and `featured: true`. The body is empty for now.
- [ ] **Step 3: Write the schema and loader**, with the signatures above. Unknown keys are errors (`.strict()`), so a misspelt field is caught.
- [ ] **Step 4: Write the project file checks** in `lib/content/projects.test.ts`, with exactly three cases:
  - every file in `content/projects/` parses;
  - a meta object without `decision` throws a message containing the file name and `decision`;
  - an unknown key `decison` throws a message containing `decison`.
- [ ] **Step 5: Make Projects and the cards read from `getProjects()`** (Projects becomes an async server component), and make Stack read from `content/stack.ts`. The rendered HTML of the home page must not change. Compare `out/index.html` text before and after: run `node -e` to strip the tags and diff.
- [ ] **Step 6: Write the project page** at `app/projects/[slug]/page.tsx`, with `generateStaticParams` from `getProjects()` and `dynamicParams = false`. It shows the title, summary, problem, approach, decision and why, the result if set, the GitHub link if set, and the MDX body. It uses the existing theme and `SectionShell` styles, and has a link back to `/#projects`.
- [ ] **Step 7: Verify, then commit.** Run `npm run check:all`; expected: pass. `out/projects/antumbra/index.html` exists. Commit `feat(content): projects as MDX checked by Zod, with a page each`.

### Task 3: Checks, end-to-end tests, Lighthouse and CI

**Files:**
- Create: `scripts/serve.ts`
- Move: the gate scripts and their tests to `scripts/checks/`, `scripts/mlp/` to `scripts/ml/`, `assets/blender/` to `scripts/blender/`
- Modify: `scripts/checks/check-bundle.ts` (it reads Next's output, not Vite's manifest), `scripts/checks/check-copy.ts` and `privacy-check.ts` (new paths, `out/`), `playwright.config.ts`, `e2e/smoke.spec.ts`, `lighthouserc.json`, `.github/workflows/ci.yml`, `.claude/launch.json`, `package.json` scripts

**Interfaces:**
- Produces: `npm run serve` (`node scripts/serve.ts out 4173`), and Playwright's `webServer` running `npm run build && npm run serve`.
- [ ] **Step 1: Write `serve.ts`.**
  - It serves files from the folder given as an argument, and maps `/path/` to `/path/index.html`.
  - It sets content types for html, js, css, json, woff2, glb, png, jpg, webp, svg and wasm.
  - It returns 404 with `out/404.html` if that file exists.
  - It never serves outside the folder: resolve the path and check the prefix.
- [ ] **Step 2: Port the gates.**
  - **Bundle:** sums the gzipped size of every script that `out/index.html` loads before interaction, meaning its `<script src>` tags. It fails above 500 KB, and its existing test is updated to match.
  - **Copy:** scans `content/` (`.ts` and `.mdx`).
  - **Privacy:** scans `out/`.
  - **Models:** unchanged.
- [ ] **Step 3: Update the browser tests and CI.**
  - **Playwright:** `baseURL` `http://localhost:4173`.
  - **Smoke file:**
    - Keep the current cases.
    - Add one: `/projects/antumbra/` loads with its `<h1>` and a working link home.
    - Add the JavaScript-off case for `out/index.html` text if the file does not already have it.
  - **Lighthouse:** `staticDistDir` becomes `./out`.
  - **CI:** step names say Next instead of Vite, and the build step is `next build`.
  - **`.claude/launch.json`:** the dev server runs `next dev` on its port.
- [ ] **Step 4: Verify, then commit.** Run `npm run check:all && npm run test:e2e`, plus `npx lhci autorun` locally; expected: all pass. Commit `build: checks, tests, Lighthouse and CI on the Next export`.

### Task 4: Prettier, code rules, archive and docs

**Files:**
- Create: `.prettierrc.json`, `.prettierignore`, `README.md`, `docs/ARCHITECTURE.md`, `docs/HOW-TO.md`
- Move: `docs/superpowers/` to `docs/archive/superpowers/`, `CLAUDE_CODE_SETUP.md` to `docs/archive/`
- Modify: every source file Prettier reformats; any file missing its header comment or using requirement IDs in identifiers

- [ ] **Step 1: Set up Prettier.** Install `prettier@3.10.2` with the `--before` flag. Write a config that matches the current style as closely as possible (single quotes, trailing commas, the current line width), so the reformat diff is small. Add `format` and `format:check` scripts, and add `format:check` to `check:all` and CI. Run `npm run format`, then commit `style: format with Prettier` on its own.
- [ ] **Step 2: Apply the code rules.**
  - Add the one or two line header comment to every source file that lacks one.
  - Rename identifiers or files that use requirement IDs, for example `a1` caption keys become `network`, `lossLandscape` and `stack`.
  - Run `npm run check:all`. Commit `refactor: plain names and file headers`.
- [ ] **Step 3: Archive the AI files.** `git mv` the AI process files listed above. Update any links that pointed at them. Commit `docs: move AI process files to docs/archive`.
- [ ] **Step 4: Write `README.md`.**
  - What the site is, in two sentences.
  - Requirements: Node from `.nvmrc`; Python 3 and Blender only for asset scripts.
  - `npm ci`, `npm run dev`, `npm run check:all`.
  - Where things live: the folder tree from PLAN section 4, trimmed to what exists.
  - Links to the HOW-TO, ARCHITECTURE, PLAN, DESIGN and REQUIREMENTS docs.
- [ ] **Step 5: Write `docs/ARCHITECTURE.md`.** One page covering:
  - how a request becomes HTML (static export);
  - how text and 3D are split (server sections, lazy client Stage);
  - how content flows (MDX and Zod, through `getProjects`, to cards and pages);
  - how scroll and pointer state reach the 3D (plain mutable objects read in `useFrame`);
  - where the checks run.
- [ ] **Step 6: Write `docs/HOW-TO.md`** with PLAN section 6's nine guides, each a short numbered list with real paths and commands.
  - Guides 1, 2, 3, 5 and 9 must be complete and correct for this branch.
  - Guides 4, 6, 7 and 8 describe today's files and mark what changes in later branches. For example, guide 6 says the stops arrive in `feat/world-blockout`.
  - Follow guides 1 and 3 yourself on a scratch copy to prove them: add a fourth project file, see the card and page appear, then delete it.
- [ ] **Step 7: Verify, then commit.** Run `npm run check:all`; expected: pass. Commit `docs: README, architecture and how-to guides`.

### Task 5: Prove the site looks the same

**Files:**
- Create: `scripts/compare-shots.ts`, `docs/milestones/nextjs/*.png`
- Modify: `docs/perf-log.md` (one row: Next export sizes and Lighthouse numbers)

- [ ] **Step 1: Write `compare-shots.ts`.**
  - It takes two base URLs, and captures each section at 1280 x 800 and 360 x 780 from both: hero, about, projects, stack and contact.
  - It saves a side-by-side image per section and width (main on the left, Next on the right), built by screenshotting a local HTML page that shows the two captures together.
  - It also captures both with `?nocanvas` or `[data-stage] { display: none }` applied, compares the DOM-only captures pixel by pixel in the browser (canvas `getImageData`), and prints the percentage of pixels that differ.
- [ ] **Step 2: Run it** against a build of `origin/main` (in a temporary worktree, served by `vite preview`) and against this branch (served by `npm run serve`). Expected: under 0.5% of DOM-only pixels differ for every section and width. Any difference larger than antialiasing is fixed before going on.
- [ ] **Step 3: Check the console.** It shows no hydration warnings or errors in production on the home page and on `/projects/antumbra/`.
- [ ] **Step 4: Commit and open the PR.**
  - Commit `docs: nextjs milestone, side-by-side shots`.
  - Run the supervisor and security reviews, push, and open the PR with the side-by-side images.
  - Merge only after CI is green, with `--author-email 180563319+imadk07@users.noreply.github.com`.
