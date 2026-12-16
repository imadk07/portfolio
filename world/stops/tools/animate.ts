// The Stack stop's frame update: the constellation flies into the reading space, its orbits and logos drift, and the
// Stack controls' logo buttons and orbit captions are placed over their 3D marks.
import { MathUtils, Vector3, type Group, type PerspectiveCamera } from 'three';
import { quality } from '../../quality';
import { isPhoneLayout } from '../../layout';
import { scrollState } from '../../camera/scrollState';
import { stopPosition } from '../stop';
import { THRESHOLDS } from '../../thresholds';
import { perOrbit, type ToolsState } from './setup';
import { writeTrails } from './trails';

const home = new Vector3(...stopPosition('tools'));
const origin = new Vector3();
const T = THRESHOLDS.tools;

export function animate(
  state: ToolsState,
  root: Group,
  camera: PerspectiveCamera,
  size: { width: number; height: number },
  time: number,
  delta: number,
  showing: { current: boolean },
) {
  const { station, travel } = scrollState;
  const blend =
    station === 2
      ? MathUtils.smoothstep(travel, T.arrive[0], T.arrive[1])
      : station === 3
        ? 1 - MathUtils.smoothstep(travel, T.leave[0], T.leave[1])
        : 0;
  const { point, panel, groups, positions, colors, geometry } = state;
  const phone = isPhoneLayout();
  const inspect = !!panel.closest('[data-inspect]');
  const section = panel.closest('section')!;
  const top = phone && blend > T.controlsShowAbove ? section.getBoundingClientRect().top : Infinity;
  const show = blend > T.controlsShowAbove && !inspect && (!phone || Math.abs(top) < T.phoneControlsTopPx);
  root.visible = (station === 3 && travel < T.hidesAfter) || (station === 2 && travel > T.showsAfter);
  if (!root.visible && !showing.current) return;
  const distance = home.distanceTo(camera.position);
  const h = 2 * distance * Math.tan(MathUtils.degToRad(camera.fov / 2));
  const w = h * camera.aspect;
  const single = phone && !inspect && blend > T.singleOrbitAbove;
  const phoneCenter = (64 + Math.max(size.height * 0.43, 288)) / 2;
  const fit = single ? Math.min(w * 0.153, h * 0.079) : Math.min(w * (inspect ? 0.073 : 0.044), h * 0.074);
  point
    .set(single || inspect ? 0 : w * 0.172, single ? h * (0.5 - phoneCenter / size.height) : 0, -distance)
    .applyQuaternion(camera.quaternion)
    .add(camera.position);
  root.position.copy(home).lerp(point, blend);
  root.quaternion.identity().slerp(camera.quaternion, blend);
  root.scale.setScalar(MathUtils.lerp(0.42, fit, blend));
  root.updateWorldMatrix(true, false);

  const selected = Number(panel.dataset.group);
  const active = panel.dataset.tool;
  const count = quality.level === 'low' ? 9 : perOrbit;
  let cursor = 0;
  for (let i = 0; i < groups.length; i++) {
    const { orbit, desktop, logos, group, path, caption } = groups[i]!;
    const captionVisible = show && !phone && size.width >= 980;
    if (caption && !captionVisible && caption.style.display !== 'none') caption.style.display = 'none';
    orbit.visible = !single || selected === group;
    if (!orbit.visible) {
      for (const { button } of logos) if (button && button.style.display !== 'none') button.style.display = 'none';
      continue;
    }
    orbit.position.copy(single ? origin : desktop);
    orbit.scale.setScalar(single && i === 4 ? 1.63 : 1);
    orbit.rotation.z = 0.032 * Math.sin(0.44 * time + i);
    orbit.rotation.y = 0.085 * Math.sin(0.31 * time + 2 * i);
    orbit.updateMatrix();
    orbit.updateWorldMatrix(false, false);
    if (caption && captionVisible) {
      point
        .set(0, i === 4 ? -1.2 : -2.14, 0)
        .applyMatrix4(orbit.matrixWorld)
        .project(camera);
      if (caption.style.display !== 'block') caption.style.display = 'block';
      caption.style.transform =
        'translate3d(' +
        Math.round(((point.x + 1) * size.width) / 2) +
        'px,' +
        Math.round(((1 - point.y) * size.height) / 2) +
        'px,0) translate(-50%,-50%)';
    }
    for (let j = 0; j < logos.length; j++) {
      const { logo, start, base, turn, button, id } = logos[j]!;
      const focus = active === id;
      const theta = time * 0.55 + i + j;
      logo.position.copy(start);
      logo.position.x += 0.043 * Math.cos(theta);
      logo.position.y += 0.063 * Math.sin(theta);
      logo.rotation.y = turn + 0.125 * Math.sin(theta * 0.7);
      logo.scale.setScalar(MathUtils.damp(logo.scale.x, base * (focus ? 1.19 : 1), 9, delta));
      if (!button) continue;
      if (!show) {
        if (showing.current && button.style.display !== 'none') button.style.display = 'none';
        continue;
      }
      point.copy(logo.position).applyMatrix4(orbit.matrixWorld).project(camera);
      const x = Math.round(((1 + point.x) * size.width) / 2);
      const y = Math.round(((1 - point.y) * size.height) / 2);
      if (focus) button.style.setProperty('--shift', MathUtils.clamp(x, 96, size.width - 96) - x + 'px');
      const edge = Math.round(Math.max(44, ((base * fit * size.height) / h) * 0.87));
      if (button.style.display !== 'grid') button.style.display = 'grid';
      const transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      if (button.style.transform !== transform) button.style.transform = transform;
      if (button.style.width !== edge + 'px') button.style.width = button.style.height = edge + 'px';
    }
    if (blend === 0) continue;
    cursor = writeTrails(state, i, orbit.matrix, path, time, count, cursor);
  }
  showing.current = show;
  geometry.setDrawRange(0, cursor);
  if (cursor) {
    positions.needsUpdate = true;
    colors.needsUpdate = true;
  }
}
