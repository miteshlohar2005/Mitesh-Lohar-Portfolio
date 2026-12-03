import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Group,
  Mesh,
  BoxGeometry,
  CylinderGeometry,
  OctahedronGeometry,
  SphereGeometry,
  InstancedMesh,
  Object3D,
  GridHelper,
  BufferGeometry,
  Float32BufferAttribute,
  LineSegments,
  LineBasicMaterial,
  Points,
  PointsMaterial,
  AdditiveBlending,
  Vector3,
  Clock,
  Color,
} from 'three';
import { Laptop } from '../models/Laptop';
import { createAmbientParticles } from '../three/geometries/proceduralGeometries';
import {
  deepCarbonMaterial,
  graphiteMaterial,
  brushedTitaniumMaterial,
  electricLimeMaterial,
} from '../three/materials/premiumMaterials';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Chapter 2: Workspace — Engineering Environment
 * Floating server modules, rotating database cylinders, abstract Laptop workstation,
 * animated API circuit lines, instanced moving data packets, tech octahedra,
 * and a subtle holographic wireframe grid (no grey floor slab).
 */
export function WorkspaceScene({ progress = 0, progressRef, chapterFloatRef, quality = 'high', theme = 'dark', index = 1 }) {
  const groupRef = useRef();
  const serverNodesRef = useRef([]);
  const dbStacksRef = useRef([]);
  const techNodesRef = useRef([]);
  const dataLinesRef = useRef();
  const packetsMeshRef = useRef();
  const packetPathsRef = useRef([]);
  const particlesRef = useRef();
  const dummyObj = useMemo(() => new Object3D(), []);
  const tempVec = useMemo(() => new Vector3(), []);
  const gridRef = useRef();
  const clock = useMemo(() => new Clock(), []);
  const { size } = useThree();
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';
  const darkAccent = useMemo(() => new Color('#C6F432'), []);
  const lightAccent = useMemo(() => new Color('#476500'), []);
  const darkGridTint = useMemo(() => new Color('#b4c878'), []);
  const lightGridTint = useMemo(() => new Color('#7e8568'), []);

  const aspect = size.width / Math.max(1, size.height);
  const spread = Math.min(1.15, Math.max(0.55, aspect * 0.68));
  const worldCenter = CHAPTER_WORLD_CENTERS[1];

  const moduleMaterial = useMemo(() => deepCarbonMaterial(), []);
  const rackMaterial = useMemo(() => graphiteMaterial(), []);
  const chromeMaterial = useMemo(() => brushedTitaniumMaterial(), []);
  const accentMaterial = useMemo(() => electricLimeMaterial(), []);

  const lineMaterial = useMemo(() => new LineBasicMaterial({
    color: isDarkRef.current ? '#C6F432' : '#476500',
    transparent: true,
    opacity: 0.3,
    blending: AdditiveBlending,
    depthWrite: false,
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
    serverNodesRef.current = [];
    dbStacksRef.current = [];
    techNodesRef.current = [];
    packetPathsRef.current = [];

    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    // Subtle holographic engineering wireframe grid (transparent lines, no solid grey polygon)
    const grid = new GridHelper(24, 24, '#ffffff', '#60646c');
    grid.position.set(0, -2.8, 0);
    if (Array.isArray(grid.material)) {
      grid.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.22;
        m.color.copy(isDarkRef.current ? darkGridTint : lightGridTint);
        disposableMaterials.push(m);
      });
    } else {
      grid.material.transparent = true;
      grid.material.opacity = 0.22;
      grid.material.color.copy(isDarkRef.current ? darkGridTint : lightGridTint);
      disposableMaterials.push(grid.material);
    }
    disposableGeometries.push(grid.geometry);
    gridRef.current = grid;
    addChild(grid);

    const serverBoxGeo = new BoxGeometry(0.95, 0.22, 0.62);
    const serverStripGeo = new BoxGeometry(0.78, 0.025, 0.02);
    const dbDiscGeo = new CylinderGeometry(0.38, 0.38, 0.12, 24);
    const techGeo = new OctahedronGeometry(0.24, 0);
    const packetGeo = new SphereGeometry(0.055, 8, 8);
    disposableGeometries.push(serverBoxGeo, serverStripGeo, dbDiscGeo, techGeo, packetGeo);

    // Floating server modules
    const serverPositions = [
      [-4.2 * spread, 1.15, 0.4],
      [-4.6 * spread, -0.45, -0.8],
      [4.2 * spread, 1.25, 0.3],
      [4.6 * spread, -0.5, -0.9],
    ];

    const nodeEndpoints = [];
    serverPositions.forEach((pos, idx) => {
      const rack = new Group();
      rack.position.set(...pos);

      for (let tier = 0; tier < 3; tier++) {
        const bodyMat = moduleMaterial.clone();
        const stripMat = tier === 1 ? accentMaterial.clone() : chromeMaterial.clone();
        disposableMaterials.push(bodyMat, stripMat);

        const body = new Mesh(serverBoxGeo, bodyMat);
        body.position.y = (tier - 1) * 0.28;
        rack.add(body);

        const strip = new Mesh(serverStripGeo, stripMat);
        strip.position.set(0, (tier - 1) * 0.28, 0.32);
        rack.add(strip);
      }

      rack.userData = { initialY: pos[1], phase: idx * 1.1 };
      serverNodesRef.current.push(rack);
      nodeEndpoints.push(new Vector3(...pos));
      addChild(rack);
    });

    // Rotating database structures
    const dbPositions = [
      [-3.1 * spread, -1.6, -1.6],
      [3.2 * spread, -1.5, -1.6],
    ];
    dbPositions.forEach((pos, idx) => {
      const dbGroup = new Group();
      dbGroup.position.set(...pos);
      for (let i = 0; i < 4; i++) {
        const mat = i === 3 ? accentMaterial.clone() : rackMaterial.clone();
        disposableMaterials.push(mat);
        const disc = new Mesh(dbDiscGeo, mat);
        disc.position.y = i * 0.16;
        dbGroup.add(disc);
      }
      dbGroup.userData = { initialY: pos[1], phase: idx * 1.7 + 0.5 };
      dbStacksRef.current.push(dbGroup);
      nodeEndpoints.push(new Vector3(...pos));
      addChild(dbGroup);
    });

    // Floating technology octahedra
    const techPositions = [
      [-2.5 * spread, 1.9, -1.8],
      [2.6 * spread, 1.8, -1.7],
    ];
    techPositions.forEach((pos, idx) => {
      const mat = accentMaterial.clone();
      mat.wireframe = true;
      disposableMaterials.push(mat);
      const node = new Mesh(techGeo, mat);
      node.position.set(...pos);
      node.userData = { initialY: pos[1], phase: idx * 2.1 };
      techNodesRef.current.push(node);
      addChild(node);
    });

    // Animated API connection lines between nodes and central hub
    const hub = new Vector3(0, -0.5, -0.5);
    const lineVerts = [];
    nodeEndpoints.forEach((ep, i) => {
      lineVerts.push(ep.x, ep.y, ep.z, hub.x, hub.y, hub.z);
      // 3 data packets per API line
      for (let k = 0; k < 3; k++) {
        packetPathsRef.current.push({
          from: ep.clone(),
          to: hub.clone(),
          t: (k / 3 + i * 0.13) % 1,
          speed: 0.35 + (i % 3) * 0.1,
        });
      }
    });
    const lineGeo = new BufferGeometry();
    lineGeo.setAttribute('position', new Float32BufferAttribute(lineVerts, 3));
    disposableGeometries.push(lineGeo);

    const lines = new LineSegments(lineGeo, lineMaterial);
    dataLinesRef.current = lines;
    addChild(lines);

    // Instanced moving data packets along API connections
    const packetMat = accentMaterial.clone();
    disposableMaterials.push(packetMat);
    const packetsMesh = new InstancedMesh(packetGeo, packetMat, packetPathsRef.current.length);
    packetsMesh.frustumCulled = false;
    packetsMeshRef.current = packetsMesh;
    addChild(packetsMesh);

    // Ambient engineering particles
    const particleCount = quality === 'high' ? 180 : quality === 'medium' ? 90 : 40;
    const { geometry: particleGeometry, velocities, bounds, center } = createAmbientParticles(
      particleCount,
      { x: 24, y: 12, z: 16 },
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
      serverNodesRef.current = [];
      dbStacksRef.current = [];
      techNodesRef.current = [];
      packetPathsRef.current = [];
      gridRef.current = null;
    };
  }, [quality, spread, moduleMaterial, rackMaterial, chromeMaterial, accentMaterial, lineMaterial, particleMaterial, darkGridTint, lightGridTint]);

  useFrame((_, delta) => {
    if (chapterFloatRef && Math.abs(index - chapterFloatRef.current) > 1.85) return;
    const dt = Math.min(delta, 0.05);
    const time = clock.getElapsedTime();
    const p = progressRef?.current?.[index] ?? progress;
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetAccent = isDarkRef.current ? darkAccent : lightAccent;
    lineMaterial.color.lerp(targetAccent, alpha);
    particleMaterial.color.lerp(targetAccent, alpha);
    if (gridRef.current?.material) {
      const mats = Array.isArray(gridRef.current.material) ? gridRef.current.material : [gridRef.current.material];
      mats.forEach((m) => m.color.lerp(isDarkRef.current ? darkGridTint : lightGridTint, alpha));
    }

    if (groupRef.current) {
      groupRef.current.rotation.y = (p - 0.5) * 0.2;
    }

    serverNodesRef.current.forEach((rack) => {
      const { initialY, phase } = rack.userData;
      rack.position.y = initialY + Math.sin(time * 0.9 + phase) * 0.14;
      rack.rotation.y = Math.sin(time * 0.4 + phase) * 0.16;
    });

    dbStacksRef.current.forEach((db) => {
      const { initialY, phase } = db.userData;
      db.position.y = initialY + Math.cos(time * 0.8 + phase) * 0.12;
      db.rotation.y += dt * 0.25;
    });

    techNodesRef.current.forEach((node) => {
      const { initialY, phase } = node.userData;
      node.position.y = initialY + Math.sin(time * 1.1 + phase) * 0.15;
      node.rotation.x += dt * 0.4;
      node.rotation.y += dt * 0.5;
    });

    // Update instanced moving data packets along API paths
    if (packetsMeshRef.current && packetPathsRef.current.length > 0) {
      packetPathsRef.current.forEach((pkt, i) => {
        pkt.t = (pkt.t + dt * pkt.speed) % 1;
        tempVec.lerpVectors(pkt.from, pkt.to, pkt.t);
        dummyObj.position.copy(tempVec);
        const s = Math.sin(pkt.t * Math.PI) * 0.9 + 0.35;
        dummyObj.scale.setScalar(s);
        dummyObj.updateMatrix();
        packetsMeshRef.current.setMatrixAt(i, dummyObj.matrix);
      });
      packetsMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (dataLinesRef.current) {
      dataLinesRef.current.material.opacity = 0.22 + Math.sin(time * 2.2) * 0.08;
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

  return (
    <group ref={groupRef} position={worldCenter}>
      <Laptop progress={progress} progressRef={progressRef} index={index} position={[0, -1.65, -0.5]} />
    </group>
  );
}

export default WorkspaceScene;
