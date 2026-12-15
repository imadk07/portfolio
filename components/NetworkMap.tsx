'use client';
import { useRef, useState } from 'react';
import { content } from '@/content/profile';
import { STOPS } from '@/world/stations';
import { jumpTo } from '@/world/camera/jump';

export function NetworkMap() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div
      className="network-map"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        className="pulse-network"
        type="button"
        aria-expanded={open}
        aria-controls="network-routes"
        onClick={() => setOpen(!open)}
      >
        <span>{open ? content.ui.closeMap : content.ui.pulse}</span>
      </button>
      <div id="network-routes" hidden={!open}>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M20 17 Q50 17 50 50 Q50 17 80 17 M20 78 Q50 78 50 50 Q50 78 80 78 M50 50 V90" />
        </svg>
        {STOPS.slice(1).map(({ id, anchor }, i) => (
          <a
            key={id}
            href={'#' + anchor}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              setOpen(false);
              jumpTo(i + 1);
            }}
          >
            {content.stops[id]}
          </a>
        ))}
      </div>
    </div>
  );
}
