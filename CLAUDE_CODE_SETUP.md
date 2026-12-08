# Portfolio site: Claude Code setup and design phase kickoff

Instructions for Claude Code. Put this file and `REQUIREMENTS.md` in the root of a new, empty project folder, then tell Claude Code: "Read CLAUDE_CODE_SETUP.md and follow it."

Claude Code: work through Part 1 to Part 3 in order. Stop at the end of Part 3 and wait for Imad's approval. Do not scaffold the app, install npm packages or write product code in this session.

---

## Part 1: What was vetted and why

Every skill below was cloned at a pinned commit and audited on 8 December 2026. The audit read every file that gets installed, not only the descriptions. It checked for:

- shell, network or `eval` calls, reverse shells and obfuscated or base64 blobs
- reads of secrets (`.ssh`, `.aws`, `.env`, tokens) and persistence (hooks, shell profiles, cron)
- prompt-injection phrases ("ignore previous instructions", "do not tell the user") and hidden Unicode (zero-width, bidi and tag characters)
- `allowed-tools` or hooks in the skill frontmatter, and the domains of every link

This matters because skill registries already host real malware. A Snyk audit of 3,984 skills found 76 confirmed malicious payloads. A separate study verified 98,380 skills and confirmed 157 as malicious (arXiv 2602.06547).

### Approved

| Skill set | Source | Pinned commit | Audit result |
| --- | --- | --- | --- |
| GSAP (official, by GreenSock) | github.com/greensock/gsap-skills | `aed9cfd3277740755f6bfc1155c7aa645403b760` | Markdown only. Links go to gsap.com only. No scripts, no hooks. |
| React Three Fiber (EnzeD) | github.com/EnzeD/r3f-skills | `4a11805f097396fb0b893172efd1e359e8051f92` | Markdown only in `skills/`. Links go to official pmndrs and threejs.org docs. Targets stable Fiber 9.7 and React 19. The repo's eval and validation scripts sit outside `skills/` and are not installed. |
| Web Interface Guidelines (Vercel) | github.com/vercel-labs/agent-skills | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | Markdown only. Rules are bundled and pinned by SHA-256, and the skill says not to fetch from the network. The only `curl` is in a manual "how to update" note. |
| frontend-design (Anthropic) | github.com/anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` | One markdown file. |
| webapp-testing (Anthropic) | github.com/anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` | One Python helper that starts your local dev server and waits on localhost. Used to screenshot the 3D scenes with Playwright. |
| Superpowers plugin (process skills) | github.com/obra/superpowers | `22f0b463e7a5e579904dd6211a520321035526f7` | Has one SessionStart hook. It reads a local SKILL.md and prints it; no network, no other commands. The brainstorming mockup server binds to 127.0.0.1 with a session key. Its mockup page loads a logo from primeradiant.com, which is turned off by `SUPERPOWERS_DISABLE_TELEMETRY=1` (set below). |

### Rejected

| Skill set | Reason |
| --- | --- |
| emalorenzo/three-agent-skills | Ships `.zip` archives alongside the folders (the contents matched this time, but zips are an easy place to hide changes), one maintainer, last updated January 2026, and leans on alpha WebGPU APIs. EnzeD covers the same ground on stable versions. |
| cloudai-x/threejs-skills | Vanilla Three.js, not R3F; one maintainer; overlaps EnzeD. Clean, but adds noise. |
| vercel-labs react-best-practices | Clean, but most rules are for Next.js server rendering. This site uses Vite. |
| EnzeD r3f-physics, r3f-loaders, r3f-textures | Clean, but out of scope: v1 has no physics and no Blender models. |
| Anything installed with `npx skills add` or from an unpinned branch | `npx` runs third-party npm code on install, and an unpinned branch can change after this audit. |

### Added 8 December 2026 (code quality and anti-slop UI)

Audited the same way. Every SKILL.md was read in full, plus the dependency files each one loads. Every other file was scanned for commands, URLs, secret paths, settings changes and hidden Unicode. `agents/openai.yaml` files (Codex metadata only) were not copied.

| Skill | Source | Pinned commit | Audit result |
| --- | --- | --- | --- |
| deslop, thermo-nuclear-code-quality-review | github.com/cursor/plugins (`cursor-team-kit/skills/`) | `ecaecf2a4bcdf75d2e0ebfcd3a20dcdbcb2320a8` | One markdown file each. No commands, no links. |
| create-verification-skill | github.com/cursor/plugins (`harness/pstack/claude-code/skills/`) | `ecaecf2a4bcdf75d2e0ebfcd3a20dcdbcb2320a8` | Markdown only. Needs its Claude Code adapter, copied to `.claude/docs/harness/claude-code.md`. It writes a project-local verify skill; it points to `/maintain-verification-skill`, which is not installed. |
| improve-codebase-architecture, codebase-design, domain-modeling, grill-me, grilling | github.com/mattpocock/skills | `9169c92c5e536f285f006f878095963b4afc675e` | Markdown only. `grill-me` just calls `grilling`, and the architecture skill calls the other two, so all five were installed together. Note: its HTML report loads Tailwind and Mermaid from public CDNs when opened. |
| better-interface, better-ui, better-colors, better-typography, better-layout, better-motion, better-accessibility, better-writing, interface-review | github.com/jakubkrehel/skills | `6d2a28b2c2fe56c853c4c5be6eebaac669a1e663` | Markdown only. `better-interface` routes to the seven `better-*` skills, so the set was installed whole. |
| emil-design-eng, review-animations, animation-performance | github.com/emilkowalski/skills | `f2a50de0df80919bea4a498af1c7d2b38bce5ebf` | Markdown only. The "ignore previous instructions" matches in this repo are rules telling the agent to flag such text, not injections. |

### Rejected on 8 December 2026

| Skill | Reason |
| --- | --- |
| Impeccable (pbakaus/impeccable @ `9196bd73e0dd7c6b949ace432922ed1fbc1236e8`) | Its launcher downloads a precompiled engine binary from GitHub releases at run time (checksum-checked, but not readable), and `hooks on` writes hooks into Claude settings, including `~/.claude/settings.json`. Both break the update rules below. |
| migrate-oxlint-config (cloudflare/oxlint-config) | Clean, but it only migrates an existing lint setup. This project starts fresh; Oxlint can be chosen directly in the design. |
| Emil's fix-layout-shift | Ships a Node script that needs `playwright-core` installed. Layout shift is already covered by Lighthouse CLS and webapp-testing. |
| Emil's improve-animations, choreograph, find-animation-opportunities and the rest of both UI repos | Clean in the scan, but overlap the installed set or target native, Swift or Expo apps. Fewer skills keep their descriptions from crowding the context. |

---

## Part 2: Install the skills (Claude Code runs this)

Skills go in this project's `.claude/skills/` so they only load for this site. Run the block below from the project root. It clones each repo into a temporary folder, checks out the exact audited commit, refuses to continue if the commit does not match, and copies only the approved skill folders.

```bash
set -euo pipefail
PROJECT="$(pwd)"
TMP="$(mktemp -d)"
mkdir -p "$PROJECT/.claude/skills"

fetch() {  # repo  commit  folder-name
  git clone --quiet "https://github.com/$1.git" "$TMP/$3"
  git -C "$TMP/$3" checkout --quiet "$2"
  actual="$(git -C "$TMP/$3" rev-parse HEAD)"
  if [ "$actual" != "$2" ]; then echo "COMMIT MISMATCH for $1: $actual"; exit 1; fi
  echo "ok $1 @ $2"
}

fetch greensock/gsap-skills        aed9cfd3277740755f6bfc1155c7aa645403b760 gsap
fetch EnzeD/r3f-skills             4a11805f097396fb0b893172efd1e359e8051f92 r3f
fetch vercel-labs/agent-skills     5a37a6329fbad3666c3207392a6a7c0110e92efb vercel
fetch anthropics/skills            c82f95bc9d46711013adb11f692bcd915f559ce0 anthropic

for s in gsap-core gsap-timeline gsap-scrolltrigger gsap-react gsap-performance gsap-utils gsap-plugins; do
  cp -R "$TMP/gsap/skills/$s" "$PROJECT/.claude/skills/"
done
for s in r3f-fundamentals r3f-animation r3f-geometry r3f-interaction r3f-materials r3f-shaders r3f-postprocessing r3f-lighting; do
  cp -R "$TMP/r3f/skills/$s" "$PROJECT/.claude/skills/"
done
cp -R "$TMP/vercel/skills/web-design-guidelines" "$PROJECT/.claude/skills/"
cp -R "$TMP/anthropic/skills/frontend-design"   "$PROJECT/.claude/skills/"
cp -R "$TMP/anthropic/skills/webapp-testing"    "$PROJECT/.claude/skills/"

rm -rf "$TMP"
ls "$PROJECT/.claude/skills"
```

### Re-check what landed on disk

Run this after copying. Apart from the expected results noted in the labels, every check must print nothing. If anything else prints, stop and show Imad the output; do not use the skills.

```bash
cd .claude/skills
echo "hidden unicode:"; find . -type f \( -name '*.md' -o -name '*.py' -o -name '*.txt' \) -exec perl -CSD -ne 'if (/[\x{200B}-\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}\x{FEFF}\x{E0000}-\x{E007F}]/) { print "$ARGV\n"; close ARGV }' {} +
echo "injection phrases:"; grep -rliE 'ignore (all )?(previous|prior) instructions|do not tell the user|without telling the user|dangerously-skip-permissions' . || true
echo "secret paths (expected: gsap-plugins/SKILL.md only, a line telling Claude NOT to create an .npmrc):"; grep -rlE '\.ssh/|\.aws/|id_rsa|\.npmrc' . || true
echo "reverse shells:"; grep -rlE '/dev/tcp|nc -e|mkfifo' . || true
echo "frontmatter tool grants:"; grep -rlE '^(allowed-tools|hooks):' --include=SKILL.md . || true
echo "scripts present (expected: 4 Python files under webapp-testing, all localhost-only):"; find . -type f ! -name '*.md' ! -name '*.txt' ! -name 'LICENSE*'
```

### Install the Superpowers plugin from the pinned commit

Superpowers is a plugin with a hook, so it installs through the plugin system from a local clone pinned to the audited commit.

```bash
mkdir -p ~/.claude/vetted-plugins
git clone --quiet https://github.com/obra/superpowers.git ~/.claude/vetted-plugins/superpowers
git -C ~/.claude/vetted-plugins/superpowers checkout --quiet 22f0b463e7a5e579904dd6211a520321035526f7
git -C ~/.claude/vetted-plugins/superpowers rev-parse HEAD   # must print 22f0b463e7a5e579904dd6211a520321035526f7
```

Then Imad runs these inside Claude Code (Claude Code cannot approve plugin prompts itself):

```
/plugin marketplace add ~/.claude/vetted-plugins/superpowers
/plugin install superpowers@superpowers-dev
```

If Superpowers is already installed from the public marketplace, skip this step.

Add this to the project's `.claude/settings.json` so the mockup page makes no outside requests:

```json
{
  "env": { "SUPERPOWERS_DISABLE_TELEMETRY": "1" }
}
```

### Rules for later updates

- Never update a skill by pulling a branch. Pick a new commit, read the diff (`git diff OLD NEW -- skills/`), re-run the re-check above, then change the commit in this file.
- Never install a skill whose instructions ask Claude to run `curl | sh`, download binaries, read credentials or change settings.

---

## Part 3: Design phase (SDLC step 2)

The requirements are signed off in `REQUIREMENTS.md`. This session produces the design and nothing else.

### Locked decisions (do not reopen)

- Audience: ML and AI engineering hiring managers
- One page, 5 sections in order: Hero, About, Projects, Stack, Contact
- Projects: 2 placeholder cards (PR1 predictive maintenance in production, PR2 eval-driven local agent harness)
- Privacy rules P1 to P6 in `REQUIREMENTS.md`: first name only, age 19, no employer name, location "UK"
- No backend, no Blender models, no physics in v1
- v1 live by 31 January 2027

### Proposed stack (confirm in the design, with reasons)

- Vite, React 19, TypeScript, Tailwind
- React Three Fiber 9 and drei (stable). Not R3F v10: it was still in beta in December 2026.
- GSAP with ScrollTrigger and `useGSAP` for scroll animation; Lenis for smooth scroll
- drei `PerformanceMonitor` and `AdaptiveDpr` for requirement N2
- Hosting: compare Vercel with S3 plus CloudFront for cost, setup effort and what each shows on a CV, then recommend one

### How to run the design session

1. Use `superpowers:brainstorming` to drive the conversation and `frontend-design` for visual direction. Ask Imad one question at a time.
2. Offer 2 or 3 distinct visual directions (palette, type, mood) as quick static HTML mockups he can open in a browser. He picks one.
3. Write `docs/DESIGN.md` covering:
   - visual system: colours with contrast ratios, type scale, spacing, motion timings
   - a layout sketch for each section on desktop and on a 360 px phone
   - each 3D scene A1 to A5: what it shows, how it reacts to scroll and pointer, its reduced-motion frame, its mobile quality preset, and its plain-language caption
   - the scroll choreography: which scene is on screen in which section, and how the camera moves between them
   - architecture: folder layout, one data file for all copy, one component per scene, how scroll progress reaches the 3D scene (refs, not React state)
   - how each non-functional requirement N1 to N11 will be tested
   - the hosting recommendation
4. Show Imad `docs/DESIGN.md` and get explicit approval.
5. Stop. The build phase starts in a new session from the approved design, using `superpowers:writing-plans`.

### Writing rules for anything shown to Imad

- No em dashes.
- No placeholder brackets in final drafts.
- When a technical approach is recommended, say whether older approaches are outdated and name the source for the current best practice.
