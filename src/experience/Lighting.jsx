import React, { useMemo, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Premium Lighting System
 * Camera-tracking accent & directional lights so every chapter across the -Z
 * universe receives consistent electric-lime highlights, depth, and reflections.
 */

export function Lighting({ quality = 'high', theme = 'dark' }) {
  const isDark = theme === 'dark';
  const accentLightRef = useRef();
  const followFillRef = useRef();
  const { camera } = useThree();

  useFrame(() => {
    if (accentLightRef.current) {
      accentLightRef.current.position.set(
        camera.position.x - 3.5,
        camera.position.y + 3.2,
        camera.position.z - 5.5
      );
    }
    if (followFillRef.current) {
      followFillRef.current.position.set(
        camera.position.x + 4.5,
        camera.position.y + 4.0,
        camera.position.z - 4.0
      );
    }
  });

  const lightingConfig = useMemo(() => {
    if (isDark) {
      return {
        ambientIntensity: 0.45,
        ambientColor: new THREE.Color('#3a3a40'),
        hemisphereIntensity: 0.3,
        hemisphereSky: new THREE.Color('#2a2a30'),
        hemisphereGround: new THREE.Color('#070708'),
        keyIntensity: 2.0,
        keyColor: new THREE.Color('#ffffff'),
        fillIntensity: 0.85,
        fillColor: new THREE.Color('#88aaff'),
        rimIntensity: 1.0,
        rimColor: new THREE.Color('#fff0d0'),
        accentIntensity: 1.6,
        environmentIntensity: 1.0,
      };
    }
    return {
      ambientIntensity: 0.75,
      ambientColor: new THREE.Color('#fafaf8'),
      hemisphereIntensity: 0.5,
      hemisphereSky: new THREE.Color('#fafaf8'),
      hemisphereGround: new THREE.Color('#e7e7e2'),
      keyIntensity: 2.6,
      keyColor: new THREE.Color('#fffff0'),
      fillIntensity: 1.0,
      fillColor: new THREE.Color('#fff8f0'),
      rimIntensity: 1.2,
      rimColor: new THREE.Color('#fffff5'),
      accentIntensity: 1.8,
      environmentIntensity: 1.1,
    };
  }, [isDark]);

  const environmentConfig = useMemo(() => {
    const accentHex = isDark ? '#C6F432' : '#476500';
    return [
      {
        form: 'rect',
        intensity: (isDark ? 1.5 : 1.8) * lightingConfig.environmentIntensity,
        color: isDark ? '#ffffff' : '#fffaf0',
        scale: [12, 6, 1],
        position: [0, 8, -6],
        target: [0, 0, 0],
      },
      {
        form: 'rect',
        intensity: (isDark ? 0.8 : 1.0) * lightingConfig.environmentIntensity,
        color: isDark ? '#88aaff' : '#e8f0ff',
        scale: [8, 4, 1],
        position: [-6, 4, 6],
        target: [0, 0, 0],
      },
      {
        form: 'circle',
        intensity: 0.5 * lightingConfig.environmentIntensity,
        color: accentHex,
        scale: 4,
        position: [5, 2, -4],
        target: [0, 0, 0],
      },
    ];
  }, [isDark, lightingConfig.environmentIntensity]);

  const envResolution = quality === 'high' ? 128 : 64;
  const shadowSize = quality === 'high' ? 1024 : 512;

  return (
    <group>
      {/* Procedural HDRI Environment */}
      <Environment resolution={envResolution} frames={1} background={false}>
        {environmentConfig.map((light, index) => (
          <Lightformer
            key={index}
            form={light.form}
            intensity={light.intensity}
            color={light.color}
            scale={light.scale}
            position={light.position}
            target={light.target}
          />
        ))}
      </Environment>

      {/* Ambient Light */}
      <ambientLight
        intensity={lightingConfig.ambientIntensity}
        color={lightingConfig.ambientColor}
      />

      {/* Hemisphere Light */}
      <hemisphereLight
        groundColor={lightingConfig.hemisphereGround}
        skyColor={lightingConfig.hemisphereSky}
        intensity={lightingConfig.hemisphereIntensity}
      />

      {/* Key Light */}
      <directionalLight
        position={[5, 12, 5]}
        intensity={lightingConfig.keyIntensity}
        color={lightingConfig.keyColor}
        castShadow={quality !== 'low'}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={0.5}
        shadow-camera-far={45}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0002}
      />

      {/* Fill Light */}
      <directionalLight
        position={[-6, 6, -6]}
        intensity={lightingConfig.fillIntensity}
        color={lightingConfig.fillColor}
        castShadow={false}
      />

      {/* Rim Light */}
      <directionalLight
        position={[0, 10, -12]}
        intensity={lightingConfig.rimIntensity}
        color={lightingConfig.rimColor}
        castShadow={false}
      />

      {/* Camera-Tracking Accent Point Light */}
      <pointLight
        ref={accentLightRef}
        position={[-3.5, 3.2, 2.5]}
        intensity={lightingConfig.accentIntensity}
        color={isDark ? '#C6F432' : '#476500'}
        decay={1.4}
        distance={28}
        castShadow={false}
      />

      {/* Camera-Tracking Soft Cool Rim Light */}
      <pointLight
        ref={followFillRef}
        position={[4.5, 4.0, 4.0]}
        intensity={isDark ? 1.15 : 0.9}
        color={isDark ? '#9bb8ff' : '#ffffff'}
        decay={1.4}
        distance={32}
        castShadow={false}
      />
    </group>
  );
}

export default Lighting;