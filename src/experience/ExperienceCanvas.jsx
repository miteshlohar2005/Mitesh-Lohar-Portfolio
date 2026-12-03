import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Color, MathUtils } from 'three';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { SceneManager } from './SceneManager';
import { CameraController } from './CameraController';
import { Lighting } from './Lighting';
import { QualityManager } from './QualityManager';
import { UniverseBackdrop } from './UniverseBackdrop';
import { useAdaptiveQuality } from '../hooks/useAdaptiveQuality';

const DARK_BG_COLOR = new Color('#070708');
const LIGHT_BG_COLOR = new Color('#F5F5F0');

function ThemeSceneSync({ theme }) {
  const { scene, gl } = useThree();
  const isDarkRef = useRef(theme === 'dark');
  isDarkRef.current = theme === 'dark';

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-5.2 * dt);
    const targetBg = isDarkRef.current ? DARK_BG_COLOR : LIGHT_BG_COLOR;

    if (scene.background && scene.background.isColor) {
      scene.background.lerp(targetBg, alpha);
    }
    if (scene.fog && scene.fog.color) {
      scene.fog.color.lerp(targetBg, alpha);
    }
    scene.environmentIntensity = MathUtils.lerp(
      scene.environmentIntensity ?? 1.0,
      isDarkRef.current ? 1.0 : 1.15,
      alpha
    );
    gl.toneMappingExposure = MathUtils.lerp(
      gl.toneMappingExposure ?? 1.0,
      isDarkRef.current ? 1.0 : 1.04,
      alpha
    );
  });

  return null;
}

export function ExperienceCanvas({ quality: initialQuality = 'high', theme = 'dark', onLoad }) {
  const isDark = theme === 'dark';
  const initialBgRef = useRef(isDark ? '#070708' : '#F5F5F0');
  const [hasError, setHasError] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  // Shared refs for zero-re-render 60fps scroll/camera sync
  const sectionProgressRef = useRef({ 0: 0.5 });
  const chapterFloatRef = useRef(0);
  const activeChapterRef = useRef(0);

  const { quality, tier, getThreeConfig, getPostProcessingConfig } = useAdaptiveQuality({
    initialTier: initialQuality,
    enableAuto: true,
  });

  const sceneQuality = tier === 'ultra' ? 'high' : tier === 'fallback' ? 'low' : tier;
  const threeConfig = getThreeConfig();
  const postProcessingConfig = getPostProcessingConfig();

  // Pause rendering when browser tab is hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const handleCreated = useCallback(({ gl }) => {
    gl.outputColorSpace = 'srgb';
    gl.toneMapping = 1; // ACESFilmicToneMapping
    gl.toneMappingExposure = 1.0;
    gl.shadowMap.enabled = threeConfig.shadows;
    gl.shadowMap.type = 1; // PCFSoftShadowMap

    // Handle transient WebGL context loss/restore cleanly without breaking experience
    const dom = gl.domElement;
    const onContextLost = (e) => {
      e.preventDefault();
      console.warn('WebGL context lost, waiting for restore.');
      setHasError(true);
    };
    const onContextRestored = () => {
      setHasError(false);
    };
    dom.addEventListener('webglcontextlost', onContextLost, false);
    dom.addEventListener('webglcontextrestored', onContextRestored, false);

    if (onLoad) onLoad();
  }, [threeConfig.shadows, onLoad]);

  // Fallback only when WebGL is truly unsupported or context could not restore
  if (hasError || tier === 'fallback') {
    return <div className="canvas-container canvas-fallback-bg" aria-hidden="true" />;
  }

  return (
    <div className="canvas-container" role="img" aria-label="Immersive 3D portfolio experience">
      <Canvas
        frameloop={isTabVisible ? 'always' : 'demand'}
        camera={{ position: [0, 0.25, 8.2], fov: 48, near: 0.1, far: 150 }}
        gl={{
          antialias: threeConfig.antialias,
          alpha: true,
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
        shadows={threeConfig.shadows}
        dpr={threeConfig.dpr}
        onCreated={handleCreated}
      >
        <color attach="background" args={[initialBgRef.current]} />
        <fog attach="fog" args={[initialBgRef.current, 20, 62]} />

        <ThemeSceneSync theme={theme} />
        <QualityManager quality={quality} />
        <Lighting quality={sceneQuality} theme={theme} />
        <UniverseBackdrop quality={sceneQuality} theme={theme} />
        <CameraController
          chapterFloatRef={chapterFloatRef}
          activeChapterRef={activeChapterRef}
        />
        <SceneManager
          quality={sceneQuality}
          theme={theme}
          sectionProgressRef={sectionProgressRef}
          chapterFloatRef={chapterFloatRef}
          activeChapterRef={activeChapterRef}
        />

        {postProcessingConfig.enabled && (
          <EffectComposer multisampling={0}>
            {postProcessingConfig.bloom && <Bloom intensity={0.12} mipmapBlur={true} />}
            {postProcessingConfig.vignette && <Vignette eskil={false} darkness={0.12} offset={0.5} />}
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}

export default ExperienceCanvas;
