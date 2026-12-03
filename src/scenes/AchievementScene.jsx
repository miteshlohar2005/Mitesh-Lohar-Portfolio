import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  Group,
  Mesh,
  IcosahedronGeometry,
  TorusGeometry,
  CylinderGeometry,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Clock,
} from 'three';
import { getFeaturedAchievements } from '../data/achievements';
import { createAmbientParticles } from '../three/geometries/proceduralGeometries';
import {
  brushedTitaniumMaterial,
  electricLimeMaterial,
  smokedGlassMaterial,
} from '../three/materials/premiumMaterials';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Chapter 6: Achievements — Digital Showcase
 * Floating achievement-inspired metallic & glass sculptures, subtle spotlights,
 * elegant orbital movement, and depth-based parallax (no floor slab).
 */
export function AchievementScene({ progress = 0, progressRef, chapterFloatRef, quality = 'high', theme = 'dark', index = 5 }) {
  const groupRef = useRef();
  const trophiesRef = useRef([]);
  const spotlightsRef = useRef([]);
  const particlesRef = useRef();
  const clock = useMemo(() => new Clock(), []);
  const { size } = useThree();
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const darkAccent = useMemo(() => new THREE.Color('#C6F432'), []);
  const lightAccent = useMemo(() => new THREE.Color('#476500'), []);

  const aspect = size.width / Math.max(1, size.height);
  const spread = Math.min(1.15, Math.max(0.55, aspect * 0.68));
  const worldCenter = CHAPTER_WORLD_CENTERS[5];
  const featured = useMemo(() => getFeaturedAchievements(), []);

  const metalMaterial = useMemo(() => brushedTitaniumMaterial(), []);
  const glassMaterial = useMemo(() => smokedGlassMaterial(), []);
  const accentMaterial = useMemo(() => electricLimeMaterial(), []);

  const spotlightMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    transparent: true,
    opacity: 0.1,
    blending: AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  }), []);

  const particleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.028,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.5,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const created = [];
    const disposableGeometries = [];
    const disposableMaterials = [];
    trophiesRef.current = [];
    spotlightsRef.current = [];

    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    const crystalGeo = new IcosahedronGeometry(0.65, 1);
    const ringGeo = new TorusGeometry(1.1, 0.022, 12, 64);
    const spotGeo = new CylinderGeometry(0.08, 1.35, 4.5, 20, 1, true);
    disposableGeometries.push(crystalGeo, ringGeo, spotGeo);

    featured.forEach((_, i) => {
      const angle = (i / featured.length) * Math.PI * 2;
      const x = (i - (featured.length - 1) / 2) * 3.4 * spread;
      const y = i === 1 ? 0.6 : -0.4;
      const z = -Math.abs(i - 1) * 1.4;

      const trophyGroup = new Group();
      trophyGroup.position.set(x, y, z);

      const cMat = i === 0 ? accentMaterial.clone() : glassMaterial.clone();
      const rMat = metalMaterial.clone();
      const sMat = spotlightMaterial.clone();
      disposableMaterials.push(cMat, rMat, sMat);

      const crystal = new Mesh(crystalGeo, cMat);
      const ring = new Mesh(ringGeo, rMat);
      ring.rotation.set(0.6 + angle * 0.2, 0.3, 0);

      const spot = new Mesh(spotGeo, sMat);
      spot.position.set(x, y + 2.2, z);
      spotlightsRef.current.push(spot);

      trophyGroup.add(crystal, ring);
      trophyGroup.userData = { initialY: y, phase: i * 1.5 };
      trophiesRef.current.push(trophyGroup);

      addChild(trophyGroup);
      addChild(spot);
    });

    const particleCount = quality === 'high' ? 190 : quality === 'medium' ? 95 : 40;
    const { geometry: particleGeometry, velocities, bounds, center } = createAmbientParticles(
      particleCount,
      { x: 24, y: 14, z: 18 },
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
      trophiesRef.current = [];
      spotlightsRef.current = [];
    };
  }, [quality, spread, featured, metalMaterial, glassMaterial, accentMaterial, spotlightMaterial, particleMaterial]);

  useFrame((_, delta) => {
    if (chapterFloatRef && Math.abs(index - chapterFloatRef.current) > 1.85) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetAccent = isDarkRef.current ? darkAccent : lightAccent;
    particleMaterial.color.lerp(targetAccent, alpha);
    spotlightsRef.current.forEach((spot) => spot.material.color.lerp(targetAccent, alpha));

    if (groupRef.current) {
      groupRef.current.rotation.y = (p - 0.5) * 0.25;
    }

    trophiesRef.current.forEach((trophy, i) => {
      const { initialY, phase } = trophy.userData;
      trophy.position.y = initialY + Math.sin(time * 0.9 + phase) * 0.18;
      if (trophy.children[0]) {
        trophy.children[0].rotation.y += dt * 0.35;
        trophy.children[0].rotation.x += dt * 0.15;
      }
      if (trophy.children[1]) {
        trophy.children[1].rotation.z -= dt * 0.28;
      }
      if (spotlightsRef.current[i]) {
        spotlightsRef.current[i].material.opacity = 0.08 + Math.sin(time * 1.8 + i) * 0.035;
      }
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

export default AchievementScene;
