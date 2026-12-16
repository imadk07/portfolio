// The visitor's place on the page in layout-free terms (which stop or travel is at the viewport top, and how far
// through it), so a layout change (the world turning on or off, the phone breakpoint) can put them back there.
// Also finishes the reduced-motion layout transitions, so a changed layout can be measured straight away.
import { STOPS } from '../stations';

/** A box in page coordinates (CSS px from the top of the document). */
export type Box = { top: number; height: number };

/** The stop sections and travel spacers, measured in one layout. */
export type Marks = {
  /** One per stop, in stop order. */
  sections: Box[];
  /** Each section's scroll margin: a native fragment link parks the section this far below the viewport top. */
  margins: number[];
  /** `travels[i]` is the spacer after stop `i`. */
  travels: Box[];
  /** The window width the marks were measured at. */
  width: number;
};

/** The viewport top is `ratio` (0 to 1) through stop `index`'s section, or through the travel spacer after it. */
export type Place = { index: number; part: 'stop' | 'travel'; ratio: number };

/** Within this many pixels of a section's top counts as on it (scroll positions round to whole pixels). */
const EDGE_PX = 1;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/** Measures the sections and spacers, or null when the home page sections are not laid out (another route). */
export function readMarks(win: Window = window): Marks | null {
  const doc = win.document;
  const sections = STOPS.map((stop) => doc.getElementById(stop.anchor));
  if (sections.some((section) => !section || section.getClientRects().length === 0)) return null;
  const box = (element: Element): Box => {
    const rect = element.getBoundingClientRect();
    return { top: rect.top + win.scrollY, height: rect.height };
  };
  const travels: Box[] = [];
  for (const spacer of doc.querySelectorAll<HTMLElement>('[data-travel]')) {
    travels[Number(spacer.dataset.travel)] = box(spacer);
  }
  return {
    sections: sections.map((section) => box(section!)),
    margins: sections.map((section) => parseFloat(win.getComputedStyle(section!).scrollMarginTop) || 0),
    travels,
    width: win.innerWidth,
  };
}

/** The place at scroll position `y`: the stop whose section starts nearest above the viewport top. */
export function placeAt(y: number, { sections, margins, travels }: Marks): Place {
  let index = 0;
  // A section within its scroll margin of the viewport top counts as there: that is where a fragment link leaves it.
  sections.forEach((section, i) => {
    if (section.top - (margins[i] ?? 0) <= y + EDGE_PX) index = i;
  });
  const section = sections[index]!;
  const travel = travels[index];
  if (travel && travel.height > 0 && y >= travel.top) {
    return { index, part: 'travel', ratio: clamp01((y - travel.top) / travel.height) };
  }
  return { index, part: 'stop', ratio: section.height > 0 ? clamp01((y - section.top) / section.height) : 0 };
}

/** The scroll position that shows `place` in the layout `marks` was measured in. */
export function scrollFor({ index, part, ratio }: Place, { sections, travels }: Marks, viewportHeight: number): number {
  const section = sections[index]!;
  if (part === 'stop') return section.top + ratio * section.height;
  const travel = travels[index];
  if (travel && travel.height > 0) return travel.top + ratio * travel.height;
  // Without the world the spacers are flat: the first half of a travel keeps the end of the stop before it in view,
  // the second half shows the next stop.
  const next = sections[index + 1];
  if (ratio >= 0.5 && next) return next.top;
  return Math.max(section.top, section.top + section.height - viewportHeight);
}

/** Where the visitor was put back when the world last turned off, and the scroll position that showed it. */
let kept: { place: Place; y: number } | null = null;

/** Keeps the place the world left the visitor at, for when it turns on again. */
export function keepPlace(place: Place, y: number): void {
  kept = { place, y };
}

/**
 * The place to restore when the world turns on, or null on the world's first start (use the URL hash then). The
 * kept place wins if the visitor has not scrolled since; otherwise wherever they scrolled to while it was off.
 */
export function takePlace(y: number, marks: Marks): Place | null {
  const last = kept;
  kept = null;
  if (!last) return null;
  return Math.abs(last.y - y) <= EDGE_PX ? last.place : placeAt(y, marks);
}

/**
 * Under reduced motion styles/theme.css gives every element a 0.01 ms transition of every property, so the spacers
 * and sections reach their new heights a frame late. Finishing those transitions lets the new layout be measured now.
 */
export function finishLayoutTransitions(doc: Document): void {
  const main = doc.querySelector('main');
  if (!main || typeof CSSTransition === 'undefined') return;
  for (const animation of doc.getAnimations()) {
    const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
    if (animation instanceof CSSTransition && target && main.contains(target)) animation.finish();
  }
}
