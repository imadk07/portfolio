// Opens a project's case study panel (components/ProjectPanels.tsx) over the world instead of its page, from a primary
// unmodified click on the card's case study link or on the project's ring: the camera flies to the ring, the URL
// becomes the project page's (shareable), and the close button, Escape and Back close it, focus returning to the card
// link. Mounted with the world, so without it (no WebGL, reduced motion, a failure) the links navigate as before.
import { useEffect } from 'react';
import { holdShot, releaseShot } from './camera/focus';
import { PROJECT_PANEL } from './projectPanelSettings';
import { STOPS } from './stations';
import { setPanel } from './stops/loss/panel';
import { ringShot } from './stops/loss/rings';

type Open = {
  slug: string;
  dialog: HTMLDialogElement;
  /** The card's case study link: focus returns here, whether the panel opened from it or from the ring. */
  opener: HTMLElement;
  /** Where the page was scrolled, and at what width, so closing puts it back exactly. */
  y: number;
  width: number;
  /** The URL before the panel's own, for a teardown that cannot wait for Back. */
  back: string;
};

type How = 'control' | 'history' | 'teardown';

const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
const panelOf = (state: unknown): unknown => (state as { panel?: unknown } | null)?.panel;

export function ProjectPanel(): null {
  useEffect(() => {
    const root = document.documentElement;
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-project]'));
    const home = location.pathname + '#' + STOPS.find((stop) => stop.id === 'loss')!.anchor;
    let open: Open | null = null;

    // The close-up of the project's ring, framed in the part of the viewport the panel leaves free.
    const aim = (cut: boolean): void => {
      if (!open) return;
      const index = links.findIndex((link) => link.dataset.project === open!.slug);
      const free = 1 - open.dialog.offsetWidth / innerWidth;
      const screenX = free >= PROJECT_PANEL.shot.leastFree ? free - 1 : 0;
      holdShot(ringShot(index, links.length, innerWidth / innerHeight, screenX), cut || reducedMotion());
    };

    const show = (slug: string, cut: boolean, push: boolean): void => {
      const dialog = document.querySelector<HTMLDialogElement>(`dialog[data-panel="${CSS.escape(slug)}"]`);
      const opener = links.find((link) => link.dataset.project === slug);
      if (open || !dialog || !opener) return;
      open = { slug, dialog, opener, y: scrollY, width: innerWidth, back: push ? location.href : home };
      root.dataset.panel = slug;
      dialog.showModal();
      if (push) history.pushState({ panel: slug }, '', opener.getAttribute('href'));
      aim(cut);
      setPanel(slug);
    };

    const hide = (how: How, cut: boolean): void => {
      if (!open) return;
      const { slug, dialog, opener, y, width, back } = open;
      open = null;
      const own = panelOf(history.state) === slug;
      dialog.close();
      delete root.dataset.panel;
      releaseShot(cut);
      setPanel(null);
      opener.focus({ preventScroll: true });
      // After a teardown the layout has changed (the spacers collapse), so the world keeps the place, not this.
      if (how !== 'teardown' && innerWidth === width && scrollY !== y) scrollTo({ top: y, behavior: 'instant' });
      // Closing from the panel steps back over its history entry; Back has already done that.
      if (own && how === 'control') history.back();
      if (own && how === 'teardown') history.replaceState(null, '', back);
    };

    const onClick = (event: MouseEvent): void => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      // Enter or Space (no pointer press) cuts the camera rather than flying it.
      const byKey = event.detail === 0;
      if (open && target?.closest('[data-panel-close]')) return hide('control', byKey);
      const from = target?.closest<HTMLElement>('a[data-project], button[data-ring]');
      const slug = from?.dataset.project ?? from?.dataset.ring;
      if (!slug || open) return;
      event.preventDefault();
      show(slug, byKey, true);
    };
    // On the document, so it runs before the window's Escape listeners (the About topics, the Stack zoom), which skip a
    // handled Escape; handling it also stops the dialog's own close.
    const onKey = (event: KeyboardEvent): void => {
      if (!open || event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      hide('control', true);
    };
    // Other close requests (a phone's back gesture) arrive as `cancel`: close the same way.
    const onCancel = (event: Event): void => {
      if (!open || event.target !== open.dialog) return;
      event.preventDefault();
      hide('control', true);
    };
    // Back closes; Forward onto a panel's entry opens it again, with a cut, as the visitor may be anywhere by then.
    const onPop = (event: PopStateEvent): void => {
      const slug = panelOf(event.state);
      if (open && slug !== open.slug) hide('history', false);
      if (!open && typeof slug === 'string') show(slug, true, false);
    };
    const onResize = (): void => aim(true);

    window.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('cancel', onCancel, true);
    window.addEventListener('popstate', onPop);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('cancel', onCancel, true);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('resize', onResize);
      hide('teardown', true);
    };
  }, []);
  return null;
}
