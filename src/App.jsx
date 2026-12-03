import { useState, useEffect, useCallback, useRef, Component } from 'react';
import { ExternalLink, Check, Copy, ArrowUp, Download } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { ExperienceCanvas } from './experience/ExperienceCanvas';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ScrollProgress } from './components/ScrollProgress';
import { Footer } from './components/Footer';
import { HeroSocialRail } from './components/HeroSocialRail';
import { profile, skills, contactInfo, storyChapters, hackathonMilestone } from './data/profile';
import { experience } from './data/experience';
import { getFeaturedProjects, getExploreAllReposUrl } from './data/projects';
import { getFeaturedAchievements, getAllVerifiedAchievements } from './data/achievements';
import './styles/globals.css';

gsap.registerPlugin(ScrollTrigger);

const SECTIONS = [
  { id: 'intro', label: 'Introduction', component: 'IntroScene' },
  { id: 'workspace', label: 'Workspace', component: 'WorkspaceScene' },
  { id: 'ai-universe', label: 'AI Universe', component: 'AIUniverseScene' },
  { id: 'projects', label: 'Projects', component: 'ProjectsScene' },
  { id: 'career', label: 'Experience', component: 'CareerScene' },
  { id: 'achievements', label: 'Achievements', component: 'AchievementScene' },
  { id: 'story', label: 'My Story', component: 'StoryScene' },
  { id: 'contact', label: 'Contact', component: 'ContactScene' },
];

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error('3D Canvas error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return <div className="canvas-container canvas-fallback-bg" aria-hidden="true" />;
    }
    return this.props.children;
  }
}

function PortfolioContent() {
  const { theme, toggleTheme } = useTheme();
  const [isLoaded, setIsLoaded] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [lenisInstance, setLenisInstance] = useState(null);
  const heroContainerRef = useRef(null);

  const handleRevealStart = useCallback(() => {
    const hero = heroContainerRef.current;
    if (!hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const heroChildren = Array.from(hero.children);
    const navEl = document.querySelector('nav');

    gsap.fromTo(
      hero,
      { scale: 0.985, y: 14 },
      { scale: 1, y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' }
    );

    if (heroChildren.length > 0) {
      gsap.fromTo(
        heroChildren,
        { y: 16, opacity: 0.08 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    if (navEl) {
      gsap.fromTo(
        navEl,
        { y: -12, opacity: 0.1 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
  }, []);

  // Initialize single coordinated Lenis + GSAP ScrollTrigger loop
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    if (prefersReducedMotion || isCoarsePointer) {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    setLenisInstance(lenis);
    window.__LENIS_INSTANCE__ = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const refreshId = setTimeout(() => ScrollTrigger.refresh(), 120);

    return () => {
      clearTimeout(refreshId);
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__LENIS_INSTANCE__ = null;
      setLenisInstance(null);
    };
  }, []);

  // Bidirectional reversible scroll animations for headings and cards across sections 2-8
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const headings = gsap.utils.toArray('main section:not(#intro) h2');
      headings.forEach((heading) => {
        gsap.fromTo(
          heading,
          { y: 20, opacity: 0.86 },
          {
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: heading,
              start: 'top 92%',
              end: 'top 58%',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      const cards = gsap.utils.toArray('main section:not(#intro) .card-premium');
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 24, scale: 0.985, opacity: 0.85 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 94%',
              end: 'top 60%',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    });

    return () => ctx.revert();
  }, []);

  // Distance-aware cinematic navigation (interruptible by manual scroll)
  const handleNavigate = useCallback((sectionId) => {
    const element = document.getElementById(sectionId);
    if (!element) return;

    const targetY = element.getBoundingClientRect().top + window.scrollY;
    const distance = Math.abs(targetY - window.scrollY);
    const duration = Math.min(2.4, Math.max(0.85, 0.75 + (distance / 4500) * 1.4));

    if (lenisInstance) {
      lenisInstance.scrollTo(element, {
        offset: 0,
        duration,
        lock: false,
      });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, [lenisInstance]);

  // Copy email helper
  const handleCopyEmail = useCallback((e) => {
    e.preventDefault();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(profile.email).then(() => {
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2500);
      }).catch(() => {
        window.location.href = profile.socialLinks.email;
      });
    } else {
      window.location.href = profile.socialLinks.email;
    }
  }, []);

  const handleFormSubmit = useCallback((e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    console.log('Form submitted:', data);
    setFormSubmitted(true);
    e.target.reset();
    setTimeout(() => setFormSubmitted(false), 5000);
  }, []);

  const aiCategory = skills.categories.find((c) => c.name === 'AI Engineering');

  return (
    <div className="relative min-h-screen overflow-x-hidden text-[var(--color-text)]">
      {/* Layer 2: Persistent WebGL Background Canvas */}
      <CanvasErrorBoundary>
        <ExperienceCanvas
          quality="high"
          theme={theme}
          onLoad={() => setCanvasReady(true)}
        />
      </CanvasErrorBoundary>

      {/* Layer 5: Temporary Cinematic Preloader */}
      <Preloader
        onComplete={() => setIsLoaded(true)}
        onRevealStart={handleRevealStart}
        isReady={canvasReady}
      />

      {/* Layer 4: Custom Cursor, Navbar & Scroll Progress */}
      <CustomCursor enabled={isLoaded && typeof window !== 'undefined' && !window.matchMedia('(pointer: coarse)').matches} />
      <Navbar theme={theme} onThemeToggle={toggleTheme} onNavigate={handleNavigate} />
      <ScrollProgress sections={SECTIONS} onNavigate={handleNavigate} />

      {/* Layer 3: Readable Centered HTML Portfolio Content */}
      <main id="main-content" className="relative z-10">
        {/* Chapter 01: Introduction */}
        <section
          id="intro"
          className="relative min-h-screen flex flex-col justify-center items-center px-6 pt-20 pb-10"
          aria-labelledby="intro-heading"
        >
          <div
            ref={heroContainerRef}
            className="content-layer w-full max-w-[1100px] mx-auto flex flex-col items-center text-center gap-5 md:gap-6 px-4 py-6 rounded-3xl"
            style={{
              background:
                'radial-gradient(ellipse 75% 65% at 50% 48%, color-mix(in srgb, var(--color-bg) 68%, transparent) 0%, transparent 100%)',
            }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/80 mono-text-xs text-[var(--color-accent)] tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" aria-hidden="true" />
              {profile.availability}
            </span>

            <h1
              id="intro-heading"
              className="font-display font-medium tracking-tight leading-[1.04]"
              style={{ fontSize: 'clamp(2.5rem, 6.2vw, 5.25rem)' }}
            >
              Hi, I&apos;m{' '}
              <span className="text-[var(--color-accent)]">Mitesh.</span>
            </h1>

            <p
              className="font-display font-normal text-[var(--color-text)] tracking-tight"
              style={{ fontSize: 'clamp(1.125rem, 2.2vw, 1.75rem)' }}
            >
              {profile.title}
            </p>

            <p className="body-text text-[var(--color-text-muted)] max-w-2xl mx-auto">
              {profile.bio}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-2 border-t border-[var(--color-border)]/70">
              {profile.brandTagline.map((line, i) => (
                <p key={i} className="editorial-subheading-sm text-[var(--color-text-muted)]">
                  {line}
                </p>
              ))}
            </div>

            {/* Centered Single Primary CTA Button */}
            <div className="flex items-center justify-center pt-2">
              <button
                onClick={() => handleNavigate('projects')}
                className="btn-primary"
                aria-label="Explore my projects"
              >
                <span>{profile.ctaText.primary}</span>
              </button>
            </div>

            {/* Mobile Horizontal Social Profile Links */}
            <HeroSocialRail isRevealed={isLoaded} variant="inline" />

            {/* Scroll indicator inside flow so hero fits initial viewport */}
            <button
              type="button"
              onClick={() => handleNavigate('workspace')}
              className="scroll-indicator mt-4 md:mt-6 hover:opacity-100 focus-visible rounded-lg px-3 py-1"
              aria-label="Scroll to Workspace section"
            >
              <span className="uppercase">Scroll to Explore</span>
              <svg className="w-5 h-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </button>
          </div>

          {/* Desktop & Tablet Bottom-Left Social Rail */}
          <HeroSocialRail isRevealed={isLoaded} variant="rail" />
        </section>

        {/* Chapter 02: Workspace */}
        <section
          id="workspace"
          className="section-container min-h-screen flex flex-col justify-center px-6 py-24"
          aria-labelledby="workspace-heading"
        >
          <div className="content-layer max-w-[1100px] mx-auto w-full space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <span className="mono-text text-[var(--color-accent)] tracking-widest uppercase">
                Engineering Systems
              </span>
              <h2 id="workspace-heading" className="display-heading-md">
                Engineering systems. Solving problems.
              </h2>
              <p className="body-text text-[var(--color-text-muted)]">
                Building robust backend architectures, scalable APIs, and intelligent systems that power real-world applications.
              </p>
            </div>

            {/* Centered Balanced Grid of Skill Categories */}
            <div className="space-y-6">
              <h3 className="editorial-subheading text-lg font-medium text-center">Technical Skills</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {skills.categories.map((category) => (
                  <div
                    key={category.name}
                    className="p-6 rounded-2xl bg-[var(--color-surface)]/85 backdrop-blur-sm border border-[var(--color-border)] card-premium"
                  >
                    <h4 className="mono-text text-[var(--color-accent)] mb-4">{category.name}</h4>
                    <div className="flex flex-wrap gap-2">
                      {category.items.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 text-xs rounded-full border border-[var(--color-border)] bg-[var(--color-bg)]/60 text-[var(--color-text-muted)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Chapter 03: AI Universe */}
        <section
          id="ai-universe"
          className="section-container min-h-screen flex flex-col justify-center px-6 py-24"
          aria-labelledby="ai-heading"
        >
          <div className="content-layer max-w-[1100px] mx-auto w-full text-center">
            <div className="space-y-8 max-w-3xl mx-auto">
              <div className="space-y-4">
                <span className="mono-text text-[var(--color-accent)] tracking-widest uppercase">
                  Beyond Programming
                </span>
                <h2 id="ai-heading" className="display-heading-md">
                  Beyond programming. Towards intelligence.
                </h2>
                <p className="body-text text-[var(--color-text-muted)] max-w-xl mx-auto">
                  Exploring the frontiers of artificial intelligence, machine learning, and generative AI to build systems that understand, reason, and create.
                </p>
              </div>

              {aiCategory && (
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  {aiCategory.items.map((item) => (
                    <span
                      key={item}
                      className="px-4 py-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/80 text-sm text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors duration-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Chapter 04: Projects */}
        <section
          id="projects"
          className="section-container min-h-screen flex flex-col justify-center px-6 py-24"
          aria-labelledby="projects-heading"
        >
          <div className="content-layer max-w-[1100px] mx-auto w-full space-y-12">
            <div className="space-y-4 text-center max-w-2xl mx-auto">
              <span className="mono-text text-[var(--color-accent)] tracking-widest uppercase">
                Selected Work
              </span>
              <h2 id="projects-heading" className="display-heading-md">
                Selected Work
              </h2>
              <p className="body-text text-[var(--color-text-muted)]">
                A collection of projects showcasing backend engineering, AI systems, and full-stack development.
              </p>
            </div>

            {/* Five Centered Project Cards */}
            <div className="space-y-8">
              {getFeaturedProjects().map((project) => (
                <article
                  key={project.id}
                  className="p-7 md:p-9 rounded-2xl bg-[var(--color-surface)]/85 backdrop-blur-sm border border-[var(--color-border)] card-premium max-w-3xl mx-auto flex flex-col items-center text-center"
                >
                  <div className="space-y-5 w-full">
                    <div className="flex items-center justify-center gap-3 flex-wrap">
                      <span className="px-3 py-1 text-xs font-medium rounded-full bg-[var(--color-accent)] text-[var(--color-bg)]">
                        {project.number}
                      </span>
                      <span className="mono-text text-[var(--color-text-muted)]">{project.year}</span>
                      <span className="caption-text text-[var(--color-text-subtle)]">{project.category}</span>
                    </div>

                    <div>
                      <h3 className="editorial-heading text-2xl md:text-3xl font-medium mb-2">{project.title}</h3>
                      <p className="editorial-subheading text-base md:text-lg">{project.subtitle}</p>
                    </div>

                    <p className="body-text text-[var(--color-text-muted)] max-w-2xl mx-auto">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap justify-center gap-2">
                      {project.techStack?.slice(0, 8).map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 text-xs font-medium rounded-full border border-[var(--color-border)] bg-[var(--color-bg)]/50 text-[var(--color-text-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {(project.note || project.disclaimer) && (
                      <p className="caption-text text-[var(--color-text-subtle)] max-w-xl mx-auto pt-2 border-t border-[var(--color-border)]/60">
                        {project.note || project.disclaimer}
                      </p>
                    )}

                    {(project.github || project.liveDemo) && (
                      <div className="flex flex-wrap justify-center gap-3 pt-2">
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary gap-2"
                          >
                            <span>View Code</span>
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </a>
                        )}
                        {project.liveDemo && (
                          <a
                            href={project.liveDemo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary gap-2"
                          >
                            <span>Live Demo</span>
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Link to all repositories */}
            <div className="text-center pt-6 border-t border-[var(--color-border)]">
              <a
                href={getExploreAllReposUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary inline-flex items-center gap-2"
              >
                <span>Explore All Repositories</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Chapter 05: Experience */}
        <section
          id="career"
          className="section-container min-h-screen flex flex-col justify-center px-6 py-24"
          aria-labelledby="career-heading"
        >
          <div className="content-layer max-w-[1100px] mx-auto w-full space-y-12">
            <div className="space-y-4 text-center max-w-2xl mx-auto">
              <span className="mono-text text-[var(--color-accent)] tracking-widest uppercase">
                Professional Journey
              </span>
              <h2 id="career-heading" className="display-heading-md">
                Experience Journey
              </h2>
              <p className="body-text text-[var(--color-text-muted)]">
                From student leadership to AI research and full-stack engineering — each role shaped my path toward building intelligent systems.
              </p>
            </div>

            {/* Experience Timeline */}
            <div className="space-y-6 max-w-4xl mx-auto" role="list" aria-label="Professional experience">
              {experience.map((exp) => (
                <article
                  key={exp.id}
                  className="p-6 md:p-7 rounded-2xl bg-[var(--color-surface)]/85 backdrop-blur-sm border border-[var(--color-border)] card-premium"
                  role="listitem"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-1 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-[var(--color-accent)] flex-shrink-0" aria-hidden="true" />
                        <span className="mono-text text-[var(--color-accent)]">{exp.period}</span>
                      </div>
                      <p className="caption-text text-[var(--color-text-muted)]">{exp.duration} · {exp.location}</p>
                    </div>
                    <div className="lg:col-span-3 space-y-4">
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <h3 className="editorial-heading text-xl font-medium">{exp.role}</h3>
                        <span className="text-[var(--color-text-muted)]">at</span>
                        <span className="font-medium text-[var(--color-text)]">{exp.organization}</span>
                        {exp.verified && (
                          <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30">
                            Verified
                          </span>
                        )}
                        {exp.program && (
                          <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-[var(--color-bg)] text-[var(--color-text-muted)] border border-[var(--color-border)]">
                            {exp.program}
                          </span>
                        )}
                      </div>
                      <p className="body-text text-[var(--color-text-muted)]">{exp.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {exp.technologies.map((tech) => (
                          <span key={tech} className="px-2.5 py-1 text-xs rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)]">
                            {tech}
                          </span>
                        ))}
                      </div>
                      <ul className="space-y-1.5" role="list">
                        {exp.achievements.map((achievement, i) => (
                          <li key={i} className="caption-text text-[var(--color-text-muted)] flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] mt-2 flex-shrink-0" aria-hidden="true" />
                            <span>{achievement}</span>
                          </li>
                        ))}
                      </ul>
                      {exp.note && (
                        <p className="caption-text text-[var(--color-text-subtle)] pt-2 border-t border-[var(--color-border)]/60">
                          {exp.note}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter 06: Achievements */}
        <section
          id="achievements"
          className="section-container min-h-screen flex flex-col justify-center px-6 py-24"
          aria-labelledby="achievements-heading"
        >
          <div className="content-layer max-w-[1100px] mx-auto w-full space-y-12">
            <div className="space-y-4 text-center max-w-2xl mx-auto">
              <span className="mono-text text-[var(--color-accent)] tracking-widest uppercase">
                Recognition
              </span>
              <h2 id="achievements-heading" className="display-heading-md">
                Hall of Achievements
              </h2>
              <p className="body-text text-[var(--color-text-muted)]">
                Milestones and recognitions that mark the journey from curiosity to engineering intelligent solutions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" role="list" aria-label="Achievements">
              {getFeaturedAchievements().map((achievement) => (
                <article
                  key={achievement.id}
                  className="p-6 rounded-2xl bg-[var(--color-surface)]/85 backdrop-blur-sm border border-[var(--color-border)] card-premium group"
                  role="listitem"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-text text-[var(--color-accent)]">{achievement.date}</span>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30">
                        {achievement.category}
                      </span>
                    </div>
                    <h3 className="editorial-heading text-lg font-medium group-hover:text-[var(--color-accent)] transition-colors duration-300">
                      {achievement.title}
                    </h3>
                    <p className="editorial-subheading text-sm">{achievement.subtitle}</p>
                    <p className="body-text text-[var(--color-text-muted)] text-sm">{achievement.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {achievement.skills.slice(0, 4).map((skill) => (
                        <span key={skill} className="px-2 py-0.5 text-xs rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)]">
                          {skill}
                        </span>
                      ))}
                    </div>
                    {achievement.note && (
                      <p className="caption-text text-[var(--color-text-muted)] pt-2 border-t border-[var(--color-border)]">
                        {achievement.note}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Internship Completions */}
            <div className="pt-8 border-t border-[var(--color-border)]">
              <h3 className="editorial-subheading text-lg font-medium mb-6 text-center">Internship Completions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {getAllVerifiedAchievements().filter((a) => a.type === 'internship').map((achievement) => (
                  <article
                    key={achievement.id}
                    className="p-6 rounded-2xl bg-[var(--color-surface)]/85 backdrop-blur-sm border border-[var(--color-border)] card-premium"
                    role="listitem"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="mono-text text-[var(--color-accent)]">{achievement.date}</span>
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30">
                          {achievement.category}
                        </span>
                      </div>
                      <h4 className="editorial-heading text-base font-medium">{achievement.title}</h4>
                      <p className="editorial-subheading text-sm">{achievement.subtitle}</p>
                      <p className="body-text text-[var(--color-text-muted)] text-sm">{achievement.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {achievement.skills.slice(0, 4).map((skill) => (
                          <span key={skill} className="px-2 py-0.5 text-xs rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)]">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Chapter 07: My Story */}
        <section
          id="story"
          className="section-container min-h-screen flex flex-col justify-center px-6 py-24"
          aria-labelledby="story-heading"
        >
          <div className="content-layer max-w-[1100px] mx-auto w-full space-y-12">
            <div className="space-y-4 text-center max-w-2xl mx-auto">
              <span className="mono-text text-[var(--color-accent)] tracking-widest uppercase">
                Personal Journey
              </span>
              <h2 id="story-heading" className="display-heading-md">
                Every line of code has a story.
              </h2>
              <p className="editorial-subheading text-xl">
                From curiosity to engineering intelligent solutions.
              </p>
            </div>

            {/* Story Timeline */}
            <div className="relative max-w-3xl mx-auto">
              <div className="absolute left-7 md:left-8 top-0 bottom-0 w-px bg-[var(--color-border)]" aria-hidden="true" />

              {[...storyChapters, hackathonMilestone].map((chapter, index) => (
                <article
                  key={chapter.year || `hackathon-${index}`}
                  className="relative pl-16 md:pl-20 pb-10 last:pb-0"
                >
                  <div className="absolute left-0 top-1 flex items-center justify-center w-14 md:w-16 h-14 md:h-16">
                    <div className="relative z-10 w-4 h-4 rounded-full bg-[var(--color-accent)] border-4 border-[var(--color-bg)]" aria-hidden="true" />
                  </div>
                  <div className="p-6 rounded-2xl bg-[var(--color-surface)]/85 backdrop-blur-sm border border-[var(--color-border)] card-premium">
                    <div className="flex items-baseline gap-3 mb-2 flex-wrap">
                      <span className="mono-text text-[var(--color-accent)] text-lg font-medium">
                        {chapter.year || 'Milestone'}
                      </span>
                      <h3 className="editorial-heading text-xl font-medium">{chapter.title}</h3>
                    </div>
                    <p className="body-text text-[var(--color-text-muted)]">{chapter.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter 08: Contact */}
        <section
          id="contact"
          className="section-container min-h-screen flex flex-col justify-center px-6 py-24"
          aria-labelledby="contact-heading"
        >
          <div className="content-layer max-w-[1100px] mx-auto w-full space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <span className="mono-text text-[var(--color-accent)] tracking-widest uppercase">
                Get in touch
              </span>
              <h2 id="contact-heading" className="display-heading-md">
                {contactInfo.heading}
              </h2>
              <p className="body-text text-[var(--color-text-muted)]">
                {contactInfo.supportingText}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start max-w-5xl mx-auto">
              {/* Contact Links */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                  {contactInfo.ctaButtons.map((btn) => {
                    if (btn.label === 'Copy Email') {
                      return (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={handleCopyEmail}
                          className="flex items-center justify-between gap-3 px-6 py-4 rounded-xl border bg-[var(--color-surface)]/85 text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all duration-300"
                        >
                          <span className="font-medium">
                            {copiedEmail ? 'Email Copied!' : btn.label}
                          </span>
                          {copiedEmail ? (
                            <Check className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      );
                    }

                    if (btn.label === 'Back to Top') {
                      return (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={() => handleNavigate('intro')}
                          className="flex items-center justify-between gap-3 px-6 py-4 rounded-xl border bg-[var(--color-surface)]/85 text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all duration-300"
                        >
                          <span className="font-medium">{btn.label}</span>
                          <ArrowUp className="w-4 h-4" aria-hidden="true" />
                        </button>
                      );
                    }

                    return (
                      <a
                        key={btn.label}
                        href={btn.href}
                        target={btn.external ? '_blank' : undefined}
                        rel={btn.external ? 'noopener noreferrer' : undefined}
                        download={btn.download}
                        className={`flex items-center justify-between gap-3 px-6 py-4 rounded-xl border transition-all duration-300 ${
                          btn.variant === 'primary'
                            ? 'bg-[var(--color-accent)] text-[var(--color-bg)] border-[var(--color-accent)] hover:shadow-[var(--shadow-glow)]'
                            : 'bg-[var(--color-surface)]/85 text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]'
                        }`}
                      >
                        <span className="font-medium">{btn.label}</span>
                        {btn.external && <ExternalLink className="w-4 h-4" aria-hidden="true" />}
                        {btn.download && <Download className="w-4 h-4" aria-hidden="true" />}
                      </a>
                    );
                  })}
                </div>

                <div className="pt-6 border-t border-[var(--color-border)] space-y-2">
                  <p className="editorial-subheading text-lg">{contactInfo.closingText}</p>
                  <p className="caption-text text-[var(--color-text-muted)]">{contactInfo.location}</p>
                </div>
              </div>

              {/* Contact Form */}
              <div className="p-7 md:p-8 rounded-2xl bg-[var(--color-surface)]/85 backdrop-blur-sm border border-[var(--color-border)] card-premium">
                <h3 className="editorial-heading text-2xl font-medium mb-6">Send a Message</h3>
                <form className="space-y-5" onSubmit={handleFormSubmit}>
                  {contactInfo.formFields.map((field) => (
                    <div key={field.name} className="space-y-1">
                      <label htmlFor={field.name} className="label-premium">
                        {field.label} {field.required && <span className="text-[var(--color-accent)]" aria-hidden="true">*</span>}
                      </label>
                      {field.type === 'textarea' ? (
                        <textarea
                          id={field.name}
                          name={field.name}
                          required={field.required}
                          placeholder={field.placeholder}
                          rows={4}
                          className="input-premium"
                        />
                      ) : (
                        <input
                          type={field.type}
                          id={field.name}
                          name={field.name}
                          required={field.required}
                          placeholder={field.placeholder}
                          className="input-premium"
                        />
                      )}
                    </div>
                  ))}
                  <button type="submit" className="btn-primary w-full">
                    <span>Send Message</span>
                  </button>
                  {formSubmitted && (
                    <p className="text-sm text-[var(--color-accent)] text-center pt-1" role="status">
                      Thank you! Your message has been recorded.
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PortfolioContent />
    </ThemeProvider>
  );
}
