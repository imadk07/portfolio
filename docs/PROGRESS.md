# Portfolio progress

15 December 2026 · `feat/world-blockout-v2` · Phase 3 Blender review

## Review boundary

Phase 1 and Blender revision 2 approved. The network, portrait, shader activation, pointer glow and replayable pulse are integrated. About is approved for design. Pause before site integration for review of `docs/previews/about-*.png`. Run `scripts/blender/world/clusters.py` headless and optimise `build/previews/about_clusters.glb` with `--compress meshopt --join false --flatten false` to preserve the four named targets. The trial measured 59,576 bytes and 5,452 triangles. Labels are render proxies. Bind the four objects to the four profile paragraphs in order of Origins, Experience, How I learn and Direction. Physical-device frame rates and sustained GPU memory remain unverified. See [performance notes](perf-log.md).

## Current state

- Static Next.js pages and MDX are in place. The Hero and five placeholder environments share one scroll camera with separate phone framing.
- Explore temporarily clears the reading layer. Close, Escape or scrolling returns to the journey. Desktop markers and the Stops list provide direct navigation. Phone users have the header control and bottom navigation.
- The four network layers are visible during the first bank. The final pullback shows the full loop. Project cards and the grouped Stack list remain reading views while detailed assets are pending.
- Production checks passed including 40 unit tests and 9 Chromium tests. Desktop and phone previews use Chromium at 1280 × 800 and 360 × 780. See [performance notes](perf-log.md) for software rendering limits. Real-device frame rates are outstanding.
- Use [guide 6](HOW-TO.md#6-move-a-stop-or-adjust-a-camera-move) to change framing and recapture stills. Refresh the static views after replacing placeholder models.
