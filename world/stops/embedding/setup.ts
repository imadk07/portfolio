// Prepares the About artefacts from about_clusters.glb: one model per About topic, matched by title, with its small
// looping motions (a blinking cursor, rising pixels, pulses, a graph, a needle, a ring) and its topic and tap target.
import { type Group, type Object3D } from 'three';
import { content } from '@/content/profile';

export function setup(scene: Group) {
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
