import { useState, useEffect, useRef } from 'react';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const SECTIONS = [
  { id: 'intro', label: 'Introduction' },
  { id: 'workspace', label: 'Workspace' },
  { id: 'ai-universe', label: 'AI Universe' },
  { id: 'projects', label: 'Projects' },
  { id: 'career', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'story', label: 'My Story' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ onNavigate }) {
  const { theme, toggleTheme, isTransitioning } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('intro');
  const navRef = useRef(null);
  const menuRef = useRef(null);
  const sections = SECTIONS;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const computeActive = () => {
      const vpMid = (window.innerHeight || 1) * 0.45;
      let currentId = SECTIONS[0].id;
      for (let i = 0; i < SECTIONS.length; i++) {
        const el = document.getElementById(SECTIONS[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vpMid && rect.bottom >= vpMid) {
          currentId = SECTIONS[i].id;
          break;
        }
        if (rect.top <= vpMid) {
          currentId = SECTIONS[i].id;
        }
      }
      setActiveSection(currentId);
    };

    computeActive();
    window.addEventListener('scroll', computeActive, { passive: true });
    window.addEventListener('resize', computeActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', computeActive);
      window.removeEventListener('resize', computeActive);
    };
  }, []);

  const handleNavigate = (sectionId) => {
    setIsMenuOpen(false);
    if (onNavigate) onNavigate(sectionId);
    else {
      const element = document.getElementById(sectionId);
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleThemeToggle = (e) => {
    toggleTheme(e);
  };

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ease-out ${
        isScrolled
          ? 'bg-[var(--color-bg)]/90 backdrop-blur-md border-b border-[var(--color-border)]'
          : 'bg-transparent'
      }`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <a
            href="#intro"
            onClick={(e) => { e.preventDefault(); handleNavigate('intro'); }}
            className="flex items-center gap-2 focus-visible"
            aria-label="Go to introduction"
          >
            <span className="editorial-heading text-xl font-medium">MITESH<span className="text-[var(--color-accent)]">.</span></span>
            <span className="hidden md:inline mono-text text-[var(--color-text-muted)] tracking-widest">Beyond the Code</span>
          </a>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-4 xl:gap-6">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => handleNavigate(section.id)}
              className={`relative px-3 py-2 text-sm font-medium transition-colors duration-300 focus-visible rounded ${
                activeSection === section.id
                  ? 'text-[var(--color-text)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
              aria-current={activeSection === section.id ? 'page' : undefined}
            >
              {section.label}
              {activeSection === section.id && (
                <span
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-[var(--color-accent)] rounded-full"
                  aria-hidden="true"
                />
              )}
            </button>
          ))}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={handleThemeToggle}
            disabled={isTransitioning}
            className="relative w-9 h-9 rounded-full bg-[var(--color-bg-alt)] border border-[var(--color-border)] hover:border-[var(--color-accent)] hover:shadow-[0_0_16px_-3px_var(--color-accent)] transition-[border-color,box-shadow,transform] duration-300 flex items-center justify-center overflow-hidden focus-visible disabled:cursor-wait"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            aria-pressed={theme === 'dark'}
          >
            <Sun
              className={`w-[18px] h-[18px] absolute transition-all duration-500 ease-[cubic-bezier(0.65,0,0.25,1)] ${
                theme === 'dark'
                  ? 'opacity-100 rotate-0 scale-100 text-[var(--color-text)]'
                  : 'opacity-0 -rotate-90 scale-50 text-[var(--color-text)]'
              }`}
              aria-hidden="true"
            />
            <Moon
              className={`w-[18px] h-[18px] absolute transition-all duration-500 ease-[cubic-bezier(0.65,0,0.25,1)] ${
                theme === 'light'
                  ? 'opacity-100 rotate-0 scale-100 text-[var(--color-text)]'
                  : 'opacity-0 rotate-90 scale-50 text-[var(--color-text)]'
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="lg:hidden p-2 rounded-lg bg-[var(--color-bg-alt)] border border-[var(--color-border)] hover:border-[var(--color-text)] transition-colors duration-300 focus-visible"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div
          id="mobile-menu"
          ref={menuRef}
          className="lg:hidden overflow-hidden bg-[var(--color-bg)] border-t border-[var(--color-border)] animate-slide-down"
          role="dialog"
          aria-label="Navigation menu"
        >
          <div className="px-6 py-4 space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => handleNavigate(section.id)}
                className={`w-full text-left px-4 py-3 rounded-lg text-base font-medium transition-colors duration-300 focus-visible ${
                  activeSection === section.id
                    ? 'bg-[var(--color-accent)] text-[var(--color-bg)]'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg-alt)]'
                }`}
                aria-current={activeSection === section.id ? 'page' : undefined}
              >
                {section.label}
              </button>
            ))}

            <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-between">
              <span className="caption-text">Theme</span>
              <button
                type="button"
                onClick={handleThemeToggle}
                disabled={isTransitioning}
                className="relative w-9 h-9 rounded-full bg-[var(--color-bg-alt)] border border-[var(--color-border)] hover:border-[var(--color-accent)] hover:shadow-[0_0_16px_-3px_var(--color-accent)] transition-[border-color,box-shadow] duration-300 flex items-center justify-center overflow-hidden focus-visible disabled:cursor-wait"
                aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                aria-pressed={theme === 'dark'}
              >
                <Sun
                  className={`w-[18px] h-[18px] absolute transition-all duration-500 ease-[cubic-bezier(0.65,0,0.25,1)] ${
                    theme === 'dark' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
                  }`}
                  aria-hidden="true"
                />
                <Moon
                  className={`w-[18px] h-[18px] absolute transition-all duration-500 ease-[cubic-bezier(0.65,0,0.25,1)] ${
                    theme === 'light' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 rotate-90 scale-50'
                  }`}
                  aria-hidden="true"
                />
                <span className="sr-only">{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;