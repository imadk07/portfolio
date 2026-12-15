'use client';
// Native links also work before hydration and in the static fallback.
import { useEffect, useState } from 'react';
import { content } from '@/content/profile';
import { STOPS } from '@/world/stations';
import { jumpTo } from '@/world/camera/jump';

export function StopsNav() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const sections = STOPS.map((stop) => document.getElementById(stop.anchor)!);
    const update = () =>
      setActive(
        Math.max(0, sections.filter((section) => section.getBoundingClientRect().top <= innerHeight / 2).length - 1),
      );
    update();
    window.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return (
    <nav
      aria-label={content.ui.stopsLabel}
      className="fixed z-40 bottom-2 left-1/2 -translate-x-1/2 md:left-auto md:right-2 md:bottom-1/2 md:translate-y-1/2 md:translate-x-0"
    >
      <ol className="flex rounded-full bg-bg/90 md:flex-col">
        {STOPS.map(({ id, anchor }, i) => (
          <li
            key={id}
            className={i < active ? 'route-step relative text-signal' : 'route-step relative text-text-secondary'}
          >
            <a
              href={'#' + anchor}
              aria-current={active === i ? 'location' : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                jumpTo(i);
              }}
              className="group relative grid size-11 place-items-center text-text-secondary aria-current:text-signal"
            >
              <span className="route-node size-2 rounded-full border border-current group-aria-current:bg-current" />
              <span className="sr-only md:group-hover:not-sr-only md:group-focus-visible:not-sr-only md:group-hover:absolute md:group-focus-visible:absolute right-full w-max whitespace-nowrap bg-bg text-text">
                {content.stops[id]}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
