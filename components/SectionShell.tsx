import { StopStill } from './StopStill';
// The shared wrapper for each page section: spacing, width, the heading, and which side its text column sits on.
import type { ReactNode } from 'react';
import { STOPS } from '@/world/stations';

type SectionShellProps = {
  id: string;
  /** Omit for a continuation of the section above (no heading, no top padding). */
  heading?: string;
  children: ReactNode;
  /** The stop's text alternative for the 3D, from content.captions: read by screen readers, not shown. */
  caption?: string;
  /** Rendered inside the section, below the container, so the scrim covers it too. */
  footer?: ReactNode;
  /** 'deep' uses the darker lower-section colour (DESIGN 3.1). */
  tone?: 'bg' | 'deep';
  /** The side the text column sits on from md up; use textSideOf(anchor) so it matches the stop. */
  side: 'left' | 'right';
  /** The content carries on in the next section, after a travel spacer: bottom padding only while the world is on. */
  splitBelow?: boolean;
};

/** The text side of the stop whose anchor is `anchor`, from world/stations.ts. */
export function textSideOf(anchor: string): 'left' | 'right' {
  const stop = STOPS.find((s) => s.anchor === anchor);
  if (!stop) throw new Error(`No stop has the anchor "${anchor}"`);
  return stop.textSide;
}

// Full class strings so Tailwind can see them. The scrim itself lives in styles/theme.css (.scrim).
const sideClass = { left: 'scrim-left', right: 'scrim-right' };
const toneClass = { bg: '', deep: 'scrim-deep' };

// One scrim for every content section (DESIGN 3.1, 4.2): flat bg/70 on phones, and from md up a
// column of at most 34rem on the stop's side, with the scrim held behind it and faded away from it.
export function SectionShell({
  id,
  heading,
  caption,
  children,
  footer,
  tone = 'bg',
  side,
  splitBelow,
}: SectionShellProps) {
  const top = heading ? 'pt-(--section-pad)' : '';
  return (
    <section
      id={id}
      className={`scrim ${sideClass[side]} ${toneClass[tone]} ${top} ${footer ? '' : 'pb-(--section-pad)'} ${splitBelow ? 'split-below' : ''}`}
    >
      <StopStill anchor={id} />
      {caption ? <p className="sr-only">{caption}</p> : null}
      <div className="mx-auto max-w-[76rem] px-(--gutter)">
        <div className={`md:max-w-[34rem] ${side === 'right' ? 'md:ml-auto' : ''}`}>
          {heading ? <h2 className="font-serif text-h2 text-text">{heading}</h2> : null}
          {children}
        </div>
      </div>
      {footer}
    </section>
  );
}
