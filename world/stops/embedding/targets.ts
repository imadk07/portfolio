// Places an About artefact's tap target (a hidden button in the About section) over the artefact on screen.
import type { Object3D, PerspectiveCamera, Vector3 } from 'three';

export function project(
  button: HTMLButtonElement,
  child: Object3D,
  camera: PerspectiveCamera,
  point: Vector3,
  size: { width: number; height: number },
  fit: number,
  height: number,
  show: boolean,
) {
  const display = show ? 'grid' : 'none';
  if (button.style.display !== display) button.style.display = display;
  if (!show) return;
  child.getWorldPosition(point).project(camera);
  const x = ((point.x + 1) * size.width) / 2;
  const y = ((1 - point.y) * size.height) / 2;
  const radius = (fit * size.height) / height;
  button.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0) translate(-50%,-50%)';
  button.style.width = Math.round(radius * 2.6) + 'px';
  button.style.height = Math.round(radius * 2.6) + 'px';
}
