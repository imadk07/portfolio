import { useEffect, useState } from 'react';
import { content } from '../content';

const SCROLL_THRESHOLD = 80;

const iconPaths: Record<(typeof content.links)[number]['label'], string> = {
  GitHub:
    'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z',
  LinkedIn:
    'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.25H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.07 3.78-2.07 4.04 0 4.79 2.66 4.79 6.12V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.69V21h-4V9.75Z',
  Email: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1.5 2.2v.3l7.5 5.2 7.5-5.2v-.3h-15Zm15 2.74-7.07 4.9a.8.8 0 0 1-.86 0L4.5 9.94V17h15V9.94Z',
};

export function LinkBar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    // Sync once for pages restored mid-scroll, then only the threshold crossing re-renders.
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-(--gutter) py-2 font-sans transition-colors duration-(--dur-base) ease-(--ease-out) data-[scrolled=true]:bg-bg/90"
    >
      <a
        href="#hero"
        className="inline-flex min-h-11 items-center font-serif text-h3 text-text hover:text-link"
      >
        <span aria-hidden="true">{content.name}</span>
        <span className="sr-only">{content.ui.homeLabel}</span>
      </a>
      <nav aria-label={content.ui.navLabel}>
        <ul className="flex items-center gap-1 md:gap-6">
          {content.links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-small text-text-secondary transition-colors duration-(--dur-fast) hover:text-link"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="currentColor"
                  aria-hidden="true"
                  focusable="false"
                  className="md:hidden"
                >
                  <path d={iconPaths[link.label]} />
                </svg>
                <span className="sr-only md:not-sr-only">{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
