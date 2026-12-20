// The About stop: the four topic artefacts fly into the reading space and open their topic when tapped. The native
// <details> topics work without WebGL too.
import { Branches } from '../../connections/Branches';
import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, Vector3, MathUtils, PerspectiveCamera } from 'three';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STOPS } from '../../stations';
import { scrollState } from '../../camera/scrollState';
import { isPhoneLayout } from '../../layout';
import { THRESHOLDS } from '../../thresholds';
import { setup } from './setup';
import { project } from './targets';

const { arrive, leave, targetsShowAbove, phoneTargetsTopPx } = THRESHOLDS.embedding;

function hideTarget(button: HTMLButtonElement) {
  button.style.display = 'none';
}

export function Clusters({ prepared }: { prepared: { current: boolean } }) {
  const { scene } = useGLTF('/models/about_clusters.glb', false, true);
  const entries = useMemo(() => setup(scene), [scene]);
  const group = useRef<Group>(null);
  const get = useThree((s) => s.get);
  useEffect(() => {
    if (prepared.current || !group.current) return;
    const { gl, camera, scene } = get();
    let mounted = true;
    const finish = () => {
      if (mounted) prepared.current = true;
    };
    // The GLB can resolve after the initial scene compile. Include the
    // studio lights and environment when compiling its material variants.
    void gl.compileAsync(group.current, camera, scene).then(finish, finish);
    return () => {
      mounted = false;
    };
  }, [get, prepared]);
  const point = useMemo(() => new Vector3(), []);
  const home = useMemo(() => new Vector3(...STOPS[1]!.position), []);
  useEffect(() => {
    const refresh = () => {
      for (const { topic, button } of entries) button.setAttribute('aria-pressed', String(topic.open));
      ScrollTrigger.refresh();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') for (const { topic } of entries) topic.open = false;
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
    // Anchor jumps can skip the entire departure animation.
    const dormant = station >= 2 || (station === 1 && travel > 0.65);
    if (root.visible && dormant) {
      for (const { button } of entries) hideTarget(button);
    }
    root.visible = !dormant;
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
    const top = phone && blend > targetsShowAbove ? section.getBoundingClientRect().top : Infinity;
    const inspect = !!section.closest('[data-inspect]');
    const show =
      blend > targetsShowAbove && !inspect && (!phone || (top >= phoneTargetsTopPx.min && top < phoneTargetsTopPx.max));
    // Stage the objects at their final positions before the chrome opens.
    // Keep the same world positions on departure. The camera moves past
    // the objects, so they must not follow it or slide back into the lens.
    const framing = inspect
      ? STOPS[1]!.inspect[phone ? 'phone' : 'desktop']
      : STOPS[1]!.camera[phone ? 'phone' : 'desktop'];
    const distance = framing.position[2] - home.z;
    const height = 2 * distance * Math.tan(MathUtils.degToRad(framing.fov / 2));
    const width = height * camera.aspect;
    const fit = inspect
      ? Math.min(width, height) * 0.135
      : phone
        ? Math.min(width * 0.123, height * 0.047)
        : Math.min(width * 0.061, height * 0.103);
    const offset = inspect ? 0 : phone ? 0.26 : 0;
    root.position.copy(home);
    root.position.x += phone || inspect ? 0 : -width * 0.235;
    root.position.y += height * offset;
    // The phone copy scrolls up from below the objects. Lift the row with
    // the text until the downward camera pitch carries it out of sight.
    if (phone && station === 1 && !inspect) {
      root.position.y += height * Math.min(travel * 2.46, 0.55);
    }
    root.scale.setScalar(fit);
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
