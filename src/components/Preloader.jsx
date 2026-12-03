import { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';

const SESSION_KEY = 'portfolio-intro-seen';
const RING_CIRCUMFERENCE = 283; // 2 * Math.PI * 45
const TAGLINE_CHARS = 'BEYOND THE CODE'.split('');

function getStageLabel(pct) {
  if (pct >= 100) return 'WELCOME';
  if (pct >= 75) return 'PREPARING THE UNIVERSE';
  if (pct >= 50) return 'BUILDING YOUR EXPERIENCE';
  if (pct >= 25) return 'LOADING 3D ENVIRONMENT';
  return 'INITIALIZING EXPERIENCE';
}

export function Preloader({ onComplete, onRevealStart, isReady = false }) {
  const [percentage, setPercentage] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [isShortRun] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return Boolean(sessionStorage.getItem(SESSION_KEY));
    } catch {
      return false;
    }
  });

  const rootRef = useRef(null);
  const logoRef = useRef(null);
  const rotRingRef = useRef(null);
  const ringRef = useRef(null);
  const titleInnerRef = useRef(null);
  const lettersRef = useRef([]);
  const progressBlockRef = useRef(null);
  const barFillRef = useRef(null);
  const statusRef = useRef(null);
  const skipBtnRef = useRef(null);

  const mainTlRef = useRef(null);
  const exitTlRef = useRef(null);
  const rotTweenRef = useRef(null);
  const readyTimeoutRef = useRef(null);
  const progressProxyRef = useRef({ value: 0 });
  const waitingForReadyRef = useRef(false);
  const isExitingRef = useRef(false);
  const completedRef = useRef(false);

  const isReadyRef = useRef(isReady);
  isReadyRef.current = isReady;

  const onCompleteRef = useRef(onComplete);
  const onRevealStartRef = useRef(onRevealStart);
  onCompleteRef.current = onComplete;
  onRevealStartRef.current = onRevealStart;

  const syncVisualProgress = useCallback((val) => {
    const clamped = Math.max(0, Math.min(100, val));
    const pct = Math.round(clamped);
    setPercentage(pct);

    if (barFillRef.current) {
      barFillRef.current.style.transform = `scaleX(${clamped / 100})`;
    }
    if (ringRef.current) {
      ringRef.current.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - clamped / 100)}`;
    }
  }, []);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    setDismissed(true);
    onCompleteRef.current?.();
  }, []);

  const runCinematicExit = useCallback((immediateSkip = false) => {
    if (isExitingRef.current || completedRef.current) return;
    isExitingRef.current = true;
    waitingForReadyRef.current = false;

    if (readyTimeoutRef.current) {
      clearTimeout(readyTimeoutRef.current);
      readyTimeoutRef.current = null;
    }

    if (mainTlRef.current) {
      mainTlRef.current.kill();
    }

    if (rootRef.current) {
      rootRef.current.style.pointerEvents = 'none';
    }

    const exitTl = gsap.timeline({ onComplete: finishIntro });
    exitTlRef.current = exitTl;

    if (immediateSkip) {
      onRevealStartRef.current?.();
      exitTl
        .to(progressBlockRef.current, { opacity: 0, y: 8, duration: 0.18, ease: 'power2.out' }, 0)
        .to(logoRef.current, { scale: 1.08, opacity: 0, duration: 0.25, ease: 'power3.inOut' }, 0.04)
        .to([titleInnerRef.current, ...lettersRef.current.filter(Boolean), skipBtnRef.current], {
          opacity: 0,
          y: -14,
          duration: 0.22,
          ease: 'power2.inOut',
        }, 0.04)
        .to(rootRef.current, {
          clipPath: 'inset(0% 0% 100% 0%)',
          opacity: 0,
          duration: 0.36,
          ease: 'power3.inOut',
        }, 0.08);
      return;
    }

    // Complete 99 -> 100% ("WELCOME"), pause briefly, then lift cinematic curtain
    const proxy = progressProxyRef.current;
    exitTl
      .to(proxy, {
        value: 100,
        duration: 0.2,
        ease: 'power2.out',
        onUpdate: () => syncVisualProgress(proxy.value),
      }, 0)
      // Fade progress bar & percentage counter cleanly
      .to([progressBlockRef.current, skipBtnRef.current], {
        opacity: 0,
        y: 8,
        duration: 0.24,
        ease: 'power2.out',
      }, 0.26)
      // Scale M logo slightly before fading out
      .to(logoRef.current, {
        scale: 1.1,
        duration: 0.2,
        ease: 'power2.out',
      }, 0.26)
      .to(logoRef.current, {
        scale: 1.14,
        opacity: 0,
        duration: 0.26,
        ease: 'power3.inOut',
      }, 0.44)
      .to([titleInnerRef.current, ...lettersRef.current.filter(Boolean)], {
        opacity: 0,
        y: -16,
        duration: 0.26,
        ease: 'power3.inOut',
      }, 0.34)
      // Synchronize hero reveal with cinematic mask upward transition
      .call(() => {
        onRevealStartRef.current?.();
      }, null, 0.38)
      .fromTo(
        rootRef.current,
        { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 },
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          opacity: 0,
          duration: 0.56,
          ease: 'power3.inOut',
        },
        0.38
      );
  }, [finishIntro, syncVisualProgress]);

  const handleSkip = useCallback(() => {
    runCinematicExit(true);
  }, [runCinematicExit]);

  // If intro timeline reached 99% and was waiting on isReady, trigger exit once ready
  useEffect(() => {
    if (isReady && waitingForReadyRef.current && !isExitingRef.current && !completedRef.current) {
      runCinematicExit(false);
    }
  }, [isReady, runCinematicExit]);

  useEffect(() => {
    if (dismissed) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      syncVisualProgress(100);
      onRevealStartRef.current?.();
      finishIntro();
      return undefined;
    }

    // Reset state cleanly on mount (handles React StrictMode double-invoke safely)
    isExitingRef.current = false;
    completedRef.current = false;
    waitingForReadyRef.current = false;
    const proxy = progressProxyRef.current;
    proxy.value = 0;
    syncVisualProgress(0);

    const ctx = gsap.context(() => {
      if (rootRef.current) {
        gsap.set(rootRef.current, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
      }

      // Smoothly rotating outer neon orbital ring around M logo
      if (rotRingRef.current) {
        rotTweenRef.current = gsap.to(rotRingRef.current, {
          rotation: 360,
          transformOrigin: '50% 50%',
          duration: 6,
          repeat: -1,
          ease: 'none',
        });
      }

      const tl = gsap.timeline();
      mainTlRef.current = tl;
      const letters = lettersRef.current.filter(Boolean);

      if (isShortRun) {
        // Shorter intro on repeat session visits (~1.0s)
        gsap.set(logoRef.current, { opacity: 0, scale: 0.88 });
        gsap.set(titleInnerRef.current, { yPercent: 105, opacity: 0 });
        gsap.set(letters, { opacity: 0, y: 10 });
        gsap.set([progressBlockRef.current, skipBtnRef.current], { opacity: 0, y: 8 });

        tl.to(logoRef.current, { opacity: 1, scale: 1, duration: 0.28, ease: 'power2.out' }, 0)
          .to(titleInnerRef.current, { yPercent: 0, opacity: 1, duration: 0.3, ease: 'power3.out' }, 0.08)
          .to(letters, { opacity: 1, y: 0, duration: 0.25, stagger: 0.012, ease: 'power2.out' }, 0.14)
          .to([progressBlockRef.current, skipBtnRef.current], { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' }, 0.1)
          .to(proxy, {
            value: 99,
            duration: 0.62,
            ease: 'sine.inOut',
            onUpdate: () => syncVisualProgress(proxy.value),
          }, 0)
          .call(() => {
            if (isReadyRef.current) {
              runCinematicExit(false);
            } else {
              waitingForReadyRef.current = true;
              readyTimeoutRef.current = setTimeout(() => runCinematicExit(false), 1400);
            }
          }, null, 0.65);
      } else {
        // First visit: smooth ~4.0-second cinematic intro sequence
        gsap.set(logoRef.current, { opacity: 0, scale: 0.8 });
        gsap.set(titleInnerRef.current, { yPercent: 112, opacity: 0 });
        gsap.set(letters, { opacity: 0, y: 12 });
        gsap.set(progressBlockRef.current, { opacity: 0, y: 12 });
        gsap.set(skipBtnRef.current, { opacity: 0 });

        // 0.0s - 0.6s: Subtle M logo scale-in with neon glow
        tl.to(logoRef.current, {
          opacity: 1,
          scale: 1,
          duration: 0.65,
          ease: 'power2.out',
        }, 0)
          // 0.35s - 1.0s: Masked reveal of MITESH. heading
          .to(titleInnerRef.current, {
            yPercent: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
          }, 0.35)
          // 0.65s - 1.3s: Staggered letter reveal of BEYOND THE CODE
          .to(letters, {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.028,
            ease: 'power2.out',
          }, 0.65)
          // 0.25s - 0.65s: Reveal synchronized progress bar & Skip Intro button
          .to(progressBlockRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out',
          }, 0.25)
          .to(skipBtnRef.current, {
            opacity: 1,
            duration: 0.35,
            ease: 'power2.out',
          }, 0.5)
          // 0.0s - 3.1s: Gradual, fluid 0% -> 99% progress across all 4 intro stages
          .to(proxy, {
            value: 99,
            duration: 3.1,
            ease: 'sine.inOut',
            onUpdate: () => syncVisualProgress(proxy.value),
          }, 0)
          // Gate final 99% -> 100% + ~0.85s exit curtain on critical readiness (non-blocking 1.5s fallback)
          .call(() => {
            if (isReadyRef.current) {
              runCinematicExit(false);
            } else {
              waitingForReadyRef.current = true;
              readyTimeoutRef.current = setTimeout(() => runCinematicExit(false), 1500);
            }
          }, null, 3.12);
      }
    }, rootRef);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (readyTimeoutRef.current) {
        clearTimeout(readyTimeoutRef.current);
        readyTimeoutRef.current = null;
      }
      if (rotTweenRef.current) {
        rotTweenRef.current.kill();
        rotTweenRef.current = null;
      }
      if (exitTlRef.current) {
        exitTlRef.current.kill();
        exitTlRef.current = null;
      }
      if (mainTlRef.current) {
        mainTlRef.current.kill();
        mainTlRef.current = null;
      }
      ctx.revert();
    };
  }, [dismissed, isShortRun, finishIntro, handleSkip, runCinematicExit, syncVisualProgress]);

  if (dismissed) return null;

  const stageLabel = getStageLabel(percentage);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--color-bg)] select-none"
      style={{ willChange: 'transform, opacity, clip-path' }}
      role="status"
      aria-label="Opening portfolio experience"
    >
      {/* Center Composition */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-center px-6 max-w-md w-full">
        {/* Monogram + Rotating Neon Ring + Progress Stroke */}
        <div
          ref={logoRef}
          className="relative flex-shrink-0 rounded-full"
          style={{
            willChange: 'transform, opacity',
            filter: 'drop-shadow(0 0 18px rgba(198, 244, 50, 0.22))',
          }}
        >
          <svg className="w-28 h-28" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C6F432" />
                <stop offset="100%" stopColor="#8ec72a" />
              </linearGradient>
            </defs>

            {/* Outer continuously rotating orbital neon arc */}
            <g ref={rotRingRef}>
              <circle
                cx="50"
                cy="50"
                r="48.5"
                fill="none"
                stroke="#C6F432"
                strokeWidth="0.9"
                strokeDasharray="34 18 10 28"
                strokeLinecap="round"
                opacity="0.7"
              />
            </g>

            {/* Subtle track ring */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="1.4"
              opacity="0.45"
            />

            {/* Synchronized progress stroke ring */}
            <circle
              ref={ringRef}
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="url(#accentGradient)"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE}
              transform="rotate(-90 50 50)"
            />

            <text
              x="50"
              y="60"
              textAnchor="middle"
              fontFamily="Playfair Display, Georgia, serif"
              fontSize="37"
              fontWeight="500"
              fill="var(--color-text)"
            >
              M
            </text>
          </svg>
        </div>

        {/* Masked Brand Heading & Staggered Letter Tagline */}
        <div className="flex flex-col items-center gap-2.5 flex-shrink-0">
          <div className="overflow-hidden py-0.5">
            <h2
              ref={titleInnerRef}
              className="editorial-heading text-4xl md:text-5xl font-medium tracking-tight leading-none"
              style={{ willChange: 'transform, opacity' }}
            >
              MITESH<span className="text-[var(--color-accent)]">.</span>
            </h2>
          </div>

          <p
            className="mono-text-xs text-[var(--color-text-muted)] tracking-[0.26em] uppercase flex items-center justify-center flex-wrap"
            aria-label="Beyond the Code"
          >
            {TAGLINE_CHARS.map((char, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  lettersRef.current[idx] = el;
                }}
                className="inline-block"
                style={{ willChange: 'transform, opacity' }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </p>
        </div>

        {/* Synchronized Intro Progress Bar & Stage Label */}
        <div ref={progressBlockRef} className="w-64 sm:w-72 flex flex-col items-center gap-3 pt-1">
          <div className="w-full h-[2px] bg-[var(--color-border)] rounded-full overflow-hidden relative">
            <div
              ref={barFillRef}
              className="h-full w-full bg-[var(--color-accent)] rounded-full origin-left"
              style={{ transform: 'scaleX(0)', willChange: 'transform' }}
              role="progressbar"
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Intro animation progress"
            />
          </div>

          <div
            ref={statusRef}
            className="w-full flex items-center justify-between gap-2 mono-text-xs text-[var(--color-text-muted)] tabular-nums"
            style={{ willChange: 'transform, opacity' }}
          >
            <span className="uppercase tracking-[0.16em] text-[10px] sm:text-[11px] truncate">
              {stageLabel}
            </span>
            <span className="text-[var(--color-accent)] font-medium flex-shrink-0">
              {percentage}%
            </span>
          </div>
        </div>
      </div>

      {/* Non-blocking Skip Intro Control */}
      <button
        ref={skipBtnRef}
        type="button"
        onClick={handleSkip}
        className="mt-10 px-4 py-1.5 rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors duration-200 mono-text-xs uppercase tracking-widest focus-visible"
        aria-label="Skip opening introduction"
      >
        Skip Intro
      </button>
    </div>
  );
}

export default Preloader;
