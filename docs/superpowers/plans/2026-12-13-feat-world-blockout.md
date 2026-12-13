# feat/world-blockout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the page into the model factory as grey boxes: seven stations built by a headless Blender script, a camera that holds at each station and travels between them on scroll with snapping, a clickable hotspot per station with a keyboard Stations list, the text sections placed at their stations, and a still per station when there is no 3D. Imad then judges the layout and camera before anything is detailed.

**Architecture:** One data file, `src/world/stations.json`, holds every position: stations, camera keyframes for desktop and phone, travel waypoints and hotspots. The Blender script reads it to build the grey boxes and the preview renders, and the site reads it to move the camera, so the two cannot drift apart. The page stays a normal document. Empty *travel* spacers between sections carry the camera moves, and ScrollTrigger maps them to `scrollState` and snaps only inside them. GSAP loads in the lazy 3D chunk, so the initial bundle is unchanged.

**Tech Stack:** React 19.3.1, R3F 9.8.2, drei 10.7.9, three 0.187.0, GSAP 3.15.1 (core and ScrollTrigger, new), Blender 5.2.2 LTS headless, `@gltf-transform/cli` 4.5.1, Playwright 1.65.1.

**Spec:** `REQUIREMENTS.md` (A2, R5, R6, N1, N3 to N7, D20, D21, D22, D24; wins on any conflict); `docs/DESIGN.md` revision 3, sections 5.0, 5.4, 5.6, 6, 7.2 and 7.3; `docs/REDESIGN-world.md`.

## Global Constraints

- First name "Imad" only. No surname in any file, commit, image or image metadata (P1, D8). Contact email `0x3mad.ai@gmail.com`.
- No em dashes in copy, docs or commit messages. All user-facing strings in `src/content.ts`, including the station names.
- GSAP 3.15.1 exact (published 4 November 2026), installed with `npm install --save-exact --before=2026-12-01`, under GSAP's standard no-charge licence. No other new npm packages. No Lenis (deferred by D24).
- Blender headless only: `/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python <script>`. Never the Blender MCP server. Primitives only, with nothing downloaded.
- No KTX-Software install; it waits for Imad. The blockout has no textures.
- Budgets: models at most 300 KB per file and 1.5 MB in total (R5 as revised by D24); initial JS under 500 KB gzipped (N4); LCP 2.5 s or less (N3); at most 2 transmission objects (D11).
- Text first: every section's text stays in the server HTML in reading order and works without JavaScript. Travel spacers have no height unless the world is mounted.
- Per-frame data through `scrollState`, `pointerState` and `quality` only. No React state per frame.
- Tests (D19): no new unit tests. New cases go only in `e2e/smoke.spec.ts`, and the accessibility check runs as it is.
- Conventional Commits, one per passing step, each ending with the worker's `Co-Authored-By:` trailer. Run `npm run check:all` before each push, and push after each task.

## Rulings made while planning

- **ScrollTrigger, not Observer** (DESIGN 6): native scroll keeps text first, find in page, keyboard scrolling and anchors working.
- **Station order:** quality control comes before the training bay, so the Antumbra card stays first in Projects (D20). `docs/REDESIGN-world.md` had them the other way round.
- **Single source of positions:** `stations.json`, read by both Blender and the site, instead of exporting camera empties from Blender.
- **Long jumps cut:** a Stations-list or hotspot jump that skips more than one station fades the canvas for 200 ms and cuts to the target keyframe, rather than flying through the whole factory.
- **The model core band** is a short section with the station name as its heading and the A4 caption as its body, until `feat/station-core` builds the attention stages.

## Review Focus

1. A keyboard user tabbing to a link inside a section: the browser scrolls it into view, and that must never set off a snap, because snapping only acts when scrolling stops inside a travel zone. Verified in Task 5.
2. A jump from station 1 to station 7 (Stations list, hotspot or `#contact` in the URL): a short fade and a cut, not a flight through walls. Verified in Task 6.
3. A resize or rotation mid-page, including crossing the 768 px breakpoint: the spacers change height, ScrollTrigger refreshes, and the camera switches between the phone and desktop keyframes at the same station. Verified in Task 5.
4. Reduced motion switched on while the page is open: the canvas unmounts and the stills show, with no reload needed. Smoke case in Task 7.
5. Reading a long section on a 360 px phone (the Projects cards are several screens tall): the camera holds still and nothing snaps while reading. Verified in Task 5.

## Layout (DESIGN 5.0)

```
                        north (-z)
   +--------------------------------------------------------+
   |  [4 Training bay]        [5 Model core]   [6 Toolroom] |
   |   (-11, -7)               (0, -10)          (13, -9)   |
   |      ^                        ->               |  wall  |
   |      | line                                    v        |
   |  [2 Intake]        open factory floor    [3 Quality     |
   |   (-12, 6)                                 control]     |
   |      ^ conveyor in                         (12, 2)      |
   |                                                |        |
   |           [1 Control room, raised 4 m]   [7 Shipping    |
   |                  (0, 11)                   dock] (12,11)|
   +--------------------------------------------------------+
                        south (+z)       lift down off the edge
```

---

### Task 1: GSAP, the stations data and the station names

**Files:**
- Create: `src/world/stations.json`, `src/world/stations.ts`
- Modify: `package.json`, `package-lock.json`, `src/content.ts`

**Interfaces:**
- Produces:
  ```ts
  export type StationId = 'control-room' | 'intake' | 'quality-control' | 'training-bay' | 'model-core' | 'toolroom' | 'shipping-dock';
  export type Vec3 = readonly [number, number, number];
  export interface Keyframe { position: Vec3; target: Vec3; fov: number }
  export interface Station {
    id: StationId; anchor: string;          // the element id the station's hold zone starts at
    position: Vec3; hotspot: Vec3;
    camera: { desktop: Keyframe; phone: Keyframe };
    textSide: 'left' | 'right';
  }
  export interface Travel { from: StationId; to: StationId; via: readonly Vec3[]; targetVia: readonly Vec3[] }
  export const STATIONS: readonly Station[];   // in camera order, 7 entries
  export const TRAVELS: readonly Travel[];     // 6 entries, STATIONS[i] to STATIONS[i + 1]
  export function keyframe(station: Station, phone: boolean): Keyframe;
  ```
  `content.stations: Record<StationId, string>` holds the names: "Control room", "Intake", "Quality control", "Training bay", "Model core", "Toolroom", "Shipping dock". `content.ui.stationsLabel` is "Stations".
- [ ] **Step 1:** Install GSAP: `npm view gsap@3.15.1 time license`, then `npm install --save-exact --before=2026-12-01 gsap@3.15.1`. Commit `build: add gsap 3.15.1`.
- [ ] **Step 2: Write `stations.json`** with these starting values (metres, x east, z south, y up). They are tuned by eye in Task 5.

  | id | anchor | position | desktop camera position, target, fov | textSide |
  | --- | --- | --- | --- | --- |
  | control-room | hero | (0, 4, 11) | (0, 5.2, 13.5), (0, 2, -4), 35 | left |
  | intake | about | (-12, 0, 6) | (-8.5, 1.4, 9.5), (-12, 0.8, 4), 40 | right |
  | quality-control | projects | (12, 0, 2) | (7.5, 2.6, 5.5), (12, 1.2, 2), 32 | left |
  | training-bay | training-bay | (-11, 0, -7) | (-6.5, 6.5, -1.5), (-11, 0.8, -7), 32 | right |
  | model-core | model-core | (0, 0, -10) | (4.5, 1.2, -4.5), (0, 5, -10), 50 | left |
  | toolroom | stack | (13, 0, -9) | (8.5, 2.2, -7.5), (13, 2, -9), 40 | left |
  | shipping-dock | contact | (12, 0, 11) | (4, 16, 24), (0, 0, -1), 50 | left |

  Each phone keyframe is the desktop position moved 1.25 times further from its target, with fov plus 6. Each hotspot is the station position plus 2.5 m in y.

  Travel `via` points, one per travel, in order:
  - 1 to 2: (-4, 4, 12), a crane down
  - 2 to 3: (0, 9, 8), a crane up and across
  - 3 to 4: (0, 0.8, -1), a low-angle push
  - 4 to 5: (-5, 3, -4), a rising orbit
  - 5 to 6: (8, 2, -5), a truck east
  - 6 to 7: (10, 9, 6), a pull back

  Each `targetVia` is the midpoint of the two targets.
- [ ] **Step 3:** Write `stations.ts`. It imports the JSON and checks it once at module load: 7 stations, 6 travels, the ids in order, every number finite. It throws a clear error otherwise. Add the names to `content.ts`.
- [ ] **Step 4:** Run `npm run typecheck && npm run lint && npm run check:copy`. Expected: pass. Commit `feat(world): stations data and names`.

### Task 2: The grey-box world in Blender

**Files:**
- Create: `assets/blender/world/blockout.py`, `public/models/world_blockout.glb`, `docs/previews/world_blockout_top.png`, `docs/previews/world_blockout_persp.png`
- Modify: `scripts/check-models.ts` (300 KB per file, 1.5 MB total), `package.json` (a `models:world` script)

**Interfaces:**
- Consumes: `src/world/stations.json`, read with Python `json` and resolved relative to the script.
- Produces: a GLB with one node per station named `Station_<id>`, plus `Platform`, all with a single `Blockout` material. There are no cameras, lights or textures.
- [ ] **Step 1: Write `blockout.py`.** It builds from plain primitives at the JSON positions:
  - **Platform:** 36 x 0.6 x 28, with its top at y = 0.
  - **Control room:** a 6 x 3 x 3 box on four 4 m legs, with a separate front glass plane facing north.
  - **Intake:** a 2 x 0.8 x 8 conveyor running north, with 3 crates of 0.8 m.
  - **Quality control:** a gate made of two 3 m pillars and a lintel over a conveyor.
  - **Training bay:** a 6 x 1 x 4 table under a gantry of two posts and a beam.
  - **Model core:** a cylinder, radius 2.5 and 9 m tall, on a 0.3 m disc.
  - **Toolroom:** a 0.3 x 4 x 7 wall with 12 pegs of 0.4 m.
  - **Shipping dock:** a 4 x 0.3 x 4 lift with two 5 m posts and 3 crates.

  Every station gets a Bevel modifier (0.03 m), which is applied. Origins are centred and the mesh names are clear.
- [ ] **Step 2: Render two previews** with Eevee at 1600 x 1200, in the factory default font with no external assets:
  - an orthographic top-down view with each station's number and name as text objects, which are not exported
  - a three-quarter perspective from the south-west, at a 35 degree elevation

  Strip the render metadata, so no file paths are stamped, and check with `strings docs/previews/world_blockout_*.png | grep -c Users`, which must print 0.
- [ ] **Step 3: Export and compress.** Export glTF binary to `build/world_blockout.glb` with +Y up, applied modifiers and no cameras or lights. Then run `gltf-transform optimize build/world_blockout.glb public/models/world_blockout.glb --compress meshopt` through the `models:world` npm script.
- [ ] **Step 4:** Update `check-models.ts` to 300 KB per file and 1.5 MB in total, then run `npm run check:models`. Expected: pass, with the blockout well under 100 KB.
- [ ] **Step 5:** Commit `feat(world): grey-box factory from a headless Blender script`. Send the two preview paths to the controller, who passes them to Imad.

### Task 3: The world in the Stage

**Files:**
- Create: `src/world/World.tsx`
- Modify: `src/scenes/Stage.tsx`, `src/scenes/HeroCore.tsx`

**Interfaces:**
- Consumes: `STATIONS` (Task 1); the GLB (Task 2).
- Produces: `World` renders the platform and stations. `HeroCore` takes an optional `placement?: { position: Vec3; scale: number }`; when it is set, the ring sits in world space at the control room glass, not in screen space.
- [ ] **Step 1:** Write `World.tsx`. It loads `/models/world_blockout.glb` with `useGLTF(url, false, true)` (meshopt, no Draco). It replaces the material with one `MeshStandardMaterial` in `#3a3658` at roughness 0.85, so the studio environment lights it. Scene fog is `--color-bg-deep`, from 22 to 70 m.
- [ ] **Step 2: Update `Stage.tsx`.** The camera far plane is 120 and the initial camera is the control room keyframe. Mount `World` inside the existing `SceneBoundary` and `Suspense`.
- [ ] **Step 3:** The hero ring moves to the control room glass, at the glass plane's centre with a 1.6 m diameter. The glow card stays behind it.
- [ ] **Step 4: Verify** in `npm run dev` that the factory is visible behind the hero, with no console errors and the ring in the glass. Commit `feat(world): grey-box factory in the stage`.

### Task 4: Sections at their stations

**Files:**
- Create: `src/sections/Travel.tsx`, `src/sections/ModelCore.tsx`
- Modify: `src/App.tsx`, `src/sections/Projects.tsx`, `src/sections/SectionShell.tsx`, `src/sections/Hero.tsx`, `src/styles/theme.css`

**Interfaces:**
- Produces:
  - `<Travel index={i} />`, an empty `aria-hidden` div with `data-travel={i}`. Its height is `0` by default and `80svh` (`50svh` below 768 px) only under `html[data-world="on"]`.
  - `data-station-anchor="<id>"` on each station's first element.
  - Within Projects, the Antumbra card sits under the `projects` anchor. Then comes `<Travel index={2} />`, then the `training-bay` anchor (an `id="training-bay"` wrapper) around the other two cards.
- [ ] **Step 1:** Insert `Travel` between the sections in camera order: hero, about, projects (Antumbra), training bay, model core, stack and contact. That gives 6 travels.
- [ ] **Step 2: Add `ModelCore.tsx`.** It's a section with `id="model-core"`, the heading `content.stations['model-core']` at h2 and `content.captions.a4` as its body. Add `'model-core'` to the smoke test's heading check through `content`.
- [ ] **Step 3: Place each section's text** on its station's `textSide`. On desktop it's a column up to 34rem on that side, and the scrim from `SectionShell` fades away from the text. On phones it's full width with the current phone scrim. Contrast stays at least 4.5:1, so the accessibility check passes.
- [ ] **Step 4: Verify.** Run the smoke file and `e2e/a11y.spec.ts`; expected: pass. With JavaScript off, the page has no gaps. Commit `feat(sections): sections placed at their stations with travel spacers`.

### Task 5: Station camera, travel and snapping

**Files:**
- Create: `src/world/StationCamera.tsx`, `src/world/travel.ts`
- Modify: `src/scroll/scrollState.ts`, `src/scenes/StageGate.tsx`

**Interfaces:**
- Produces:
  ```ts
  // scrollState gains:
  station: number;   // index of the last station whose anchor has passed the viewport top, 0..6
  travel: number;    // 0..1 inside the travel after `station`, 0 while holding
  // travel.ts
  export function travelPath(t: Travel, from: Keyframe, to: Keyframe): { position: CatmullRomCurve3; target: CatmullRomCurve3 };
  export function cameraAt(station: number, travel: number, phone: boolean): Keyframe; // cached paths; fov eased with smoothstep
  export function attachWorldScroll(win?: Window): () => void; // ScrollTrigger setup, returns cleanup
  ```
- [ ] **Step 1: Implement `travel.ts`.**
  - The path for each travel is a centripetal `CatmullRomCurve3` through from-position, via and to-position, with the target likewise through `targetVia`. Paths are built once per breakpoint.
  - `attachWorldScroll` registers ScrollTrigger and creates one trigger per `[data-travel]`, with `start: 'top bottom'` and `end: 'bottom top'`, writing `travel` and `station`.
  - The snap is global: `snap: { snapTo: travelEnds, duration: { min: 0.5, max: 0.9 }, delay: 0.15, ease: 'power2.inOut', directional: true }`. Here `travelEnds` returns the nearer travel boundary only when the progress lies inside a travel zone, and otherwise the current progress, which means no snap.
  - Set `html[data-world="on"]` before creating the triggers, then call `ScrollTrigger.refresh()`.
  - Refresh on resize and when crossing 768 px.
- [ ] **Step 2: Implement `StationCamera.tsx`.**
  - In `useFrame`, `cameraAt(scrollState.station, scrollState.travel, phone)` gives the goal. Position, target and FOV are damped with lambda 4, and `updateProjectionMatrix` runs only when the FOV changes.
  - The hold drift is plus or minus 0.15 m over a 12 s cycle. On desktop the pointer adds up to 4 degrees of parallax, rotating about the target.
  - It replaces the fixed camera.
- [ ] **Step 3:** In `StageGate`, call `attachPointer` and `attachWorldScroll` once the Stage has mounted, and clean both up on unmount. GSAP is imported only from the lazy chunk. Check with `npm run check:bundle` that the initial chunk is unchanged within 2 KB.
- [ ] **Step 4: Verify** (Review Focus 1, 3 and 5) in `npm run build && npx vite preview`.
  - Scroll through all 6 travels at 1280 x 800 and at 360 x 780 phone emulation.
  - Stopping mid-travel snaps to the nearer station, and stopping inside a section never snaps.
  - Tabbing through every link in Projects causes no snap.
  - A resize from 1280 to 360 at the training bay keeps the camera at the training bay.
  - Record a frame sequence of each travel: 8 frames per travel through `page.mouse.wheel`, saved to `docs/milestones/world-blockout/travel-<n>-<k>.png`.
  - Tune the keyframes in `stations.json` until every station frames its subject with the text side clear.
- [ ] **Step 5:** Commit `feat(world): station camera with travel and snapping`.

### Task 6: Hotspots and the Stations list

**Files:**
- Create: `src/world/Hotspots.tsx`, `src/sections/StationsNav.tsx`, `src/world/jump.ts`
- Modify: `src/App.tsx`, `src/sections/LinkBar.tsx`

**Interfaces:**
- Produces: `jumpTo(id: StationId): void` in `jump.ts`.
  - It scrolls to the station's anchor. The scroll is smooth when the jump is to the next or previous station, or when the station is already in view.
  - Otherwise it sets `html[data-cut]`, which fades the canvas out over 200 ms, scrolls instantly, then fades back in.
  - Hash changes go through it too.
- [ ] **Step 1:** Write `Hotspots.tsx`. Each `hotspot` is a 0.25 m sphere with a ring billboard in `--color-text-secondary`, raised to the signal colour above 1 on hover so it blooms. Hover raycasting runs at 30 Hz from `pointerState`, and the cursor becomes a pointer over a hotspot. Click and tap call `jumpTo`.
- [ ] **Step 2: Write `StationsNav.tsx`.**
  - It's `<nav aria-label={content.ui.stationsLabel}>` with an ordered list of 7 links (`href="#<anchor>"`, the text is the station name).
  - On desktop it's a vertical list at the right edge: dots, with the label visible on hover and focus and always available to screen readers. On phones it's a row of 44 px dots at the bottom edge.
  - Links work without JavaScript as plain anchors. With JavaScript they call `jumpTo`, and the current station's link has `aria-current="location"`.
- [ ] **Step 3: Verify** (Review Focus 2). Clicking each hotspot lands on its station. The Stations list jump from 1 to 7 fades and cuts. Loading `/#contact` opens at the dock. Tab order is: link bar, then the Stations list, then the content. Run the smoke file and the accessibility check; expected: pass.
- [ ] **Step 4:** Commit `feat(world): clickable stations and a keyboard Stations list`.

### Task 7: A still per station for reduced motion and no WebGL

**Files:**
- Create: `scripts/capture-stills.ts`, `public/stills/<id>-desktop.jpg`, `public/stills/<id>-phone.jpg`, `src/sections/StationStill.tsx`
- Modify: `src/world/StationCamera.tsx` (still mode), each section that starts a station, `src/scenes/StageGate.tsx`, `e2e/smoke.spec.ts`

**Interfaces:**
- Produces:
  - `?still=<index>` mounts the Stage regardless of motion settings and locks the camera to that keyframe without damping. It hides the DOM text with `html[data-capture]` and dispatches `portfolio:still-ready` after 3 rendered frames with the model loaded.
  - `<StationStill id>` is a `<picture>` with `alt=""` and `loading="lazy"`, phone and desktop sources, positioned behind the section text. It shows by default and is hidden under `html[data-world="on"]`.
- [ ] **Step 1:** Write `capture-stills.ts`. Against `vite preview` it captures each station at 1280 x 800 (desktop) and 390 x 844 at DPR 1.5 (phone), as JPEG at quality 80. The total must be at most 1.2 MB, and the script fails above that.
- [ ] **Step 2:** Add `StationStill` to each station. In `StageGate`, listen for `(prefers-reduced-motion: reduce)` changes: switching it on unmounts the Stage and removes `data-world` (Review Focus 4).
- [ ] **Step 3: Extend the smoke cases.**
  - Reduced motion: 7 station stills are attached, and the first is visible.
  - No WebGL: the same.
  - New case: start with motion, then emulate `reducedMotion: 'reduce'` through `page.emulateMedia`. The canvas count drops to 0 and the first still becomes visible.
- [ ] **Step 4:** Run the whole smoke file; expected: pass. Commit `feat(world): station stills for reduced motion and no WebGL`.

### Task 8: Milestone

**Files:**
- Create: `docs/milestones/world-blockout/*.png`
- Modify: `docs/perf-log.md`, `docs/DESIGN.md` (keyframe values as tuned, if they moved)

- [ ] **Step 1: Screenshots.** Take each station at 1280 and 360, plus the reduced-motion page at both widths. The travel frame sequences come from Task 5.
- [ ] **Step 2: Log fps** at each station, High at 1280 and Medium at 360 phone emulation, saying it's headless SwiftShader.
- [ ] **Step 3: Run checks.** Run `npm run check:all`, the full Playwright suite and Lighthouse locally (`npx lhci autorun`). Expected: LCP is still under 2.5 s, with the hero text as the LCP element.
- [ ] **Step 4:** Commit `docs: world-blockout milestone shots and perf rows`. Then run the supervisor and security reviews, push, and open the PR. The merge uses `--author-email 180563319+imadk07@users.noreply.github.com`, and the PR waits for Imad's review of the layout and camera.
