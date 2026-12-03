import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  Mesh,
  TorusGeometry,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Clock,
} from 'three';
import { createBrandSculpture, createAmbientParticles } from '../three/geometries/proceduralGeometries';
import {
  obsidianMaterial,
  brushedTitaniumMaterial,
  electricLimeMaterial,
} from '../three/materials/premiumMaterials';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Chapter 8: Contact — Cinematic Finale
 * Large rotating metallic & electric-lime orbital rings, central abstract energy core,
 * orbiting polyhedra, and atmospheric particle field (no ground plane).
 */
export function ContactScene({ progress = 0, progressRef, chapterFloatRef, quality = 'high', theme = 'dark', index = 7 }) {
  const groupRef = useRef();
  const coreRef = useRef();
  const ringsRef = useRef([]);
  const orbitRefs = useRef([]);
  const particlesRef = useRef();
  const mouseRef = useRef({ x: 0, y: 0 });
  const clock = useMemo(() => new Clock(), []);
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const darkAccent = useMemo(() => new THREE.Color('#C6F432'), []);
  const lightAccent = useMemo(() => new THREE.Color('#476500'), []);

  const worldCenter = CHAPTER_WORLD_CENTERS[7];

  const coreMaterial = useMemo(() => {
    const mat = obsidianMaterial();
    mat.emissive = new THREE.Color(isDarkRef.current ? '#C6F432' : '#476500');
    mat.emissiveIntensity = isDarkRef.current ? 0.25 : 0.12;
    return mat;
  }, []);

  const sculptureMaterial = useMemo(() => brushedTitaniumMaterial(), []);
  const accentMaterial = useMemo(() => electricLimeMaterial(), []);

  const particleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.032,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.55,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  useEffect(() => {
    const handleMouseMove = (event) => {
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const created = [];
    const disposableGeometries = [];
    const disposableMaterials = [];
    ringsRef.current = [];
    orbitRefs.current = [];

    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    // Large rotating orbital rings framing the finale
    const ringSpecs = [
      { radius: 3.3, tube: 0.02, rot: [0.5, 0.2, 0.1], accent: false, speed: 0.1 },
      { radius: 4.1, tube: 0.015, rot: [-0.45, 0.5, -0.25], accent: true, speed: -0.08 },
      { radius: 4.9, tube: 0.012, rot: [0.25, -0.4, 0.4], accent: false, speed: 0.06 },
    ];
    ringSpecs.forEach((spec) => {
      const geo = new TorusGeometry(spec.radius, spec.tube, 16, 96);
      const mat = spec.accent ? accentMaterial.clone() : sculptureMaterial.clone();
      disposableGeometries.push(geo);
      disposableMaterials.push(mat);
      const ring = new Mesh(geo, mat);
      ring.rotation.set(...spec.rot);
      ring.userData = { speed: spec.speed };
      ringsRef.current.push(ring);
      addChild(ring);
    });

    // Central abstract energy core & orbiting polyhedra
    const { geometries: brandGeometries } = createBrandSculpture({
      sphereRadius: 1.35,
      orbitCount: 5,
      orbitRadiusBase: 2.3,
      orbitRadiusStep: 0.35,
      detailLevel: quality,
    });

    brandGeometries.forEach((geoData) => {
      disposableGeometries.push(geoData.geometry);
      let mesh;

      if (geoData.name === 'brand-core') {
        const mat = coreMaterial.clone();
        disposableMaterials.push(mat);
        mesh = new Mesh(geoData.geometry, mat);
        coreRef.current = mesh;
      } else if (geoData.name.startsWith('orbit-')) {
        const orbitData = geoData.orbitData;
        const isAccent = orbitData.index % 2 === 0;
        const mat = isAccent ? accentMaterial.clone() : sculptureMaterial.clone();
        disposableMaterials.push(mat);
        mesh = new Mesh(geoData.geometry, mat);
        mesh.userData = { ...orbitData, isAccent };
        orbitRefs.current.push(mesh);
      }

      if (mesh) addChild(mesh);
    });

    const particleCount = quality === 'high' ? 240 : quality === 'medium' ? 120 : 50;
    const { geometry: particleGeometry, velocities, bounds, center } = createAmbientParticles(
      particleCount,
      { x: 28, y: 18, z: 22 },
      { x: 0, y: 0, z: 0 }
    );
    disposableGeometries.push(particleGeometry);

    const particles = new Points(particleGeometry, particleMaterial);
    particles.frustumCulled = false;
    particlesRef.current = { mesh: particles, velocities, bounds, center };
    addChild(particles);

    return () => {
      created.forEach((obj) => group.remove(obj));
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      ringsRef.current = [];
      orbitRefs.current = [];
    };
  }, [quality, coreMaterial, sculptureMaterial, accentMaterial, particleMaterial]);

  useFrame((_, delta) => {
    if (chapterFloatRef && Math.abs(index - chapterFloatRef.current) > 1.85) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetAccent = isDarkRef.current ? darkAccent : lightAccent;
    particleMaterial.color.lerp(targetAccent, alpha);
    if (coreRef.current) coreRef.current.material.emissive.lerp(targetAccent, alpha);

    if (groupRef.current) {
      groupRef.current.rotation.y = (p - 0.5) * 0.2;
    }

    ringsRef.current.forEach((ring, i) => {
      ring.rotation.z += dt * ring.userData.speed;
      ring.rotation.x += dt * 0.03 * (i % 2 === 0 ? 1 : -1);
    });

    if (coreRef.current) {
      const targetX = mouseRef.current.x * 0.8;
      const targetY = mouseRef.current.y * 0.6;
      coreRef.current.position.x += (targetX - coreRef.current.position.x) * Math.min(dt * 3, 1);
      coreRef.current.position.y += (targetY - coreRef.current.position.y) * Math.min(dt * 3, 1);
      coreRef.current.rotation.y += dt * 0.14;
      coreRef.current.rotation.x += dt * 0.06;
      const pulse = Math.sin(time * 1.5) * 0.04 + 1;
      coreRef.current.scale.setScalar(pulse);
      coreRef.current.material.emissiveIntensity = (isDarkRef.current ? 0.25 : 0.12) + Math.sin(time * 1.5) * 0.1;
    }

    orbitRefs.current.forEach((element, i) => {
      const data = element.userData;
      data.angle += dt * data.speed;
      element.position.x = Math.cos(data.angle) * data.radius;
      element.position.y = Math.sin(data.angle * 0.7) * data.radius * 0.5;
      element.position.z = Math.sin(data.angle) * data.radius;
      element.rotation.x += dt * data.speed;
      element.rotation.y += dt * data.speed * 1.3;
      element.scale.setScalar(data.initialScale * 0.45 * (Math.sin(time * 1.2 + i) * 0.06 + 0.94));
    });

    if (particlesRef.current?.mesh) {
      const positions = particlesRef.current.mesh.geometry.attributes.position.array;
      const velocities = particlesRef.current.velocities;
      const { bounds, center } = particlesRef.current;

      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3] += velocities[i].x * dt;
        positions[i * 3 + 1] += velocities[i].y * dt;
        positions[i * 3 + 2] += velocities[i].z * dt;

        if (positions[i * 3] > center.x + bounds.x / 2) positions[i * 3] = center.x - bounds.x / 2;
        if (positions[i * 3] < center.x - bounds.x / 2) positions[i * 3] = center.x + bounds.x / 2;
        if (positions[i * 3 + 1] > center.y + bounds.y / 2) positions[i * 3 + 1] = center.y - bounds.y / 2;
        if (positions[i * 3 + 1] < center.y - bounds.y / 2) positions[i * 3 + 1] = center.y + bounds.y / 2;
        if (positions[i * 3 + 2] > center.z + bounds.z / 2) positions[i * 3 + 2] = center.z - bounds.z / 2;
        if (positions[i * 3 + 2] < center.z - bounds.z / 2) positions[i * 3 + 2] = center.z + bounds.z / 2;
      }
      particlesRef.current.mesh.geometry.attributes.position.needsUpdate = true;
    }
  });

  return <group ref={groupRef} position={worldCenter} />;
}

export default ContactScene;
