// The hero core's glass shell material for each quality level: transmission, physical glass, or a plain standard
// material on Low.
import { useEffect } from 'react';
import { MeshTransmissionMaterial } from '@react-three/drei';
import { glassPreset, trackTransmission } from './materials';
import { phone } from './quality';
import { useQualityLevel } from './useQuality';
import { HERO_GLASS, HERO_SHELL_LOW } from './palette';

export function Glass() {
  const level = useQualityLevel();
  const glass = glassPreset(level, phone);
  const transmission = glass.kind === 'transmission';
  // D11: count every mounted MeshTransmissionMaterial; the dev build warns above 2.
  useEffect(() => (transmission ? trackTransmission() : undefined), [transmission]);

  if (level === 'low')
    return (
      <meshStandardMaterial
        metalness={0.72}
        roughness={0.18}
        color={HERO_SHELL_LOW.color}
        emissive={HERO_SHELL_LOW.emissive}
      />
    );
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
        color={HERO_GLASS}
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
      color={HERO_GLASS}
    />
  );
}
