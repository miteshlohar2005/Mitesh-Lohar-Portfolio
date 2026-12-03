import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { Group, CylinderGeometry, SphereGeometry, Mesh, MeshStandardMaterial, MeshPhysicalMaterial, Vector3, Clock } from 'three';

export function PullCord({ onPull, theme = 'light', pulled = false }) {
  const groupRef = useRef();
  const cordRef = useRef();
  const handleRef = useRef();
  const ceilingRef = useRef();
  const isPullingRef = useRef(false);
  const pullProgressRef = useRef(0);
  const clock = useMemo(() => new Clock(), []);

  const isDark = theme === 'dark';
  const cordLength = 2.5;
  const cordRadius = 0.015;
  const handleRadius = 0.08;

  // Materials
  const cordMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: isDark ? 0xC5C5C5 : 0x151515,
    roughness: 0.8,
    metalness: 0.1,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
  }), [isDark]);

  const handleMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: isDark ? 0xC8F135 : 0x151515,
    roughness: 0.2,
    metalness: 0.8,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
    emissive: isDark ? 0xC8F135 : 0x000000,
    emissiveIntensity: isDark ? 0.3 : 0,
  }), [isDark]);

  const ceilingMaterial = useMemo(() => new MeshStandardMaterial({
    color: isDark ? 0x1a1a1a : 0xf0ede8,
    roughness: 0.9,
    metalness: 0,
  }), [isDark]);

  // Geometries
  const cordGeometry = useMemo(() => new CylinderGeometry(cordRadius, cordRadius, cordLength, 8, 20, true), []);
  const handleGeometry = useMemo(() => new SphereGeometry(handleRadius, 16, 16), []);
  const ceilingGeometry = useMemo(() => new CylinderGeometry(0.2, 0.2, 0.05, 16), []);

  // Initialize
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const created = [];
    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    // Ceiling mount
    const ceiling = new Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.position.y = cordLength / 2;
    ceilingRef.current = ceiling;
    addChild(ceiling);

    // Cord
    const cord = new Mesh(cordGeometry, cordMaterial);
    cordRef.current = cord;
    addChild(cord);

    // Handle
    const handle = new Mesh(handleGeometry, handleMaterial);
    handle.position.y = -cordLength / 2;
    handle.castShadow = true;
    handleRef.current = handle;
    addChild(handle);

    return () => {
      created.forEach((obj) => group.remove(obj));
    };
  }, [cordGeometry, handleGeometry, ceilingGeometry, cordMaterial, handleMaterial, ceilingMaterial, cordLength]);

  // Animation
  useFrame((state, delta) => {
    const time = clock.getElapsedTime();

    // Animate pull
    if (isPullingRef.current) {
      pullProgressRef.current += delta * 3;
      if (pullProgressRef.current >= 1) {
        pullProgressRef.current = 1;
        isPullingRef.current = false;
        if (onPull) onPull();
      }
    } else if (pullProgressRef.current > 0) {
      pullProgressRef.current -= delta * 2;
      if (pullProgressRef.current < 0) pullProgressRef.current = 0;
    }

    // Cord stretches and handle moves
    if (cordRef.current && handleRef.current) {
      const stretch = pullProgressRef.current * 1.5;
      cordRef.current.scale.y = 1 + stretch * 0.3;
      cordRef.current.position.y = -stretch * cordLength / 2 / 2;
      handleRef.current.position.y = -cordLength / 2 - stretch * cordLength / 2;

      // Handle rotates and swings
      handleRef.current.rotation.x = Math.sin(time * 5) * pullProgressRef.current * 0.3;
      handleRef.current.rotation.z = Math.cos(time * 4) * pullProgressRef.current * 0.2;
    }

    // Idle sway
    if (!isPullingRef.current && pullProgressRef.current === 0 && groupRef.current) {
      groupRef.current.rotation.z = Math.sin(time * 0.5) * 0.02;
      groupRef.current.rotation.x = Math.cos(time * 0.7) * 0.015;

      if (handleRef.current) {
        handleRef.current.position.x = Math.sin(time * 0.8) * 0.02;
        handleRef.current.position.z = Math.cos(time * 0.6) * 0.02;
      }
    }

    // Handle glow pulse when pulled
    if (handleRef.current && pullProgressRef.current > 0) {
      const pulse = Math.sin(time * 10) * 0.2 + 0.8;
      handleRef.current.material.emissiveIntensity = pulse * 0.5 * pullProgressRef.current;
      handleRef.current.scale.setScalar(1 + pullProgressRef.current * 0.2);
    } else if (handleRef.current) {
      handleRef.current.scale.setScalar(1);
    }
  });

  // Trigger pull
  const triggerPull = () => {
    if (!isPullingRef.current && pullProgressRef.current === 0) {
      isPullingRef.current = true;
      pullProgressRef.current = 0;
    }
  };

  // Expose trigger globally for UI button
  useEffect(() => {
    window.__PULL_CORD__ = { trigger: triggerPull };
    return () => { delete window.__PULL_CORD__; };
  }, []);

  return (
    <group ref={groupRef} position={[0, 3, -2]}>
      {/* Meshes created in useEffect */}
    </group>
  );
}