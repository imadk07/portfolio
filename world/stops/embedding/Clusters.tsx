import { Branches } from '../../Connections';
// Keep four selectable Blender meshes in one scene. Native details also work without WebGL.
import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Group, type Object3D, Vector3, MathUtils, PerspectiveCamera } from 'three';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content } from '@/content/profile';
import { STOPS } from '../../stations';
import { scrollState } from '../../camera/scrollState';
import { PHONE_WIDTH } from '../../quality';

function setup(scene: Group) {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.cluster-targets button');
  const topics = document.querySelectorAll<HTMLDetailsElement>('.about-topics > details');
  return content.about.map(({ title }, i) => {
    const mesh = scene.children.find((child) => child.name.replaceAll('_', ' ') === title);
    if (!mesh) throw Error('Missing artefact ' + title);
    const model = mesh.clone();
    model.position.set(0, 0, 0);
    const motions: ((t: number) => void)[] = [];
    const branches = model.children.filter((c) => c.name.startsWith('Pulse_')).length;
    model.traverse((obj: Object3D) => {
      const [kind, index] = obj.name.split('_');
      const n = Number(index);
      const { x, y } = obj.position;
      // Meshopt moves each primitive's centre and size into the node transform.
      const baseScale = obj.scale.clone();
      switch (kind) {
        case 'Cursor':
          motions.push((t) => {
            obj.visible = t % 1 < 0.55;
          });
          break;
        case 'Pixel':
          motions.push((t) => {
            const f = (t / 4 + n / 12) % 1;
            obj.position.setX(x + 0.085 * Math.sin(f * 2 * Math.PI)).setY(0.99 + 0.84 * f);
            obj.scale.copy(baseScale).multiplyScalar(Math.sin(Math.PI * f) ** 0.7);
          });
          break;
        case 'Pulse':
          motions.push((t) => {
            const f = (t / 2 + 1 - n / branches) % 1;
            obj.position.setX(x * (0.42 + 0.43 * f)).setY(y * (0.42 + 0.43 * f));
            obj.scale.copy(baseScale).multiplyScalar(Math.sin(Math.PI * f));
          });
          break;
        case 'Graph':
          motions.push((t) => {
            obj.position.y = y + 0.105 * Math.sin((t * Math.PI) / 2);
          });
          break;
        case 'Needle':
          motions.push((t) => {
            const turn = -0.34 * Math.sin((t * Math.PI) / 2) - 0.07 * Math.sin(t * 1.5 * Math.PI);
            obj.rotation.z = -0.53 + turn;
            obj.position.x = x * Math.cos(turn) - y * Math.sin(turn);
            obj.position.y = x * Math.sin(turn) + y * Math.cos(turn);
          });
          break;
        case 'Ring':
          motions.push((t) => {
            obj.rotation.x = 0.3 * Math.sin((t * Math.PI) / 2);
          });
          break;
      }
    });
    const button = buttons[i]!;
    const topic = topics[i]!;
    const activate = () => {
      topic.open = !topic.open;
      topic.querySelector('summary')?.focus({ preventScroll: true });
    };
    return { mesh, model, motions, button, topic, activate };
  });
}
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
    root.visible = station < 3;
    if (!root.visible) return;
    const phone = size.width < PHONE_WIDTH;
    const blend =
      station === 0
        ? MathUtils.smoothstep(travel, phone ? 0.68 : 0.42, phone ? 1 : 0.68)
        : station === 1
          ? 1 - MathUtils.smoothstep(travel, phone ? 0 : 0.33, phone ? 0.32 : 0.6)
          : 0;
    const section = document.getElementById('about')!;
    const top = blend > 0.99 ? section.getBoundingClientRect().top : Infinity;
    const inspect = !!section.closest('[data-inspect]');
    const show = blend > 0.99 && !inspect && (!phone || (top >= -24 && top < 12));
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
      {' '}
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

function project(
  button: HTMLButtonElement,
  child: import('three').Object3D,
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
