import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * Scroll progress hook using refs for high-frequency values.
 * Section progress is normalized smoothly:
 *   0.0 = section entering bottom of viewport
 *   0.5 = section centered in viewport
 *   1.0 = section leaving top of viewport
 * Also computes continuous chapterFloat (0 .. N-1) for spline camera traversal.
 */
export function useScrollProgress(options = {}) {
  const {
    sections = [],
    container = typeof document !== 'undefined' ? document.body : null,
  } = options;

  const progressRef = useRef(0);
  const sectionProgressRef = useRef({});
  const chapterFloatRef = useRef(0);
  const velocityRef = useRef(0);
  const directionRef = useRef('down');
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState(sections[0]?.id || null);

  const computeSectionProgress = useCallback(() => {
    const viewportHeight = window.innerHeight || 1;
    const viewportCenter = viewportHeight * 0.5;
    const zones = [];

    sections.forEach((section, index) => {
      const el = document.getElementById(section.id);
      if (el) {
        const rect = el.getBoundingClientRect();
        // 0 when rect.top === viewportHeight, 0.5 when centered, 1 when rect.bottom === 0
        const total = rect.height + viewportHeight;
        const raw = total > 0 ? (viewportHeight - rect.top) / total : 0;
        sectionProgressRef.current[section.id] = Math.max(0, Math.min(1, raw));

        // Account for unequal section heights (e.g. tall Projects / Experience sections):
        // Camera dwells smoothly inside the section stage from entryY to exitY,
        // then traverses cleanly between sections across the gap.
        const pad = Math.min(rect.height * 0.35, viewportHeight * 0.42);
        const startY = index === 0 ? Math.min(viewportCenter, rect.top + pad) : rect.top + pad;
        const endY = Math.max(startY + 1, rect.bottom - pad);
        zones.push({ startY, endY, index });
      } else {
        zones.push({ startY: viewportCenter, endY: viewportCenter + 1, index });
      }
    });

    // Compute authoritative continuous bidirectional chapterFloat (0 .. sections.length - 1)
    if (zones.length > 1) {
      let ch = 0;
      const lastIdx = zones.length - 1;
      if (viewportCenter <= zones[0].startY) {
        ch = 0;
      } else if (viewportCenter >= zones[lastIdx].endY) {
        ch = lastIdx;
      } else {
        for (let i = 0; i < zones.length; i++) {
          const z = zones[i];
          if (viewportCenter >= z.startY && viewportCenter <= z.endY) {
            // Smooth intra-section parallax progression within +/- 0.14 of chapter center
            const t = (viewportCenter - z.startY) / Math.max(1, z.endY - z.startY);
            const lowBound = i === 0 ? 0 : i - 0.14;
            const highBound = i === lastIdx ? lastIdx : i + 0.14;
            ch = lowBound + (highBound - lowBound) * t;
            break;
          }
          if (i < lastIdx) {
            const next = zones[i + 1];
            if (viewportCenter > z.endY && viewportCenter < next.startY) {
              const gapT = (viewportCenter - z.endY) / Math.max(1, next.startY - z.endY);
              const fromVal = i === 0 ? 0 : i + 0.14;
              const toVal = i + 1 === lastIdx ? lastIdx : i + 1 - 0.14;
              ch = fromVal + (toVal - fromVal) * gapT;
              break;
            }
          }
        }
      }
      chapterFloatRef.current = Math.max(0, Math.min(lastIdx, ch));
    }

    const maxScroll = Math.max(1, (container?.scrollHeight || document.body.scrollHeight) - viewportHeight);
    progressRef.current = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  }, [sections, container]);

  useEffect(() => {
    computeSectionProgress();

    let lenis = null;
    let lenisUnsub = null;
    const onNativeScroll = () => computeSectionProgress();
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('resize', computeSectionProgress, { passive: true });

    const checkLenis = setInterval(() => {
      if (window.__LENIS_INSTANCE__) {
        lenis = window.__LENIS_INSTANCE__;
        clearInterval(checkLenis);
        lenisUnsub = lenis.on('scroll', (e) => {
          velocityRef.current = e.velocity || 0;
          directionRef.current = (e.delta || 0) >= 0 ? 'down' : 'up';
          isScrollingRef.current = true;
          computeSectionProgress();

          if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
          scrollTimeoutRef.current = setTimeout(() => {
            setScrollProgress(progressRef.current);
            isScrollingRef.current = false;
          }, 100);
        });
      }
    }, 100);

    return () => {
      clearInterval(checkLenis);
      if (typeof lenisUnsub === 'function') lenisUnsub();
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', computeSectionProgress);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [computeSectionProgress]);

  useEffect(() => {
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.25) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        threshold: [0, 0.25, 0.5, 0.75],
        rootMargin: '-20% 0px -20% 0px',
      }
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  const getSectionProgress = useCallback((sectionId) => {
    return sectionProgressRef.current[sectionId] ?? 0;
  }, []);

  const getAllSectionProgress = useCallback(() => {
    return { ...sectionProgressRef.current };
  }, []);

  const scrollToSection = useCallback((sectionId, offset = 0) => {
    const el = document.getElementById(sectionId);
    if (el && window.__LENIS_INSTANCE__) {
      window.__LENIS_INSTANCE__.scrollTo(el, { offset, immediate: false });
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return {
    progressRef,
    sectionProgressRef,
    chapterFloatRef,
    velocityRef,
    directionRef,
    isScrollingRef,
    scrollProgress,
    activeSection,
    getSectionProgress,
    getAllSectionProgress,
    scrollToSection,
  };
}

export default useScrollProgress;
