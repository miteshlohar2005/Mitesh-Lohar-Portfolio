import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';

const ThemeContext = createContext(null);
const TRANSITION_DURATION_MS = 1100;
const TRANSITION_EASING = 'cubic-bezier(0.65, 0, 0.25, 1)';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('portfolio-theme');
        if (saved === 'dark' || saved === 'light') return saved;
      } catch {
        // Ignore storage access errors
      }
    }
    return 'dark';
  });

  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitioningRef = useRef(false);
  const fallbackTimerRef = useRef(null);
  const fallbackElRef = useRef(null);

  const applyThemeImmediate = useCallback((nextTheme) => {
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      localStorage.setItem('portfolio-theme', nextTheme);
    } catch {
      // Ignore storage access errors
    }
    setTheme(nextTheme);
  }, []);

  const toggleTheme = useCallback((event) => {
    if (transitioningRef.current) return;

    const nextTheme = theme === 'light' ? 'dark' : 'light';
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof document === 'undefined') {
      applyThemeImmediate(nextTheme);
      return;
    }

    // Calculate circular reveal origin from actual toggle button coordinates
    let originX = window.innerWidth - 48;
    let originY = 32;
    const targetBtn = event?.currentTarget;
    if (targetBtn && typeof targetBtn.getBoundingClientRect === 'function') {
      const rect = targetBtn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
      }
    } else if (typeof event?.clientX === 'number' && event.clientX > 0) {
      originX = event.clientX;
      originY = event.clientY;
    }

    const maxRadius = Math.hypot(
      Math.max(originX, window.innerWidth - originX),
      Math.max(originY, window.innerHeight - originY)
    );

    transitioningRef.current = true;
    setIsTransitioning(true);

    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${originX}px`);
    root.style.setProperty('--theme-y', `${originY}px`);
    root.style.setProperty('--theme-r', `${maxRadius}px`);

    // Primary path: Native View Transition API with expanding circular clip-path
    if (typeof document.startViewTransition === 'function') {
      root.setAttribute('data-theme-transition', 'true');

      const transition = document.startViewTransition(() => {
        flushSync(() => {
          applyThemeImmediate(nextTheme);
        });
      });

      transition.ready
        .then(() => {
          root.removeAttribute('data-theme-transition');
          const anim = root.animate(
            {
              clipPath: [
                `circle(0px at ${originX}px ${originY}px)`,
                `circle(${maxRadius}px at ${originX}px ${originY}px)`,
              ],
            },
            {
              duration: TRANSITION_DURATION_MS,
              easing: TRANSITION_EASING,
              pseudoElement: '::view-transition-new(root)',
            }
          );
          return anim.finished;
        })
        .catch(() => {
          root.removeAttribute('data-theme-transition');
        })
        .finally(() => {
          root.removeAttribute('data-theme-transition');
          transitioningRef.current = false;
          setIsTransitioning(false);
        });
      return;
    }

    // Smooth circular ripple fallback for browsers without View Transitions API
    const overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      z-index: 9999;
      pointer-events: none;
      background-color: ${nextTheme === 'light' ? '#F5F5F0' : '#070708'};
      clip-path: circle(0px at ${originX}px ${originY}px);
      will-change: clip-path, opacity;
    `;
    document.body.appendChild(overlay);
    fallbackElRef.current = overlay;

    const ripple = overlay.animate(
      [
        { clipPath: `circle(0px at ${originX}px ${originY}px)`, opacity: 0.96 },
        { clipPath: `circle(${maxRadius}px at ${originX}px ${originY}px)`, opacity: 0.92 },
      ],
      { duration: 680, easing: TRANSITION_EASING, fill: 'forwards' }
    );

    ripple.finished
      .then(() => {
        applyThemeImmediate(nextTheme);
        const fadeOut = overlay.animate(
          [{ opacity: 0.92 }, { opacity: 0 }],
          { duration: 420, easing: 'ease-out', fill: 'forwards' }
        );
        return fadeOut.finished;
      })
      .catch(() => {
        applyThemeImmediate(nextTheme);
      })
      .finally(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (fallbackElRef.current === overlay) fallbackElRef.current = null;
        transitioningRef.current = false;
        setIsTransitioning(false);
      });
  }, [theme, applyThemeImmediate]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      if (fallbackElRef.current?.parentNode) {
        fallbackElRef.current.parentNode.removeChild(fallbackElRef.current);
      }
      document.documentElement.removeAttribute('data-theme-transition');
    };
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, isTransitioning }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
