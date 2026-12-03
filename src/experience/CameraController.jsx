import { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, CatmullRomCurve3, MathUtils, Matrix4, Quaternion } from 'three';
import { CHAPTER_CAMERA_WAYPOINTS } from '../three/cameras/CinematicCamera';

/**
 * Scroll-Driven Continuous Spline Camera Controller
 * - Uses CatmullRomCurve3 across all 8 chapters (zero camera jumps)
 * - Quaternion slerp orientation interpolation + pre-allocated math objects
 * - Frame-rate-independent exponential damping (reversible in both directions)
 * - Syncs to initial scroll position immediately on mount (for mid-page refresh)
 */
export function CameraController({ chapterFloatRef, activeChapterRef }) {
  const { camera, size } = useThree();
  const mouseRef = useRef({ x: 0, y: 0 });
  const parallaxEnabledRef = useRef(true);
  const smoothedFloatRef = useRef(null);

  const posCurve = useMemo(() => {
    return new CatmullRomCurve3(
      CHAPTER_CAMERA_WAYPOINTS.map((w) => w.position.clone()),
      false,
      'centripetal',
      0.5
    );
  }, []);

  const targetCurve = useMemo(() => {
    return new CatmullRomCurve3(
      CHAPTER_CAMERA_WAYPOINTS.map((w) => w.target.clone()),
      false,
      'centripetal',
      0.5
    );
  }, []);

  const targetPosVec = useRef(new Vector3(0, 0.25, 8.2));
  const targetLookVec = useRef(new Vector3(0, 0, -1.5));
  const currentLookVec = useRef(new Vector3(0, 0, -1.5));
  const lookMatrix = useRef(new Matrix4());
  const targetQuat = useRef(new Quaternion());
  const upVec = useRef(new Vector3(0, 1, 0));

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      parallaxEnabledRef.current = false;
    }

    const handleMouseMove = (event) => {
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    const handleKeyDown = (event) => {
      if (event.key === 'p' || event.key === 'P') {
        parallaxEnabledRef.current = !parallaxEnabledRef.current;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.12);
    const maxIndex = CHAPTER_CAMERA_WAYPOINTS.length - 1;
    const rawChapter = Math.min(Math.max(chapterFloatRef?.current ?? 0, 0), maxIndex);

    // Snap directly on first frame so browser refreshes mid-page open cleanly in-scene
    if (smoothedFloatRef.current === null) {
      smoothedFloatRef.current = rawChapter;
      const initU = Math.min(Math.max(rawChapter / maxIndex, 0), 1);
      posCurve.getPointAt(initU, targetPosVec.current);
      targetCurve.getPointAt(initU, targetLookVec.current);
      camera.position.copy(targetPosVec.current);
      currentLookVec.current.copy(targetLookVec.current);
      camera.lookAt(currentLookVec.current);
    }

    // Smoothly damp normalized scroll position (strictly bidirectional, tight sync)
    const scrollDamp = 1 - Math.exp(-9.5 * dt);
    smoothedFloatRef.current = MathUtils.lerp(smoothedFloatRef.current, rawChapter, scrollDamp);

    const u = Math.min(Math.max(smoothedFloatRef.current / maxIndex, 0), 1);

    posCurve.getPointAt(u, targetPosVec.current);
    targetCurve.getPointAt(u, targetLookVec.current);

    // Responsive mobile framing: pull camera back subtly + widen FOV on narrow viewports
    const isNarrow = size.width < 768;
    if (isNarrow) {
      targetPosVec.current.z += 2.2;
    }

    // Subtle pointer parallax (desktop)
    if (parallaxEnabledRef.current && !isNarrow) {
      targetPosVec.current.x += mouseRef.current.x * 0.55;
      targetPosVec.current.y += mouseRef.current.y * 0.35;
      targetLookVec.current.x += mouseRef.current.x * 0.2;
      targetLookVec.current.y += mouseRef.current.y * 0.15;
    }

    const posDamp = 1 - Math.exp(-14 * dt);
    const lookDamp = 1 - Math.exp(-15 * dt);
    camera.position.lerp(targetPosVec.current, posDamp);
    currentLookVec.current.lerp(targetLookVec.current, lookDamp);

    lookMatrix.current.lookAt(camera.position, currentLookVec.current, upVec.current);
    targetQuat.current.setFromRotationMatrix(lookMatrix.current);
    camera.quaternion.slerp(targetQuat.current, lookDamp);

    // Interpolate FOV smoothly + widen slightly on narrow mobile viewports
    const lowIdx = Math.floor(smoothedFloatRef.current);
    const highIdx = Math.min(maxIndex, lowIdx + 1);
    const frac = smoothedFloatRef.current - lowIdx;
    const baseFov = MathUtils.lerp(
      CHAPTER_CAMERA_WAYPOINTS[lowIdx].fov,
      CHAPTER_CAMERA_WAYPOINTS[highIdx].fov,
      frac
    );
    const responsiveFov = isNarrow ? baseFov + 8 : baseFov;

    if (Math.abs(camera.fov - responsiveFov) > 0.03) {
      camera.fov = MathUtils.lerp(camera.fov, responsiveFov, 1 - Math.exp(-5 * dt));
      camera.updateProjectionMatrix();
    }

    // Keep activeChapterRef synced with smoothed position
    if (activeChapterRef) {
      activeChapterRef.current = Math.round(smoothedFloatRef.current);
    }
  });

  return null;
}

export default CameraController;
