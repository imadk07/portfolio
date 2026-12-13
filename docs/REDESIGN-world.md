# Redesign plan: from a page with 3D behind it to a 3D world you scroll through

Draft, 12 December 2026. On 13 December 2026 Imad chose Option A, the model factory. The other decisions in section 6 are still open. Nothing in it is built yet.

Recorded as D24. `docs/DESIGN.md` revision 3 (section 5.0) is the working version: it visits quality control before the training bay, so the Antumbra card stays first in Projects (D20), and it gives every station a position on the platform.

## 1. What the references do that this site doesn't yet

I read the four case studies Imad sent. These are the techniques they share, and where this site stands today.

| Technique | Who does it | Where this site is today |
| --- | --- | --- |
| **One world, not a page.** Every section is a place in a single 3D environment, framed like a film shot. Scroll moves you from one place to the next. | More Than a Portfolio, Bruno Simon | Text sections in a column, with one glass ring floating on a fixed stage behind them. |
| **Objects are the navigation.** Click the monitor to see the work, the photo frame for About. | ULTRAGRID, Weisdevice | A plain link bar. Nothing in 3D can be clicked. |
| **Lighting baked in Blender.** Most surfaces use a cheap unlit material with the lighting painted into a texture, so the scene looks rich and costs almost nothing to draw. Only one or two hero objects use real-time materials. | Weisdevice (nearly everything unlit), Bruno Simon (a palette texture) | Real-time lights and a glass material on everything 3D. |
| **Scenes, not a scroll bar.** Scroll is read as input and steps the camera from scene to scene, snapping where a moment needs to land. | More Than a Portfolio (GSAP Observer, snap scenes) | Scroll position mapped straight onto the 3D; no scenes. |
| **Instancing and small, compressed textures.** Repeated things are drawn once, and textures are compressed GPU formats. | All four | Two small models. No textures yet. |
| **Pause what isn't seen.** Rendering stops when a project panel covers the world, and hover checks run at 30 per second, not every frame. | Weisdevice, More Than a Portfolio | Not yet needed. |
| **Sound as feedback, off by default.** | More Than a Portfolio, Bruno Simon, Weisdevice | Planned as A9 (Could). |

What not to copy: their worlds, characters and looks are theirs. We take the techniques and build our own world around Imad's work.

## 2. Concept: two options

Both keep the night palette from the avatar (indigo, mist, crimson), the glass ring around the portrait, and every real-ML interaction already built or planned.

### Option A, recommended: the model factory

A night-time production line on a floating platform. Data goes in at one end and a deployed model comes out at the other. Scrolling follows the work down the line. This is Imad's pitch made physical: he builds ML that holds up in production.

| Station on the line | Section | What's there (3D subject) | Real ML in it |
| --- | --- | --- | --- |
| 1. Control room window | Hero | The glass ring and portrait set into the control room glass, looking down the whole line. | A1 network running on the pointer. |
| 2. Intake | About | Data arriving on a conveyor as glowing particles and crates. | Particles form the two-moons data the network was trained on. |
| 3. Training bay | Projects, card 2 and the loss surface | A terrain table under a gantry: the loss surface, with the ball rolling downhill. | A3 gradient descent and the learning-rate slider. |
| 4. Model core | Attention band | A tall glass core where tokens light up and attention heads fan out. | A4 SmolLM2 attention. |
| 5. Quality control | Antumbra | An inspection gate scanning parcels for traces: covered paths pass in white, uncovered ones are flagged crimson. | The Antumbra idea, shown with synthetic traces. |
| 6. Toolroom wall | Stack | Chrome tools on a pegboard, one per technology, which swing when touched. | A5 co-usage lines. |
| 7. Shipping dock | Contact | Crates leaving on a lift, the whole line visible behind. | None. |

### Option B: the lab

A single night-time ML lab room, seen from an angled overhead camera. Each bench is a section: click one and the camera flies in. It's calmer and quicker to build, but it's closer to the desk-as-menu idea that is already common, and a room suits clicking more than scrolling.

## 3. How it gets built

Same stack as now: React, React Three Fiber, GSAP and Blender run headless. These change:

1. **A world built in Blender, with baked lighting.** Model the whole platform in Blender with Python, then bake its lighting into one or two texture atlases. In the browser, the world uses a cheap unlit material reading those textures. Only the glass ring, the model core and the chrome tools keep real-time materials. This is the single biggest jump in how rich it looks.
2. **No downloaded assets.** Everything is modelled from scratch in code, in Blender (D4). The references used bought or free Sketchfab models; we can't. That makes the world simpler and more stylised, which suits the palette, but it's the main cost in time.
3. **Compressed textures.** Bake to PNG, then compress to KTX2 (Basis Universal) with gltf-transform, which needs the KTX-Software command-line tool installed with Homebrew, if Imad agrees. If not, WebP textures work, at a larger GPU memory cost.
4. **Scenes and snapping.** Replace the plain scroll mapping with a scene sequencer: one camera keyframe per station, GSAP Observer and ScrollTrigger to move between them, and a snap at each station. The shot list's moves (orbit, crane, low-angle push, wide reveal) become the moves between stations.
5. **Clickable stations.** Each station has a hover state and a click that jumps the camera there, with a keyboard-reachable list of the same links for accessibility.
6. **Project panels.** Opening a project slides a panel over the world, pauses rendering underneath and dims the scene.
7. **Performance rules from the references.** Instancing for crates, particles and tools; frustum culling; hover checks at 30 per second; render paused behind panels; a phone preset that drops the glass to a cheaper material and lowers resolution.
8. **Sound, off by default.** A9 is promoted to Should: a quiet ambient hum and small click sounds, with a toggle. (Settled by D25: sound effects only, no ambient hum or music.)

What stays as it is: all the text in content.ts, text loading before any 3D, the no-WebGL and reduced-motion fallbacks, the real ML data, CI and the quality gates.

## 4. Budgets, revised

| Item | Now | Proposed |
| --- | --- | --- |
| World model (glb, meshopt) | 1 MB total | 1.5 MB |
| Baked textures (KTX2) | none | 2 MB, loaded after the hero |
| Initial JavaScript | 500 KB gzipped | unchanged |
| Lighthouse LCP | 2.5 s | unchanged: text still comes first |
| Frame rate | 50 desktop, 30 phones (N1) | unchanged |

## 5. Order of work, replacing merges 2 to 10 of the roadmap

1. **World blockout.** Grey boxes for every station, the camera path between them, and scroll snapping. Imad reviews the layout and the camera before any detail is modelled.
2. **Blender world and bake.** Model the stations, bake the lighting, compress, and load. Preview renders go to Imad for approval, as with the ring.
3. **Hero station.** Portrait, ring, A1 network and particles.
4. **Training bay.** A3 loss surface.
5. **Model core.** A4 attention.
6. **Quality control.** The Antumbra station.
7. **Toolroom and intake.** A5 tools and the data particles.
8. **Panels, clickable stations and sound.**
9. **Resilience and release.** Phone tuning, fallback stills, performance pass, then deploy and the domain.

## 6. Decisions for Imad

1. ~~The factory or the lab.~~ Decided on 13 December 2026: the model factory.
2. ~~Whether to install KTX-Software for compressed textures.~~ Decided on 13 December 2026: yes, version 4.4.2 from the official Khronos installer (D26).
3. ~~Whether sound moves up from Could to Should.~~ Decided on 13 December 2026: yes, sound effects only (D25).

Once these are settled, the build session updates DESIGN.md and the roadmap, and starts with the blockout.
