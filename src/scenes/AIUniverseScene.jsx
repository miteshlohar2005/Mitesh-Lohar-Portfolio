import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  Group,
  Mesh,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Vector3,
  Clock,
  TorusKnotGeometry,
  TorusGeometry,
  LineBasicMaterial,
} from 'three';
import { createAIArchitectureCore, createAmbientParticles } from '../three/geometries/proceduralGeometries';
import {
  obsidianMaterial,
  electricLimeMaterial,
  graphiteMaterial,
  brushedTitaniumMaterial,
} from '../three/materials/premiumMaterials';
import { NeuralNetwork } from '../models/NeuralNetwork';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Chapter 3: AI Universe — Interactive Neural Network
 * Central intelligence core, 6 orbiting AI modules, glowing neural network nodes,
 * animated data-flow connections, mathematical torus-knot structure, and particle trails.
 */
export function AIUniverseScene({ progress = 0, progressRef, chapterFloatRef, quality = 'high', theme = 'dark', index = 2 }) {
  const groupRef = useRef();
  const coreRef = useRef();
  const mathMeshRef = useRef();
  const moduleRefs = useRef({});
  const connectionRefs = useRef([]);
  const dataParticlesRef = useRef();
  const ambientParticlesRef = useRef();
  const clock = useMemo(() => new Clock(), []);
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const darkAccent = useMemo(() => new THREE.Color('#C6F432'), []);
  const lightAccent = useMemo(() => new THREE.Color('#476500'), []);

  const worldCenter = CHAPTER_WORLD_CENTERS[2];

  const coreMaterial = useMemo(() => {
    const mat = obsidianMaterial();
    mat.emissive = new THREE.Color(isDarkRef.current ? '#C6F432' : '#476500');
    mat.emissiveIntensity = 0.3;
    return mat;
  }, []);

  const coreGlowMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  }), []);

  const moduleMaterial = useMemo(() => graphiteMaterial(), []);
  const accentModuleMaterial = useMemo(() => electricLimeMaterial(), []);
  const mathMaterial = useMemo(() => {
    const m = brushedTitaniumMaterial();
    m.wireframe = true;
    m.transparent = true;
    m.opacity = 0.25;
    return m;
  }, []);

  const connectionMaterial = useMemo(() => new LineBasicMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    transparent: true,
    opacity: 0.22,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  const particleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.04,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.65,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  const ambientParticleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.02,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.35,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const created = [];
    const disposableGeometries = [];
    const disposableMaterials = [];
    moduleRefs.current = {};
    connectionRefs.current = [];

    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    const { geometries: aiGeometries } = createAIArchitectureCore({
      coreRadius: 1.35,
      moduleCount: 6,
      moduleDistance: 3.8,
      detailLevel: quality,
    });

    const aiGroup = new Group();

    aiGeometries.forEach((geoData) => {
      disposableGeometries.push(geoData.geometry);
      let mesh;

      if (geoData.name === 'ai-core') {
        const mat = coreMaterial.clone();
        disposableMaterials.push(mat);
        mesh = new Mesh(geoData.geometry, mat);
        coreRef.current = mesh;
      } else if (geoData.name === 'core-glow') {
        const mat = coreGlowMaterial.clone();
        disposableMaterials.push(mat);
        mesh = new Mesh(geoData.geometry, mat);
        if (coreRef.current) coreRef.current.userData.glow = mesh;
      } else if (geoData.name.startsWith('module-')) {
        const isAccent = geoData.moduleType === 'RAG' || geoData.moduleType === 'Memory';
        const mat = isAccent ? accentModuleMaterial.clone() : moduleMaterial.clone();
        disposableMaterials.push(mat);
        mesh = new Mesh(geoData.geometry, mat);
        mesh.position.copy(geoData.offset);
        if (geoData.rotation) {
          mesh.rotation.set(geoData.rotation.x, geoData.rotation.y, geoData.rotation.z);
        }
        mesh.userData.moduleType = geoData.moduleType;
        moduleRefs.current[geoData.moduleType] = mesh;
      } else if (geoData.name.startsWith('connection-')) {
        const mat = connectionMaterial.clone();
        disposableMaterials.push(mat);
        mesh = new Mesh(geoData.geometry, mat);
        connectionRefs.current.push({ mesh, moduleType: geoData.moduleType.replace('connection-', '') });
      } else if (geoData.name === 'data-particle' && geoData.isInstanced && geoData.count && geoData.instanceData) {
        const particleCount = quality === 'high' ? Math.min(geoData.count, 500) : quality === 'medium' ? 250 : 100;
        const particlePositions = new Float32Array(particleCount * 3);
        const particleVelocities = [];

        for (let i = 0; i < particleCount; i++) {
          const data = geoData.instanceData[i];
          particlePositions[i * 3] = data.position[0];
          particlePositions[i * 3 + 1] = data.position[1];
          particlePositions[i * 3 + 2] = data.position[2];
          particleVelocities.push(new Vector3(...data.velocity));
        }

        const pGeometry = new BufferGeometry();
        pGeometry.setAttribute('position', new Float32BufferAttribute(particlePositions, 3));
        disposableGeometries.push(pGeometry);

        const particles = new Points(pGeometry, particleMaterial);
        particles.frustumCulled = false;
        dataParticlesRef.current = { mesh: particles, velocities: particleVelocities, positions: particlePositions };
        addChild(particles);
      }

      if (mesh && !geoData.isInstanced) {
        aiGroup.add(mesh);
      }
    });

    // Mathematical wireframe torus knot & orbiting neural pathway rings
    const knotGeo = new TorusKnotGeometry(2.6, 0.04, 96, 12, 2, 3);
    const orbitRingGeo = new TorusGeometry(4.4, 0.016, 12, 84);
    disposableGeometries.push(knotGeo, orbitRingGeo);
    const knotMesh = new Mesh(knotGeo, mathMaterial);
    mathMeshRef.current = knotMesh;
    aiGroup.add(knotMesh);

    const neuralRingA = new Mesh(orbitRingGeo, accentModuleMaterial.clone());
    neuralRingA.rotation.set(0.75, 0.35, 0.1);
    const neuralRingB = new Mesh(orbitRingGeo, mathMaterial);
    neuralRingB.scale.setScalar(1.22);
    neuralRingB.rotation.set(-0.6, -0.45, 0.3);
    disposableMaterials.push(neuralRingA.material);
    aiGroup.add(neuralRingA, neuralRingB);

    addChild(aiGroup);

    const { geometry: ambientGeometry, velocities, bounds, center } = createAmbientParticles(
      quality === 'high' ? 300 : quality === 'medium' ? 150 : 60,
      { x: 32, y: 22, z: 26 },
      { x: 0, y: 0, z: 0 }
    );
    disposableGeometries.push(ambientGeometry);

    const ambientParticles = new Points(ambientGeometry, ambientParticleMaterial);
    ambientParticles.frustumCulled = false;
    ambientParticlesRef.current = { mesh: ambientParticles, velocities, bounds, center };
    addChild(ambientParticles);

    return () => {
      created.forEach((obj) => group.remove(obj));
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      moduleRefs.current = {};
      connectionRefs.current = [];
    };
  }, [quality, coreMaterial, coreGlowMaterial, moduleMaterial, accentModuleMaterial, mathMaterial, connectionMaterial, particleMaterial, ambientParticleMaterial]);

  useFrame((_, delta) => {
    if (chapterFloatRef && Math.abs(index - chapterFloatRef.current) > 1.85) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetAccent = isDarkRef.current ? darkAccent : lightAccent;
    particleMaterial.color.lerp(targetAccent, alpha);
    ambientParticleMaterial.color.lerp(targetAccent, alpha);
    if (coreRef.current) {
      coreRef.current.material.emissive.lerp(targetAccent, alpha);
      if (coreRef.current.userData.glow) coreRef.current.userData.glow.material.color.lerp(targetAccent, alpha);
    }
    connectionRefs.current.forEach((conn) => conn.mesh.material.color.lerp(targetAccent, alpha));

    if (groupRef.current) {
      groupRef.current.rotation.y = (p - 0.5) * 0.45;
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.14;
      coreRef.current.rotation.x += dt * 0.06;
      const pulse = Math.sin(time * 2) * 0.07 + 0.93;
      coreRef.current.scale.setScalar(pulse);
      coreRef.current.material.emissiveIntensity = 0.25 + Math.sin(time * 1.5) * 0.2;

      if (coreRef.current.userData.glow) {
        coreRef.current.userData.glow.scale.setScalar(1.0 + Math.sin(time * 2) * 0.12);
        coreRef.current.userData.glow.material.opacity = 0.06 + Math.sin(time * 2) * 0.03;
      }
    }

    if (mathMeshRef.current) {
      mathMeshRef.current.rotation.x += dt * 0.05;
      mathMeshRef.current.rotation.y -= dt * 0.08;
    }

    Object.entries(moduleRefs.current).forEach(([type, module]) => {
      module.rotation.y += dt * 0.12;
      module.rotation.x += dt * 0.06;
      const pulse = Math.sin(time * 1.5 + type.charCodeAt(0)) * 0.05 + 0.95;
      module.scale.setScalar(pulse);
    });

    connectionRefs.current.forEach((conn, i) => {
      conn.mesh.material.opacity = 0.14 + Math.sin(time * 2.5 + i) * 0.08;
    });

    if (dataParticlesRef.current?.mesh) {
      const positions = dataParticlesRef.current.positions;
      const velocities = dataParticlesRef.current.velocities;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3] += velocities[i].x * dt;
        positions[i * 3 + 1] += velocities[i].y * dt;
        positions[i * 3 + 2] += velocities[i].z * dt;

        const dist = Math.sqrt(
          positions[i * 3] ** 2 + positions[i * 3 + 1] ** 2 + positions[i * 3 + 2] ** 2
        );
        if (dist < 1.8 || dist > 10) {
          const r = 4 + Math.random() * 5;
          const phi = Math.acos(2 * Math.random() - 1);
          const theta = Math.random() * Math.PI * 2;
          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
          positions[i * 3 + 2] = r * Math.cos(phi);
        }
      }
      dataParticlesRef.current.mesh.geometry.attributes.position.needsUpdate = true;
    }

    if (ambientParticlesRef.current?.mesh) {
      const positions = ambientParticlesRef.current.mesh.geometry.attributes.position.array;
      const velocities = ambientParticlesRef.current.velocities;
      const { bounds, center } = ambientParticlesRef.current;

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
      ambientParticlesRef.current.mesh.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} position={worldCenter}>
      <NeuralNetwork progress={progress} progressRef={progressRef} index={index} quality={quality} theme={theme} />
    </group>
  );
}

export default AIUniverseScene;
