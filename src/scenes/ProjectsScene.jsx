import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Group,
  Mesh,
  BoxGeometry,
  EdgesGeometry,
  LineSegments,
  LineBasicMaterial,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Clock,
  Color,
} from 'three';
import { getFeaturedProjects } from '../data/projects';
import { createAmbientParticles } from '../three/geometries/proceduralGeometries';
import {
  graphiteMaterial,
  electricLimeMaterial,
  smokedGlassMaterial,
} from '../three/materials/premiumMaterials';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Chapter 4: Projects — Cinematic Architectural Gallery
 * Floating wireframe architectural monoliths, smoked-glass frames, electric-lime edges,
 * and depth particles behind the centered HTML project cards (no floor slab or empty card boxes).
 */
export function ProjectsScene({ progress = 0, progressRef, chapterFloatRef, quality = 'high', theme = 'dark', index = 3 }) {
  const groupRef = useRef();
  const monolithsRef = useRef([]);
  const particlesRef = useRef();
  const clock = useMemo(() => new Clock(), []);
  const { size } = useThree();
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const darkAccent = useMemo(() => new Color('#C6F432'), []);
  const lightAccent = useMemo(() => new Color('#476500'), []);

  const aspect = size.width / Math.max(1, size.height);
  const spread = Math.min(1.15, Math.max(0.55, aspect * 0.68));
  const worldCenter = CHAPTER_WORLD_CENTERS[3];
  const projects = useMemo(() => getFeaturedProjects(), []);

  const bodyMaterial = useMemo(() => graphiteMaterial(), []);
  const glassMaterial = useMemo(() => smokedGlassMaterial(), []);
  const accentMaterial = useMemo(() => electricLimeMaterial(), []);

  const wireframeMaterial = useMemo(() => new LineBasicMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    transparent: true,
    opacity: 0.35,
  }), []);

  const particleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.028,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.48,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const created = [];
    const disposableGeometries = [];
    const disposableMaterials = [];
    monolithsRef.current = [];

    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    const slabGeo = new BoxGeometry(1.7, 2.5, 0.14);
    const edgeGeo = new EdgesGeometry(slabGeo);
    const barGeo = new BoxGeometry(1.4, 0.04, 0.04);
    disposableGeometries.push(slabGeo, edgeGeo, barGeo);

    // 5 architectural wireframe monoliths corresponding to the 5 genuine projects
    projects.forEach((_, i) => {
      const mono = new Group();
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (3.1 + (i % 3) * 0.85) * spread;
      const y = ((i % 3) - 1) * 1.15;
      const z = -i * 1.35 + 1.5;

      mono.position.set(x, y, z);

      const slabMat = glassMaterial.clone();
      const edgeMat = wireframeMaterial.clone();
      const barMat = accentMaterial.clone();
      disposableMaterials.push(slabMat, edgeMat, barMat);

      const slab = new Mesh(slabGeo, slabMat);
      const wire = new LineSegments(edgeGeo, edgeMat);
      const topBar = new Mesh(barGeo, barMat);
      topBar.position.set(0, 1.18, 0.08);

      mono.add(slab, wire, topBar);
      mono.userData = { initialY: y, initialZ: z, side, index: i };
      monolithsRef.current.push(mono);
      addChild(mono);
    });

    const particleCount = quality === 'high' ? 220 : quality === 'medium' ? 110 : 45;
    const { geometry: particleGeometry, velocities, bounds, center } = createAmbientParticles(
      particleCount,
      { x: 26, y: 14, z: 20 },
      { x: 0, y: 0, z: -2 }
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
      monolithsRef.current = [];
    };
  }, [quality, spread, projects, bodyMaterial, glassMaterial, accentMaterial, wireframeMaterial, particleMaterial]);

  useFrame((_, delta) => {
    if (chapterFloatRef && Math.abs(index - chapterFloatRef.current) > 1.85) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetAccent = isDarkRef.current ? darkAccent : lightAccent;
    particleMaterial.color.lerp(targetAccent, alpha);
    monolithsRef.current.forEach((mono) => {
      if (mono.children[1]?.material) mono.children[1].material.color.lerp(targetAccent, alpha);
    });

    if (groupRef.current) {
      groupRef.current.rotation.y = (p - 0.5) * 0.16;
    }

    // Highlight monolith corresponding to active project progress as user scrolls
    const activeProjectFloat = p * Math.max(1, monolithsRef.current.length - 1);
    monolithsRef.current.forEach((mono, i) => {
      const { initialY, side } = mono.userData;
      const dist = Math.abs(activeProjectFloat - i);
      const focus = Math.max(0, 1 - dist * 0.7);
      mono.position.y = initialY + Math.sin(time * 0.7 + i) * 0.14;
      mono.rotation.y = side * -0.25 + Math.sin(time * 0.35 + i) * 0.08;
      mono.scale.setScalar(0.92 + focus * 0.18);
      if (mono.children[1]?.material) {
        mono.children[1].material.opacity = 0.22 + focus * 0.45;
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

export default ProjectsScene;
