// The Stack zoom's page side: whether the open group is zoomed in the 3D, whether the last change cuts (keyboard)
// rather than flies, and the ways out that do not go through the group buttons: Escape, scrolling away, the world off.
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
      // Handled: other Escape listeners (the About topics) leave it alone.
      event.preventDefault();
      setZoom({ on: false, cut: true });
    };
    // Checked a frame later, once the scroll position has reached the world (world/camera/travel.ts).
    const scroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!zoomHolds()) setZoom({ on: false, cut: false });
      });
    };
    // The world turning off (html[data-world] removed) ends the zoom, so a later world does not zoom in by itself.
    const root = document.documentElement;
    const world = new MutationObserver(() => {
      if (!root.dataset.world) setZoom({ on: false, cut: true });
    });
    world.observe(root, { attributes: true, attributeFilter: ['data-world'] });
    window.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      world.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', key);
      window.removeEventListener('scroll', scroll);
    };
  }, [zoom.on, panel]);
  return [zoom, setZoom] as const;
}
