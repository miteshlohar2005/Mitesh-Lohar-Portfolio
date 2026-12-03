import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, PlaneGeometry, BoxGeometry, MeshStandardMaterial, MeshPhysicalMaterial, Clock, MathUtils } from 'three';
import { graphiteMaterial, brushedTitaniumMaterial, electricLimeMaterial, smokedGlassMaterial } from '../three/materials/premiumMaterials';

export function ProjectScreen({ project, index, progress = 0, quality = 'high', theme = 'light', onClick }) {
  const groupRef = useRef();
  const screenRef = useRef();
  const frameRef = useRef();
  const hoverRef = useRef(false);
  const clock = useMemo(() => new Clock(), []);
  const isDark = theme === 'dark';

  const isActive = progress > 0.5;

  // Dimensions
  const screenWidth = 2.8;
  const screenHeight = 2.2;
  const frameDepth = 0.08;
  const spacing = 5;

  // Materials
  const frameMaterial = useMemo(() => graphiteMaterial(), []);
  const screenMaterial = useMemo(() => smokedGlassMaterial(), []);
  const contentMaterial = useMemo(() => new MeshStandardMaterial({
    color: isDark ? '#0a0a0a' : '#f0f0f0',
    roughness: 0.9,
    metalness: 0,
    transparent: true,
    opacity: 0.95,
  }), [isDark]);

  const accentMaterial = useMemo(() => electricLimeMaterial(), []);
  const tagMaterial = useMemo(() => new MeshStandardMaterial({
    color: isDark ? '#1a1a1a' : '#e7e7e2',
    roughness: 0.8,
    metalness: 0.1,
    transparent: true,
    opacity: 0.9,
  }), [isDark]);
  const buttonMaterial = useMemo(() => electricLimeMaterial(), []);

  // Geometries
  const screenGeometry = useMemo(() => new PlaneGeometry(screenWidth, screenHeight), []);
  const frameGeometry = useMemo(() => new BoxGeometry(screenWidth + 0.1, screenHeight + 0.1, frameDepth), []);
  const contentGeometry = useMemo(() => new PlaneGeometry(screenWidth - 0.2, screenHeight - 0.2), []);
  const tagGeometry = useMemo(() => new BoxGeometry(1.2, 0.25, 0.02), []);
  const buttonGeometry = useMemo(() => new BoxGeometry(1.5, 0.4, 0.02), []);

  // Initialize
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const created = [];
    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    // Position based on index
    group.position.x = index * spacing;

    // Frame
    const frame = new Mesh(frameGeometry, frameMaterial.clone());
    frame.position.z = -frameDepth / 2;
    frame.castShadow = true;
    frame.receiveShadow = true;
    frameRef.current = frame;
    addChild(frame);

    // Screen
    const screen = new Mesh(screenGeometry, screenMaterial.clone());
    screen.position.z = 0.001;
    screen.castShadow = true;
    screen.receiveShadow = true;
    screenRef.current = screen;
    addChild(screen);

    // Content (project thumbnail placeholder)
    const content = new Mesh(contentGeometry, contentMaterial.clone());
    content.position.z = 0.002;
    addChild(content);

    // Project number
    const numberBar = new Mesh(
      new PlaneGeometry(screenWidth - 0.2, 0.35),
      new MeshStandardMaterial({
        color: isDark ? '#101012' : '#e7e7e2',
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      })
    );
    numberBar.position.set(0, screenHeight / 2 - 0.175, 0.003);
    addChild(numberBar);

    // Tech tags
    const tags = project.techStack?.slice(0, 4) || [];
    tags.forEach((tech, i) => {
      const tag = new Mesh(tagGeometry, tagMaterial.clone());
      tag.position.set(
        -screenWidth / 2 + 0.8 + i * 0.85,
        -screenHeight / 2 + 0.2,
        0.004
      );
      addChild(tag);
    });

    // View button
    const button = new Mesh(buttonGeometry, buttonMaterial.clone());
    button.position.set(0, -screenHeight / 2 + 0.25, 0.004);
    button.userData.isButton = true;
    addChild(button);

    return () => {
      created.forEach((obj) => group.remove(obj));
    };
  }, [
    index, spacing, frameGeometry, screenGeometry, contentGeometry, tagGeometry, buttonGeometry,
    frameMaterial, screenMaterial, contentMaterial, accentMaterial, tagMaterial, buttonMaterial,
    project, isDark
  ]);

  // Animation
  useFrame((state, delta) => {
    const time = clock.getElapsedTime();

    if (groupRef.current) {
      // Entrance animation
      const entranceProgress = Math.min(progress * 2, 1);
      const easedEntrance = 1 - Math.pow(1 - entranceProgress, 3);

      groupRef.current.position.y = (1 - easedEntrance) * 2;
      groupRef.current.rotation.y = (1 - easedEntrance) * 0.3;
      groupRef.current.scale.setScalar(0.5 + easedEntrance * 0.5);

      // Hover animation
      if (hoverRef.current) {
        groupRef.current.position.z = MathUtils.lerp(groupRef.current.position.z, 0.5, Math.min(delta * 10, 1));
        groupRef.current.rotation.x = MathUtils.lerp(groupRef.current.rotation.x, -0.05, Math.min(delta * 10, 1));
        groupRef.current.rotation.y = MathUtils.lerp(groupRef.current.rotation.y, 0.05, Math.min(delta * 10, 1));
      } else {
        groupRef.current.position.z = MathUtils.lerp(groupRef.current.position.z, 0, Math.min(delta * 10, 1));
        groupRef.current.rotation.x = MathUtils.lerp(groupRef.current.rotation.x, 0, Math.min(delta * 10, 1));
        groupRef.current.rotation.y = MathUtils.lerp(groupRef.current.rotation.y, 0, Math.min(delta * 10, 1));
      }

      // Subtle floating when active
      if (isActive) {
        groupRef.current.position.y += Math.sin(time * 0.8 + index) * 0.02;
      }
    }

    // Frame glow pulse
    if (frameRef.current && hoverRef.current) {
      frameRef.current.material.emissiveIntensity = Math.sin(time * 4) * 0.1 + 0.2;
      frameRef.current.material.emissive.setHex(isDark ? 0xC6F432 : 0x476500);
    } else if (frameRef.current) {
      frameRef.current.material.emissiveIntensity = 0;
    }
  });

  // Handle interactions
  const handlePointerOver = () => { hoverRef.current = true; };
  const handlePointerOut = () => { hoverRef.current = false; };
  const handleClick = () => { if (onClick) onClick(project); };

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Meshes created in useEffect */}
    </group>
  );
}

export default ProjectScreen;