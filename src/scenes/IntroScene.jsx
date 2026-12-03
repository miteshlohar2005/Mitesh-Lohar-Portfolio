import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Group,
  Mesh,
  TorusGeometry,
  IcosahedronGeometry,
  OctahedronGeometry,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Clock,
  Color,
} from 'three';
import {
  obsidianMaterial,
  deepCarbonMaterial,
  brushedTitaniumMaterial,
  electricLimeMaterial,
} from '../three/materials/premiumMaterials';
import { createComputationalCore, createAmbientParticles } from '../three/geometries/proceduralGeometries';
import { Notebook } from '../models/Notebook';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Chapter 1: Introduction — Cinematic Hero
 * Large sculptural metallic & electric-lime orbital rings framing the hero,
 * flanking computational core, floating geometric polyhedra, Notebook, and depth particles.
 * Alive even when idle; camera glides forward on scroll toward Workspace.
 */
export function IntroScene({ progress = 0.5, progressRef, chapterFloatRef, quality = 'high', theme = 'dark', index = 0 }) {
  const groupRef = useRef();
  const coreGroupRef = useRef();
  const coreRef = useRef();
  const frameRingsRef = useRef([]);
  const floatersRef = useRef([]);
  const circuitTracesRef = useRef([]);
  const particlesRef = useRef();
  const clock = useMemo(() => new Clock(), []);
  const { size } = useThree();
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const darkAccent = useMemo(() => new Color('#C6F432'), []);
  const lightAccent = useMemo(() => new Color('#476500'), []);

  const aspect = size.width / Math.max(1, size.height);
  const spread = Math.min(1.15, Math.max(0.55, aspect * 0.68));
  const worldCenter = CHAPTER_WORLD_CENTERS[0];

  const coreMaterial = useMemo(() => obsidianMaterial(), []);
  const layerMaterial = useMemo(() => deepCarbonMaterial(), []);
  const finMaterial = useMemo(() => brushedTitaniumMaterial(), []);
  const traceMaterial = useMemo(() => electricLimeMaterial(), []);

  const particleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.035,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.6,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const created = [];
    const disposableGeometries = [];
    const disposableMaterials = [];
    frameRingsRef.current = [];
    floatersRef.current = [];
    circuitTracesRef.current = [];

    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    // Large framing metallic + electric-lime orbital rings around hero depth
    const heroRings = [
      { radius: 3.4, tube: 0.018, rot: [0.42, 0.25, 0.1], accent: false, speed: 0.08 },
      { radius: 4.15, tube: 0.014, rot: [-0.35, -0.4, 0.22], accent: true, speed: -0.06 },
      { radius: 4.9, tube: 0.01, rot: [0.18, 0.55, -0.18], accent: false, speed: 0.045 },
    ];
    heroRings.forEach((cfg) => {
      const geo = new TorusGeometry(cfg.radius, cfg.tube, 16, 96);
      const mat = cfg.accent ? traceMaterial.clone() : finMaterial.clone();
      disposableGeometries.push(geo);
      disposableMaterials.push(mat);
      const ring = new Mesh(geo, mat);
      ring.position.set(0, 0, -1.6);
      ring.rotation.set(...cfg.rot);
      ring.userData = { speed: cfg.speed, accentMaterial: cfg.accent };
      frameRingsRef.current.push(ring);
      addChild(ring);
    });

    // Sculptural computational core framing the right side
    const { geometries: coreGeometries } = createComputationalCore({
      coreRadius: 0.95,
      layerCount: 3,
      layerGap: 0.14,
      finCount: 8,
      finLength: 0.32,
      detailLevel: quality,
    });

    const coreGroup = new Group();
    coreGroup.position.set(4.1 * spread, 0.2, -0.7);
    coreGroupRef.current = coreGroup;

    coreGeometries.forEach((geoData) => {
      disposableGeometries.push(geoData.geometry);
      let mesh;
      let material;

      if (geoData.name === 'core') {
        material = coreMaterial.clone();
        mesh = new Mesh(geoData.geometry, material);
        coreRef.current = mesh;
      } else if (geoData.name.startsWith('layer')) {
        material = layerMaterial.clone();
        material.transparent = true;
        material.opacity = 0.25;
        material.wireframe = true;
        mesh = new Mesh(geoData.geometry, material);
      } else if (geoData.name.startsWith('fin')) {
        material = finMaterial.clone();
        mesh = new Mesh(geoData.geometry, material);
        mesh.position.copy(geoData.offset);
        if (geoData.rotation) {
          mesh.rotation.set(geoData.rotation.x, geoData.rotation.y, geoData.rotation.z);
        }
      } else if (geoData.name.startsWith('trace')) {
        material = traceMaterial.clone();
        mesh = new Mesh(geoData.geometry, material);
        mesh.position.copy(geoData.offset);
        if (geoData.lookAt) mesh.lookAt(geoData.lookAt);
        circuitTracesRef.current.push(mesh);
      }

      if (material) disposableMaterials.push(material);
      if (mesh) coreGroup.add(mesh);
    });
    addChild(coreGroup);

    // Subtle floating geometric polyhedra framing the edges
    const floaterPositions = [
      [-3.1 * spread, 1.4, -0.6],
      [2.8 * spread, -1.5, -0.8],
      [-2.4 * spread, -1.6, -1.2],
      [3.5 * spread, 1.6, -1.4],
    ];
    const icoGeo = new IcosahedronGeometry(0.22, 1);
    const octGeo = new OctahedronGeometry(0.2, 0);
    disposableGeometries.push(icoGeo, octGeo);

    floaterPositions.forEach((pos, i) => {
      const mat = i % 2 === 0 ? traceMaterial.clone() : finMaterial.clone();
      disposableMaterials.push(mat);
      const mesh = new Mesh(i % 2 === 0 ? icoGeo : octGeo, mat);
      mesh.position.set(...pos);
      mesh.userData = { initialY: pos[1], phase: i * 1.4, speed: 0.6 + i * 0.1 };
      floatersRef.current.push(mesh);
      addChild(mesh);
    });

    // Depth-based particle field
    const particleCount = quality === 'high' ? 240 : quality === 'medium' ? 120 : 50;
    const { geometry: particleGeometry, velocities, bounds, center } = createAmbientParticles(
      particleCount,
      { x: 24, y: 14, z: 18 },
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
      frameRingsRef.current = [];
      floatersRef.current = [];
      circuitTracesRef.current = [];
    };
  }, [quality, spread, coreMaterial, layerMaterial, finMaterial, traceMaterial, particleMaterial]);

  useFrame((_, delta) => {
    if (chapterFloatRef && Math.abs(index - chapterFloatRef.current) > 1.85) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetAccent = isDarkRef.current ? darkAccent : lightAccent;
    particleMaterial.color.lerp(targetAccent, alpha);
    frameRingsRef.current.forEach((ring) => {
      if (ring.userData?.accentMaterial) {
        ring.material.color.lerp(targetAccent, alpha);
        ring.material.emissive.lerp(targetAccent, alpha);
      }
    });

    if (groupRef.current) {
      // Subtle forward tilt and depth response to scroll
      groupRef.current.rotation.y = (p - 0.5) * 0.18;
    }

    frameRingsRef.current.forEach((ring, i) => {
      ring.rotation.z += dt * ring.userData.speed;
      ring.rotation.x += dt * 0.025 * (i % 2 === 0 ? 1 : -1);
    });

    if (coreGroupRef.current) {
      coreGroupRef.current.position.y = 0.25 + Math.sin(time * 0.8) * 0.12;
      coreGroupRef.current.rotation.y += dt * 0.12;
    }

    if (coreRef.current) {
      const pulse = Math.sin(time * 1.5) * 0.03 + 1;
      coreRef.current.scale.setScalar(pulse);
    }

    circuitTracesRef.current.forEach((trace, i) => {
      trace.material.emissiveIntensity = (Math.sin(time * 2 + i * 0.5) * 0.25 + 0.75) * 0.25;
    });

    floatersRef.current.forEach((mesh) => {
      const { initialY, phase, speed } = mesh.userData;
      mesh.position.y = initialY + Math.sin(time * speed + phase) * 0.18;
      mesh.rotation.x += dt * 0.35;
      mesh.rotation.y += dt * 0.45;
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

  return (
    <group ref={groupRef} position={worldCenter}>
      <Notebook
        progress={progress}
        autoFlip={true}
        flipInterval={4000}
        position={[-4.35 * spread, -0.3, -0.9]}
        rotation={[-0.1, 0.42, 0]}
        scale={0.58}
      />
    </group>
  );
}

export default IntroScene;
