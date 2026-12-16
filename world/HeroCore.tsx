// The hero core model (glass over chrome), its drift animation and its transmission material.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshTransmissionMaterial, useGLTF, useTexture } from '@react-three/drei';
import { SRGBColorSpace, Mesh, Frustum, Matrix4, Material, type Group } from 'three';
import { createChromeMaterial, glassPreset, trackTransmission } from './materials';
import { PHONE_WIDTH, phone } from './quality';
import { driftOffset } from './lighting';
import { useQualityLevel } from './useQuality';
import { scrollState } from './camera/scrollState';
import { GlowCard } from './GlowCard';
import type { Vec3 } from './stations';

export const HERO_CORE_URL = '/models/hero_core.glb';

/** Ring diameter in CSS pixels: about the portrait medallion plus its glow (DESIGN 4.2). */
const RING_PX = { desktop: 360, phone: 150 } as const;
/** Glow card depth behind the ring, in ring units, and the camera's distance from z = 0. */
const CARD_DEPTH = 0.9;
const CAMERA_Z = 4;

/**
 * Where the ring sits until the portrait projection lands (feat/particles-hero):
 * right of the hero text on wide screens, above it on narrow ones.
 */
function layout(viewport: { width: number; height: number }, size: { width: number; height: number }) {
  const narrow = size.width < PHONE_WIDTH;
  const unitsPerPx = viewport.height / size.height;
  const scale = (narrow ? RING_PX.phone : RING_PX.desktop) * unitsPerPx;
  if (narrow) {
    const topPx = 56 + RING_PX.phone / 2;
    return { x: 0, y: viewport.height / 2 - topPx * unitsPerPx, scale };
  }
  const centreFromLeft = Math.min(size.width * 0.74, size.width - RING_PX.desktop / 2 - 48);
  return { x: (centreFromLeft - size.width / 2) * unitsPerPx, y: 0.02 * viewport.height, scale };
}

function Glass() {
  const level = useQualityLevel();
  const glass = glassPreset(level, phone);
  const transmission = glass.kind === 'transmission';
  // D11: count every mounted MeshTransmissionMaterial; the dev build warns above 2.
  useEffect(() => (transmission ? trackTransmission() : undefined), [transmission]);

  if (level === 'low')
    return <meshStandardMaterial metalness={0.72} roughness={0.18} color="#bbc6ff" emissive="#333459" />;
  if (glass.kind === 'transmission') {
    return (
      <MeshTransmissionMaterial
        samples={glass.samples}
        resolution={glass.resolution}
        thickness={glass.thickness}
        chromaticAberration={glass.chromaticAberration}
        backside={glass.backside}
        roughness={glass.roughness}
        ior={glass.ior}
        envMapIntensity={glass.envMapIntensity}
        anisotropicBlur={0.1}
        distortion={0}
        color="#f4f1ff"
      />
    );
  }
  return (
    <meshPhysicalMaterial
      transmission={glass.transmission}
      roughness={glass.roughness}
      thickness={glass.thickness}
      ior={glass.ior}
      envMapIntensity={glass.envMapIntensity}
      clearcoat={glass.clearcoat}
      clearcoatRoughness={glass.clearcoatRoughness}
      specularIntensity={glass.specularIntensity}
      color="#f4f1ff"
    />
  );
}

/**
 * The Blender hero core (DESIGN 5.4). Loaded with meshopt and without Draco:
 * drei's meshopt decoder is three-stdlib's inline WASM, so loading it makes no
 * network request, while Draco's default decoder would come from a Google CDN.
 */
export function HeroCore({ placement }: { placement?: { position: Vec3; scale: number } }) {
  const portrait = useTexture('/avatar.jpg', (texture) => {
    texture.colorSpace = SRGBColorSpace;
  });
  const { nodes } = useGLTF(HERO_CORE_URL, false, true);
  const level = useQualityLevel();
  const group = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const shell = useRef<Mesh>(null);
  const frustum = useMemo(() => new Frustum(), []);
  const clip = useMemo(() => new Matrix4(), []);
  const card = useRef<Mesh>(null);
  // The phone ring is small, so give its glow a little more reach around it.
  const narrow = useThree((s) => s.size.width < PHONE_WIDTH);
  // R3F replaces `size` and `viewport` on resize, so this runs then and not every frame.
  const size = useThree((s) => s.size);
  const viewport = useThree((s) => s.viewport);
  // With a placement the ring stands in the world (facing +z, toward the camera); without one it stays in screen space.
  const place = useMemo(
    () =>
      placement
        ? { x: placement.position[0], y: placement.position[1], z: placement.position[2], scale: placement.scale }
        : { ...layout(viewport, size), z: 0 },
    [placement, viewport, size],
  );

  const chrome = useMemo(() => createChromeMaterial(level), [level]);
  useEffect(() => () => chrome.dispose(), [chrome]);

  useFrame(({ clock, camera }) => {
    const g = group.current;
    const r = ring.current;
    if (!g || !r) return;
    // Drei renders the transmission buffer even for culled meshes unless
    // the material itself is hidden. Reuse the frustum across frames.
    const mesh = shell.current;
    if (mesh && mesh.material instanceof Material) {
      mesh.updateWorldMatrix(true, false);
      frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const returning = scrollState.station >= 3;
      r.visible = !returning;
      mesh.material.visible = !returning && frustum.intersectsObject(mesh);
    }
    const { x, y, z, scale } = place;
    const t = clock.elapsedTime;
    g.position.set(x, y + driftOffset(t, 10, 0.015 * scale), z);
    g.scale.setScalar(scale);
    // The card sits behind the ring, so offset it outwards by the parallax it would
    // otherwise show; its bright core then lines up with the ring from the camera.
    if (placement && card.current) {
      card.current.position.set(0, 0.7, -5.6);
      card.current.visible = scrollState.station === 0 && scrollState.travel < 0.58;
    } else card.current?.position.set((x * CARD_DEPTH) / CAMERA_Z, (y * CARD_DEPTH) / CAMERA_Z, -CARD_DEPTH);
    r.rotation.set(driftOffset(t, 12, 0.035, Math.PI / 2), driftOffset(t, 9, 0.055), 0);
  });

  const glass = nodes.HeroCore_Glass;
  const chromeMesh = nodes.HeroCore_Chrome;
  if (!(glass instanceof Mesh) || !(chromeMesh instanceof Mesh)) {
    throw new Error(`${HERO_CORE_URL} is missing the HeroCore_Glass or HeroCore_Chrome mesh`);
  }

  return (
    <group ref={group}>
      <GlowCard ref={card} size={placement ? 11 : narrow ? 3.6 : 3.2} />
      <group ref={ring}>
        <mesh>
          <circleGeometry args={[0.342, 48]} />
          <meshBasicMaterial map={portrait} toneMapped={false} />
        </mesh>
        {/* Meshopt quantisation stores a scale and offset on each node, so keep the node transforms. */}
        <mesh
          ref={shell}
          geometry={glass.geometry}
          position={glass.position}
          quaternion={glass.quaternion}
          scale={glass.scale}
        >
          <Glass />
        </mesh>
        <mesh
          geometry={chromeMesh.geometry}
          material={chrome}
          position={chromeMesh.position}
          quaternion={chromeMesh.quaternion}
          scale={chromeMesh.scale}
        />
      </group>
    </group>
  );
}
