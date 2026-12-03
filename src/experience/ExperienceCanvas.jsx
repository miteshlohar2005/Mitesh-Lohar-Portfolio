import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { SceneManager } from './SceneManager';
import { CameraController } from './CameraController';
import { Lighting } from './Lighting';
import { QualityManager } from './QualityManager';
import { UniverseBackdrop } from './UniverseBackdrop';
import { useAdaptiveQuality } from '../hooks/useAdaptiveQuality';

export function ExperienceCanvas({ quality: initialQuality = 'high', theme = 'dark', onLoad }) {
  const isDark = theme === 'dark';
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

  const bgHex = isDark ? '#070708' : '#F5F5F0';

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
        <color attach="background" args={[bgHex]} />
        <fog attach="fog" args={[bgHex, 26, 86]} />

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
