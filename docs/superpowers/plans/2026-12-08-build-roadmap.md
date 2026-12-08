# Portfolio build roadmap

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement each feature plan task by task. Each feature below gets its own detailed plan, written with superpowers:writing-plans when that feature starts. The first one is `2026-12-08-feat-foundation.md`.

**Goal:** Take the approved design (`docs/DESIGN.md`, revision 2) to a live site on S3 plus CloudFront by 31 January 2027, one reviewed feature branch at a time.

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
- **Model download:** `scripts/attention/extract.py` runs only after Imad says go.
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
| 0 | `feat/foundation` | Scaffold with exact pins, `content.ts` with all copy (DESIGN 7.4), theme tokens (3.1 to 3.4), fonts, link bar, text-only section shells S1 to S5, `scrollState`, `pointerState`, empty lazy `Stage`, WebGL and reduced-motion gate, quality-gate scripts, CI, deploy workflow, Terraform in `infra/`, agents, `verify-portfolio` skill | none |
| 1 | `feat/look` | Lightformer studio, chrome and glass presets, `Effects.tsx`, quality store (N2 unit test), Blender pipeline, hero core and token models with previews shown to Imad | `feat/ml-data` |
| 1b | `feat/ml-data` | `scripts/mlp/train.py`, `scripts/attention/extract.py` (download waits for Imad), committed JSON, `src/ml/` with golden tests | `feat/look` |
| 2 | `feat/particles-hero` | GPGPU simulation behind `simulation.ts`, shape 1, A1 network, hero section with portrait and ring, boot sequence, first camera rig | none |
| 3 | `feat/loss-surface` | A3 surface, ball, trail, learning-rate slider, shape 2, Projects section and cards (no hover polish) | `feat/attention`, `feat/cursor` |
| 4 | `feat/attention` | A4 seven stages, attention band, shape 3, plinth | `feat/loss-surface`, `feat/cursor` |
| 5 | `feat/cursor` | A6 cursor and its Playwright checks | `feat/loss-surface`, `feat/attention` |
| 6 | `feat/sections` | S2, S4 semantic list, S5, N9 tags and `og.png`, token layout function and shape 4 | none |
| 7 | `feat/choreography` | Camera path, blends between all four shapes, SplitText headings | none |
| 8 | `feat/stack-tokens` | A5 instanced chrome tokens, name atlas, co-usage lines, drag springs | none |
| 9 | `feat/should` | A7 portal and case studies, A8 card and link feedback, A11 grouped-query toggle | none |
| 10 | `feat/could` | A9 sound, A10 easter egg | none |
| 11 | `feat/resilience` | Quality presets tuned on real devices, stills for N5 and N6, final performance pass, release audit | none |

**Every milestone** (end of each branch): the worker uses `webapp-testing` to screenshot every section at 1280 px and 360 px, looks at them, and logs fps in `docs/perf-log.md`. The supervisor reads both before approving.

## CI/CD (DESIGN 10.3)

- **`ci.yml`**, on every pull request and every push to `main`: `tsc --noEmit`, Oxlint, Vitest, `vite build`, bundle gate, Lighthouse CI, Playwright, privacy gate, `npm audit --audit-level=high`, gitleaks. A second job runs `terraform fmt -check` and `terraform validate` on `infra/`.
- **`deploy.yml`**, on push to `main`: build, assume the AWS role through OIDC, `aws s3 sync --delete`, CloudFront invalidation, then the N10 smoke test. It skips cleanly until the repository variables `AWS_ROLE_ARN`, `S3_BUCKET` and `CLOUDFRONT_DISTRIBUTION_ID` exist, so `main` stays green before the infrastructure is applied.
- **Dependabot** for npm and GitHub Actions, weekly.
- **Branch protection on `main`:** required status checks from `ci.yml`, linear history, squash merge only, no force pushes.

## Steps that need Imad

1. Approve this roadmap and the foundation plan.
2. Confirm creating the public repo `imadk07/portfolio`.
3. Put the private deny-list (surname, town, employer and client names, comma-separated) in place yourself: `gh secret set PRIVACY_DENYLIST` for Actions, `gh secret set PRIVACY_DENYLIST --app dependabot` so Dependabot PRs pass too, and a git-ignored `.env.local` line `PRIVACY_DENYLIST=...`. Claude never sees or writes these values.
3b. Approving this plan also approves installing two tools with Homebrew, `hashicorp/tap/terraform` and `gitleaks`, so Terraform's lock file and the secret scan can run locally before CI.
4. Later, for the first deploy: create the Terraform state bucket and the GitHub OIDC provider by hand (DESIGN 9), then run `terraform apply` in `infra/` with your own AWS credentials, then set the three repository variables from its outputs.
5. Approve the hero core and token Blender previews (`feat/look`).
6. Give the go-ahead for the SmolLM2-135M download (`feat/ml-data`).
