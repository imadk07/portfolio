# Architecture

A one-page tour. For the reasons behind the choices see [PLAN.md](PLAN.md) and [DESIGN.md](DESIGN.md).

## From request to HTML

The site is a Next.js static export. `npm run build` renders every page once, at build time, and writes plain files to `out/`: `out/index.html` for the home page and `out/projects/<slug>/index.html` for each project (`trailingSlash: true` in `next.config.ts` makes each route a folder, so a static host needs no rewrite rules). A visitor's request is just a file read. There is no server code at run time, and the text is already in the HTML before any JavaScript runs.

## Text and 3D are separate

- **Text sections are server components** (`components/*`, composed in `app/page.tsx`). They render to HTML at build time, so the page reads fine with JavaScript off.
- **The 3D stage is a client component**, loaded late. `world/StageGate.tsx` renders nothing on the server and on the first client render, so hydration matches. After that it checks WebGL 2 and the reduced-motion preference (`lib/webgl.ts`) and only then loads `world/World.tsx` with `next/dynamic` (`ssr: false`). A browser without WebGL 2, or one asking for reduced motion, never downloads the 3D code and just shows the page over the captured stop stills.
- **What the 3D is made of.** Models built in Blender with baked lighting (`scripts/blender/*.py`, output in `public/models/`), plus the data stream and the loss terrain, which are built in code (D33). No machine learning runs in the browser (D29).
- `world/SceneBoundary.tsx` catches anything the 3D layer throws, so a failed model load leaves the text page intact.

## How content flows

1. A project is one file, `content/projects/<slug>.mdx`: a front matter block plus an optional Markdown write-up.
2. `lib/content/projects.ts` reads every file at build time. It parses the front matter with `next-mdx-remote` and checks it against the Zod schema in `lib/content/projectSchema.ts`. It also checks that each tag is an item in `content/stack.ts` and that no two projects share an `order`. A mistake stops the build with the file name and the field.
3. `getProjects()` returns the projects sorted by `order`. `components/Projects.tsx` turns them into cards, and `app/projects/[slug]/page.tsx` turns each one into its own page (`generateStaticParams` lists the slugs).
4. Everything else the site says comes from `content/profile.ts` and `content/stack.ts`.

## Scene inspection (Phase 1)

`World` owns a nullable stop selection. The Explore button in `world/Inspection.tsx` and the projected markers in `world/Hotspots.tsx` share that selection. During inspection the reading layer is inert. The scroll camera continues tracking progress, while `StopCamera` eases to a temporary target. Closing clears selection without moving the document. Scrolling or disabling motion exits inspection.

## Planned Stack inspection (Phase 6, D30)

Use one grouped list from `content/stack.ts` for both the HTML and the scene. Map tool names to optional mesh names outside the copy. Derive related projects from validated MDX tags at build time. Omit empty project links.

Keep the list visible until the models are ready. A list control and the scene share a single selected tool. Use the same action for activation from either view. The camera temporarily frames the selection and returns to the scroll camera on dismissal. Clear selection on stop changes, model failure or reduced motion. Restore the list on failure. Render readable labels and optional detail cards in HTML.

## How scroll and pointer reach the 3D

Scroll and pointer positions are plain mutable objects, not React state: `scrollState` in `world/camera/scrollState.ts` and `pointerState` in `world/pointerState.ts`. Event listeners write to them. 3D components read them inside `useFrame`, once per frame, so a scroll or a pointer move never triggers a React re-render. Quality (low, medium, high) works the same way through the store in `world/quality.ts`, with `world/QualityBridge.tsx` adjusting it from the measured frame rate.

## Where the checks run

`npm run check:all` runs the same steps as CI (`.github/workflows/ci.yml`):

| Step            | What it protects                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------- |
| `typecheck`     | TypeScript strict, for the app and for the scripts                                                |
| `format:check`  | Prettier formatting                                                                               |
| `lint`          | oxlint, with warnings denied                                                                      |
| `test`          | Vitest: the project file checks (Zod, tags, order), the gate scripts and the quality store        |
| `build`         | `next build`, which also fails on a bad project file                                              |
| `check:bundle`  | initial JavaScript, summed from the scripts `out/index.html` loads, stays under 500 KB gzipped    |
| `check:copy`    | no hard-coded copy in components, no em dashes                                                    |
| `check:privacy` | no phone numbers, and no email other than the contact address, in the source or the build         |
| `check:models`  | each 3D model stays under 200 KB (1 MB in total), is compressed, and carries no cameras or lights |

CI also runs Lighthouse (accessibility, LCP, layout shift) on the home page and one project page, and the Playwright tests (`npm run test:e2e`): a smoke file and an accessibility check against the static export.
