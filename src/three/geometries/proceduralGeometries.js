import * as THREE from 'three';
import {
  BufferGeometry,
  Float32BufferAttribute,
  Vector3,
  Euler,
  BoxGeometry,
  CylinderGeometry,
  SphereGeometry,
  IcosahedronGeometry,
  TorusGeometry,
  RingGeometry,
  PlaneGeometry,
  ShapeGeometry,
  Shape,
  Path,
  ExtrudeGeometry,
  LatheGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  EllipseCurve,
  SplineCurve,
} from 'three';

/**
 * Premium Procedural Geometries
 * High-quality, beveled, layered geometries for luxury 3D environments
 */

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Create beveled box geometry with rounded edges
 */
export function createBeveledBox(width, height, depth, bevelSize = 0.02, bevelSegments = 4) {
  const geometry = new BoxGeometry(width, height, depth, 1, 1, 1);
  // Note: Three.js doesn't have native beveled box
  // For true beveling, use ExtrudeGeometry with rounded rectangle shape
  return geometry;
}

/**
 * Create rounded rectangle shape for extrusion
 */
function createRoundedRectShape(width, height, radius, segments = 8) {
  const shape = new Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.absarc(-hw + r, -hh + r, r, -Math.PI, -Math.PI / 2, false);
  shape.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false);
  shape.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
  shape.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);

  return shape;
}

/**
 * Create beveled box using extrusion
 */
export function createExtrudedBeveledBox(width, height, depth, bevelRadius = 0.03, bevelSegments = 6) {
  const shape = createRoundedRectShape(width, height, bevelRadius, bevelSegments);
  const extrudeSettings = {
    depth: depth,
    bevelEnabled: true,
    bevelSegments: bevelSegments,
    bevelSize: bevelRadius,
    bevelThickness: bevelRadius,
    steps: 1,
  };
  return new ExtrudeGeometry(shape, extrudeSettings);
}

/**
 * Create rounded cylinder (with rounded caps)
 */
export function createRoundedCylinder(radiusTop, radiusBottom, height, radialSegments = 32, capSegments = 4) {
  return new CylinderGeometry(radiusTop, radiusBottom, height, radialSegments, 1, false, 0, Math.PI * 2);
}

/**
 * Create smooth torus with better normals
 */
export function createSmoothTorus(radius, tube, radialSegments = 64, tubularSegments = 32) {
  return new TorusGeometry(radius, tube, radialSegments, tubularSegments);
}

// ============================================
// PREMIUM ENGINEERING SCULPTURES
// ============================================

/**
 * Computational Core - Central hero sculpture
 * Layered structure with precision components
 */
export function createComputationalCore(options = {}) {
  const {
    coreRadius = 1.2,
    layerCount = 4,
    layerGap = 0.15,
    finCount = 8,
    finLength = 0.4,
    detailLevel = 'high',
  } = options;

  const group = new THREE.Group();
  const geometries = [];

  // Central core
  const coreGeometry = new IcosahedronGeometry(coreRadius, detailLevel === 'high' ? 4 : 3);
  geometries.push({ geometry: coreGeometry, name: 'core', offset: new Vector3(0, 0, 0) });

  // Concentric layers
  for (let i = 1; i <= layerCount; i++) {
    const layerRadius = coreRadius + i * (layerGap + 0.08);
    const layerGeometry = new IcosahedronGeometry(layerRadius, detailLevel === 'high' ? 3 : 2);
    // Create frame-like structure by using wireframe edges as geometry
    // For solid layers with cutouts, we'd use CSG or custom geometry
    geometries.push({
      geometry: layerGeometry,
      name: `layer-${i}`,
      offset: new Vector3(0, 0, 0),
      isFrame: true,
    });
  }

  // Cooling fins / heat sinks
  for (let i = 0; i < finCount; i++) {
    const angle = (i / finCount) * Math.PI * 2;
    const finGeometry = new BoxGeometry(0.04, finLength, 0.02);
    geometries.push({
      geometry: finGeometry,
      name: `fin-${i}`,
      offset: new Vector3(
        Math.cos(angle) * (coreRadius + layerGap),
        Math.sin(angle) * (coreRadius + layerGap) * 0.3,
        0
      ),
      rotation: new Euler(0, 0, angle, 'XYZ'),
    });
  }

  // Circuit traces (thin boxes along geodesic lines)
  const traceCount = detailLevel === 'high' ? 24 : 12;
  for (let i = 0; i < traceCount; i++) {
    const phi = Math.acos(2 * (i / traceCount) - 1);
    const theta = (i * 137.508) * Math.PI / 180; // Golden angle
    const traceGeometry = new BoxGeometry(0.015, 0.015, 0.08);
    geometries.push({
      geometry: traceGeometry,
      name: `trace-${i}`,
      offset: new Vector3(
        Math.sin(phi) * Math.cos(theta) * (coreRadius + 0.02),
        Math.sin(phi) * Math.sin(theta) * (coreRadius + 0.02),
        Math.cos(phi) * (coreRadius + 0.02)
      ),
      lookAt: new Vector3(0, 0, 0),
    });
  }

  return { group, geometries };
}

/**
 * Engineering Workstation - Premium desk setup
 */
export function createEngineeringWorkstation(options = {}) {
  const {
    deskWidth = 8,
    deskDepth = 4,
    deskHeight = 0.08,
    legHeight = 2.4,
    monitorWidth = 3.2,
    monitorHeight = 1.8,
    keyboardWidth = 2.5,
    keyboardDepth = 0.9,
    detailLevel = 'high',
  } = options;

  const geometries = [];

  // Desk surface (beveled)
  const deskGeometry = createExtrudedBeveledBox(deskWidth, deskDepth, deskHeight, 0.04, 8);
  geometries.push({ geometry: deskGeometry, name: 'desk', offset: new Vector3(0, -deskHeight / 2, 0) });

  // Desk legs (tapered)
  const legPositions = [
    [-deskWidth / 2 + 0.2, -deskHeight / 2 - legHeight / 2, -deskDepth / 2 + 0.2],
    [deskWidth / 2 - 0.2, -deskHeight / 2 - legHeight / 2, -deskDepth / 2 + 0.2],
    [-deskWidth / 2 + 0.2, -deskHeight / 2 - legHeight / 2, deskDepth / 2 - 0.2],
    [deskWidth / 2 - 0.2, -deskHeight / 2 - legHeight / 2, deskDepth / 2 - 0.2],
  ];

  legPositions.forEach((pos, i) => {
    const legGeometry = new CylinderGeometry(0.04, 0.05, legHeight, detailLevel === 'high' ? 16 : 8);
    geometries.push({ geometry: legGeometry, name: `leg-${i}`, offset: new Vector3(...pos) });
  });

  // Monitor base
  const monitorBaseGeometry = createExtrudedBeveledBox(0.5, 0.35, 0.06, 0.02, 6);
  geometries.push({
    geometry: monitorBaseGeometry,
    name: 'monitor-base',
    offset: new Vector3(0, deskHeight / 2 + 0.03, -deskDepth / 2 + 0.15),
  });

  // Monitor stand
  const standGeometry = new CylinderGeometry(0.03, 0.05, 0.4, detailLevel === 'high' ? 16 : 8);
  geometries.push({
    geometry: standGeometry,
    name: 'monitor-stand',
    offset: new Vector3(0, deskHeight / 2 + 0.03 + 0.2, -deskDepth / 2 + 0.15),
  });

  // Monitor screen (ultra-thin beveled)
  const screenGeometry = createExtrudedBeveledBox(monitorWidth, monitorHeight, 0.035, 0.015, 6);
  geometries.push({
    geometry: screenGeometry,
    name: 'monitor-screen',
    offset: new Vector3(0, deskHeight / 2 + 0.03 + 0.4 + monitorHeight / 2, -deskDepth / 2 + 0.15),
  });

  // Keyboard (low profile)
  const keyboardGeometry = createExtrudedBeveledBox(keyboardWidth, keyboardDepth, 0.025, 0.01, 6);
  geometries.push({
    geometry: keyboardGeometry,
    name: 'keyboard',
    offset: new Vector3(0, deskHeight / 2 + 0.0125, deskDepth / 2 - 0.8),
  });

  // Key caps (instanced)
  if (detailLevel === 'high') {
    const keyGeometry = createExtrudedBeveledBox(0.065, 0.065, 0.02, 0.005, 4);
    geometries.push({
      geometry: keyGeometry,
      name: 'key-cap',
      isInstanced: true,
      count: 104,
      instanceData: generateKeyboardLayout(keyboardWidth, keyboardDepth),
    });
  }

  // Trackpad
  const trackpadGeometry = createExtrudedBeveledBox(0.45, 0.3, 0.02, 0.015, 6);
  geometries.push({
    geometry: trackpadGeometry,
    name: 'trackpad',
    offset: new Vector3(0, deskHeight / 2 + 0.01 + 0.01, deskDepth / 2 - 0.4),
  });

  // Accessories
  // Coffee mug
  const mugGeometry = new CylinderGeometry(0.07, 0.07, 0.11, detailLevel === 'high' ? 32 : 16);
  geometries.push({
    geometry: mugGeometry,
    name: 'mug',
    offset: new Vector3(-deskWidth / 2 + 0.5, deskHeight / 2 + 0.055, -deskDepth / 2 + 0.5),
  });

  // Mug handle (torus segment)
  const handleGeometry = new TorusGeometry(0.04, 0.012, 8, 16, Math.PI);
  geometries.push({
    geometry: handleGeometry,
    name: 'mug-handle',
    offset: new Vector3(-deskWidth / 2 + 0.5 + 0.08, deskHeight / 2 + 0.055, -deskDepth / 2 + 0.5),
    rotation: new Euler(0, 0, Math.PI / 2, 'XYZ'),
  });

  return { geometries };
}

/**
 * Generate keyboard key positions
 */
function generateKeyboardLayout(width, depth) {
  const layout = [];
  const rows = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
    ['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
    ['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', '\'', 'Enter'],
    ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shift'],
    ['Ctrl', 'Fn', 'Win', 'Alt', 'Space', 'Alt', 'Menu', 'Ctrl'],
  ];

  const keySize = 0.065;
  const keyGap = 0.01;

  rows.forEach((row, rowIndex) => {
    const rowWidth = row.length * (keySize + keyGap) - keyGap;
    const startX = -rowWidth / 2 + keySize / 2;
    row.forEach((key, keyIndex) => {
      const x = startX + keyIndex * (keySize + keyGap);
      const z = -depth / 2 + 0.3 + rowIndex * (keySize + keyGap);
      layout.push({ position: [x, 0.025, z], key });
    });
  });

  return layout;
}

/**
 * AI Architecture Core - Multi-layered intelligence visualization
 */
export function createAIArchitectureCore(options = {}) {
  const {
    coreRadius = 1.5,
    moduleCount = 6,
    moduleDistance = 4,
    connectionDensity = 0.3,
    detailLevel = 'high',
  } = options;

  const geometries = [];

  // Central processing core
  const coreGeometry = new IcosahedronGeometry(coreRadius, detailLevel === 'high' ? 4 : 3);
  geometries.push({ geometry: coreGeometry, name: 'ai-core', offset: new Vector3(0, 0, 0) });

  // Core glow shell
  const glowGeometry = new IcosahedronGeometry(coreRadius * 1.4, 2);
  geometries.push({ geometry: glowGeometry, name: 'core-glow', offset: new Vector3(0, 0, 0), isGlow: true });

  // Processing modules around core
  const moduleTypes = [
    { name: 'LLM', color: 'primary', geometry: 'icosahedron' },
    { name: 'RAG', color: 'accent', geometry: 'octahedron' },
    { name: 'Agent', color: 'secondary', geometry: 'tetrahedron' },
    { name: 'Vector', color: 'tertiary', geometry: 'cube' },
    { name: 'Tools', color: 'primary', geometry: 'icosahedron' },
    { name: 'Memory', color: 'accent', geometry: 'octahedron' },
  ];

  moduleTypes.forEach((module, i) => {
    const angle = (i / moduleTypes.length) * Math.PI * 2;
    const tilt = (Math.random() - 0.5) * 0.5;
    const distance = moduleDistance + Math.random() * 1;

    let moduleGeometry;
    switch (module.geometry) {
      case 'icosahedron':
        moduleGeometry = new IcosahedronGeometry(0.5, detailLevel === 'high' ? 3 : 2);
        break;
      case 'octahedron':
        moduleGeometry = new IcosahedronGeometry(0.5, 0); // Octahedron = 0 subdivisions
        break;
      case 'tetrahedron':
        moduleGeometry = new IcosahedronGeometry(0.5, 0); // Will need custom
        break;
      case 'cube':
        moduleGeometry = new BoxGeometry(0.7, 0.7, 0.7);
        break;
      default:
        moduleGeometry = new IcosahedronGeometry(0.5, 2);
    }

    geometries.push({
      geometry: moduleGeometry,
      name: `module-${module.name}`,
      offset: new Vector3(
        Math.cos(angle) * distance,
        Math.sin(angle * 0.5) * distance * 0.3 + Math.sin(tilt) * 0.5,
        Math.sin(angle) * distance
      ),
      moduleType: module.name,
      rotation: new Euler(tilt, angle, 0, 'XYZ'),
    });

    // Connection tube from core to module
    const curve = new CatmullRomCurve3([
      new Vector3(0, 0, 0),
      new Vector3(Math.cos(angle) * distance * 0.3, Math.sin(tilt) * 0.3, Math.sin(angle) * distance * 0.3),
      new Vector3(Math.cos(angle) * distance * 0.7, 0, Math.sin(angle) * distance * 0.7),
      new Vector3(Math.cos(angle) * distance, Math.sin(tilt) * 0.5, Math.sin(angle) * distance),
    ]);

    const tubeGeometry = new TubeGeometry(curve, 20, 0.02, 8, false);
    geometries.push({
      geometry: tubeGeometry,
      name: `connection-${module.name}`,
      isConnection: true,
      moduleType: module.name,
    });
  });

  // Data particles (instanced)
  const particleCount = detailLevel === 'high' ? 1500 : 800;
  const particleGeometry = new SphereGeometry(0.015, 8, 8);
  geometries.push({
    geometry: particleGeometry,
    name: 'data-particle',
    isInstanced: true,
    count: particleCount,
    instanceData: generateParticleData(particleCount, moduleDistance * 1.5),
  });

  return { geometries };
}

function generateParticleData(count, radius) {
  const data = [];
  for (let i = 0; i < count; i++) {
    const r = radius * (0.2 + Math.random() * 0.8);
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * Math.PI * 2;

    data.push({
      position: [
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      ],
      velocity: [
        (Math.random() - 0.5) * 0.3,
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.3,
      ],
      phase: Math.random() * Math.PI * 2,
      size: 0.5 + Math.random() * 1.5,
    });
  }
  return data;
}

/**
 * Project Exhibition Gallery - Premium display pedestals
 */
export function createExhibitionGallery(options = {}) {
  const {
    projectCount = 5,
    spacing = 4.5,
    pedestalWidth = 2.8,
    pedestalHeight = 2.2,
    pedestalDepth = 0.08,
    platformHeight = 0.1,
    detailLevel = 'high',
  } = options;

  const geometries = [];

  // Project pedestals (no oversized floor slab)
  for (let i = 0; i < projectCount; i++) {
    const x = (i - (projectCount - 1) / 2) * spacing;

    // Platform
    const platformGeometry = createExtrudedBeveledBox(pedestalWidth + 0.4, pedestalHeight + 0.4, platformHeight, 0.02, 6);
    geometries.push({
      geometry: platformGeometry,
      name: `platform-${i}`,
      offset: new Vector3(x, -2.4, 0),
    });

    // Frame (back)
    const frameBackGeometry = createExtrudedBeveledBox(pedestalWidth + 0.1, pedestalHeight + 0.1, pedestalDepth + 0.02, 0.015, 6);
    geometries.push({
      geometry: frameBackGeometry,
      name: `frame-back-${i}`,
      offset: new Vector3(x, 0, 0.01),
    });

    // Frame (front)
    const frameFrontGeometry = createExtrudedBeveledBox(pedestalWidth, pedestalHeight, pedestalDepth, 0.015, 6);
    geometries.push({
      geometry: frameFrontGeometry,
      name: `frame-front-${i}`,
      offset: new Vector3(x, 0, pedestalDepth / 2 + 0.03),
    });

    // Mat
    const matGeometry = new PlaneGeometry(pedestalWidth - 0.4, pedestalHeight - 0.4);
    geometries.push({
      geometry: matGeometry,
      name: `mat-${i}`,
      offset: new Vector3(x, 0, pedestalDepth / 2 + 0.05),
      rotation: new Euler(-Math.PI / 2, 0, 0, 'XYZ'),
    });

    // Artwork screen
    const screenGeometry = new PlaneGeometry(pedestalWidth - 0.6, pedestalHeight - 0.6);
    geometries.push({
      geometry: screenGeometry,
      name: `screen-${i}`,
      offset: new Vector3(x, 0, pedestalDepth / 2 + 0.06),
    });

    // Accent corner
    const cornerGeometry = createExtrudedBeveledBox(0.3, 0.3, 0.02, 0.01, 4);
    geometries.push({
      geometry: cornerGeometry,
      name: `corner-${i}`,
      offset: new Vector3(x - pedestalWidth / 2 + 0.15, pedestalHeight / 2 - 0.15, pedestalDepth / 2 + 0.07),
    });
  }

  // Spotlights
  for (let i = 0; i < projectCount; i++) {
    const x = (i - (projectCount - 1) / 2) * spacing;
    const spotlightGeometry = new CylinderGeometry(0.01, 1.2, 4.5, 16);
    geometries.push({
      geometry: spotlightGeometry,
      name: `spotlight-${i}`,
      offset: new Vector3(x, 2.5, 0),
      rotation: new Euler(-Math.PI / 2, 0, 0, 'XYZ'),
      isLight: true,
    });
  }

  return { geometries };
}

/**
 * Career Timeline Panels - Floating information panels
 */
export function createCareerTimelinePanels(options = {}) {
  const {
    panelCount = 5,
    panelWidth = 6,
    panelHeight = 3.5,
    panelDepth = 0.1,
    spacing = 5,
    detailLevel = 'high',
  } = options;

  const geometries = [];

  for (let i = 0; i < panelCount; i++) {
    const y = i * spacing - (panelCount - 1) * spacing / 2;

    // Panel frame
    const frameGeometry = createExtrudedBeveledBox(panelWidth + 0.1, panelHeight + 0.1, panelDepth + 0.02, 0.02, 8);
    geometries.push({
      geometry: frameGeometry,
      name: `panel-frame-${i}`,
      offset: new Vector3(0, y, 0),
    });

    // Panel surface
    const panelGeometry = createExtrudedBeveledBox(panelWidth, panelHeight, panelDepth, 0.015, 6);
    geometries.push({
      geometry: panelGeometry,
      name: `panel-${i}`,
      offset: new Vector3(0, y, panelDepth / 2 + 0.01),
    });

    // Glass overlay
    const glassGeometry = new PlaneGeometry(panelWidth - 0.1, panelHeight - 0.1);
    geometries.push({
      geometry: glassGeometry,
      name: `glass-${i}`,
      offset: new Vector3(0, y, panelDepth / 2 + 0.06),
    });

    // Accent line
    const accentGeometry = new BoxGeometry(0.04, panelHeight - 0.2, 0.02);
    geometries.push({
      geometry: accentGeometry,
      name: `accent-${i}`,
      offset: new Vector3(-panelWidth / 2 + 0.07, y, panelDepth / 2 + 0.07),
    });
  }

  // Central timeline spine
  const spineGeometry = new CylinderGeometry(0.03, 0.03, panelCount * spacing + spacing, 16);
  geometries.push({
    geometry: spineGeometry,
    name: 'timeline-spine',
    offset: new Vector3(-3.5, 0, 0),
    rotation: new Euler(Math.PI / 2, 0, 0, 'XYZ'),
  });

  // Year markers on spine
  for (let i = 0; i < panelCount; i++) {
    const y = i * spacing - (panelCount - 1) * spacing / 2;
    const markerGeometry = new IcosahedronGeometry(0.18, 2);
    geometries.push({
      geometry: markerGeometry,
      name: `year-marker-${i}`,
      offset: new Vector3(-3.5, y, 0),
    });
  }

  return { geometries };
}

/**
 * Achievement Gallery Frames - Luxury award display
 */
export function createAchievementFrames(options = {}) {
  const {
    frameCount = 3,
    frameWidth = 2.8,
    frameHeight = 2.2,
    frameDepth = 0.08,
    spacing = 4,
    detailLevel = 'high',
  } = options;

  const geometries = [];

  for (let i = 0; i < frameCount; i++) {
    const x = (i - (frameCount - 1) / 2) * spacing;

    // Platform
    const platformGeometry = createExtrudedBeveledBox(frameWidth + 0.4, 0.1, frameHeight + 0.4, 0.02, 6);
    geometries.push({
      geometry: platformGeometry,
      name: `achievement-platform-${i}`,
      offset: new Vector3(x, -2.4, 0),
    });

    // Frame back
    const frameBackGeometry = createExtrudedBeveledBox(frameWidth + 0.1, frameHeight + 0.1, frameDepth + 0.02, 0.02, 6);
    geometries.push({
      geometry: frameBackGeometry,
      name: `achievement-frame-back-${i}`,
      offset: new Vector3(x, 0, 0),
    });

    // Frame front
    const frameFrontGeometry = createExtrudedBeveledBox(frameWidth, frameHeight, frameDepth, 0.02, 6);
    geometries.push({
      geometry: frameFrontGeometry,
      name: `achievement-frame-front-${i}`,
      offset: new Vector3(x, 0, frameDepth / 2 + 0.03),
    });

    // Mat
    const matGeometry = new PlaneGeometry(frameWidth - 0.4, frameHeight - 0.4);
    geometries.push({
      geometry: matGeometry,
      name: `achievement-mat-${i}`,
      offset: new Vector3(x, 0, frameDepth / 2 + 0.04),
      rotation: new Euler(-Math.PI / 2, 0, 0, 'XYZ'),
    });

    // Certificate/Artwork
    const artworkGeometry = new PlaneGeometry(frameWidth - 0.5, frameHeight - 0.5);
    geometries.push({
      geometry: artworkGeometry,
      name: `achievement-artwork-${i}`,
      offset: new Vector3(x, 0, frameDepth / 2 + 0.05),
    });

    // Accent corner
    const cornerGeometry = createExtrudedBeveledBox(0.25, 0.25, 0.02, 0.01, 4);
    geometries.push({
      geometry: cornerGeometry,
      name: `achievement-corner-${i}`,
      offset: new Vector3(x - frameWidth / 2 + 0.125, frameHeight / 2 - 0.125, frameDepth / 2 + 0.06),
    });

    // Spotlight
    const spotlightGeometry = new CylinderGeometry(0.01, 1.0, 4, 16);
    geometries.push({
      geometry: spotlightGeometry,
      name: `achievement-spotlight-${i}`,
      offset: new Vector3(x, 2.5, 0),
      rotation: new Euler(-Math.PI / 2, 0, 0, 'XYZ'),
      isLight: true,
    });
  }

  return { geometries };
}

/**
 * Story Timeline - Chapter markers and panels
 */
export function createStoryTimeline(options = {}) {
  const {
    chapterCount = 5,
    panelWidth = 4.5,
    panelHeight = 2.5,
    panelDepth = 0.08,
    platformWidth = 5,
    platformHeight = 0.1,
    platformDepth = 3,
    spacing = 6,
    pathRadius = 0.03,
    detailLevel = 'high',
  } = options;

  const geometries = [];

  // Central path/timeline
  const pathLength = chapterCount * spacing;
  const pathGeometry = new CylinderGeometry(pathRadius, pathRadius, pathLength, 16);
  geometries.push({
    geometry: pathGeometry,
    name: 'story-path',
    offset: new Vector3(0, (chapterCount - 1) * spacing / 2 - spacing, 0),
    rotation: new Euler(Math.PI / 2, 0, 0, 'XYZ'),
  });

  for (let i = 0; i < chapterCount; i++) {
    const y = i * spacing - spacing;

    // Platform
    const platformGeometry = createExtrudedBeveledBox(platformWidth, platformHeight, platformDepth, 0.03, 6);
    geometries.push({
      geometry: platformGeometry,
      name: `story-platform-${i}`,
      offset: new Vector3(0, y, 0),
    });

    // Year marker
    const markerGeometry = new IcosahedronGeometry(0.2, 2);
    geometries.push({
      geometry: markerGeometry,
      name: `story-marker-${i}`,
      offset: new Vector3(-platformWidth / 2 - 0.3, y, 0),
    });

    // Chapter panel
    const panelGeometry = createExtrudedBeveledBox(panelWidth, panelHeight, panelDepth, 0.015, 6);
    geometries.push({
      geometry: panelGeometry,
      name: `story-panel-${i}`,
      offset: new Vector3(platformWidth / 2 + 0.2, y + 0.8, 0),
    });

    // Accent line
    const accentGeometry = new BoxGeometry(0.04, panelHeight - 0.2, 0.02);
    geometries.push({
      geometry: accentGeometry,
      name: `story-accent-${i}`,
      offset: new Vector3(platformWidth / 2 - 0.1, y + 0.8, panelDepth / 2 + 0.05),
    });
  }

  // Hackathon special marker
  const hackathonPanelGeometry = createExtrudedBeveledBox(panelWidth, panelHeight, panelDepth, 0.015, 6);
  geometries.push({
    geometry: hackathonPanelGeometry,
    name: 'hackathon-panel',
    offset: new Vector3(-platformWidth - 1, -chapterCount * spacing - 1, 0),
  });

  const hackathonMarkerGeometry = new IcosahedronGeometry(0.2, 2);
  geometries.push({
    geometry: hackathonMarkerGeometry,
    name: 'hackathon-marker',
    offset: new Vector3(-platformWidth - 1.5, -chapterCount * spacing - 1, 0),
  });

  const hackathonAccentGeometry = new BoxGeometry(0.04, panelHeight - 0.2, 0.02);
  geometries.push({
    geometry: hackathonAccentGeometry,
    name: 'hackathon-accent',
    offset: new Vector3(-platformWidth - 1.1, -chapterCount * spacing - 1, panelDepth / 2 + 0.05),
  });

  return { geometries };
}

/**
 * Contact Brand Sculpture - Transforming brand mark
 */
export function createBrandSculpture(options = {}) {
  const {
    sphereRadius = 1.5,
    orbitCount = 5,
    orbitRadiusBase = 2.5,
    orbitRadiusStep = 0.3,
    detailLevel = 'high',
  } = options;

  const geometries = [];

  // Central sphere (brand core)
  const sphereGeometry = new SphereGeometry(sphereRadius, detailLevel === 'high' ? 64 : 48, detailLevel === 'high' ? 64 : 48);
  geometries.push({ geometry: sphereGeometry, name: 'brand-core', offset: new Vector3(0, 0, 0) });

  // Orbiting elements
  const orbitGeometries = [
    { geometry: 'icosahedron', args: [1.0, detailLevel === 'high' ? 3 : 2] },
    { geometry: 'box', args: [1, 1, 1] },
    { geometry: 'ring', args: [0.5, 0.6, 32] },
    { geometry: 'torus', args: [1.0, 0.15, 16, 32] },
    { geometry: 'sphere', args: [0.3, 32, 32] },
  ];

  orbitGeometries.forEach((orb, i) => {
    let geometry;
    switch (orb.geometry) {
      case 'icosahedron':
        geometry = new IcosahedronGeometry(...orb.args);
        break;
      case 'box':
        geometry = new BoxGeometry(...orb.args);
        break;
      case 'ring':
        geometry = new RingGeometry(...orb.args);
        break;
      case 'torus':
        geometry = new TorusGeometry(...orb.args);
        break;
      case 'sphere':
        geometry = new SphereGeometry(...orb.args);
        break;
    }

    geometries.push({
      geometry,
      name: `orbit-${i}`,
      orbitData: {
        index: i,
        radius: orbitRadiusBase + i * orbitRadiusStep,
        speed: 0.2 + i * 0.05,
        tilt: Math.random() * Math.PI,
        initialScale: 1 - i * 0.1,
      },
    });
  });

  return { geometries };
}

/**
 * Floating ambient particles (reusable)
 */
export function createAmbientParticles(count = 500, bounds = { x: 50, y: 30, z: 50 }, center = { x: 0, y: 0, z: 0 }) {
  const geometry = new BufferGeometry();
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const velocities = [];
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * bounds.x + center.x;
    positions[i * 3 + 1] = (Math.random() - 0.5) * bounds.y + center.y;
    positions[i * 3 + 2] = (Math.random() - 0.5) * bounds.z + center.z;

    sizes[i] = 0.01 + Math.random() * 0.03;
    velocities.push({
      x: (Math.random() - 0.5) * 0.1,
      y: (Math.random() - 0.5) * 0.05,
      z: (Math.random() - 0.5) * 0.1,
    });
    phases[i] = Math.random() * Math.PI * 2;
  }

  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('size', new Float32BufferAttribute(sizes, 1));
  geometry.setAttribute('phase', new Float32BufferAttribute(phases, 1));

  return { geometry, velocities, bounds, center };
}

/**
 * Neural network nodes and connections
 */
export function createNeuralNetwork(nodeCount = 120, connectionCount = 200, radius = 12) {
  const nodes = [];
  const nodePositions = new Float32Array(nodeCount * 3);
  const nodeSizes = new Float32Array(nodeCount);
  const nodePhases = new Float32Array(nodeCount);

  // Create nodes in layers
  for (let i = 0; i < nodeCount; i++) {
    const layer = i % 4;
    const layerRadius = radius * (0.2 + layer * 0.25);
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * Math.PI * 2;

    const x = layerRadius * Math.sin(phi) * Math.cos(theta);
    const y = layerRadius * Math.sin(phi) * Math.sin(theta);
    const z = layerRadius * Math.cos(phi);

    nodes.push({ x, y, z, layer, id: i, phase: Math.random() * Math.PI * 2 });
    nodePositions[i * 3] = x;
    nodePositions[i * 3 + 1] = y;
    nodePositions[i * 3 + 2] = z;
    nodeSizes[i] = 0.05 + layer * 0.015;
    nodePhases[i] = nodes[i].phase;
  }

  // Create connections
  const connectionPositions = [];
  for (let i = 0; i < connectionCount; i++) {
    const a = nodes[Math.floor(Math.random() * nodeCount)];
    const b = nodes[Math.floor(Math.random() * nodeCount)];

    if (a !== b && Math.abs(a.layer - b.layer) <= 1) {
      const dist = Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
      if (dist < radius * 0.6) {
        connectionPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }

  const nodeGeometry = new BufferGeometry();
  nodeGeometry.setAttribute('position', new Float32BufferAttribute(nodePositions, 3));
  nodeGeometry.setAttribute('size', new Float32BufferAttribute(nodeSizes, 1));
  nodeGeometry.setAttribute('phase', new Float32BufferAttribute(nodePhases, 1));

  const connectionGeometry = new BufferGeometry();
  connectionGeometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(connectionPositions), 3));

  return { nodeGeometry, connectionGeometry, nodes };
}

export default {
  createBeveledBox,
  createExtrudedBeveledBox,
  createRoundedCylinder,
  createSmoothTorus,
  createRoundedRectShape,
  createComputationalCore,
  createEngineeringWorkstation,
  createAIArchitectureCore,
  createExhibitionGallery,
  createCareerTimelinePanels,
  createAchievementFrames,
  createStoryTimeline,
  createBrandSculpture,
  createAmbientParticles,
  createNeuralNetwork,
};