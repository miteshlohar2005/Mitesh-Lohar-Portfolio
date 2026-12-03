import * as THREE from 'three';
import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Vector3,
  Color,
  Mesh,
  MeshStandardMaterial,
  IcosahedronGeometry,
  LineSegments,
  LineBasicMaterial,
} from 'three';
import { obsidianMaterial } from '../three/materials/premiumMaterials';

export function NeuralNetwork({ progress = 0, progressRef, index = 2, quality = 'high', theme = 'light' }) {
  const groupRef = useRef();
  const connectionsRef = useRef([]);
  const particlesRef = useRef();
  const coreRef = useRef();
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';

  const darkAccent = useMemo(() => new Color('#C6F432'), []);
  const lightAccent = useMemo(() => new Color('#476500'), []);

  const nodeCount = quality === 'high' ? 120 : quality === 'medium' ? 60 : 30;
  const connectionCount = quality === 'high' ? 200 : quality === 'medium' ? 100 : 40;
  const particleCount = quality === 'high' ? 500 : quality === 'medium' ? 260 : 120;
  const radius = 7.2;

  const nodeMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.08,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  const particleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.03,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.6,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  const coreMaterial = useMemo(() => {
    const mat = obsidianMaterial();
    mat.emissive = new Color(isDarkRef.current ? '#C6F432' : '#476500');
    mat.emissiveIntensity = 0.3;
    return mat;
  }, []);

  const coreGlowMaterial = useMemo(() => new MeshStandardMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  }), []);

  const connectionMaterial = useMemo(() => new LineBasicMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    transparent: true,
    opacity: 0.15,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const created = [];
    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    const nodes = [];

    // Create nodes in spherical distribution with layers
    for (let i = 0; i < nodeCount; i++) {
      const layer = i % 3;
      const layerRadius = radius * (0.3 + layer * 0.3);
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;

      const x = layerRadius * Math.sin(phi) * Math.cos(theta);
      const y = layerRadius * Math.sin(phi) * Math.sin(theta);
      const z = layerRadius * Math.cos(phi);

      nodes.push({ x, y, z, layer, id: i, phase: Math.random() * Math.PI * 2 });
    }

    // Create node geometry
    const nodePositions = new Float32Array(nodeCount * 3);
    const nodeSizes = new Float32Array(nodeCount);
    const nodePhases = new Float32Array(nodeCount);

    nodes.forEach((node, i) => {
      nodePositions[i * 3] = node.x;
      nodePositions[i * 3 + 1] = node.y;
      nodePositions[i * 3 + 2] = node.z;
      nodeSizes[i] = 0.06 + (node.layer * 0.02);
      nodePhases[i] = node.phase;
    });

    const nodeGeometry = new BufferGeometry();
    nodeGeometry.setAttribute('position', new Float32BufferAttribute(nodePositions, 3));
    nodeGeometry.setAttribute('size', new Float32BufferAttribute(nodeSizes, 1));
    nodeGeometry.setAttribute('phase', new Float32BufferAttribute(nodePhases, 1));

    const nodesMesh = new Points(nodeGeometry, nodeMaterial);
    nodesMesh.frustumCulled = false;
    addChild(nodesMesh);

    // Create connections as simple lines using LineSegments
    const connectionGeometry = new BufferGeometry();
    const positions = [];

    for (let i = 0; i < connectionCount; i++) {
      const a = nodes[Math.floor(Math.random() * nodeCount)];
      const b = nodes[Math.floor(Math.random() * nodeCount)];

      if (a !== b && Math.abs(a.layer - b.layer) <= 1) {
        const dist = Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
        if (dist < radius * 0.8) {
          positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
      }
    }

    connectionGeometry.setAttribute('position', new Float32BufferAttribute(positions, 3));

    const connections = new LineSegments(connectionGeometry, connectionMaterial);
    connectionsRef.current = connections;
    addChild(connections);

    // Create particles
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities = [];

    for (let i = 0; i < particleCount; i++) {
      const r = radius * (0.25 + Math.random() * 0.7);
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;

      particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      particlePositions[i * 3 + 2] = r * Math.cos(phi);

      particleVelocities.push(new Vector3(
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1
      ));
    }

    const particleGeometry = new BufferGeometry();
    particleGeometry.setAttribute('position', new Float32BufferAttribute(particlePositions, 3));

    const particles = new Points(particleGeometry, particleMaterial);
    particles.frustumCulled = false;
    particlesRef.current = { mesh: particles, velocities: particleVelocities, positions: particlePositions };
    addChild(particles);

    // Create central core centered at local origin
    const coreGeometry = new IcosahedronGeometry(1.35, 3);
    const core = new Mesh(coreGeometry, coreMaterial);
    core.position.set(0, 0, 0);
    core.castShadow = true;
    coreRef.current = core;
    addChild(core);

    // Core glow centered at local origin
    const glowGeometry = new IcosahedronGeometry(1.8, 2);
    const glow = new Mesh(glowGeometry, coreGlowMaterial);
    glow.position.set(0, 0, 0);
    coreRef.current.userData.glow = glow;
    addChild(glow);

    return () => {
      created.forEach((obj) => group.remove(obj));
      nodeGeometry.dispose();
      connectionGeometry.dispose();
      particleGeometry.dispose();
      coreGeometry.dispose();
      glowGeometry.dispose();
      particlesRef.current = null;
      coreRef.current = null;
    };
  }, [nodeCount, connectionCount, particleCount, radius, nodeMaterial, particleMaterial, coreMaterial, coreGlowMaterial, connectionMaterial]);

  useEffect(() => {
    return () => {
      nodeMaterial.dispose();
      particleMaterial.dispose();
      coreMaterial.dispose();
      coreGlowMaterial.dispose();
      connectionMaterial.dispose();
    };
  }, [nodeMaterial, particleMaterial, coreMaterial, coreGlowMaterial, connectionMaterial]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetAccent = isDarkRef.current ? darkAccent : lightAccent;

    nodeMaterial.color.lerp(targetAccent, alpha);
    particleMaterial.color.lerp(targetAccent, alpha);
    coreMaterial.emissive.lerp(targetAccent, alpha);
    coreGlowMaterial.color.lerp(targetAccent, alpha);
    connectionMaterial.color.lerp(targetAccent, alpha);

    // Animate nodes pulsing
    if (groupRef.current?.children[0]) {
      const sizes = groupRef.current.children[0].geometry.attributes.size.array;
      const phases = groupRef.current.children[0].geometry.attributes.phase.array;

      for (let i = 0; i < sizes.length; i++) {
        const baseSize = 0.06 + (i % 3) * 0.02;
        sizes[i] = baseSize + Math.sin(time * 2 + phases[i]) * 0.02;
      }
      groupRef.current.children[0].geometry.attributes.size.needsUpdate = true;

      // Rotate entire network slowly
      groupRef.current.rotation.y += dt * 0.04;
      groupRef.current.rotation.x = Math.sin(time * 0.25) * 0.08;
    }

    // Particles flow around [0, 0, 0]
    if (particlesRef.current?.mesh) {
      const positions = particlesRef.current.positions;
      const velocities = particlesRef.current.velocities;

      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3] += velocities[i].x * dt;
        positions[i * 3 + 1] += velocities[i].y * dt;
        positions[i * 3 + 2] += velocities[i].z * dt;

        const distToCore = Math.sqrt(
          positions[i * 3] ** 2 +
          positions[i * 3 + 1] ** 2 +
          positions[i * 3 + 2] ** 2
        );

        if (distToCore < 1.8 || distToCore > radius * 1.4) {
          const r = radius * (0.45 + Math.random() * 0.5);
          const phi = Math.acos(2 * Math.random() - 1);
          const theta = Math.random() * Math.PI * 2;

          positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
          positions[i * 3 + 2] = r * Math.cos(phi);
        }
      }
      particlesRef.current.mesh.geometry.attributes.position.needsUpdate = true;
    }

    // Core animation
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.18;
      coreRef.current.rotation.x += dt * 0.09;
      coreRef.current.scale.setScalar(Math.sin(time * 2) * 0.08 + 0.96);
      coreRef.current.material.emissiveIntensity = 0.35 + Math.sin(time * 1.5) * 0.25;

      if (coreRef.current.userData.glow) {
        coreRef.current.userData.glow.scale.setScalar(Math.sin(time * 2) * 0.08 + 0.96);
      }
    }

    // Subtle depth shift within chapter bounds
    if (groupRef.current) {
      const targetZ = -(p - 0.5) * 3.0;
      groupRef.current.position.z += (targetZ - groupRef.current.position.z) * Math.min(dt * 3, 1);
    }
  });

  return <group ref={groupRef} />;
}

export default NeuralNetwork;