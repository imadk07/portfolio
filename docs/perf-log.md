# Performance log

Frame rate per milestone (N1). Targets: 50 fps on a laptop, 30 fps on a phone. Manual Chrome runs on real hardware get their own entries; automated entries say how they were measured.

Headless numbers are a baseline for comparing later runs in the same environment, not a device measurement. Method: Chromium, built and prerendered site via `vite preview`, count `requestAnimationFrame` callbacks for 5 s after load, mean fps.

| Date | Branch | Device and browser | Width | Quality level | fps | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-08 | feat/foundation | headless Chromium 159 (Playwright 1.65.1), macOS, SwiftShader software WebGL | 1280 | none (empty stage) | 9.4 | 47 frames in 5.02 s after a 1 s settle. `.claude/skills/verify-portfolio/milestone.ts`. Software rendering, no GPU. |
| 2026-12-08 | feat/look | Apple M3, headless Chromium (Playwright 1.65), SwiftShader software WebGL | 1280 | High | 1.5 | `scripts/milestone-shots.ts`, 5 s of requestAnimationFrame after a 6 s settle. Hero core with MeshTransmissionMaterial (samples 6, 512), 256 px environment re-rendered every frame, bloom, grain, AgX. Software rendering, so this is a floor, not a reading for real GPUs. PerformanceMonitor had not yet stepped down: at this rate it needs about 10 frames to fill its averages. |
| 2026-12-08 | feat/look | same, phone emulation (touch, DPR 2) | 360 | Medium | 1.6 | Phone start level; glass is MeshPhysicalMaterial with transmission. Same caveat. A real-GPU reading on the laptop and on a mid-range phone is still owed. |
