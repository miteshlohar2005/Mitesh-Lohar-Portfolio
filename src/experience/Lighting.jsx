import React, { useMemo, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const DARK_THEME_LIGHTS = {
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
  accentColor: new THREE.Color('#C6F432'),
  followFillIntensity: 1.15,
  followFillColor: new THREE.Color('#9bb8ff'),
};

const LIGHT_THEME_LIGHTS = {
  ambientIntensity: 0.78,
  ambientColor: new THREE.Color('#fafaf8'),
  hemisphereIntensity: 0.52,
  hemisphereSky: new THREE.Color('#fafaf8'),
  hemisphereGround: new THREE.Color('#e7e7e2'),
  keyIntensity: 2.5,
  keyColor: new THREE.Color('#fffff0'),
  fillIntensity: 1.0,
  fillColor: new THREE.Color('#fff8f0'),
  rimIntensity: 1.2,
  rimColor: new THREE.Color('#fffff5'),
  accentIntensity: 1.85,
  accentColor: new THREE.Color('#476500'),
  followFillIntensity: 0.9,
  followFillColor: new THREE.Color('#ffffff'),
};

/**
 * Premium Lighting System
 * Camera-tracking + frame-rate-independent Color.lerp theme interpolation
 */
export function Lighting({ quality = 'high', theme = 'dark' }) {
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';

  const initialPreset = useRef(theme === 'dark' ? DARK_THEME_LIGHTS : LIGHT_THEME_LIGHTS);

  const ambientRef = useRef();
  const hemiRef = useRef();
  const keyRef = useRef();
  const fillRef = useRef();
  const rimRef = useRef();
  const accentLightRef = useRef();
  const followFillRef = useRef();
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-5.2 * dt);
    const target = isDarkRef.current ? DARK_THEME_LIGHTS : LIGHT_THEME_LIGHTS;

    if (ambientRef.current) {
      ambientRef.current.color.lerp(target.ambientColor, alpha);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        target.ambientIntensity,
        alpha
      );
    }
    if (hemiRef.current) {
      hemiRef.current.color.lerp(target.hemisphereSky, alpha);
      hemiRef.current.groundColor.lerp(target.hemisphereGround, alpha);
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        target.hemisphereIntensity,
        alpha
      );
    }
    if (keyRef.current) {
      keyRef.current.color.lerp(target.keyColor, alpha);
      keyRef.current.intensity = THREE.MathUtils.lerp(
        keyRef.current.intensity,
        target.keyIntensity,
        alpha
      );
    }
    if (fillRef.current) {
      fillRef.current.color.lerp(target.fillColor, alpha);
      fillRef.current.intensity = THREE.MathUtils.lerp(
        fillRef.current.intensity,
        target.fillIntensity,
        alpha
      );
    }
    if (rimRef.current) {
      rimRef.current.color.lerp(target.rimColor, alpha);
      rimRef.current.intensity = THREE.MathUtils.lerp(
        rimRef.current.intensity,
        target.rimIntensity,
        alpha
      );
    }
    if (accentLightRef.current) {
      accentLightRef.current.position.set(
        camera.position.x - 3.5,
        camera.position.y + 3.2,
        camera.position.z - 5.5
      );
      accentLightRef.current.color.lerp(target.accentColor, alpha);
      accentLightRef.current.intensity = THREE.MathUtils.lerp(
        accentLightRef.current.intensity,
        target.accentIntensity,
        alpha
      );
    }
    if (followFillRef.current) {
      followFillRef.current.position.set(
        camera.position.x + 4.5,
        camera.position.y + 4.0,
        camera.position.z - 4.0
      );
      followFillRef.current.color.lerp(target.followFillColor, alpha);
      followFillRef.current.intensity = THREE.MathUtils.lerp(
        followFillRef.current.intensity,
        target.followFillIntensity,
        alpha
      );
    }
  });

  const environmentConfig = useMemo(() => {
    return [
      {
        form: 'rect',
        intensity: 1.6,
        color: '#ffffff',
        scale: [12, 6, 1],
        position: [0, 8, -6],
        target: [0, 0, 0],
      },
      {
        form: 'rect',
        intensity: 0.9,
        color: '#88aaff',
        scale: [8, 4, 1],
        position: [-6, 4, 6],
        target: [0, 0, 0],
      },
      {
        form: 'circle',
        intensity: 0.5,
        color: '#C6F432',
        scale: 4,
        position: [5, 2, -4],
        target: [0, 0, 0],
      },
    ];
  }, []);

  const envResolution = quality === 'high' ? 128 : 64;
  const shadowSize = quality === 'high' ? 1024 : 512;
  const init = initialPreset.current;

  return (
    <group>
      {/* Procedural HDRI Environment mounted once cleanly */}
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

      <ambientLight ref={ambientRef} intensity={init.ambientIntensity} color={init.ambientColor} />

      <hemisphereLight
        ref={hemiRef}
        groundColor={init.hemisphereGround}
        skyColor={init.hemisphereSky}
        intensity={init.hemisphereIntensity}
      />

      <directionalLight
        ref={keyRef}
        position={[5, 12, 5]}
        intensity={init.keyIntensity}
        color={init.keyColor}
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

      <directionalLight
        ref={fillRef}
        position={[-6, 6, -6]}
        intensity={init.fillIntensity}
        color={init.fillColor}
        castShadow={false}
      />

      <directionalLight
        ref={rimRef}
        position={[0, 10, -12]}
        intensity={init.rimIntensity}
        color={init.rimColor}
        castShadow={false}
      />

      <pointLight
        ref={accentLightRef}
        position={[-3.5, 3.2, 2.5]}
        intensity={init.accentIntensity}
        color={init.accentColor}
        decay={1.4}
        distance={28}
        castShadow={false}
      />

      <pointLight
        ref={followFillRef}
        position={[4.5, 4.0, 4.0]}
        intensity={init.followFillIntensity}
        color={init.followFillColor}
        decay={1.4}
        distance={32}
        castShadow={false}
      />
    </group>
  );
}

export default Lighting;
