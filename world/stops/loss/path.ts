// Local coordinates shared by the mesh, rolling sphere and camera.
export const run = 8;
export const radius = 0.32;
export function bend(x: number) {
  return 0.88 * Math.sin(x * 0.95);
}
export function elevation(x: number) {
  return -0.29 * x - 0.13 * Math.sin(1.5 * x);
}
export function surface(x: number, z: number) {
  const dz = z - bend(x);
  return (
    elevation(x) +
    (dz > 0 ? 0.34 : 1) *
      (1 - Math.exp(-dz * dz * 0.29)) *
      (1.42 + 0.62 * Math.cos(x * 1.35 + z * 0.55) + 0.45 * Math.sin(z * 1.8))
  );
}
export const descent = { progress: 0, count: 1 };
