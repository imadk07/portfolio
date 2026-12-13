# Portfolio build roadmap

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement each feature plan task by task. Each feature below gets its own detailed plan, written with superpowers:writing-plans when that feature starts. The first one is `2026-12-08-feat-foundation.md`.

**Goal:** Take the approved design (`docs/DESIGN.md`, revision 3) to a live site on S3 plus CloudFront by 31 January 2027, one reviewed feature branch at a time.

**Architecture:** One Vite and React page with the text in the HTML first and a single lazy-loaded R3F canvas behind it. Copy lives in `src/content.ts`. Scroll and pointer reach the 3D scene through plain mutable objects, never React state. Every feature lands on `main` through a pull request that the `supervisor` and `security-auditor` agents have reviewed and CI has passed.

**Tech stack:** Vite 8, React 19, TypeScript 7, Tailwind CSS v4, React Three Fiber 9, drei 10, three.js, GSAP 3 with `@gsap/react`, Lenis, Vitest, Playwright, Lighthouse CI, Oxlint, Terraform, GitHub Actions with OIDC.

**Spec:** `REQUIREMENTS.md` (wins on any conflict) and `docs/DESIGN.md` revision 2, approved 8 December 2026.

## Global constraints

These apply to every task in every feature plan.

- **P1 and D8:** first name "Imad" only. No surname in any file, commit message, commit author, branch name, image or image metadata. Contact email `0x3mad.ai@gmail.com`.
- **P2 to P6:** age 19, no date of birth; no employer or client names; location "UK" only; no phone number; generic project descriptions only.
- **Commit identity for this repo only:** `user.name "Imad"`, `user.email "180563319+imadk07@users.noreply.github.com"`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `test:`, `chore:`, `ci:`, `docs:`, `refactor:`, `build:`), one per passing step. Push the branch after every completed task.
- **Merges:** pull request only, squash merge, linear history, CI green, supervisor approved.
- **Dependencies:** exact versions only (`npm install --save-exact`). A package version must have been published at least 7 days before it is added. The same 7-day rule applies to GitHub Action releases, the Terraform CLI and the AWS provider. No `npx` of a package that is not in the lockfile.
- **Actions:** every third-party action pinned to a full commit SHA with the tag in a comment. Workflow `permissions:` start from `contents: read`. No `pull_request_target`.
- **Copy:** all user-facing strings in `src/content.ts`. No em dashes in copy, docs or messages shown to Imad.
- **Third-party requests:** none at run time. Fonts, models, decoders and images are self-hosted.
- **Blender:** headless only, `/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python <script>`. The Blender MCP server is never used.
- **Model download:** none. `scripts/attention/extract.py` ran once with Imad's go-ahead (8 December 2026) and was deleted by D27.
- **Tests (D19):** only the ML maths golden tests, one e2e smoke file, one accessibility check, the bundle, privacy and copy gates, and Lighthouse. No tests for basic things such as token values, content shape or a component rendering a string. Time goes into how the site looks and feels.
- **Skills:** only those already in `.claude/skills/`. Nothing new installed without asking. The project-local `verify-portfolio` skill is written by us in `feat/foundation` and is not an install.
- **Budgets:** initial JS under 500 KB gzipped (N4); each `.glb` at most 200 KB, all models at most 1 MB (R5); at most 2 transmission objects (D11).

## Where the design and the requirements disagree

`REQUIREMENTS.md` wins. Each resolution below is already applied to the branch list that follows.

| # | Design says | Requirements say | Resolution |
| --- | --- | --- | --- |
| 1 | Section 1 lists "Blender models" and physics as v1 non-goals (left over from revision 1). `CLAUDE_CODE_SETUP.md` locked decisions say the same. | R3, R5, R7 and D13 allow Blender for the hero core, token, portal and plinth, from committed headless scripts. | Blender assets stay in, under R5. Physics engines stay out; the hand-written A5 spring is allowed. |
| 2 | Section 10.2 puts A8 (card hover, a Should) in `feat/loss-surface` and A11 (grouped-query toggle, a Should) in `feat/attention`, both before the cursor. | R6: look, particles with hero, loss surface, attention, cursor, **then** the Should and Could items. | A8 and A11 move to `feat/should`, after the cursor. |
| 3 | Section 10.2 merges `feat/stack-contact` (A5, a Should, bundled with the Must sections S2, S4, S5 and N9) before `feat/choreography` (A2, a Must). | R6 puts Should items after every Must animation, and A2 is a Must. | Split it: `feat/sections` (S2, S4 list, S5, N9) merges before `feat/choreography`; `feat/stack-tokens` (A5) merges after it. The token cloud shape (particle shape 4) is built from a pure layout function in `feat/sections`, so choreography does not wait on the A5 mesh. |
| 4 | Section 10.1 says the planner "runs the build as a Workflow script". | Not covered. | Each feature runs under superpowers:subagent-driven-development. A Workflow script is only used if Imad asks for one in his own words, because it can start many agents. |

Not a conflict: the requirements put "live in-browser model inference" out of scope, but A1 itself requires a per-frame forward pass of the small trained MLP. That is in scope; only running a language model in the browser is out.

## Agents (`.claude/agents/`, written in `feat/foundation` Task 1)

| Agent | Model and tools | Job |
| --- | --- | --- |
| `planner` | All tools | Writes each feature's detailed plan with writing-plans and codebase-design, opens the worktree, dispatches workers task by task, and merges in R6 order once the supervisor approves and CI is green. |
| `supervisor` | Read, Grep, Glob, read-only Bash | Reviews a feature branch against DESIGN, the requirement IDs it covers, P1 to P6 and N1 to N11. Reads the milestone screenshots and `docs/perf-log.md`. Returns approve or a numbered list of specific fixes. Never edits. Skills: interface-review, better-interface, thermo-nuclear-code-quality-review, deslop, review-animations, web-design-guidelines. |
| `security-auditor` | Read, Grep, Glob, Bash limited to audit commands | On every PR and before release: `npm audit`, lockfile diff for new packages and their publish dates, gitleaks, the privacy gate, the CSP and headers in `infra/`, no third-party requests in the built page, and workflow hygiene (SHA pins, least-privilege `permissions:`, no `pull_request_target`). Skill: security-review. |
| feature workers | General-purpose, inside the feature worktree | One task at a time, test first, commit after each passing step. Skills: gsap-*, r3f-*, better-*, emil-design-eng, animation-performance. |

## Branches and merge order (R6)

Work may start early in a parallel worktree where files do not overlap, but merges happen strictly in this order.

| Merge | Branch | Covers | Starts alongside |
| --- | --- | --- | --- |
| 0 | `feat/foundation` | Scaffold with exact pins, `content.ts` with all copy (DESIGN 7.4), theme tokens (3.1 to 3.4), fonts, link bar, text-only section shells S1 to S5, `scrollState`, `pointerState`, empty lazy `Stage`, WebGL and reduced-motion gate, quality-gate scripts, CI, agents, `verify-portfolio` skill | none |
| 1 | `feat/look` | Lightformer studio, chrome and glass presets, `Effects.tsx`, quality store (N2 unit test), Blender pipeline, hero core and token models; a PNG preview of each model rendered to `docs/previews/` and its path given to Imad | `feat/ml-data` |
| 1b | `feat/ml-data` | `scripts/mlp/train.py`, `scripts/attention/extract.py` (download waits for Imad), committed JSON, `src/ml/` with golden tests | `feat/look` |
| 2 | `feat/world-blockout` | D24 and D27: placeholder stops and the stream as a plain line, built in code from `src/world/stations.json`; the stop camera, hold and travel zones with ScrollTrigger snapping, a hotspot per stop and a keyboard Stops list, sections placed at their stops, a still per stop for N5 and N6. Imad reviews layout and camera before any detail | none |
| 3 | `feat/world-look` | The void, fog and plot grid; the data stream as GPGPU particles (reusing the superseded particles-hero plan's simulation module); Blender plinths and bases with baked lighting and KTX2 textures (D26: KTX-Software 4.4.2, ETC1S atlases, UASTC detail, local Basis transcoder, outputs committed and verified in CI); `check-models.ts` budgets to 300 KB per file and 1.5 MB in total. Previews to Imad before export | none |
| 4 | `feat/stop-input` | Input: portrait, ring as the output neuron, A1 network in 3D behind it, boot sequence (reuses the particles-hero plan's A1 controller and anchor maths) | none |
| 5 | `feat/stop-embedding` | Embedding space: two moons and similar clusters from the A1 data generator, exported to `public/data/embedding.json` | `feat/stop-traces` |
| 6 | `feat/stop-traces` | Agent trace graph for Antumbra: tool-call tracks on synthetic traces, white where covered, crimson where not | `feat/stop-embedding` |
| 7 | `feat/stop-loss` | Loss landscape: A3 terrain, ball, trail, learning-rate slider | none |
| 8 | `feat/stop-tools-output` | Tool constellation (A5 tokens, co-usage lines) and the Output reveal | none |
| 9 | `feat/panels-cursor-sound` | A7 project panels with render pause, A8, A6 cursor, A9 sound effects (D25: soft electronic ticks and blips, synthesised, muted by default, link-bar toggle), A10 easter egg | none |
| 10 | `feat/resilience` | Phone tuning on real devices, final stills, performance pass, N9 tags and `og.png`, release audit, then hosting: Terraform in `infra/`, the CI `infra` job, `deploy.yml`, the first deploy and the domain (`deferred-infra-and-deploy.md`) | none |

**Revised 13 December 2026 (D24, D27).** Rows 2 onward replace the earlier particles-hero, loss-surface, attention, cursor, sections, choreography, stack-tokens, should and could branches. D27 replaced the factory draft with the inside of a model and dropped attention (A4, A11). The cursor (A6, a Must) is in row 9, beside the other pointer feedback. Lenis is deferred: the blockout uses ScrollTrigger on native scroll, and Lenis is added in `feat/resilience` only if the travel feels rough on real devices.

**Every milestone** (end of each branch): the worker uses `webapp-testing` to screenshot every section at 1280 px and 360 px, looks at them, and logs fps in `docs/perf-log.md`. The supervisor reads both before approving.

## CI/CD (DESIGN 10.3)

- **`ci.yml`**, on every pull request and every push to `main`: `tsc --noEmit`, Oxlint, Vitest, `vite build`, bundle gate, Lighthouse CI, Playwright, privacy gate, `npm audit --audit-level=high`, gitleaks. CI reads no secrets. The `infra` job joins in `feat/resilience`.
- **`deploy.yml`** (added in `feat/resilience`, not before): build, assume the AWS role through OIDC, `aws s3 sync --delete`, CloudFront invalidation, then the N10 smoke test.
- **Dependabot** for npm and GitHub Actions, weekly.
- **Branch protection on `main`:** the required status check from `ci.yml`, linear history, squash merge only, no force pushes.

## Steps that need Imad

Updated 8 December 2026 after Imad's changes: contact is the email `0x3mad.ai@gmail.com` plus the GitHub link (D17 removed the other social link), no deploy until the end stage, and a lighter test suite (D19).

1. Done: approved this roadmap and the foundation plan, and confirmed the public repo `imadk07/portfolio` (created). Terraform and gitleaks were installed with Homebrew.
2. Look at the site locally whenever you like: the `site` entry in `.claude/launch.json` runs the dev server at http://localhost:5173.
3. Review the foundation milestone screenshots at 1280 px and 360 px.
4. Look at the hero core and token Blender previews in `docs/previews/` (`feat/look`).
5. Done: gave the go-ahead for the SmolLM2-135M download (8 December 2026), so `feat/ml-data` may run it.
6. At the end stage (`feat/resilience`): create the Terraform state bucket and the GitHub OIDC provider by hand (DESIGN 9), run `terraform apply` in `infra/` with your own AWS credentials, then set the repository variables from its outputs.
