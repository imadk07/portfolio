// The camera's travel between stops: a curved path per travel, the camera goal for a scroll position, and the
// ScrollTrigger setup that maps the travel spacers to `scrollState` and snaps only inside them (DESIGN 6). It also
// keeps the visitor's place when the layout changes and routes in-page stop links and Back/Forward through `jumpTo`.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import { STOPS, TRAVELS, keyframe, type Keyframe, type Travel, type Vec3 } from '../stations';
import { subscribePhoneLayout } from '../layout';
import { cancelJump, jumpTo, stopForHash } from './jump';
import { keepPlace, placeAt, readMarks, scrollFor, takePlace, type Marks, type Place } from './place';
import { writeScroll } from './scrollState';

/** Snapping, as DESIGN 6 sets it: a short eased glide, starting 0.15 s after scrolling stops. */
const SNAP = { duration: { min: 0.5, max: 0.9 }, delay: 0.15, ease: 'power2.inOut', directional: true } as const;
/** Within this many pixels of a travel boundary counts as on it: no snap, and the stop counts as reached. */
const EDGE_PX = 1;
/** Keys that scroll the page: after one of these, a stop inside a travel may snap again. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

type Paths = { position: CatmullRomCurve3; target: CatmullRomCurve3 };

const curve = (points: readonly Vec3[]): CatmullRomCurve3 =>
  new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    false,
    'centripetal',
  );

export function travelPath(t: Travel, from: Keyframe, to: Keyframe): Paths {
  return {
    position: curve([from.position, ...t.via, to.position]),
    target: curve([from.target, ...t.targetVia, to.target]),
  };
}

/** Paths per breakpoint, built the first time that breakpoint is used. */
const cache: { desktop?: Paths[]; phone?: Paths[] } = {};
function pathsFor(phone: boolean): Paths[] {
  const kind = phone ? 'phone' : 'desktop';
  return (cache[kind] ??= TRAVELS.map((t, i) =>
    travelPath(
      phone && t.phoneVia ? { ...t, via: t.phoneVia } : t,
      keyframe(STOPS[i]!, phone),
      keyframe(STOPS[i + 1]!, phone),
    ),
  ));
}

const point = new Vector3();
const position: [number, number, number] = [0, 0, 0];
const target: [number, number, number] = [0, 0, 0];
const goal = { position, target, fov: 0 };

/** The camera goal at a scroll position. The returned object is reused on every call, so copy what you keep. */
export function cameraAt(station: number, travel: number, phone: boolean): Keyframe {
  const from = keyframe(STOPS[station]!, phone);
  const paths = pathsFor(phone)[station];
  if (travel <= 0 || !paths) return from;
  // Eased, so the camera leaves and reaches each stop gently and moves most while the empty spacer fills the screen.
  const u = MathUtils.smoothstep(travel, 0, 1);
  // Pair the first flight's gaze with each waypoint so the camera clears the
  // upper neurons before it descends. Other flights use arc-length sampling.
  if (station === 0) {
    paths.position.getPoint(u, point).toArray(position);
    paths.target.getPoint(u, point).toArray(target);
  } else {
    paths.position.getPointAt(u, point).toArray(position);
    paths.target.getPointAt(u, point).toArray(target);
  }
  goal.fov = MathUtils.lerp(from.fov, keyframe(STOPS[station + 1]!, phone).fov, u);
  return goal;
}

/**
 * Under reduced motion styles/theme.css gives every element a 0.01 ms transition of every property, so the spacers
 * and sections reach their new heights a frame late. Finishing those transitions lets the new layout be measured now.
 */
function finishLayoutTransitions(doc: Document): void {
  const main = doc.querySelector('main');
  if (!main || typeof CSSTransition === 'undefined') return;
  for (const animation of doc.getAnimations()) {
    const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
    if (animation instanceof CSSTransition && target && main.contains(target)) animation.finish();
  }
}

/** Turns on the travel spacers and starts writing `scrollState`; the returned function undoes all of it. */
export function attachWorldScroll(win: Window = window): () => void {
  gsap.registerPlugin(ScrollTrigger);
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
    const zone = travels.find((t) => scroll > t.start + EDGE_PX && scroll < Math.min(t.end, max) - EDGE_PX);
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

  // In-page links to a stop (the hero cue, the home link) go through `jumpTo`, so long jumps fade and cut and the
  // link lands exactly on the stop. On the window, so React handlers that already took the click (StopsNav) run first.
  const onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    const index = link ? stopForHash(link.getAttribute('href') ?? '') : -1;
    if (index < 0) return;
    event.preventDefault();
    jumpTo(index);
  };
  // Back, Forward and a typed fragment: the history entry already exists, so only move.
  const onHash = (): void => {
    const index = stopForHash(win.location.hash);
    if (index >= 0) jumpTo(index, false);
  };

  // Crossing the breakpoint changes the spacer heights and section paddings (styles/theme.css): measure straight
  // away, and `onRefresh` keeps the visitor's place.
  const unsubscribeBreakpoint = subscribePhoneLayout(refresh);
  ScrollTrigger.addEventListener('refresh', onRefresh);
  win.addEventListener('focusin', onFocus);
  win.addEventListener('wheel', onScrollInput, { passive: true });
  win.addEventListener('touchstart', onScrollInput, { passive: true });
  win.addEventListener('pointerdown', onScrollInput, { passive: true });
  win.addEventListener('keydown', onKey);
  win.addEventListener('click', onClick);
  win.addEventListener('hashchange', onHash);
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
    cancelJump();
    observer.disconnect();
    unsubscribeBreakpoint();
    ScrollTrigger.removeEventListener('refresh', onRefresh);
    win.removeEventListener('focusin', onFocus);
    win.removeEventListener('wheel', onScrollInput);
    win.removeEventListener('touchstart', onScrollInput);
    win.removeEventListener('pointerdown', onScrollInput);
    win.removeEventListener('keydown', onKey);
    win.removeEventListener('click', onClick);
    win.removeEventListener('hashchange', onHash);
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
