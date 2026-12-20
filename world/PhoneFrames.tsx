// Phones use a demand canvas. Keep the full cadence through input and camera
// settling, then spend fewer frames on ambient motion. Never count idle or
// background time against GPU performance.
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { quality } from './quality';

export function PhoneFrames() {
  const invalidate = useThree((s) => s.invalidate);
  const state = useRef({
    activeUntil: 0,
    timer: 0,
    seconds: 0,
    frames: 0,
    slow: 0,
    good: 0,
    skip: true,
  });
  useEffect(() => {
    const s = state.current;
    s.activeUntil = performance.now() + 5000;
    // The warmed canvas holds its last frame beneath the opaque eagle.
    // Input, the fade-out, and skipping the intro all wake it immediately.
    const intro = document.querySelector('.eye-intro');
    const wake = () => {
      clearTimeout(s.timer);
      s.timer = 0;
      const now = performance.now();
      if (now > s.activeUntil || document.hidden) s.skip = true;
      s.activeUntil = Math.max(s.activeUntil, now + 2000);
      if (!document.hidden) invalidate();
    };
    const flight = (event: Event) => {
      if (event.target !== intro || (event as AnimationEvent).animationName !== 'unveil') return;
      s.activeUntil = 0;
      s.skip = true;
      clearTimeout(s.timer);
      s.timer = window.setTimeout(wake, 780);
    };
    intro?.addEventListener('animationstart', flight);
    intro?.addEventListener('animationcancel', wake);
    const events = ['scroll', 'pointerdown', 'touchmove', 'keydown', 'resize', 'pageshow'];
    for (const name of events) window.addEventListener(name, wake, { passive: true });
    document.addEventListener('visibilitychange', wake);
    return () => {
      clearTimeout(s.timer);
      intro?.removeEventListener('animationstart', flight);
      intro?.removeEventListener('animationcancel', wake);
      for (const name of events) window.removeEventListener(name, wake);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [invalidate]);
  useFrame((_, dt) => {
    if (document.hidden) return;
    const s = state.current;
    const now = performance.now();
    if (now < s.activeUntil) {
      invalidate();
      if (s.skip) {
        s.skip = false;
        return;
      }
      s.seconds += dt;
      s.frames++;
      if (s.seconds >= 1) {
        const fps = s.frames / s.seconds;
        s.good = fps >= 54 ? s.good + 1 : 0;
        // Require sustained pressure, or several healthy windows for recovery.
        s.slow = fps < 32 ? s.slow + 1 : 0;
        s.seconds = s.frames = 0;
      }
      return;
    }
    if (s.slow >= 2) quality.decline();
    else if (s.good >= 4) quality.incline();
    s.slow = s.seconds = s.frames = s.good = 0;
    if (!s.timer)
      s.timer = window.setTimeout(() => {
        s.timer = 0;
        if (!document.hidden) invalidate();
      }, 30);
  });
  return null;
}
