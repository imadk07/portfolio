// Pauses the render loop behind an open project panel once the fly has settled and the panel covers the scene, and
// resumes it on close, on a resize (the canvas must redraw at its new size) and on unmount: never left paused.
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { PROJECT_PANEL } from './projectPanelSettings';
import { panel, subscribePanel } from './stops/loss/panel';

export function PanelPause(): null {
  const set = useThree((state) => state.set);
  const get = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  useEffect(() => {
    let timer = 0;
    /** The scene's time when it paused: resuming carries on from it, so nothing jumps by the time spent reading. */
    let frozen: number | null = null;
    // Set on the store rather than through setFrameloop, which would restart the clock at zero.
    const pause = (): void => {
      frozen = get().clock.elapsedTime;
      set({ frameloop: 'never' });
    };
    const resume = (): void => {
      clearTimeout(timer);
      if (frozen === null) return;
      const { clock } = get();
      clock.getDelta();
      clock.elapsedTime = frozen;
      frozen = null;
      set({ frameloop: 'always' });
      invalidate();
    };
    const update = (): void => {
      resume();
      if (panel.slug) timer = window.setTimeout(pause, PROJECT_PANEL.pauseAfterMs);
    };
    update();
    const unsubscribe = subscribePanel(update);
    return () => {
      unsubscribe();
      resume();
    };
  }, [set, get, invalidate, width, height]);
  return null;
}
