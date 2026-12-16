// Routes in-page stop links and Back/Forward through `jumpTo` while the world is on, so long jumps fade and cut and
// every link lands exactly on its stop.
import { cancelJump, jumpTo, stopForHash } from './jump';

/** Starts routing stop links (the hero cue, the home link) and history moves; the returned function stops it. */
export function attachStopLinks(win: Window = window): () => void {
  // On the window, so React handlers that already took the click (StopsNav) run first.
  const onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    const index = link ? stopForHash(link.getAttribute('href') ?? '') : -1;
    if (index < 0) return;
    event.preventDefault();
    jumpTo(index);
  };
  // Back, Forward and a typed fragment: the history entry already exists, so only move. A move onto or off a project
  // panel's entry (world/ProjectPanel.tsx) changes the path too: that is the panel opening or closing, not a stop link.
  const onHash = (event: HashChangeEvent): void => {
    if (new URL(event.oldURL).pathname !== new URL(event.newURL).pathname) return;
    const index = stopForHash(win.location.hash);
    if (index >= 0) jumpTo(index, false);
  };
  win.addEventListener('click', onClick);
  win.addEventListener('hashchange', onHash);
  return () => {
    cancelJump();
    win.removeEventListener('click', onClick);
    win.removeEventListener('hashchange', onHash);
  };
}
