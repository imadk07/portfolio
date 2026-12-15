# Portfolio build plan: stack, structure and how to keep it easy to change

Approved by Imad on 13 December 2026. It replaces the factory plan and builds on the six-stop ML world he chose.

Revised by D29, 13 December 2026: every stop's subject is modelled in Blender and no ML runs in the browser. Changed: goals 1 and 3, the stack table, section 3, the folder tree, rule 7, guide 8 and the order of work.

## 1. Goals for the codebase

1. **Adding a project takes one file.** Write one file, run the site, and the project appears as a card, in the next free slot of the loss terrain, and as its own page. No 3D code to touch and no Blender rerun, up to 8 projects.
2. **A person can change it without AI.** Plain folder names, one job per file, settings in data files rather than buried in code, comments that explain why, and a short guide for every common change.
3. **The 3D is data-driven.** Positions, camera moves and colours live in data files, and project slots are named empties in the terrain model. The code reads them.

## 2. Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router), exported as a static site (`output: 'export'`) | Pages come from files, so each project gets its own page automatically. It builds plain HTML, so the text shows before any 3D and the site stays cheap to host. It replaces the hand-written prerender script the site uses today, which is one less thing to maintain. It's also already on your CV. |
| UI | **React 19, TypeScript** (strict) | Same as now. |
| Project content | **MDX**, one file per project, with a short settings block at the top, checked by **Zod** | You write a project like a document. If a field is missing or misspelt, the build stops with a plain message saying which file and which field. |
| 3D | **three.js** with **React Three Fiber 9** and **drei 10** | Same as now. R3F lets each stop be an ordinary React component. |
| Effects | **@react-three/postprocessing** | Bloom, grain and tone mapping, as approved. |
| Scroll and motion | **GSAP** with **ScrollTrigger** | Scroll steps the camera between stops. GSAP is free, including its plugins. |
| Styling | **Tailwind CSS 4** | Colours and type live in one theme file. |
| ML data | Removed by D29 | No ML runs in the browser, and `scripts/ml/` and `lib/ml/` are deleted. |
| 3D assets | **Blender** models every stop (network, clusters, tracks, terrain, constellation, plinths), run headless from Python scripts; **gltf-transform** and **KTX-Software** for compression | One command rebuilds every model and texture. Only the data-stream particles are a code shader. |
| Sound | **Web Audio**, every sound made in code | No audio files. |
| Quality | **oxlint**, **Prettier**, **Vitest** (project file checks and gate scripts), **Playwright** (one smoke test), **Lighthouse CI** | Formatting is automatic, so the code always looks the same. |
| Hosting, at the end | **S3 and CloudFront**, with your own domain | A static export fits it exactly. |

**Versions.** The project pins exact versions and only installs releases that are at least 7 days old, so Next.js 16.5.1, which came out today, waits a week.

**Why not stay on Vite?** Vite works, but every project page, the share tags and the prerendering would stay as custom code that you'd have to understand and maintain. Next.js does all three out of the box, and it's the framework most people would expect to find. Switching now costs about one branch, because only the foundation is built. Later it would cost far more.

## 3. How projects work

Every project is one file in `content/projects/`, for example `content/projects/antumbra.mdx`:

```mdx
---
title: "Antumbra: code coverage for AI agents"
summary: "Shows which production behaviours no eval ever tests."
order: 1
featured: true
tags: [Python, OpenTelemetry, AI agents, evaluation harnesses, GitHub Actions]
github: https://github.com/imadk07/antumbra
problem: "Eval suites test what someone imagined..."
approach: "Antumbra reads the OpenTelemetry traces..."
decision: "Report coverage with a confidence interval..."
decisionWhy: "30 covered runs out of 30 is roughly 89 to 100%..."
result: "Two validation studies so far..."
scene: trace-graph
---

Optional longer write-up goes here, in plain Markdown. It becomes the
project's own page at /projects/antumbra.
```

From that one file the site builds:

- **A card** in the Projects section, sorted by `order`.
- **A place in the loss terrain.** The terrain is modelled in Blender with 8 project marker slots in its valleys, exported as named empties in the glb (`ProjectSlot_1` to `ProjectSlot_8`). Each project fills the next slot by `order`, with its title floating above it, so a new project needs no Blender rerun. Past 8 projects, raise the slot count in the terrain script and rebuild the models. Clicking a project's slot flies the camera to it and opens the project.
- **Its own page** at `/projects/<file name>`, with the write-up, for sharing a single project.
- **An optional stop of its own.** `scene: trace-graph` gives Antumbra its trace-graph stop. A project with no `scene` just gets its slot. A new custom scene is the one change that needs 3D code, and the guide says exactly where it goes.

**Fields that are optional:** `result`, `github`, `scene`, `featured` and the write-up. Leave out what isn't ready; nothing shows as "in progress".

The other content is just as simple:

- `content/profile.ts`: name, role, hook, About text, links and the "open to" line.
- `content/stack.ts`: your tools, in groups. Each item has a readable label and can have a dedicated Blender logo (D30).

## 4. Folder structure

```
app/                     pages (Next.js)
  page.tsx               the home page: sections plus the 3D world
  projects/[slug]/       one page per project, generated
  layout.tsx             fonts, theme, share tags
components/              normal page UI: cards, link bar, sound toggle
world/                   everything 3D
  World.tsx              the canvas, lighting and effects
  camera/                the camera rig and scroll stepping
  stops/                 one folder per stop
    input/  embedding/  trace-graph/  loss-landscape/  constellation/  output/
  stations.ts            positions and camera moves for every stop (numbers only)
  quality.ts             the low, medium and high settings
content/                 everything you edit to change what the site says
  profile.ts  stack.ts  projects/*.mdx
lib/                     plain helpers: content loading and checks
styles/theme.css         colours, fonts, spacing
public/                  models, textures, avatar
scripts/
  blender/               Python: builds the models
  assets.sh              rebuilds and compresses every model and texture
  checks/                the bundle, privacy and copy checks
docs/
  HOW-TO.md              step-by-step guides (see section 6)
  ARCHITECTURE.md        a one-page tour of how the parts connect
  decisions/             short records of the big decisions
```

## 5. Code rules

1. **One job per file.** About 150 lines at most for a component. A stop's folder holds its component, its shader if any, and nothing else.
2. **Numbers live in data files.** Camera positions, colours, timings and quality levels go in `stations.ts`, `quality.ts` and `theme.css`, with a comment on each. No unexplained numbers inside components.
3. **Plain names.** `LossLandscape`, not `A3`. The requirement IDs stay in the docs, not in code.
4. **Comments say why, not what.** Every file starts with one or two lines on what it's for.
5. **No clever abstractions.** No custom state library, no generic plugin system. Each stop is a normal component that reads the scroll and pointer state.
6. **TypeScript strict, Prettier on save, oxlint in CI.**
7. **Tests only where they protect something real:** the project file checks, and one browser smoke test.
8. **AI process files out of the way.** The agent definitions and long AI plans move to `docs/archive/`, so the repo reads like a normal project.

## 6. Guides in docs/HOW-TO.md

Each one is a short numbered list a person can follow:

1. Add a project
2. Edit or remove a project
3. Change your About text, role or links
4. Add or remove a tool in the stack
5. Change colours or fonts
6. Move a stop or adjust a camera move
7. Rebuild the 3D models and textures
8. Rebuild one stop's Blender model
9. Run the site locally, run the checks, and deploy

## 7. Order of work

Approved 15 December 2026 (D31). Phase numbers below are the development order. The six stops keep their existing anchors.

| Phase | Milestone | Review criteria |
| --- | --- | --- |
| 0 | Foundation, Next.js, MDX | Complete. Static export and individual project pages work. |
| 1 | Blockout | Review all five transitions, network visibility, scene inspection, reading views and fallbacks on desktop and phone. Pause for layout approval. |
| 2 | Hero | Frame the portrait and ring, light the Blender network in sequence, then follow a pulse into the data stream. |
| 3 | About | Anchor details from the profile to embedding clusters. Keep a short introduction readable. |
| 4 | Antumbra | Inspect covered and uncovered trace paths. Link the summary to the case study. |
| 5 | Projects | Place MDX projects by order in eight terrain slots. Compare results in cards and open full pages. |
| 6 | Stack | Prototype JS, TypeScript and React in Blender, then expand to five groups. Test labels, project links and list access. |
| 7 | Contact | Pull back to the full loop. Keep GitHub and email directly actionable. |
| 8 | Cinematic polish | Balance motion, lighting, particles and opt-in sound across the journey. |
| 9 | Optimisation | Verify asset budgets, accessibility, real-device performance, fallbacks and production checks. |
| 10 | Deployment | Deferred until release approval. Configure S3, CloudFront, domain and cost controls. |

For each environment, plan the framing and content, build from committed Blender scripts, then present renders for approval. Optimise approved assets, integrate interactions and refresh fallback images. Test keyboard, touch, scroll and reduced motion. Update the guides and progress record, then present the milestone before advancing.
