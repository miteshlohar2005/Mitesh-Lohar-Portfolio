import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SOCIAL_PROFILES = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/mitesh-ramesh-lohar/',
    external: true,
    ariaLabel: 'Visit Mitesh Lohar on LinkedIn (opens in a new tab)',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-[18px] h-[18px]"
        aria-hidden="true"
      >
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    name: 'GitHub',
    href: 'https://github.com/miteshlohar2005',
    external: true,
    ariaLabel: 'Visit Mitesh Lohar on GitHub (opens in a new tab)',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-[19px] h-[19px]"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"
        />
      </svg>
    ),
  },
  {
    name: 'Send an Email',
    href: 'mailto:miteshlohar2005@gmail.com',
    external: false,
    ariaLabel: 'Send an email to miteshlohar2005@gmail.com',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-[18px] h-[18px]"
        aria-hidden="true"
      >
        <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
      </svg>
    ),
  },
];

function SocialIconLink({ item, showTooltip = true }) {
  const handleMouseMove = (e) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 10;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 10;
    e.currentTarget.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(1.07)`;
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.style.transform = '';
  };

  return (
    <div className="hero-social-item relative group">
      <a
        href={item.href}
        target={item.external ? '_blank' : undefined}
        rel={item.external ? 'noopener noreferrer' : undefined}
        aria-label={item.ariaLabel}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="w-11 h-11 rounded-full flex items-center justify-center bg-[var(--color-surface)]/80 backdrop-blur-md border border-[var(--color-border)] text-[var(--color-text)] opacity-90 hover:opacity-100 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] hover:shadow-[0_0_22px_-4px_var(--color-accent)] transition-[border-color,color,opacity,box-shadow,transform] duration-200 ease-out focus-visible"
      >
        {item.icon}
      </a>
      {showTooltip && (
        <span
          role="tooltip"
          className="pointer-events-none hidden md:flex items-center px-2.5 py-1 rounded-md text-[11px] font-mono tracking-wider bg-[var(--color-surface)]/95 border border-[var(--color-border)] text-[var(--color-text)] whitespace-nowrap shadow-md absolute left-full ml-3 top-1/2 -translate-y-1/2 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0 transition-all duration-200"
        >
          {item.name}
        </span>
      )}
    </div>
  );
}

/**
 * Hero Social Profile Links
 * - Desktop & Tablet ("rail" variant): bottom-left vertical rail (30px from left edge) with CONNECT label + divider line
 * - Mobile ("inline" variant): compact horizontal row below Explore My Universe button
 */
export function HeroSocialRail({ isRevealed = false, variant = 'rail' }) {
  const containerRef = useRef(null);

  // Staggered reveal after preloader finishes
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !isRevealed) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray('.hero-social-item', el);
      gsap.fromTo(
        items,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [isRevealed]);

  // Reversible scroll synchronization tied cleanly to #intro scroll boundaries
  useEffect(() => {
    const el = containerRef.current;
    const introSection = document.getElementById('intro');
    if (!el || !introSection) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 0, opacity: 1 },
        {
          y: -22,
          opacity: 0.12,
          ease: 'none',
          scrollTrigger: {
            trigger: introSection,
            start: 'top top',
            end: 'bottom 40%',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  if (variant === 'inline') {
    return (
      <div
        ref={containerRef}
        className="flex md:hidden items-center justify-center gap-3 pt-1 relative z-20 pointer-events-auto"
        aria-label="Social profiles"
      >
        <span className="hero-social-item font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--color-text-muted)] mr-1">
          Connect
        </span>
        {SOCIAL_PROFILES.map((item) => (
          <SocialIconLink key={item.name} item={item} showTooltip={false} />
        ))}
      </div>
    );
  }

  return (
    <aside
      ref={containerRef}
      className="hidden md:flex flex-col items-center gap-2.5 absolute left-[30px] bottom-6 z-20 pointer-events-auto"
      aria-label="Social profiles"
    >
      <span
        className="hero-social-item font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--color-text-muted)]"
        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
      >
        Connect
      </span>

      <div className="flex flex-col items-center gap-2.5">
        {SOCIAL_PROFILES.map((item) => (
          <SocialIconLink key={item.name} item={item} showTooltip={true} />
        ))}
      </div>

      <div
        className="hero-social-item w-px h-7 lg:h-9 bg-gradient-to-b from-[var(--color-border)] via-[var(--color-accent)]/50 to-transparent"
        aria-hidden="true"
      />
    </aside>
  );
}

export default HeroSocialRail;
