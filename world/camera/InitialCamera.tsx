// Puts the camera at the Input keyframe (phone or desktop); the scroll-driven StopCamera replaces this in Task 4.
import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';
import { STOPS, keyframe } from '../stations';

/** Below this viewport width the phone keyframe applies. */
const PHONE_WIDTH = 768;

export function InitialCamera() {
  const get = useThree((s) => s.get);
  const phone = useThree((s) => s.size.width < PHONE_WIDTH);
  useLayoutEffect(() => {
    const k = keyframe(STOPS[0]!, phone);
    const cam = get().camera as PerspectiveCamera;
    cam.position.set(...k.position);
    cam.fov = k.fov;
    cam.lookAt(...k.target);
    cam.updateProjectionMatrix();
  }, [get, phone]);
  return null;
}
