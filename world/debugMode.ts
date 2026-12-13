// Reads the dev-only ?view= switch. Always null in a production build, so the debug view can never turn on there.
export type DebugMode = 'top' | 'persp';

export function debugMode(): DebugMode | null {
  if (process.env.NODE_ENV === 'production' || typeof window === 'undefined') return null;
  const view = new URLSearchParams(window.location.search).get('view');
  return view === 'top' || view === 'persp' ? view : null;
}
