import { useEffect, useRef } from 'react';
import { Mail, Linkedin, Github, ArrowUp } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from '../data/profile';

gsap.registerPlugin(ScrollTrigger);

const QUICK_LINKS = [
  { id: 'intro', label: 'Introduction' },
  { id: 'workspace', label: 'Workspace' },
  { id: 'ai-universe', label: 'AI Universe' },
  { id: 'projects', label: 'Projects' },
  { id: 'career', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'story', label: 'My Story' },
  { id: 'contact', label: 'Contact' },
];

const CORE_TECH_STACK = [
  'Java',
  'Spring Boot',
  'Node.js',
  'React',
  'Generative AI',
  'MongoDB',
  'Docker',
  'Redis',
];

export function Footer({ onNavigate }) {
  const currentYear = new Date().getFullYear();
  const footerRef = useRef(null);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const cols = gsap.utils.toArray('.footer-col', el);
      cols.forEach((col, i) => {
        gsap.fromTo(
          col,
          { y: 18, opacity: 0.85 },
          {
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: `top ${96 - i * 2}%`,
              end: 'top 68%',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const navigateSmooth = (sectionId) => {
    if (onNavigate) {
      onNavigate(sectionId);
      return;
    }
    const target = document.getElementById(sectionId);
    if (!target) return;
    const lenis = window.__LENIS_INSTANCE__;
    if (lenis) {
      const targetY = target.getBoundingClientRect().top + window.scrollY;
      const dist = Math.abs(targetY - window.scrollY);
      const duration = Math.min(2.4, Math.max(0.85, 0.75 + (dist / 4500) * 1.4));
      lenis.scrollTo(target, { offset: 0, duration, lock: false });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer
      ref={footerRef}
      className="relative z-10 py-10 px-6 bg-[var(--color-bg)]/72 backdrop-blur-md border-t border-[var(--color-border)]/80"
      role="contentinfo"
    >
      <div className="max-w-[1440px] mx-auto space-y-8">
        {/* Balanced 3-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
          {/* Column 1: Personal Branding */}
          <div className="footer-col space-y-4">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="editorial-heading text-2xl font-medium tracking-tight">
                MITESH<span className="text-[var(--color-accent)]">.</span>
              </span>
              <span className="mono-text-xs text-[var(--color-text-muted)] tracking-widest uppercase">
                Beyond the Code
              </span>
            </div>

            <p className="body-text-sm text-[var(--color-text-muted)] max-w-sm leading-relaxed">
              {profile.title} — building scalable backend architectures and intelligent AI systems.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href={profile.socialLinks.email}
                className="p-2.5 rounded-full bg-[var(--color-surface)]/80 border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all duration-300 focus-visible"
                aria-label="Email Mitesh"
                title={profile.email}
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={profile.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-full bg-[var(--color-surface)]/80 border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all duration-300 focus-visible"
                aria-label="LinkedIn profile"
              >
                <Linkedin className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={profile.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-full bg-[var(--color-surface)]/80 border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all duration-300 focus-visible"
                aria-label="GitHub profile"
              >
                <Github className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links in 2-column Grid */}
          <nav className="footer-col space-y-3" aria-label="Footer quick links">
            <h3 className="mono-text-xs text-[var(--color-accent)] uppercase tracking-widest">
              Quick Links
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2" role="list">
              {QUICK_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateSmooth(link.id);
                    }}
                    className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors duration-200 focus-visible rounded"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Selected Technology Stack */}
          <div className="footer-col md:col-span-2 lg:col-span-1 space-y-3">
            <h3 className="mono-text-xs text-[var(--color-accent)] uppercase tracking-widest">
              Technology Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {CORE_TECH_STACK.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1.5 text-xs font-medium rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/75 text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors duration-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[var(--color-border)]/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="caption-text text-[var(--color-text-muted)]">
            © {currentYear} {profile.name}. All rights reserved.
          </p>

          <p className="caption-text text-[var(--color-text-muted)]">
            Designed with curiosity. Built with purpose.
          </p>

          <button
            type="button"
            onClick={() => navigateSmooth('intro')}
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/80 text-xs font-medium text-[var(--color-text)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all duration-300 focus-visible"
            aria-label="Back to top"
          >
            <span>Back to Top</span>
            <ArrowUp
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
