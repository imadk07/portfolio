// The phone layout flag shared by the 3D code and the scroll setup, measured the way the CSS measures it.
import { useSyncExternalStore } from 'react';
import { PHONE_WIDTH } from './quality';

/** The same query as the md breakpoint in styles/theme.css; it counts the scrollbar, unlike the canvas width. */
export const PHONE_QUERY = `(max-width: ${PHONE_WIDTH - 1}px)`;

let query: MediaQueryList | null = null;
const listeners = new Set<() => void>();

function media(): MediaQueryList | null {
  if (!query && typeof window !== 'undefined') {
    query = window.matchMedia(PHONE_QUERY);
    query.addEventListener('change', () => listeners.forEach((listener) => listener()));
  }
  return query;
}

/** True while the page uses the phone layout. Cheap enough to read every frame. */
export function isPhoneLayout(): boolean {
  return media()?.matches ?? false;
}

/** Calls `listener` each time the page crosses the phone breakpoint; returns the unsubscribe function. */
export function subscribePhoneLayout(listener: () => void): () => void {
  media();
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** For components whose structure or memoised values depend on the phone layout. */
export function usePhoneLayout(): boolean {
  return useSyncExternalStore(subscribePhoneLayout, isPhoneLayout, () => false);
}
