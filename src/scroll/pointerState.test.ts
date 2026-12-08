import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { attachPointer, pointerState } from './pointerState';

function fire(type: string, init: MouseEventInit & { pointerType?: string } = {}): void {
  // jsdom may lack PointerEvent; a MouseEvent with the pointer type name works.
  const event = new MouseEvent(type, { bubbles: true, ...init });
  if (init.pointerType !== undefined) {
    Object.defineProperty(event, 'pointerType', { value: init.pointerType });
  }
  window.dispatchEvent(event);
}

describe('pointerState', () => {
  let detach: () => void;

  beforeEach(() => {
    Object.assign(pointerState, {
      ndcX: 0, ndcY: 0, clientX: 0, clientY: 0, inside: false, down: false, type: 'none',
    });
    detach = attachPointer(window);
  });

  afterEach(() => detach());

  it('maps the pointer to NDC with +1 at the top edge', () => {
    fire('pointermove', { clientX: window.innerWidth / 2, clientY: 0 });
    expect(pointerState.ndcX).toBe(0);
    expect(pointerState.ndcY).toBe(1);
    expect(pointerState.clientX).toBe(window.innerWidth / 2);
    expect(pointerState.clientY).toBe(0);
    expect(pointerState.inside).toBe(true);
    expect(pointerState.type).toBe('mouse');
  });

  it('maps the bottom-right corner to (1, -1)', () => {
    fire('pointermove', { clientX: window.innerWidth, clientY: window.innerHeight });
    expect(pointerState.ndcX).toBe(1);
    expect(pointerState.ndcY).toBe(-1);
  });

  it('reads pointerType when present', () => {
    fire('pointermove', { clientX: 10, clientY: 10, pointerType: 'touch' });
    expect(pointerState.type).toBe('touch');
    fire('pointermove', { clientX: 10, clientY: 10, pointerType: 'pen' });
    expect(pointerState.type).toBe('pen');
  });

  it('toggles down on pointerdown and pointerup', () => {
    fire('pointerdown', { clientX: 5, clientY: 5 });
    expect(pointerState.down).toBe(true);
    fire('pointerup', { clientX: 5, clientY: 5 });
    expect(pointerState.down).toBe(false);
  });

  it('clears down on pointercancel', () => {
    fire('pointerdown');
    fire('pointercancel');
    expect(pointerState.down).toBe(false);
  });

  it('sets inside false when the pointer leaves the document', () => {
    fire('pointermove', { clientX: 5, clientY: 5 });
    expect(pointerState.inside).toBe(true);
    document.documentElement.dispatchEvent(new MouseEvent('mouseleave'));
    expect(pointerState.inside).toBe(false);
  });

  it('removes every listener when detached', () => {
    detach();
    fire('pointermove', { clientX: 1, clientY: 1 });
    fire('pointerdown');
    document.documentElement.dispatchEvent(new MouseEvent('mouseleave'));
    expect(pointerState.clientX).toBe(0);
    expect(pointerState.down).toBe(false);
    expect(pointerState.inside).toBe(false);
    detach = attachPointer(window);
  });
});
