# feat/world-blockout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the page into the inside of a model as a blockout. Six stops are placed as simple placeholder shapes along a data stream drawn as a plain line. The camera holds at each stop and travels along the stream between them on scroll, snapping only in the travel. Each stop gets a clickable hotspot, with a keyboard Stops list. The text sections are placed at their stops, and each stop has a still for when there is no 3D. Imad then judges the layout and camera before anything is detailed.

**Architecture:** One data file, `src/world/stations.json`, holds every position: the stops, the stream's control points, camera keyframes for desktop and phone, travel waypoints and hotspots. Everything in the blockout is built in code from that file, so there is no Blender and nothing to download in this branch. The page stays a normal document. Empty *travel* spacers between sections carry the camera moves, and ScrollTrigger maps them to `scrollState`, snapping only inside them. GSAP loads in the lazy 3D chunk, so the initial bundle is unchanged.

**Tech Stack:** React 19.3.1, R3F 9.8.2, drei 10.7.9, three 0.187.0, GSAP 3.15.1 (core and ScrollTrigger), Playwright 1.65.1.

> **D28 note:** this plan predates the move to Next.js. It is replanned on top of `feat/nextjs` with the folder structure in `docs/PLAN.md` section 4 (`world/stations.ts`, `world/stops/`, `components/`) before any task runs.

**Spec:** `REQUIREMENTS.md` (A2, R5, R6, N1, N3 to N7, D20, D21, D22, D24, D27; wins on any conflict); `docs/DESIGN.md` revision 3, sections 5.0, 5.4, 5.6, 6, 7.2 and 7.3.

## Global Constraints

- First name "Imad" only. No surname in any file, commit, image or image metadata (P1, D8). Contact email `0x3mad.ai@gmail.com`.
- No em dashes in copy, docs or commit messages. All user-facing strings live in `src/content.ts`, including the stop names.
- GSAP 3.15.1 exact (published 4 November 2026, already committed on the branch as `b7f908d`), under GSAP's standard no-charge licence. No other new npm packages. No Lenis (deferred by D24).
- No factory props (D27). Placeholders are plain shapes in a neutral grey; the real shapes come from the ML data in later branches.
- No Blender and no textures in this branch. The Blender hero pieces and KTX2 (D26) start in `feat/world-look`.
- Budgets: initial JS under 500 KB gzipped (N4); LCP 2.5 s or less (N3); at most 2 transmission objects (D11).
- Text first: every section's text stays in the server HTML in reading order and works without JavaScript. Travel spacers have no height unless the world is mounted.
- Per-frame data goes through `scrollState`, `pointerState` and `quality` only. No React state per frame.
- Tests (D19): no new unit tests. New cases go only in `e2e/smoke.spec.ts`, and the accessibility check runs as it is.
- Conventional Commits, one per passing step, each ending with the worker's `Co-Authored-By:` trailer. Run `npm run check:all` before each push, and push after each task.

## Rulings made while planning

- **ScrollTrigger, not Observer** (DESIGN 6): native scroll keeps text first, find in page, keyboard scrolling and anchors working.
- **Stop order:** the agent trace graph (Antumbra) comes before the loss landscape, so the Antumbra card stays first in Projects (D20).
- **Single source of positions:** `stations.json`, read by the site; the Blender hero pieces in `feat/world-look` will read it too.
- **Long jumps cut:** a Stops-list or hotspot jump that skips more than one stop fades the canvas for 200 ms and cuts to the target keyframe, rather than flying the whole loop.
- **Output is a view, not a place:** stop 6 has no placeholder of its own. Its keyframe frames the whole loop, and its hotspot is the stream's last node beside the ring.

## Review Focus

1. A keyboard user tabbing to a link inside a section: the browser scrolls it into view, and that must never set off a snap, because snapping only acts when scrolling stops inside a travel zone. Verified in Task 4.
2. A jump from stop 1 to stop 6 (Stops list, hotspot or `#contact` in the URL): a short fade and a cut, not a flight around the loop. Verified in Task 5.
3. A resize or rotation mid-page, including crossing the 768 px breakpoint: the spacers change height, ScrollTrigger refreshes, and the camera switches between the phone and desktop keyframes at the same stop. Verified in Task 4.
4. Reduced motion switched on while the page is open: the canvas unmounts and the stills show, with no reload needed. Smoke case in Task 6.
5. Reading a long section on a 360 px phone (the Projects cards are several screens tall): the camera holds still and nothing snaps while reading. Verified in Task 4.

## Layout (DESIGN 5.0)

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

---

### Task 1: The stops data and the stop names

**Files:**
- Create: `src/world/stations.json`, `src/world/stations.ts`
- Modify: `src/content.ts`, `tsconfig.json` (only if JSON imports need `resolveJsonModule`)

**Interfaces:**
- Produces:
  ```ts
  export type StopId = 'input' | 'embedding' | 'traces' | 'loss' | 'tools' | 'output';
  export type Vec3 = readonly [number, number, number];
  export interface Keyframe { position: Vec3; target: Vec3; fov: number }
  export interface Stop {
    id: StopId; anchor: string;            // the element id the stop's hold zone starts at
    position: Vec3; hotspot: Vec3;
    camera: { desktop: Keyframe; phone: Keyframe };
    textSide: 'left' | 'right';
  }
  export interface Travel { from: StopId; to: StopId; via: readonly Vec3[]; targetVia: readonly Vec3[] }
  export const STOPS: readonly Stop[];     // in camera order, 6 entries
  export const TRAVELS: readonly Travel[]; // 5 entries, STOPS[i] to STOPS[i + 1]
  export const STREAM: readonly Vec3[];    // control points of the data stream, in flow order
  export function keyframe(stop: Stop, phone: boolean): Keyframe;
  ```
  `content.stops: Record<StopId, string>` holds the names: "Input", "Embedding space", "Agent trace graph", "Loss landscape", "Tool constellation", "Output". `content.ui.stopsLabel` is "Stops".
- [ ] **Step 1: Write `stations.json`** with these starting values (metres, x east, z south, y up). They are tuned by eye in Task 4.

  | id | anchor | position | desktop camera position, target, fov | textSide |
  | --- | --- | --- | --- | --- |
  | input | hero | (0, 1, 14) | (0, 1.4, 18.5), (0, 1, 9), 35 | left |
  | embedding | about | (-13, 2, 4) | (-7.5, 3, 8.5), (-13, 2, 3), 40 | right |
  | traces | projects | (-10, 5, -10) | (-3.5, 7, -4.5), (-10, 5, -10), 35 | left |
  | loss | loss-landscape | (4, -3, -13) | (0.5, -1.2, -6.5), (5, -3, -14), 32 | right |
  | tools | stack | (14, 3, -2) | (8.5, 3.6, 2.5), (14, 3, -2), 40 | left |
  | output | contact | (3, 1, 13) | (2, 28, 30), (0, 0, -1), 50 | left |

  Each phone keyframe is the desktop position moved 1.25 times further from its target, with fov plus 6; write the computed values in, rounded to 2 decimals. Each hotspot is the stop position plus 2.5 in y, except output, whose hotspot is its position.

  Travel `via` points, one per travel, in order:
  - 1 to 2: (-4, 4, 10), rising over the ring and banking left
  - 2 to 3: (-11, 9, -1), a crane up through the clusters
  - 3 to 4: (-3, 1, -10), a dive along a track
  - 4 to 5: (10, 2, -9), a rising orbit
  - 5 to 6: (12, 14, 14), a pull back

  Each `targetVia` is a one-element array holding the midpoint of the two targets.

  `stream`, in flow order: (0, 1, 6), (-8, 1.5, 6), (-13, 2, 4), (-13, 3.5, -3), (-10, 5, -10), (-3, 2, -13), (4, -2.5, -13), (11, 0, -9), (14, 3, -2), (9, 2, 8), (3, 1, 13).
- [ ] **Step 2: Write `stations.ts`.** It imports the JSON and checks it once at module load: 6 stops, 5 travels, the ids in order, at least 4 stream points, every number finite. Otherwise it throws `Error('stations.json: <what is wrong>')`. Add the names to `content.ts`.
- [ ] **Step 3: Check and commit.** Run `npm run typecheck && npm run lint && npm run check:copy`; expected: pass. Commit `feat(world): stops data and names`.

### Task 2: The placeholder world in the Stage

**Files:**
- Create: `src/world/World.tsx`, `src/world/Placeholders.tsx`, `scripts/capture-previews.ts`, `docs/previews/world_blockout_top.png`, `docs/previews/world_blockout_persp.png`
- Modify: `src/scenes/Stage.tsx`, `src/scenes/HeroCore.tsx`, `package.json` (a `previews` script)

**Interfaces:**
- Consumes: `STOPS`, `STREAM` (Task 1); `lossSurface` from `src/ml/lossSurface.ts`.
- Produces:
  - `World` renders the void, the stream line, the plot grid and the placeholders.
  - `HeroCore` takes an optional `placement?: { position: Vec3; scale: number }`; when it is set, the ring sits in world space at the Input stop instead of in screen space.
  - `?view=top` and `?view=persp` (dev and preview builds) lock the camera to a debug view for the previews.
- [ ] **Step 1: Write `Placeholders.tsx`.** One placeholder per stop, in `#3a3658` with `MeshStandardMaterial` at roughness 0.85, so the studio environment lights it:
  - **Input:** 3 rows of small spheres (radius 0.12) standing in for the A1 network (2, 8, 8 and 1 nodes), spaced along z from 6 to 13 behind the ring, plus thin lines between neighbouring layers.
  - **Embedding space:** 600 instanced points of radius 0.05 in 4 loose clusters inside an 8 m sphere around the stop.
  - **Agent trace graph:** 7 thin tubes (radius 0.03) branching from one root, through 3 levels of splits, about 8 m across. 2 of them are in `--color-signal`, standing in for uncovered paths.
  - **Loss landscape:** a 12 by 8 wireframe plane, 48 by 32 segments, with its heights from `lossSurface`.
  - **Tool constellation:** one instanced sphere of radius 0.18 per tool in `content.ts`, on a 2.5 m Fibonacci sphere.
- [ ] **Step 2: Write `World.tsx`.**
  - **Stream:** a `CatmullRomCurve3` through `STREAM`, drawn as a line in `--color-text-secondary` at opacity 0.6.
  - **Plot grid:** a 48 by 48 m grid at y = -5, with 1 m cells at opacity 0.06 and every 4 m at 0.12.
  - **Fog:** `--color-bg-deep`, from 18 to 70 m.
- [ ] **Step 3: Mount the world in `Stage.tsx`.** The camera far plane is 120 and the initial camera is the Input keyframe. Mount `World` inside the existing `SceneBoundary` and `Suspense`. The hero ring moves into world space at the Input stop, 1.6 m across, facing south. The glow card stays behind it.
- [ ] **Step 4: Write `scripts/capture-previews.ts`.** Against `vite preview` it opens `?view=top` (orthographic, straight down, covering the whole loop) and `?view=persp` (a three-quarter view from the south-west at 35 degrees elevation), at 1600 x 1200. It labels each stop with its number and name in a DOM overlay projected from `STOPS`, then writes the two PNGs to `docs/previews/`.
- [ ] **Step 5: Verify, then commit.**
  - In `npm run dev` the world is visible behind the hero, the ring sits at Input, and the console has no errors.
  - Run `npm run previews`; it writes both files.
  - Commit `feat(world): placeholder stops and data stream`.
  - Send the two preview paths to the controller, who passes them to Imad.

### Task 3: Sections at their stops

**Files:**
- Create: `src/sections/Travel.tsx`
- Modify: `src/App.tsx`, `src/sections/Projects.tsx`, `src/sections/SectionShell.tsx`, `src/styles/theme.css`

**Interfaces:**
- Produces:
  - `<Travel index={i} />`: an empty `aria-hidden` div with `data-travel={i}`. Its height is `0` by default, and `80svh` (`50svh` below 768 px) only under `html[data-world="on"]`.
  - Within Projects, the Antumbra card sits under the `projects` anchor, followed by `<Travel index={2} />`, then an `id="loss-landscape"` wrapper around the other two cards.
- [ ] **Step 1: Insert `Travel` between the sections** in camera order: hero, about, projects (Antumbra), the loss landscape cards, stack and contact. That gives 5 travels.
- [ ] **Step 2: Place each section's text on its stop's `textSide`.**
  - **Desktop:** a column up to 34rem on that side; the scrim from `SectionShell` fades away from the text.
  - **Phones:** full width with the current phone scrim.
  - Contrast stays at least 4.5:1.
- [ ] **Step 3: Verify, then commit.** Run the smoke file and `e2e/a11y.spec.ts`; expected: pass. With JavaScript off, the page has no gaps. Commit `feat(sections): sections placed at their stops with travel spacers`.

### Task 4: Stop camera, travel and snapping

**Files:**
- Create: `src/world/StationCamera.tsx`, `src/world/travel.ts`
- Modify: `src/scroll/scrollState.ts`, `src/scenes/StageGate.tsx`

**Interfaces:**
- Produces:
  ```ts
  // scrollState gains:
  station: number;   // index of the last stop whose anchor has passed the viewport top, 0..5
  travel: number;    // 0..1 inside the travel after `station`, 0 while holding
  // travel.ts
  export function travelPath(t: Travel, from: Keyframe, to: Keyframe): { position: CatmullRomCurve3; target: CatmullRomCurve3 };
  export function cameraAt(station: number, travel: number, phone: boolean): Keyframe; // cached paths; fov eased with smoothstep
  export function attachWorldScroll(win?: Window): () => void; // ScrollTrigger setup, returns cleanup
  ```
- [ ] **Step 1: Implement `travel.ts`.**
  - **Paths:** the position path for each travel is a centripetal `CatmullRomCurve3` through the from-position, `via` and the to-position. The target path does the same through `targetVia`. Paths are built once per breakpoint.
  - **Triggers:** `attachWorldScroll` registers ScrollTrigger and creates one trigger per `[data-travel]`, with `start: 'top bottom'` and `end: 'bottom top'`, writing `travel` and `station`.
  - **Snapping:** one page-wide trigger (start 0, end max) carries the snap: `snap: { snapTo: travelEnds, duration: { min: 0.5, max: 0.9 }, delay: 0.15, ease: 'power2.inOut', directional: true }`. `travelEnds` returns the nearer travel boundary when the progress lies inside a travel zone, and the input unchanged otherwise, which means no snap.
  - **Order:** set `html[data-world="on"]` before creating the triggers, then call `ScrollTrigger.refresh()`.
  - **Refresh:** on resize, and when crossing 768 px.
- [ ] **Step 2: Implement `StationCamera.tsx`.**
  - In `useFrame`, `cameraAt(scrollState.station, scrollState.travel, phone)` gives the goal.
  - Position, target and FOV are damped with lambda 4. `updateProjectionMatrix` runs only when the FOV changes.
  - **Hold drift:** plus or minus 0.15 m over a 12 s cycle. On desktop the pointer adds up to 4 degrees of parallax, rotating about the target.
  - It replaces the fixed camera.
- [ ] **Step 3: Wire it up in `StageGate`.** Call `attachPointer` and `attachWorldScroll` once the Stage has mounted, and clean both up on unmount. GSAP is imported only from the lazy chunk. Check with `npm run check:bundle` that the initial chunk is unchanged, within 2 KB.
- [ ] **Step 4: Verify** (Review Focus 1, 3 and 5) in `npm run build && npx vite preview`.
  - Scroll through all 5 travels at 1280 x 800, and at 360 x 780 with phone emulation.
  - Stopping mid-travel snaps to the nearer stop. Stopping inside a section never snaps.
  - Tabbing through every link in Projects causes no snap.
  - Resizing from 1280 to 360 at the loss landscape keeps the camera there.
  - Record a frame sequence of each travel, 8 frames per travel through `page.mouse.wheel`, to `docs/milestones/world-blockout/travel-<n>-<k>.png`.
  - Tune the keyframes in `stations.json` until every stop frames its subject with the text side clear.
- [ ] **Step 5: Commit** `feat(world): stop camera with travel and snapping`.

### Task 5: Hotspots and the Stops list

**Files:**
- Create: `src/world/Hotspots.tsx`, `src/sections/StopsNav.tsx`, `src/world/jump.ts`
- Modify: `src/App.tsx`

**Interfaces:**
- Produces: `jumpTo(id: StopId): void` in `jump.ts`.
  - It scrolls to the stop's anchor. The scroll is smooth when the jump is to the next or previous stop, or when the stop is already in view.
  - Otherwise it sets `html[data-cut]`, which fades the canvas out over 200 ms, scrolls instantly, then fades back in.
  - Hash changes go through it too.
- [ ] **Step 1: Write `Hotspots.tsx`.** Each `hotspot` is a 0.25 m sphere with a ring billboard in `--color-text-secondary`. On hover it is raised to the signal colour above 1, so it blooms. Hover raycasting runs at 30 Hz from `pointerState`, and the cursor becomes a pointer over a hotspot. Click and tap call `jumpTo`.
- [ ] **Step 2: Write `StopsNav.tsx`.**
  - It renders `<nav aria-label={content.ui.stopsLabel}>` with an ordered list of 6 links. Each link has `href="#<anchor>"` and the stop name as its text.
  - **Desktop:** a vertical list of dots at the right edge. Labels show on hover and focus, and are always available to screen readers.
  - **Phones:** a row of 44 px dots at the bottom edge.
  - Without JavaScript, the links work as plain anchors. With JavaScript, they call `jumpTo`, and the current stop's link has `aria-current="location"`.
  - Render it after `LinkBar` in `App`.
- [ ] **Step 3: Verify** (Review Focus 2).
  - Clicking each hotspot lands on its stop.
  - A jump from 1 to 6 in the Stops list fades and cuts.
  - Loading `/#contact` opens at Output.
  - Tab order is the link bar, then the Stops list, then the content.
  - The smoke file and the accessibility check pass.
- [ ] **Step 4: Commit** `feat(world): clickable stops and a keyboard Stops list`.

### Task 6: A still per stop for reduced motion and no WebGL

**Files:**
- Create: `scripts/capture-stills.ts`, `public/stills/<id>-desktop.jpg`, `public/stills/<id>-phone.jpg`, `src/sections/StopStill.tsx`
- Modify: `src/world/StationCamera.tsx` (still mode), each section that starts a stop, `src/scenes/StageGate.tsx`, `e2e/smoke.spec.ts`

**Interfaces:**
- Produces:
  - `?still=<index>` mounts the Stage regardless of motion settings and locks the camera to that keyframe without damping. It hides the DOM text with `html[data-capture]` and dispatches `portfolio:still-ready` after 3 rendered frames.
  - `<StopStill id>`: a `<picture>` with `alt=""` and `loading="lazy"`, with phone and desktop sources, positioned behind the section text. It shows by default and is hidden under `html[data-world="on"]`.
- [ ] **Step 1: Write `capture-stills.ts`.** Against `vite preview` it captures each stop at 1280 x 800 (desktop) and at 390 x 844, DPR 1.5 (phone), as JPEG at quality 80. The script fails if the total is over 1.2 MB.
- [ ] **Step 2: Add `StopStill` to each stop.** In `StageGate`, listen for `(prefers-reduced-motion: reduce)` changes. Switching it on unmounts the Stage and removes `data-world` (Review Focus 4).
- [ ] **Step 3: Extend the smoke cases.**
  - **Reduced motion:** 6 stop stills are attached, and the first is visible.
  - **No WebGL:** the same.
  - **New case:** start with motion, then emulate `reducedMotion: 'reduce'` through `page.emulateMedia`. The canvas count drops to 0 and the first still becomes visible.
- [ ] **Step 4: Run and commit.** Run the whole smoke file; expected: pass. Commit `feat(world): stop stills for reduced motion and no WebGL`.

### Task 7: Milestone

**Files:**
- Create: `docs/milestones/world-blockout/*.png`
- Modify: `docs/perf-log.md`, `docs/DESIGN.md` (keyframe values as tuned, if they moved)

- [ ] **Step 1: Screenshots.** Capture each stop at 1280 and 360, and the reduced-motion page at both widths. The travel frame sequences come from Task 4.
- [ ] **Step 2: Log fps** at each stop: High at 1280, and Medium at 360 with phone emulation. Note that it is headless SwiftShader.
- [ ] **Step 3: Run the checks.** Run `npm run check:all`, the full Playwright suite and Lighthouse locally (`npx lhci autorun`). Expected: LCP is still under 2.5 s, with the hero text as the LCP element.
- [ ] **Step 4: Commit, review and open the PR.**
  - Commit `docs: world-blockout milestone shots and perf rows`.
  - Run the supervisor and security reviews, push, and open the PR.
  - The PR waits for Imad's review of the layout and camera.
  - The merge uses `--author-email 180563319+imadk07@users.noreply.github.com`.
