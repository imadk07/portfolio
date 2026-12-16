// Anchor navigation keeps nearby travel continuous and fades across long jumps.
import { STOPS } from '../stations';
import { scrollState } from './scrollState';
let pending: number | undefined;

/** Stops a long jump in progress: no delayed scroll, and the canvas shows again. */
export function cancelJump(): void {
  clearTimeout(pending);
  pending = undefined;
  delete document.documentElement.dataset.cut;
}

/** The stop a URL hash names (an empty hash is the top of the page), or -1. */
export function stopForHash(hash: string): number {
  if (hash === '' || hash === '#') return 0;
  // The loss landscape stop was folded into Projects; its old links still arrive.
  const anchor = hash === '#loss-landscape' ? 'projects' : hash.slice(1);
  return STOPS.findIndex((stop) => stop.anchor === anchor);
}

/** Scrolls to stop `index`. `record` adds a history entry; Back and Forward pass false, as the entry exists. */
export function jumpTo(index: number, record = true) {
  const { anchor } = STOPS[index]!;
  const section = document.getElementById(anchor)!;
  const root = document.documentElement;
  cancelJump();
  if (record && location.hash !== '#' + anchor) history.pushState(null, '', '#' + anchor);
  const move = (behavior: ScrollBehavior) => {
    window.scrollTo({ top: section.getBoundingClientRect().top + scrollY, behavior });
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  };
  if (!root.dataset.world) {
    move('instant');
    return;
  }
  if (Math.abs(index - scrollState.station) <= 1) {
    move('smooth');
    return;
  }
  root.dataset.cut = 'true';
  pending = window.setTimeout(() => {
    move('instant');
    pending = window.setTimeout(() => {
      delete root.dataset.cut;
    }, 450);
  }, 200);
}
