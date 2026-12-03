import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Group, BoxGeometry, PlaneGeometry, MeshStandardMaterial, MeshPhysicalMaterial } from 'three';

export function Laptop({ progress = 0, progressRef, index = 1, position = [0, 0, 0] }) {
  const groupRef = useRef();
  const baseRef = useRef();
  const lidPivotRef = useRef();
  const screenContentMeshRef = useRef();
  const keyboardRef = useRef();
  const trackpadRef = useRef();
  const hingeRef = useRef();

  // Dimensions
  const baseWidth = 2.8;
  const baseDepth = 1.9;
  const baseHeight = 0.12;
  const lidWidth = 2.8;
  const lidHeight = 1.75;
  const lidThickness = 0.06;
  const screenBorder = 0.08;
  const keySize = 0.065;
  const keyGap = 0.01;

  // Materials
  const chassisMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: 0x1a1a1a,
    roughness: 0.3,
    metalness: 0.7,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
  }), []);

  const keyboardMaterial = useMemo(() => new MeshStandardMaterial({
    color: 0x0d0d0d,
    roughness: 0.9,
    metalness: 0.1,
  }), []);

  const keyMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: 0x1a1a1a,
    roughness: 0.7,
    metalness: 0.1,
    clearcoat: 0.2,
    clearcoatRoughness: 0.3,
  }), []);

  const screenMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: 0x0a1a2a,
    roughness: 0.1,
    metalness: 0.8,
    clearcoat: 1,
    clearcoatRoughness: 0.01,
  }), []);

  const screenContentMaterial = useMemo(() => new MeshStandardMaterial({
    color: 0x0d1f2e,
    roughness: 0.9,
    metalness: 0,
    transparent: true,
    opacity: 0.95,
  }), []);

  const codeMaterial = useMemo(() => new MeshStandardMaterial({
    color: 0xC8F135,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  }), []);

  const trackpadMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: 0x1a1a1a,
    roughness: 0.2,
    metalness: 0.8,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
  }), []);

  const hingeMaterial = useMemo(() => new MeshStandardMaterial({
    color: 0xC5C5C5,
    metalness: 0.9,
    roughness: 0.1,
  }), []);

  // Geometries
  const baseGeometry = useMemo(() => new BoxGeometry(baseWidth, baseHeight, baseDepth), []);
  const lidGeometry = useMemo(() => new BoxGeometry(lidWidth, lidThickness, lidHeight), []);
  const screenGeometry = useMemo(() => new PlaneGeometry(lidWidth - screenBorder * 2, lidHeight - screenBorder * 2), []);
  const screenBorderGeometry = useMemo(() => new BoxGeometry(lidWidth - 0.01, lidThickness + 0.005, lidHeight - 0.01), []);
  const keyGeometry = useMemo(() => new BoxGeometry(keySize, 0.025, keySize), []);
  const trackpadGeometry = useMemo(() => new BoxGeometry(0.45, 0.02, 0.3), []);
  const hingeGeometry = useMemo(() => new BoxGeometry(0.08, 0.04, 0.02), []);
  const codeLineGeometry = useMemo(() => new PlaneGeometry(lidWidth - screenBorder * 2 - 0.1, 0.08), [lidWidth, screenBorder]);

  // Keyboard layout (simplified)
  const keyLayout = useMemo(() => [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
    ['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
    ['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', '\'', 'Enter'],
    ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shift'],
    ['Ctrl', 'Fn', 'Win', 'Alt', 'Space', 'Alt', 'Menu', 'Ctrl'],
  ], []);

  // Initialize meshes with unified hinge pivot so screen and code bars open cleanly with lid
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const created = [];
    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    // Base
    const base = new Mesh(baseGeometry, chassisMaterial);
    base.castShadow = true;
    base.receiveShadow = true;
    baseRef.current = base;
    addChild(base);

    // Hinge
    const hinge = new Mesh(hingeGeometry, hingeMaterial);
    hinge.position.set(0, baseHeight / 2, -baseDepth / 2 + 0.02);
    hinge.castShadow = true;
    hingeRef.current = hinge;
    addChild(hinge);

    // Lid pivot centered on the rear hinge edge
    const lidPivot = new Group();
    lidPivot.position.set(0, baseHeight / 2, -baseDepth / 2);
    lidPivotRef.current = lidPivot;
    addChild(lidPivot);

    // Lid chassis extending from hinge toward +Z when closed (rotates up toward -PI/2)
    const lid = new Mesh(lidGeometry, chassisMaterial);
    lid.position.set(0, lidThickness / 2, lidHeight / 2);
    lid.castShadow = true;
    lid.receiveShadow = true;
    lidPivot.add(lid);

    // Screen bezel
    const borderMesh = new Mesh(screenBorderGeometry, chassisMaterial);
    borderMesh.position.set(0, lidThickness + 0.002, lidHeight / 2);
    lidPivot.add(borderMesh);

    // Screen glass surface (facing down toward keyboard when closed, facing camera when open)
    const screen = new Mesh(screenGeometry, screenMaterial);
    screen.position.set(0, -0.002, lidHeight / 2);
    screen.rotation.x = Math.PI / 2;
    lidPivot.add(screen);

    // Screen glowing backing
    const screenContent = new Mesh(screenGeometry, screenContentMaterial);
    screenContent.position.set(0, -0.004, lidHeight / 2);
    screenContent.rotation.x = Math.PI / 2;
    screenContent.visible = false;
    screenContentMeshRef.current = screenContent;
    lidPivot.add(screenContent);

    // Stylized syntax code bars mounted directly onto the opening lid face
    const codeLinesGroup = new Group();
    codeLinesGroup.position.set(0, -0.006, lidHeight / 2);
    codeLinesGroup.rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const bar = new Mesh(codeLineGeometry, codeMaterial);
      const widthScale = i === 0 || i === 7 ? 0.55 : 0.45 + ((i * 19) % 40) / 100;
      bar.scale.set(widthScale, 0.75, 1);
      bar.position.set(-0.2 + (i % 2) * 0.12, 0.45 - i * 0.13, 0);
      codeLinesGroup.add(bar);
    }
    lidPivot.add(codeLinesGroup);

    // Keyboard keys
    const keyboardGroup = new Group();
    keyLayout.forEach((row, rowIndex) => {
      const rowWidth = row.length * (keySize + keyGap) - keyGap;
      const startX = -rowWidth / 2 + keySize / 2;
      row.forEach((_, keyIndex) => {
        const keyMesh = new Mesh(keyGeometry, keyMaterial);
        keyMesh.position.set(
          startX + keyIndex * (keySize + keyGap),
          baseHeight / 2 + 0.02,
          -baseDepth / 2 + 0.3 + rowIndex * (keySize + keyGap)
        );
        keyboardGroup.add(keyMesh);
      });
    });
    keyboardGroup.position.y = 0;
    keyboardRef.current = keyboardGroup;
    addChild(keyboardGroup);

    // Trackpad
    const trackpad = new Mesh(trackpadGeometry, trackpadMaterial);
    trackpad.position.set(0, baseHeight / 2 + 0.015, -baseDepth / 2 + 1.35);
    trackpadRef.current = trackpad;
    addChild(trackpad);

    return () => {
      created.forEach((obj) => group.remove(obj));
      lidPivotRef.current = null;
      screenContentMeshRef.current = null;
      keyboardRef.current = null;
    };
  }, [
    baseGeometry, lidGeometry, screenGeometry, screenBorderGeometry,
    keyGeometry, trackpadGeometry, hingeGeometry, codeLineGeometry,
    chassisMaterial, keyMaterial, screenMaterial,
    screenContentMaterial, codeMaterial, trackpadMaterial, hingeMaterial,
    baseWidth, baseHeight, baseDepth, lidWidth, lidHeight, lidThickness,
    screenBorder, keySize, keyGap, keyLayout
  ]);

  // Dispose geometries and materials on unmount
  useEffect(() => {
    return () => {
      baseGeometry.dispose();
      lidGeometry.dispose();
      screenGeometry.dispose();
      screenBorderGeometry.dispose();
      keyGeometry.dispose();
      trackpadGeometry.dispose();
      hingeGeometry.dispose();
      codeLineGeometry.dispose();
      chassisMaterial.dispose();
      keyboardMaterial.dispose();
      keyMaterial.dispose();
      screenMaterial.dispose();
      screenContentMaterial.dispose();
      codeMaterial.dispose();
      trackpadMaterial.dispose();
      hingeMaterial.dispose();
    };
  }, [
    baseGeometry, lidGeometry, screenGeometry, screenBorderGeometry,
    keyGeometry, trackpadGeometry, hingeGeometry, codeLineGeometry,
    chassisMaterial, keyboardMaterial, keyMaterial, screenMaterial,
    screenContentMaterial, codeMaterial, trackpadMaterial, hingeMaterial
  ]);

  // Animation
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const p = progressRef?.current?.[index] ?? progress;
    const liveOpen = Math.min(Math.max((p - 0.15) / 0.45, 0.25), 1);
    const liveScreen = Math.min(Math.max((p - 0.25) / 0.35, 0.35), 1);
    const liveCode = Math.min(Math.max((p - 0.35) / 0.35, 0.4), 1);

    // Lid opening animation around hinge pivot
    if (lidPivotRef.current) {
      const targetAngle = -(Math.PI / 1.85) * liveOpen;
      lidPivotRef.current.rotation.x += (targetAngle - lidPivotRef.current.rotation.x) * Math.min(dt * 8, 1);
    }

    // Screen content glow
    if (screenContentMeshRef.current) {
      screenContentMeshRef.current.visible = liveScreen > 0.05;
      screenContentMaterial.opacity = liveScreen * 0.92;
    }

    codeMaterial.opacity = liveCode * (0.75 + Math.sin(time * 2.2) * 0.15);

    // Subtle floating motion
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.7) * 0.03;
      groupRef.current.rotation.z = Math.sin(time * 0.5) * 0.015;
    }

    // Keyboard rim accent
    keyMaterial.emissive.setHex(0xC8F135);
    keyMaterial.emissiveIntensity = (Math.sin(time * 2) * 0.04 + 0.06) * liveCode;
  });

  return (
    <group position={position}>
      <group ref={groupRef} />
    </group>
  );
}