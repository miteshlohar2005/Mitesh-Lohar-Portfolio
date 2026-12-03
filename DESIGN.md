# DESIGN.md — Mitesh Lohar Portfolio Design Documentation

## Design Philosophy

**"BEYOND THE CODE — AN ENGINEER'S DIGITAL UNIVERSE"**

The portfolio is designed as an interconnected cinematic digital world where visitors travel through eight chapters representing different stages of Mitesh's engineering journey. The experience should feel like exploring a premium digital exhibition — expensive, luxurious, cinematic, and technically advanced.

---

## Visual Identity

### Color Palette

#### Dark Theme (Primary)
| Token | Hex | Usage |
|-------|-----|-------|
| Obsidian Black | `#070708` | Primary background |
| Deep Carbon | `#101012` | Elevated surfaces, cards |
| Graphite | `#19191D` | Tertiary surfaces |
| Platinum White | `#F5F5F5` | Primary text |
| Muted Silver | `#A1A1AA` | Secondary text |
| Electric Lime | `#C6F432` | Accent, highlights, CTAs |
| Metallic Grey | `#737780` | Subtle text, borders |

#### Light Theme (Alternative)
| Token | Hex | Usage |
|-------|-----|-------|
| Warm Porcelain | `#F5F5F0` | Primary background |
| Soft Silver | `#E7E7E2` | Elevated surfaces |
| Carbon Black | `#141414` | Primary text |
| Muted Grey | `#626262` | Secondary text |
| Deep Green Accent | `#476500` | Accent, highlights, CTAs |

**Design Principle**: Lime green is used sparingly as an accent color. The primary visual language is black, silver, white, and metallic materials. The light theme is a properly designed alternative, not simply inverted colors.

### Typography

| Role | Font | Weights | Usage |
|------|------|---------|-------|
| Display Headings | Space Grotesk | 400, 500, 600, 700 | Hero headlines, section titles |
| Editorial | Playfair Display | 400, 500, 600, 700 | Subheadings, body emphasis |
| Body Text | Geist | 300, 400, 500, 600, 700 | Paragraphs, descriptions |
| Technical Labels | JetBrains Mono | 400, 500, 600 | Code, metadata, UI labels |

**Scale**: Responsive clamp() functions for fluid typography across viewports.
- Cinematic XL: `clamp(3.5rem, 8vw, 8rem)`
- Cinematic LG: `clamp(2.5rem, 6vw, 5rem)`
- Cinematic MD: `clamp(1.75rem, 4vw, 3rem)`
- Cinematic SM: `clamp(1.25rem, 2.5vw, 2rem)`

---

## Chapter Design

### Chapter 01: The Origin
**Concept**: Futuristic engineering sculpture — an intelligent computational core
- **Visual**: Brushed titanium surfaces, dark metallic structures, smoked glass layers, subtle illuminated circuitry
- **Camera**: Slow orbital reveal, subtle parallax on mouse move
- **Content**: Hero headline, professional introduction, brand tagline, dual CTAs

### Chapter 02: Engineering Laboratory
**Concept**: Cinematic developer workspace
- **Visual**: Premium workstation, mechanical keyboard, monitor with actual code, backend server modules, ambient desk lighting
- **Camera**: Approaches desk on scroll, reveals details progressively
- **Content**: Technical skills organized by category, interactive skill tags

### Chapter 03: AI Universe
**Concept**: Immersive AI intelligence chamber
- **Visual**: Large computational core with 6 processing modules (LLM, RAG, Agent, Vector, Tools, Memory), data pathways, neural network visualization
- **Camera**: Gradually approaches core, moves deeper into network
- **Content**: Interactive architecture visualization, module explanations on hover

### Chapter 04: Luxury Project Exhibition
**Concept**: Premium virtual gallery
- **Visual**: Gallery floor, framed pedestals with spotlights, horizontal scroll through 5 real projects
- **Camera**: Horizontal dolly movement synchronized with scroll
- **Content**: Project screens with thumbnails, tech stacks, live demo/github links

### Chapter 05: Professional Journey
**Concept**: Architectural corridor with floating panels
- **Visual**: Vertical timeline spine, illuminated panels for each role, year markers
- **Camera**: Vertical ascent through panels
- **Content**: 5 verified experiences with achievements and technologies

### Chapter 06: Hall of Achievements
**Concept**: Luxury award gallery
- **Visual**: Gallery floor, framed displays with mats, accent corners, spotlights
- **Camera**: Horizontal gallery scroll
- **Content**: 3 featured achievements + 3 internship completions

### Chapter 07: The Human Behind the Code
**Concept**: Personal editorial timeline
- **Visual**: Central path, platforms with panels, year markers, hackathon special
- **Camera**: Vertical timeline progression
- **Content**: 5 story chapters + hackathon milestone

### Chapter 08: The Connection
**Concept**: Transforming brand sculpture
- **Visual**: Central brand core with 5 orbiting elements, transforms into MITESH. brand mark
- **Camera**: Settles into final composed view
- **Content**: Final CTA, contact links, location

---

## Material System

### Premium PBR Materials

| Material | Base Color | Roughness | Metalness | Clearcoat | Use Case |
|----------|------------|-----------|-----------|-----------|----------|
| Obsidian | `#070708` | 0.15 | 0.95 | 0.3 | Primary surfaces |
| Deep Carbon | `#101012` | 0.25 | 0.85 | 0.2 | Cards, frames |
| Graphite | `#19191D` | 0.35 | 0.75 | 0.15 | Panels, screens |
| Brushed Titanium | `#C5C5C5` | 0.45 | 0.9 | 0.1 | Structural elements |
| Polished Chrome | `#E8E8E8` | 0.02 | 1.0 | 1.0 | Accents, hardware |
| Smoked Glass | `#1a1a1a` | 0.05 | 0.9 | 1.0 | Screens, overlays |
| Electric Lime | `#C6F432` | 0.3 | 0.7 | 0.5 | Accent highlights |

**Features**:
- Physically-based rendering with MeshPhysicalMaterial
- Clearcoat for premium finish
- Transmission for glass materials
- Emissive for accent glows
- Theme-aware material factory

---

## Lighting System

### Procedural HDRI Environment
- **No external HDR files** — uses `Lightformer` components
- **Dark Theme**: Cool key (white), cool fill (blue), warm rim, lime accent
- **Light Theme**: Warm key, cool fill, warm rim, green accent
- **Resolution**: 512 (high), 256 (medium), 128 (low)

### Light Rig
1. **Ambient**: Base illumination
2. **Hemisphere**: Natural sky/ground gradient
3. **Key Directional**: Main shadow-casting light (2048 shadow map)
4. **Fill Directional**: Soft opposite-side fill
5. **Rim Directional**: Back-edge definition
6. **Accent Spot**: Colored highlight
7. **Point Lights**: Scene-specific highlights

### Contact Shadows
- PCFSoftShadowMap with optimized bias
- Resolution scales with quality tier
- Positioned at ground plane

---

## Camera & Motion

### Cinematic Camera System
- **Spline-based paths**: Catmull-Rom curves between chapter keyframes
- **Quaternion slerp**: Smooth rotation interpolation
- **Delta-time damping**: Consistent motion regardless of frame rate
- **Progress mapping**: 0-1 per chapter, synchronized with scroll

### Keyframe Structure
```javascript
{
  scene: 0,
  progress: [0, 1],
  position: { start: Vec3, end: Vec3 },
  rotation: { start: Quat, end: Quat },
  target: { start: Vec3, end: Vec3 },
  fov: { start: number, end: number }
}
```

### Parallax
- Subtle mouse-responsive offset (max 0.3 units)
- Toggleable with 'P' key
- Respects `prefers-reduced-motion`

---

## Animation System

### Motion Principles
- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` — premium ease-out
- **Entrance**: 0.8s with cubic ease-out
- **Stagger**: 100-150ms between elements
- **Micro-interactions**: 150-300ms transitions

### Animation Types
1. **Scene Entrance/Exit**: Position, rotation, scale
2. **Scroll-driven**: Camera, object positions, reveals
3. **Ambient**: Floating, rotation, pulse
4. **Interactive**: Hover, click, magnetic buttons
5. **Data Flow**: Particle streams, connection pulses

### Performance
- Refs for high-frequency values (no React re-renders)
- Instanced meshes for repeated geometry
- Frustum culling enabled
- Quality-tier particle counts

---

## Responsive Design

### Breakpoints
| Size | Width | Approach |
|------|-------|----------|
| Mobile | < 768px | Simplified 3D, native scroll, stacked layout |
| Tablet | 768-1024px | Reduced 3D complexity, touch-friendly |
| Desktop | 1024-1440px | Full experience |
| Large | > 1440px | Full experience, wider layouts |

### Mobile Adaptations
- Native touch scrolling (Lenis disabled)
- 3D canvas: simplified geometry, reduced particles
- Navigation: hamburger menu
- Typography: clamp() scales down
- 3D scenes: hidden behind content, static fallback

---

## Accessibility

### Semantic HTML
- Proper heading hierarchy (h1-h6)
- Landmark regions (nav, main, section, footer)
- ARIA labels on interactive elements
- Role attributes for custom components

### Keyboard Navigation
- Focus visible states on all interactive elements
- Tab order follows visual layout
- Skip links for main content

### Motion
- `prefers-reduced-motion` respected
- All animations disabled when reduced motion enabled
- Instant transitions for state changes

### Color Contrast
- WCAG AA minimum (4.5:1) for text
- WCAG AAA (7:1) for large text
- Focus indicators meet 3:1 against adjacent

### Screen Readers
- Alt text for all meaningful images
- Live regions for dynamic content
- Hidden decorative elements with `aria-hidden`

---

## Performance Budget

### Targets
| Metric | Target |
|--------|--------|
| FPS (desktop) | 60 |
| FPS (mobile) | 30-45 |
| LCP | < 2.5s |
| CLS | < 0.1 |
| INP | < 200ms |
| Initial JS | < 200KB gzipped |
| 3D Assets | Progressive loading |

### Quality Tiers
| Tier | DPR | Shadows | Post-Process | Particles | Geometry |
|------|-----|---------|--------------|-----------|----------|
| ULTRA | 2.0 | ✓ | Full | 1.5x | High |
| HIGH | 1.5 | ✓ | Bloom, Vignette | 1.0x | High |
| MEDIUM | 1.25 | ✓ | None | 0.6x | Medium |
| LOW | 1.0 | ✗ | None | 0.3x | Low |

---

## Asset Pipeline

### 3D Models
- **Format**: GLB/GLTF with Draco compression
- **Textures**: KTX2 with Basis Universal
- **Fallback**: Procedural geometries when models unavailable

### Images
- **Format**: WebP/AVIF with JPEG fallback
- **Responsive**: `srcset` with multiple widths
- **Loading**: Lazy with intersection observer

### Fonts
- **Strategy**: Preconnect + `font-display: swap`
- **Subset**: Latin only for performance
- **Variable**: Where available

---

## Technical Architecture

### File Structure
```
src/
├── data/           # Content (profile, projects, experience, achievements)
├── hooks/          # Reusable logic (scroll, quality, parallax)
├── three/
│   ├── materials/  # Premium PBR material library
│   ├── geometries/ # Procedural geometry generators
│   ├── cameras/    # Cinematic camera system
│   └── scenes/     # Scene components (deprecated, kept for ref)
├── scenes/         # Chapter scene components
├── models/         # Reusable 3D models (Laptop, Notebook, etc.)
├── experience/     # Core Three.js setup (Canvas, Lighting, Camera)
├── components/     # UI components (Navbar, Footer, etc.)
├── context/        # React context (Theme)
├── styles/         # Global CSS + Tailwind
└── App.jsx         # Main application
```

### State Management
- **Theme**: React Context
- **Scroll**: Lenis + ScrollTrigger (unified)
- **Quality**: Custom hook with localStorage persistence
- **3D Progress**: Refs (no React state on scroll)

### Build Optimization
- **Code Splitting**: Route-based chunks
- **Tree Shaking**: ES modules throughout
- **Minification**: Terser with console removal
- **Chunk Strategy**: Vendor separation (three, gsap, react)

---

## Design Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-12-03 | Dark theme as default | Portfolio industry standard, better for 3D |
| 2026-12-03 | Space Grotesk for display | Technical feel, excellent readability |
| 2026-12-03 | Playfair Display for editorial | Premium, human touch |
| 2026-12-03 | Geist for body | Modern, optimized for screens |
| 2026-12-03 | Procedural geometries | No external dependencies, full control |
| 2026-12-03 | Lightformer for HDRI | Zero network requests, theme-aware |
| 2026-12-03 | Lenis + ScrollTrigger proxy | Single scroll source of truth |
| 2026-12-03 | 8 chapters | Maps to 8 sections, complete narrative |
| 2026-12-03 | 5 real projects | Honest representation, no fake work |
| 2026-12-03 | Quality tiers | Inclusive performance across devices |

---

## Future Enhancements

1. **Real GLB models** for hero sculptures
2. **WebGPU** support when available
3. **Audio/reactive** elements for immersive feel
4. **Case study pages** for each project
5. **Blog/technical writing** section
6. **Multi-language** support
7. **Analytics** with privacy-first approach

---

*Document version: 1.0*
*Last updated: 2026-12-03*