import React, { Component, useState, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { useScrollProgress } from '../hooks/useScrollProgress';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error(`Scene "${this.props.sceneId}" isolated error:`, error, info);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

import IntroScene from '../scenes/IntroScene';
import WorkspaceScene from '../scenes/WorkspaceScene';
import AIUniverseScene from '../scenes/AIUniverseScene';
import ProjectsScene from '../scenes/ProjectsScene';
import CareerScene from '../scenes/CareerScene';
import AchievementScene from '../scenes/AchievementScene';
import StoryScene from '../scenes/StoryScene';
import ContactScene from '../scenes/ContactScene';

const SCENES = [
  { id: 'intro', component: IntroScene, name: 'The Origin' },
  { id: 'workspace', component: WorkspaceScene, name: 'Engineering Laboratory' },
  { id: 'ai-universe', component: AIUniverseScene, name: 'AI Universe' },
  { id: 'projects', component: ProjectsScene, name: 'Project Exhibition' },
  { id: 'career', component: CareerScene, name: 'Professional Journey' },
  { id: 'achievements', component: AchievementScene, name: 'Hall of Achievements' },
  { id: 'story', component: StoryScene, name: 'The Human Behind the Code' },
  { id: 'contact', component: ContactScene, name: 'The Connection' },
];

/**
 * Wraps each chapter scene so visibility and scale transitions are smoothly
 * reversible in real time via chapterFloatRef without unmounting or losing GPU state.
 */
function ChapterStage({ index, chapterFloatRef, children }) {
  const stageRef = useRef();

  useFrame(() => {
    const group = stageRef.current;
    if (!group) return;
    const floatVal = chapterFloatRef?.current ?? 0;
    const dist = Math.abs(index - floatVal);
    const shouldShow = dist <= 1.75;
    group.visible = shouldShow;

    if (shouldShow) {
      // Smooth symmetric entrance/exit scale envelope across transition corridor
      const weight = 1 - MathUtils.smoothstep(dist, 0.75, 1.75);
      group.scale.setScalar(MathUtils.lerp(0.84, 1.0, weight));
    }
  });

  return <group ref={stageRef}>{children}</group>;
}

/**
 * Scene Manager
 * - Mounts initial scenes first (does not initialize all 8 during the preloader)
 * - Progressively warms and caches remaining scenes once loaded or when scrolled near
 * - Never unmounts visited scenes so bidirectional scrolling (top <-> bottom) is 100% instant and reversible
 */
export function SceneManager({
  quality = 'high',
  theme = 'dark',
  sectionProgressRef,
  chapterFloatRef,
  activeChapterRef,
}) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [mountedSet, setMountedSet] = useState(() => new Set([0, 1]));

  const { getSectionProgress, chapterFloatRef: hookChapterFloatRef } = useScrollProgress({
    sections: SCENES,
  });

  useEffect(() => {
    SCENES.forEach((_, index) => {
      if (sectionProgressRef.current[index] === undefined) {
        sectionProgressRef.current[index] = index === 0 ? 0.5 : 0;
      }
    });
    if (chapterFloatRef) {
      chapterFloatRef.current = hookChapterFloatRef.current ?? 0;
    }

    // Warm remaining chapter scenes cleanly after the opening preloader completes
    const timer = setTimeout(() => {
      setMountedSet(new Set(SCENES.map((_, idx) => idx)));
    }, 3200);
    return () => clearTimeout(timer);
  }, [sectionProgressRef, chapterFloatRef, hookChapterFloatRef]);

  useFrame(() => {
    SCENES.forEach((scene, index) => {
      sectionProgressRef.current[index] = getSectionProgress(scene.id);
    });

    const floatVal = hookChapterFloatRef.current ?? 0;
    if (chapterFloatRef) {
      chapterFloatRef.current = floatVal;
    }

    const nearest = Math.min(SCENES.length - 1, Math.max(0, Math.round(floatVal)));
    if (nearest !== activeChapter) {
      if (activeChapterRef) activeChapterRef.current = nearest;
      setActiveChapter(nearest);

      // Ensure active and adjacent scenes are immediately mounted if jumped via nav/refresh
      setMountedSet((prev) => {
        const needed = [Math.max(0, nearest - 1), nearest, Math.min(SCENES.length - 1, nearest + 1)];
        if (needed.every((idx) => prev.has(idx))) return prev;
        const next = new Set(prev);
        needed.forEach((idx) => next.add(idx));
        return next;
      });
    }
  });

  return (
    <group>
      {SCENES.map(({ id, component: SceneComponent }, index) => {
        if (!mountedSet.has(index)) return null;
        return (
          <SceneErrorBoundary key={id} sceneId={id}>
            <ChapterStage index={index} chapterFloatRef={chapterFloatRef}>
              <SceneComponent
                quality={quality}
                theme={theme}
                progressRef={sectionProgressRef}
                chapterFloatRef={chapterFloatRef}
                progress={sectionProgressRef.current[index] || 0}
                index={index}
              />
            </ChapterStage>
          </SceneErrorBoundary>
        );
      })}
    </group>
  );
}

export default SceneManager;
