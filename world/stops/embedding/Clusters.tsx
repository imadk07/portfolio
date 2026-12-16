// The About stop: the four topic artefacts fly into the reading space and open their topic when tapped. The native
// <details> topics work without WebGL too.
import { Branches } from '../../connections/Branches';
import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3, MathUtils, PerspectiveCamera } from 'three';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STOPS } from '../../stations';
import { scrollState } from '../../camera/scrollState';
import { isPhoneLayout } from '../../layout';
import { THRESHOLDS } from '../../thresholds';
import { setup } from './setup';
import { project } from './targets';

const { arrive, leave, targetsShowAbove, phoneTargetsTopPx } = THRESHOLDS.embedding;

export function Clusters() {
  const { scene } = useGLTF('/models/about_clusters.glb', false, true);
  const entries = useMemo(() => setup(scene), [scene]);
  const group = useRef<Group>(null);
  const point = useMemo(() => new Vector3(), []);
  const home = useMemo(() => new Vector3(...STOPS[1]!.position), []);
  useEffect(() => {
    const refresh = () => {
      for (const { topic, button } of entries) button.setAttribute('aria-pressed', String(topic.open));
      ScrollTrigger.refresh();
    };
    // Escape closes the topics only from inside About, and only when nothing else (a panel, a zoom) took it.
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (!document.activeElement?.closest('#about')) return;
      for (const { topic } of entries) topic.open = false;
    };
    window.addEventListener('keydown', escape);
    for (const { button, topic, activate } of entries) {
      button.addEventListener('click', activate);
      topic.addEventListener('toggle', refresh);
    }
    return () => {
      window.removeEventListener('keydown', escape);
      for (const { button, topic, activate } of entries) {
        button.removeEventListener('click', activate);
        topic.removeEventListener('toggle', refresh);
        button.style.display = '';
      }
    };
  }, [entries]);
  useFrame(({ camera, size, clock }, delta) => {
    const root = group.current;
    if (!root || !(camera instanceof PerspectiveCamera)) return;
    const { station, travel } = scrollState;
    root.visible = station < 3;
    if (!root.visible) return;
    const phone = isPhoneLayout();
    const [arriveFrom, arriveTo] = phone ? arrive.phone : arrive.desktop;
    const [leaveFrom, leaveTo] = phone ? leave.phone : leave.desktop;
    const blend =
      station === 0
        ? MathUtils.smoothstep(travel, arriveFrom, arriveTo)
        : station === 1
          ? 1 - MathUtils.smoothstep(travel, leaveFrom, leaveTo)
          : 0;
    const section = document.getElementById('about')!;
    const top = blend > targetsShowAbove ? section.getBoundingClientRect().top : Infinity;
    const inspect = !!section.closest('[data-inspect]');
    const show =
      blend > targetsShowAbove && !inspect && (!phone || (top >= phoneTargetsTopPx.min && top < phoneTargetsTopPx.max));
    const height = 2 * home.distanceTo(camera.position) * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const width = height * camera.aspect;
    const fit = inspect
      ? Math.min(width, height) * 0.135
      : phone
        ? Math.min(width * 0.123, height * 0.047)
        : Math.min(width * 0.061, height * 0.103);
    const offset = inspect ? 0 : phone ? 0.26 : 0;
    point
      .set(phone || inspect ? 0 : -width * 0.235, height * offset, -home.distanceTo(camera.position))
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    root.position.copy(home).lerp(point, blend);
    root.scale.setScalar(MathUtils.lerp(1, fit, blend));
    root.quaternion.identity().slerp(camera.quaternion, blend);
    root.updateMatrixWorld();
    for (let i = 0; i < entries.length; i++) {
      const { mesh, motions, button, topic } = entries[i]!;
      const child = root.children[i]!;
      const active = topic.open || button.matches(':hover');
      child.scale.setScalar(MathUtils.damp(child.scale.x, active ? 1.15 : 1, 6, delta));
      child.rotation.y = 0.12 * Math.sin(clock.elapsedTime * 0.42 + i);
      child.position.y = mesh.position.y + 0.06 * Math.sin(clock.elapsedTime * 0.8 + i);
      if (blend > 0 || inspect) for (const animate of motions) animate(clock.elapsedTime);
      project(button, child, camera, point, size, fit, height, show);
    }
  });
  return (
    <>
      <group ref={group}>
        {entries.map(({ mesh, model }) => (
          <group key={mesh.name} position={mesh.position}>
            <primitive object={model} dispose={null} />
          </group>
        ))}
      </group>
      <Branches root={group} stop={1} />
    </>
  );
}
