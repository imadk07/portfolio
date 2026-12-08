# Performance log

Headless numbers are a baseline for comparing later runs in the same environment, not a device measurement.

Method: Chromium, built and prerendered site via `vite preview`, 1280x800, count `requestAnimationFrame` callbacks for 5 s after load (1 s settle), mean fps. Script: `.claude/skills/verify-portfolio/milestone.ts`.

| Date | Branch | Scene | Viewport | fps | Environment |
| --- | --- | --- | --- | --- | --- |
| 2026-12-08 | feat/foundation | empty stage | 1280x800 | 9.4 (47 frames in 5.02 s) | headless Chromium 159.0.8154.6, Playwright 1.65.1, macOS (Darwin 25.6.0), WebGL renderer ANGLE (Google, Vulkan 1.3.0, SwiftShader Device LLVM 10.0.0), i.e. software rendering, no GPU |
