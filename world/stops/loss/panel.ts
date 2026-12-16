// Which project's case study panel is open over the world, written by world/ProjectPanel.tsx and read by the 3D: the
// ring hit areas hide (world/stops/loss/RingTargets.tsx) and the render pauses (world/PanelPause.tsx).

/** The open panel's project slug, or null. */
export const panel: { slug: string | null } = { slug: null };

const listeners = new Set<() => void>();

export function setPanel(slug: string | null): void {
  if (panel.slug === slug) return;
  panel.slug = slug;
  for (const listener of listeners) listener();
}

/** Calls `listener` each time a panel opens or closes; returns the unsubscribe function. */
export function subscribePanel(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
