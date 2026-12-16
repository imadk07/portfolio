// The camera's travel between stops: a curved path per travel, the camera goal for a scroll position, and the
// ScrollTrigger setup that maps the travel spacers to `scrollState` and snaps only inside them (DESIGN 6).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import { STOPS, TRAVELS, keyframe, type Keyframe, type Travel, type Vec3 } from '../stations';
import { PHONE_WIDTH } from '../quality';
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

/** Turns on the travel spacers and starts writing `scrollState`; the returned function undoes all of it. */
export function attachWorldScroll(win: Window = window): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const root = win.document.documentElement;
  // The spacers only take height under this attribute, so it goes on before any trigger measures them.
  root.dataset.world = 'on';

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
    onUpdate: (self) => writeScroll({ page: self.progress }),
    snap: { snapTo: travelEnds, inertia: false, ...SNAP },
  });

  // Crossing the breakpoint changes the spacer heights (styles/theme.css), so measure again straight away.
  const breakpoint = win.matchMedia(`(min-width: ${PHONE_WIDTH}px)`);
  const refresh = (): void => ScrollTrigger.refresh();
  // Expanded tool lists can change the contact section's scroll offset.
  const stack = win.document.getElementById('stack');
  const observer = new ResizeObserver(refresh);
  if (stack) observer.observe(stack);
  breakpoint.addEventListener('change', refresh);
  ScrollTrigger.addEventListener('refresh', write);
  win.addEventListener('focusin', onFocus);
  win.addEventListener('wheel', onScrollInput, { passive: true });
  win.addEventListener('touchstart', onScrollInput, { passive: true });
  win.addEventListener('pointerdown', onScrollInput, { passive: true });
  win.addEventListener('keydown', onKey);
  ScrollTrigger.refresh();
  // The browser may have resolved a fragment before the spacers expanded.
  if (location.hash === '#loss-landscape') history.replaceState(null, '', '#projects');
  const destination = STOPS.find((stop) => location.hash === '#' + stop.anchor);
  if (destination)
    win.scrollTo(0, win.document.getElementById(destination.anchor)!.getBoundingClientRect().top + win.scrollY);
  write();

  return () => {
    observer.disconnect();
    breakpoint.removeEventListener('change', refresh);
    ScrollTrigger.removeEventListener('refresh', write);
    win.removeEventListener('focusin', onFocus);
    win.removeEventListener('wheel', onScrollInput);
    win.removeEventListener('touchstart', onScrollInput);
    win.removeEventListener('pointerdown', onScrollInput);
    win.removeEventListener('keydown', onKey);
    page.kill();
    travels.forEach((t) => t.kill());
    delete root.dataset.world;
    writeScroll({ page: 0, station: 0, travel: 0 });
  };
}
