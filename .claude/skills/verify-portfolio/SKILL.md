---
name: verify-portfolio
description: Verify Imad's portfolio site (Next.js static export, React, R3F) the way a visitor sees it. Runs the check gate and the Playwright e2e suite, takes section screenshots at 1280 and 360 px, and measures the WebGL stage frame rate. Use before a milestone, after a visual or stage change, or to prove a UI change works in the real built site.
---

# Verify the portfolio

Surface: a single-page static site. The primary proof is the exported site in `out/`, served by `npm run serve`, not the dev server. Rendering is Chromium only; the WebGL stage runs on SwiftShader in headless mode, so frame rates are a baseline, not a device number.

## Launch

Work from the repo root (the worktree you are changing).

```bash
npm run build                                   # next build, writes the static export to out/
node scripts/serve.ts out 4174 &                # same server as `npm run serve`, on a free port; PREVIEW_PID=$!
```

`npm run serve` uses port 4173. Another worktree may already own 4173 and the server then fails to start with "address already in use". Run the doctor first; if 4173 is taken by a different checkout, use 4174 as above and never kill the other process.

Wait until it answers, then check the HTML: `for i in $(seq 1 30); do curl -sf -o /dev/null http://127.0.0.1:4174/ && break; sleep 1; done; curl -s http://127.0.0.1:4174/ | grep -c 'id="hero"'` must print 1 (static HTML, no JS needed). The dev server (`npm run dev`) is for editing, not for proof: it is not the static export.

## Doctor

Read-only. Confirms the port is ours and the build is current.

```bash
PORT=4174
PID=$(lsof -tiTCP:$PORT -sTCP:LISTEN || true); echo "pid=${PID:-none}"
[ -n "$PID" ] && lsof -p "$PID" | grep cwd          # must be this checkout, not another worktree
ls -l out/index.html               # newer than the last edit under app/, components/, world/ or content/
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:$PORT/   # 200
```

If cwd points at another checkout, you would verify the wrong code. Pick a free port instead.

## Drive

1. Gate: `npm run check:all` (typecheck, format, lint, unit tests, build, bundle budget, copy, privacy and model checks). Must exit 0.
2. e2e: `npx playwright test`. The config builds, then starts its own `node scripts/serve.ts out` server on `E2E_PORT` (default 4173) and never reuses a running server. If another checkout owns 4173, the run fails fast instead of testing its build: run `E2E_PORT=4174 npx playwright test`. All specs must pass (`e2e/smoke.spec.ts` and `e2e/a11y.spec.ts`, one `chromium` project).
3. Screenshots and fps: `node .claude/skills/verify-portfolio/milestone.ts <outDir> [baseURL]`, for example
   `node .claude/skills/verify-portfolio/milestone.ts docs/milestones/foundation http://127.0.0.1:4174`.
   It writes `<section>-1280.png` and `<section>-360.png` for the section ids `hero`, `about`, `projects`, `stack`, `contact` (viewport shots after scrolling each section to the top), prints horizontal overflow per width, then counts `requestAnimationFrame` callbacks for 5 s at 1280x800 and prints the mean fps, the WebGL renderer string and the Chromium version. It needs `@playwright/test` (already a dev dependency) and uses the same SwiftShader flags as the Playwright config.
4. Look at every PNG with the Read tool. Check for overlap, clipped text, weak contrast and horizontal scroll at 360 px. Contact is the last section, so it cannot reach the top of the viewport; the link bar overlaps the tail of Stack there. Judge that against the previous run.

Stable handles: section ids (`#hero #about #projects #stack #contact`), the single `canvas` element for the stage, link bar links by role.

## Evidence

- Screenshots in `docs/milestones/<milestone>/`, committed. Playwright PNGs carry no metadata; do not add any. No personal data beyond what `content/profile.ts` already publishes.
- fps row in `docs/perf-log.md`: date, branch, scene, viewport, fps, environment including the renderer string. Headless SwiftShader numbers are a baseline only.
- Proof standard: the real built site over HTTP, real scrolling, real canvas. No test-only hooks. State what you saw in each PNG in the report, not just that files exist.

## Cleanup

Kill only what you started: `kill "$PREVIEW_PID"`, then `lsof -tiTCP:4174 -sTCP:LISTEN` must print nothing. Delete any throwaway playwright config. Keep the screenshots and the perf log. `test-results/`, `.next/` and `out/` are git-ignored build output.

## Helpers

- `milestone.ts`: screenshots plus fps, invoked as shown above. Exits 2 with usage when `<outDir>` is missing.
- Feature map: `features/README.md`.
