# Portfolio Website: Requirements

Signed off 8 December 2026 by Imad. Phase 1 of the SDLC (requirements). Revised 8 December 2026 with A1 to A11, R5 to R7 and D6 to D16, derived from Imad's visual system prompt; approved by Imad on 8 December 2026 together with docs/DESIGN.md revision 2.

## Purpose and goals

The site proves that Imad builds real ML and AI systems, and uses 3D animation to make that proof memorable. A visitor should leave knowing what he builds, how he thinks, and how to reach him.

**Primary audience:** hiring managers and engineers screening for applied ML and AI engineering roles. They scan quickly and look for evidence of judgement: problem framing, data work, metric choice, trade-offs.

**Secondary audience:** engineers and anyone sent the link from a CV or a profile. Recruiters are not a target.

**Goals**

- G1: In under 10 seconds, a visitor knows the name, the role (applied ML and AI engineer) and the hook.
- G2: In under 2 minutes, a visitor has seen at least 2 real projects and why the key decisions were made.
- G3: The 3D work signals craft, and each visual explains a real ML concept rather than generic "AI" decoration.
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
| P3 Work | What he does: builds AI and automation solutions on enterprise systems as an apprentice engineer | Employer or client names |
| P4 Location | UK | Town, address |
| P5 Contact | Links to GitHub and email | Phone number |
| P6 Projects | Generic descriptions of work projects | Internal data, screenshots or company systems |

## Sections and content

The page has 5 sections in this order: Hero, About, Projects, Stack, Contact. Projects sits before Stack because evidence matters more to the audience than a list of tools.

| ID | Section | Must contain | Priority |
| --- | --- | --- | --- |
| S1 | Hero | "Imad", the line "Applied ML and AI engineer", one sentence hook, a scroll cue, the main 3D scene | Must |
| S2 | About | 3 to 4 sentences: 19, self-taught, apprentice engineer building AI and automation on enterprise systems, aiming at applied ML in production | Must |
| S3 | Projects | 2 to 4 project cards. Each card: problem, approach, key decision and why, result or metric, stack tags, GitHub link | Must |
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
- C2: Each project card states one decision and the reason for it, in one or two sentences.
- C3: All copy lives in one data file and is plain text, so it can be edited without touching components.

## 3D and animation

Every 3D visual must show a real ML concept that Imad understands, not generic "AI" decoration. Requirements say what each visual must do; the design phase decides how it looks.

| ID | Where | Requirement | Concept shown | Priority |
| --- | --- | --- | --- | --- |
| A1 | Hero | A trained MLP (real weights from a toy 2D dataset) that runs a forward pass on the pointer position each frame, lights nodes by activation, sends a pulse on click and boots up node by node on first load | Forward pass through an MLP | Must |
| A2 | Whole page | One scroll-driven 3D world, a night-time model factory: each section is a station, and scroll moves the camera from station to station, snapping between them. Particles appear where they carry data (the hero network, the intake data) and react to the pointer (changed by D24) | Visual continuity | Must |
| A3 | Projects | A loss surface with at least two minima; a click drops a ball that descends by real gradient descent and leaves a trail; a learning-rate slider shows overshoot and divergence; momentum toggle optional | Gradient descent | Must |
| A4 | Between Projects and Stack | Real attention weights from a small open model for one fixed sentence, stepped through by scroll: tokens, Q K V, scores, scaling, softmax, weighted sum, then heads fanning out; hovering a token highlights its row | Transformer attention | Must |
| A5 | Stack | One chrome token mesh instanced per tool; the group tilts toward the pointer; pointing at a token draws lines to the tools used with it most; tokens can be dragged and spring back | Tools used together | Should |
| A6 | Whole page | Custom cursor: a dot in a ring with magnetic, "drag" and "view" states; desktop pointers only; off for touch and reduced motion | UI feedback | Must |
| A7 | Projects | Opening a project slides a case-study panel over the world, which dims and pauses rendering underneath (changed by D24) | UI feedback | Should |
| A8 | Cards | Small hover and reveal animations on project cards and links | UI feedback | Should |
| A9 | Whole page | Sound effects only, no music or ambient track: short UI and station feedback sounds, muted until the visitor turns them on (changed by D25) | Feedback | Should |
| A10 | Whole page | An easter egg key combination | Delight | Could |
| A11 | Attention block | A toggle that shows grouped-query attention, where heads share keys and values | Grouped-query attention | Should |

**Animation rules**

- R1: Text must stay readable over any 3D scene (contrast checked).
- R2: No animation blocks reading. Content appears within 1 second of a section entering view.
- R3: Scenes are built from code (geometry, particles, shaders) and from committed headless Blender scripts under R5 and R7 (changed by D13 and D24). The factory world is modelled in Blender with its lighting baked.
- R4: Each 3D concept gets one plain-language caption, so non-ML visitors still understand it.
- R5: Blender assets come only from committed Python scripts run headless; each model file is at most 300 KB and all models together at most 1.5 MB; baked textures total at most 2 MB and load after the hero; no models, textures, HDRIs or add-ons are downloaded (changed by D24).
- R6: Build order (changed by D24): the look and lighting, the world blockout, the Blender world and bake, the hero station, the training bay, the model core, quality control, the toolroom and intake, then panels, clickable stations, the cursor and sound, then resilience and release.
- R7: Anything that shows maths or data is generated in code from real computations; Blender is used only where hand-shaped geometry looks clearly better.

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
| N10 | Hosting | Static hosting with HTTPS on Vercel or on S3 with CloudFront (chosen in design); custom domain optional | Live URL |
| N11 | Maintainability | Content in one data file; each 3D scene in its own component | Code review |

## Acceptance criteria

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
| D3 | Location shown as "UK" |
| D4 | v1 deadline: live at a public URL by 31 January 2027 |
| D5 | Hosting: Vercel or S3 with CloudFront, chosen in design; no domain name yet |
| D6 | Visual direction A, Portrait: palette from Imad's GitHub avatar, serif name, avatar in a crimson ring linking to GitHub |
| D7 | Overrides C1 and the learning labels in S4: every Stack tool is listed as one Imad uses; S6 is dropped from v1 |
| D8 | P1 covers the site and the repo; the contact email is the surname-free 0x3mad.ai@gmail.com (contact links changed by D17) |
| D9 | Hosting: S3 plus CloudFront with Terraform on Imad's AWS account (settles D5) |
| D10 | Stack shown as 3D tool tokens with co-usage lines (now A5) |
| D11 | Look: dark studio, glass and chrome, Lightformer lighting, at most 2 transmission objects, AgX tone mapping, materials set in code |
| D12 | One GPGPU particle system for the whole page: 65,536 particles on desktop, 16,384 on phones; WebGL2 for v1 |
| D13 | Blender for the hero core, stack token, case-study portal and optional plinth only, from headless scripts; Blender MCP not used |
| D14 | Interactions run real ML: trained MLP weights, real gradient descent, real attention from SmolLM2-135M |
| D15 | Selective bloom and light grain, lowered or off on phones |
| D16 | The custom cursor is a Must (A6) |
| D17 | 8 December 2026: LinkedIn is removed from the site and the docs. The contact links are GitHub and email (0x3mad.ai@gmail.com) only. This changes G4, P5, S5, N9 and D8 |
| D18 | 8 December 2026: the N3 load budget is Lighthouse mobile LCP of 2.5 s or less, Google's published "good" threshold (web.dev/articles/lcp), instead of 2 s. The hero serif stays preloaded with font-display: swap |
| D19 | 8 December 2026: tests only where they protect something real: the ML maths golden tests, one e2e smoke file, one accessibility check, the bundle, privacy and copy gates, and Lighthouse. No unit tests for basic things such as token values, content shape or a component rendering a string |
| D20 | 12 December 2026: Antumbra (PR0, Imad's public repo) is added as the first project card, so S3 has 3 cards. OpenTelemetry is added to the stack under AI engineering and agents |
| D21 | 12 December 2026: Imad approved the Blender models (hero core and token, previews in `docs/previews/`) and the glass look, including the additions beyond DESIGN 5.3 rev 2: the glow card behind the ring, the front softbox, phone glass at IOR 1.7 with clearcoat, and chromatic aberration on High only. DESIGN 5.3 now describes the approved look |
| D22 | 12 December 2026: no in-progress wording anywhere on the site. Project cards show no status line, and a card has a Result row only when there is a real result; PR1 and PR2 show none for now. No metrics are invented |
| D23 | 12 December 2026: a camera shot list (dolly, orbit, crane, low-angle push, wide reveal and lens changes, one distinct move per section) was proposed for the page-with-3D design. It was not adopted on its own; its moves became the moves between stations in D24 |
| D24 | 13 December 2026: Imad chose the model factory (`docs/REDESIGN-world.md`, option A). The site becomes one scroll-driven 3D world: a night-time production line on a floating platform with seven stations. Control room (S1 Hero), intake (S2 About), quality control (the Antumbra card), training bay (the other project cards and A3), model core (A4), toolroom (S4 Stack) and shipping dock (S5 Contact). The world is modelled in Blender with baked lighting on unlit materials; only the glass ring, the model core and the chrome tools keep real-time materials. Scroll moves the camera between stations and snaps in the travel between them, never mid-text. Every station is clickable, with a keyboard list of the same links. Budgets: models 1.5 MB, each file 300 KB, baked textures 2 MB after the hero. Unchanged: all copy in content.ts, text before 3D, the no-WebGL and reduced-motion fallbacks (now a still per station), the real ML data, the CI gates, the frame-rate targets in N1 and the approved ring and token look (D21). Open with Imad at the time: KTX-Software for KTX2 textures and whether sound becomes a Should; both settled on 13 December 2026 (D25 and D26) |
| D25 | 13 December 2026: sound (A9) becomes a Should, as sound effects only, with no music and no ambient track. Every sound is synthesised at run time with the Web Audio API, so no audio files are downloaded or shipped. The set is a soft UI click, a hover tick on stations, a whoosh on camera moves between stations, a chime when the A1 pulse reaches the ring, a ball roll on the loss surface, a scanner beep at the Antumbra gate and a light metallic clink on the chrome tools. Each is quiet and under 400 ms, except the whoosh. It starts muted, a visible toggle in the link bar remembers the choice in localStorage, nothing plays before the visitor interacts, and with reduced motion the whoosh is skipped. Any generated audio stays under 150 KB in total |
| D26 | 13 December 2026: baked textures are KTX2, made by gltf-transform with KTX-Software 4.4.2 (installed on Imad's Mac from the official Khronos installer, signature, notarisation and checksum checked). ETC1S for the baked colour and lighting atlases, UASTC where sharper detail is needed. The Basis transcoder is served from the site, as the meshopt decoder is, so there are no off-site requests. The compressed outputs are committed, and CI only verifies them: KTX2 header, size budget and a match with the committed source hash. CI does not install KTX-Software |
