// The Contact piece's two link branches (Email, GitHub): where each icon sits, and the three wire curves to it.
import { BufferGeometry, LineBasicMaterial, QuadraticBezierCurve3, Vector3, type Group } from 'three';
import { CONTACT_WIRE } from '../../palette';

/** The links that have a branch, by their mesh name in contact.glb and their `data-channel` in the Contact section. */
export const BRANCH_NAMES = ['Email', 'GitHub'] as const;

/** The Contact piece's scale at the Output stop (model units to metres). */
export const MODEL_SCALE = 0.5;

/**
 * What the camera keeps in view at the Output stop so the branches always fit, even on narrow tablets
 * (world/camera/StopCamera.tsx): half the branches' width across, in metres, and the shot's distance from the stop
 * (the output camera position to the stop's position in stations.ts, 6.12 m). The widths were fitted by eye to the
 * icon placement below (phones: x = +-1.21; desktop: contact.glb's x = about +-3.4) times MODEL_SCALE, the desktop one
 * with room for the off-axis framing. Re-fit them when the icons, MODEL_SCALE or the output shot move.
 */
export const BRANCH_FIT = { halfWidth: { desktop: 3.32, phone: 1.03 }, distance: 6.12 } as const;

/** Places branch `i`'s icon for the layout and builds its wires. Called once per model, never in the frame loop. */
export function createBranch(scene: Group, name: string, i: number, phone: boolean) {
  const sign = i ? 1 : -1;
  const icon = scene.getObjectByName(name)!;
  if (phone) icon.position.set(sign * 1.21, -2.37, 0.15);
  else if (name === 'GitHub') icon.position.y = -1;
  // Looked up once here, never in the frame loop: a renamed Contact link leaves its branch without a DOM anchor.
  const anchor = document.querySelector<HTMLAnchorElement>('[data-channel="' + name + '"]');
  const vertices: Vector3[] = [];
  const curves = [-1, 0, 1].map((j) => {
    const start = phone
      ? new Vector3(sign * (0.65 + j * 0.17), -1.29, 0.19)
      : new Vector3(sign * 1.45, sign * 0.19 + j * 0.18, 0.17);
    const end = icon.position.clone().add(phone ? new Vector3(0, 0.35, 0) : new Vector3(-sign * 0.45, 0, 0));
    const mid = start.clone().lerp(end, 0.5);
    mid.y += j * 0.27;
    mid.x += sign * j * 0.24;
    mid.z += 0.27;
    const curve = new QuadraticBezierCurve3(start, mid, end);
    const points = curve.getPoints(24);
    for (let k = 1; k < points.length; k++) vertices.push(points[k - 1]!, points[k]!);
    return curve;
  });
  return {
    material: new LineBasicMaterial({ color: CONTACT_WIRE, transparent: true, depthWrite: false }),
    icon,
    anchor,
    curves,
    wire: new BufferGeometry().setFromPoints(vertices),
    heat: 0,
    x: NaN,
    y: NaN,
    hit: 0,
  };
}
