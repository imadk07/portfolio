// Places the Projects section's hidden ring buttons (`data-ring`, components/Projects.tsx) over each project's
// checkpoint ring while the camera is at the loss landscape, so a pointer can open a project from the scene
// (world/ProjectPanel.tsx). The keyboard path is the card link. Renders nothing.
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, type Camera } from 'three';
import { scrollState } from '../../camera/scrollState';
import { THRESHOLDS } from '../../thresholds';
import { descentWeight } from './descent';
import { panel } from './panel';
import { ringRadius } from './path';
import { ringPosition } from './rings';

/** Half the smallest hit area, in CSS px (44 px across). */
const LEAST_HALF = 22;
const centre = new Vector3();
const edge = new Vector3();

type Marks = { buttons: HTMLElement[]; text: HTMLElement[]; main: HTMLElement | null };

const hide = (button: HTMLElement): void => void (button.style.display && (button.style.display = ''));

function place({ buttons, text, main }: Marks, camera: Camera, size: { width: number; height: number }): void {
  const { station, travel } = scrollState;
  const show = descentWeight(station, travel) > THRESHOLDS.loss.ringsShowAbove && !panel.slug && !main?.dataset.inspect;
  if (!show) return buttons.forEach(hide);
  // A hit area never sits over the section's text, so the cards read, select and click as before.
  const boxes = text.map((block) => block.getBoundingClientRect());
  buttons.forEach((button, i) => {
    ringPosition(i, buttons.length, centre);
    // A point one ring radius to the camera's right gives the ring's size on screen.
    edge.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(ringRadius).add(centre).project(camera);
    centre.project(camera);
    const x = ((centre.x + 1) * size.width) / 2;
    const y = ((1 - centre.y) * size.height) / 2;
    const half = Math.round(Math.max(LEAST_HALF, (Math.abs(edge.x - centre.x) * size.width) / 2));
    const over = boxes.some((b) => x + half > b.left && x - half < b.right && y + half > b.top && y - half < b.bottom);
    if (centre.z > 1 || over) return hide(button);
    button.style.display = 'block';
    button.style.width = button.style.height = 2 * half + 'px';
    button.style.transform = `translate3d(${Math.round(x - half)}px,${Math.round(y - half)}px,0)`;
  });
}

export function RingTargets(): null {
  const marks = useMemo<Marks>(
    () => ({
      buttons: Array.from(document.querySelectorAll<HTMLElement>('[data-ring]')),
      text: Array.from(document.querySelectorAll<HTMLElement>('#projects h2, #projects .project-entry > div')),
      main: document.querySelector('main'),
    }),
    [],
  );
  useEffect(() => () => marks.buttons.forEach(hide), [marks]);
  useFrame(({ camera, size }) => place(marks, camera, size));
  return null;
}
