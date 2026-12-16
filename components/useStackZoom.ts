// The Stack zoom's page side: whether the open group is zoomed in the 3D, whether the last change cuts (keyboard)
// rather than flies, and the two ways out that do not go through the group buttons: Escape and scrolling away.
import { useEffect, useState, type RefObject } from 'react';
import { zoomHolds } from '@/world/stops/tools/presence';

export type Zoom = { on: boolean; cut: boolean };

export function useStackZoom(panel: RefObject<HTMLElement | null>) {
  const [zoom, setZoom] = useState<Zoom>({ on: false, cut: false });
  useEffect(() => {
    if (!zoom.on) return;
    let frame = 0;
    const key = (event: KeyboardEvent) => {
      // An open inspection owns Escape (world/Inspection.tsx), as does any control that already handled it.
      if (event.key !== 'Escape' || event.defaultPrevented || panel.current?.closest('[data-inspect]')) return;
      setZoom({ on: false, cut: true });
    };
    // Checked a frame later, once the scroll position has reached the world (world/camera/travel.ts).
    const scroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!zoomHolds()) setZoom({ on: false, cut: false });
      });
    };
    window.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', key);
      window.removeEventListener('scroll', scroll);
    };
  }, [zoom.on, panel]);
  return [zoom, setZoom] as const;
}
