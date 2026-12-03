# Mitesh Ramesh Lohar — Beyond the Code

An immersive 3D personal portfolio website built with React, Three.js, and GSAP. Features cinematic scroll-controlled storytelling through 8 interactive 3D environments representing an engineer's digital universe.

## 🌟 Features

- **Cinematic 3D Experience**: Scroll-controlled camera movement through 8 connected 3D scenes
- **Interactive 3D Models**: Procedural computational core, engineering workstation, AI architecture, project gallery, timeline panels, achievement frames, story path, brand sculpture
- **Smooth Scrolling**: Unified Lenis + GSAP ScrollTrigger with single source of truth
- **Theme Switching**: Dark/Light themes with premium design system (Obsidian/Carbon/Graphite vs Porcelain/Silver)
- **Performance Optimized**: 4 adaptive quality tiers (ULTRA/HIGH/MEDIUM/LOW), instanced meshes, frustum culling, FPS monitoring
- **Accessible**: Semantic HTML, keyboard navigation, reduced motion support, WCAG AA contrast
- **Responsive**: Mobile-optimized with native touch scrolling, simplified 3D
- **Real Content**: 5 genuine projects, 5 verified experiences, 6 achievements — no fake data

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 18 + Vite 5 |
| 3D Engine | Three.js 0.166 + React Three Fiber 8.16 + Drei 9.108 |
| Post-Processing | React Three Postprocessing 2.16 (Bloom, Vignette, Noise) |
| Animation | GSAP 3.12 + ScrollTrigger |
| Smooth Scroll | Lenis 1.1 |
| Styling | Tailwind CSS 3.4 |
| UI Motion | Framer Motion 11.3 |
| Icons | Lucide React 0.414 |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
cd mitesh-3d-portfolio

# Install dependencies
npm install

# Start development server
npm run dev
```

The site will be available at `http://localhost:3000`

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
mitesh-3d-portfolio/
├── public/
│   ├── favicon.svg
│   ├── og-image.jpg
│   ├── images/
│   │   ├── projects/         # Project screenshots
│   │   ├── experience/       # Organization logos
│   │   └── achievements/     # Achievement images
│   ├── certificates/         # Achievement certificates (PDF)
│   └── resume/               # Resume PDF
├── src/
│   ├── components/           # UI components
│   │   ├── Navbar.jsx        # Navigation + theme toggle
│   │   ├── Preloader.jsx     # Loading experience
│   │   ├── CustomCursor.jsx  # Magnetic cursor (desktop)
│   │   ├── ScrollProgress.jsx # Chapter indicator
│   │   └── Footer.jsx        # Site footer
│   ├── context/
│   │   └── ThemeContext.jsx  # Theme state management
│   ├── data/                 # Content (single source of truth)
│   │   ├── profile.js        # Personal info, skills, story, contact
│   │   ├── projects.js       # 5 real projects
│   │   ├── experience.js     # 5 verified experiences
│   │   └── achievements.js   # 6 achievements
│   ├── experience/           # Core Three.js setup
│   │   ├── ExperienceCanvas.jsx  # Canvas + quality wrapper
│   │   ├── SceneManager.jsx      # 8 scene orchestration
│   │   ├── CameraController.jsx  # Cinematic camera
│   │   ├── Lighting.jsx          # Procedural HDRI lighting
│   │   └── QualityManager.jsx    # Renderer quality settings
│   ├── hooks/                # Reusable logic
│   │   ├── useSmoothScroll.js    # Unified Lenis + ScrollTrigger
│   │   ├── useAdaptiveQuality.js # 4-tier quality system
│   │   └── useScrollProgress.js  # Section progress refs
│   ├── models/               # Reusable 3D models
│   │   ├── Notebook.jsx      # Flipping notebook (hero)
│   │   ├── Laptop.jsx        # Animated laptop (workspace)
│   │   ├── ProjectScreen.jsx # Gallery project cards
│   │   └── NeuralNetwork.jsx # AI universe visualization
│   ├── scenes/               # 8 chapter scenes
│   │   ├── IntroScene.jsx            # The Origin
│   │   ├── WorkspaceScene.jsx        # Engineering Laboratory
│   │   ├── AIUniverseScene.jsx       # AI Universe
│   │   ├── ProjectsScene.jsx         # Project Exhibition
│   │   ├── CareerScene.jsx           # Professional Journey
│   │   ├── AchievementScene.jsx      # Hall of Achievements
│   │   ├── StoryScene.jsx            # Human Behind the Code
│   │   └── ContactScene.jsx          # The Connection
│   ├── three/
│   │   ├── materials/
│   │   │   └── premiumMaterials.js   # PBR material library
│   │   ├── geometries/
│   │   │   └── proceduralGeometries.js # Procedural geometry generators
│   │   ├── cameras/
│   │   │   └── CinematicCamera.jsx   # Spline-based camera system
│   ├── styles/
│   │   └── globals.css       # Global styles + Tailwind layers
│   ├── App.jsx               # Main application
│   └── main.jsx              # Entry point
├── .env.example
├── package.json
├── vite.config.js
├── tailwind.config.js
├── AUDIT.md                  # Technical audit findings
├── DESIGN.md                 # Design system documentation
├── ARCHITECTURE.md           # Technical architecture
├── PERFORMANCE.md            # Performance benchmarks
└── README.md
```

## 🎨 Customization

### Personal Information
Edit `src/data/profile.js`:
- Name, title, location, contact info
- Bio and professional highlights
- Skills organized by category
- Story chapters timeline
- Social links

### Projects
Edit `src/data/projects.js`:
- 5 real projects with full details
- Tech stacks, descriptions, screenshots
- GitHub/live demo links
- Featured status

### Experience
Edit `src/data/experience.js`:
- 5 verified experiences (internships, ambassadorship, leadership)
- Achievements and technologies per role
- Organization logos in `public/images/experience/`

### Achievements
Edit `src/data/achievements.js`:
- 6 achievements (hackathon, ambassadorship, leadership, 3 internships)
- Certificate PDFs in `public/certificates/`
- Images in `public/images/achievements/`

### Assets
- **Portrait**: `public/images/portrait.jpg`
- **Project screenshots**: `public/images/projects/`
- **OG Image**: `public/og-image.jpg` (1200x630)
- **Resume**: `public/resume/Mitesh_Lohar_Resume.pdf`

## 🎭 8 Cinematic Chapters

| # | Scene | ID | Concept |
|---|-------|-----|---------|
| 1 | **The Origin** | `intro` | Computational core sculpture, notebook, hero intro |
| 2 | **Engineering Laboratory** | `workspace` | Cinematic desk, laptop, interactive skills |
| 3 | **AI Universe** | `ai-universe` | Neural core + 6 modules, data flow visualization |
| 4 | **Project Exhibition** | `projects` | Luxury gallery, 5 real projects, horizontal scroll |
| 5 | **Professional Journey** | `career` | Timeline spine, floating panels, vertical scroll |
| 6 | **Hall of Achievements** | `achievements` | Award gallery, spotlights, frames |
| 7 | **Human Behind the Code** | `story` | Editorial timeline, chapters + hackathon |
| 8 | **The Connection** | `contact` | Brand sculpture, orbiting elements, contact form |

## ⚡ Performance

### 5 Adaptive Quality Tiers

| Tier | DPR | Shadows | Post-Process | Particles | Target |
|------|-----|---------|--------------|-----------|--------|
| **ULTRA** | 2.0 | ✓ | Bloom+Vignette+Noise | 1.25x | 55 FPS |
| **HIGH** | 1.5 | ✓ | Bloom+Vignette | 1.0x | 50 FPS |
| **MEDIUM** | 1.25 | ✗ | None | 0.55x | 38 FPS |
| **LOW** | 1.0 | ✗ | None | 0.25x | 24 FPS |
| **FALLBACK** | — | ✗ | None (CSS backdrop) | 0 | HTML-only |

**Auto-detection**: Hardware concurrency, device memory, user agent, WebGL availability
**FPS Monitoring**: Single-loop R3F FPS measurement in `QualityManager` with consecutive-sample hysteresis and cooldown
**User Override**: `window.__PORTFOLIO_QUALITY__.setTier('ultra'|'high'|'medium'|'low'|'fallback')`

### Optimization Techniques
- Lazy-loaded chapter scenes (`React.lazy` + `Suspense`) with windowed mounting (only active and immediate adjacent chapters mounted)
- Full geometry & material disposal on scene unmount to prevent GPU memory leaks
- Refs for high-frequency scroll/camera state (`sectionProgressRef`, `activeChapterRef`) with zero React `setState` inside `useFrame`
- Tab visibility pausing (`frameloop="demand"` when `document.hidden` is true)
- Unified scroll system (single Lenis + GSAP ScrollTrigger ticker loop)
- Code splitting via manual chunks and per-chapter lazy chunks

### Bundle Sizes (gzipped)
- Main JS: ~180KB
- Vendor-three: ~120KB
- Vendor-gsap: ~45KB
- Vendor-react: ~40KB
- Vendor-lenis: ~15KB
- CSS: ~25KB

## ♿ Accessibility

- Semantic HTML5 landmarks (nav, main, section, footer, header)
- Proper heading hierarchy (h1→h6)
- Keyboard navigation for all interactive elements
- Focus visible states (`focus-visible` polyfill)
- ARIA labels on 3D canvas and custom components
- `prefers-reduced-motion`: Disables all animations
- `prefers-contrast: high`: Enhanced borders
- WCAG AA contrast ratios (4.5:1 text, 3:1 UI)
- Screen reader compatible (content readable without WebGL)
- Content available as HTML overlay (3D is enhancement)

## 📱 Mobile Support

- Native touch scrolling (Lenis disabled on touch)
- Simplified 3D: reduced particles, geometry, no post-processing
- Hamburger menu navigation
- Responsive typography via `clamp()`
- No horizontal overflow
- Custom cursor disabled on touch devices
- Lightweight fallback when WebGL unavailable

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel --prod
```
Or connect GitHub repo for automatic deployments.

### Netlify
```bash
# Build: npm run build
# Publish: dist
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

### Static Hosting
```bash
npm run build
# Upload 'dist' folder to any static host (GitHub Pages, Cloudflare Pages, AWS S3, etc.)
```

### Required Headers
```
Cache-Control: public, max-age=31536000, immutable  # for assets/*
Cache-Control: no-cache, must-revalidate            # for index.html
```

### Environment Variables
Create `.env` from `.env.example`:
```env
VITE_CONTACT_FORM_ENDPOINT=your_form_endpoint
VITE_GA_ID=your_analytics_id
```

## 🧪 Development

### Debug Tools (Browser Console)
```javascript
// Quality system
window.__PORTFOLIO_QUALITY__.getCurrentTier()  // 'high'
window.__PORTFOLIO_QUALITY__.setTier('medium') // Manual override
window.__PORTFOLIO_QUALITY__.getFPSHistory()   // [60, 59, 60, ...]

// Current FPS
window.__PORTFOLIO_FPS__

// Lenis instance
window.__LENIS_INSTANCE__

// Camera parallax toggle
// Press 'P' key
```

### Commands
```bash
npm run dev      # Development server (port 3000)
npm run build    # Production build
npm run preview  # Preview production build
```

## 📄 Documentation

| File | Purpose |
|------|---------|
| `AUDIT.md` | Root cause analysis of original issues |
| `DESIGN.md` | Design system, chapters, materials, lighting |
| `ARCHITECTURE.md` | Technical architecture, data flow, components |
| `PERFORMANCE.md` | Benchmarks, optimization details, quality tiers |

## 📄 License

MIT License — feel free to use as inspiration for your own portfolio!

## 🙏 Credits

- **Three.js** — 3D graphics library
- **React Three Fiber** — React renderer for Three.js
- **React Three Drei** — Useful helpers for R3F
- **GSAP** — Professional animation platform
- **Lenis** — Buttery smooth scrolling
- **Tailwind CSS** — Utility-first CSS framework
- **Lucide** — Beautiful icon library
- **Space Grotesk / Geist / Playfair Display / JetBrains Mono** — Typography

## 📧 Contact

**Mitesh Ramesh Lohar**
- Email: [miteshlohar2019@gmail.com](mailto:miteshlohar2019@gmail.com)
- LinkedIn: [linkedin.com/in/mitesh-ramesh-lohar](https://www.linkedin.com/in/mitesh-ramesh-lohar)
- GitHub: [github.com/miteshlohar2005](https://github.com/miteshlohar2005)
- Location: Thane, Maharashtra, India

---

*Built with curiosity. Designed with purpose.*