import {
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Color,
  TextureLoader,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three';

/**
 * Premium PBR Material Library
 * Physically-based materials for luxury 3D environments
 */

// Cache for loaded textures
const textureCache = new Map();
const loader = new TextureLoader();

/**
 * Load texture with caching
 */
async function loadTexture(path, options = {}) {
  if (textureCache.has(path)) {
    return textureCache.get(path);
  }

  return new Promise((resolve, reject) => {
    loader.load(
      path,
      (texture) => {
        texture.colorSpace = SRGBColorSpace;
        if (options.repeat) {
          texture.wrapS = RepeatWrapping;
          texture.wrapT = RepeatWrapping;
          texture.repeat.set(options.repeat[0], options.repeat[1]);
        }
        if (options.anisotropy) {
          texture.anisotropy = options.anisotropy;
        }
        textureCache.set(path, texture);
        resolve(texture);
      },
      undefined,
      reject
    );
  });
}

/**
 * Material presets for different surface types
 */

// Obsidian Black - Deep, light-absorbing surface
export const obsidianMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#080809'),
  roughness: 0.15,
  metalness: 0.95,
  clearcoat: 0.3,
  clearcoatRoughness: 0.1,
  ...options,
});

// Deep Carbon - Slightly lighter than obsidian
export const deepCarbonMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#111113'),
  roughness: 0.25,
  metalness: 0.85,
  clearcoat: 0.2,
  clearcoatRoughness: 0.15,
  ...options,
});

// Graphite - Mid-tone metallic grey
export const graphiteMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#1B1D20'),
  roughness: 0.35,
  metalness: 0.75,
  clearcoat: 0.15,
  clearcoatRoughness: 0.2,
  ...options,
});

// Brushed Titanium - Premium brushed metal
export const brushedTitaniumMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#A8ADB5'),
  roughness: 0.45,
  metalness: 0.9,
  clearcoat: 0.1,
  clearcoatRoughness: 0.3,
  ...options,
});

// Polished Chrome - Mirror-like reflective
export const polishedChromeMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#E8E8E8'),
  roughness: 0.02,
  metalness: 1.0,
  clearcoat: 1.0,
  clearcoatRoughness: 0.0,
  reflectivity: 1.0,
  ...options,
});

// Smoked Glass - Dark semi-transparent (no costly transmission FBO pass)
export const smokedGlassMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#141418'),
  roughness: 0.08,
  metalness: 0.85,
  clearcoat: 1.0,
  clearcoatRoughness: 0.02,
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
  ...options,
});

// Frosted Glass - Semi-transparent matte (no costly transmission FBO pass)
export const frostGlassMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#F5F5F0'),
  roughness: 0.12,
  metalness: 0.1,
  clearcoat: 0.8,
  clearcoatRoughness: 0.05,
  transparent: true,
  opacity: 0.3,
  depthWrite: false,
  ...options,
});

// Electric Lime Accent - Controlled accent color
export const electricLimeMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#C6F432'),
  roughness: 0.3,
  metalness: 0.7,
  clearcoat: 0.5,
  clearcoatRoughness: 0.1,
  emissive: new Color('#C6F432'),
  emissiveIntensity: 0.15,
  ...options,
});

// Electric Lime Emissive - For glowing accents
export const electricLimeEmissiveMaterial = (options = {}) => new MeshStandardMaterial({
  color: new Color('#C6F432'),
  emissive: new Color('#C6F432'),
  emissiveIntensity: 0.8,
  transparent: true,
  opacity: 0.9,
  ...options,
});

// Carbon Fiber - Textured composite (asymmetric async)
export const carbonFiberMaterial = async (options = {}) => {
  const texture = await loadTexture('/textures/carbon-fiber.jpg', {
    repeat: [4, 4],
    anisotropy: 16,
  });

  return new MeshPhysicalMaterial({
    color: new Color('#0a0a0a'),
    roughness: 0.4,
    metalness: 0.3,
    normalMap: texture,
    normalScale: new THREE.Vector2(0.5, 0.5),
    clearcoat: 0.6,
    clearcoatRoughness: 0.15,
    ...options,
  });
};

// Brushed Metal - Generic brushed finish
export const brushedMetalMaterial = (color = '#A8ADB5', options = {}) => new MeshPhysicalMaterial({
  color: new Color(color),
  roughness: 0.5,
  metalness: 0.85,
  clearcoat: 0.2,
  clearcoatRoughness: 0.25,
  ...options,
});

// Ceramic Material - Matte finished ceramic
export const ceramicMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#F5F5F5'),
  roughness: 0.8,
  metalness: 0.0,
  clearcoat: 0.0,
  ...options,
});

// Anodized Aluminum - Colored anodized finish
export const anodizedAluminumMaterial = (color = '#1a1a2e', options = {}) => new MeshPhysicalMaterial({
  color: new Color(color),
  roughness: 0.35,
  metalness: 0.9,
  clearcoat: 0.4,
  clearcoatRoughness: 0.1,
  ...options,
});

// Matte Black - Non-reflective
export const matteBlackMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#0a0a0a'),
  roughness: 0.95,
  metalness: 0.0,
  clearcoat: 0.0,
  ...options,
});

// Platinum White - Premium light surface
export const platinumWhiteMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#F5F5F5'),
  roughness: 0.15,
  metalness: 0.1,
  clearcoat: 0.4,
  clearcoatRoughness: 0.05,
  ...options,
});

// Muted Silver - Subtle metallic
export const mutedSilverMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#737780'),
  roughness: 0.4,
  metalness: 0.7,
  clearcoat: 0.2,
  clearcoatRoughness: 0.2,
  ...options,
});

// Metallic Grey - Mid-tone
export const metallicGreyMaterial = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#737780'),
  roughness: 0.45,
  metalness: 0.75,
  clearcoat: 0.15,
  clearcoatRoughness: 0.2,
  ...options,
});

/**
 * Material factory for theme-aware materials
 */
export function createThemeMaterials(isDark) {
  if (isDark) {
    return {
      primary: obsidianMaterial(),
      secondary: deepCarbonMaterial(),
      tertiary: graphiteMaterial(),
      accent: electricLimeMaterial(),
      accentEmissive: electricLimeEmissiveMaterial(),
      surface: brushedTitaniumMaterial(),
      glass: smokedGlassMaterial(),
      glassClear: frostGlassMaterial(),
      chrome: polishedChromeMaterial(),
      matte: matteBlackMaterial(),
      carbon: carbonFiberMaterial(),
    };
  } else {
    return {
      primary: platinumWhiteMaterial(),
      secondary: mutedSilverMaterial(),
      tertiary: metallicGreyMaterial(),
      accent: electricLimeMaterial(),
      accentEmissive: electricLimeEmissiveMaterial(),
      surface: anodizedAluminumMaterial('#e0e0e0'),
      glass: frostGlassMaterial(),
      glassClear: frostGlassMaterial(),
      chrome: polishedChromeMaterial(),
      matte: matteBlackMaterial(),
      carbon: carbonFiberMaterial(),
    };
  }
}

/**
 * Ground/Floor materials
 */
export const floorMaterialDark = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#080809'),
  roughness: 0.85,
  metalness: 0.05,
  clearcoat: 0.1,
  clearcoatRoughness: 0.4,
  ...options,
});

export const floorMaterialLight = (options = {}) => new MeshPhysicalMaterial({
  color: new Color('#F5F5F0'),
  roughness: 0.8,
  metalness: 0.02,
  clearcoat: 0.15,
  clearcoatRoughness: 0.3,
  ...options,
});

/**
 * Shadow catcher material (for contact shadows)
 */
export const shadowCatcherMaterial = (options = {}) => new MeshStandardMaterial({
  color: new Color('#000000'),
  transparent: true,
  opacity: 0,
  depthWrite: false,
  ...options,
});

/**
 * Gradient material for UI elements
 */
export const gradientMaterial = (colors = ['#C6F432', '#8ec72a'], options = {}) => {
  return new MeshPhysicalMaterial({
    color: new Color(colors[0]),
    roughness: 0.3,
    metalness: 0.7,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
    ...options,
  });
};

export default {
  obsidian: obsidianMaterial,
  deepCarbon: deepCarbonMaterial,
  graphite: graphiteMaterial,
  brushedTitanium: brushedTitaniumMaterial,
  polishedChrome: polishedChromeMaterial,
  smokedGlass: smokedGlassMaterial,
  clearGlass: frostGlassMaterial,
  electricLime: electricLimeMaterial,
  electricLimeEmissive: electricLimeEmissiveMaterial,
  carbonFiber: carbonFiberMaterial,
  brushedMetal: brushedMetalMaterial,
  anodizedAluminum: anodizedAluminumMaterial,
  matteBlack: matteBlackMaterial,
  platinumWhite: platinumWhiteMaterial,
  mutedSilver: mutedSilverMaterial,
  metallicGrey: metallicGreyMaterial,
  createThemeMaterials,
  floorMaterialDark,
  floorMaterialLight,
  shadowCatcherMaterial,
  gradientMaterial,
  loadTexture,
};