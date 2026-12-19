# How to change things

Short guides for the common changes. Each one lists the real files and commands. Paths are from the repository root. Run `npm ci` once first.

1. [Add a project](#1-add-a-project)
2. [Edit or remove a project](#2-edit-or-remove-a-project)
3. [Change your About text, role or links](#3-change-your-about-text-role-or-links)
4. [Add or remove a tool in the stack](#4-add-or-remove-a-tool-in-the-stack)
5. [Change colours or fonts](#5-change-colours-or-fonts)
6. [Move a stop or adjust a camera move](#6-move-a-stop-or-adjust-a-camera-move)
7. [Rebuild the 3D models and textures](#7-rebuild-the-3d-models-and-textures)
8. [Rebuild one stop's Blender model](#8-rebuild-one-stops-blender-model)
9. [Run the site locally, run the checks, and deploy](#9-run-the-site-locally-run-the-checks-and-deploy)

## 1. Add a project

1. Copy `content/projects/antumbra.mdx` to `content/projects/<your-slug>.mdx`. The file name, without `.mdx`, becomes the address: `my-project.mdx` is served at `/projects/my-project/`.
2. Edit the block between the two `---` lines. Every field below is required unless it says optional.

   | Field                     | What it is                                                                                     |
   | ------------------------- | ---------------------------------------------------------------------------------------------- |
   | `title`                   | The project name, shown on the card and the page.                                              |
   | `summary`                 | One sentence, used under the title on the project page and in the page description.            |
   | `order`                   | A whole number above 0. Cards are sorted by it, lowest first. No two projects may share one.   |
   | `tags`                    | A list of tools. Each must be an item in `content/stack.ts` (guide 4), spelt exactly the same. |
   | `problem`, `approach`     | What was wrong and what you did.                                                               |
   | `decision`, `decisionWhy` | The key decision, and why you made it.                                                         |
   | `result`                  | Optional. Leave it out if there is nothing measured yet.                                       |
   | `github`                  | Optional. A full `https://` link. With none, the card has no link.                             |
   | `scene`                   | Optional and unused. Nothing reads it, so leave it out.                                        |
   | `featured`                | Optional. `true` or `false`.                                                                   |

3. Optional: write a longer write-up under the closing `---`, in plain Markdown. It appears on the project's own page. With nothing there, the page shows just the fields.
4. Run `npm run dev` and open http://localhost:3000. The new card is in the Projects section, and the page is at `/projects/<your-slug>/`.
5. If a field is missing, misspelt or the wrong type, or a tag is not in the stack, or two projects share an `order`, the dev server and `npm run build` stop with a message naming the file and the field, for example `broken.mdx: decision: Invalid input`.
6. Run `npm run check:all` before you push. Until the loss landscape stop exists, a project is a card and a page.
7. Arriving with the loss landscape stop: the terrain model will have 8 project marker slots (named empties in the `.glb`), and each project fills the next free slot by `order`, so adding a project needs no Blender rerun. Past 8 projects, raise the slot count in the terrain's Blender script (`scripts/blender/`) and rebuild the models (guide 7).

## 2. Edit or remove a project

1. Open `content/projects/<slug>.mdx` and change the text. Save, and the dev server shows it at once.
2. To change the order of the cards, change `order`. Keep the numbers unique.
3. To remove a project, delete its file. The card and the page go with it, and nothing else needs touching.
4. Renaming a file changes its address. Anything that linked to the old `/projects/<slug>/` will break, so rename only if you are sure.
5. Run `npm run build` to confirm the site still builds.

## 3. Change your About text, role or links

1. Open `content/profile.ts`. It holds all the page text that is not a project.
2. Change a field:
   - `name`, `role` and `hook` are the hero.
   - `about` is four topics with a title and paragraphs. Each title matches a Blender object name. Edit the introductory paragraph in `introduction`.
   - `links` are the GitHub and email links in the link bar and the Contact section: `label` is `'GitHub'` or `'Email'`, `href` is the real link, `display` is the text people see.
   - `openTo` is the line in the Contact section.
   - `sections`, `ui` and `footer` are labels and small texts.
   - `captions` are the explainer lines for the 3D stops; nothing shows them yet.
3. Keep your first name only, and no phone number or other email: `npm run check:privacy` fails if they find one.
4. Check it in `npm run dev`, then `npm run check:all`.

## 4. Add or remove a tool in the stack

1. Open `content/stack.ts`. It is a list of groups, each with a `group` name and a list of `items`.
2. Add the name to the group's `items` and add a `tools` entry with the Blender pivot name. Keep project tags in sync when removing an item.
3. Update the matching group and layout coordinates in `scripts/blender/world/stack.py`. Supply a vector outline under `stack-marks` or build a symbol in `concept`. If adding another orbit, extend the paths and particle allocation in `world/stops/tools/Constellation.tsx` too.
4. Run the Stack export and compression commands in [the Stack notes](previews/stack.md). Verify the model budget with `npm run check:models`. Check keyboard selection, phone tap targets, the reduced-motion list and the desktop view.

## 5. Change colours or fonts

Colours and type sizes:

1. Open `styles/theme.css`. The `@theme` block holds the colours (`--color-bg`, `--color-signal`, ...), the two font families and the type scale. Tailwind turns each into classes, so `--color-signal` is `text-signal`, `bg-signal` and `border-signal`. Spacing and timings are in the `:root` block below it.
2. Change the value, and every use follows.
3. Check contrast after changing any text or background colour. The text pairs should stay at or above 4.5 to 1:

   ```bash
   echo "#ece6ee #17152d text on background" | python3 docs/scripts/contrast.py
   ```

4. The 3D canvas has its own copy of the deep background colour in `world/background.ts` (`--color-bg-deep`). If you change that colour in the theme, change it there too, or the canvas will not blend into the page.

Fonts:

1. The font files are in `public/fonts/`, with their licence texts. `styles/fonts.css` declares them, and `theme.css` names them in `--font-serif` and `--font-sans`.
2. To swap a font, add the `.woff2` and its licence to `public/fonts/`, update the `@font-face` in `styles/fonts.css`, and update the family name in `theme.css`.
3. The serif is a subset with only the characters the site uses. A character outside the subset falls back to Georgia. `scripts/fonts/subset.py` rebuilds it (the header of that file lists the setup); add the new characters there and to the `unicode-range` in `fonts.css`.
4. `app/layout.tsx` preloads the serif file. If you rename that file, update the path there too.

## 6. Move a stop or adjust a camera move

1. In `world/stations.ts`, change the stop position and hotspot together. Adjust the desktop and phone camera positions, targets and fields of view separately.
2. In `TRAVELS`, edit `via` for the route and `targetVia` for where the camera looks. Use `phoneVia` for extra clearance on narrow screens.
3. Check both directions in `npm run dev` at 1280 and 360 pixels wide. Check the Input network halfway to About. At each stop, select Explore, check the subject framing, then press Escape or Close and verify the same text returns. The inspection framing lives in `world/camera/StopCamera.tsx`.
4. Run `npm run build`, serve with `node scripts/serve.ts out 4174`, then run `node scripts/capture-stills.ts` in another terminal. Inspect the images under `public/stills` and rebuild.

## 7. Rebuild the 3D models and textures

The models are the hero core, the network, the About artefacts, the Stack tools and the Contact king, plus baked textures. The loss terrain is built in code and has no model.

1. Install Blender into `/Applications/Blender.app`. It is only needed for this guide.
2. Run `npm run models:blender`. It runs the ring, token, network and cluster scripts headless, writes their GLBs under `build/`, and writes preview images to `docs/previews/`. Open the previews and check them. `scripts/blender/studio.py` is shared setup for all models.
3. Run `npm run models:optimize`. It compresses each file in `build/` with gltf-transform and writes it to `public/models/`.
4. Run `npm run check:models`. It fails if a model is over 200 KB, the total is over 1 MB (D33), a file is not compressed, or one carries a camera or a light.
5. Run `npm run dev` and look at the hero.
6. One command that rebuilds everything, `scripts/assets.sh`, and the KTX2 texture steps arrive with the 3D stops.

## 8. Rebuild one stop's Blender model

Most stop subjects are modelled in Blender, with baked lighting. The loss terrain, the network strands and the Contact membrane are built in code (D33). The Hero network exports as `input_network.glb`. The portrait uses `public/avatar.jpg`, and the `npm run models:*` scripts run them.

1. Each model has its own script in `scripts/blender/`: `hero_core.py`, `token.py`, `world/network.py`, `world/artefacts.py`, `world/stack.py` and `world/output.py`. As the world is built, each stop gets its own script there. `studio.py` is shared setup, not a model.
2. Edit the script for the model you want to change. The numbers at the top of each script (sizes, bevels, colours) are the things to adjust.
3. Run that one script headless, from the repository root:

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python scripts/blender/hero_core.py
   ```

   It writes `build/hero_core.glb` and a preview image in `docs/previews/`. Open the preview and check it.

4. Compress it into the site with `npm run models:optimize`, then run `npm run check:models`.
5. `npm run dev` and look at the result. To rebuild all models at once, use guide 7.

## 9. Run the site locally, run the checks, and deploy

Run it:

1. `npm run dev` starts the development server on http://localhost:3000, with hot reload. If port 3000 is busy, `npm run dev -- --port 3100`.
2. `npm run build` builds the static site into `out/`. `npm run serve` then serves `out/` on http://127.0.0.1:4173, so you can see exactly what will be hosted. `node scripts/serve.ts out 4180` uses another port.

Check it:

1. `npm run check:all` runs the type check, formatting check, lint, unit tests, the build and the bundle, copy, privacy and model checks. It must pass before you push.
2. `npm run format` fixes formatting. `npm run format:check` only reports it.
3. `npm run test:e2e` runs the browser tests against a fresh build. The first time, run `npx playwright install chromium`. It starts its own server on port 4173 and never reuses a running one, so if that port is taken, use `E2E_PORT=4180 npm run test:e2e`.
4. CI (`.github/workflows/ci.yml`) runs the same steps on every pull request, plus Lighthouse, the dependency audit and a secret scan.

Deploy (Vercel, D32):

1. Deployment happens once, at launch (`docs/PLAN.md`, section 7). Sign in to Vercel with GitHub and import `imadk07/portfolio`. Choose the framework preset Next.js and keep the default build.
2. After that, `main` deploys to production and every pull request gets a preview URL. Vercel is not a required check.
3. The site stays a static export (`output: 'export'`), which Vercel hosts as it is. Drop it only if a server feature is added later.
4. Add the custom domain in Vercel's project settings once you have bought one.
5. Before launch, add the security headers from `docs/DESIGN.md` section 9 as a `headers` block in `vercel.json`.
