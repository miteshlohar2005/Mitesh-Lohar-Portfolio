import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Group,
  Mesh,
  BoxGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  LineSegments,
  LineBasicMaterial,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Clock,
  Color,
} from 'three';
import { experience } from '../data/experience';
import { createAmbientParticles } from '../three/geometries/proceduralGeometries';
import {
  graphiteMaterial,
  brushedTitaniumMaterial,
  electricLimeMaterial,
  smokedGlassMaterial,
} from '../three/materials/premiumMaterials';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Chapter 5: Experience — Career Journey
 * 3D vertical timeline spine, glowing milestone nodes, smoked-glass architectural panels,
 * connected geometric struts, and subtle particles.
 */
export function CareerScene({ progress = 0, progressRef, chapterFloatRef, quality = 'high', theme = 'dark', index = 4 }) {
  const groupRef = useRef();
  const milestonesRef = useRef([]);
  const spineRef = useRef();
  const particlesRef = useRef();
  const clock = useMemo(() => new Clock(), []);
  const { size } = useThree();
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const darkAccent = useMemo(() => new Color('#C6F432'), []);
  const lightAccent = useMemo(() => new Color('#476500'), []);

  const aspect = size.width / Math.max(1, size.height);
  const spread = Math.min(1.15, Math.max(0.55, aspect * 0.68));
  const worldCenter = CHAPTER_WORLD_CENTERS[4];

  const panelMaterial = useMemo(() => graphiteMaterial(), []);
  const glassMaterial = useMemo(() => smokedGlassMaterial(), []);
  const accentMaterial = useMemo(() => electricLimeMaterial(), []);
  const spineMaterial = useMemo(() => brushedTitaniumMaterial(), []);

  const lineMaterial = useMemo(() => new LineBasicMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    transparent: true,
    opacity: 0.35,
  }), []);

  const particleMaterial = useMemo(() => new PointsMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    size: 0.025,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.45,
    blending: AdditiveBlending,
    depthWrite: false,
  }), []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const created = [];
    const disposableGeometries = [];
    const disposableMaterials = [];
    milestonesRef.current = [];

    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    const spineHeight = experience.length * 2.2;
    const spineGeo = new CylinderGeometry(0.035, 0.035, spineHeight, 12);
    const panelGeo = new BoxGeometry(1.9, 1.15, 0.08);
    const markerGeo = new IcosahedronGeometry(0.22, 1);
    const strutVerts = [];
    disposableGeometries.push(spineGeo, panelGeo, markerGeo);

    const spine = new Mesh(spineGeo, spineMaterial);
    spine.position.set(-2.9 * spread, 0, -1);
    spineRef.current = spine;
    addChild(spine);

    experience.forEach((_, i) => {
      const y = (i - (experience.length - 1) / 2) * 1.9;
      const side = i % 2 === 0 ? -1 : 1;
      const nodeGroup = new Group();
      const x = side * 2.6 * spread;
      const z = -i * 1.1 + 1.5;

      nodeGroup.position.set(x, y * 0.45, z);

      const pMat = glassMaterial.clone();
      const mMat = accentMaterial.clone();
      const sMat = panelMaterial.clone();
      disposableMaterials.push(pMat, mMat, sMat);

      const glassPanel = new Mesh(panelGeo, pMat);
      const frame = new Mesh(new BoxGeometry(1.96, 1.2, 0.04), sMat);
      frame.position.z = -0.05;
      disposableGeometries.push(frame.geometry);

      const marker = new Mesh(markerGeo, mMat);
      marker.position.set(-side * 1.15, 0, 0.1);

      nodeGroup.add(frame, glassPanel, marker);
      nodeGroup.userData = { initialY: y * 0.45, side, index: i };
      milestonesRef.current.push(nodeGroup);
      addChild(nodeGroup);

      strutVerts.push(-2.9 * spread, y * 0.45, -1, x, y * 0.45, z);
    });

    const strutGeo = new BufferGeometry();
    strutGeo.setAttribute('position', new Float32BufferAttribute(strutVerts, 3));
    disposableGeometries.push(strutGeo);
    addChild(new LineSegments(strutGeo, lineMaterial));

    const particleCount = quality === 'high' ? 180 : quality === 'medium' ? 90 : 40;
    const { geometry: particleGeometry, velocities, bounds, center } = createAmbientParticles(
      particleCount,
      { x: 22, y: 14, z: 18 },
      { x: 0, y: 0, z: -1 }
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
      milestonesRef.current = [];
    };
  }, [quality, spread, panelMaterial, glassMaterial, accentMaterial, spineMaterial, lineMaterial, particleMaterial]);

  useFrame((_, delta) => {
    if (chapterFloatRef && Math.abs(index - chapterFloatRef.current) > 1.85) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetAccent = isDarkRef.current ? darkAccent : lightAccent;
    lineMaterial.color.lerp(targetAccent, alpha);
    particleMaterial.color.lerp(targetAccent, alpha);

    if (groupRef.current) {
      groupRef.current.rotation.y = (p - 0.5) * 0.2;
    }

    milestonesRef.current.forEach((node, i) => {
      const { initialY, side } = node.userData;
      node.position.y = initialY + Math.sin(time * 0.8 + i) * 0.12;
      node.rotation.y = side * -0.2 + Math.sin(time * 0.4 + i) * 0.06;
      const marker = node.children[2];
      if (marker) {
        marker.rotation.y += dt * 0.6;
        marker.rotation.x += dt * 0.3;
      }
    });

    if (spineRef.current) {
      spineRef.current.rotation.y += dt * 0.15;
    }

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

export default CareerScene;
