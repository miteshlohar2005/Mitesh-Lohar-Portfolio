import { useEffect, useRef, useCallback, useState } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance = null;
let scrollTriggerProxy = null;
let initialized = false;
const subscribers = new Set();

/**
 * Unified smooth scroll system using Lenis + ScrollTrigger
 * Ensures single source of truth for scroll position
 */
export function useSmoothScroll(options = {}) {
  const {
    duration = 1.2,
    easing = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation = 'vertical',
    smoothWheel = true,
    touchMultiplier = 2,
    lerpFactor = 0.08,
  } = options;

  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollDirection, setScrollDirection] = useState('down');
  const lastScrollRef = useRef(0);
  const rafRef = useRef(null);
  const isInitializedRef = useRef(false);

  // Initialize Lenis once globally
  useEffect(() => {
    if (initialized && lenisInstance) {
      // Already initialized, just subscribe
      const unsubscribe = subscribeToScroll();
      return unsubscribe;
    }

    // Create Lenis instance
    lenisInstance = new Lenis({
      duration,
      easing,
      orientation,
      smoothWheel,
      touchMultiplier,
      lerp: lerpFactor,
      infinite: false,
    });

    // Set up ScrollTrigger proxy for synchronization
    scrollTriggerProxy = {
      scrollTop: 0,
      scrollLeft: 0,
      clientHeight: window.innerHeight,
      clientWidth: window.innerWidth,
      maxScroll: 0,
    };

    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop(value) {
        if (arguments.length) {
          lenisInstance.scrollTo(value, { immediate: true });
        }
        return window.scrollY;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };
      },
      pinType: document.body.style.transform ? 'transform' : 'fixed',
    });

    // Sync Lenis with ScrollTrigger
    lenisInstance.on('scroll', (e) => {
      const currentScroll = e.scroll;
      const direction = currentScroll > lastScrollRef.current ? 'down' : 'up';
      lastScrollRef.current = currentScroll;

      setScrollDirection(direction);
      setScrollProgress(Math.min(currentScroll / (document.body.scrollHeight - window.innerHeight), 1));

      // Notify subscribers
      subscribers.forEach((callback) => callback({
        scroll: currentScroll,
        progress: scrollProgress,
        direction,
        delta: e.delta,
        velocity: e.velocity,
      }));

      ScrollTrigger.update();
    });

    // RAF loop for Lenis
    const raf = (time) => {
      lenisInstance.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    };
    rafRef.current = requestAnimationFrame(raf);

    // Refresh ScrollTrigger on resize
    const handleResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize, { passive: true });

    initialized = true;
    isInitializedRef.current = true;

    const unsubscribe = subscribeToScroll();

    return () => {
      unsubscribe();
      window.removeEventListener('resize', handleResize);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      // Only destroy if no more subscribers
      if (subscribers.size === 0 && lenisInstance) {
        lenisInstance.destroy();
        lenisInstance = null;
        initialized = false;
        ScrollTrigger.scrollerProxy(document.body, null);
      }
    };
  }, []);

  function subscribeToScroll() {
    const id = Symbol('scroll-subscriber');
    const callbackRef = useRef(null);

    const unsubscribe = () => {
      subscribers.delete(callbackRef.current);
    };

    return unsubscribe;
  }

  // Scroll to section helper
  const scrollTo = useCallback((sectionId, offset = 0) => {
    if (!lenisInstance) return;

    const element = document.getElementById(sectionId);
    if (element) {
      lenisInstance.scrollTo(element, { offset, immediate: false });
    }
  }, []);

  // Scroll to position helper
  const scrollToPosition = useCallback((position, options = {}) => {
    if (!lenisInstance) return;
    lenisInstance.scrollTo(position, { immediate: false, ...options });
  }, []);

  // Get current scroll position
  const getScrollPosition = useCallback(() => {
    return lenisInstance ? lenisInstance.scroll : window.scrollY;
  }, []);

  // Stop/start smooth scroll
  const stop = useCallback(() => {
    if (lenisInstance) lenisInstance.stop();
  }, []);

  const start = useCallback(() => {
    if (lenisInstance) lenisInstance.start();
  }, []);

  // Check if at top/bottom
  const isAtTop = useCallback(() => getScrollPosition() <= 10, [getScrollPosition]);
  const isAtBottom = useCallback(() => {
    const pos = getScrollPosition();
    const max = document.body.scrollHeight - window.innerHeight;
    return pos >= max - 10;
  }, [getScrollPosition]);

  return {
    // Lenis instance
    lenis: lenisInstance,
    // Scroll state
    scrollProgress,
    scrollDirection,
    // Methods
    scrollTo,
    scrollToPosition,
    getScrollPosition,
    stop,
    start,
    isAtTop,
    isAtBottom,
    // Raw values
    rawScroll: lastScrollRef.current,
  };
}

/**
 * Hook for section-based scroll progress (for navigation highlighting)
 */
export function useSectionProgress(sectionIds, options = {}) {
  const { threshold = 0.5, rootMargin = '0px' } = options;
  const [activeSection, setActiveSection] = useState(sectionIds[0] || null);
  const observerRef = useRef(null);

  useEffect(() => {
    if (!sectionIds.length) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        threshold,
        rootMargin,
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el && observerRef.current) {
        observerRef.current.observe(el);
      }
    });

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [sectionIds.join(','), threshold, rootMargin]);

  return activeSection;
}

/**
 * Hook for scroll-triggered animations without React state updates
 * Uses refs for high-frequency values
 */
export function useScrollAnimation() {
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const directionRef = useRef('down');

  useEffect(() => {
    const unsubscribe = lenisInstance?.on('scroll', (e) => {
      progressRef.current = Math.min(e.scroll / (document.body.scrollHeight - window.innerHeight), 1);
      velocityRef.current = e.velocity;
      directionRef.current = e.delta > 0 ? 'down' : 'up';
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return {
    progress: progressRef,
    velocity: velocityRef,
    direction: directionRef,
  };
}

/**
 * Get the global Lenis instance (for advanced use cases)
 */
export function getLenis() {
  return lenisInstance;
}

/**
 * Manually trigger ScrollTrigger refresh
 */
export function refreshScrollTrigger() {
  ScrollTrigger.refresh();
}

export default useSmoothScroll;