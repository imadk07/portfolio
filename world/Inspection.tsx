// Keep the reading position while the visitor examines a stop. Scrolling resumes the journey.
import { useEffect, useRef, useState } from 'react';
import { content } from '@/content/profile';
import { STOPS } from './stations';
import { scrollState } from './camera/scrollState';

type Props = { selected: number | null; select: (index: number | null) => void };
export function Inspection({ selected, select }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const update = () => {
      setIndex(scrollState.station + (scrollState.travel >= 0.5 ? 1 : 0));
      select(null);
    };
    update();
    window.addEventListener('scroll', update);
    return () => window.removeEventListener('scroll', update);
  }, [select]);
  useEffect(() => {
    if (selected === null) return;
    const main = document.querySelector('main')!;
    main.inert = true;
    main.dataset.inspect = 'true';
    button.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') select(null);
    };
    window.addEventListener('keydown', escape);
    return () => {
      main.inert = false;
      delete main.dataset.inspect;
      window.removeEventListener('keydown', escape);
    };
  }, [selected, select]);
  return (
    <button
      ref={button}
      type="button"
      aria-pressed={selected !== null}
      className="inspect-stop fixed z-[51] top-2 left-[43%] md:top-auto -translate-x-1/2 md:bottom-6 md:left-auto md:right-8 md:translate-x-0 rounded-full border border-line bg-bg/95 px-4 min-h-11 text-small text-text whitespace-nowrap cursor-pointer hover:border-signal"
      onClick={() => select(selected === null ? index : null)}
    >
      {selected === null ? content.ui.inspect : content.ui.close}
      <span
        className={
          selected === null
            ? 'max-md:sr-only'
            : 'max-md:fixed max-md:top-16 max-md:left-1/2 max-md:-translate-x-1/2 max-md:bg-bg/90'
        }
      >
        <span className="max-md:hidden"> · </span>
        {content.stops[STOPS[selected ?? index]!.id]}
      </span>
    </button>
  );
}
