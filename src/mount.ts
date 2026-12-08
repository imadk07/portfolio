import type { ReactNode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';

/** Hydrates prerendered markup (production); renders fresh into an empty root (dev server). */
export function mountApp(root: HTMLElement, element: ReactNode): void {
  if (root.hasChildNodes()) hydrateRoot(root, element);
  else createRoot(root).render(element);
}
