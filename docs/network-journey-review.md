# One network, five views

16 December 2026 · Phase 3 is ready for local review.

## Phase 3 · Hero to About

The resting portrait stays clear until you scroll or choose Explore. A pulse leads the camera between the existing input layers. Nearby wires fade as they pass the lens, then the signal continues towards the four About objects. The new scroll distance applies only while the 3D world is active.

[Desktop recording](previews/flight-desktop.webp) · [Phone recording](previews/flight-phone.webp)

Local Chromium on Apple M3 Metal, three 5.4-second scrolls per viewport (forward, reverse, forward). Both averaged 60 animation frames per second on each pass. The slowest 95th percentile frame intervals were 19 ms at 1280 × 800 and 20 ms at 390 × 844. Canvas widths at each arrival were 1280/1024/1024 and 312/312/312 respectively. Adaptive quality was enabled. Phone measurements use touch emulation at DPR 1. Physical phone performance remains unverified. Both layouts exposed all four About controls and landed within one pixel of each anchor.

## Baseline

Local static export in Chromium on Apple M3 Metal. One pass through the anchors in order, 1.9 seconds settling and 2.2 seconds sampling per stop. Counted WebGL2 draw calls across all passes per animation frame. The phone viewport uses touch emulation and DPR 1. The adaptive renderer can change quality during each run.

| Stop     | 1280 × 800 FPS / calls | 390 × 844 FPS / calls |
| -------- | ---------------------- | --------------------- |
| Hero     | 50 / 104               | 60 / 75               |
| About    | 53 / 149               | 55 / 149              |
| Projects | 53 / 95                | 56 / 95               |
| Stack    | 60 / 132               | 60 / 103              |
| Contact  | 14 / 336               | 60 / 99               |

The Contact canvas ended at 80% of viewport width on both layouts. A separate desktop run starting at Stack measured 60 FPS and 339 draws at Contact on High, then 15 FPS and 341 draws in the next 3.2 seconds at the same stop. The latter sample had a 157 ms 95th percentile frame interval. After adaptive quality fell to Low, revisiting Contact measured 60 FPS and 126 draws. This is an intermittent sustained-load risk. These short, instrumented runs cannot attribute it to one effect or predict physical phone performance.

## Phase 1 results

The camera follows the final connection from Stack back to the input layers. The king stays at a fixed output anchor just beyond the original ring. A single batch of five strands joins the existing last layer to its glass surface. The grid fades during the approach and the dark plane is gone. The return shot suspends distant models, skips Hero transmission, freezes the reflection map and uses native antialiasing and AgX without the full-screen effects chain. The model remains 68,820 bytes.

Same browser and machine as the baseline. Three 30-second samples per layout, starting 1.3 seconds after the output links activate. These measure the settled shot. Capture and benchmark runs were separate. Each sample counts animation callbacks and instrumented WebGL2 draws, including auxiliary passes.

| Viewport   | Mean FPS per run | 95th percentile frame intervals | Draws per frame | Final canvas width |
| ---------- | ---------------- | ------------------------------- | --------------- | ------------------ |
| 1280 × 800 | 60, 60, 60       | 18, 19, 18 ms                   | 24              | 1024 px            |
| 390 × 844  | 60, 60, 60       | 19, 18, 18 ms                   | 24              | 312 px             |

The adaptive renderer selected Low on both approaches. In an earlier full-width desktop trial with post-processing enabled, the same new camera and culling averaged 41 calls and 44–47 FPS. Performance varies with quality and device. The earlier baseline measured shorter runs. A physical phone check is still outstanding.

[Desktop motion](previews/contact-live-motion.webp) · [Phone motion](previews/contact-phone-motion.webp) · [Desktop still](previews/contact-live-1280.jpg) · [Phone still](previews/contact-live-390.jpg)

A separate 30-second direct entry at each viewport also measured 60 FPS, 18 ms at the 95th percentile and 24 calls at the same reduced canvas widths. No full-resolution claim is made for the final version.

## Phase 2 · Continuous connections

[Desktop walkthrough](previews/network-desktop.webp) · [Phone walkthrough](previews/network-phone.webp)

The first strand starts on the left neuron in the Hero input layer. Four connected routes carry a scroll-driven signal into the About branches, onto the illuminated descent, out through the Stack orbits and back to the existing output. The rolling ball represents the signal between the first and last project checkpoints. Reverse scrolling reverses the handoffs. The camera paths are unchanged.

The static edges and points use two draw calls. One small line buffer follows the visible objects at About or Stack. The new geometry skips the opening hold. After the first bank, the renderer uses native antialiasing and AgX, a baked studio reflection and no portrait transmission. The model payload remains 453,632 bytes.

### Measurements

Chromium on Apple M3 Metal, DPR 1. Each stop was sampled for 5.2 seconds after 2.1 seconds of settling. The initial Hero was remeasured after disabling the new connections during its hold. Entries show mean animation callbacks per second, 95th percentile frame interval in milliseconds, and final canvas width in pixels. These are short instrumented runs with adaptive quality. Phone results use emulation.

| Stop     | Desktop 1280 × 800 | Phone 390 × 844 |
| -------- | ------------------ | --------------- |
| Hero     | 50 / 33 / 1280     | 36 / 59 / 390   |
| About    | 59 / 19 / 1280     | 60 / 19 / 390   |
| Projects | 60 / 18 / 1024     | 60 / 18 / 312   |
| Stack    | 60 / 19 / 1024     | 60 / 18 / 312   |
| Contact  | 60 / 19 / 1024     | 60 / 18 / 312   |

Every reverse segment averaged 60 FPS over 3.2 seconds and finished at the intended section on both layouts. The app reduced the canvas to 80% width during the journey. Hero still misses the original frame-time targets on both layouts. A physical phone check remains outstanding. Motion previews are sampled separately at a lower frame rate to limit file size.

## Original implementation plan

1. Prototype Stack → Contact first. Keep the king at the output anchor near the input ring in world/stations.ts. Replace the overhead endpoint with an oblique approach past the last Stack logo. Show a distant output glint before leaving Stack, pass the familiar Hero layers from the opposite side, then frame the output with the original layers behind it. Remove the dark radial plane and camera-relative scale and translation from world/stops/Output.tsx. Preserve the black chrome material and native projected links. Keep lines away from the text using camera framing and selective edge opacity. Review a slow forward and reverse scrub on both layouts.
2. Profile that shot before adding detail. Compare fixed quality with and without Hero transmission, environment refresh, bloom and distant station meshes individually. At distance use sparse lines and points for the network, suspend inactive logo and landscape work, and retain detailed geometry only near the current shot. Test baked reflections first. Aim for under 150 draws on the closing shot and 95th percentile frame time below 25 ms desktop and 33 ms phone over three 30-second runs. Record canvas resolution and quality alongside timings.
3. Extend the existing STREAM curve in world/stations.ts into the actual Hero geometry. Mount the connecting strands independently of the halfway visibility gate in world/World.tsx. Batch the static edges and use one scroll-driven pulse shared across transitions. Separate the Hero arrival lighting from network continuity in world/stops/input/Network.tsx. Keep the pulse visible through every handoff, including reverse scroll and anchor jumps.
4. Follow a branch to About, where the four objects sit at a fork. Let the strands converge into the first loss contour. Use an over-the-ball tracking shot with a stable horizon and a modest look-ahead along the existing descent samples. The final contour lifts into Stack, splits around its logo groups and rejoins the output path. Use a gentler bank on phones. No additional camera plugin required.
5. Validate direct links, keyboard focus, touch, resizing, Explore and reduced motion. Refresh stills after camera approval. Check one physical phone before claiming mobile frame-rate targets.
