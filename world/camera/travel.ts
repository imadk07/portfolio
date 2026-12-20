// The ScrollTrigger setup that maps the travel spacers to `scrollState` and snaps only inside them (DESIGN 6). It
// also keeps the visitor's place when the layout changes (place.ts) and turns on stop link routing (links.ts).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { subscribePhoneLayout } from '../layout';
import { stopForHash } from './jump';
import { attachStopLinks } from './links';
import {
  finishLayoutTransitions,
  keepPlace,
  placeAt,
  readMarks,
  scrollFor,
  takePlace,
  type Marks,
  type Place,
} from './place';
import { writeScroll } from './scrollState';

/** Snapping, as DESIGN 6 sets it: a short eased glide, starting 0.15 s after scrolling stops. */
const SNAP = { duration: { min: 0.5, max: 0.9 }, delay: 0.15, ease: 'power2.inOut', directional: true } as const;
/** Within this many pixels of a travel boundary counts as on it: no snap, and the stop counts as reached. */
const EDGE_PX = 1;
/** Keys that scroll the page: after one of these, a stop inside a travel may snap again. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

/** Turns on the travel spacers and starts writing `scrollState`; the returned function undoes all of it. */
export function attachWorldScroll(win: Window = window): () => void {
  gsap.registerPlugin(ScrollTrigger);
  // The mobile address bar changes height without changing the svh layout.
  ScrollTrigger.config({ ignoreMobileResize: true });
  const root = win.document.documentElement;
  // Where the visitor is before the spacers expand, if the world was on earlier in this visit.
  const before = readMarks(win);
  const resume = before && takePlace(win.scrollY, before);
  // The spacers only take height under this attribute, so it goes on before any trigger measures them.
  root.dataset.world = 'on';
  // Back and Forward go through `jumpTo` below, so the browser must not jump the page there itself first.
  // ScrollTrigger sets this on every refresh, so tell it rather than the history object.
  const restoration = win.history.scrollRestoration;
  ScrollTrigger.clearScrollMemory('manual');

  /** The layout last measured, and the last scroll position seen in it: the place to keep across a width change. */
  let marks: Marks | null = null;
  let lastY = win.scrollY;
  const measure = (): void => {
    marks = readMarks(win);
    lastY = win.scrollY;
  };
  const goTo = (place: Place): void => {
    const now = readMarks(win);
    if (now) win.scrollTo({ top: scrollFor(place, now, win.innerHeight), behavior: 'instant' });
  };

  const spacers = [...win.document.querySelectorAll<HTMLElement>('[data-travel]')].sort(
    (a, b) => Number(a.dataset.travel) - Number(b.dataset.travel),
  );
  const travels: ScrollTrigger[] = [];
  const write = (): void => {
    const scroll = win.scrollY;
    // The last stop whose anchor has passed the viewport top: its anchor is the end of the travel before it.
    let station = 0;
    travels.forEach((t, i) => {
      if (scroll >= t.end - EDGE_PX) station = i + 1;
    });
    const next = travels[station];
    const travel = next && scroll > next.start ? (scroll - next.start) / (next.end - next.start) : 0;
    writeScroll({ station, travel });
  };
  // A refresh after the window width changed (crossing the breakpoint, rotating a tablet) measures a new layout in
  // which the same scrollY shows somewhere else: go back to the place the visitor had in the old layout.
  const onRefresh = (): void => {
    const previous = marks && marks.width !== win.innerWidth ? placeAt(lastY, marks) : null;
    if (previous) goTo(previous);
    write();
    measure();
  };
  for (const trigger of spacers) {
    travels.push(
      ScrollTrigger.create({ trigger, start: 'top bottom', end: 'bottom top', onUpdate: write, onRefresh: write }),
    );
  }

  // A scroll the browser makes to show a focused element (Tab, a clicked link) must never snap.
  let focusScroll = false;
  const onFocus = (): void => void (focusScroll = true);
  const onScrollInput = (): void => void (focusScroll = false);
  const onKey = (e: KeyboardEvent): void => void (SCROLL_KEYS.has(e.key) && (focusScroll = false));

  /** The nearer boundary when `progress` stops inside a travel zone; otherwise `progress` unchanged, which is no snap. */
  const travelEnds = (progress: number): number => {
    const max = ScrollTrigger.maxScroll(win);
    if (focusScroll || max <= 0) return progress;
    const scroll = progress * max;
    // Preserve the exact reading position through the neuron and the descent into Projects.
    const zone = travels.find(
      (t, i) => i >= 2 && scroll > t.start + EDGE_PX && scroll < Math.min(t.end, max) - EDGE_PX,
    );
    if (!zone) return progress;
    const end = Math.min(zone.end, max);
    return (scroll - zone.start < end - scroll ? zone.start : end) / max;
  };
  const page = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      writeScroll({ page: self.progress });
      // After a resize the layout no longer matches `marks` until the next refresh, so that scroll is not kept.
      if (marks?.width === win.innerWidth) lastY = win.scrollY;
    },
    snap: { snapTo: travelEnds, inertia: false, ...SNAP },
  });

  const refresh = (): void => ScrollTrigger.refresh();
  // Expanded tool lists can change the contact section's scroll offset.
  const stack = win.document.getElementById('stack');
  const observer = new ResizeObserver(refresh);
  if (stack) observer.observe(stack);

  // Crossing the breakpoint changes the spacer heights and section paddings (styles/theme.css): measure straight
  // away, and `onRefresh` keeps the visitor's place.
  const unsubscribeBreakpoint = subscribePhoneLayout(refresh);
  ScrollTrigger.addEventListener('refresh', onRefresh);
  win.addEventListener('focusin', onFocus);
  win.addEventListener('wheel', onScrollInput, { passive: true });
  win.addEventListener('touchstart', onScrollInput, { passive: true });
  win.addEventListener('pointerdown', onScrollInput, { passive: true });
  win.addEventListener('keydown', onKey);
  const detachLinks = attachStopLinks(win);
  ScrollTrigger.refresh();
  // The browser may have resolved a fragment before the spacers expanded.
  if (win.location.hash === '#loss-landscape') win.history.replaceState(null, '', '#projects');
  // Back to where the visitor was when the world last turned off; on its first start, to the stop the URL names.
  const named = win.location.hash ? stopForHash(win.location.hash) : -1;
  const place: Place | null = resume ?? (named >= 0 ? { index: named, part: 'stop', ratio: 0 } : null);
  if (place) goTo(place);
  write();
  measure();

  return () => {
    detachLinks();
    observer.disconnect();
    unsubscribeBreakpoint();
    ScrollTrigger.removeEventListener('refresh', onRefresh);
    win.removeEventListener('focusin', onFocus);
    win.removeEventListener('wheel', onScrollInput);
    win.removeEventListener('touchstart', onScrollInput);
    win.removeEventListener('pointerdown', onScrollInput);
    win.removeEventListener('keydown', onKey);
    page.kill();
    travels.forEach((t) => t.kill());
    ScrollTrigger.clearScrollMemory(restoration);
    // Collapsing the spacers keeps scrollY, which would show a later section: note the place first, then go back.
    const now = readMarks(win);
    const place = now && placeAt(win.scrollY, now);
    delete root.dataset.world;
    finishLayoutTransitions(win.document);
    if (place) {
      goTo(place);
      keepPlace(place, win.scrollY);
    }
    writeScroll({ page: 0, station: 0, travel: 0 });
  };
}
