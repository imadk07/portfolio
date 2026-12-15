# Performance log

Frame rate per milestone (N1). Targets: 50 fps on a laptop, 30 fps on a phone. Manual Chrome runs on real hardware get their own entries; automated entries say how they were measured.

Headless numbers are a baseline for comparing later runs in the same environment, not a device measurement. Method: Chromium, built static export in `out/` via `npm run build` and `npm run serve`, count `requestAnimationFrame` callbacks for 5 s after load, mean fps.

| Date       | Branch          | Device and browser                                                           | Width | Quality level          | fps  | Notes                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------- | --------------- | ---------------------------------------------------------------------------- | ----- | ---------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-08 | feat/foundation | headless Chromium 159 (Playwright 1.65.1), macOS, SwiftShader software WebGL | 1280  | none (empty stage)     | 9.4  | 47 frames in 5.02 s after a 1 s settle. `.claude/skills/verify-portfolio/milestone.ts`. Software rendering, no GPU.                                                                                                                                                                                                                                                                   |
| 2026-12-08 | feat/look       | Apple M3, headless Chromium (Playwright 1.65), SwiftShader software WebGL    | 1280  | High                   | 1.5  | `scripts/milestone-shots.ts`, 5 s of requestAnimationFrame after a 6 s settle. Hero core with MeshTransmissionMaterial (samples 6, 512), 256 px environment re-rendered every frame, bloom, grain, AgX. Software rendering, so this is a floor, not a reading for real GPUs. PerformanceMonitor had not yet stepped down: at this rate it needs about 10 frames to fill its averages. |
| 2026-12-08 | feat/look       | same, phone emulation (touch, DPR 2)                                         | 360   | Medium                 | 1.6  | Phone start level; glass is MeshPhysicalMaterial with transmission. Same caveat. A real-GPU reading on the laptop and on a mid-range phone is still owed.                                                                                                                                                                                                                             |
| 2026-12-09 | feat/look       | Apple M3, headless Chromium (Playwright 1.65.1), SwiftShader software WebGL  | 1280  | High, stepped to Low   | 12.7 | At e09dc6f, `scripts/milestone-shots.ts`. Adds the glow card, the AgX-compensated clear colour and the error boundary since the last row. Shot taken at High; PerformanceMonitor had stepped down to Low by the end of the 5 s window, so the reading is mostly Low. Software rendering, so a floor, not a reading for real GPUs.                                                     |
| 2026-12-09 | feat/look       | same, phone emulation (touch, DPR 2)                                         | 360   | Medium, stepped to Low | 32.5 | Same run. Medium now bakes the environment once (envFrames 1). Shot taken at Medium, Low by the end of the window. Same caveat; a real-GPU reading on the laptop and a mid-range phone is still owed.                                                                                                                                                                                 |
| 2026-12-13 | feat/nextjs     | Next 16.5.0 static export, `npm run build`                                   | n/a   | n/a                    | n/a  | Size row, no fps reading. Initial JS 175.8 KB gzipped (`npm run check:bundle`, limit 500 KB). `out/` is 3.1 MB in total. Fonts: Newsreader subset 33.4 KB and Instrument Sans 30.1 KB (woff2). Lighthouse: passed in CI (run 49162479999).                                                                                                                                            |

## World blockout, 15 December 2026

Headless Chromium with SwiftShader against the live dev server. Each sample counts animation frames for 1.3 seconds after a 1.5 second settling period. Adaptive quality stayed enabled. These short samples include startup work and need a real GPU follow-up.

| Stop      | 360 × 780 fps | 1280 × 800 fps |
| --------- | ------------- | -------------- |
| Input     | 8 low         | 3 high         |
| Embedding | 32 low        | 13 medium      |
| Traces    | 34 medium     | 11 low         |
| Loss      | 36 medium     | 25 low         |
| Tools     | 41 medium     | 37 low         |
| Output    | 13 medium     | 9 low          |

## Hero revision 2, 15 December 2026

Chromium SwiftShader, static export, five-second requestAnimationFrame sample after a three-second warmup. Phone emulation at 360 × 780 with touch averaged 37.2 fps and ended at Medium. Desktop at 1280 × 800 averaged 25.3 fps and ended at Low. Physical GPU testing is pending. Low caps canvas DPR at 0.8 and uses an opaque ring. The network adds 39,832 bytes and four material batches. Initial JS is 178.6 KB gzip.

## About revision 2

Static Chromium export with SwiftShader, five seconds of animation frames after opening each of the four topics and closing the last with Escape. Touch emulation at 360 × 780 averaged 53.6 fps. Desktop at 1280 × 800 averaged 45.5 fps. The four named meshes total 76,500 bytes. Initial JS measured 179.3 KB gzip. Real-device performance remains unverified.
