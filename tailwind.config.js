/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dark Theme (Primary)
        obsidian: '#070708',
        'deep-carbon': '#101012',
        graphite: '#19191D',
        platinum: '#F5F5F5',
        'muted-silver': '#A1A1AA',
        'electric-lime': '#C6F432',
        'metallic-grey': '#737780',

        // Light Theme
        'warm-porcelain': '#F5F5F0',
        'soft-silver': '#E7E7E2',
        'carbon-black': '#141414',
        'muted-grey': '#626262',
        'deep-green': '#476500',

        // Semantic aliases (used via CSS variables)
        bg: 'var(--color-bg)',
        'bg-alt': 'var(--color-bg-alt)',
        text: 'var(--color-text)',
        'text-muted': 'var(--color-text-muted)',
        accent: 'var(--color-accent)',
        border: 'var(--color-border)',
      },
      fontFamily: {
        // Display headings - Space Grotesk as primary
        display: ['Space Grotesk', 'Manrope', 'Satoshi', 'system-ui', 'sans-serif'],
        // Editorial - elegant serif
        editorial: ['Playfair Display', 'Georgia', 'serif'],
        // Body text
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        // Technical labels
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        // Cinematic headline sizes using clamp()
        'cinematic-xl': ['clamp(3.5rem, 8vw, 8rem)', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'cinematic-lg': ['clamp(2.5rem, 6vw, 5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'cinematic-md': ['clamp(1.75rem, 4vw, 3rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'cinematic-sm': ['clamp(1.25rem, 2.5vw, 2rem)', { lineHeight: '1.2', letterSpacing: '0' }],
        // Editorial subheadings
        'editorial-lg': ['clamp(1.5rem, 3vw, 2.25rem)', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'editorial-md': ['clamp(1.125rem, 2vw, 1.5rem)', { lineHeight: '1.3', letterSpacing: '0' }],
        'editorial-sm': ['clamp(1rem, 1.5vw, 1.125rem)', { lineHeight: '1.4', letterSpacing: '0' }],
        // Body text
        'body-lg': ['clamp(1.125rem, 1.5vw, 1.25rem)', { lineHeight: '1.7', letterSpacing: '0' }],
        'body-md': ['clamp(1rem, 1.25vw, 1.125rem)', { lineHeight: '1.6', letterSpacing: '0' }],
        'body-sm': ['clamp(0.875rem, 1vw, 1rem)', { lineHeight: '1.5', letterSpacing: '0' }],
        // Caption
        'caption': ['clamp(0.75rem, 0.875vw, 0.875rem)', { lineHeight: '1.5', letterSpacing: '0.01em' }],
        // Mono
        'mono-sm': ['clamp(0.75rem, 0.875vw, 0.875rem)', { lineHeight: '1.5', letterSpacing: '0.05em' }],
        'mono-xs': ['clamp(0.625rem, 0.75vw, 0.75rem)', { lineHeight: '1.5', letterSpacing: '0.08em' }],
      },
      spacing: {
        'space-4xs': '0.125rem',  // 2px
        'space-3xs': '0.25rem',   // 4px
        'space-2xs': '0.375rem',  // 6px
        'space-xs': '0.5rem',     // 8px
        'space-sm': '0.75rem',    // 12px
        'space-md': '1rem',       // 16px
        'space-lg': '1.5rem',     // 24px
        'space-xl': '2rem',       // 32px
        'space-2xl': '3rem',      // 48px
        'space-3xl': '4rem',      // 64px
        'space-4xl': '6rem',      // 96px
        'space-5xl': '8rem',      // 128px
      },
      animation: {
        // Premium motion durations
        'entrance-fast': 'entranceFast 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'entrance': 'entrance 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'entrance-slow': 'entranceSlow 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-down': 'slideDown 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'reveal': 'reveal 1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        // Staggered text
        'text-reveal': 'textReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        // Micro-interactions
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s ease-in-out infinite',
      },
      keyframes: {
        entranceFast: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        entrance: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        entranceSlow: {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        reveal: {
          '0%': { opacity: '0', clipPath: 'inset(100% 0 0 0)' },
          '100%': { opacity: '1', clipPath: 'inset(0 0 0 0)' },
        },
        textReveal: {
          '0%': { opacity: '0', transform: 'translateY(100%)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      transitionTimingFunction: {
        'premium': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'premium-sharp': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'premium-soft': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      },
      transitionDuration: {
        'micro': '150ms',
        'fast': '200ms',
        'normal': '300ms',
        'slow': '500ms',
        'cinematic': '800ms',
      },
      boxShadow: {
        'premium-sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'premium': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'premium-lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'premium-xl': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
        'premium-glow': '0 0 40px -10px rgb(198 244 50 / 0.3)',
        'premium-inner': 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
      },
      backdropBlur: {
        'premium': '20px',
        'premium-lg': '40px',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'premium-mesh': 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath d="M30 0L60 30L30 60L0 30Z" fill="none" stroke="%23C6F432" stroke-width="0.5" opacity="0.1"%3E%3C/path%3E%3C/svg%3E")',
      },
    },
  },
  plugins: [],
}