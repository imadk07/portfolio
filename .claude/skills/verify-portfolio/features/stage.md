# WebGL stage

## Sub-features

One full-viewport `canvas` mounted after first contentful paint (lazy `Stage` chunk). Clear colour `#100d26`. Currently an empty stage. Not mounted under reduced motion or without WebGL.

## How to get to it (user POV)

Load the page in a browser with WebGL and no reduced-motion preference.

## Driving it with Playwright

`await expect(page.locator('canvas')).toHaveCount(1)`. For fps, count `requestAnimationFrame` callbacks over 5 s (see `milestone.ts`). Projects `no-webgl` and `reduced` in `playwright.config.ts` cover the fallbacks.

## Gotchas

Headless Chromium uses SwiftShader (software GL), so fps is far below a real GPU. Compare runs only against the same environment line in `docs/perf-log.md`.
