// The shared wrapper for each page section: spacing, width and the heading.
import type { ReactNode } from 'react';

type SectionShellProps = {
  id: string;
  heading: string;
  children: ReactNode;
  /** Rendered inside the section, below the container, so the scrim covers it too. */
  footer?: ReactNode;
  /** 'deep' uses the darker lower-section colour (DESIGN 3.1). */
  tone?: 'bg' | 'deep';
};

// Full class strings so Tailwind can see them.
const scrim = {
  bg: 'max-md:bg-bg/70 md:bg-linear-to-r md:from-bg/70 md:from-80% md:to-transparent',
  deep: 'max-md:bg-bg-deep/70 md:bg-linear-to-r md:from-bg-deep/70 md:from-80% md:to-transparent',
};

// One scrim for every content section (DESIGN 3.1, 4.2): flat on phones where the text spans the
// width, and from md up a gradient that holds bg/70 behind the text column before fading out to
// the right so the canvas shows through.
export function SectionShell({ id, heading, children, footer, tone = 'bg' }: SectionShellProps) {
  return (
    <section id={id} className={`${scrim[tone]} pt-(--section-pad) ${footer ? '' : 'pb-(--section-pad)'}`}>
      <div className="mx-auto max-w-[76rem] px-(--gutter)">
        <h2 className="font-serif text-h2 text-text">{heading}</h2>
        {children}
      </div>
      {footer}
    </section>
  );
}
