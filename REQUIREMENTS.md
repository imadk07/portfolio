# Portfolio Website: Requirements

Signed off 8 December 2026 by Imad. Phase 1 of the SDLC (requirements). Revised 8 December 2026 with A1 to A11, R5 to R7 and D6 to D16, derived from Imad's visual system prompt; approved by Imad on 8 December 2026 together with docs/DESIGN.md revision 2.

## Purpose and goals

The site proves that Imad builds real ML and AI systems, and uses 3D animation to make that proof memorable. A visitor should leave knowing what he builds, how he thinks, and how to reach him.

**Primary audience:** hiring managers and engineers screening for applied ML and AI engineering roles. They scan quickly and look for evidence of judgement: problem framing, data work, metric choice, trade-offs.

**Secondary audience:** engineers and anyone sent the link from a CV or a profile. Recruiters are not a target.

**Goals**

- G1: In under 10 seconds, a visitor knows the name, the role (applied ML and AI engineer) and the hook.
- G2: In under 2 minutes, a visitor has seen at least 2 real projects and why the key decisions were made.
- G3: The 3D work signals craft, and each visual is themed on an ML idea rather than generic "AI" decoration.
- G4: A visitor can reach GitHub or email in one click from anywhere on the page.

**Success measure:** the site is linked from the CV, and an interviewer could pick a project from it to ask about.

## Scope

The site is a single scrolling page with 5 sections and no backend. Anything beyond that waits for version 2.

**In scope (v1)**

- One page, scroll-driven, with a 3D scene behind or alongside the content
- Static content stored in one data file (projects, stack, links), so text changes never touch 3D code
- Desktop and mobile layouts
- A reduced-motion version and a no-WebGL fallback

**Out of scope (v1)**

- Blog, CMS, login, database or contact form backend
- Multiplayer, physics engines or game-like navigation (spring-back dragging written by hand is allowed)
- Blender models beyond the scripted assets allowed by R5 (changed by D13)
- Live in-browser model inference (candidate for v2)

**Privacy rules (hard requirements)**

| Rule | Shown | Not shown |
| --- | --- | --- |
| P1 Name | First name only: Imad | Surname |
| P2 Age | 19 | Date of birth |
| P3 Work | What he does: builds AI and automation solutions on enterprise systems. About states no age, apprenticeship or self-taught claim (D33) | Employer or client names |
| P4 Location | Not shown in About since D33; the site states no location. Never a town or address | Town, address |
| P5 Contact | Links to GitHub and email | Phone number |
| P6 Projects | Generic descriptions of work projects | Internal data, screenshots or company systems |

## Sections and content

The page has 5 sections in this order: Hero, About, Projects, Stack, Contact. Projects sits before Stack because evidence matters more to the audience than a list of tools.

| ID | Section | Must contain | Priority |
| --- | --- | --- | --- |
| S1 | Hero | "Imad", the line "Applied ML and AI engineer", one sentence hook, a scroll cue, the main 3D scene | Must |
| S2 | About | a short timeless introduction plus four topics (Origins, Experience, How I learn, Direction), with no age, self-taught, apprenticeship or UK claim (D33) | Must |
| S3 | Projects | 2 to 4 project cards. Each card: title, summary, stack tags and a "Read case study" link; problem, approach, key decision and why, result and the GitHub link stay on each project's own page (D33) | Must |
| S4 | Stack | Tools grouped into ML and data, deep learning, AI engineering and agents, web and backend, cloud. Learning items labelled as such | Must |
| S5 | Contact | GitHub and email; one line on what he is open to | Must |
| S6 | Now learning | A short live list (for example PyTorch MLP, then CNN) | Could |
| S7 | CV download | PDF link with the same privacy rules applied | Could |

**Projects for S3:** 3 projects. PR0 is live; PR1 and PR2 are shown as placeholder cards in v1. The layout and card format are built now; real content replaces the placeholders when each project is finished.

| ID | Project | What makes it more than a tutorial |
| --- | --- | --- |
| PR0 | Antumbra: code coverage for AI agents (github.com/imadk07/antumbra) | Reads a team's existing OpenTelemetry traces and reports what share of production agent runs follow tool-call paths no eval covers, with a confidence interval and the biggest gaps ranked |
| PR1 | Predictive maintenance in production | Model served behind an API, alert threshold set by the cost of a missed failure versus a false alarm, drift monitoring, and a write-up of what failed |
| PR2 | Eval-driven local agent harness | A small local model with native tool calling, built test-first: an eval set is written before the agent, and every change is judged by its score |

**Content rules**

- C1: Every stack item must have been used in at least one listed project or labelled "learning".
- C2: Each project's page states one decision and the reason for it, in one or two sentences. The card itself shows only the title, summary, tags and the link to the page (D33).
- C3: All copy lives in plain content files, so it can be edited without touching components (changed by D28: `content/profile.ts`, `content/stack.ts` and one MDX file per project in `content/projects/`).

## 3D and animation

Every 3D visual is themed on an ML idea Imad understands, not generic "AI" decoration. Requirements say what each visual must do; the design phase decides how it looks.

| ID | Where | Requirement | Concept shown | Priority |
| --- | --- | --- | --- | --- |
| A1 | Hero | A network modelled in Blender: glass nodes and glowing connections. It reacts to the pointer with a hover glow, sends animated pulses into the ring, and boots up node by node on first load. It is decoration, not a real model (changed by D29) | Network pulses | Must |
| A2 | Whole page | One scroll-driven 3D world, the inside of a model: a data stream runs from input to output past five stops (Input, Embedding, Loss, Tools, Output), one per section, and scroll moves the camera along it from stop to stop, snapping between them. Most stop subjects are modelled in Blender; some are built in code where that looks better (changed by D24, D27, D29 and D33) | Forward pass | Must |
| A3 | Projects | An art-directed terrain, built in code. Each project sits in a valley along the route; a ball rolls down as decoration. There is no slider (changed by D29 and D33) | Terrain and valleys | Must |
| A4 | (dropped) | Attention weights from a small open model. Dropped by D27 | none | Out of scope |
| A5 | Stack | Explore five groups of Blender logos and labelled symbols. Select a tool by keyboard, pointer or touch to see its name and any projects tagged with it. Provide a complete list view (D30). | Tool identities and project links | Should |
| A6 | Whole page | Custom cursor: a dot in a ring with magnetic, "drag" and "view" states; desktop pointers only; off for touch and reduced motion | UI feedback | Must |
| A7 | Projects | Opening a project slides a case-study panel over the world, which dims and pauses rendering underneath (changed by D24) | UI feedback | Should |
| A8 | Cards | Small hover and reveal animations on project cards and links | UI feedback | Should |
| A9 | Whole page | Sound effects only, no music or ambient track: soft electronic ticks and blips for UI and stops, muted until the visitor turns them on (changed by D25) | Feedback | Should |
| A10 | Whole page | An easter egg key combination | Delight | Could |
| A11 | (dropped) | Grouped-query attention toggle. Dropped by D27 | none | Out of scope |

**Animation rules**

- R1: Text must stay readable over any 3D scene (contrast checked).
- R2: No animation blocks reading. Content appears within 1 second of a section entering view.
- R3: Most scenes are Blender models with baked lighting, built from committed headless Blender scripts under R5. Code builds the data-stream particles, the UI and the few subjects that look better in code: the loss terrain, the network strands and the Contact membrane (changed by D13, D24, D27, D29 and D33).
- R4: Each 3D concept gets one plain-language caption, so non-ML visitors still understand it.
- R5: Blender assets come only from committed Python scripts run headless; each model file is at most 200 KB and all models together at most 1 MB, as `scripts/checks/check-models.ts` enforces; baked textures total at most 3 MB and load after the hero; no models, textures, HDRIs or add-ons are downloaded (changed by D24 and D29).
- R6: Follow D31 and `docs/PLAN.md` section 7. Review Phase 1 before Hero, then build About, Antumbra, Projects, Stack and Contact in visitor order.
- R7: Dropped by D29. Nothing in the browser runs real ML or computes real data; every stop is art-directed in Blender.

## Non-functional requirements

Performance comes first: a slow 3D site loses visitors faster than a plain one. Each target below is testable.

| ID | Area | Requirement | How it is checked |
| --- | --- | --- | --- |
| N1 | Frame rate | At least 50 fps on a mid-range laptop, at least 30 fps on a mid-range phone | Browser performance panel, real phone |
| N2 | Adaptive quality | Quality (pixel ratio, particle count, effects) drops automatically when frame rate falls | Throttle CPU in dev tools |
| N3 | Load | Text content readable quickly on 4G: Lighthouse mobile LCP of 2.5 s or less, Google's "good" threshold (D18); 3D loads after text | Lighthouse, network throttling |
| N4 | Bundle | Initial JavaScript under 500 KB gzipped | Build output |
| N5 | Reduced motion | With reduced motion on, show a single static frame and no scroll animation | OS setting toggled |
| N6 | Fallback | Without WebGL, the page still shows all content with a static image | WebGL disabled in browser |
| N7 | Accessibility | Keyboard navigable, visible focus, text contrast at WCAG AA, images and canvas have text alternatives | Lighthouse accessibility score of 90 or more |
| N8 | Responsive | Works from 360 px wide phones to 2560 px wide screens | Dev tools device modes |
| N9 | SEO and sharing | Page title, description and a share image for link previews | Link preview check |
| N10 | Hosting | Vercel, with HTTPS and a preview URL for every pull request (D32); custom domain optional | Live URL |
| N11 | Maintainability | Content in one data file; each 3D scene in its own component | Code review |

## Acceptance criteria

- At the Stack stop, visitors can identify JavaScript, select it, read its name and return to the same view without losing their scroll position. Check at 360 and 1280 px wide.
- Every tool is reachable without hover. The grouped list works without JavaScript, with reduced motion and after a model load failure. Cards and project pages remain available for longer reading.


Version 1 is done when every Must requirement passes its check and these hold:

- [ ] All 5 Must sections (S1 to S5) are live with real content; only the 2 S3 project cards may be placeholders
- [ ] Privacy rules P1 to P6 pass a final read-through
- [ ] A1 and A2 work on desktop and on a real phone
- [ ] N1, N3, N5, N6 and N7 pass their checks
- [ ] The site is deployed at a public URL and linked from the CV

## Decisions

| ID | Decision |
| --- | --- |
| D1 | Primary audience: ML and AI engineering hiring managers. Recruiters are not a target |
| D2 | Projects: PR1 predictive maintenance in production and PR2 eval-driven local agent harness; placeholder cards in v1 |
| D3 | Location shown as "UK" (dropped from the site by D33) |
| D4 | v1 deadline: live at a public URL by 31 January 2027 |
| D5 | Hosting: Vercel or S3 with CloudFront, chosen in design; no domain name yet (settled by D9, then replaced by D32) |
| D6 | Visual direction A, Portrait: palette from Imad's GitHub avatar, serif name, avatar in a crimson ring linking to GitHub |
| D7 | Overrides C1 and the learning labels in S4: every Stack tool is listed as one Imad uses; S6 is dropped from v1 |
| D8 | P1 covers the site and the repo; the contact email is the surname-free 0x3mad.ai@gmail.com (contact links changed by D17) |
| D9 | Hosting: S3 plus CloudFront with Terraform on Imad's AWS account (settles D5; replaced by D32) |
| D10 | Stack shown as 3D tool tokens with co-usage lines (now A5) |
| D11 | Look: dark studio, glass and chrome, Lightformer lighting, at most 2 transmission objects, AgX tone mapping, materials set in code |
| D12 | One GPGPU particle system for the whole page: 65,536 particles on desktop, 16,384 on phones; WebGL2 for v1 |
| D13 | Blender for the hero core, stack token, case-study portal and optional plinth only, from headless scripts; Blender MCP not used |
| D14 | Interactions run real ML: trained MLP weights, real gradient descent, real attention from SmolLM2-135M (attention dropped by D27) (superseded by D29) |
| D15 | Selective bloom and light grain, lowered or off on phones |
| D16 | The custom cursor is a Must (A6) |
| D17 | 8 December 2026: LinkedIn is removed from the site and the docs. The contact links are GitHub and email (0x3mad.ai@gmail.com) only. This changes G4, P5, S5, N9 and D8 |
| D18 | 8 December 2026: the N3 load budget is Lighthouse mobile LCP of 2.5 s or less, Google's published "good" threshold (web.dev/articles/lcp), instead of 2 s. The hero serif stays preloaded with font-display: swap |
| D19 | 8 December 2026: tests only where they protect something real: the ML maths golden tests (removed by D29), one e2e smoke file, one accessibility check, the bundle, privacy and copy gates, and Lighthouse. No unit tests for basic things such as token values, content shape or a component rendering a string |
| D20 | 12 December 2026: Antumbra (PR0, Imad's public repo) is added as the first project card, so S3 has 3 cards. OpenTelemetry is added to the stack under AI engineering and agents |
| D21 | 12 December 2026: Imad approved the Blender models (hero core and token, previews in `docs/previews/`) and the glass look, including the additions beyond DESIGN 5.3 rev 2: the glow card behind the ring, the front softbox, phone glass at IOR 1.7 with clearcoat, and chromatic aberration on High only. DESIGN 5.3 now describes the approved look |
| D22 | 12 December 2026: no in-progress wording anywhere on the site. Project cards show no status line, and a card has a Result row only when there is a real result; PR1 and PR2 show none for now. No metrics are invented |
| D23 | 12 December 2026: a camera shot list (dolly, orbit, crane, low-angle push, wide reveal and lens changes, one distinct move per section) was proposed for the page-with-3D design. It was not adopted on its own; its moves became the moves between stations in D24 |
| D24 | 13 December 2026: the site becomes one scroll-driven 3D world. Each section is a stop, and scroll moves the camera between stops, snapping in the travel between them, never mid-text. Every stop is clickable, with a keyboard list of the same links. Budgets: models 1.5 MB, each file 300 KB, baked textures 2 MB after the hero. Unchanged: all copy in content.ts, text before 3D, the no-WebGL and reduced-motion fallbacks (now a still per stop), the real ML data, the CI gates, the frame-rate targets in N1 and the approved ring and token look (D21). First drafted as a night-time model factory with seven stations; Imad asked for a world more about machine learning and less about construction, so D27 replaced it the same day |
| D25 | 13 December 2026: sound (A9) becomes a Should, as sound effects only, with no music and no ambient track. Every sound is synthesised at run time with the Web Audio API, so no audio files are downloaded or shipped. The set, as revised by D27, is soft electronic ticks and blips with nothing mechanical: a UI tick, a hover blip on stops, a soft sweep on camera moves between stops, a chime when the A1 pulse reaches the ring, descent blips on the loss landscape, trace blips in the agent trace graph and a glassy ping on the chrome tokens (DESIGN 5.7). Each is quiet and under 400 ms, except the sweep. It starts muted, a visible toggle in the link bar remembers the choice in localStorage, nothing plays before the visitor interacts, and with reduced motion the sweep is skipped. Any generated audio stays under 150 KB in total |
| D26 | 13 December 2026: baked textures are KTX2, made by gltf-transform with KTX-Software 4.4.2 (installed on Imad's Mac from the official Khronos installer, signature, notarisation and checksum checked). ETC1S for the baked colour and lighting atlases, UASTC where sharper detail is needed. The Basis transcoder is served from the site, as the meshopt decoder is, so there are no off-site requests. The compressed outputs are committed, and CI only verifies them: KTX2 header, size budget and a match with the committed source hash. CI does not install KTX-Software |
| D27 | 13 December 2026: Imad chose "the ML focus world" over the factory. The world is the inside of a model: a dark void with fog and a faint plot grid, where a data stream of particles runs from input to output and scrolling is a forward pass. Six stops in camera order: Input (S1 Hero: the ring and portrait as the output neuron, the A1 network behind it in 3D), Embedding space (S2 About: clustered points from real data), Agent trace graph (the Antumbra card: tool-call paths, white where covered and crimson where not, on synthetic traces), Loss landscape (the other two project cards: A3), Tool constellation (S4 Stack: A5) and Output (S5 Contact: a pull back revealing the whole world as one network diagram, the stream ending in the ring). Shapes are generated from the real ML data; Blender makes only the hero pieces (the ring, plinths and bases) with baked lighting. No factory props. Imad dropped the transformer block, so A4 and A11 are out of scope and there is no attention band: `public/data/attention.json` and `scripts/attention/` are deleted (recoverable from git history), and the softmax helpers A5 still uses move to `src/ml/softmax.ts`. D25's sounds become soft electronic ticks and blips. Unchanged: Antumbra first (D20), ScrollTrigger snapping, the budgets, the fallbacks, D25 and D26. Imad approved the six-stop floor plan and camera route (DESIGN 5.0, section 6) on 13 December 2026 |
| D28 | 13 December 2026: Imad approved `docs/PLAN.md`, which is now the source of truth for the stack, folder structure, code rules and order of work, alongside `docs/DESIGN.md`. The site moves to Next.js 16 (App Router) with a static export, replacing Vite and the custom prerender script. Each project is one MDX file in `content/projects/`, checked by Zod, and generates a card, a valley in the loss landscape (A3) and its own page. Plain folders (`app/`, `components/`, `world/`, `content/`, `lib/`), code rules for a codebase a person can change without AI, `docs/HOW-TO.md` guides and `docs/ARCHITECTURE.md`. D19 gains one test area: the project file checks. AI process files move to `docs/archive/`. Packages keep the 7-day rule |
| D29 | 13 December 2026: Imad decided that everything generated from code is modelled in Blender instead: "I don't need it to be exact... I'd rather it be more visually pleasing, because this is a portfolio website." (1) Every stop's subject is art-directed in Blender, headless, from committed Python scripts, with baked lighting and KTX2: the network (glass nodes, glowing connections), the embedding clusters (orbs and shards), the Antumbra trace tracks (sweeping light tracks), the loss landscape (sculpted terrain), the constellation centrepiece around the existing chrome token, and the plinths and bases. Scripts may start from the real loss surface or the layer sizes, but accuracy is not required. (2) No ML runs in the browser. R7, the A1 forward pass, the A3 descent and learning-rate slider and the real data in A5 are dropped; the interactions are purely visual (hover glows, animated pulses through the network, the ball rolling down the terrain as decoration, tracks lighting up). `lib/ml`, `scripts/ml` and `public/data/mlp-weights.json` are removed. (3) Projects stay one file each: the terrain has 8 project marker slots in its valleys, exported as named empties `ProjectSlot_1` to `ProjectSlot_8`, and each project fills the next slot by `order`, so a new project needs no Blender rerun. Past 8 projects, raise the slot count in the terrain script and rebuild the models. (4) The data-stream particles stay a code shader, as a visual effect. (5) Baked textures may grow to 3 MB of KTX2, loaded after the hero. Everything else is unchanged. D14 is superseded, R7 is dropped and D19 loses the ML golden tests |
| D30 | 15 December 2026. Use 3D objects where their shape or position communicates information. Keep cards for summaries, comparisons and detailed reading. The Stack leads with recognisable Blender logos and labelled symbols. This replaces the repeated chrome pills and permanent side list in A5. The six stops and D29 asset budgets still apply. |
| D31 | 15 December 2026. Build the environments in visitor order after Phase 1 review. Stack is Phase 6. Present Blender renders before integration and review each completed milestone before advancing. |
| D32 | 16 December 2026: Imad chose Vercel as the host ("Vercel"), replacing S3, CloudFront, Terraform and the AWS OIDC deploy (D9). Deployment is still the final step, at launch. He signs in to Vercel with GitHub and imports `imadk07/portfolio` with the Next.js preset and the default build; `main` deploys to production and every pull request gets a preview URL. The custom domain is added in Vercel once he buys one. `output: 'export'` stays for now: it deploys to Vercel as it is, and it only needs dropping if a server feature is added later. The security headers requirement stays and is documented as a `vercel.json` headers block (or `next.config` headers), ready for launch and not built yet. Vercel is not a required check |
| D33 | 16 December 2026: decisions from the review of PR #14. (A) The loss terrain, the network strands and the Contact membrane stay built in code, so some subjects are not Blender models; the terrain has no `ProjectSlot` empties and projects sit along its route. (B) Five stops, not six: the Antumbra trace-graph stop is gone and Antumbra is one of the Projects cards. (C) Project cards stay slim (title, summary, tags, "Read case study"); the detail lives on each project page. (D) About stays timeless, with no age, self-taught, apprenticeship or UK. (E) The Geass emblem stays, credited on a `/credits` page linked from the footer (CC BY-SA 3.0, from `public/credits.txt`). (J) Model limits are 200 KB per file and 1 MB in total, as `check-models.ts` enforces. Review images are no longer committed, and tests that only checked static config or maths were dropped. Where these differ from earlier wording, D33 wins |
