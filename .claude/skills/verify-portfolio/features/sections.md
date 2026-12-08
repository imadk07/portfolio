# Content sections

## Sub-features

Hero, About, Projects (one case-study card), Stack (grouped chips), Contact with footer, and the link bar (GitHub and email, icons only at 360 px).

## How to get to it (user POV)

Open the site and scroll, or use the "Scroll to the work" cue in the hero.

## Driving it with Playwright

`page.locator('#about').evaluate((el) => el.scrollIntoView({ block: 'start' }))` then `page.screenshot()`. Ids: `hero`, `about`, `projects`, `stack`, `contact`. `milestone.ts` does this for both widths. Specs: `e2e/anchors.spec.ts`, `e2e/responsive.spec.ts`, `e2e/a11y.spec.ts`, `e2e/no-js.spec.ts`.

## Gotchas

All copy comes from `src/content.ts`. With JavaScript disabled the text must still be readable (prerendered HTML). The translucent link bar shows content scrolling under it.
