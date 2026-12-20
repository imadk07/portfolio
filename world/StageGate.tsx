'use client';
// Decides after hydration whether to load the 3D stage, so the server HTML and first client render match.
import { memo, Suspense, useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { flushSync } from 'react-dom';
import { hasWebGL2, prefersReducedMotion, shouldMountStage } from '@/lib/webgl';
import { SceneBoundary } from './SceneBoundary';

// Continuous outlines traced from the six supplied poses. Matching cubic segments keep
// the tips continuous as they fold, curl out, sweep down and launch.
const poses = [
  'M111 101 C105 98 70 75 71 68 C71 62 73 57 74 51 C52 40 20 23 4 1 C24 19 57 31 91 46 C97 49 94 59 92 69 C98 74 105 79 111 83 C117 79 124 74 130 69 C128 59 125 49 131 46 C165 31 198 19 218 1 C202 23 170 40 148 51 C149 57 151 62 151 68 C152 75 117 98 111 101 Z',
  'M111 103 C99 94 88 82 88 68 C89 55 87 50 87 39 C87 15 97 -13 111 -36 C106 -11 102 15 103 39 C104 52 98 62 101 70 C104 76 108 79 111 81 C114 79 118 76 121 70 C124 62 118 52 119 39 C120 15 116 -11 111 -36 C125 -13 135 15 135 39 C135 50 133 55 134 68 C134 82 123 94 111 103 Z',
  'M111 106 C98 97 76 82 74 68 C73 57 79 46 67 45 C24 53 -32 48 1 10 C-10 39 43 23 72 25 C100 24 93 56 96 70 C99 75 105 80 111 83 C117 80 123 75 126 70 C129 56 122 24 150 25 C179 23 232 39 221 10 C254 48 198 53 155 45 C143 46 149 57 148 68 C146 82 124 97 111 106 Z',
  'M111 108 C91 96 74 79 64 54 C55 28 46 29 36 36 C13 50 -3 66 -26 96 C-9 51 37 3 62 6 C85 7 85 54 95 66 C101 72 105 75 111 78 C117 75 121 72 127 66 C137 54 137 7 160 6 C185 3 231 51 248 96 C225 66 209 50 186 36 C176 29 167 28 158 54 C148 79 131 96 111 108 Z',
  'M111 103 C95 96 76 72 70 59 C61 44 55 56 44 69 C16 101 -11 123 -34 156 C-6 93 34 32 60 15 C90 -3 84 42 94 60 C99 67 106 73 111 76 C116 73 123 67 128 60 C138 42 132 -3 162 15 C188 32 228 93 256 156 C233 123 206 101 178 69 C167 56 161 44 152 59 C146 72 127 96 111 103 Z',
  'M111 108 C91 100 69 73 62 45 C55 22 43 29 20 43 C-16 65 -49 97 -96 145 C-57 78 14 -12 61 -14 C98 -15 78 42 94 58 C100 64 106 70 111 72 C116 70 122 64 128 58 C144 42 124 -15 161 -14 C208 -12 279 78 318 145 C271 97 238 65 202 43 C179 29 167 22 160 45 C153 73 131 100 111 108 Z',
];
const flightPoses = [poses[0], ...poses].join(';');

function startFlight(node: SVGAnimateElement | null) {
  node?.beginElement?.();
}

// Keep changes to the loading meter outside the 3D component tree.
const World = memo(dynamic(() => import('./World'), { ssr: false }));

/** The exported page can show the emblem before loading React or WebGL. */
export function StageGate() {
  const [intro, setIntro] = useState<'pending' | 'off' | 'waiting' | 'flying'>('pending');
  // Weighted milestones, not a download byte count. Advance monotonically
  // even when assets come from cache and several milestones coincide.
  const [blocks, setBlocks] = useState(2);
  const advance = useCallback((count: number) => {
    setBlocks((current) => Math.max(current, count));
    if (count === 32) setIntro((current) => (current === 'waiting' ? 'flying' : current));
  }, []);
  const [mount, setMount] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webgl2 = hasWebGL2();
    let evicted = false;
    const update = () => setMount(!evicted && shouldMountStage({ webgl2, reducedMotion: prefersReducedMotion() }));
    // Stop rendering in the preference event itself. Otherwise a queued
    // React update can sit behind expensive software WebGL frames.
    const onMotion = (event: MediaQueryListEvent) => {
      if (event.matches) flushSync(() => setMount(false));
      else update();
    };
    // Fall back to the static portrait if the browser evicts this GPU context.
    const lost = (event: Event) => {
      if (event.target instanceof HTMLCanvasElement && event.target.closest('[data-quality]')) {
        evicted = true;
        setIntro('off');
        setMount(false);
      }
    };
    document.addEventListener('webglcontextlost', lost, true);
    update();
    let showIntro = false;
    if (webgl2 && !motion.matches && !location.hash && window.scrollY === 0) {
      try {
        if (!sessionStorage.getItem('portfolio-intro')) {
          sessionStorage.setItem('portfolio-intro', '1');
          showIntro = true;
        }
      } catch {
        /* Storage blocked: keep the page available. */
      }
    }
    queueMicrotask(() => {
      setIntro(showIntro ? 'waiting' : 'off');
      if (showIntro) advance(8);
    });
    motion.addEventListener('change', onMotion);
    // A busy renderer can defer media change events. Recheck the same
    // query on a slow timer so the static fallback is still reachable.
    let last = motion.matches;
    const watch = window.setInterval(() => {
      if (last === motion.matches) return;
      last = motion.matches;
      if (last) flushSync(() => setMount(false));
      else update();
    }, 500);
    return () => {
      clearInterval(watch);
      document.removeEventListener('webglcontextlost', lost, true);
      motion.removeEventListener('change', onMotion);
    };
  }, [advance]);

  useEffect(() => {
    if (intro === 'off' || intro === 'pending') return;
    const skip = () => setIntro('off');
    const timer = window.setTimeout(skip, intro === 'waiting' ? 4600 : 1190);
    const events = ['pointerdown', 'keydown', 'wheel', 'scroll'];
    for (const event of events) window.addEventListener(event, skip, { passive: true });
    return () => {
      clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, skip);
    };
  }, [intro]);

  if (!mount && intro !== 'pending') return null;
  // The boundary sits outside the chunk load and the Canvas, so any 3D failure leaves the text page up.
  return (
    <SceneBoundary>
      {intro !== 'off' && (
        <div
          hidden={intro === 'pending'}
          suppressHydrationWarning
          className="eye-intro"
          data-intro={intro}
          aria-hidden="true"
        >
          <svg viewBox="0 0 222 102" focusable="false">
            <defs>
              <linearGradient id="scarlet" x1="0" x2="0.22" y1="0" y2="1">
                <stop stopColor="#ff3a42" />
                <stop offset=".51" stopColor="#ff002b" />
                <stop offset=".62" stopColor="#ff1235" />
                <stop offset="1" stopColor="#ff0023" />
              </linearGradient>
            </defs>
            <g fill="url(#scarlet)" stroke="currentColor" strokeWidth=".55" strokeLinejoin="round">
              <path d={poses[0]}>
                {intro === 'flying' && (
                  <animate
                    ref={startFlight}
                    attributeName="d"
                    values={flightPoses}
                    keyTimes="0;.12;.31;.48;.61;.74;1"
                    dur="1.08s"
                    begin="indefinite"
                    fill="freeze"
                  />
                )}
              </path>
            </g>
          </svg>
          <div className="intro-meter">
            <div>
              {Array.from({ length: 32 }, (_, i) => (
                <i key={i} data-lit={i < blocks} style={{ animationDelay: (i % 8) * 13 + 'ms' }} />
              ))}
            </div>
            <span>{Math.round((blocks * 100) / 32)}%</span>
          </div>
        </div>
      )}
      {mount && (
        <Suspense fallback={null}>
          <World advance={advance} />
        </Suspense>
      )}
    </SceneBoundary>
  );
}
