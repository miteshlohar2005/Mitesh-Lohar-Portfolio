import { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';

const SESSION_KEY = 'portfolio-intro-seen';
const RING_CIRCUMFERENCE = 283; // 2 * Math.PI * 45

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
  const ringRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const barFillRef = useRef(null);
  const statusRef = useRef(null);
  const skipBtnRef = useRef(null);
  const timelineRef = useRef(null);
  const progressProxyRef = useRef({ value: 0 });
  const isExitingRef = useRef(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onRevealStartRef = useRef(onRevealStart);
  onCompleteRef.current = onComplete;
  onRevealStartRef.current = onRevealStart;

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

  const handleSkip = useCallback(() => {
    const tl = timelineRef.current;
    if (!tl || isExitingRef.current || completedRef.current) return;
    isExitingRef.current = true;
    if (rootRef.current) rootRef.current.style.pointerEvents = 'none';

    tl.kill();
    onRevealStartRef.current?.();

    const exitTl = gsap.timeline({ onComplete: finishIntro });
    exitTl
      .to(
        [logoRef.current, titleRef.current, subtitleRef.current, statusRef.current, skipBtnRef.current],
        {
          opacity: 0,
          y: -18,
          duration: 0.25,
          ease: 'power3.inOut',
        },
        0
      )
      .to(
        rootRef.current,
        {
          opacity: 0,
          scale: 1.02,
          duration: 0.35,
          ease: 'power3.inOut',
        },
        0.05
      );
  }, [finishIntro]);

  useEffect(() => {
    if (dismissed) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPercentage(100);
      onRevealStartRef.current?.();
      finishIntro();
      return undefined;
    }

    const ctx = gsap.context(() => {
      const progressObj = progressProxyRef.current;
      progressObj.value = 0;

      const syncVisualProgress = () => {
        const v = progressObj.value;
        const pct = Math.round(v);
        setPercentage(pct);

        if (barFillRef.current) {
          barFillRef.current.style.transform = `scaleX(${v / 100})`;
        }
        if (ringRef.current) {
          ringRef.current.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - v / 100)}`;
        }
      };

      const tl = gsap.timeline({
        onComplete: finishIntro,
      });
      timelineRef.current = tl;

      if (isShortRun) {
        // Subsequent reload in same session: crisp ~0.9s transition
        gsap.set([logoRef.current, titleRef.current, subtitleRef.current, statusRef.current], {
          opacity: 0,
          y: 12,
        });
        gsap.set(logoRef.current, { scale: 0.9, y: 0 });

        tl.to(logoRef.current, {
          opacity: 1,
          scale: 1,
          duration: 0.25,
          ease: 'power2.out',
        }, 0)
          .to([titleRef.current, subtitleRef.current, statusRef.current], {
            opacity: 1,
            y: 0,
            duration: 0.25,
            stagger: 0.05,
            ease: 'power2.out',
          }, 0.08)
          .to(progressObj, {
            value: 100,
            duration: 0.55,
            ease: 'power2.out',
            onUpdate: syncVisualProgress,
          }, 0)
          .call(() => {
            isExitingRef.current = true;
            if (rootRef.current) rootRef.current.style.pointerEvents = 'none';
            onRevealStartRef.current?.();
          }, null, 0.58)
          .to([logoRef.current, titleRef.current, subtitleRef.current, statusRef.current, skipBtnRef.current], {
            opacity: 0,
            y: -16,
            duration: 0.24,
            ease: 'power3.inOut',
          }, 0.58)
          .to(rootRef.current, {
            opacity: 0,
            scale: 1.02,
            duration: 0.32,
            ease: 'power3.inOut',
          }, 0.62);
      } else {
        // First visit: 3.0-second cinematic opening sequence
        gsap.set(logoRef.current, { opacity: 0, scale: 0.82 });
        gsap.set([titleRef.current, subtitleRef.current], { opacity: 0, y: 18 });
        gsap.set(statusRef.current, { opacity: 0, y: 10 });
        gsap.set(skipBtnRef.current, { opacity: 0 });

        // 0.0s - 0.5s: Reveal M logo with subtle scale and fade
        tl.to(logoRef.current, {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          ease: 'power2.out',
        }, 0)
          // 0.5s - 1.0s: Reveal MITESH. and BEYOND THE CODE
          .to(titleRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power3.out',
          }, 0.5)
          .to(subtitleRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power3.out',
          }, 0.6)
          .to(statusRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: 'power2.out',
          }, 0.65)
          .to(skipBtnRef.current, {
            opacity: 1,
            duration: 0.3,
            ease: 'power2.out',
          }, 0.65)
          // 0.0s - 2.5s: Synchronized electric-lime ring, progress bar, and percentage
          .to(progressObj, {
            value: 100,
            duration: 2.5,
            ease: 'power2.out',
            onUpdate: syncVisualProgress,
          }, 0)
          // 2.5s - 3.0s: Seamless loader-to-hero transition
          .call(() => {
            isExitingRef.current = true;
            if (rootRef.current) rootRef.current.style.pointerEvents = 'none';
            onRevealStartRef.current?.();
          }, null, 2.5)
          .to([logoRef.current, titleRef.current, subtitleRef.current, statusRef.current, skipBtnRef.current], {
            opacity: 0,
            y: -22,
            scale: 0.97,
            duration: 0.36,
            stagger: 0.03,
            ease: 'power3.inOut',
          }, 2.5)
          .to(rootRef.current, {
            opacity: 0,
            scale: 1.03,
            duration: 0.45,
            ease: 'power3.inOut',
          }, 2.55);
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
      ctx.revert();
    };
  }, [dismissed, isShortRun, finishIntro, handleSkip]);

  if (dismissed) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--color-bg)] select-none"
      style={{ willChange: 'transform, opacity' }}
      role="status"
      aria-label="Opening portfolio experience"
    >
      {/* Center Composition */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-center px-6 max-w-md w-full">
        {/* Monogram + Electric-Lime Ring */}
        <div
          ref={logoRef}
          className="relative flex-shrink-0"
          style={{ willChange: 'transform, opacity' }}
        >
          <svg className="w-24 h-24" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#C6F432" />
                <stop offset="100%" stopColor="#8ec72a" />
              </linearGradient>
            </defs>
            {/* Subtle track ring */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="1.5"
              opacity="0.45"
            />
            {/* Animated electric-lime progress ring */}
            <circle
              ref={ringRef}
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="url(#accentGradient)"
              strokeWidth="2.25"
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
              fontSize="38"
              fontWeight="500"
              fill="var(--color-text)"
            >
              M
            </text>
          </svg>
        </div>

        {/* Brand Typography */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0">
          <h2
            ref={titleRef}
            className="editorial-heading text-4xl md:text-5xl font-medium tracking-tight leading-none"
            style={{ willChange: 'transform, opacity' }}
          >
            MITESH<span className="text-[var(--color-accent)]">.</span>
          </h2>
          <p
            ref={subtitleRef}
            className="mono-text-xs text-[var(--color-text-muted)] tracking-[0.28em] uppercase"
            style={{ willChange: 'transform, opacity' }}
          >
            Beyond the Code
          </p>
        </div>

        {/* Synchronized Timed Intro Progress */}
        <div className="w-60 flex flex-col items-center gap-3 pt-1">
          <div className="w-full h-[2px] bg-[var(--color-border)] rounded-full overflow-hidden relative">
            <div
              ref={barFillRef}
              className="h-full w-full bg-[var(--color-accent)] rounded-full origin-left"
              style={{ transform: 'scaleX(0)', willChange: 'transform' }}
              role="progressbar"
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Opening sequence progress"
            />
          </div>

          <div
            ref={statusRef}
            className="w-full flex items-center justify-between mono-text-xs text-[var(--color-text-muted)] tabular-nums"
            style={{ willChange: 'transform, opacity' }}
          >
            <span className="uppercase tracking-[0.2em]">
              {isReady ? 'Experience Ready' : 'Preparing Experience'}
            </span>
            <span className="text-[var(--color-text)] font-medium">{percentage}%</span>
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
