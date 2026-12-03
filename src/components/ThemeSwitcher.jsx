import { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export function ThemeSwitcher({ position = 'top-right' }) {
  const { theme, toggleTheme } = useTheme();
  const [isPulling, setIsPulling] = useState(false);

  const handlePull = () => {
    if (isPulling) return;
    setIsPulling(true);
    window.__PULL_CORD__?.trigger?.();
    toggleTheme();

    // Reset after animation
    setTimeout(() => setIsPulling(false), 800);
  };

  const positionStyles = {
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
  };

  return (
    <>
      {/* Accessible UI Toggle Button */}
      <button
        onClick={handlePull}
        className={`fixed z-40 p-3 rounded-full bg-[var(--color-bg-alt)] border border-[var(--color-border)] hover:border-[var(--color-text)] transition-all duration-300 focus-visible shadow-lg ${positionStyles[position]}`}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        aria-pressed={theme === 'dark'}
        title={`Current: ${theme === 'light' ? 'Light' : 'Dark'} mode. Click to switch.`}
      >
        {theme === 'light' ? (
          <>
            <Moon className="w-5 h-5 text-[var(--color-text)]" aria-hidden="true" />
            <span className="sr-only">Switch to dark mode</span>
          </>
        ) : (
          <>
            <Sun className="w-5 h-5 text-[var(--color-accent)]" aria-hidden="true" />
            <span className="sr-only">Switch to light mode</span>
          </>
        )}
      </button>

      {/* Pull cord UI indicator */}
      <div
        className={`fixed z-40 ${positionStyles[position]} translate-y-14 pointer-events-none`}
        aria-hidden="true"
      >
        <div className="flex flex-col items-end gap-1 opacity-60 transition-opacity duration-300">
          <div
            className="w-px h-8 bg-[var(--color-border)] relative overflow-hidden"
            style={{
              transformOrigin: 'top',
              transform: isPulling ? 'scaleY(1.5)' : 'scaleY(1)',
            }}
          >
            <div
              className="absolute top-0 left-0 w-full h-full bg-[var(--color-accent)]"
              style={{
                transform: isPulling ? 'translateY(0)' : 'translateY(-100%)',
                transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />
          </div>
          <div
            className={`w-2 h-2 rounded-full border-2 transition-all duration-300 ${
              theme === 'light'
                ? 'border-[var(--color-text)] bg-transparent'
                : 'border-[var(--color-accent)] bg-[var(--color-accent)]'
            }`}
            style={{
              transform: isPulling ? 'scale(1.5)' : 'scale(1)',
            }}
          />
        </div>
      </div>
    </>
  );
}