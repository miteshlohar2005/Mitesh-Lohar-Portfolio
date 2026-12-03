import React, { useRef, useMemo, useEffect, forwardRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, BoxGeometry, CylinderGeometry, RingGeometry, MeshStandardMaterial, MeshPhysicalMaterial, DoubleSide, Clock } from 'three';

const NOTEBOOK_TEXTS = [
  'Backend Developer',
  'Full Stack Developer',
  'Aspiring AI Engineer',
  'Hackathon Winner',
  'Problem Solver',
];

const Notebook = forwardRef(({
  progress = 0,
  autoFlip = true,
  flipInterval = 3000,
  position = [0, 0, 0],
  rotation = [-0.15, 0.2, 0],
  scale = 1,
}, ref) => {
  const groupRef = useRef();
  const pagesRef = useRef([]);
  const ringsRef = useRef([]);
  const coverRef = useRef();
  const backCoverRef = useRef();
  const currentPageRef = useRef(0);
  const isFlippingRef = useRef(false);
  const flipProgressRef = useRef(0);
  const clock = useMemo(() => new Clock(), []);

  const pageCount = NOTEBOOK_TEXTS.length;
  const pageThickness = 0.008;
  const coverThickness = 0.04;
  const width = 2.4;
  const height = 3.2;
  const depth = coverThickness * 2 + pageCount * pageThickness;

  // Materials
  const coverMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: 0x1a1a1a,
    roughness: 0.85,
    metalness: 0.05,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
  }), []);

  const pageMaterial = useMemo(() => new MeshPhysicalMaterial({
    color: 0xfafaf8,
    roughness: 0.95,
    metalness: 0,
    side: DoubleSide,
    transparent: true,
    opacity: 0.99,
    depthWrite: false,
  }), []);

  const ringMaterial = useMemo(() => new MeshStandardMaterial({
    color: 0xC5C5C5,
    metalness: 0.8,
    roughness: 0.2,
  }), []);

  const textMaterial = useMemo(() => new MeshStandardMaterial({
    color: 0x151515,
    transparent: true,
    depthWrite: false,
  }), []);

  // Create page geometries
  const pageGeometry = useMemo(() => new BoxGeometry(width, height, pageThickness), []);
  const coverGeometry = useMemo(() => new BoxGeometry(width + 0.04, height + 0.04, coverThickness), []);
  const ringGeometry = useMemo(() => new CylinderGeometry(0.025, 0.025, height + 0.08, 16), []);
  const ringHoleGeometry = useMemo(() => new RingGeometry(0.025, 0.035, 16), []);

  // Initialize pages
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    const created = [];
    pagesRef.current = [];
    ringsRef.current = [];
    const addChild = (obj) => {
      created.push(obj);
      group.add(obj);
    };

    // Create pages
    for (let i = 0; i < pageCount; i++) {
      const page = new Mesh(pageGeometry, pageMaterial.clone());
      page.castShadow = true;
      page.receiveShadow = true;
      page.userData.index = i;
      pagesRef.current[i] = page;
      addChild(page);
    }

    // Create covers
    const frontCover = new Mesh(coverGeometry, coverMaterial.clone());
    frontCover.castShadow = true;
    frontCover.receiveShadow = true;
    frontCover.position.z = depth / 2 - coverThickness / 2;
    coverRef.current = frontCover;
    addChild(frontCover);

    const backCover = new Mesh(coverGeometry, coverMaterial.clone());
    backCover.castShadow = true;
    backCover.receiveShadow = true;
    backCover.position.z = -depth / 2 + coverThickness / 2;
    backCoverRef.current = backCover;
    addChild(backCover);

    // Create spiral rings
    const ringCount = 12;
    for (let i = 0; i < ringCount; i++) {
      const y = -height / 2 + 0.15 + (i / (ringCount - 1)) * (height - 0.3);
      const ring = new Mesh(ringGeometry, ringMaterial);
      ring.position.set(-width / 2 - 0.02, y, 0);
      ring.rotation.z = Math.PI / 2;
      ring.castShadow = true;
      ringsRef.current.push(ring);
      addChild(ring);

      // Ring holes on covers
      const frontHole = new Mesh(ringHoleGeometry, ringMaterial);
      frontHole.position.set(-width / 2 - 0.04, y, depth / 2 - coverThickness / 2 + 0.001);
      frontHole.rotation.z = Math.PI / 2;
      addChild(frontHole);

      const backHole = new Mesh(ringHoleGeometry, ringMaterial);
      backHole.position.set(-width / 2 - 0.04, y, -depth / 2 + coverThickness / 2 - 0.001);
      backHole.rotation.z = Math.PI / 2;
      addChild(backHole);
    }

    return () => {
      created.forEach((obj) => group.remove(obj));
      pagesRef.current = [];
      ringsRef.current = [];
    };
  }, [pageGeometry, coverGeometry, ringGeometry, ringHoleGeometry, coverMaterial, pageMaterial, ringMaterial, width, height, depth, pageCount, pageThickness, coverThickness]);

  const triggerFlip = () => {
    if (isFlippingRef.current) return;
    isFlippingRef.current = true;
    flipProgressRef.current = 0;
    currentPageRef.current = (currentPageRef.current + 1) % pageCount;
  };

  // Auto-flip animation
  useEffect(() => {
    if (!autoFlip) return;

    const timer = setInterval(() => {
      if (!isFlippingRef.current) {
        triggerFlip();
      }
    }, flipInterval);

    return () => clearInterval(timer);
  }, [autoFlip, flipInterval, pageCount]);

  // Animate page flip
  useFrame((state, delta) => {
    if (isFlippingRef.current) {
      flipProgressRef.current += delta * 2.5; // Flip speed

      if (flipProgressRef.current >= 1) {
        flipProgressRef.current = 1;
        isFlippingRef.current = false;
      }

      const progress = flipProgressRef.current;
      const easedProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic

      // Animate current page flipping
      const currentIndex = (currentPageRef.current - 1 + pageCount) % pageCount;
      const page = pagesRef.current[currentIndex];
      if (page) {
        const zOffset = (currentIndex - pageCount / 2 + 0.5) * pageThickness;
        page.position.z = zOffset;
        page.rotation.y = -Math.PI * easedProgress;

        // Page moves forward as it flips
        if (progress < 0.5) {
          page.position.x = -width / 2 * Math.sin(Math.PI * progress * 2);
        } else {
          page.position.x = width / 2 * Math.sin(Math.PI * (progress - 0.5) * 2);
        }
      }

      // Next page appears
      const nextPage = pagesRef.current[currentPageRef.current];
      if (nextPage && progress > 0.5) {
        const zOffset = (currentPageRef.current - pageCount / 2 + 0.5) * pageThickness;
        nextPage.position.z = zOffset;
        nextPage.rotation.y = -Math.PI * (1 - easedProgress);
      }
    }

    // Subtle floating animation
    const time = clock.getElapsedTime();
    if (groupRef.current && !isFlippingRef.current) {
      groupRef.current.rotation.x = Math.sin(time * 0.5) * 0.02;
      groupRef.current.rotation.z = Math.cos(time * 0.7) * 0.015;
      groupRef.current.position.y = Math.sin(time * 0.8) * 0.03;
    }
  });

  // Scroll-controlled flip
  useEffect(() => {
    if (progress > 0.1 && progress < 0.9) {
      const targetPage = Math.floor(progress * pageCount);
      if (targetPage !== currentPageRef.current && !isFlippingRef.current) {
        currentPageRef.current = targetPage;
      }
    }
  }, [progress, pageCount]);

  return (
    <group position={position} rotation={rotation} scale={scale} ref={ref}>
      <group ref={groupRef}>
        {/* Pages are rendered by useEffect */}
      </group>
    </group>
  );
});

export { Notebook };