import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { reportFPS } from '../hooks/useAdaptiveQuality';

/**
 * Quality Manager
 * Applies quality settings to the Three.js renderer and measures FPS inside R3F's single useFrame loop
 */
export function QualityManager({ quality = 'high' }) {
  const { gl } = useThree();
  const qualityRef = useRef(quality);
  qualityRef.current = quality;

  useEffect(() => {
    if (!gl) return;
    const q = qualityRef.current;

    if (q && typeof q === 'object') {
      if (q.dpr) {
        gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, ...q.dpr));
      }
      gl.shadowMap.enabled = Boolean(q.shadows);
    } else {
      gl.shadowMap.enabled = q !== 'low';
    }

    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    gl.outputColorSpace = THREE.SRGBColorSpace;
  }, [gl, quality]);

  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const fpsRef = useRef(60);

  useFrame(() => {
    frameCountRef.current++;
    const now = performance.now();
    if (now - lastTimeRef.current >= 1000) {
      const fps = Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current));
      fpsRef.current = fps;
      frameCountRef.current = 0;
      lastTimeRef.current = now;
      reportFPS(fps);

      if (typeof window !== 'undefined') {
        window.__PORTFOLIO_FPS__ = fps;
      }
    }
  });

  return null;
}

export default QualityManager;
