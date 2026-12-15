// Anchor navigation keeps nearby travel continuous and fades across long jumps.
import { STOPS } from '../stations';
import { scrollState } from './scrollState';
let pending: number | undefined;
export function jumpTo(index: number) {
  const { anchor } = STOPS[index]!;
  const section = document.getElementById(anchor)!;
  const root = document.documentElement;
  clearTimeout(pending);
  delete root.dataset.cut;
  if (location.hash !== '#' + anchor) history.pushState(null, '', '#' + anchor);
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
