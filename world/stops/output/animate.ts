// The Output stop's frame update: the model's idle motion, the link branches' hover glow and tap targets, and the dots.
import { MathUtils, Vector3, type Group, type PerspectiveCamera } from 'three';
import { scrollState } from '../../camera/scrollState';
import { STOPS } from '../../stations';
import { THRESHOLDS } from '../../thresholds';
import type { OutputState } from './setup';

const output = STOPS.find((stop) => stop.id === 'output')!;
const home = new Vector3(...output.position);
const { pieceArrives, linksFollowAbove } = THRESHOLDS.output;

export function animate(
  state: OutputState,
  root: Group,
  camera: PerspectiveCamera,
  size: { width: number; height: number },
  time: number,
  dt: number,
) {
  const { station, travel } = scrollState;
  const blend = station === 4 ? 1 : station === 3 ? MathUtils.smoothstep(travel, pieceArrives[0], pieceArrives[1]) : 0;
  const html = document.documentElement;
  const active = blend > linksFollowAbove;
  if (html.hasAttribute('data-output') !== active) html.toggleAttribute('data-output', active);
  root.visible = station >= 3;
  if (!root.visible) return;
  const { point, king, rings, branches, pos, crest } = state;
  const t = time;
  const scale = root.scale.x;
  const h = 2 * camera.position.distanceTo(home) * Math.tan((camera.fov * Math.PI) / 360);
  camera.updateMatrixWorld();
  root.updateWorldMatrix(true, false);
  king.rotation.y = 0.04 + 0.23 * Math.sin(t * 0.53);
  king.position.y = 0.046 * Math.sin(t * 1.14);
  rings.rotation.z = 0.13 * Math.sin(t * 0.42);
  if (crest) crest.emissiveIntensity = blend * (1.4 + 0.6 * Math.sin(t * 1.6));
  for (let i = 0; i < branches.length; i++) {
    const b = branches[i]!;
    const hot = b.anchor?.matches(':hover,:focus-visible,:active') ?? false;
    b.heat = MathUtils.damp(b.heat, hot ? 1 : 0, 10, dt);
    b.icon.scale.setScalar(1 + b.heat * 0.15);
    b.material.opacity = 0.44 + 0.55 * b.heat;
    if (active && b.anchor) {
      point.copy(b.icon.position).applyMatrix4(root.matrixWorld).project(camera);
      const x = Math.round((1 + point.x) * size.width * 0.5);
      const y = Math.round((1 - point.y) * size.height * 0.5);
      const hit = Math.max(48, Math.round((scale / h) * size.height * 1.23));
      if (x !== b.x || y !== b.y || hit !== b.hit) {
        b.x = x;
        b.y = y;
        b.hit = hit;
        b.anchor.style.setProperty('--cx', x + 'px');
        b.anchor.style.setProperty('--cy', y + 'px');
        b.anchor.style.setProperty('--hit', hit + 'px');
      }
    }
    for (let j = 0; j < 12; j++) {
      b.curves[j % 3]!.getPoint(1 - ((t * 0.28 + j * 0.31) % 1), point);
      pos.setXYZ(i * 12 + j, point.x, point.y, point.z);
    }
  }
  pos.needsUpdate = true;
}
