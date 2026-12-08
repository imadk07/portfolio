/**
 * Plain mutable pointer state read inside `useFrame` (DESIGN 7.3).
 * NDC follows the three.js raycaster convention: x right, y up, top edge +1.
 */
export const pointerState: {
  ndcX: number;
  ndcY: number;
  clientX: number;
  clientY: number;
  inside: boolean;
  down: boolean;
  type: 'mouse' | 'pen' | 'touch' | 'none';
} = { ndcX: 0, ndcY: 0, clientX: 0, clientY: 0, inside: false, down: false, type: 'none' };

function readType(event: MouseEvent): 'mouse' | 'pen' | 'touch' {
  const type = (event as Partial<PointerEvent>).pointerType;
  return type === 'pen' || type === 'touch' ? type : 'mouse';
}

function track(target: Window, event: MouseEvent): void {
  pointerState.clientX = event.clientX;
  pointerState.clientY = event.clientY;
  pointerState.ndcX = (event.clientX / target.innerWidth) * 2 - 1;
  pointerState.ndcY = -(event.clientY / target.innerHeight) * 2 + 1;
  pointerState.type = readType(event);
  pointerState.inside = true;
}

/** Starts writing `pointerState`; the returned function removes every listener. */
export function attachPointer(target: Window = window): () => void {
  const root = target.document.documentElement;
  const opts = { passive: true } as const;

  const onMove = (e: Event): void => track(target, e as MouseEvent);
  const onDown = (e: Event): void => {
    track(target, e as MouseEvent);
    pointerState.down = true;
  };
  const onUp = (e: Event): void => {
    track(target, e as MouseEvent);
    pointerState.down = false;
  };
  const onCancel = (): void => {
    pointerState.down = false;
  };
  // Leaving the document: `mouseleave` on the root element (does not bubble, fires only on exit).
  const onLeave = (): void => {
    pointerState.inside = false;
  };

  target.addEventListener('pointermove', onMove, opts);
  target.addEventListener('pointerdown', onDown, opts);
  target.addEventListener('pointerup', onUp, opts);
  target.addEventListener('pointercancel', onCancel, opts);
  root.addEventListener('mouseleave', onLeave, opts);

  return () => {
    target.removeEventListener('pointermove', onMove);
    target.removeEventListener('pointerdown', onDown);
    target.removeEventListener('pointerup', onUp);
    target.removeEventListener('pointercancel', onCancel);
    root.removeEventListener('mouseleave', onLeave);
  };
}
