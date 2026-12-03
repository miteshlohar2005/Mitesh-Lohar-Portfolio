import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Mesh,
  OctahedronGeometry,
  CatmullRomCurve3,
  TubeGeometry,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Vector3,
  Clock,
  Color,
} from 'three';
import { storyChapters } from '../data/profile';
import { createAmbientParticles } from '../three/geometries/proceduralGeometries';
import {
  brushedTitaniumMaterial,
  electricLimeMaterial,
  smokedGlassMaterial,
} from '../three/materials/premiumMaterials';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Chapter 7: My Story — Cinematic Storytelling
 * Calm, atmospheric 3D pathway with floating crystalline chapter markers
 * and slow-moving layered particles supporting personal storytelling.
 */
export function StoryScene({ progress = 0, progressRef, chapterFloatRef, quality = 'high', theme = 'dark', index = 6 }) {
  const groupRef = useRef();
  const crystalsRef = useRef([]);
  const particlesRef = useRef();
  const clock = useMemo(() => new Clock(), []);
  const { size } = useThree();
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const darkAccent = useMemo(() => new Color('#C6F432'), []);
  const lightAccent = useMemo(() => new Color('#476500'), []);

  const aspect = size.width / Math.max(1, size.height);
  const spread = Math.min(1.15, Math.max(0.55, aspect * 0.68));
  const worldCenter = CHAPTER_WORLD_CENTERS[6];

  const metalMaterial = useMemo(() => brushedTitaniumMaterial(), []);
  const glassMaterial = useMemo(() => smokedGlassMaterial(), []);
  const accentMaterial = useMemo(() => electricLimeMaterial(), []);

  const particleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.025,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.42,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const created = [];
    const disposableGeometries = [];
    const disposableMaterials = [];
    crystalsRef.current = [];

    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    const curvePoints = storyChapters.map((_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return new Vector3(side * 2.8 * spread, (i - 2) * 0.9, -i * 1.4 + 2.5);
    });

    const pathCurve = new CatmullRomCurve3(curvePoints);
    const tubeGeo = new TubeGeometry(pathCurve, 64, 0.028, 8, false);
    const tubeMat = metalMaterial.clone();
    tubeMat.transparent = true;
    tubeMat.opacity = 0.55;
    disposableGeometries.push(tubeGeo);
    disposableMaterials.push(tubeMat);
    addChild(new Mesh(tubeGeo, tubeMat));

    const crystalGeo = new OctahedronGeometry(0.36, 0);
    disposableGeometries.push(crystalGeo);

    curvePoints.forEach((pt, i) => {
      const mat = i === curvePoints.length - 1 ? accentMaterial.clone() : glassMaterial.clone();
      disposableMaterials.push(mat);
      const crystal = new Mesh(crystalGeo, mat);
      crystal.position.copy(pt);
      crystal.userData = { initialY: pt.y, phase: i * 1.2 };
      crystalsRef.current.push(crystal);
      addChild(crystal);
    });

    const particleCount = quality === 'high' ? 180 : quality === 'medium' ? 90 : 40;
    const { geometry: particleGeometry, velocities, bounds, center } = createAmbientParticles(
      particleCount,
      { x: 24, y: 14, z: 20 },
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
      crystalsRef.current = [];
    };
  }, [quality, spread, metalMaterial, glassMaterial, accentMaterial, particleMaterial]);

  useFrame((_, delta) => {
    if (chapterFloatRef && Math.abs(index - chapterFloatRef.current) > 1.85) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    particleMaterial.color.lerp(isDarkRef.current ? darkAccent : lightAccent, alpha);

    if (groupRef.current) {
      groupRef.current.rotation.y = (p - 0.5) * 0.18;
    }

    crystalsRef.current.forEach((crystal) => {
      const { initialY, phase } = crystal.userData;
      crystal.position.y = initialY + Math.sin(time * 0.65 + phase) * 0.14;
      crystal.rotation.y += dt * 0.25;
      crystal.rotation.x += dt * 0.1;
    });

    if (particlesRef.current?.mesh) {
      const positions = particlesRef.current.mesh.geometry.attributes.position.array;
      const velocities = particlesRef.current.velocities;
      const { bounds, center } = particlesRef.current;

      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3] += velocities[i].x * dt * 0.6;
        positions[i * 3 + 1] += velocities[i].y * dt * 0.6;
        positions[i * 3 + 2] += velocities[i].z * dt * 0.6;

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

export default StoryScene;
