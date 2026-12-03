# ARCHITECTURE.md — Mitesh Lohar Portfolio Technical Architecture

## System Overview

The portfolio is a React 18 + Three.js (React Three Fiber) single-page application with scroll-driven cinematic 3D experiences. Built with Vite, Tailwind CSS, GSAP, and Lenis for smooth scrolling.

### Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | React | 18.3.1 | UI framework |
| Build | Vite | 5.3.5 | Dev server, bundler |
| Styling | Tailwind CSS | 3.4.7 | Utility-first CSS |
| 3D Engine | Three.js | 0.166.1 | WebGL rendering |
| R3F | @react-three/fiber | 8.16.8 | React renderer for Three.js |
| Helpers | @react-three/drei | 9.108.0 | Useful R3F components |
| Post-process | @react-three/postprocessing | 2.16.2 | Bloom, vignette, noise |
| Animation | GSAP | 3.12.5 | Timeline animations |
| Scroll | Lenis | 1.1.14 | Smooth scrolling |
| Icons | Lucide React | 0.414.0 | SVG icons |
| Motion | Framer Motion | 11.3.19 | React animations |

---

## Core Architecture

### 1. Application Entry (`src/main.jsx` → `src/App.jsx`)

```
App.jsx (ThemeProvider)
  └── PortfolioContent
        ├── Preloader (asset loading)
        ├── CustomCursor (desktop only)
        ├── Navbar (navigation, theme toggle)
        ├── ScrollProgress (chapter indicator)
        ├── Main Content (8 HTML sections)
        │     ├── #intro (Chapter 01)
        │     ├── #workspace (Chapter 02)
        │     ├── #ai-universe (Chapter 03)
        │     ├── #projects (Chapter 04)
        │     ├── #career (Chapter 05)
        │     ├── #achievements (Chapter 06)
        │     ├── #story (Chapter 07)
        │     └── #contact (Chapter 08)
        ├── Footer
        └── ExperienceCanvas (3D WebGL layer)
              ├── QualityManager
              ├── Lighting
              ├── CameraController
              └── SceneManager (8 scenes)
```

### 2. Three.js Experience Layer

**Canvas Configuration** (`ExperienceCanvas.jsx`):
- Camera: FOV 50, near 0.1, far 200
- Renderer: sRGB output, ACESFilmic tone mapping, PCFSoft shadows
- DPR: Adaptive (1-2 based on quality tier)
- Alpha: true (transparent background for HTML overlay)

**Scene Graph**:
```
Canvas
  ├── Color (background)
  ├── QualityManager
  ├── Lighting (Environment + Lights)
  ├── CameraController
  ├── SceneManager
  │     ├── IntroScene
  │     ├── WorkspaceScene
  │     ├── AIUniverseScene
  │     ├── ProjectsScene
  │     ├── CareerScene
  │     ├── AchievementScene
  │     ├── StoryScene
  │     └── ContactScene
  └── EffectComposer (optional)
        ├── Bloom
        ├── Vignette
        └── Noise
```

### 3. Unified Scroll System

**Problem Solved**: Previous implementation had Lenis + ScrollTrigger conflict causing janky scrolling.

**Solution** (`src/hooks/useSmoothScroll.js`):
- Single global Lenis instance (`window.__LENIS_INSTANCE__`)
- ScrollTrigger.scrollerProxy for synchronization
- RAF loop drives Lenis, ScrollTrigger updates on scroll event
- Refs for high-frequency values (no React re-renders on scroll)
- IntersectionObserver for active section detection

**Key Exports**:
- `useSmoothScroll()` — Lenis instance + scroll helpers
- `useSectionProgress()` — Active section detection
- `useScrollAnimation()` — High-frequency scroll refs
- `useParallax()` — Parallax offset values
- `useScrollTrigger()` — IntersectionObserver callbacks

### 4. Adaptive Quality System (`src/hooks/useAdaptiveQuality.js`)

**4 Quality Tiers**:
| Tier | DPR | Shadows | Post-Process | Particles | Target FPS |
|------|-----|---------|--------------|-----------|------------|
| ULTRA | [1,2] | ✓ | Bloom+Vignette+Noise | 1.5x | 60 |
| HIGH | [1,1.5] | ✓ | Bloom+Vignette | 1.0x | 60 |
| MEDIUM | [1,1.25] | ✓ | None | 0.6x | 45 |
| LOW | [1,1] | ✗ | None | 0.3x | 30 |

**Features**:
- Auto-detection based on hardware concurrency, device memory, user agent
- FPS monitoring (60-frame rolling average)
- Automatic up/down scaling with hysteresis
- User preference saved to localStorage
- Manual override via `setQualityTier()`

### 5. Scene Manager (`src/experience/SceneManager.jsx`)

**Architecture**:
- 8 scenes defined in array with metadata
- `useScrollProgress` hook provides section progress refs
- `useFrame` updates scene progress refs from scroll (no setState)
- CustomEvent dispatched for CameraController
- Scenes receive `progress` (0-1), `isVisible`, `quality`, `theme`

**Scene Interface**:
```jsx
function Scene({ progress, quality, theme, isVisible, index }) {
  // progress: 0-1 scroll progress through this section
  // isVisible: boolean, true when progress > 0
  // Return: <group> with scene content
}
```

### 6. Camera Controller (`src/experience/CameraController.jsx`)

**Cinematic Keyframes** (`src/three/cameras/CinematicCamera.jsx`):
- 8 keyframes, one per scene
- Position, rotation (quaternion), target, FOV per keyframe
- Ease-out cubic interpolation
- Mouse parallax (optional, toggleable)

**Animation Loop**:
- Reads scene progress from CustomEvent
- Interpolates between keyframe start/end
- Delta-time damped lerp/slerp for smooth motion
- Applies parallax offset to position and lookAt

### 7. Lighting System (`src/experience/Lighting.jsx`)

**Procedural HDRI** (no external files):
- Environment with 5-6 Lightformers
- Theme-aware colors and intensities
- Resolution scales with quality (512/256/128)

**Light Rig**:
- AmbientLight (base)
- HemisphereLight (sky/ground)
- Key DirectionalLight (shadows, 2048 map)
- Fill DirectionalLight (no shadows)
- Rim DirectionalLight (no shadows)
- Accent SpotLight (colored)
- 3 PointLights (scene highlights)

**ContactShadows** for ground contact.

### 8. Premium Material System (`src/three/materials/premiumMaterials.js`)

**Material Library**:
- 15+ predefined PBR materials
- Theme-aware factory: `createThemeMaterials(isDark)`
- All MeshPhysicalMaterial with clearcoat
- Emissive variants for accents

**Key Materials**:
- `obsidianMaterial`, `deepCarbonMaterial`, `graphiteMaterial`
- `brushedTitaniumMaterial`, `polishedChromeMaterial`
- `smokedGlassMaterial`, `clearGlassMaterial`
- `electricLimeMaterial`, `electricLimeEmissiveMaterial`
- `floorMaterialDark`, `floorMaterialLight`

### 9. Procedural Geometries (`src/three/geometries/proceduralGeometries.js`)

**Generators**:
- `createComputationalCore()` — Hero sculpture
- `createEngineeringWorkstation()` — Desk + monitor + keyboard
- `createAIArchitectureCore()` — Core + 6 modules + connections
- `createExhibitionGallery()` — Project pedestals + spotlights
- `createCareerTimelinePanels()` — Floating panels + spine
- `createAchievementFrames()` — Gallery frames + spotlights
- `createStoryTimeline()` — Path + platforms + panels
- `createBrandSculpture()` — Core + orbiting elements
- `createAmbientParticles()` — Reusable particle system
- `createNeuralNetwork()` — Nodes + connections + particles

**Features**:
- Beveled boxes via ExtrudeGeometry
- Instanced meshes for repeated elements
- Quality-tier detail levels
- Metadata for animation (orbit data, velocities, phases)

---

## Data Architecture

### Content Files (`src/data/`)

| File | Exports | Description |
|------|---------|-------------|
| `profile.js` | profile, skills, storyChapters, hackathonMilestone, contactInfo | Personal info, skills, story, contact |
| `projects.js` | projects, getFeaturedProjects, getPublishedProjects, getProjectById, getExploreAllReposUrl | 5 real projects |
| `experience.js` | experience, getVerifiedExperience, getInternships, getLeadership, getAmbassadorships | 5 verified experiences |
| `achievements.js` | achievements, getFeaturedAchievements, getAllVerifiedAchievements, getHackathonAchievements... | 6 achievements |

**Data Principles**:
- Single source of truth
- No fake/placeholder data
- Verified flags for authenticity
- Helper functions for filtered views

---

## Component Architecture

### UI Components (`src/components/`)

| Component | Purpose | Key Features |
|-----------|---------|--------------|
| `Navbar` | Navigation, theme toggle | GSAP scroll effects, mobile menu, active section |
| `Preloader` | Loading experience | Animated progress, Lenis-ready |
| `CustomCursor` | Desktop cursor | Magnetic hover, click states, mix-blend-mode |
| `ScrollProgress` | Chapter indicator | Dot navigation, progress rings |
| `Footer` | Site footer | Links, skills, copyright |
| `ThemeSwitcher` | Theme toggle | Integrated in Navbar |

### 3D Models (`src/models/`)

| Model | Purpose | Features |
|-------|---------|----------|
| `Laptop` | Workspace scene | Animated lid, keyboard, screen content |
| `Notebook` | Hero scene | Auto-flipping pages, scroll-controlled |
| `ProjectScreen` | Project gallery | Hover lift, frame glow, click handling |
| `NeuralNetwork` | AI Universe | Pulsing nodes, flowing particles, core |

### Context (`src/context/ThemeContext.jsx`)

- React Context for theme state
- Persists to localStorage
- Applies `data-theme` to documentElement
- Provides `theme` and `toggleTheme`

---

## Build Configuration

### Vite (`vite.config.js`)
```javascript
- React plugin
- Optimize deps: three, R3F, drei, postprocessing
- Build target: esnext
- Minify: terser (drop console/debugger)
- Manual chunks: vendor-three, vendor-gsap, vendor-react, vendor-lenis
- Dev server: port 3000, host true
```

### Tailwind (`tailwind.config.js`)
- Dark mode: class strategy
- Custom colors: design tokens + semantic aliases
- Custom fonts: display, editorial, sans, mono
- Custom animations: entrance, reveal, float, shimmer
- Custom spacing: 4xs through 5xl
- Custom shadows: premium-sm through premium-glow

### PostCSS (`postcss.config.js`)
- TailwindCSS
- Autoprefixer

---

## Performance Optimizations

### Rendering
- Single persistent Canvas
- Instanced meshes for repeated geometry
- Frustum culling on particle systems
- Quality-tier particle counts
- Draco/GLTF ready for model loading

### React
- Refs for high-frequency values (scroll, animation)
- No state updates in useFrame
- Memoized materials/geometries with useMemo
- Lazy component imports ready

### Assets
- Code splitting via manual chunks
- Dynamic imports for heavy components
- Texture compression pipeline ready (KTX2)
- Font preconnect + display: swap

### Scroll
- Unified Lenis + ScrollTrigger
- Passive event listeners
- IntersectionObserver for section detection
- Throttled UI updates (10fps max)

---

## Error Handling

### Canvas Error Boundary
- Catches Three.js errors
- Prevents white screen of death
- Logs to console for debugging
- Graceful fallback to HTML-only experience

### Loading States
- Preloader with progress
- Canvas loading overlay
- Error fallback with retry button

---

## Deployment

### Build Output
```
dist/
  ├── index.html
  ├── assets/
  │     ├── index-[hash].js
  │     ├── vendor-three-[hash].js
  │     ├── vendor-gsap-[hash].js
  │     ├── vendor-react-[hash].js
  │     ├── vendor-lenis-[hash].js
  │     └── index-[hash].css
  └── favicon.svg
```

### Hosting Requirements
- Static file hosting (Netlify, Vercel, Cloudflare Pages, GitHub Pages)
- HTTPS required for service workers
- Brotli/Gzip compression
- Cache headers for assets (1 year)
- SPA fallback to index.html

### Environment Variables
- None required for production
- `.env.example` for reference

---

## Development Workflow

### Commands
```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview production build
```

### Debug Tools
- `window.__PORTFOLIO_QUALITY__` — Quality controls
- `window.__PORTFOLIO_FPS__` — Current FPS
- `window.__LENIS_INSTANCE__` — Lenis instance
- Press 'P' to toggle parallax

### TypeScript Migration (Future)
- Add `@types/three`, `@types/react-three-fiber`
- Convert `.jsx` to `.tsx`
- Strict mode enabled
- Path aliases for imports

---

## Security Considerations

- No external API calls in production build
- No user data stored
- CSP-ready (no inline scripts except Vite dev)
- Sanitized HTML content (no dangerouslySetInnerHTML)
- External links: `rel="noopener noreferrer"`

---

## Accessibility Architecture

- Semantic HTML5 landmarks
- ARIA labels on all interactive 3D elements
- Focus management in Navbar mobile menu
- `prefers-reduced-motion` media query
- `prefers-contrast` support
- Keyboard navigation for all UI
- Screen reader announcements for section changes

---

## Testing Strategy

### Manual Testing Checklist
- [ ] All 8 chapters render correctly
- [ ] Scroll smooth on desktop/mobile
- [ ] Theme toggle works
- [ ] Navigation links scroll to sections
- [ ] 3D scenes load without errors
- [ ] Particle systems performant
- [ ] Mobile layout responsive
- [ ] Contact form submits
- [ ] Footer links work
- [ ] No console errors

### Automated (Future)
- Unit tests: data helpers, hooks
- Integration: scroll system, theme context
- E2E: critical user flows (Playwright)
- Visual regression: chapter screenshots
- Performance: Lighthouse CI

---

*Architecture version: 1.0*
*Last updated: 2026-12-03*