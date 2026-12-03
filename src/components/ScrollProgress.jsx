import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function ScrollProgress({ showPercentage = true, sections = [], onNavigate }) {
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    const computeActiveChapter = () => {
      const vpMid = (window.innerHeight || 1) * 0.5;
      let active = 0;
      for (let i = 0; i < sections.length; i++) {
        const el = document.getElementById(sections[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vpMid && rect.bottom >= vpMid) {
          active = i;
          break;
        }
        if (rect.top <= vpMid) {
          active = i;
        }
      }
      setActiveIndex(active);
    };

    const trigger = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        setProgress(self.progress);
        computeActiveChapter();
      },
    });

    computeActiveChapter();
    window.addEventListener('resize', computeActiveChapter, { passive: true });

    return () => {
      trigger.kill();
      window.removeEventListener('resize', computeActiveChapter);
    };
  }, [sections]);

  return (
    <div
      ref={containerRef}
      className="fixed right-4 md:right-6 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col items-end gap-4 pointer-events-none"
      aria-hidden="true"
      style={{ opacity: showPercentage ? 1 : 0 }}
    >
      {/* Main progress bar */}
      <div className="relative w-1 h-40">
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 bg-[var(--color-border)] rounded-full"
          style={{ height: '100%' }}
        />
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-1 bg-[var(--color-accent)] rounded-full origin-top"
          style={{ height: '100%', transform: `translateX(-50%) scaleY(${progress})` }}
        />
      </div>

      {/* Percentage */}
      {showPercentage && (
        <div className="mono-text text-xs text-[var(--color-text-muted)] tabular-nums min-w-[3ch] text-right">
          {Math.round(progress * 100)}%
        </div>
      )}

      {/* Section indicators */}
      {sections.length > 0 && (
        <div className="flex flex-col items-end gap-3">
          {sections.map((section, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={section.id}
                onClick={() => {
                  if (onNavigate) onNavigate(section.id);
                  else {
                    const el = document.getElementById(section.id);
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className={`group relative h-2 rounded-full transition-all duration-300 focus-visible ${
                  isActive
                    ? 'bg-[var(--color-accent)] w-4'
                    : 'bg-[var(--color-border)] w-2 hover:bg-[var(--color-text-muted)]'
                }`}
                aria-label={`Go to ${section.label}`}
                aria-current={isActive ? 'true' : 'false'}
                style={{ pointerEvents: 'auto' }}
              >
                <span
                  className="absolute right-6 top-1/2 -translate-y-1/2 mono-text-xs text-[var(--color-text-muted)] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ pointerEvents: 'none' }}
                >
                  {section.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}