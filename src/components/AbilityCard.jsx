import { useRef, useEffect, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ExternalLink, ChevronRight } from 'lucide-react';

export function AbilityCard({ title, description, skills, level, onClick, variant = 'default' }) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useGSAP(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(card, {
        rotationY: (x / rect.width) * 10,
        rotationX: -(y / rect.height) * 10,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(card, {
        rotationY: 0,
        rotationX: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.5)',
      });
    };

    if (card) {
      card.addEventListener('mousemove', handleMouseMove);
      card.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (card) {
        card.removeEventListener('mousemove', handleMouseMove);
        card.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (onClick) onClick();
    }
  };

  return (
    <article
      ref={cardRef}
      className={`relative group ability-card ${variant} transition-all duration-500 ease-out focus-visible`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'button' : 'article'}
      aria-label={onClick ? `${title}, click to learn more` : undefined}
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px',
      }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: 'radial-gradient(ellipse at center, var(--color-accent) 0%, transparent 70%)',
          filter: 'blur(40px)',
          transform: 'scale(1.2)',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      />

      {/* Card content */}
      <div className="relative p-8 h-full flex flex-col" style={{ transform: 'translateZ(20px)' }}>
        {/* Level indicator */}
        <div className="mb-4 flex items-center gap-2">
          <span className="mono-text text-[var(--color-accent)] tracking-widest">
            {level}
          </span>
          <div className="w-full h-px bg-[var(--color-border)]" />
        </div>

        {/* Title */}
        <h3 className="editorial-heading text-2xl md:text-3xl font-medium mb-4 group-hover:text-[var(--color-accent)] transition-colors duration-300">
          {title}
        </h3>

        {/* Description */}
        <p className="body-text text-[var(--color-text-muted)] mb-6 flex-1">
          {description}
        </p>

        {/* Skills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {skills.slice(0, 6).map((skill, index) => (
            <span
              key={skill}
              className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors duration-300"
              style={{ transitionDelay: `${index * 50}ms` }}
            >
              {skill}
            </span>
          ))}
          {skills.length > 6 && (
            <span className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)]">
              +{skills.length - 6} more
            </span>
          )}
        </div>

        {/* Action */}
        {onClick && (
          <button
            onClick={(e) => { e.stopPropagation(); onClick(); }}
            className="magnetic-btn inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-accent)] transition-colors duration-300"
            aria-label={`View ${title} details`}
          >
            <span>Explore</span>
            <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Border accent */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--color-accent)] transform scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-500 ease-out"
        aria-hidden="true"
      />
    </article>
  );
}

// Ability Card Grid
export function AbilityCardGrid({ cards, columns = 3, gap = 6 }) {
  return (
    <div
      className="grid gap-6"
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(320px, 1fr))`,
        gap: `${gap * 4}px`,
      }}
      role="list"
      aria-label="Abilities and skills"
    >
      {cards.map((card, index) => (
        <AbilityCard
          key={card.title}
          {...card}
          style={{ transitionDelay: `${index * 100}ms` }}
        />
      ))}
    </div>
  );
}