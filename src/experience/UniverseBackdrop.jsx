import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  CatmullRomCurve3,
  TubeGeometry,
  TorusGeometry,
  InstancedMesh,
  Object3D,
  Vector3,
  BufferGeometry,
  Float32BufferAttribute,
  PointsMaterial,
  MeshStandardMaterial,
  AdditiveBlending,
  Color,
} from 'three';
import { CHAPTER_WORLD_CENTERS } from '../three/cameras/CinematicCamera';

/**
 * Persistent Continuous Universe Layer
 * Spans the entire 8-chapter -Z journey (from Intro through Contact) in just 3 GPU draw calls:
 * 1. Continuous electric-lime / muted-olive energy spline connecting all chapter worlds
 * 2. Instanced orbital gateway rings positioned along transition corridors
 * 3. Deep parallax space-dust starfield spanning z = +14 to -142
 */
export function UniverseBackdrop({ quality = 'high', theme = 'dark' }) {
  const isDark = theme === 'dark';
  const ringsRef = useRef();
  const pointsRef = useRef();
  const dummy = useMemo(() => new Object3D(), []);

  const splineCurve = useMemo(() => {
    const pts = CHAPTER_WORLD_CENTERS.map(
      ([x, y, z]) => new Vector3(x, y - 2.65, z)
    );
    return new CatmullRomCurve3(pts, false, 'centripetal', 0.5);
  }, []);

  const tubeGeometry = useMemo(() => {
    const tubularSegments = quality === 'low' ? 96 : 180;
    return new TubeGeometry(splineCurve, tubularSegments, 0.018, 6, false);
  }, [splineCurve, quality]);

  const tubeMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: new Color(isDark ? '#C6F432' : '#476500'),
        emissive: new Color(isDark ? '#C6F432' : '#476500'),
        emissiveIntensity: isDark ? 0.55 : 0.25,
        transparent: true,
        opacity: isDark ? 0.28 : 0.22,
        depthWrite: false,
      }),
    [isDark]
  );

  const ringCount = 24;
  const ringGeometry = useMemo(() => new TorusGeometry(5.6, 0.016, 10, 56), []);
  const ringMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: new Color(isDark ? '#6f7785' : '#85887c'),
        metalness: 0.75,
        roughness: 0.35,
        emissive: new Color(isDark ? '#C6F432' : '#476500'),
        emissiveIntensity: 0.08,
        transparent: true,
        opacity: isDark ? 0.24 : 0.18,
        depthWrite: false,
      }),
    [isDark]
  );

  const ringSamples = useMemo(() => {
    const arr = [];
    for (let i = 0; i < ringCount; i++) {
      const u = (i + 0.5) / ringCount;
      const pos = splineCurve.getPointAt(u);
      const tangent = splineCurve.getTangentAt(u).normalize();
      arr.push({ pos, tangent, phase: i * 0.65, speed: (i % 2 === 0 ? 1 : -1) * 0.12 });
    }
    return arr;
  }, [splineCurve]);

  const starData = useMemo(() => {
    const count = quality === 'high' ? 900 : quality === 'medium' ? 500 : 250;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Cluster softly along the spline corridor with broad depth spread
      const u = Math.random();
      const center = splineCurve.getPointAt(u);
      const spreadX = 28;
      const spreadY = 18;
      const spreadZ = 14;
      positions[i * 3] = center.x + (Math.random() - 0.5) * spreadX;
      positions[i * 3 + 1] = center.y + (Math.random() - 0.5) * spreadY;
      positions[i * 3 + 2] = center.z + (Math.random() - 0.5) * spreadZ;
      speeds[i] = 0.08 + Math.random() * 0.18;
    }

    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
    return { geo, speeds, count };
  }, [splineCurve, quality]);

  const starMaterial = useMemo(
    () =>
      new PointsMaterial({
        color: isDark ? '#C6F432' : '#476500',
        size: isDark ? 0.045 : 0.04,
        sizeAttenuation: true,
        transparent: true,
        opacity: isDark ? 0.55 : 0.38,
        blending: isDark ? AdditiveBlending : undefined,
        depthWrite: false,
      }),
    [isDark]
  );

  // Set initial instanced ring matrices once
  useEffect(() => {
    if (!ringsRef.current) return;
    const up = new Vector3(0, 0, 1);
    ringSamples.forEach((s, i) => {
      dummy.position.copy(s.pos);
      dummy.position.y += 2.55;
      dummy.quaternion.setFromUnitVectors(up, s.tangent);
      dummy.scale.setScalar(0.85 + (i % 3) * 0.18);
      dummy.updateMatrix();
      ringsRef.current.setMatrixAt(i, dummy.matrix);
    });
    ringsRef.current.instanceMatrix.needsUpdate = true;
  }, [ringSamples, dummy]);

  // Dispose dynamically generated GPU resources on unmount
  useEffect(() => {
    return () => {
      tubeGeometry.dispose();
      ringGeometry.dispose();
      starData.geo.dispose();
    };
  }, [tubeGeometry, ringGeometry, starData]);

  useEffect(() => {
    return () => {
      tubeMaterial.dispose();
      ringMaterial.dispose();
      starMaterial.dispose();
    };
  }, [tubeMaterial, ringMaterial, starMaterial]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (ringsRef.current) {
      const up = dummy.up;
      ringSamples.forEach((s, i) => {
        dummy.position.set(s.pos.x, s.pos.y + 2.55 + Math.sin(time * 0.5 + s.phase) * 0.18, s.pos.z);
        dummy.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), s.tangent);
        dummy.rotateZ(time * s.speed + s.phase);
        dummy.scale.setScalar(0.85 + (i % 3) * 0.18);
        dummy.updateMatrix();
        ringsRef.current.setMatrixAt(i, dummy.matrix);
      });
      ringsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.z = Math.sin(time * 0.05) * 0.025;
      const posAttr = pointsRef.current.geometry.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < starData.count; i++) {
        arr[i * 3 + 1] += Math.sin(time * 0.6 + i) * dt * starData.speeds[i] * 0.35;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeometry} material={tubeMaterial} frustumCulled={false} />
      <instancedMesh
        ref={ringsRef}
        args={[ringGeometry, ringMaterial, ringCount]}
        frustumCulled={false}
      />
      <points
        ref={pointsRef}
        geometry={starData.geo}
        material={starMaterial}
        frustumCulled={false}
      />
    </group>
  );
}

export default UniverseBackdrop;
