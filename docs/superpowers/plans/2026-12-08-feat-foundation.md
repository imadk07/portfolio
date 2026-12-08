# feat/foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A deployable, fully tested skeleton: the whole page's text renders from `src/content.ts` in the theme, an empty 3D stage loads after the text, and CI enforces every gate the later features rely on.

**Architecture:** Vite builds a React client and a small server entry. A prerender script writes the rendered HTML into `dist/index.html`, so the text is in the HTML at first paint (DESIGN 3.4), and the client hydrates it. After hydration, `StageGate` checks WebGL2 and reduced motion and only then lazy-imports `Stage`, the one R3F canvas. Quality gates are small Node scripts with pure, unit-tested cores.

**Tech stack:** see Task 2 for exact versions.

**Spec:** `REQUIREMENTS.md`, `docs/DESIGN.md` revision 2, and `docs/superpowers/plans/2026-12-08-build-roadmap.md` (its Global constraints apply to every task here).

## Global constraints

- Everything in the roadmap's Global constraints section.
- Node `22.22.0` (`.nvmrc`), npm 10. Scripts run with Node's built-in type stripping (`node scripts/x.ts`), so no `tsx`.
- Colour, type, spacing and motion values are copied from DESIGN 3.1 to 3.4 exactly as written there.
- Canvas clear colour `#100d26`.
- Breakpoints tested: 360, 768, 1280 and 2560 px.

## Review Focus

1. **JavaScript slow or off.** Text must still be there, because it is prerendered. Pinned by `e2e/no-js.spec.ts` (Task 7).
2. **WebGL2 present but context creation throws or returns null** (blocklisted GPU, lost context). The page must stay text-only with no console error. Pinned by `webgl.test.ts` "returns false when getContext throws" (Task 6).
3. **Privacy secret missing in CI** (Dependabot or fork PRs get no secrets). The gate must fail loudly, not pass with an empty deny-list. Pinned by `privacy.test.ts` "fails in CI without a deny-list" (Task 8).
4. **Late web fonts shifting the layout.** Pinned by the Lighthouse assertion `cumulative-layout-shift <= 0.1` (Task 9).
5. **In-page links landing under the fixed link bar.** Pinned by `e2e/anchors.spec.ts`: after the scroll cue is clicked, the About heading's top is below the link bar's bottom (Task 7).

---

### Task 0: Repository bootstrap on `main` (no product code)

**Files:**
- Create: `.gitignore`, `.nvmrc`

- [ ] **Step 1:** `git init -b main`, then `git config user.name "Imad"` and `git config user.email "180563319+imadk07@users.noreply.github.com"` (repo-local only).
- [ ] **Step 2:** Privacy scan of what is about to be committed. `grep -rIn -e '/Users/' -e 'gmail' docs REQUIREMENTS.md CLAUDE_CODE_SETUP.md .claude/*.json` must show only `0x3mad.ai@gmail.com`. `sips -g all docs/mockups/assets/avatar.jpg` must show no EXIF text fields; strip any with `sips --deleteProperty`. Imad runs his deny-list grep himself before the push.
- [ ] **Step 3:** Write `.gitignore`:

```
node_modules/
dist/
dist-ssr/
build/
coverage/
test-results/
playwright-report/
.lighthouseci/
.env*
!.env.example
.venv/
__pycache__/
.terraform/
*.tfstate*
infra/backend.hcl
tfplan
.worktrees/
.claude/settings.local.json
.claude/skills/*
!.claude/skills/verify-portfolio/
.claude/docs/
.DS_Store
```

  The vetted third-party skills stay local and are reinstalled from `CLAUDE_CODE_SETUP.md` at their pinned commits, so the public repo does not redistribute them.
- [ ] **Step 4:** `.nvmrc` containing `22.22.0`.
- [ ] **Step 5:** Commit and push.

```bash
git add .gitignore .nvmrc REQUIREMENTS.md CLAUDE_CODE_SETUP.md docs .claude/settings.json .claude/launch.json
git commit -m "docs: add requirements, approved design and build plans"
gh repo create imadk07/portfolio --public --source . --remote origin --push
```

- [ ] **Step 6:** Repo settings: `gh repo edit imadk07/portfolio --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge`. Branch protection is applied in Task 11, once the CI check names exist.
- [ ] **Step 7:** Create the worktree with superpowers:using-git-worktrees: `.worktrees/foundation` on `feat/foundation`.

### Task 1: Agents

**Files:**
- Create: `.claude/agents/planner.md`, `.claude/agents/supervisor.md`, `.claude/agents/security-auditor.md`

- [ ] **Step 1:** Write each with frontmatter `name`, `description`, `tools`, `skills`, as set out in the roadmap's Agents table. The supervisor's tools are `Read, Grep, Glob, Bash` and its prompt forbids any write, git or network command. The auditor's Bash use is limited by its prompt to `npm audit`, `npm view <pkg> time`, `git diff`, `git log`, `gitleaks`, `node scripts/privacy-check.ts` and `grep`. Both return a verdict line `APPROVE` or `CHANGES` followed by numbered, file-and-line-specific findings.
- [ ] **Step 2:** Check: `grep -L '^tools:' .claude/agents/*.md` prints nothing.
- [ ] **Step 3:** Commit `chore: add planner, supervisor and security-auditor agents`.

### Task 2: Scaffold with exact pins

**Files:**
- Create: `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `.oxlintrc.json`, `src/main.tsx`, `src/App.tsx`, `src/App.test.tsx`, `src/test/setup.ts`

Versions (newest release at least 7 days old on 8 December 2026):

| Package | Version | Package | Version |
| --- | --- | --- | --- |
| vite | 8.4.0 | @vitejs/plugin-react | 6.3.0 |
| react, react-dom | 19.3.1 | @types/react / @types/react-dom | 19.3.3 / 19.3.0 |
| typescript | 7.0.2 | @types/node | 22.20.7 |
| tailwindcss, @tailwindcss/vite | 4.3.5 | oxlint | 1.96.0 |
| @react-three/fiber | 9.8.2 | @react-three/drei | 10.7.9 |
| three | 0.187.0 | @types/three | 0.187.0 |
| @fontsource-variable/newsreader | 5.3.0 | @fontsource-variable/instrument-sans | 5.3.0 |
| vitest | 5.1.2 | jsdom | 31.0.1 |
| @testing-library/react, @testing-library/dom | newest at least 7 days old | @playwright/test | 1.65.1 |
| @axe-core/playwright | 4.14.1 | | |

GSAP, `@gsap/react` and Lenis are added by the first feature that uses them. Lighthouse CI runs from its pinned GitHub Action, so it never enters the lockfile.

- [ ] **Step 1: Failing test** `src/App.test.tsx`:

```tsx
it('renders the name as the only h1', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Imad');
});
```

- [ ] **Step 2:** Run `npx vitest run src/App.test.tsx`. Expected: FAIL, no `App` module.
- [ ] **Step 3:** `npm init -y`, then `npm install --save-exact` for every row above (dev dependencies for types, tooling and tests). `package.json` gets `"type": "module"`, `"private": true`, `"engines": { "node": ">=22.12" }` and scripts:

```
dev            vite
build          vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.ts
preview        vite preview --port 4173 --strictPort
typecheck      tsc --noEmit -p tsconfig.json && tsc --noEmit -p tsconfig.node.json
lint           oxlint --deny-warnings src scripts e2e
test           vitest run
test:e2e       playwright test
check:bundle   node scripts/check-bundle.ts
check:privacy  node scripts/privacy-check.ts
check:copy     node scripts/check-copy.ts
check:all      npm run typecheck && npm run lint && npm run test && npm run build && npm run check:bundle && npm run check:copy && npm run check:privacy
```

  `vite.config.ts`: plugins `react()` and `tailwindcss()`, `build.manifest: true`, Vitest `environment: 'jsdom'`, `setupFiles: ['src/test/setup.ts']`, `include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts']`. `tsconfig.json`: `strict`, `noUncheckedIndexedAccess`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `erasableSyntaxOnly`. `tsconfig.node.json` covers `scripts/`, `e2e/`, config files, with `allowImportingTsExtensions` and `noEmit`. `src/App.tsx` renders `<h1>Imad</h1>` for now.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. Also `npm run typecheck && npm run lint && npx vite build` all exit 0.
- [ ] **Step 5:** Commit `build: scaffold Vite 8, React 19, TypeScript, Tailwind v4 and R3F with exact pins`.

### Task 3: Theme tokens and fonts

**Files:**
- Create: `src/styles/theme.css`, `src/styles/fonts.css`, `src/styles/theme.test.ts`
- Modify: `src/main.tsx` (import both CSS files)

**Interfaces:**
- Produces: Tailwind utilities from `@theme` (`bg-bg`, `bg-bg-deep`, `bg-surface`, `text-text`, `text-text-secondary`, `text-text-muted`, `border-line`, `text-signal`, `text-link`, `font-serif`, `font-sans`, `text-hero`, `text-h2`, `text-h3`, `text-lead`, `text-body`, `text-small`), and CSS custom properties `--dur-fast`, `--dur-base`, `--dur-reveal`, `--ease-out`, `--gutter`, `--section-pad`, `--radius-card`.

- [ ] **Step 1: Failing test** `theme.test.ts` reads `theme.css` as text and asserts:
  - each of the ten `--color-*` tokens has the hex from DESIGN 3.1 (`--color-bg: #17152d` ... `--color-link: #f95988`)
  - WCAG contrast (formula from `docs/scripts/contrast.py`, written inline in the test) is at least 4.5 for `text`, `text-secondary` and `text-muted` on `bg`, `bg-deep` and `surface`, and for `link` on `bg` and `surface`
  - `--dur-fast: 150ms`, `--dur-base: 240ms`, `--dur-reveal: 600ms`, `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`
- [ ] **Step 2:** Run it. Expected: FAIL, file missing.
- [ ] **Step 3:** Write `theme.css`: `@import "tailwindcss";` then `@theme` with the colours, `--font-serif: "Newsreader Variable", Georgia, serif;`, `--font-sans: "Instrument Sans Variable", system-ui, sans-serif;`, and the type scale from DESIGN 3.2 as `--text-*` with `--line-height` pairs (hero `clamp(4.5rem, 14vw, 10rem)` / 0.9, h2 `clamp(2.25rem, 5vw, 3.5rem)` / 1.1, h3 `1.75rem` / 1.2, lead `1.3rem` / 1.55, body `1.0625rem` / 1.65, small `0.9rem` / 1.5). `:root` holds the motion tokens, `--gutter: clamp(24px, 5vw, 80px)`, `--section-pad: clamp(48px, 8vw, 112px)`, `--radius-card: 4px`. Base layer: `html { background: var(--color-bg); color: var(--color-text); }`, body serif at the body size, `:focus-visible { outline: 2px solid var(--color-link); outline-offset: 3px; }`, `[id] { scroll-margin-top: 5rem; }`, and a `prefers-reduced-motion` block that sets every transition and animation duration to `0.01ms`. `fonts.css` imports `@fontsource-variable/newsreader/opsz.css` (roman only, no italic) and `@fontsource-variable/instrument-sans/index.css`, Latin subsets only. Preload only the Newsreader roman Latin file in `index.html`.
- [ ] **Step 4:** Run it. Expected: PASS.
- [ ] **Step 5:** Commit `feat(theme): add colour, type, spacing and motion tokens from the design`.

### Task 4: `content.ts`

**Files:**
- Create: `src/content.ts`, `src/content.test.ts`, `src/content.typecheck.ts`

**Interfaces:**
- Produces:

```ts
export type StackItem = (typeof stack)[number]['items'][number];
export type Decision = { choice: string; reason: string };
export type Project = {
  id: 'pr1' | 'pr2'; title: string; status: string;
  problem: string; approach: string; decision: Decision; result: string;
  tags: readonly StackItem[]; github: string;
};
export type Link = { label: 'GitHub' | 'LinkedIn' | 'Email'; href: string; display: string };
export const content: {
  name: string; role: string; hook: string; scrollCue: string;
  about: readonly string[]; projects: readonly Project[];
  stack: typeof stack; links: readonly Link[]; openTo: string;
  sections: { about: string; projects: string; stack: string; contact: string };
  captions: { a1: string; a3: string; a4: string; a11: string; a5: string };
  footer: { built: string; sourceLabel: string; sourceHref: string };
};
```

`stack` is declared `as const` with `{ group, items }` entries, so a project tag that is not a stack item fails `tsc`.

- [ ] **Step 1: Failing tests** `content.test.ts`:
  - `content.name === 'Imad'` and `content.role === 'Applied ML and AI engineer'`
  - `content.about.length` is 3 or 4
  - two projects, ids `pr1` and `pr2`, each with a non-empty `decision.choice` and `decision.reason`
  - stack group names in order: `ML and data`, `Deep learning`, `AI engineering and agents`, `Web and backend`, `Cloud and delivery`
  - links: GitHub `https://github.com/imadk07`, LinkedIn `https://www.linkedin.com/in/imad-k-28976b375`, Email `mailto:0x3mad.ai@gmail.com`
  - walking every string in `content`: none contains U+2014 (the em dash), none matches a phone pattern, and the only email is `0x3mad.ai@gmail.com`

  `content.typecheck.ts` holds two `// @ts-expect-error` cases: a `Project` with no `decision`, and a `Project` tagged `'Rust'`.
- [ ] **Step 2:** Run `npm test` and `npm run typecheck`. Expected: both FAIL.
- [ ] **Step 3:** Write `content.ts` with this copy (DESIGN 7.4 verbatim, plus project and UI copy drafted from REQUIREMENTS PR1, PR2 and DESIGN 4.2 and 5.2, for Imad to confirm at the milestone review):
  - hook, about (split into its four sentences), openTo, links and stack: exactly as DESIGN 7.4
  - scrollCue: "Scroll to the work"
  - sections: "About", "Projects", "Stack", "Contact"
  - captions: the five caption strings from DESIGN 5.2, verbatim
  - footer: built "Built with React, Three.js and real ML.", sourceLabel "Source on GitHub", sourceHref `https://github.com/imadk07/portfolio`
  - pr1: title "Predictive maintenance in production"; status "In progress"; problem "Unplanned equipment failures are expensive, and a model that only scores well in a notebook prevents none of them."; approach "A failure-risk model served behind an API, with drift monitoring on its inputs and a write-up of what failed along the way."; decision choice "Set the alert threshold from the cost of a missed failure against the cost of a false alarm.", reason "A missed failure costs far more than an extra inspection, so accuracy alone picks the wrong threshold."; result "Metrics and the write-up arrive when the project ships."; tags Python, scikit-learn, FastAPI, Docker; github `https://github.com/imadk07`
  - pr2: title "Eval-driven local agent harness"; status "In progress"; problem "Agent changes are easy to make and hard to judge. Without a score, every tweak is a guess."; approach "A small local model with native tool calling, built test-first around an eval set."; decision choice "Write the eval set before the agent, and judge every change by its score.", reason "It turns prompt and tool changes into measured experiments instead of opinions."; result "Eval scores arrive when the project ships."; tags Python, LLM tool calling, evaluation harnesses, local models; github `https://github.com/imadk07`
- [ ] **Step 4:** Run both. Expected: PASS.
- [ ] **Step 5:** Commit `feat(content): add all site copy in one typed data file`.

### Task 5: Scroll and pointer state

**Files:**
- Create: `src/scroll/scrollState.ts`, `src/scroll/pointerState.ts`, and a `.test.ts` beside each

**Interfaces:**
- Produces:

```ts
// scrollState.ts
export const SECTION_COUNT = 5;
export const scrollState: { page: number; sections: number[] };
export function writeScroll(next: { page?: number; section?: readonly [index: number, progress: number] }): void;
// pointerState.ts
export const pointerState: { ndcX: number; ndcY: number; clientX: number; clientY: number;
  inside: boolean; down: boolean; type: 'mouse' | 'pen' | 'touch' | 'none' };
export function attachPointer(target?: Window): () => void;
```

- [ ] **Step 1: Failing tests.** scrollState: `writeScroll({ page: 1.4 })` gives `page === 1`; `writeScroll({ section: [2, -0.5] })` gives `sections[2] === 0`; an index of 7 is ignored; `scrollState` keeps the same object identity after writes. pointerState: after `attachPointer(window)`, a `pointermove` at `clientX = innerWidth / 2`, `clientY = 0` gives `ndcX === 0`, `ndcY === 1`, `inside === true`, `type === 'mouse'`; `pointerdown` and `pointerup` toggle `down`; leaving the document sets `inside = false`; calling the returned function removes every listener (a later move changes nothing).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Plain module objects mutated in place; one passive listener per event type on `target`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat(scroll): add mutable scroll and pointer state shared with the 3D scene`.

### Task 6: Stage gate, empty Stage and prerender

**Files:**
- Create: `src/fallback/webgl.ts`, `src/fallback/webgl.test.ts`, `src/scenes/StageGate.tsx`, `src/scenes/Stage.tsx`, `src/entry-server.tsx`, `scripts/prerender.ts`
- Modify: `src/main.tsx` (use `hydrateRoot`), `src/App.tsx` (mount `<StageGate />` first, behind the content)

**Interfaces:**
- Produces: `hasWebGL2(doc?: Document): boolean`, `prefersReducedMotion(win?: Window): boolean`, `shouldMountStage(env: { webgl2: boolean; reducedMotion: boolean }): boolean`, `render(): string` from `entry-server.tsx`. `Stage` is the default export of `src/scenes/Stage.tsx`.

- [ ] **Step 1: Failing tests** `webgl.test.ts`: `shouldMountStage` is true only for `{ webgl2: true, reducedMotion: false }`; `hasWebGL2` returns false when `getContext` returns null; **returns false when getContext throws**; `prefersReducedMotion` reads `matchMedia('(prefers-reduced-motion: reduce)')`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. `StageGate` decides in `useEffect` (after hydration and first paint), then renders `lazy(() => import('./Stage'))` inside `Suspense` with a `null` fallback. `Stage` is a `fixed inset-0 -z-10` wrapper, `aria-hidden="true"` for now, holding `<Canvas dpr={[1, 2]} gl={{ antialias: true, powerPreference: 'high-performance' }}>` with `<color attach="background" args={['#100d26']} />`. The prerender script imports `dist-ssr/entry-server.js`, calls `render()`, injects the result into `<div id="root"></div>` of `dist/index.html`, and fails if the output lacks `<h1`.
- [ ] **Step 4:** Run `npm test && npm run build && grep -c '<h1' dist/index.html`. Expected: PASS, and the count is 1.
- [ ] **Step 5:** Commit `feat(stage): prerender text and lazy-load an empty WebGL2 stage after paint`.

### Task 7: Link bar and text-only section shells

**Files:**
- Create: `src/sections/LinkBar.tsx`, `Hero.tsx`, `About.tsx`, `Projects.tsx`, `ProjectCard.tsx`, `Stack.tsx`, `Contact.tsx`, `src/sections/sections.test.tsx`, `playwright.config.ts`, `e2e/responsive.spec.ts`, `e2e/anchors.spec.ts`, `e2e/no-js.spec.ts`, `e2e/no-webgl.spec.ts`, `e2e/reduced-motion.spec.ts`, `e2e/a11y.spec.ts`, `e2e/load-order.spec.ts`
- Modify: `src/App.tsx`

These are semantic, readable shells laid out per DESIGN 4.1 and 4.2; later features add the 3D and the polish. Section ids: `hero`, `about`, `projects`, `stack`, `contact`.

- [ ] **Step 1: Failing unit tests** `sections.test.tsx`: the link bar has links named GitHub, LinkedIn and Email with the hrefs from `content.links` (accessible names hold on phones, where they become 24px icons with screen-reader text); there are exactly four h2s with `content.sections` text; each project card shows its decision choice and reason, and every tag; the stack renders five groups as lists.
- [ ] **Step 2: Failing e2e tests.** `playwright.config.ts` runs against `npm run preview` with three projects: `chromium` (launch args `--enable-unsafe-swiftshader`, `--use-angle=swiftshader`), `no-webgl` (`--disable-webgl`, `--disable-3d-apis`, runs only `no-webgl.spec.ts`), `reduced` (`reducedMotion: 'reduce'`, runs only `reduced-motion.spec.ts`).
  - `responsive`: at widths 360, 768, 1280, 2560, `document.documentElement.scrollWidth === innerWidth`; attaches a full-page screenshot.
  - `anchors`: click the scroll cue; the `#about` h2's `getBoundingClientRect().top` is greater than the link bar's `bottom`.
  - `no-js` (`javaScriptEnabled: false`): h1 "Imad", the role line and all four h2s are visible.
  - `no-webgl`: no `canvas` element; all section text present; no console errors.
  - `reduced-motion`: no `canvas` element; all section text present.
  - `a11y`: `AxeBuilder` finds zero `serious` or `critical` violations; tabbing from the top reaches each link bar link in order, and every focused element has a computed `outline-style` other than `none`.
  - `load-order`: the resource entry whose name matches `/Stage-.*\.js/` has `startTime` at or after the `first-contentful-paint` entry's `startTime`, and `dist/index.html` contains no reference to the Stage chunk.
- [ ] **Step 3:** Run `npm test` and `npm run build && npx playwright install chromium && npm run test:e2e`. Expected: FAIL.
- [ ] **Step 4:** Implement the components, reading every string from `content`. The link bar gains its `bg` scrim through a `data-scrolled` attribute toggled only when `scrollY` crosses 80px. Phone link bar: icon links with a 44px hit area.
- [ ] **Step 5:** Run both. Expected: PASS.
- [ ] **Step 6:** Commit `feat(sections): add link bar and text-first section shells with e2e checks`.

### Task 8: Quality-gate scripts

**Files:**
- Create: `scripts/check-bundle.ts`, `scripts/privacy-check.ts`, `scripts/check-copy.ts`, a `.test.ts` beside each, `.env.example` (`PRIVACY_DENYLIST=`)

**Interfaces:**
- Produces:

```ts
// check-bundle.ts
export type Manifest = Record<string, { file: string; imports?: string[]; dynamicImports?: string[]; isEntry?: boolean }>;
export function initialChunkFiles(manifest: Manifest): string[];   // entry plus static imports, recursively
export const LIMIT_BYTES = 500 * 1024;
// privacy-check.ts
export type Finding = { rule: 'phone' | 'postcode' | 'dob' | 'denylist'; match: string; where: string };
export function scanText(text: string, where: string, denylist: readonly string[]): Finding[];
export function denylistFromEnv(env: NodeJS.ProcessEnv): { list: string[]; error?: string };
// check-copy.ts
export function findHardcodedCopy(tsxSource: string): string[];
export function findScenesOutside(files: readonly { path: string; source: string }[]): string[];
```

- [ ] **Step 1: Failing tests.**
  - bundle: entry importing `a`, `a` importing `b`, entry dynamically importing `c` gives `[entry, a, b]` without `c`.
  - privacy: `+44 7700 900123` and `07700 900123` are `phone`; `SW1A 1AA` is `postcode`; `03/04/2007` is `dob`; "Imad", "19", "UK" and `#e84773` give no findings; deny-list matching ignores case and matches whole words only; **fails in CI without a deny-list**: `denylistFromEnv({ CI: 'true' })` returns an `error`; locally with no list it returns an empty list and a warning, not an error.
  - copy: `<p>Hello there</p>` and `aria-label="Open menu"` are flagged; `<p>{content.hook}</p>` and `className="text-body"` are not; a file outside `src/scenes/` that contains `<Canvas` or `useFrame(` is reported.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement the cores, then each CLI under `if (import.meta.main)`. The bundle CLI gzips each initial file from `dist/` and fails over the limit, printing the total. The privacy CLI reads `.env.local` if present, scans text files under `src/`, `public/`, `dist/` and the output of `git log --format=%an%n%ae%n%cn%n%ce%n%B`, scans images as Latin-1 bytes for deny-list words (this catches EXIF text), prints findings without echoing deny-list words, and exits 1 on any finding. The copy CLI scans `src/sections/*.tsx` and all of `src/`.
- [ ] **Step 4:** Run tests, then `npm run build && npm run check:bundle && npm run check:copy && npm run check:privacy`. Expected: all PASS; the bundle total printed is under 500 KB.
- [ ] **Step 5:** Commit `feat(ci): add bundle, privacy and copy gates`.

### Task 9: CI workflow, Lighthouse and Dependabot

**Files:**
- Create: `.github/workflows/ci.yml`, `lighthouserc.json`, `.github/dependabot.yml`

Action pins (re-check with `gh api repos/<owner>/<repo>/commits/<tag> --jq .sha` and the 7-day rule at write time):

| Action | Tag | SHA |
| --- | --- | --- |
| actions/checkout | v7.0.1 | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| actions/setup-node | newest release at least 7 days old | look up |
| actions/upload-artifact | v7.0.2 | `cf430e030ddbb5b0abf93d22962f4752f3646cd9` |
| treosh/lighthouse-ci-action | 12.6.2 | `3e7e23fb74242897f95c0ba9cabad3d0227b9b18` |
| gitleaks/gitleaks-action | v3.0.0 | `e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e` |
| hashicorp/setup-terraform | v4.0.1 | `dfe3c3f87815947d99a8997f908cb6525fc44e9e` |

- [ ] **Step 1:** `ci.yml`, `on: pull_request` and `push: branches: [main]`, top-level `permissions: contents: read`, `concurrency` cancelling stale PR runs. Job `checks` (Node from `.nvmrc`, `npm ci`), steps in DESIGN 10.3 order: typecheck, lint, test, build, check:bundle, Lighthouse (`configPath: ./lighthouserc.json`, `uploadArtifacts: true`, never `temporaryPublicStorage`), `npx playwright install --with-deps chromium` then test:e2e with the report uploaded as an artifact, check:privacy with `PRIVACY_DENYLIST: ${{ secrets.PRIVACY_DENYLIST }}`, check:copy, `npm audit --audit-level=high`, gitleaks (`fetch-depth: 0`). Job `infra`: `terraform fmt -check -recursive`, `terraform init -backend=false`, `terraform validate` in `infra/`.
- [ ] **Step 2:** `lighthouserc.json`: `staticDistDir: ./dist`, 3 runs, default mobile preset with simulated 4G; assertions `categories:accessibility >= 0.9`, `largest-contentful-paint <= 2000`, `cumulative-layout-shift <= 0.1`, all at `error`.
- [ ] **Step 3:** `dependabot.yml`: `npm` and `github-actions`, weekly, grouped minor and patch updates.
- [ ] **Step 4:** Check locally: `grep -nE 'uses: [^@]+@[^0-9a-f]' .github/workflows/*.yml` prints nothing (every `uses:` is a SHA), and `grep -n pull_request_target .github -r` prints nothing.
- [ ] **Step 5:** Commit `ci: add CI with type, lint, test, build, bundle, Lighthouse, e2e, privacy, audit and secret scans`, push, open the draft PR, and watch the first run.

### Task 10: Terraform and deploy workflow

**Files:**
- Create: `infra/versions.tf`, `infra/backend.tf`, `infra/main.tf`, `infra/iam.tf`, `infra/budget.tf`, `infra/variables.tf`, `infra/outputs.tf`, `infra/.terraform.lock.hcl`, `infra/backend.hcl.example`, `infra/README.md`, `.github/workflows/deploy.yml`

- [ ] **Step 1:** `versions.tf`: `required_version = ">= 1.10"`, AWS provider pinned to the newest release at least 7 days old, plus an aliased `us-east-1` provider. `backend.tf`: partial `s3` backend with `key = "portfolio/terraform.tfstate"`, `use_lockfile = true`, `encrypt = true`; bucket and region come from the git-ignored `backend.hcl`.
- [ ] **Step 2:** `main.tf`: private bucket with all public access blocked, `BucketOwnerEnforced`, SSE-S3 and versioning; Origin Access Control (`sigv4`, always); bucket policy allowing only `cloudfront.amazonaws.com` with `AWS:SourceArn` equal to the distribution; distribution with `default_root_object = "index.html"`, `redirect-to-https`, HTTP/2 and HTTP/3, `PriceClass_100`, the managed `CachingOptimized` policy, and a response headers policy carrying exactly the four headers and the CSP string from DESIGN 9.
- [ ] **Step 3:** `iam.tf`: `data "aws_iam_openid_connect_provider"` for `token.actions.githubusercontent.com` (made by hand); role trusted only for `sub = "repo:imadk07/portfolio:ref:refs/heads/main"` and `aud = "sts.amazonaws.com"`; inline policy allowing `s3:ListBucket` on the bucket, `s3:PutObject` and `s3:DeleteObject` on its objects, and `cloudfront:CreateInvalidation` on the distribution, nothing else. `budget.tf`: a $1 monthly cost budget emailing `var.budget_email` (default `0x3mad.ai@gmail.com`) at 80% actual and 100% forecast. Outputs: bucket name, distribution id, distribution domain, role ARN.
- [ ] **Step 4:** Validate: `terraform -chdir=infra init -backend=false && terraform -chdir=infra validate && terraform fmt -check -recursive infra`. Expected: "Success! The configuration is valid." Commit the generated `.terraform.lock.hcl`.
- [ ] **Step 5:** `deploy.yml`: on push to `main` and `workflow_dispatch`; job-level `if: vars.AWS_ROLE_ARN != ''`; permissions `id-token: write`, `contents: read`; steps: checkout, Node, `npm ci`, build, `aws-actions/configure-aws-credentials` pinned by SHA with `role-to-assume: ${{ vars.AWS_ROLE_ARN }}`, `aws s3 sync dist s3://$S3_BUCKET --delete` with `public, max-age=31536000, immutable` for `assets/` and `no-cache` for `index.html`, an invalidation of `/*`, then the N10 smoke test: `curl -sSI https://$SITE_DOMAIN/` shows 200 and all four security headers, and `curl -sI http://$SITE_DOMAIN/` shows a 301 to HTTPS.
- [ ] **Step 6:** `infra/README.md`: the one-time manual steps (state bucket, OIDC provider, `terraform apply`, setting `AWS_ROLE_ARN`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID` and `SITE_DOMAIN` as repository variables) with the exact commands.
- [ ] **Step 7:** Commit `feat(infra): add Terraform for S3, CloudFront, OIDC deploy role and budget, plus deploy workflow`.

### Task 11: `verify-portfolio` skill, milestone and merge

**Files:**
- Create: `.claude/skills/verify-portfolio/SKILL.md`, `docs/perf-log.md`, `docs/milestones/foundation/` screenshots
- Modify: `.claude/launch.json` (add a `preview` configuration on port 4173)

- [ ] **Step 1:** Use the installed `create-verification-skill` to write `verify-portfolio`: build, preview, run `check:all` and the e2e suite, take screenshots at 1280 and 360 px with `webapp-testing`, log fps to `docs/perf-log.md`.
- [ ] **Step 2:** Run it. Save `hero`, `about`, `projects`, `stack` and `contact` screenshots at 1280 and 360 px into `docs/milestones/foundation/`, look at every one, and record the frame rate of the empty stage in `docs/perf-log.md`.
- [ ] **Step 3:** Dispatch `supervisor` and `security-auditor` on the branch. Fix every `CHANGES` finding, one commit each, until both say `APPROVE`.
- [ ] **Step 4:** Mark the PR ready. When CI is green, apply branch protection on `main` (required checks `checks` and `infra`, `required_linear_history`, no force pushes, no deletions, enforced for admins) with `gh api -X PUT repos/imadk07/portfolio/branches/main/protection`, then `gh pr merge --squash` with the title `feat: foundation scaffold, content, theme, CI and infra`.
- [ ] **Step 5:** Confirm the `main` run is green, and show Imad the screenshots for review.
