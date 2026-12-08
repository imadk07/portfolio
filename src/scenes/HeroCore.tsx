import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial, useGLTF } from '@react-three/drei';
import { Mesh, type Group } from 'three';
import { createChromeMaterial, glassPreset, trackTransmission } from './materials';
import { phone } from './quality';
import { driftOffset } from './lighting';
import { useQualityLevel } from './useQuality';

export const HERO_CORE_URL = '/models/hero_core.glb';

/** Ring diameter in CSS pixels: about the portrait medallion plus its glow (DESIGN 4.2). */
const RING_PX = { desktop: 360, phone: 150 } as const;

/**
 * Where the ring sits until the portrait projection lands (feat/particles-hero):
 * right of the hero text on wide screens, above it on narrow ones.
 */
function layout(viewport: { width: number; height: number }, size: { width: number; height: number }) {
  const narrow = size.width < 768;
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
      color="#f4f1ff"
    />
  );
}

/**
 * The Blender hero core (DESIGN 5.4). Loaded with meshopt and without Draco:
 * drei's meshopt decoder is three-stdlib's inline WASM, so loading it makes no
 * network request, while Draco's default decoder would come from a Google CDN.
 */
export function HeroCore() {
  const { nodes } = useGLTF(HERO_CORE_URL, false, true);
  const level = useQualityLevel();
  const group = useRef<Group>(null);

  const chrome = useMemo(() => createChromeMaterial(level), [level]);
  useEffect(() => () => chrome.dispose(), [chrome]);

  useFrame(({ clock, viewport, size }) => {
    const g = group.current;
    if (!g) return;
    const { x, y, scale } = layout(viewport, size);
    const t = clock.elapsedTime;
    g.position.set(x, y + driftOffset(t, 10, 0.015 * scale), 0);
    g.scale.setScalar(scale);
    g.rotation.set(driftOffset(t, 12, 0.12, Math.PI / 2), driftOffset(t, 9, 0.22), 0);
  });

  const glass = nodes.HeroCore_Glass;
  const chromeMesh = nodes.HeroCore_Chrome;
  if (!(glass instanceof Mesh) || !(chromeMesh instanceof Mesh)) {
    throw new Error(`${HERO_CORE_URL} is missing the HeroCore_Glass or HeroCore_Chrome mesh`);
  }

  return (
    <group ref={group}>
      {/* Meshopt quantisation stores a scale and offset on each node, so keep the node transforms. */}
      <mesh geometry={glass.geometry} position={glass.position} quaternion={glass.quaternion} scale={glass.scale}>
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
  );
}
