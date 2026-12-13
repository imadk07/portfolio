# Portfolio site: design

Phase 2 of the SDLC (design), 8 December 2026. It builds on `REQUIREMENTS.md`, which was signed off on 8 December 2026. Requirement IDs (S, A, R, N, P, C, G) refer to that file.

Status: revision 2, approved by Imad on 8 December 2026. Revision 2 adds the studio look, the GPGPU particle system, Blender assets, real-ML interactions, post-processing and the custom cursor. Changed sections: 2, 3.5, 3.6, 5, 6, 7.1, 7.2, 8, 9, 10.2 and 11.

Revision 3, 13 December 2026 (D24, revised the same day by D27): the site becomes one scroll-driven 3D world, the inside of a model, with six stops. Changed sections: 1, 2, 5 (new 5.0, with 5.1, 5.2, 5.4 and 5.6 revised), 6, 7.2, 10.2 and 11.

Revision 4, 13 December 2026 (D28): Imad approved `docs/PLAN.md`, which moves the site to Next.js 16 with a static export, makes each project one MDX file, and sets a plain folder structure and code rules. PLAN.md is the source of truth for the stack, the folder structure, the code rules and the order of work; this document keeps the visual system, the scenes and the requirement mapping. Changed sections: 5.0, 7, 8, 10.2 and 11.

Revision 5, 13 December 2026 (D29): everything that was generated from code is modelled in Blender instead, and no ML runs in the browser. Changed sections: 5 (intro, 5.0, 5.1, 5.2, 5.4 and 5.6), 7.1, 7.2, 8, 10.2 and 11.

## 1. Intent

The site proves that Imad builds real ML and AI systems: models in production, AI agents, evaluation harnesses, and AI built into existing systems. Each 3D visual is art-directed in Blender (D29). The primary readers are ML and AI engineering hiring managers. They scan fast and look for judgement, so every visual and card points back to a decision and the reason for it.

**Goals:** G1 to G4 from the requirements.

**Non-goals for v1:** blog, CMS, backend, contact form, physics engines, downloaded models or textures, live in-browser inference of a language model.

**Anti-goals.** These would count as failure even if the site works:
- 3D that looks like generic "AI" decoration
- a first screen that reads as a fan page rather than an engineer's portfolio
- text that waits on an animation
- any slip on privacy rules P1 to P6

## 2. Approaches considered

| Approach | What it is | Trade-off | Verdict |
| --- | --- | --- | --- |
| One persistent canvas, one camera path | A single fixed WebGL canvas behind the page. Every scene lives in one world, and scroll moves one camera between them. | Gives real continuity (A2), with one WebGL context, one render loop and one place for adaptive quality. Needs care so the scenes don't all render at once. | **Chosen** |
| One canvas per section | Each section mounts its own canvas when it scrolls into view. | Simple to reason about, but A2 continuity is faked with cuts. Several WebGL contexts on phones risk context loss and double memory. | Rejected |
| One GPGPU particle system plus per-scene objects (D12) | Particles carry the continuity and morph between scenes; solid objects (network, surface, tokens) appear where interaction needs them (changed by D29: particles are the data stream only, and the solid objects are Blender models). | The most memorable option and the best fit for A2, but it is the heaviest on the GPU, so it needs the quality levels in 5.6. | **Chosen in revision 2**, on top of the persistent canvas |
| Pre-rendered video or image sequences | Render the scenes offline and scrub through frames on scroll. | Cheap at run time, but heavy to download, no pointer reaction (A1), and it does not show that he can build 3D in code (R3). | Rejected |

| One scroll-driven 3D world (D24, D27) | The inside of a model: a dark void with fog and a faint plot grid, where a data stream runs past six stops, one per section. Scroll moves the camera along the stream, snapping in the travel between stops. Since D29 every stop's subject is modelled in Blender, with baked lighting. | The richest look for the GPU cost, and the stops double as navigation. | **Chosen in revision 3**; the persistent canvas stays |

Visual direction: Imad picked **Direction A, Portrait** from three mockups in `docs/mockups/`. The other two were B (Mist) and C (Signal).

## 3. Visual system

### 3.1 Colour

All colours come from Imad's GitHub avatar. They were measured from the image's pixels (night indigo makes up 46% of it) and from the red of the eye.

| Token | Hex | Role |
| --- | --- | --- |
| `--color-bg` | `#17152d` | Page background (night indigo) |
| `--color-bg-deep` | `#100d26` | Lower sections, footer |
| `--color-surface` | `#221f3d` | Project cards |
| `--color-indigo` | `#353e73` | Hero glow, ring gradient, 3D fill light |
| `--color-text` | `#ece6ee` | Body and headings |
| `--color-text-secondary` | `#cabdc4` | Role line, labels (pale highlight from the avatar) |
| `--color-text-muted` | `#a9a2b8` | Captions, status lines |
| `--color-line` | `#716d82` | Network edges, decorative rules (smoke) |
| `--color-signal` | `#e84773` | Pulses, the decision rule, portrait ring (eye crimson) |
| `--color-link` | `#f95988` | Links, focus rings (eye rose) |

Contrast ratios were computed by `docs/scripts/contrast.py` (WCAG 2.x formula):

| Pair | Ratio | Grade |
| --- | --- | --- |
| text on bg | 14.49:1 | AAA |
| text on bg-deep | 15.46:1 | AAA |
| text on surface | 12.86:1 | AAA |
| text-secondary on bg | 9.81:1 | AAA |
| text-secondary on surface | 8.70:1 | AAA |
| text-muted on bg | 7.23:1 | AAA |
| text-muted on surface | 6.42:1 | AA |
| link on bg | 5.77:1 | AA |
| link on surface | 5.12:1 | AA |
| signal on bg | 4.72:1 | AA |
| signal on surface | 4.19:1 | AA for UI and large text only |
| line on bg | 3.56:1 | UI only |
| bg on link (filled button) | 5.77:1 | AA |

Rules:
- Body text uses only `text`, `text-secondary` or `text-muted`.
- Links and the focus ring use `link`.
- `signal` is never used for small text on cards. It marks the decision rule, the ring and the 3D pulses.
- `line` is decoration only.
- Text over the 3D canvas always sits on a scrim (a gradient from `bg` at 70% opacity) or on a solid surface, so the worst-case contrast stays above 4.5:1 whatever the scene shows (R1). The CI accessibility run checks this (section 8).

### 3.2 Type

| Role | Face | Why |
| --- | --- | --- |
| Display and body | Newsreader (variable, optical-size axis, SIL Open Font License) | The mockup's regal serif came from Mac system fonts, which other devices don't have. Newsreader keeps that portrait feel, and its optical sizes stay sharp at 10rem in the hero and readable at 17px in body text. |
| Interface | Instrument Sans (variable, SIL Open Font License) | Used for role line, labels, tags and captions. It is clearly distinct from the serif and avoids the overused defaults. |

- Both fonts are self-hosted through `@fontsource-variable` packages and subset to Latin, with `font-display: swap`.
- Only the Newsreader roman is preloaded. Nothing is fetched from Google at run time.
- Fonts are CSS, not JavaScript, so they do not count against N4.

**Type scale** (major third, 1.25, from a 17px base):

| Step | Size | Use |
| --- | --- | --- |
| Hero | `clamp(4.5rem, 14vw, 10rem)`, line height 0.9 | "Imad" |
| H2 | `clamp(2.25rem, 5vw, 3.5rem)`, line height 1.1 | Section titles |
| H3 | 1.75rem, line height 1.2 | Card titles |
| Lead | 1.3rem, line height 1.55 | Hook line |
| Body | 1.0625rem, line height 1.65 (serif) | Paragraphs, card fields |
| Small | 0.9rem, line height 1.5 (sans) | Labels, tags, captions |

- Measure is capped at 60ch for body text and 30ch for the hook.
- Text is sentence case everywhere: no all-caps labels, no tracked-out eyebrows.

### 3.3 Spacing and shape

- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
  - Sections are padded `clamp(48px, 8vw, 112px)` vertically.
  - The side gutter is `clamp(24px, 5vw, 80px)`.
- **Radius:** 4px on cards (the portrait-frame feel), 999px on tags and the portrait, nothing else.
- **Shadow:** only the portrait ring glow, `0 0 60px -10px` in `signal` at 45%. Cards use a 1px border instead of a shadow.

### 3.4 Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 150ms | Hover colour and underline |
| `--dur-base` | 240ms | Card lift, tag focus |
| `--dur-reveal` | 600ms | The one reveal per section (below) |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | All UI motion |
| Camera damping | `MathUtils.damp`, lambda 4 | Camera follows scroll with weight, settles in about 0.5 s |
| Pulse speed | 0.5 s per layer, about 2 s per pulse | A1 signal pulses |

- **Text never waits on motion.** Text is in the HTML at first paint and is never hidden by script. Each section gets one deliberate reveal, and it only touches decoration:
  - the crimson decision rule draws in on each project card
  - the co-usage lines fade in on Stack

  Content is readable within 1 second of a section entering view (R2), because it was readable before.
- **No generic motion.** No fade-up on every block, no hover animation on every element.
- **What hover does respond to:** links, cards and the portrait.

### 3.5 Headings

Section headings (H2) are split into characters with GSAP `SplitText` (`mask: "chars"`, `autoSplit: true`). SplitText has been rewritten and free since GSAP 3.13; the older paid "Club" plugin and manual span-wrapping are outdated ([GSAP SplitText docs](https://gsap.com/docs/v3/Plugins/SplitText/)).
- **Reveal:** the characters assemble as the heading scrolls in. Each character rises from its mask, with a 0.02 s stagger and a total of at most 0.6 s, so the heading is readable within 1 second (R2).
- **Text stays in the HTML:** the heading's text is in the HTML at first paint, and the split happens on the client after fonts load (`autoSplit` waits for `document.fonts`). Screen readers get the whole word through SplitText's built-in aria handling.
- **Exceptions:** the hero name "Imad" is never hidden. It gets one shimmer pass across the letters at boot instead. With reduced motion on, nothing is split.

### 3.6 Custom cursor (A6, Must, D16)

The cursor is a DOM element above the page, not a canvas object, so it stays sharp and cheap. It is a 6px dot inside a 28px ring:
- the ring is a chrome-like gradient border from `#ece6ee` to `#716d82` with a soft `--color-signal` glow
- it follows the pointer with a slight lag through two GSAP `quickTo` calls (x and y, duration 0.35, `power3.out`)

| State | Trigger | Look |
| --- | --- | --- |
| Default | anywhere | Dot plus ring |
| Link or button | `a`, `button`, `[role=button]` | Ring grows to 56px and is pulled magnetically toward the element's centre (up to 30% of the offset) |
| Draggable 3D | A5 tokens, A3 surface | Ring shows "drag" |
| Project card | `.project-card` | Ring shows "view" |
| Canvas | over the canvas | Also drives the particle push field, through the same `pointerState` |
| Input | `input`, `textarea` | Custom cursor hides and the native cursor shows |

- **When it's on:** only when `(pointer: fine) and (hover: hover)` matches and reduced motion is off. Otherwise the native cursor stays.
- **Keyboard:** focus styles are untouched (N7), and the cursor never moves on keyboard focus.
- **Accessibility tree:** the cursor element is `aria-hidden` and has `pointer-events: none`.

## 4. Layout

### 4.1 Persistent link bar (G4)

A small fixed bar holds "Imad" on the left and GitHub and Email links on the right (D17).
- It is transparent over the hero and gets a `bg` scrim after 80px of scroll.
- On phones it stays at the top, the links become 24px icons with visible text labels for screen readers, and each has a 44px hit area.
- This keeps contact one click away from anywhere on the page.

### 4.2 Sections, desktop (1280px) and phone (360px)

**S1 Hero.** Name, role, hook and scroll cue on the left. The portrait medallion on the right, linking to GitHub. The network (A1) sits between them, and its last layer runs into the portrait ring.

```
Desktop                                              Phone (360)
+--------------------------------------------------+ +----------------------+
| Imad                             GitHub   Email  | | Imad             gh @ |
|                                                  | |  (portrait 136px)    |
| Imad              o--o--o--o                     | |  github.com/imadk07  |
|                   o\/o\/o\/o---->  ( portrait )  | |                      |
| Applied ML and    o/\o/\o/\o          ring glow  | | Imad                 |
| AI engineer       o--o--o--o     github.com/...  | | Applied ML and AI    |
|                                                  | | engineer             |
| Hook line, 30ch                                  | | Hook line            |
| Scroll to the work                               | |  network, faint,     |
| caption for A1 (bottom left)                     | |  behind at 45%       |
+--------------------------------------------------+ | Scroll to the work   |
                                                     | caption              |
                                                     +----------------------+
```

**S2 About.** 3 to 4 sentences in the left column (max 60ch). The network recedes up and to the right as the camera moves. On phones it's one column, and the network is dimmed behind a scrim.

```
| About                                  .  network, far, dim  |   | About            |
| Paragraph, 60ch                        .                     |   | Paragraph        |
```

**S3 Projects.** A title, then 3 cards stacked in one column (max 46rem), Antumbra first (D20). The loss surface (A3) is visible beside the cards on desktop. On phones it sits as a 40vh band above the cards, and the cards have solid backgrounds.

```
| Projects                                                     |   | Projects         |
| +------------------------------+    loss surface,           |   | [loss surface    |
| | Title, status                |    point descending        |   |  band, 40vh]     |
| | Problem / Approach /         |                            |   | +--------------+ |
| | Key decision (crimson rule)  |                            |   | | card, fields | |
| | Result, tags, GitHub link    |                            |   | | stacked      | |
| +------------------------------+                            |   | +--------------+ |
| +------------------------------+                            |   | | card 2       | |
```

- **Card fields** (C2, S3): title, status, problem, approach, key decision, result, stack tags, GitHub link.
- **Field layout:** on desktop the labels sit in a 9rem left column. On phones the fields stack.

**S4 Stack.** Five tool groups as a semantic list in the left column, which is the accessible source of truth. The A5 chrome tokens are on the right. On phones the tokens sit in a 50vh band above the list, and they react to tap instead of hover.

The attention band was removed by D27.

```
| Stack                             chrome tool tokens,       |   | Stack            |
| ML and data: ...                  co-usage lines            |   | [tokens band,    |
| Deep learning: ...                                          |   |  band, 50vh]     |
| AI engineering and agents: ...                              |   | groups, stacked  |
| Web and backend: ...                                        |   |                  |
| Cloud and delivery: ...                                     |   |                  |
```

**S5 Contact.** One line on what Imad is open to, then three large links. The camera pulls back to show all three scenes connected.

```
| Open to ... (one line)                                      |   | Open to ...      |
| GitHub   Email                     whole pipeline, small   |   | GitHub           |
|                                                             |   | Email            |
| footer: built with ..., source on GitHub                    |   | Email            |
```

**Widths from 360px to 2560px (N8):**
- Content max width is 76rem, centred, with the gutter above.
- Above 1600px only the canvas grows.
- The hero name is clamped so it never exceeds 10rem.

## 5. 3D scenes (revised in revisions 2 and 3)

Since D29, Blender models every stop's subject, and nothing in the browser runs real ML (R7 is dropped). The 3D is art-directed to look good, not to be exact: the scripts may start from the real loss surface or the layer sizes, but accuracy is not required. The interactions are purely visual. Code draws only the data-stream particles and the UI.

### 5.0 The world: inside a model (D24, revised by D27)

Revision 3 replaces "a page with 3D behind it" with one 3D world that you scroll through. Since D27 that world is the inside of a model, not a factory: a dark void with fog and a faint plot grid, where a stream of data particles runs from input to output. Scrolling moves through the stops like data through a model, and the camera follows the stream past six stops, one per section.

**Stops.** Each text section sits at a stop. The Projects section spans two: it opens at the agent trace graph with the Antumbra card, so Antumbra stays the first card (D20), then the camera travels on to the loss landscape for the other two cards.

| # | Stop | Section | 3D subject | Interaction (D29) |
| --- | --- | --- | --- | --- |
| 1 | Input | S1 Hero | The glass ring and portrait as the output neuron, with the A1 Blender network of glass nodes and glowing connections stretching away behind it | Nodes glow on hover, pulses run through the network into the ring, and the network boots node by node on first load |
| 2 | Embedding space | S2 About | Orbs and shards in clusters, drifting like a map of meaning | Orbs and shards drift gently and glow when the pointer is near |
| 3 | Agent trace graph | S3, Antumbra card | Sweeping light tracks branching through space like an agent's tool-call paths: covered paths white, uncovered ones crimson | Tracks light up in turn as pulses sweep along them |
| 4 | Loss landscape | S3, the other cards | The A3 terrain, sculpted in Blender and flown over low, with the ball. Since D29 it has 8 marker slots in its valleys (`ProjectSlot_1` to `ProjectSlot_8`, named empties in the glb), and each project fills the next slot by `order`, with its title above it | A ball rolls down the terrain as decoration, and the valleys glow on hover. There is no slider |
| 5 | Tool constellation | S4 Stack | The chrome tokens orbiting around a Blender centrepiece, with visual groupings | The tokens tilt toward the pointer and glow on hover |
| 6 | Output | S5 Contact | A pull back that reveals the whole world as one network diagram, the stream ending in the ring | none |

**Layout** (approved by Imad on 13 December 2026). The stream runs as a loop about 32 by 30 units, so the camera never flies back over ground it has covered, and the final pull back shows the loop end to end. Units are metres, x points east, z points south and y is up, matching three.js with north into the screen. Heights vary from stop to stop, so the moves between them climb and dive. The positions live in `world/stations.ts` (D28), as plain numbers with a comment on each.

```
                              north (-z)
   +-----------------------------------------------------------+
   |                [3 Agent trace graph]                       |
   |                 (-10, -10), y 5                            |
   |                   ^      \                                 |
   |                   |       '------------>  [4 Loss          |
   |                   |                        landscape]      |
   |                   |                        (4, -13), y -3  |
   |  [2 Embedding space]                            |          |
   |   (-13, 4), y 2                                 v          |
   |        ^                           [5 Tool constellation]  |
   |        |                             (14, -2), y 3         |
   |        '---- A1 network <---.               |              |
   |              (0, 6 to 13)   |              /               |
   |                       [1 Input: ring] <---'  stream ends   |
   |                          (0, 14)            in the ring    |
   +-----------------------------------------------------------+
                              south (+z)

   [6 Output] is not a place on the floor: the camera pulls back
   and up to (2, 28, 30), and the whole loop reads as one network
   diagram, with the stream ending in the ring.
```

The stream leaves the far end of the A1 network, runs west into the embedding space, north to the trace graph, east and down over the loss landscape, up to the tool constellation, then south-west back into the ring.

**How it is drawn (D29).**
- **Blender** models every stop's subject, from committed scripts run headless: the network (glass nodes, glowing connections), the embedding clusters (orbs and shards), the Antumbra trace tracks (sweeping light tracks), the loss terrain (sculpted), the constellation centrepiece around the chrome token (5.3, D21), and the plinths and bases. Lighting is baked into texture atlases, read by an unlit material.
- **A code shader** draws only the data stream.
- **UI** is code: the page text, the link bar, the cursor and the sound toggle.
- **Real-time materials:** only the glass ring and the chrome tokens.
- **Repeated things** (tokens, stream particles) are instanced. Textures are KTX2 (D26).
- **Cheap rendering:** hover checks run 30 times a second, not every frame. Rendering pauses behind a project panel (A7) and when the tab is hidden.
- **Blockout first:** `feat/world-blockout` places every stop as a simple placeholder shape, with the stream as a plain line, so the layout and camera can be judged before anything is detailed.

### 5.1 The particle system (A2, D12; scope changed by D24)

Since D24 and D27 the particles no longer morph across the whole page. Since D29 the same GPGPU system draws only the data stream that runs through every stop. The network and the cluster shapes are Blender models, not particles. The technique below still holds, but the shape targets below it are no longer built.

**Technique: GPGPU on WebGL2.**
- Particle positions and velocities live in float textures and are updated every frame by a ping-pong simulation shader. The render targets come from drei `useFBO`, which is equivalent to three.js `GPUComputationRenderer` (the official addon for this pattern, [three.js docs](https://threejs.org/docs/pages/GPUComputationRenderer.html)) but stays inside the R3F render loop. A forum thread reports `GPUComputationRenderer` behaving differently under R3F, which is the reason for the choice.
- Particles are drawn as one `Points` object with a custom shader. There is no JavaScript object per particle.

**Count.**
- 65,536 on desktop (a 256 x 256 texture) and 16,384 on phones (128 x 128).
- `PerformanceMonitor` steps down to 128 x 128, then 96 x 96, if the frame rate falls (N2).
- Float textures need `EXT_color_buffer_float`. Where only half float is available (some iOS GPUs), the simulation uses half-float targets. With neither, the page shows the stills (section 8).

**Target shapes.** Dropped by D29. The particles no longer form the network, the loss surface or the clusters, because those are Blender models. The only particle motion is the data stream along the route between stops.

**Transitions.**
- Scroll progress between two sections blends from shape n to shape n+1.
- Each particle's start time is staggered by its index (0 to 0.35 of the blend), and curl noise is added in proportion to how far through the blend it is. Particles swirl into the next shape instead of sliding in a straight line.
- At rest a weak spring holds each particle near its target, plus a slow noise drift.

**Pointer.**
- The pointer's ray is projected onto the particle plane.
- Particles within a radius are pushed outward with a smooth falloff and glow brighter in the signal colour, then spring back.
- The custom cursor (3.6) and touch both feed the same `pointerState`.

**Data flow.** Scroll progress, pointer position and quality level are plain mutable objects, read inside `useFrame` and written into uniforms. React state never changes per frame (7.3).

**Reduced motion (N5):** no simulation runs, and each section shows its final shape as a pre-rendered still.

**Later upgrade:** WebGPU compute shaders are the newer way to run this, but in R3F they need the Fiber 10 beta, so v1 stays on WebGL2. The simulation sits behind one module interface, `world/particles/simulation.ts` (`init`, `step`, `setTargets`, `dispose`), so a WebGPU version can replace it later without touching the scenes.

### 5.2 Visual interactions (D29)

Since D24 each interaction lives at its stop (5.0). A4 and A11 were dropped by D27. A7 is no longer a portal flight: opening a project slides a case-study panel over the world, which dims and pauses rendering underneath.

| | What it shows | Pointer and scroll | Reduced-motion frame | Phone setting |
| --- | --- | --- | --- | --- |
| **A1 Hero network** | A Blender network of glass nodes and glowing connections behind the ring. It is decoration, not a real model. | Nodes glow when the pointer is near. A click sends a pulse through the network into the ring. On first load the network boots node by node while the 3D loads. | The network lit as a still. | Fewer nodes. Pulses on one path. |
| **A3 Loss terrain** | A sculpted Blender terrain with a marker slot in each valley. Each project's title sits above the next free slot. | A ball rolls down the terrain as decoration, and the valleys glow when the pointer is near. There is no slider. | The terrain with the ball at rest in a valley. | Lower-detail terrain. |
| **A5 Stack tokens** | The chrome token mesh from Blender, instanced once per tool in `content/stack.ts`, around a Blender centrepiece. Tool names are drawn in code onto a runtime canvas texture atlas. No logos are used. Visual groupings and optional decorative lines do not come from computed data. | The group tilts toward the pointer (up to 8 degrees). Pointing at a token, tapping it or focusing its list item makes it glow. Tokens can be dragged and spring back through a damped spring written in `useFrame` (stiffness 120, damping 14), with no physics engine. | Tokens at rest. | Up to 16 tokens, no drag (tap only). |
| **Embedding clusters** | Blender orbs and shards in clusters. | They drift gently and glow when the pointer is near. | The clusters as a still. | Fewer shapes. |
| **Trace tracks** | Blender light tracks branching through space for the Antumbra stop. | Tracks light up in turn as pulses sweep along them. | The tracks lit as a still. | Fewer tracks. |
| **A7 Case study portal** | A Blender chrome frame. Clicking "View case study" on a project card flies the camera through the frame into that project's case-study view: a full-viewport panel with the longer write-up from `content.ts`, addressed as `#case/pr1`. | Escape, the back button or "Close" flies back out. Focus moves to the panel heading on open and back to the card on close. | No fly-through; the panel opens directly. | Shorter flight (0.6 s). | none |
| **A8 Card and link feedback** (previously A5) | DOM feedback. | Cards lift 2px, with a border shift on hover or focus. The decision rule draws in once. Link underlines thicken. | Colour change only. | Same. | none |

### 5.3 The look: studio, glass and chrome (D11, D21)

Imad approved this look, and the Blender models in `docs/previews/`, on 12 December 2026 (D21).

**Studio.**
- The canvas clears to `--color-bg-deep` (`#100d26`): near-black with the avatar's cool indigo tint. AgX darkens a flat clear colour, so `world/background.ts` pre-compensates it to land on `#100d26` on screen.
- A glow card sits behind the hero ring: an opaque plane with a radial lifted-indigo glow, a pale core and one soft vertical bar left of centre. It fades to exactly the clear colour, so it has no visible edge. It gives the glass something bright to bend and split; refracting a near-black background showed nothing. No crimson.
- The single accent glow is `--color-signal`, used only for signals, active nodes, the cursor and the portrait ring. The lighter `--color-link` is the same hue raised for AA text contrast, and appears only on links and focus rings.

**Lighting.**
- Lighting is built in code with drei `<Environment resolution={256}>` holding `<Lightformer>` softbox strips:
  - two long vertical strips in `#ece6ee` at intensity 2 to 3, left and right
  - one overhead rectangle at intensity 1.5
  - one wide, low frontal softbox in `#ece6ee` behind the camera at intensity 1.2, so the chrome band and the front facets have something to mirror
  - one wide indigo `#353e73` panel behind, for a cool rim
- There is no crimson in the lighting, because the accent stays reserved for signals.
- No HDRI is downloaded. The 1 MB HDR allowance stays unused unless Lightformers look flat in the first milestone screenshots.
- The strips drift slowly (8 to 12 s cycles), so reflections move across the chrome.

**Chrome.**
- `MeshPhysicalMaterial` with metalness 1, roughness 0.18, clearcoat 1 and clearcoat roughness 0.08, and environment intensity 1.6. Low drops the clearcoat.
- The brushed look comes from a small tiling noise texture generated at runtime into a `DataTexture` and used as `roughnessMap` (variation 0.12 to 0.26).

**Glass.**
- drei `MeshTransmissionMaterial` goes on at most two objects at a time: the hero core and, during A7 only, the portal.
- Settings per the drei docs, which note that low samples and low resolution are faster. Desktop: thickness 0.4, roughness 0.05, IOR 1.5, environment intensity 1.4, `backside` off. Samples and resolution come from the quality level (High 6 and 512, Medium 4 and 256). Chromatic aberration 0.04 is on High only.
- On phones, and on Low anywhere, the glass swaps to `MeshPhysicalMaterial` with `transmission: 1`, roughness 0.05, thickness 0.4, IOR 1.7, clearcoat 1, specular intensity 1 and environment intensity 3, which avoids the extra render pass ([drei MeshTransmissionMaterial](https://drei.docs.pmnd.rs/shaders/mesh-transmission-material)). The denser IOR and the clearcoat give the cheaper glass a stronger bend and a crisp second highlight.
- High re-renders the environment every frame so the drifting strips move in the reflections; Medium and Low bake it once.

**Tone mapping and shadows.**
- AgX tone mapping with sRGB output. With post-processing on, the renderer uses `NoToneMapping` and a `ToneMapping` effect set to AgX runs last in the `EffectComposer` chain. Without it, the renderer's own `AgXToneMapping` applies.
- Shadows are drei `ContactShadows` under the hero core and the A5 tokens, baked once (`frames={1}`) and re-baked only when the layout changes.

Materials and lights are all set in code, so they can be tuned live and swapped per quality level.

### 5.4 Blender assets (D13, R5)

| Asset | Made in | Budget | Notes |
| --- | --- | --- | --- |
| Hero core | Blender | up to 200 KB | A faceted, bevelled octagonal ring of glass with chrome inner edges. It frames the portrait medallion from Direction A: the DOM portrait sits in its centre, aligned each resize by projecting the medallion's screen position into the scene. The network's last layer runs into it. |
| Stack token | Blender | up to 40 KB | One bevelled chrome pill, about 0.12 units across, instanced for every tool. |
| Case study portal | Blender | none | Dropped by D24: A7 is a panel over the world. |
| Plinths and bases | Blender | up to 300 KB per file | What each stop stands on, from committed scripts in `scripts/blender/world/`, with lighting baked to a texture atlas (D27). |
| Input network | Blender | up to 200 KB | A1: glass nodes and glowing connections. Script: `scripts/blender/world/network.py` (D29). |
| Embedding clusters | Blender | up to 200 KB | Orbs and shards. Script: `scripts/blender/world/clusters.py`. |
| Trace tracks | Blender | up to 200 KB | Sweeping light tracks for the Antumbra stop. Script: `scripts/blender/world/tracks.py`. |
| Loss terrain | Blender | up to 300 KB | A3: sculpted terrain, with `ProjectSlot_1` to `ProjectSlot_8` as named empties in the glb. Each project fills the next slot by `order`. Past 8 projects, raise the slot count in `scripts/blender/world/terrain.py` and rebuild the models. |
| Constellation centrepiece | Blender | up to 100 KB | Built around the existing chrome token. Script: `scripts/blender/world/constellation.py`. |
| Data stream, plot grid | Code | none | A particle shader and a grid: visual effects only (D29). |

Total for all models: up to 1.5 MB. Baked textures: up to 3 MB of KTX2, loaded after the hero (D24, raised by D29).

**Textures (D26).**
- **Tool:** bakes are written as PNG, then compressed to KTX2 by `@gltf-transform/cli` using KTX-Software 4.4.2 (`ktx` and `toktx`). The build script checks the version and stops with a clear message if it differs.
- **Encoding:** ETC1S for the colour and lighting atlases, UASTC where detail must stay sharp.
- **Transcoder:** the Basis transcoder (`basis_transcoder.js` and `.wasm`, from the pinned three.js package) is served from `public/decoders/`. No CDN. Its WebAssembly is about 530 KB, fetched only when the first texture loads, after the hero, so it does not count toward N4's initial JavaScript.
- **CI:** the compressed `.ktx2` and `.glb` outputs are committed, and CI does not install KTX-Software. `scripts/checks/check-models.ts` verifies the KTX2 file signature, the 3 MB budget and that each output matches the source hash recorded when it was built.

**Pipeline (headless only, D13).** The Blender command is `/Applications/Blender.app/Contents/MacOS/Blender`, version 5.2.2 LTS. Its code signature is checked as the Blender Foundation's.

1. Write one Python script per asset in `scripts/blender/` (`hero_core.py`, `token.py`, `portal.py`, `plinth.py`) and commit it.
2. Run each one as `/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python scripts/blender/hero_core.py`. `--factory-startup` ignores user add-ons and startup scripts.
3. Each script models low-poly geometry with a Bevel modifier and Weighted Normal, applies the modifiers, uses real scale (1 unit = 1 metre), centres the origin and names meshes clearly.
4. It renders a preview PNG with Eevee to `scripts/blender/previews/`. The previews of the hero core and token are shown to Imad for approval before export.
5. It exports glTF 2.0 binary to `build/` with +Y up, modifiers applied and no cameras or lights.
6. `@gltf-transform/cli` (a pinned devDependency, run through an npm script) optimises each file: `gltf-transform optimize build/hero_core.glb public/models/hero_core.glb --compress meshopt`. Assets carry no textures, so KTX2 is not needed.
7. The site loads models with drei `useGLTF`, with the meshopt decoder served from the site (not a CDN), and only after the text has painted (N3).

**Safety rules:**
- no downloaded models, `.blend` files, textures, HDRIs or add-ons
- the connected Blender MCP server is not used
- no new skill or plugin is added without asking Imad

If an asset takes more than about an hour, it is built in code instead (`RoundedBox`, `ExtrudeGeometry`, `LatheGeometry`), and Imad is told.

### 5.5 Post-processing (D15)

The chain uses `@react-three/postprocessing`:
1. Bloom with `luminanceThreshold` 1 and `mipmapBlur`. Only colours pushed above 1 bloom, which means signals, active nodes and the cursor glow. The library's maintainer describes this way to get selective bloom: an ordinary red material does not glow, while an HDR red such as RGB 2, 0, 0 does.
2. Film grain (the Noise effect, opacity 0.04).
3. AgX `ToneMapping`.

On phones, bloom runs at half resolution with intensity lowered, and grain is off. The Low quality level turns post-processing off entirely ([react-postprocessing Bloom](https://react-postprocessing.docs.pmnd.rs/effects/bloom)).

### 5.6 Performance budget and adaptive quality (N1, N2)

| Effect | High (desktop) | Medium | Low and phone |
| --- | --- | --- | --- |
| Particles | 65,536 | 16,384 | 16,384, then 9,216 |
| Glass on screen | up to 2, `MeshTransmissionMaterial` | 1 at samples 4, resolution 256 | `MeshPhysicalMaterial` with `transmission` |
| Bloom and grain | on | bloom at half resolution, grain off | off |
| Pixel ratio | up to 2 | 1.5 | up to 1.5, set by `AdaptiveDpr` |
| Models | up to 1.5 MB total, each file 300 KB | same | same files, loaded after text |
| Baked textures | up to 3 MB, KTX2 (D26, D29) | same | half-resolution atlases |

- The drei `PerformanceMonitor` drives the levels: `onDecline` steps down, `onIncline` steps up, and `flipflops={3}` triggers `onFallback`, which locks Low ([drei PerformanceMonitor](https://drei.docs.pmnd.rs/performances/performance-monitor)).
- Phones start at Medium.
- The level lives in a module store read in `useFrame`, so changing it never re-renders React.
- Scene groups outside one viewport of the camera path are hidden. The loop pauses when the tab is hidden.

**Expected JavaScript:**
- **Initial chunk, about 150 KB gzipped:** React, the text, GSAP with ScrollTrigger and SplitText, and the cursor. Lenis is deferred by D24 (section 6).
- **3D chunk, about 380 KB gzipped, lazy:** three.js, R3F, the drei parts used, postprocessing and the meshopt decoder.

Only the initial chunk counts toward N4's 500 KB.

### 5.7 Sound (A9, Should since D25) and the Could item (A10)

- **A9 Sound effects (D25, D27):** soft electronic ticks and blips only. No music, no ambient track and nothing mechanical.
  - **Made in code:** every sound is synthesised at run time with the Web Audio API (oscillators, filtered noise and short envelopes), so there are no audio files to download or ship.

  | Sound | When | Length |
  | --- | --- | --- |
  | Tick | Any UI button or link activated: a soft high sine tick | under 60 ms |
  | Hover blip | The pointer enters a stop hotspot (at most one every 120 ms) | under 50 ms |
  | Stream sweep | The camera travels between stops: soft filtered noise that rises and falls with the travel speed | up to 900 ms |
  | Chime | The A1 pulse reaches the ring: two soft sine partials | under 400 ms |
  | Ball blips | The decorative A3 ball rolls downhill: one blip per bounce, falling in pitch as it descends | under 60 ms each |
  | Trace blip | A track lights up in the trace graph; an uncovered crimson track gives a lower double blip | under 150 ms |
  | Token ping | A chrome token is touched or dragged: a short glassy sine ping | under 200 ms |

  - **Muted by default:** a visible toggle in the link bar reads "Sound off" or "Sound on" and remembers the choice in `localStorage`. The `AudioContext` is created only on the first user gesture after sound is turned on, so nothing ever plays before the visitor interacts.
  - **Levels:** the master gain is -24 dB, with every sound quiet and short.
  - **Reduced motion:** the stream sweep is skipped, and the other sounds still work when turned on.
  - **Budget:** under 150 KB for any generated audio. Synthesis ships none.
- **A10 Easter egg:** typing the letters `overfit` anywhere on the page, outside an input, makes the data-stream particles snap tightly together for a moment, as a visual effect. After 3 seconds they relax back, with the caption "Regularised." Escape cancels it. It is keyboard-only, harmless and needs no announcement.

## 6. Scroll choreography (A2, revised by D24 and D27)

The page is still a normal document: every section's text is in the HTML, in reading order, and scrolls natively. On top of it, the camera moves between stop keyframes, following the data stream.

**Hold and travel.** Each stop has a *hold* zone and a *travel* zone.
- **Hold:** the stop's section text. The camera holds its keyframe with a slow drift, and the pointer adds up to 4 degrees of parallax on desktop. Hold zones never snap, so long text reads freely.
- **Travel:** an empty spacer between two sections, 80vh on desktop and 50vh on phones. Scroll through it moves the camera along the stream to the next stop.
- **Snap:** if scrolling stops inside a travel zone, it snaps to the nearer end. ScrollTrigger `snap` is used, with duration 0.5 to 0.9 s, `power2.inOut` and delay 0.15 s.
- **Easing:** the camera position, target and FOV are damped with `MathUtils.damp`, lambda 4.

**Why ScrollTrigger and not Observer.** GSAP Observer reads wheel and touch as input and moves scenes itself, which takes over the scroll bar. That would break text first, find in page, keyboard scrolling, anchor links and screen readers. ScrollTrigger keeps native scroll and adds snapping only in the travel zones. GSAP 3.15.1 is used, under its standard no-charge licence.

**The moves between stops.** These come from the D23 shot list, now the travel along the stream.

| Travel | Move | Lens | Phone |
| --- | --- | --- | --- |
| Load, stop 1 | Dolly in toward the ring while the network boots behind it; the pointer orbits the view about 5 degrees | FOV 35 | No pointer orbit; a 3 degree drift |
| 1 to 2 | Rise over the ring and follow the stream along the network, banking left into the edge of the point clusters | 35 to 40 | Shorter path |
| 2 to 3 | Crane up through the clusters, points streaming past the lens, to a three-quarter view of the branching tracks | 40 to 35 | Same path, closer end |
| 3 to 4 | Dive along a track and skim low over the loss landscape | 35 to 32 | Same |
| 4 to 5 | Rising orbit up from the terrain to the tool constellation, tokens sliding past in the foreground | 32 to 40 | 45 degree orbit |
| 5 to 6 | Pull back and up to the full reveal: the whole loop as one network diagram, the stream ending in the ring | 40 to 50 | Same move, shorter |

**Clickable stops.** Each stop has a hotspot in 3D, with a hover state, and a click scrolls to that stop's section. The same six links are in a "Stops" list in the page, so keyboard and screen reader users get them too, and the links work without JavaScript.

**Reduced motion (N5) and no WebGL (N6).** No canvas mounts and no camera moves. Each stop's section shows a still of its keyframe, captured from the site by `scripts/capture-stills.ts` and committed to `public/stills/`.

## 7. Architecture

### 7.1 Stack, confirmed with reasons

| Choice | Reason and current status |
| --- | --- |
| Next.js 16 (App Router) with `output: 'export'`, React 19, TypeScript strict (D28) | Pages come from files, so each project gets its own page, and the export is plain HTML, so the text shows before any 3D and hosting stays a static bucket. It replaces Vite 8 and the hand-written prerender script. Versions follow the 7-day rule: the newest 16.x release at least 7 days old. |
| MDX for projects, checked by Zod (D28) | One file per project in `content/projects/`. A missing or misspelt field stops the build with the file and field named. |
| Prettier | Formatting is automatic, so the code always looks the same. |
| Tailwind CSS v4 | Configured in CSS with `@theme`, through `@tailwindcss/postcss` under Next.js (D28; it was the `@tailwindcss/vite` plugin before). The v3-style `tailwind.config.js` and `npx tailwindcss init` are outdated for v4 ([Tailwind v4.0](https://tailwindcss.com/blog/tailwindcss-v4)). The colour tokens in section 3.1 become `@theme` variables. |
| React Three Fiber 9 and drei 10 | Fiber 9 pairs with React 19. Fiber 10 was still alpha or beta in late 2026 (it adds WebGPU and a new scheduler), so it is not used ([R3F v9 migration guide](https://r3f.docs.pmnd.rs/tutorials/v9-migration-guide)). Pinned to the latest 9.x at scaffold time. |
| GSAP with ScrollTrigger and `useGSAP` | `useGSAP` from `@gsap/react` replaces bare `useEffect` plus manual cleanup, which is now the older pattern ([GSAP React docs](https://gsap.com/resources/React/)). Every GSAP plugin has been free since Webflow acquired GSAP, so licensing is not an issue. |
| Lenis for smooth scroll (deferred by D24: native scroll with ScrollTrigger first, Lenis only if the travel feels rough on real devices) | The package is now `lenis`; `@studio-freight/lenis` is deprecated. Wiring follows the Lenis README: `lenis.on('scroll', ScrollTrigger.update)`, Lenis's `raf` driven from `gsap.ticker` (seconds converted to milliseconds), and `gsap.ticker.lagSmoothing(0)` ([Lenis README](https://github.com/darkroomengineering/lenis)). GSAP ScrollSmoother is now free and was considered, but Lenis is lighter and does not wrap the page in extra containers. |
| drei `PerformanceMonitor` and `AdaptiveDpr` | Covers N2, as set out in 5.1 ([drei PerformanceMonitor](https://drei.docs.pmnd.rs/performances/performance-monitor), [R3F scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)). |
| Oxlint and `tsc --noEmit` | Oxlint is the linter from the same Rust toolchain as Rolldown and runs in milliseconds in CI ([oxc.rs](https://oxc.rs)). Type safety comes from `tsc`. ESLint would also work; this is a speed call. |
| Vitest, Playwright, Lighthouse CI | The project file checks (D28) and the gate scripts, browser tests for N5, N6 and N8, and budgets for N3 and N7. |
| drei `Environment`, `Lightformer`, `MeshTransmissionMaterial`, `ContactShadows`, `useFBO`, `useGLTF` | The studio look and the GPGPU targets (5.1, 5.3). Lightformers replace a downloaded HDRI, which keeps the bundle small and the reflections animatable. |
| `@react-three/postprocessing` | Bloom with a luminance threshold above 1 for selective glow, grain, AgX tone mapping (5.5). |
| GSAP `SplitText` and `quickTo` | Headings (3.5) and the cursor (3.6). SplitText has been free and rewritten since 3.13 ([GSAP 3.13 release](https://gsap.com/blog/3-13/)). |
| `@gltf-transform/cli`, pinned devDependency | Meshopt compression of the Blender exports. It runs from an npm script, never as a global or unpinned `npx` install. |
| Python (Blender scripts and the font subsetter) | Python is used only for the Blender scripts in `scripts/blender/` and the font subsetter in `scripts/fonts/`. `scripts/ml/` and `lib/ml/` are gone (D29), and none of it ever shipped to the browser. |

### 7.2 Folder layout (D28, from `docs/PLAN.md` section 4)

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


The Python scripts pin their packages with hashes in `requirements.txt` and run in a local virtual environment. The code rules are in `docs/PLAN.md` section 5: one job per file, numbers in data files, plain names (requirement IDs stay in the docs), comments that say why, and no clever abstractions.

### 7.3 How scroll reaches the 3D scene

```
native scroll (Lenis deferred, D24)  -->  ScrollTrigger (hold and travel zones, onUpdate)
                         |
                         v
            scrollState.ts  { page: 0..1, station: 0..5, travel: 0..1 }   plain mutable object
                         |
                         v
        useFrame in StationCamera and each stop reads it every frame
```

- Scroll writes go into a plain module object, not React state, so scrolling never triggers a React render. The R3F docs and the installed `r3f-animation` skill both warn against animating through React state.
- Pointer input uses the same pattern, through `pointerState.ts`, filled from a single `pointermove` listener.

### 7.4 Content files (C3, N11, D28)

Everything a person edits to change what the site says lives in `content/`:
- `content/profile.ts`: `name`, `role`, `hook`, `about`, `links`, `openTo` and the scene captions.
- `content/stack.ts`: the tool groups (decision D7). Adding a tool adds a chrome token.
- `content/projects/<slug>.mdx`: one file per project. The front matter holds `title`, `summary`, `order`, `tags`, `problem`, `approach`, `decision` and `decisionWhy`, with `result`, `github`, `scene`, `featured` and the write-up optional. A Zod schema checks each file at build time and names the file and field on any error (C2: a card without a decision fails to build).

Each project file produces a card, a slot in the loss terrain and its own page at `/projects/<slug>` (`docs/PLAN.md` section 3).

Current draft copy, for Imad to confirm:
- **Hook:** "I build AI agents, evaluation harnesses and ML models, and wire them into real systems so they hold up in production."
- **About:** "I'm 19, based in the UK, and self-taught. I work as an apprentice engineer, building AI and automation on enterprise systems, from agents and tool calling to the plumbing that connects models to the software people already use. I learn by shipping and by writing down why things broke. I'm aiming at applied ML in production: models that are measured, monitored and trusted."

Both follow P1 to P4: first name, age, no employer, location UK.

- **Open to (S5):** "Open to applied ML and AI engineering roles: working out what a business actually needs, then building the agents, integrations and models that deliver it, and evals that prove they do."
- **Links (P5):**
  - GitHub: https://github.com/imadk07
  - Email: 0x3mad.ai@gmail.com (surname-free; decision D8)

**Stack.** This covers S4. Imad named JavaScript, Node.js, React, Express, Next.js and Jupyter notebooks; the rest were added from his GitHub and the two projects, and he can trim them. Every item is listed as a tool he uses, with no learning labels (decision D7).

| Group | Items |
| --- | --- |
| ML and data | Python, pandas, NumPy, scikit-learn, Jupyter notebooks, ChromaDB |
| Deep learning | PyTorch |
| AI engineering and agents | LLM tool calling, AI agents, evaluation harnesses, retrieval (RAG), local models |
| Web and backend | JavaScript, TypeScript, Node.js, Express, React, Next.js, FastAPI |
| Cloud and delivery | Docker, AWS (S3, CloudFront), GitHub Actions, Git |

## 8. How each non-functional requirement is tested

| ID | Test | Where |
| --- | --- | --- |
| N1 Frame rate | A dev-only FPS readout comes from PerformanceMonitor's averages. Manual runs in the Chrome performance panel on Imad's laptop, and on a real mid-range phone through remote debugging, are logged in `docs/perf-log.md` with device, quality level and fps per section. Target: 50 fps laptop, 30 fps phone. | Manual, before each release |
| N2 Adaptive quality | A unit test of the quality store: simulated low averages step High to Medium to Low and lock after 3 flip-flops. A manual Chrome run with 6x CPU throttle confirms the readout drops level. | Vitest in CI, plus manual |
| N3 Load | Lighthouse CI on mobile with 4G throttling asserts LCP of 2.5 s or less (D18) with the hero text as the LCP element. | CI on every PR |
| N4 Bundle | `scripts/checks/check-bundle.ts` sums the gzipped size of every script `out/index.html` loads. It fails above 500 KB. Expected: initial chunk about 150 KB, 3D chunk about 380 KB, loaded lazily (5.6). | CI on every PR |
| N5 Reduced motion | Playwright with `reducedMotion: 'reduce'` asserts that no canvas is mounted, a still per stop is visible and no ScrollTrigger scrubs. A manual check toggles the macOS and iOS settings. | CI, plus manual |
| N6 No WebGL | Playwright starts Chromium with `--disable-webgl --disable-3d-apis`. It asserts all S1 to S5 text is present, the stills show, and the console has no errors. | CI |
| N7 Accessibility | Lighthouse CI asserts accessibility of 90 or more. `@axe-core/playwright` runs with zero serious violations, including colour contrast over the scrims. A Playwright test tabs through the link bar, cards, stack list and contact links, checking each focus ring is visible. | CI |
| N8 Responsive | Playwright screenshots at 360, 768, 1280 and 2560 px wide assert `scrollWidth` equals the viewport width (no sideways scroll). Imad reviews the screenshots. | CI artifact |
| N9 SEO and sharing | A test checks the title, description, canonical, Open Graph and Twitter card tags and that `og.png` is 1200 x 630. A link preview inspector is checked manually after the first deploy. | CI, plus manual |
| N10 Hosting | The post-deploy job curls the live URL and asserts HTTP 200 over HTTPS, the security headers below, and the redirect from HTTP. | CI on main |
| N11 Maintainability | A check fails if any file in `components/` contains user-facing string literals not read from `content.ts`, or if a scene is defined outside `world/`. Also covered by supervisor review. | CI, plus review |

**Checks added in revision 2:**

| Area | Test | Where |
| --- | --- | --- |
| Real ML (R7, D14) | Removed by D29: the ML golden tests went with `lib/ml/`. | none |
| Model budget (R5) | `scripts/checks/check-models.ts` fails if any `.glb` in `public/models/` is over 200 KB or the total is over 1 MB. It also confirms each file uses `EXT_meshopt_compression` and contains no cameras or lights. | CI |
| Glass limit (D11) | A dev-mode assertion counts mounted `MeshTransmissionMaterial` instances and warns above 2. | Dev, plus review |
| Cursor (A6) | Playwright: with a fine pointer the cursor element exists and the native cursor is hidden. With touch emulation or reduced motion it is absent. Tabbing moves focus rings but not the cursor. Over an input the native cursor returns. | CI, plus a manual check on a touch screen |
| Particles fallback | Playwright with float render targets unavailable confirms the stills show and the page still works. | CI |

**Done checks for revision 2** (from Imad's prompt):
- [ ] Screenshots of every section at desktop width and at 360 px, reviewed
- [ ] Hero core and token Blender previews shown to Imad and approved
- [ ] A screenshot of each section's still frame with reduced motion on
- [ ] A screenshot of the page with WebGL disabled, showing all content
- [ ] Frame rate logged for desktop and for CPU-throttled mobile emulation
- [ ] Cursor checked with keyboard-only navigation and on a touch screen

**Privacy gate (P1 to P6).** `scripts/checks/privacy-check.ts` scans `app/`, `components/`, `world/`, `content/`, `lib/`, `public/` and `out/` for:
- phone number patterns
- UK postcode patterns
- full dates of birth
- a private deny-list (surname, town, employer and client names)

The deny-list is itself private, so it lives only in a GitHub Actions secret and a git-ignored `.env.local`, and never in the public repo. A final manual read-through is part of acceptance.

| Rule | Where it applies in this design |
| --- | --- |
| P1 Name | "Imad" only, in the hero, link bar, title tag and share image. The surname appears nowhere on the site or in the repo, including the email address and commit metadata. The GitHub display name "3mad" is already surname-free. |
| P2 Age | "19" in About only. No date of birth anywhere, including metadata. |
| P3 Work | "Apprentice engineer building AI and automation on enterprise systems". No employer or client names in copy, alt text, commit messages or the share image. |
| P4 Location | "UK" in About only. No town in copy, metadata or image EXIF; the build strips EXIF from every image. |
| P5 Contact | GitHub and email (0x3mad.ai@gmail.com) links only (D17). No phone number. The email is a `mailto:` link, not a form. |
| P6 Projects | Generic descriptions only. No screenshots of company systems; the 3D scenes use synthetic data. |

## 9. Hosting

| | Vercel (Hobby) | S3 plus CloudFront |
| --- | --- | --- |
| Cost | Free. Hobby includes 100 GB of fast data transfer a month and is for personal, non-commercial use, which a portfolio is ([Vercel Hobby plan](https://vercel.com/docs/plans/hobby)). | About free. The CloudFront flat-rate Free plan is $0 a month with 1M requests and 100 GB, and pay-as-you-go keeps the 1 TB a month perpetual free tier ([CloudFront flat-rate plans](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html)). S3 storage for a 2 MB site is a few pence. A Route 53 zone is $0.50 a month only if a domain is added. A $1 budget alarm guards against surprises. |
| Setup effort | About an hour. Connect the repo and get preview URLs per PR for free. | About a day. Write the Terraform: private bucket, Origin Access Control, distribution, response headers policy (CSP, HSTS), a GitHub OIDC role and the budget alarm. |
| What it shows on a CV | That he can deploy a front end. | Infrastructure as code, CDN and caching, IAM least privilege, keyless CI with OIDC, and security headers. This is the cloud skill set applied ML roles ask for when models go to production. |

**Recommendation: S3 plus CloudFront, managed with Terraform.**
- The extra day fits before the 31 January 2027 deadline.
- The CV signal matches the audience.
- The deploy has no stored AWS keys, because GitHub Actions assumes the role through OIDC.
- **Trade-off accepted:** no per-PR preview URLs. Lighthouse and Playwright run against a local production build in CI instead.
- **Caveat to check at setup:** one AWS page says Free Tier accounts may not use flat-rate plans. If so, the site uses pay-as-you-go inside the 1 TB free tier, which costs the same for this traffic.

**Security headers** are set in the CloudFront response headers policy:
- `Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`

The page loads nothing from other domains. Fonts, the avatar, the models and the meshopt decoder are all self-hosted, so the CSP can stay strict. `'wasm-unsafe-eval'` is the narrow permission the meshopt WebAssembly decoder needs, and `blob:` images cover the runtime name atlas.

**Terraform state** lives in a separate S3 bucket, using the S3 backend's native lockfile (`use_lockfile = true`, Terraform 1.10 or later), so no DynamoDB table is needed. That state bucket and the OIDC provider are created once by hand, and everything else is in `infra/`.

**Share image:** `og.png` shows the name, the role and a still of the A1 network, but not the avatar. Link previews get copied around more than the site does, so third-party artwork stays out of them.

## 10. Development workflow (build phase)

Imad asked for these at the start of the session. They are set up at the start of the build session and run under the Superpowers process: `writing-plans`, then `subagent-driven-development` with `test-driven-development`.

### 10.1 Agents

Each agent is defined in `.claude/agents/`:

| Agent | Role | Tools | Skills it uses |
| --- | --- | --- | --- |
| `planner` | Orchestrator. Turns this document into a plan, splits it into the features in 10.2, starts one worker per feature in its own git worktree, merges features in order once the supervisor approves, and runs the build as a Workflow script. | All | writing-plans, codebase-design |
| `supervisor` | Reviews every feature branch before merge against this document, the requirement IDs the feature covers, P1 to P6 and N1 to N11. Sends specific fixes back to the worker and never edits code itself. | Read-only | interface-review, better-interface, thermo-nuclear-code-quality-review, deslop, review-animations, web-design-guidelines |
| `security-auditor` | Runs on every PR and before release. Checks: dependency audit and lockfile diff for new packages, gitleaks, the privacy gate, the CSP and headers in `infra/`, that the built page makes no third-party requests, and that workflows pin actions by SHA with least-privilege `permissions:` and no `pull_request_target`. | Read-only plus audit commands | security-review |
| feature workers | Build one feature each, test first, in their own worktree. Commit after each passing step. | All, inside the worktree | gsap-*, r3f-*, better-*, emil-design-eng, animation-performance |

### 10.2 Features, worktrees and build order (R6)

R6 sets the order in which features merge. Since D28 the order is `docs/PLAN.md` section 7. Work can start in parallel worktrees where files don't overlap, but each feature merges only after the one before it.

| Order | Branch | Covers |
| --- | --- | --- |
| 0, 1 | `feat/foundation`, `feat/look`, `feat/ml-data` | merged on Vite |
| 2 | `feat/nextjs` | Port everything built to Next.js 16 with a static export, projects to MDX with Zod, README, ARCHITECTURE and the first HOW-TO guides, AI process files to `docs/archive/`. The site looks the same as before |
| 3 | `feat/world-blockout` | Grey placeholder shapes for the six stops (replaced by Blender models in the stop branches, D29), the camera route, scroll stepping and clickable stops; Imad reviews layout and camera |
| 4 | `feat/stop-input` | Portrait, ring, the Blender network, the data-stream particles and the baked textures |
| 5 | `feat/stop-loss` | Blender loss terrain with 8 project slots (`ProjectSlot_1` to `ProjectSlot_8`), projects placed by `order`, and the decorative ball |
| 6 | `feat/stop-traces` | Blender trace tracks, Antumbra's stop |
| 7 | `feat/stop-embedding-tools` | Blender embedding clusters and tool constellation centrepiece |
| 8 | `feat/output-sound-cursor` | Output reveal, sound (D25) and the custom cursor (A6) |
| 9 | `feat/release` | Phone tuning, fallback stills, a speed pass, then deploy to S3 and CloudFront with the domain |

Each step ends with screenshots for Imad and a check that the HOW-TO guides still match the code.

**At each milestone** (the end of each row), the worker uses the `webapp-testing` skill:
- screenshot every section at 1280px and 360px wide
- look at the screenshots
- log the frame rate in `docs/perf-log.md`

The supervisor checks that log before approving the merge.

### 10.3 Git, GitHub and CI/CD

- **Repository:** public, `imadk07/portfolio`.
  - Commits use the GitHub noreply address for this repo only.
  - Every commit follows Conventional Commits.
  - Workers push their branch after every completed task.
  - Each feature merges through a pull request.
  - `main` is protected: CI must pass, history stays linear, and merges are squashed.
- **`ci.yml` steps** (runs on every pull request and every push to `main`):
  1. `tsc --noEmit`
  2. Oxlint
  3. Vitest
  4. `next build`
  5. bundle gate (N4)
  6. Lighthouse CI (N3, N7)
  7. Playwright (N5, N6, N7, N8, N9)
  8. privacy gate
  9. `npm audit --audit-level=high`
  10. gitleaks
- **CI hygiene:** every third-party action is pinned to a full commit SHA. Dependabot watches npm and GitHub Actions.
- **`deploy.yml`** (on `main`): build, assume the AWS role through OIDC, `aws s3 sync --delete`, then a CloudFront invalidation, then the N10 smoke test.

## 11. Decisions made in this design session

These continue the numbering of the decisions table in `REQUIREMENTS.md`.

| ID | Decision |
| --- | --- |
| D6 | Visual direction A, Portrait: a palette taken from Imad's GitHub avatar, a large serif name, and the avatar in a crimson ring linking to GitHub. |
| D7 | Overrides C1 and the "learning items labelled" part of S4. The Stack lists every tool as one Imad uses, with no learning labels, whether or not it appears in a listed project. S6 Now learning is dropped from v1. |
| D8 | P1 covers the site and the repo: no surname anywhere in either. The contact email is the surname-free 0x3mad.ai@gmail.com. |
| D9 | Hosting is S3 plus CloudFront, managed with Terraform, on Imad's existing AWS account. This settles D5. |
| D10 | The Stack becomes a 3D token constellation: hovering draws co-usage lines between tools (changed by D29: any lines are decoration). In revision 2 this is A5, built from the Blender chrome token, and A4 is the attention block. |
| D11 | The look is a dark studio with glass and chrome: Lightformer softboxes, physical chrome, at most 2 transmission objects, AgX tone mapping, materials set in code. |
| D12 | One GPGPU particle system runs the whole page: 65,536 particles on desktop and 16,384 on phones, morphing between four shapes, with WebGL2 now and WebGPU later behind one module (superseded by D24, D27 and D29). |
| D13 | Blender is used only for hand-shaped assets (hero core, token, portal, optional plinth), from committed Python scripts run headless with `--factory-startup`. No downloaded assets, and the Blender MCP server is not used. |
| D14 | Interactions run real ML: a trained MLP from committed weights, real gradient descent with a learning-rate slider, and real attention weights from SmolLM2-135M, including grouped-query attention (superseded by D29). |
| D15 | Post-processing is selective bloom plus light grain, lowered or off on phones. |
| D16 | The custom cursor is a Must (A6). |
| D17 | 8 December 2026: the contact links are GitHub and email only. See D17 in `REQUIREMENTS.md`. |
| D18 | 8 December 2026: the N3 budget is Lighthouse mobile LCP of 2.5 s or less. See D18 in `REQUIREMENTS.md`. |
| D19 | 8 December 2026: tests only where they protect something real. See D19 in `REQUIREMENTS.md`. |
| D20 | 12 December 2026: Antumbra is the first of 3 project cards. See D20 in `REQUIREMENTS.md`. |
| D21 | 12 December 2026: Imad approved the Blender models (hero core and token) and the glass look: the glow card, the front softbox, phone glass at IOR 1.7 with clearcoat, and chromatic aberration on High only. See section 5.3. |
| D22 | 12 December 2026: no in-progress wording on the site; project cards drop the status line and show a Result row only for real results. See D22 in `REQUIREMENTS.md`. |
| D23 | 12 December 2026: a per-section camera shot list was proposed; its moves became the moves between stations in D24. |
| D24 | 13 December 2026: the site becomes one scroll-driven 3D world with a stop per section. First drafted as a model factory; revised the same day by D27. See 5.0, section 6 and D24 in `REQUIREMENTS.md`. |
| D25 | 13 December 2026: sound effects only, synthesised in code, muted by default. See 5.7. |
| D26 | 13 December 2026: KTX2 textures with KTX-Software 4.4.2; compressed outputs are committed and CI only verifies them. See 5.4 and D26 in `REQUIREMENTS.md`. |
| D27 | 13 December 2026: the world is the inside of a model, not a factory: six stops on a data stream, shapes generated from the real ML data and Blender only for the hero pieces (both superseded by D29). Attention (A4, A11) is dropped and its data no longer ships. See 5.0 and D27 in `REQUIREMENTS.md`. Imad approved the six-stop layout and camera route the same day. |
| D28 | 13 December 2026: Imad approved `docs/PLAN.md`: Next.js 16 static export, projects as MDX checked by Zod, the plain folder structure and code rules, HOW-TO guides, and the new order of work. See 7.1, 7.2, 7.4 and 10.2. |
| D29 | 13 December 2026: Imad decided that every stop's subject is modelled in Blender, with baked lighting, and that no ML runs in the browser. The terrain has 8 project slots as named empties; the data-stream particles stay a code shader; baked textures may reach 3 MB. `lib/ml` and `scripts/ml` are removed. See 5.0 to 5.6 and D29 in `REQUIREMENTS.md`. |

## 12. Before launch (outside the code)

- Add a README to `study-notes-search`, and pin it with PR1 and PR2 on the GitHub profile. The portrait links there, so it is the next thing an interviewer sees.
- The GitHub bio lists RAG, agentic systems and data pipelines. Keep the bio and the Stack section consistent, and be ready to talk through any listed tool: the success measure is an interviewer picking something from the site to ask about.

## 13. Sources

- three.js GPUComputationRenderer: https://threejs.org/docs/pages/GPUComputationRenderer.html
- drei MeshTransmissionMaterial: https://drei.docs.pmnd.rs/shaders/mesh-transmission-material
- react-postprocessing Bloom: https://react-postprocessing.docs.pmnd.rs/effects/bloom
- GSAP SplitText: https://gsap.com/docs/v3/Plugins/SplitText/
- GSAP 3.13 release: https://gsap.com/blog/3-13/
- glTF Transform CLI: https://www.npmjs.com/package/@gltf-transform/cli
- meshoptimizer glTF notes: https://github.com/zeux/meshoptimizer/tree/master/gltf
- Vite 8 and Rolldown: https://vite.dev/blog/announcing-vite8
- Tailwind CSS v4: https://tailwindcss.com/blog/tailwindcss-v4
- React Three Fiber v9 migration: https://r3f.docs.pmnd.rs/tutorials/v9-migration-guide
- R3F scaling performance: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- drei PerformanceMonitor: https://drei.docs.pmnd.rs/performances/performance-monitor
- drei AdaptiveDpr: https://drei.docs.pmnd.rs/performances/adaptive-dpr
- GSAP with React (`useGSAP`): https://gsap.com/resources/React/
- Lenis README: https://github.com/darkroomengineering/lenis
- Oxlint: https://oxc.rs
- CloudFront flat-rate plans: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html
- CloudFront pricing: https://aws.amazon.com/cloudfront/pricing/
- Vercel Hobby plan: https://vercel.com/docs/plans/hobby
- Vercel limits: https://vercel.com/docs/limits
